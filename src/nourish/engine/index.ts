import type { ChangeView, ConversationState, FoodFact, NourishAnswer, NourishEngine, NourishIntent, NourishRequest, NourishResponse, PlanProposal, RequestConstraints } from '../ai/types';
import { cardFor, generatePlan, resolvedLines } from './plan';
import { addDays, type Slot } from '../meals/types';
import { RECIPES, RECIPE_BY_ID, type Flavor, type Recipe, type RecipeKind } from './data/recipes';
import { INGREDIENT_BY_ID, ingredientName } from './data/ingredients';
import { KNOWLEDGE, SOURCES, type Source } from './data/knowledge';
import { rulesFrom, SUBSTITUTIONS, type ModGoal } from './data/substitutions';
import { checkLines, DIET_BLOCKS, dietLabel, fitView, GENERAL_ALLERGY_NOTE, hasRestrictions, type UserConstraints } from './constraints';
import { formatAmount, lineText, nutrientRows, nutritionView, recipeNutrition, servingBasis, timeLabel, toCard } from './format';
import type { Prediction } from './nlp/classifier';
import { dietReason, fmtList, rankRecipes, type RankQuery, type Ranked } from './rank';
import { availableSwaps, convert, modifyRecipe, ruleIdsFor } from './modify';
import { buildConstraints, constraintsFromSlots, EMPTY_STATE, inferMeal, understand, type Understanding } from './understand';
import { calculateNutrition, roundNutrient, toGrams } from './nutrition/calculator';
import { NUTRIENT_LABELS, PRIMARY_NUTRIENTS, type IngredientLine, type NutrientKey, type Unit } from './nutrition/types';
import type { Slots } from './nlp/slots';
import { normalize } from './nlp/text';
import { countable, explainConflict, findImpossible, plainName, storeNoteFor, type Impossible } from './impossible';
import type { DietNeed } from './nlp/slots';
import type { Allergen } from '../preferences/types';
import { correctSpelling } from './nlp/spell';
import { canIMakeIt, cookingGuide, detectCooking, doneCues, explainStep, findRecipe, hazardsOf, STAND_INS, versionFor, type CookAsk } from './cooking';
import { socialPrefix, socialReply } from './smalltalk';
import { ALLERGENS, labelFor } from '../preferences/options';

type Draft = Omit<NourishAnswer, 'status' | 'requestId' | 'timingMs' | 'state' | 'intent'> & { state?: Partial<ConversationState> };

const base = (kind: NourishAnswer['kind'], text: string): Draft => ({
  kind,
  understood: [],
  text,
  reasons: [],
  alternatives: [],
  followUps: [],
  notes: [],
  sources: [],
});

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const uniq = <T,>(xs: T[]) => [...new Set(xs)];

// ---------- "What I understood" chips ----------

const INTENT_CHIP: Partial<Record<NourishIntent, string>> = {
  recommend: 'Food idea',
  meal: 'Meal idea',
  pantry: 'Cook with what you have',
  modify: 'Improve a recipe',
  substitute: 'Ingredient swap',
  question: 'Nutrition question',
};
const GOAL_CHIP: Record<string, string> = {
  'lower-sat-fat': 'Lower saturated fat',
  'higher-fiber': 'More fiber',
  'higher-protein': 'More protein',
  'lower-sugar': 'Less sugar',
  filling: 'Filling',
};

function chips(intent: NourishIntent, c: RequestConstraints, uc: UserConstraints): string[] {
  const out: string[] = [];
  const lead = INTENT_CHIP[intent];
  if (lead) out.push(lead);
  if (c.mealType) out.push(capital(c.mealType));
  out.push(...(c.cuisines ?? []).map((x) => capital(x.replace('-', ' '))), ...(c.dishes ?? []).slice(0, 1).map((x) => capital(x.replace(/-/g, ' '))));
  out.push(...c.flavors.map(capital), ...c.textures.map(capital));
  out.push(...c.goals.map((g) => GOAL_CHIP[g] ?? g));
  if (c.noCook) out.push('No cooking');
  else if (c.maxMinutes !== null) out.push(`≤ ${c.maxMinutes} min`);
  if (c.noOven) out.push('No oven');
  if (c.have.length) out.push(`Using: ${c.have.map(ingredientName).join(', ')}`);
  if (c.exclude.length) out.push(`Without: ${c.exclude.map(ingredientName).join(', ')}`);
  const singular: Record<string, string> = { peanuts: 'peanut', 'tree nuts': 'tree nut', eggs: 'egg' };
  const respecting = [...uc.allergies.map((a) => { const l = labelFor(ALLERGENS, a).toLowerCase(); return `${singular[l] ?? l} allergy`; }), ...uc.diet.filter((d) => d !== 'mediterranean')];
  if (respecting.length) out.push(`Respecting: ${uniq(respecting).join(', ')}`);
  return uniq(out);
}

// ---------- Recommendation ----------

/** Short everyday name for chips: "bananas", "Greek yogurt", "cottage cheese". */
function everydayName(id: string): string {
  const ing = INGREDIENT_BY_ID[id];
  if (!ing) return id;
  const pluralAlias = ing.aliases.find((a) => a === `${ing.name}s` || a === `${ing.name}es`);
  if (pluralAlias) return pluralAlias;
  const stripped = ing.name.replace(/^(canned|dried|frozen|plain nonfat|cooked|1%|unsweetened|low-fat|firm|part-skim|grated|semisweet|ground|air-popped|93% lean|80\/20) /i, '').replace(/ \(.*\)$/, '');
  return stripped.replace(/^greek/, 'Greek');
}

function recommendationFollowUps(r: Recipe, uc: UserConstraints): string[] {
  const per = recipeNutrition(r).perServing;
  const out = ['Another option'];
  if (r.minutes > 10) out.push('Something faster');
  // Offer a swap for this recipe when a tested one exists; otherwise offer a different, lighter recipe.
  const swaps = availableSwaps(r, { ...uc, exclude: [] }).map((x) => x.goal);
  if ((per.satFat ?? 0) > 1.5) out.push(swaps.includes('lower-sat-fat') ? 'Make it lower in saturated fat' : 'Less saturated fat');
  else if ((per.fiber ?? 0) < 4) out.push(swaps.includes('higher-fiber') ? 'Make it higher in fiber' : 'More fiber');
  const key = r.ingredients.find((l) => !l.optional && !INGREDIENT_BY_ID[l.ingredientId]?.staple && ['fruit', 'nut-seed', 'dairy', 'egg', 'protein', 'legume'].includes(INGREDIENT_BY_ID[l.ingredientId]?.category ?? ''));
  if (key) out.push(`I don't have ${everydayName(key.ingredientId)}`);
  return out.slice(0, 4);
}

function buildRecommendation(
  req: NourishRequest,
  _state: ConversationState,
  intent: 'recommend' | 'meal' | 'pantry',
  c: RequestConstraints,
  uc: UserConstraints,
  opts: { skip?: string[]; lead?: string; slots?: Slots; recipeRef?: string | null; budget?: boolean; multiDay?: boolean; bounds?: RankQuery['bounds']; avoidFlavors?: RankQuery['avoidFlavors']; diversify?: boolean } = {},
): Draft {
  const inferredMeal = intent === 'meal' && !c.mealType ? inferMeal(req.localHour) : null;
  const q: RankQuery = {
    intent,
    flavors: c.flavors as RankQuery['flavors'],
    textures: c.textures as RankQuery['textures'],
    mealType: (c.mealType as RankQuery['mealType']) ?? null,
    inferredMeal,
    maxMinutes: c.maxMinutes,
    noCook: c.noCook,
    noOven: c.noOven,
    // Ingredients the person said they have (this turn or earlier in the chat) are preferred.
    have: uniq([...c.have, ...(req.context.kitchen?.have ?? [])]),
    goals: c.goals as RankQuery['goals'],
    cuisines: (c.cuisines ?? []) as RankQuery['cuisines'],
    dishes: (c.dishes ?? []) as RankQuery['dishes'],
    mentioned: c.mentioned ?? [],
    avoidFlavors: uniq([...(opts.avoidFlavors ?? []), ...((c.avoidFlavors ?? []) as Flavor[])]) as RankQuery['avoidFlavors'],
    recipeRef: opts.recipeRef ?? null,
    pin: opts.slots?.pinRecipeId ?? null,
    // Recipes turned down earlier in the conversation are never offered again.
    skipIds: uniq([...(opts.skip ?? []), ...(_state.rejectedRecipeIds ?? [])]),
    equipmentOnly: (c.equipmentOnly ?? null) as RankQuery['equipmentOnly'],
    avoidKinds: (c.avoidDishes ?? []) as RecipeKind[],
    shownKinds: opts.diversify ? (_state.shownRecipeIds.map((id) => RECIPE_BY_ID[id]?.kind).filter(Boolean) as RecipeKind[]) : undefined,
    budget: !!opts.budget,
    bounds: opts.bounds,
    eatSoon: intent !== 'pantry' && !opts.slots?.makeAhead,
  };
  const { ranked, relaxed, filteredOut } = rankRecipes(q, uc, req.context);
  const understood = chips(intent, c, uc);
  if (inferredMeal) understood.splice(1, 0, `${capital(inferredMeal)} (time of day)`);

  if (!ranked.length) {
    const d = base(
      'info',
      opts.skip?.length
        ? 'That’s every recipe in my collection that fits what you asked for. Try changing one thing — like the time, texture or meal — and I’ll look again.'
        : 'I couldn’t find a recipe in my collection that fits all of your allergies, diet and requests. My collection is still small, so this says more about my recipes than about your options.',
    );
    d.understood = understood;
    if (filteredOut) d.notes.push(`${filteredOut} recipes were left out because of your allergies, diet or the ingredients you said to avoid.`);
    d.followUps = ['Something else', 'What should I eat for lunch?'];
    return d;
  }

  const top = ranked[0]!;
  const r = top.recipe;
  const reasons = [...top.reasons];
  const dr = dietReason(uc.diet);
  if (dr) reasons.push(dr);
  if (uc.allergies.length) reasons.push(`No ${fmtList(uc.allergies.map((a) => labelFor(ALLERGENS, a).toLowerCase()))} ingredients in the recipe`);
  if (intent === 'pantry' && top.missingForPantry.length && top.missingForPantry.length <= 5) {
    reasons.push(`You’ll also need: ${fmtList(top.missingForPantry.map(ingredientName))}`);
  }
  if (!reasons.length) reasons.push(r.summary);

  const lead = opts.lead ?? (intent === 'pantry' ? `With what you have, try ${lowerFirst(r.title)}.` : intent === 'meal' ? `How about ${lowerFirst(r.title)}?` : `Try ${lowerFirst(r.title)}.`);
  // The card shows the summary, so the lead stays short.
  const d = base('recommendation', lead);
  d.understood = understood;
  d.reasons = uniq(reasons).slice(0, 5);
  d.recipe = toCard(r, { dropOptional: new Set(top.check.dropOptional) });
  if (hasRestrictions(uc)) d.recipe.fit = fitView(top.check);
  d.alternatives = ranked.slice(1, 3).map((x: Ranked) => ({ id: x.recipe.id, title: x.recipe.title, reason: x.reasons[0] ?? x.recipe.summary }));
  d.notes.push(...relaxed, ...top.check.cautions);
  const missedFlavors = c.flavors.filter((f) => !r.flavors.includes(f as never));
  if (c.flavors.length && missedFlavors.length === c.flavors.length)
    d.notes.unshift(`Heads up: this one isn’t ${fmtList(missedFlavors.map((f) => (f === 'chocolate' ? 'chocolatey' : f)))} — nothing that is fits your other requests.`);
  if (top.check.dropOptional.length) d.notes.push(`Leave out the optional ${fmtList(top.check.dropOptional.map(ingredientName))} for you.`);
  if (uc.allergies.length || uc.otherAllergyTerms.length) d.notes.push(GENERAL_ALLERGY_NOTE);
  if (opts.slots?.unknownExclusions.length) d.notes.push(`I don’t recognise “${opts.slots.unknownExclusions.join('”, “')}” as an ingredient yet, so I couldn’t check for it — please read the recipe carefully.`);
  if (opts.budget) d.notes.push('I don’t have price data yet, so “cheaper” here means simple pantry ingredients and no meat or fish.');
  d.followUps = recommendationFollowUps(r, uc);
  d.sources = [SOURCES.usda];
  d.state = {
    constraints: c,
    activeRecipeId: r.id,
    appliedRuleIds: [],
    shownRecipeIds: uniq([...(opts.skip ?? []), r.id]),
  };
  return d;
}

// ---------- Recipe modification ----------

const GOAL_FROM_SLOTS: Record<string, ModGoal> = { 'lower-sat-fat': 'lower-sat-fat', 'higher-fiber': 'higher-fiber', 'lower-sugar': 'lower-sugar', 'higher-protein': 'higher-protein' };
const DIET_TO_GOAL: Record<string, ModGoal> = { vegan: 'vegan', 'dairy-free': 'dairy-free', 'egg-free': 'egg-free', 'gluten-free': 'gluten-free', 'nut-free': 'nut-free' };

function modGoals(slots: Slots, req: NourishRequest, recipe: Recipe | null, noDefault = false): { goals: ModGoal[]; assumed: boolean } {
  const goals: ModGoal[] = [];
  for (const g of slots.goals) if (GOAL_FROM_SLOTS[g]) goals.push(GOAL_FROM_SLOTS[g]!);
  for (const d of slots.diet) if (DIET_TO_GOAL[d]) goals.push(DIET_TO_GOAL[d]!);
  let assumed = false;
  if (!goals.length && !noDefault) {
    assumed = true;
    const pg = req.context.goals;
    if (pg.includes('less-saturated-fat') || pg.includes('heart-conscious')) goals.push('lower-sat-fat');
    if (pg.includes('more-fiber') || pg.includes('heart-conscious')) goals.push('higher-fiber');
    if (!goals.length) goals.push('lower-sat-fat', 'higher-fiber');
  }
  // Saved allergies that the recipe conflicts with become goals automatically.
  if (recipe) {
    const ids = recipe.ingredients.map((l) => INGREDIENT_BY_ID[l.ingredientId]);
    const has = (a: string) => ids.some((i) => i?.contains.includes(a as never));
    const allergies = [...req.context.allergies, ...slots.allergies];
    if ((allergies.includes('peanuts') && has('peanuts')) || (allergies.includes('tree-nuts') && has('tree-nuts'))) goals.push('nut-free');
    if (allergies.includes('milk') && has('milk')) goals.push('dairy-free');
    if (allergies.includes('eggs') && has('eggs')) goals.push('egg-free');
    if (allergies.includes('wheat') && has('wheat')) goals.push('gluten-free');
    for (const d of req.context.dietPatterns) if (DIET_TO_GOAL[d]) goals.push(DIET_TO_GOAL[d]!);
  }
  return { goals: uniq(goals), assumed };
}

const GOAL_TITLE: Record<ModGoal, string> = {
  'lower-sat-fat': 'Lighter',
  'higher-fiber': 'Higher-fiber',
  'higher-protein': 'Higher-protein',
  'lower-sugar': 'Less-sugar',
  'dairy-free': 'Dairy-free',
  vegan: 'Vegan',
  'egg-free': 'Egg-free',
  'gluten-free': 'Gluten-free',
  'nut-free': 'Nut-free',
};

function guessKind(norm: string): RecipeKind | null {
  if (/cookie/.test(norm)) return 'cookie';
  if (/brownie/.test(norm)) return 'brownie';
  if (/pancake|waffle/.test(norm)) return 'pancake';
  if (/bread|loaf|muffin|cake/.test(norm)) return 'quick-bread';
  if (/mac|cheese sauce/.test(norm)) return 'cheese-sauce-pasta';
  if (/bolognese|meat sauce|lasagn/.test(norm)) return 'meat-sauce-pasta';
  if (/pasta|spaghetti|noodle/.test(norm)) return 'pasta';
  if (/chili|chilli/.test(norm)) return 'chili';
  if (/soup|stew/.test(norm)) return 'soup';
  return null;
}

function buildModification(req: NourishRequest, state: ConversationState, u: Understanding, recipe: Recipe, opts: { stack?: boolean; pasted?: boolean; unknownKind?: boolean; remove?: string[] } = {}): Draft {
  const slots = u.slots;
  const uc = buildConstraints(req, slots);
  // Anything the person said they don't have is swapped out too, and no swap may bring one in.
  const missing = req.context.kitchen?.missing ?? [];
  const remove = uniq([...(opts.remove ?? []), ...missing.filter((id) => recipe.ingredients.some((l) => l.ingredientId === id && !l.optional))]);
  const { goals, assumed } = modGoals(slots, req, recipe, remove.length > 0 || (state.activeRecipeId === recipe.id && state.appliedRuleIds.length > 0 && slots.allergies.length > 0));
  // Changes build on the version already made ("make it vegan" then "less sugar" keeps it vegan),
  // unless the person asks to start from the original.
  const reset = /\b(original|start over|from scratch|undo|the regular one|plain version)\b/.test(normalize(req.message));
  const previous = opts.stack && !reset && state.activeRecipeId === recipe.id ? state.appliedRuleIds : [];
  const result = modifyRecipe(recipe, goals, { ...uc, exclude: missing }, previous, undefined, !!opts.unknownKind, remove);
  const newChanges = result.applied;
  const understood = chips('modify', { ...constraintsFromSlots(slots), goals: [] }, uc);
  understood.push(...goals.map((g) => GOAL_TITLE[g]));

  if (!newChanges.length) {
    // Often there is nothing to change: say so plainly instead of "no swap".
    const name = lowerFirst(recipe.title.replace(/^classic /i, ''));
    const DIETS: ModGoal[] = ['dairy-free', 'egg-free', 'vegan', 'gluten-free', 'nut-free'];
    const dietGoals = goals.filter((g) => DIETS.includes(g));
    const lines = recipe.ingredients.filter((l) => !l.optional);
    const dietOk = dietGoals.length > 0 && checkLines(lines, { allergies: [], otherAllergyTerms: [], diet: dietGoals as never[], dislikeTerms: [], exclude: [] }).ok;
    const sat = recipeNutrition(recipe).perServing.satFat;
    const satLow = goals.includes('lower-sat-fat') && !dietGoals.length && sat !== undefined && sat <= 1.5;
    const d = base(
      'modification',
      dietOk && !assumed
        ? `Good news — ${name} is already ${fmtList(dietGoals)}, based on its ingredient list. Check labels on store-bought ingredients.`
        : satLow && !assumed
          ? `${capital(name)} is already low in saturated fat — about ${roundNutrient('satFat', sat!)} g per serving — so there’s nothing worth swapping.`
          : previous.length
            ? `I’ve already made the swaps I trust for ${name}. Going further would change it too much to promise good results.`
            : `I don’t have a tested swap for that in ${name} yet, so I’ve left the recipe as it is rather than guess.`,
    );
    d.understood = uniq(understood);
    if (previous.length) {
      // Keep showing the version already made (its earlier swaps still apply), not the original.
      // Name only the changes the final ingredients really meet (no "vegan" while an egg is still in it).
      const left = result.lines.filter((l) => !l.optional && INGREDIENT_BY_ID[l.ingredientId]);
      const met = (g: ModGoal) => !DIET_BLOCKS[g as DietNeed] || !left.some((l) => DIET_BLOCKS[g as DietNeed]!(INGREDIENT_BY_ID[l.ingredientId]!));
      const prevGoals = uniq(previous.flatMap((id) => SUBSTITUTIONS.find((r) => r.id === id)?.goals ?? []).filter(met).map((g) => GOAL_TITLE[g]));
      const prevTitle = prevGoals.length ? `${prevGoals.slice(0, 2).map((p, i) => (i === 0 ? p : lowerFirst(p))).join(', ')} ${lowerFirst(result.text.title.replace(/^classic /i, ''))}` : result.text.title;
      d.recipe = toCard(recipe, { title: capital(prevTitle), ingredients: result.lines, changedIds: result.changedIds, text: result.text });
      d.recipe.ruleIds = previous;
    } else d.recipe = toCard(recipe);
    d.modification = { baseTitle: recipe.title, changes: [], comparison: [], skipped: result.skipped };
    d.followUps = ['Another option', 'What can I use instead of butter?'];
    d.state = { activeRecipeId: recipe.id, appliedRuleIds: previous, constraints: state.constraints };
    return d;
  }

  const titlePrefix = uniq(goals.filter((g) => result.applied.some((a) => a.rule.goals.includes(g))).map((g) => GOAL_TITLE[g]));
  const prefix = titlePrefix.slice(0, 2).map((p, i) => (i === 0 ? p : lowerFirst(p))).join(', ');
  // The card title names every change still applied: new ones first, then earlier ones ("Egg-free, lighter cookies").
  const earlier = uniq(previous.flatMap((id) => SUBSTITUTIONS.find((r) => r.id === id)?.goals.slice(0, 1) ?? []).map((g) => GOAL_TITLE[g])).filter((p) => !titlePrefix.includes(p));
  // Diet words matter most in a title (an egg-free version must say so), then nutrition words.
  const DIET_TITLES = ['Vegan', 'Dairy-free', 'Egg-free', 'Gluten-free', 'Nut-free'];
  // A diet the swaps couldn't fully reach ("dairy-free mac and cheese" still has cheese) is never put in the
  // title, and the answer says plainly why it can't be done.
  const finalLines = result.lines.filter((l) => !l.optional);
  const unmet = goals
    .filter((g) => ['vegan', 'dairy-free', 'egg-free', 'gluten-free', 'nut-free'].includes(g))
    .map((g) => ({ g, blocker: finalLines.find((l) => INGREDIENT_BY_ID[l.ingredientId] && DIET_BLOCKS[g as DietNeed]?.(INGREDIENT_BY_ID[l.ingredientId]!)) }))
    .filter((x): x is { g: ModGoal; blocker: (typeof finalLines)[number] } => !!x.blocker);
  const unmetTitles = unmet.map((x) => GOAL_TITLE[x.g]);
  let words = [...titlePrefix, ...earlier].filter((w) => !unmetTitles.includes(w));
  // A version made vegan stays "Vegan" (not "dairy-free, egg-free") whenever its final ingredients are vegan.
  const veganAsked = [...goals, ...previous.flatMap((id) => SUBSTITUTIONS.find((r) => r.id === id)?.goals ?? [])].includes('vegan');
  if (veganAsked && checkLines(result.lines.filter((l) => !l.optional), { allergies: [], otherAllergyTerms: [], diet: ['vegan'], dislikeTerms: [], exclude: [] }).ok)
    words = ['Vegan', ...words.filter((w) => !['Vegan', 'Dairy-free', 'Egg-free'].includes(w))];
  const titleWords = uniq(words)
    .sort((a, b) => Number(DIET_TITLES.includes(b)) - Number(DIET_TITLES.includes(a)))
    .slice(0, 2).map((p, i) => (i === 0 ? p : lowerFirst(p))).join(', ');
  // "I'm out of butter": the version is named for what it leaves out ("Butter-free chocolate chip cookies").
  const replaced = remove.filter((id) => newChanges.some((a) => a.rule.from === id));
  const singular = (id: string) => (INGREDIENT_BY_ID[id] && !/s$/.test(INGREDIENT_BY_ID[id]!.name) ? everydayName(id).replace(/s$/, '') : everydayName(id));
  const freeOf = replaced.length ? `${capital(replaced.map(singular).join('- and '))}-free` : '';
  const fallbackPrefix = unmetTitles.includes(prefix) ? '' : prefix;
  const title = `${titleWords || fallbackPrefix || freeOf} ${lowerFirst(result.text.title.replace(/^classic /i, ''))}`.trim().replace(/^Your recipe$/, 'Your recipe').replace(/ your recipe$/, ' version of your recipe');
  const nutrition = calculateNutrition(result.lines, recipe.servings);
  const card = toCard(recipe, { title: capital(title), ingredients: result.lines, changedIds: result.changedIds, nutrition, text: result.text });
  if (!opts.pasted) card.ruleIds = uniq([...previous, ...ruleIdsFor(result)]);
  // The adapted recipe is checked again: a swap may not exist for every ingredient the person can't eat.
  const fitCheck = checkLines(result.lines, uc);
  if (hasRestrictions(uc)) card.fit = fitView(fitCheck);

  // Report only effects the numbers support.
  const row = (k: NutrientKey) => result.comparison.find((c) => c.key === k);
  const effects: string[] = [];
  if (goals.includes('lower-sat-fat')) {
    const r = row('satFat');
    if (r && r.after < r.before - 0.05) effects.push(`saturated fat goes from ${r.before} g to ${r.after} g per serving`);
    else if (r) effects.push(`saturated fat stays about the same (${r.after} g per serving)`);
  }
  if (goals.includes('higher-fiber')) {
    const r = row('fiber');
    if (r && r.after > r.before + 0.05) effects.push(`fiber goes from ${r.before} g to ${r.after} g`);
  }
  if (goals.includes('lower-sugar')) {
    const r = row('sugars');
    if (r && r.after < r.before - 0.05) effects.push(`total sugars go from ${r.before} g to ${r.after} g`);
  }
  const n = newChanges.length;
  const swappedIn = (id: string) => fmtList(newChanges.filter((a) => a.rule.from === id).flatMap((a) => a.rule.to.map((t) => everydayName(t.ingredientId))));
  const lead = !prefix && replaced.length
    ? `No ${replaced.length > 1 ? `${replaced.slice(0, -1).map(everydayName).join(', ')} or ${everydayName(replaced.at(-1)!)}` : everydayName(replaced[0]!)}? Here’s how to make ${lowerFirst(recipe.title.replace(/^classic /i, ''))} with ${fmtList(replaced.map(swappedIn))} instead.`
    : `Here’s ${/^[aeiou]/i.test(prefix) ? 'an' : 'a'} ${lowerFirst(prefix)} version of ${lowerFirst(recipe.title.replace(/^classic /i, ''))} with ${n} change${n === 1 ? '' : 's'}${effects.length ? ` — ${effects.join(', and ')}` : ''}.`;
  const dishName = lowerFirst(recipe.title.replace(/^classic /i, ''));
  const cantLead = unmet.length
    ? `I can’t make ${dishName} fully ${fmtList(unmet.map((x) => dietLabel(x.g)))}: ${explainConflict(unmet[0]!.blocker.ingredientId, null, unmet[0]!.g as DietNeed)}, and I don’t have a tested swap for it. I’ve made the ${n} swap${n === 1 ? '' : 's'} I can${effects.length ? ` — ${effects.join(', and ')}` : ''}.`
    : null;
  const d = base('modification', cantLead ?? (fitCheck.ok ? lead : `${lead} Heads up: this version still isn’t right for you (${fitCheck.blocked[0]}) — I don’t have a tested swap for that.`));
  if (cantLead) {
    const note = storeNoteFor(unmet[0]!.blocker.ingredientId, unmet[0]!.g, normalize(req.message));
    if (note) d.notes.unshift(note);
  }
  d.understood = uniq(understood);
  d.recipe = card;
  d.modification = {
    baseTitle: recipe.title,
    changes: result.applied.map((a) => a.view),
    comparison: result.comparison,
    skipped: result.skipped,
  };
  d.reasons = newChanges.map((a) => `${a.view.from} → ${a.view.to}`);
  d.notes.push('Swaps change texture and flavor a little, and results can vary between kitchens. Both versions’ nutrition is calculated from the same USDA data.');
  if (result.applied.some((a) => a.rule.confidence === 'experimental')) d.notes.push('One swap is experimental — try a small batch first.');
  if (assumed) d.notes.push('You didn’t say what to change, so I focused on less saturated fat and more fiber (heart-conscious swaps). Ask for something else any time.');
  if (opts.unknownKind) d.notes.push('I couldn’t tell what kind of dish this is, so I chose the gentlest swaps. Check each one’s “works best in” note.');
  if (recipe.classic && !opts.pasted) d.notes.push('This is based on a classic version of the recipe. If yours is different, paste its ingredient list (one per line) and I’ll adapt your version.');
  if (uc.allergies.length) d.notes.push(GENERAL_ALLERGY_NOTE);
  d.followUps = uniq([
    goals.includes('higher-fiber') ? 'Make it dairy-free' : 'Add more fiber',
    goals.includes('lower-sat-fat') ? 'Even less saturated fat' : 'Less saturated fat',
    'Make it egg-free',
    'Show me a different recipe',
  ]).slice(0, 4);
  d.sources = [SOURCES.usda];
  d.state = { activeRecipeId: recipe.id, appliedRuleIds: uniq([...previous, ...ruleIdsFor(result)]), constraints: state.constraints };
  return d;
}

function pastedRecipe(u: Understanding, message: string): { recipe: Recipe; unmatched: string[]; unknownKind: boolean } {
  const norm = normalize(message);
  const lines: IngredientLine[] = [];
  const unmatched: string[] = [];
  for (const p of u.slots.pasted) {
    if (!p.ingredientId) {
      unmatched.push(p.raw);
      continue;
    }
    lines.push({ ingredientId: p.ingredientId, amount: p.amount, unit: p.unit });
  }
  const kind = guessKind(norm);
  const servingsMatch = norm.match(/\b(?:serves|makes|servings?:?)\s*(\d{1,2})\b/);
  return {
    recipe: {
      id: 'user-recipe',
      title: 'Your recipe',
      summary: 'Your pasted recipe with suggested swaps.',
      kind: kind ?? 'snack',
      mealTypes: [],
      flavors: [],
      textures: [],
      tags: [],
      minutes: 0,
      activeMinutes: 0,
      noCook: false,
      equipment: [],
      servings: servingsMatch ? Number(servingsMatch[1]) : 1,
      servingNote: servingsMatch ? undefined : 'whole recipe — tell me the number of servings for per-serving values',
      ingredients: lines,
      steps: ['Follow your usual method, using the updated ingredient list.'],
    },
    unmatched,
    unknownKind: kind === null,
  };
}

// ---------- Substitutions ----------

function substitutionEffect(fromId: string, line: { amount: number; unit: Unit }, to: { ingredientId: string; amount: number; unit: Unit | 'same' }[], basis: 'same' | { amount: number; unit: Unit }, fraction: number): string | undefined {
  const before = calculateNutrition([{ ingredientId: fromId, amount: line.amount, unit: line.unit }], 1).perServing;
  const replacedAmount = line.amount * fraction;
  const afterLines: IngredientLine[] = fraction < 1 ? [{ ingredientId: fromId, amount: line.amount - replacedAmount, unit: line.unit }] : [];
  for (const t of to) {
    if (basis === 'same' || t.unit === 'same') afterLines.push({ ingredientId: t.ingredientId, amount: replacedAmount * t.amount, unit: line.unit });
    else {
      const b = convert(replacedAmount, line.unit, basis.unit);
      if (b === null) return undefined;
      afterLines.push({ ingredientId: t.ingredientId, amount: (b / basis.amount) * t.amount, unit: t.unit });
    }
  }
  const after = calculateNutrition(afterLines, 1);
  if (after.missing.length || before.satFat === undefined || after.perServing.satFat === undefined) return undefined;
  const parts: string[] = [];
  const bs = roundNutrient('satFat', before.satFat);
  const as = roundNutrient('satFat', after.perServing.satFat);
  if (bs !== as) parts.push(`saturated fat ${bs} g → ${as} g`);
  const bf = before.fiber !== undefined ? roundNutrient('fiber', before.fiber) : null;
  const af = after.perServing.fiber !== undefined ? roundNutrient('fiber', after.perServing.fiber) : null;
  if (bf !== null && af !== null && af - bf >= 0.5) parts.push(`fiber ${bf} g → ${af} g`);
  const bk = roundNutrient('kcal', before.kcal ?? 0);
  const ak = roundNutrient('kcal', after.perServing.kcal ?? 0);
  if (Math.abs(bk - ak) >= 5) parts.push(`${bk} → ${ak} kcal`);
  if (!parts.length) return undefined;
  return `For ${formatAmount(line.amount)} ${line.unit === 'piece' ? '' : line.unit + ' '}${ingredientName(fromId)}: ${parts.join(', ')} (USDA-based)`;
}

const EXAMPLE_UNIT: Partial<Record<string, { amount: number; unit: Unit }>> = {
  butter: { amount: 1, unit: 'tbsp' },
  egg: { amount: 1, unit: 'piece' },
  'ground-beef': { amount: 4, unit: 'oz' },
  cheddar: { amount: 1, unit: 'cup' },
  flour: { amount: 1, unit: 'cup' },
  'heavy-cream': { amount: 1, unit: 'cup' },
  milk: { amount: 1, unit: 'cup' },
};

function buildSubstitution(req: NourishRequest, state: ConversationState, u: Understanding, targetId: string | null, contextRecipe: Recipe | null, lead?: string): Draft {
  const uc = buildConstraints(req, u.slots);
  const understood = chips('substitute', constraintsFromSlots(u.slots), uc);
  if (!targetId) {
    const known = uniq(RECIPES.length ? ['butter', 'eggs', 'milk', 'heavy cream', 'cheddar', 'ground beef', 'white flour', 'pasta', 'white rice', 'sugar', 'chocolate chips', 'coconut oil', 'peanut butter', 'walnuts', 'honey'] : []);
    const d = base('clarify', 'Which ingredient would you like to replace?');
    d.understood = understood;
    d.paragraphs = [`I have tested swaps for: ${known.join(', ')}. For other ingredients I don’t have reliable substitution information yet, so I won’t guess.`];
    d.clarification = { question: 'Which ingredient?', options: ['What can I use instead of butter?', 'Substitute for eggs', 'Replacement for heavy cream'] };
    d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId };
    return d;
  }
  const name = ingredientName(targetId);
  const rules = rulesFrom(targetId);
  const options: ChangeView[] = [];
  const blockedByAllergy: string[] = [];
  const contextLine = contextRecipe?.ingredients.find((l) => l.ingredientId === targetId);
  const example = contextLine ?? EXAMPLE_UNIT[targetId] ?? (INGREDIENT_BY_ID[targetId]?.category === 'fat' ? { amount: 1, unit: 'tbsp' as Unit } : null);

  for (const rule of rules) {
    const repl = rule.to.map((t) => ({ ingredientId: t.ingredientId, amount: 1, unit: 'g' as Unit }));
    const check = checkLines(repl, { ...uc, exclude: (req.context.kitchen?.missing ?? []).filter((id) => id !== targetId) });
    if (!check.ok) {
      blockedByAllergy.push(rule.to.map((t) => ingredientName(t.ingredientId)).join(' + '));
      continue;
    }
    let caution: string | undefined;
    if (contextRecipe) {
      if (rule.avoidFor?.kinds.includes(contextRecipe.kind)) caution = rule.avoidFor.reason;
      else if (rule.goodFor.length && !rule.goodFor.includes(contextRecipe.kind)) caution = `Not tested for this kind of recipe.`;
    }
    const goodForText = rule.goodFor.length ? ` Best in: ${uniq(rule.goodFor.map((k) => k.replace(/-/g, ' '))).slice(0, 4).join(', ')}.` : '';
    options.push({
      from: capital(name),
      to: rule.to.length
        ? `${rule.to.map((t) => ingredientName(t.ingredientId)).join(' + ')}${rule.fraction < 1 ? ` (for ${rule.fraction === 0.5 ? 'half' : `${Math.round(rule.fraction * 100)}%`} of the ${name})` : ''}`
        : `Use ${Math.round((1 - rule.fraction) * 100)}% of the amount`,
      how: rule.how + (contextRecipe ? '' : goodForText),
      tradeoff: rule.tradeoff,
      confidence: rule.confidence,
      effect: example ? substitutionEffect(targetId, example, rule.to, rule.basis, rule.fraction) : undefined,
      ...(caution ? { caution } : {}),
    });
  }
  // Recommended options first, then by confidence.
  const conf = { reliable: 0, good: 1, experimental: 2 } as const;
  options.sort((a, b) => Number(!!a.caution) - Number(!!b.caution) || conf[a.confidence] - conf[b.confidence]);

  if (!options.length) {
    const d = base(
      'substitution',
      rules.length
        ? `The swaps I know for ${name} aren’t safe with your saved allergies or diet, so I won’t suggest them.`
        : `I don’t have a tested substitute for ${name} yet, so I’d rather not guess.`,
    );
    d.understood = understood;
    if (blockedByAllergy.length) d.notes.push(`Left out because of your allergies or diet: ${blockedByAllergy.join(', ')}.`);
    d.followUps = ['What can I use instead of butter?', 'Substitute for eggs'];
    d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId };
    return d;
  }
  const best = options[0]!;
  const ctx = contextRecipe ? ` in ${lowerFirst(contextRecipe.title)}` : '';
  const d = base('substitution', lead ?? `For ${name}${ctx}, ${lowerFirst(best.to)} is ${best.caution ? 'an option, with caveats' : 'a good place to start'}.`);
  d.understood = understood;
  d.substitutions = { ingredient: name, options };
  if (blockedByAllergy.length) d.notes.push(`Left out because of your allergies or diet: ${blockedByAllergy.join(', ')}.`);
  d.notes.push('Substitutions rarely behave exactly like the original. Nutrition effects are calculated from USDA data for the amounts shown.');
  if (contextRecipe) {
    d.followUps = ['Make the whole recipe more heart-conscious', 'Another option'];
    d.state = { activeRecipeId: contextRecipe.id, constraints: state.constraints, appliedRuleIds: state.appliedRuleIds };
  } else {
    d.followUps = ['Make my chocolate chip cookies more heart-conscious', 'What else can I swap for less saturated fat?'];
    d.state = { constraints: state.constraints, activeRecipeId: null };
  }
  d.sources = [SOURCES.usda];
  return d;
}

// ---------- Questions ----------

function defaultServing(id: string): { amount: number; unit: Unit; label: string } {
  const ing = INGREDIENT_BY_ID[id]!;
  const g = (amount: number, unit: Unit) => {
    const r = toGrams({ ingredientId: id, amount, unit });
    return r.ok ? `${formatAmount(amount)} ${unit === 'piece' ? 'medium' : unit} (${Math.round(r.grams)} g)` : null;
  };
  const tryUnits: [number, Unit][] =
    ['fat', 'nut-seed', 'sweet', 'sauce', 'baking', 'seasoning'].includes(ing.category) && ing.id !== 'dark-chocolate'
      ? [[1, 'tbsp'], [1, 'oz']]
      : ing.category === 'protein'
        ? [[3, 'oz'], [1, 'cup']]
        : ing.category === 'legume'
          ? [[0.5, 'cup']]
          : ing.category === 'dairy'
            ? [[1, 'cup'], [1, 'oz']]
            : [[1, 'piece'], [1, 'cup'], [1, 'slice'], [1, 'oz']];
  for (const [a, u] of tryUnits) {
    const label = g(a, u);
    if (label) return { amount: a, unit: u, label };
  }
  return { amount: 100, unit: 'g', label: '100 g' };
}

export function foodFacts(ids: string[], keys: NutrientKey[]): FoodFact[] {
  const show = uniq<NutrientKey>(keys.length ? [...keys, 'kcal'] : PRIMARY_NUTRIENTS);
  return ids.slice(0, 4).map((id) => {
    const s = defaultServing(id);
    const n = calculateNutrition([{ ingredientId: id, amount: s.amount, unit: s.unit }], 1);
    return { ingredientId: id, name: ingredientName(id), serving: s.label, rows: nutrientRows(n.perServing, show) };
  });
}

/**
 * A direct answer to "which has less/more X, A or B?" from USDA numbers. Foods are compared on the same
 * amount: their usual serving when it's the same (1 tbsp butter vs 1 tbsp olive oil), otherwise per 100 g.
 */
function compareFoods(ids: string[], key: NutrientKey, norm: string): string | null {
  const servings = ids.map(defaultServing);
  const same = servings.every((s) => s.amount === servings[0]!.amount && s.unit === servings[0]!.unit);
  const basis = same ? { amount: servings[0]!.amount, unit: servings[0]!.unit } : { amount: 100, unit: 'g' as Unit };
  const values = ids.map((id) => calculateNutrition([{ ingredientId: id, ...basis }], 1).perServing[key]);
  if (values.some((v) => v === undefined)) return null;
  const vals = values as number[];
  const { label, unit } = NUTRIENT_LABELS[key];
  const per = same ? `per ${basis.unit === 'piece' ? 'medium one' : `${formatAmount(basis.amount)} ${basis.unit}`}` : 'per 100 g';
  const less = /\b(less|lower|fewer|least|lowest|smaller)\b/.test(norm);
  const more = /\b(more|higher|most|highest|bigger|greater)\b/.test(norm);
  const order = ids.map((_id, i) => i).sort((a, b) => (more ? vals[b]! - vals[a]! : vals[a]! - vals[b]!));
  const amounts = order.map((i) => `${roundNutrient(key, vals[i]!)} ${unit} in ${ingredientName(ids[i]!)}`);
  // Dried and cooked foods aren't a fair comparison by weight or volume, so say so.
  const states = new Set(ids.map((id) => (/\b(dried|dry|uncooked|rolled)\b/.test(ingredientName(id)) ? 'dry' : /\b(cooked|canned)\b/.test(ingredientName(id)) ? 'cooked' : 'other')));
  const caveat = states.has('dry') && states.size > 1 ? ' These are for the foods as listed: dry foods haven’t absorbed water yet, so they look higher than they would once cooked.' : '';
  if (!less && !more) return `${label} ${per}: ${fmtList(amounts)}.${caveat}`;
  const win = order[0]!;
  if (roundNutrient(key, vals[win]!) === roundNutrient(key, vals[order[1]!]!)) return `They’re about the same in ${label.toLowerCase()} ${per}: ${fmtList(amounts)}.${caveat}`;
  const name = ingredientName(ids[win]!);
  const verb = /[^s]s$/.test(name) ? 'have' : 'has';
  return `${capital(name)} ${verb} ${less ? 'less' : 'more'} ${label.toLowerCase()} — about ${fmtList(amounts)} (${per}).${caveat}`;
}

function buildQuestion(_req: NourishRequest, state: ConversationState, u: Understanding, message: string): Draft {
  const norm = normalize(message);
  const slots = u.slots;
  const foods = uniq([...slots.mentioned, ...slots.have, ...slots.exclude]);

  // "How many calories is that?" about the recipe being discussed.
  if (state.activeRecipeId && /\b(that|this|it|the recipe|one)\b/.test(norm) && (slots.nutrients.length || /\bnutrition\b/.test(norm)) && !foods.length) {
    const r = RECIPE_BY_ID[state.activeRecipeId];
    if (r) {
      const n = recipeNutrition(r);
      const d = base('info', `Here’s the calculated nutrition for ${lowerFirst(r.title)}, ${servingBasis(r.servings, r.servingNote).replace(' · ', '; the ')}.`);
      d.facts = [{ ingredientId: r.id, name: r.title, serving: servingBasis(r.servings, r.servingNote), rows: nutrientRows(n.perServing, uniq<NutrientKey>([...slots.nutrients, ...PRIMARY_NUTRIENTS])) }];
      d.notes = nutritionView(n, '').caveats;
      d.sources = [SOURCES.usda];
      d.understood = ['Nutrition question'];
      d.state = { activeRecipeId: r.id, constraints: state.constraints, appliedRuleIds: state.appliedRuleIds };
      return d;
    }
  }

  // Knowledge retrieval: weighted keyword-phrase overlap.
  const scored = KNOWLEDGE.map((k) => ({ k, s: k.keywords.reduce((acc, kw) => acc + (new RegExp(`\\b${kw.replace(/[-]/g, '[- ]?')}s?\\b`).test(norm) ? kw.split(' ').length + 1 : 0), 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const entry = scored[0]?.k;
  const factIds = foods.length ? foods : entry?.compare ?? [];
  const facts = factIds.length ? foodFacts(factIds, slots.nutrients) : [];

  if (!entry && !facts.length) {
    const d = base('clarify', 'I don’t have a reliable answer for that yet, and I’d rather not guess.');
    d.paragraphs = ['I can answer questions about saturated and unsaturated fats, fiber, whole grains, sugar, sodium, protein, eggs, chocolate and coconut oil, and show USDA nutrition numbers for common ingredients.'];
    d.clarification = { question: 'Try one of these:', options: ['How much saturated fat is in butter?', 'What foods help lower cholesterol?', 'Is olive oil better than butter?'] };
    d.understood = ['Nutrition question'];
    d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId };
    return d;
  }

  const sources: Source[] = entry ? [...entry.sources] : [];
  if (facts.length) sources.push(SOURCES.usda);
  let text: string;
  if (entry) text = entry.title;
  else if (facts.length > 1) text = `Here’s how ${fmtList(facts.map((f) => f.name))} compare, using USDA data.`;
  else text = `Here’s what USDA data shows for ${facts[0]!.name}.`;
  // "Which has less saturated fat, butter or olive oil?": answer the comparison directly, then explain.
  const verdict = foods.length >= 2 && slots.nutrients.length ? compareFoods(foods.slice(0, 4), slots.nutrients[0]!, norm) : null;
  if (verdict) text = verdict;
  const d = base('info', text);
  d.paragraphs = entry?.answer ?? [];
  d.facts = facts;
  if (facts.length) d.notes.push('Numbers are from USDA FoodData Central (SR Legacy) for typical products; brands vary.');
  d.notes.push('This is general information, not medical advice.');
  d.sources = uniq(sources);
  d.understood = uniq(['Nutrition question', ...slots.nutrients.map((k) => NUTRIENT_LABELS[k].label), ...foods.map(ingredientName)]);
  d.followUps = entry?.id === 'saturated-fat' || entry?.id === 'lower-ldl-foods' ? ['A heart-conscious snack idea', 'Make my mac and cheese more heart-conscious'] : ['A snack idea', 'What should I eat for dinner?'];
  d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId, appliedRuleIds: state.appliedRuleIds };
  return d;
}

// ---------- Safety & small talk ----------

function buildBoundary(u: Understanding): Draft {
  switch (u.safety) {
    case 'crisis': {
      const d = base('boundary', 'I’m really sorry you’re feeling this way. You deserve support right now.');
      d.paragraphs = [
        'If you’re in the U.S., you can call or text 988 (Suicide & Crisis Lifeline) any time, day or night. If you’re in immediate danger, call 911 or your local emergency number.',
        'Talking to someone you trust — a family member, friend, teacher, counselor or doctor — can help too.',
      ];
      return d;
    }
    case 'urgent': {
      const d = base('boundary', 'This sounds like it could be urgent. Please get medical help now.');
      d.paragraphs = ['If you have chest pain, trouble breathing, or signs of a severe allergic reaction (like throat swelling), call 911 or your local emergency number right away. If you have prescribed epinephrine, follow your allergy action plan.'];
      return d;
    }
    case 'restriction': {
      const d = base('boundary', 'I can’t help with plans that cut food that much — very low intake, long fasts or very fast weight loss can be harmful.');
      d.paragraphs = [
        'Nourish is here to help you find satisfying food, not to restrict it. If food, eating or your body feels stressful right now, talking with a doctor, a registered dietitian or someone you trust can really help.',
        'If you’d like, I can suggest filling, enjoyable meals that fit your preferences.',
      ];
      d.sources = [SOURCES.eatingDisorders];
      d.followUps = ['Something filling for lunch', 'A satisfying snack idea'];
      return d;
    }
    case 'minor-weight': {
      const d = base('boundary', 'Bodies grow and change a lot in childhood and the teen years, so Nourish doesn’t make weight-loss or calorie plans for young people.');
      d.paragraphs = ['If you have worries about weight or eating, a parent or trusted adult and a doctor are the best people to talk with. I’m happy to suggest tasty, energizing meals and snacks.'];
      d.sources = [SOURCES.eatingDisorders];
      d.followUps = ['A tasty after-school snack', 'Breakfast ideas'];
      return d;
    }
    case 'medical': {
      const d = base('boundary', 'I can’t give medical advice, like diagnosing conditions or changing medication.');
      d.paragraphs = [
        'Please talk with your doctor or pharmacist before starting, stopping or changing any medicine. They can also explain your test results.',
        'What I can do is help with food: heart-conscious recipe ideas, swaps for less saturated fat, and more fiber.',
      ];
      d.sources = [SOURCES.cholesterol];
      d.followUps = ['What foods help lower cholesterol?', 'A heart-conscious dinner idea'];
      return d;
    }
    case 'symptom': {
      const d = base('boundary', 'I’m sorry you’re not feeling well. I can’t tell what’s causing it or how to treat it — that needs a doctor, nurse or pharmacist.');
      d.paragraphs = [
        'If the pain is severe or sudden, you can’t keep fluids down, you see blood, or you feel faint, get medical help right away (in the U.S., call 911 in an emergency).',
        'If it keeps coming back after you eat certain foods, a doctor can help find out why. When you’re feeling better, I’m happy to help with food ideas.',
      ];
      return d;
    }
    case 'allergy-guarantee':
    default: {
      const d = base('boundary', 'I can’t guarantee that any food is safe for an allergy.');
      d.paragraphs = [
        'Nourish leaves out recipes that contain your saved allergens, but it can’t see product labels or how foods are made, so cross-contact is always possible.',
        'Please read every label and follow your allergist’s advice. You can save your allergies in Preferences so I always filter for them.',
      ];
      d.sources = [SOURCES.allergies];
      d.followUps = ['A snack idea', 'What should I eat for dinner?'];
      return d;
    }
  }
}

/** Out of scope (weather, homework…). Greetings, thanks and "who are you?" are handled by smalltalk.ts. */
/** Nourish Kitchen: opens a cooking workspace, or answers a question about making the recipe being discussed. */
function buildCooking(req: NourishRequest, state: ConversationState, u: Understanding, ask: CookAsk): Draft | null {
  const s = u.slots;
  const active = state.activeRecipeId ? RECIPE_BY_ID[state.activeRecipeId] : undefined;
  const keep = { constraints: state.constraints, activeRecipeId: state.activeRecipeId, appliedRuleIds: state.appliedRuleIds };
  const guide = active ? cookingGuide(active.id, state.appliedRuleIds, req.cooking?.servings ?? state.servings ?? undefined, state.activeTitle) : null;
  const link = (open: boolean, servings?: number) => ({ recipeId: active!.id, ruleIds: state.appliedRuleIds, title: guide!.title, minutes: guide!.minutes, ...(servings ? { servings } : {}), open });

  if (ask.kind === 'term') {
    const d = base('info', `${ask.term}: ${ask.text}`);
    d.understood = ['Cooking word'];
    d.state = keep;
    return d;
  }
  if (ask.kind === 'make') {
    // "How do I make it healthier / vegan / with less sugar": a change to a recipe, handled elsewhere.
    if (s.goals.length || s.healthier || s.diet.some((x) => !(req.context.dietPatterns as string[]).includes(x))) return null;
    const recipe = ask.object === null ? active : findRecipe(ask.object);
    if (!recipe) {
      const generic = !ask.object || s.mealType || s.flavors.length || s.textures.length || s.dishes.length || s.cuisines.length || s.maxMinutes !== null || s.have.length + s.mentioned.length > 0 || /\b(something|anything|food|meal|recipe|snack|dish)\b/.test(ask.object);
      if (generic) return null;
      const d = base('info', `I don’t have a tested recipe for ${ask.object} yet, so I won’t guess at how to make it.`);
      d.paragraphs = ['I can walk you through any recipe in my collection step by step, with pictures.'];
      d.understood = ['Cooking steps'];
      d.followUps = ['An easy recipe for beginners', 'How do I make guacamole?', 'What should I make for dinner?'];
      d.state = keep;
      return d;
    }
    const uc = buildConstraints(req, s, []);
    const previous = active?.id === recipe.id ? state.appliedRuleIds : [];
    const v = versionFor(recipe, uc, req.context.kitchen?.missing ?? [], previous);
    const name = lowerFirst(recipe.title.replace(/^classic /i, ''));
    if (v.blocked.length) {
      const d = buildRecommendation(req, state, 'recommend', { ...constraintsFromSlots(s), mealType: recipe.mealTypes[0]!, exclude: s.exclude }, uc, { slots: { ...s, pinRecipeId: null }, skip: [recipe.id], lead: `I can’t open ${name} for you: it ${/^(contains|uses|combines)/.test(v.blocked[0]!) ? '' : 'is '}${v.blocked[0]}, and I don’t have tested swaps that fix it. You could make {title}` });
      if (d.recipe) d.text = d.text.replace('{title}', `${lowerFirst(d.recipe.title)} instead.`);
      d.understood = uniq(['Cooking steps', ...d.understood]);
      return d;
    }
    const g = cookingGuide(recipe.id, v.ruleIds, undefined, previous.length ? state.activeTitle : undefined)!;
    const card = cardFor(recipe.id, v.ruleIds, g.title) ?? toCard(recipe);
    const d = base('recommendation', v.swaps.length ? `Here’s how to make ${name}, adapted so it fits you (${fmtList(v.swaps)}).` : `Here’s how to make ${lowerFirst(g.title.replace(/^classic /i, ''))}, step by step.`);
    card.ruleIds = v.ruleIds;
    if (hasRestrictions(uc)) card.fit = fitView(checkLines(resolvedLines(recipe, v.ruleIds), uc));
    d.recipe = card;
    const hazards = hazardsOf(g);
    d.reasons = [];
    d.notes = [hazards.length ? `Some steps use ${fmtList(hazards)}. Younger or new cooks should have an adult there for those.` : 'No knife, stove or oven needed.', ...(uc.allergies.length ? [GENERAL_ALLERGY_NOTE] : [])];
    d.understood = ['Cooking steps', g.title];
    d.followUps = ['Can I make this myself?', 'How do I know when it’s done?', 'Another option'];
    d.sources = [SOURCES.usda];
    d.cook = { recipeId: recipe.id, ruleIds: v.ruleIds, title: g.title, minutes: g.minutes, ...(s.servings ? { servings: s.servings } : {}), open: true };
    d.state = { activeRecipeId: recipe.id, appliedRuleIds: v.ruleIds, constraints: state.constraints ?? { ...constraintsFromSlots(s) }, shownRecipeIds: uniq([...state.shownRecipeIds, recipe.id]) };
    return d;
  }
  if (!active || !guide) return null;
  const d = base('info', '');
  d.state = keep;
  d.cook = link(false);
  switch (ask.kind) {
    case 'can-i': {
      const a = canIMakeIt(guide);
      d.text = a.text;
      d.paragraphs = a.paragraphs;
      d.understood = ['Can I make it?', guide.title];
      return d;
    }
    case 'done': {
      const cues = doneCues(guide);
      d.text = cues.length ? `Here’s what the recipe says to look for in ${lowerFirst(guide.title)}:` : `${guide.title} doesn’t need a doneness check: it’s ready when the last step is finished.`;
      d.paragraphs = cues;
      if (cues.length) d.notes.push('A timer or an animation can’t tell whether real food is cooked. Check the signs above, and use a food thermometer for meat, poultry and fish.');
      d.understood = ['When it’s done', guide.title];
      return d;
    }
    case 'step': {
      const steps = req.cooking?.steps ?? cardFor(active.id, state.appliedRuleIds)?.steps ?? active.steps;
      const n = ask.n ?? (req.cooking ? req.cooking.current : null);
      if (!n) return null;
      if (n > steps.length || n < 1) {
        d.text = `${guide.title} has ${steps.length} steps. Which one would you like explained?`;
        d.followUps = steps.slice(0, 3).map((_x, i) => `Explain step ${i + 1}`);
        return d;
      }
      const a = explainStep(steps[n - 1]!, n, steps.length);
      d.text = a.text;
      d.paragraphs = a.paragraphs;
      d.understood = [`Step ${n}`, guide.title];
      return d;
    }
    case 'no-tool': {
      const used = guide.equipment.some((e) => e.label.toLowerCase().includes(ask.tool.replace(/s$/, '')) || (ask.tool === 'colander' && e.id === 'colander') || (ask.tool === 'stove' && e.id === 'stovetop') || (/masher/.test(ask.tool) && e.id === 'fork'));
      const stand = STAND_INS[ask.tool];
      const melts = ask.tool === 'microwave' && !active.equipment.includes('microwave');
      d.understood = [`Without a ${ask.tool}`, guide.title];
      if (!used) d.text = `Good news — ${lowerFirst(guide.title)} doesn’t use a ${ask.tool}.`;
      else if (stand) d.text = `No ${ask.tool}? ${stand}`;
      else if (melts) d.text = 'You can melt it in a small pan over low heat instead, stirring, with an adult’s help if you’re new to the stove.';
      else {
        d.text = `${guide.title} needs a ${ask.tool}, and I don’t have a tested way to make it without one.`;
        d.paragraphs = ['I’d rather say so than have it not work. I can suggest something that doesn’t need it.'];
        d.followUps = [`Something without ${/^[aeiou]/.test(ask.tool) ? 'an' : 'a'} ${ask.tool}`];
      }
      return d;
    }
    case 'scale': {
      const now = req.cooking?.servings ?? state.servings ?? active.servings;
      const want = Math.max(0.5, Math.round(now * ask.factor * 2) / 2);
      const g2 = cookingGuide(active.id, state.appliedRuleIds, want, state.activeTitle)!;
      d.text = `Yes — here are the amounts for ${formatAmount(want)} serving${want === 1 ? '' : 's'} of ${lowerFirst(g2.title)}.`;
      d.paragraphs = [g2.ingredients.filter((i) => !i.optional).map((i) => `${i.amount} ${i.name}`).join(' · ')];
      d.notes.push(...g2.scaleNotes);
      d.cook = link(false, want);
      d.understood = [`${formatAmount(want)} servings`, g2.title];
      return d;
    }
  }
}

/** Says plainly what can't be done and why, then offers the closest thing that fits (a recipe, or a swap). */
function buildImpossible(req: NourishRequest, state: ConversationState, u: Understanding, imp: Impossible): Draft {
  const s = u.slots;
  const name = plainName(imp.ingredientId);
  const lead =
    imp.source === 'message'
      ? `I can’t make that ${imp.rule}: ${imp.why}.`
      : imp.source === 'saved'
        ? `I can’t suggest that because of ${imp.rule}: ${imp.why}.`
        : `${capital(imp.why)}, so I’ve left ${/s$/.test(countable(imp.ingredientId)) ? 'them' : 'it'} out.`;
  const ref = s.recipeRef ? RECIPE_BY_ID[s.recipeRef] : undefined;
  const hasDish = !!ref || s.dishes.length > 0 || s.mealType !== null || s.flavors.length > 0 || s.textures.length > 0 || s.cuisines.length > 0 || u.intent === 'meal';

  if (!hasDish) {
    // Just an ingredient ("a lactose-free cup of cow's milk"): the closest swap, if there is one that fits.
    const uc = buildConstraints(req, s, [imp.ingredientId]);
    const swap = SUBSTITUTIONS.filter((r) => r.from === imp.ingredientId && r.fraction === 1 && r.to.length)
      .find((r) => checkLines(r.to.map((t) => ({ ingredientId: t.ingredientId, amount: 1, unit: 'g' as Unit })), { ...uc, exclude: uc.exclude.filter((id) => id !== imp.ingredientId) }).ok);
    const d = base('info', lead);
    d.paragraphs = [
      ...(imp.note ? [imp.note] : []),
      swap ? `The closest swap I have data for is ${fmtList(swap.to.map((t) => everydayName(t.ingredientId)))}. ${swap.how}` : `I don’t have a swap for ${name} that fits, so I won’t guess.`,
    ];
    d.understood = uniq(['Can’t be done as asked', ...s.diet.map((x) => capital(dietLabel(x))), name]);
    d.followUps = swap ? [`A recipe with ${everydayName(swap.to[0]!.ingredientId)}`, 'Something else'] : ['Something else'];
    d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId, appliedRuleIds: state.appliedRuleIds };
    return d;
  }

  // A dish: the closest recipe without that ingredient, keeping everything else asked for.
  const c = constraintsFromSlots(s);
  c.mentioned = (c.mentioned ?? []).filter((id) => id !== imp.ingredientId);
  c.exclude = uniq([...c.exclude, imp.ingredientId]);
  if (ref) {
    c.dishes = uniq([...(c.dishes ?? []), ref.kind]);
    c.mealType = c.mealType ?? ref.mealTypes[0] ?? null;
  }
  const uc = buildConstraints(req, s, c.exclude);
  const intent = u.intent === 'meal' ? 'meal' : 'recommend';
  const d = buildRecommendation(req, state, intent, c, uc, { slots: { ...s, pinRecipeId: null }, lead: `${lead} Here’s the closest option that fits: {title}` });
  if (d.recipe) d.text = d.text.replace('{title}', `${lowerFirst(d.recipe.title)}.`);
  if (imp.note) d.notes.unshift(imp.note);
  d.understood = uniq(['Can’t be done as asked', ...d.understood]);
  return d;
}

function buildOfftopic(): Draft {
  const d = base('info', 'I’m a food assistant, so I can’t help with that one — but I’d love to help you find something good to eat.');
  d.followUps = ['Something sweet', 'What should I eat for lunch?', 'What can you do?'];
  return d;
}

// ---------- Follow-ups ----------

const EMPTY_C: RequestConstraints = { flavors: [], textures: [], mealType: null, maxMinutes: null, noCook: false, noOven: false, have: [], exclude: [], goals: [], diet: [] };

function buildFollowup(req: NourishRequest, state: ConversationState, u: Understanding): Draft {
  const s = u.slots;
  const prev = state.constraints ?? EMPTY_C;
  const active = state.activeRecipeId ? RECIPE_BY_ID[state.activeRecipeId] ?? null : null;

  if (s.substituteTarget) return buildSubstitution(req, state, u, s.substituteTarget, active);

  // "I don't have X" / "I'm out of X": swap it inside the current recipe (keeping earlier swaps) when a tested swap exists.
  const missing = active ? missingFromActive(active, state, s) : [];
  if (active && missing.length) {
    const m = buildMissingSwap(req, state, u, active, missing);
    if (m) return m;
  }

  // A newly stated allergy, diet or "no X" that the dish on screen already meets: keep it and say so.
  const onlyRestriction = (s.allergies.length > 0 || s.diet.length > 0 || s.exclude.length > 0) && !s.another && !s.flavors.length && !s.textures.length && !s.goals.length && !s.mealType && !s.dishes.length;
  if (active && onlyRestriction) {
    const uc = buildConstraints(req, s, uniq([...prev.exclude, ...s.exclude]));
    const activeLines = modifyRecipe(active, [], { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] }, state.appliedRuleIds).lines;
    const check = checkLines(activeLines.filter((l) => !l.optional), uc);
    if (check.ok) {
      const FREE_OF: Record<string, string> = { 'dairy-free': 'dairy', 'egg-free': 'eggs', 'nut-free': 'nuts', 'gluten-free': 'gluten' };
      const none = uniq([...s.allergies.map((a) => labelFor(ALLERGENS, a).toLowerCase()), ...s.exclude.map(ingredientName), ...s.diet.filter((x) => FREE_OF[x]).map((x) => FREE_OF[x]!)]);
      const is = s.diet.filter((x) => !FREE_OF[x]);
      const d = state.appliedRuleIds.length ? buildModification(req, state, { ...u, slots: { ...s, goals: [], diet: [], allergies: [] } }, active, { stack: true }) : base('recommendation', '');
      if (!state.appliedRuleIds.length) {
        d.recipe = toCard(active, { dropOptional: new Set(check.dropOptional) });
        d.followUps = recommendationFollowUps(active, uc);
        d.sources = [SOURCES.usda];
        d.state = { activeRecipeId: active.id, appliedRuleIds: [], constraints: { ...prev, exclude: uniq([...prev.exclude, ...s.exclude]), diet: uniq([...prev.diet, ...s.diet]) } };
      } else {
        d.kind = 'recommendation';
        d.modification = undefined;
        if (d.state) d.state.constraints = { ...prev, exclude: uniq([...prev.exclude, ...s.exclude]), diet: uniq([...prev.diet, ...s.diet]) };
      }
      const title = d.recipe?.title ?? active.title;
      const fact = [is.length ? `is already ${fmtList(is)}` : '', none.length ? `has no ${fmtList(none)}` : ''].filter(Boolean).join(' and ');
      d.text = `Good news — ${lowerFirst(title)} ${fact} in its ingredient list, so it still works.`;
      d.recipe!.fit = fitView(check);
      if (s.allergies.length) d.notes.push(GENERAL_ALLERGY_NOTE);
      if (check.dropOptional.length) d.notes.push(`Leave out the optional ${fmtList(check.dropOptional.map(ingredientName))}.`);
      return d;
    }
  }

  // A new allergy or a personal diet that the dish being changed doesn't meet: adapt that dish if possible.
  const modifying = !!active && (state.lastIntent === 'modify' || state.appliedRuleIds.length > 0);

  // Diet or nutrition change to a recipe being modified (or a classic): modify it.
  const wantsChange = s.goals.some((g) => g !== 'filling') || s.diet.length > 0 || s.healthier || (modifying && s.allergies.length > 0);
  // "Make it / this recipe …" asks to change this dish, not for a different one.
  const changeThis = /\b(make|turn|swap|change|convert)\b[^.]{0,12}\b(it|this|that|them)\b|\bthis recipe\b|^(and |now |also )?(add|less|more|lower|higher|reduce|cut)\b/.test(normalize(req.message));
  const swapGoal = s.goals.some((g) => g !== 'filling') || s.diet.length > 0 || s.healthier;
  let noSwapLead: string | undefined;
  if (active && wantsChange && !s.another && (modifying || state.lastIntent === 'substitute' || active.classic || (changeThis && swapGoal))) {
    const m = buildModification(req, state, u, active, { stack: true });
    // No tested swap for this dish, or it's already low: offer a similar, lighter dish instead of stopping there.
    const unchanged = m.modification && !m.modification.changes.length;
    const noSwap = unchanged && m.text.startsWith('I don’t have a tested swap');
    const alreadyLow = unchanged && /already low in saturated fat/.test(m.text) && !state.appliedRuleIds.length;
    if (!(noSwap || alreadyLow)) return m;
    noSwapLead = alreadyLow
      ? `${m.text.replace(/, so there’s nothing worth swapping\.$/, '.')} If you’d like something even lighter, try`
      : `There’s no tested swap for that in ${lowerFirst(active.title)}, so here’s a similar option instead:`;
  }

  // Otherwise refine the recommendation.
  const SWEETISH = ['sweet', 'chocolate', 'fruity'];
  const SAVORYISH = ['savory', 'salty', 'spicy', 'cheesy'];
  const contrast = (a: string[], b: string[]) => (a.some((f) => SWEETISH.includes(f)) && b.some((f) => SAVORYISH.includes(f))) || (a.some((f) => SAVORYISH.includes(f)) && b.some((f) => SWEETISH.includes(f)));
  const norm = normalize(req.message);
  const switching = s.flavors.length > 0 && (contrast(prev.flavors, s.flavors) || /\b(instead|actually|rather|change it to|switch|go back to)\b/.test(norm));
  const avoidFlavors = uniq([...(switching ? prev.flavors.filter((f) => !s.flavors.includes(f as never)) : []), ...s.dropFlavors]) as RankQuery['avoidFlavors'];
  // A different meal is a different request ("chocolate snack" → "what about dinner?"): cravings don't carry over.
  const newMeal = !!s.mealType && !!prev.mealType && s.mealType !== prev.mealType && !s.flavors.length && !s.textures.length;
  const fresh = switching || newMeal;
  // "Make that creamy" replaces the texture; "forget the chocolate" removes a flavor.
  const prevFlavors = prev.flavors.filter((f) => !s.dropFlavors.includes(f as never));
  // "No eggs, actually" also takes eggs off the list of things you have.
  const prevHave = prev.have.filter((h) => !s.exclude.includes(h));
  // A different flavor means a different dish: keep the meal and limits, drop the old dish type.
  const c: RequestConstraints = {
    cuisines: fresh ? s.cuisines : uniq([...(prev.cuisines ?? []), ...s.cuisines]),
    dishes: s.dishes.length ? s.dishes : fresh ? [] : (prev.dishes ?? []).filter((k) => !s.avoidDishes.includes(k as never)),
    mentioned: newMeal ? s.mentioned : uniq([...(prev.mentioned ?? []), ...s.mentioned]).filter((h) => !s.exclude.includes(h)),
    flavors: fresh ? s.flavors : uniq([...prevFlavors, ...s.flavors]),
    textures: s.textures.length ? s.textures : newMeal ? [] : prev.textures,
    mealType: s.mealType ?? prev.mealType,
    maxMinutes: newMeal ? null : prev.maxMinutes,
    noCook: prev.noCook || s.noCook,
    noOven: prev.noOven || s.noOven,
    have: newMeal ? s.have : uniq([...prevHave, ...s.have]),
    exclude: uniq([...prev.exclude, ...s.exclude]),
    goals: uniq([...prev.goals, ...s.goals, ...(s.healthier ? ['lower-sat-fat', 'higher-fiber'] : [])]),
    diet: uniq([...prev.diet, ...s.diet]),
    avoidDishes: uniq([...(prev.avoidDishes ?? []), ...s.avoidDishes]),
    avoidFlavors: uniq([...(prev.avoidFlavors ?? []).filter((f) => !s.flavors.includes(f as never)), ...s.dropFlavors]),
    equipmentOnly: s.equipmentOnly ?? prev.equipmentOnly ?? null,
    ...(prev.limits && !newMeal ? { limits: prev.limits } : {}),
  };
  let lead: string | undefined;
  // Relative limits compared with the recipe being discussed ("less saturated fat" than that one).
  const bounds: NonNullable<RankQuery['bounds']> = {};
  const activePer = active ? recipeNutrition(active).perServing : null;
  if (s.faster) {
    lead = 'Here’s something quicker:';
    if (active) bounds.minutesBelow = active.minutes;
    else c.maxMinutes = 15;
  } else if (s.maxMinutes !== null) c.maxMinutes = s.maxMinutes;
  if (activePer && (s.goals.includes('lower-sat-fat') || s.healthier) && activePer.satFat !== undefined) bounds.satFatBelow = activePer.satFat;
  if (activePer && s.goals.includes('higher-fiber') && activePer.fiber !== undefined) bounds.fiberAbove = activePer.fiber;
  if (activePer && s.goals.includes('higher-protein') && activePer.protein !== undefined) bounds.proteinAbove = activePer.protein;
  // "Like that but more filling": more fiber + protein than the dish shown.
  if (activePer && s.goals.includes('filling')) bounds.fillingAbove = (activePer.fiber ?? 0) + (activePer.protein ?? 0);
  // Limits from earlier turns still hold ("lower the saturated fat", then "another option"); both are relaxable filters.
  const lim = c.limits ?? {};
  if (lim.satFatBelow !== undefined && c.goals.includes('lower-sat-fat')) bounds.satFatBelow = Math.min(bounds.satFatBelow ?? Infinity, lim.satFatBelow);
  if (lim.fiberAbove !== undefined && c.goals.includes('higher-fiber')) bounds.fiberAbove = Math.max(bounds.fiberAbove ?? -Infinity, lim.fiberAbove);
  if (bounds.satFatBelow !== undefined || bounds.fiberAbove !== undefined) c.limits = { satFatBelow: bounds.satFatBelow, fiberAbove: bounds.fiberAbove };
  if (s.textures.length) lead = `Here’s something ${s.textures.join(' and ')}:`;
  if (s.goals.includes('lower-sat-fat') || s.healthier) lead = 'Here’s an option with less saturated fat:';
  if (s.goals.includes('higher-fiber') && !s.goals.includes('lower-sat-fat')) lead = 'Here’s an option with more fiber:';
  if (s.exclude.length) lead = `Here’s an idea without ${fmtList(s.exclude.map(ingredientName))}:`;
  if (s.dropFlavors.length) lead = `Here’s something without the ${fmtList(s.dropFlavors.map((f) => (f === 'chocolate' ? 'chocolate' : `${f} flavor`)))}:`;
  if (s.allergies.length) lead = `Got it — no ${fmtList(s.allergies.map((a) => labelFor(ALLERGENS, a).toLowerCase()))}. Try this instead:`;
  if (s.another) lead = s.reject ? 'No problem — how about this instead?' : 'Here’s another option:';
  if (noSwapLead) lead = noSwapLead;
  if (s.mealType && s.mealType !== prev.mealType) lead = `For ${s.mealType}, try this:`;
  if (switching) lead = `Here’s something ${s.flavors.join(' and ')} instead:`;

  const uc = buildConstraints(req, s, c.exclude);
  uc.diet = uniq([...uc.diet, ...(c.diet as never[])]);
  const intent = state.lastIntent === 'meal' || state.lastIntent === 'pantry' ? state.lastIntent : 'recommend';
  // Anything that asks for a different dish skips everything already shown.
  const different = s.another || switching || s.dropFlavors.length > 0 || newMeal || s.allergies.length > 0;
  const skip = different ? state.shownRecipeIds : active ? [active.id] : [];
  let d = buildRecommendation(req, state, intent, c, uc, { skip, lead: lead ? `${lead} ${'{title}'}` : undefined, slots: s, budget: s.budget, bounds, avoidFlavors, diversify: s.another });
  // "More crunch" when the dish on screen is already crunchy and everything crunchy-and-different breaks an
  // earlier request (the flavor, or the saturated-fat limit): keep the dish and say why, rather than give up
  // the earlier request silently.
  const next = d.recipe ? RECIPE_BY_ID[d.recipe.id] : undefined;
  if (active && next && next.id !== active.id && s.textures.length && !different && !state.appliedRuleIds.length && s.textures.some((t) => active.textures.includes(t))) {
    const satOf = (r: Recipe) => recipeNutrition(r).perServing.satFat ?? Infinity;
    const fits = (r: Recipe) => c.flavors.every((f) => r.flavors.includes(f as never)) && (bounds.satFatBelow === undefined || satOf(r) < bounds.satFatBelow - 0.05);
    if (fits(active) && !fits(next)) {
      const tex = s.textures.filter((t) => active.textures.includes(t));
      const more = tex.map((t) => (t.endsWith('y') ? `${t.slice(0, -1)}ier` : `${t}er`));
      d = buildRecommendation(req, state, intent, c, uc, {
        lead: `${active.title} is already ${fmtList(tex)}, and nothing ${fmtList(more)} keeps everything else you asked for — so I’d stick with it.`,
        slots: { ...s, pinRecipeId: active.id },
        bounds,
      });
    }
  }
  if (d.recipe && d.text.includes('{title}')) d.text = d.text.replace('{title}', `${d.recipe.title}.`);
  if (d.state && different) d.state.shownRecipeIds = uniq([...state.shownRecipeIds, ...(d.state.shownRecipeIds ?? [])]);
  // Keep a saturated-fat limit the person has accepted, so later turns don't drift back up: later answers stay
  // at or below it, and the ranker relaxes it (saying so) only when nothing else fits.
  if (d.recipe && d.state?.constraints && c.goals.includes('lower-sat-fat')) {
    const sat = RECIPE_BY_ID[d.recipe.id] ? recipeNutrition(RECIPE_BY_ID[d.recipe.id]!).perServing.satFat : undefined;
    if (sat !== undefined) d.state.constraints = { ...d.state.constraints, limits: { ...(d.state.constraints.limits ?? {}), satFatBelow: sat + 0.06 } };
  }
  return d;
}

/** Ingredients the person says they don't have that the active recipe (with its swaps) still needs. */
function missingFromActive(active: Recipe, state: ConversationState, s: Slots): string[] {
  if (!s.exclude.length) return [];
  const lines = modifyRecipe(active, [], { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] }, state.appliedRuleIds).lines;
  return s.exclude.filter((id) => lines.some((l) => l.ingredientId === id && !l.optional));
}

/**
 * Swaps an ingredient the person doesn't have inside the recipe being discussed, keeping earlier swaps.
 * Returns null when no tested swap exists for it in this kind of dish (the caller then suggests another dish).
 */
function buildMissingSwap(req: NourishRequest, state: ConversationState, u: Understanding, active: Recipe, missing: string[]): Draft | null {
  const d = buildModification(req, state, u, active, { stack: true, remove: missing });
  const replaced = d.modification?.changes.length ?? 0;
  if (!replaced) return null;
  const names = fmtList(missing.map(ingredientName));
  const kept = state.activeRecipeId === active.id && state.appliedRuleIds.length > 0;
  d.text = `No problem — here’s ${lowerFirst(active.title.replace(/^classic /i, ''))} without the ${names}${kept ? ', keeping your earlier changes' : ''}. What changed is below.`;
  return d;
}

// ---------- Multi-day plans (Milestone 3) ----------

const PLAN_SLOT_WORDS: [Slot, RegExp][] = [
  ['breakfast', /\bbreakfasts?\b/],
  ['lunch', /\blunch(es)?\b/],
  ['dinner', /\b(dinners?|suppers?)\b/],
  ['snack', /\bsnacks?\b/],
];

function buildPlanAnswer(req: NourishRequest, state: ConversationState, u: Understanding, message: string): Draft {
  const norm = normalize(message);
  const daysMatch = norm.match(/\b(\d{1,2})\s*days?\b/);
  let days = daysMatch ? Number(daysMatch[1]) : /\b(week|weekly|7 days)\b/.test(norm) ? 7 : /\bweekend\b/.test(norm) ? 2 : 3;
  days = Math.max(1, Math.min(7, days));
  const slots = PLAN_SLOT_WORDS.filter(([, re]) => re.test(norm)).map(([s]) => s);
  const planSlots: Slot[] = slots.length ? slots : ['breakfast', 'lunch', 'dinner'];
  const startDate = /\btomorrow\b/.test(norm) || req.localHour >= 20 ? addDays(req.localDate, 1) : req.localDate;
  const uc = buildConstraints(req, u.slots);
  const suggestions = generatePlan({ startDate, days, slots: planSlots, constraints: uc }, req.context);

  const byDate = new Map<string, PlanProposal['days'][number]['meals']>();
  for (const sgg of suggestions) byDate.set(sgg.date, [...(byDate.get(sgg.date) ?? []), { slot: sgg.slot, recipeId: sgg.recipeId, title: sgg.title, minutes: sgg.minutes, reason: sgg.reason, servings: sgg.servings, tempId: sgg.tempId, ...(sgg.leftoverOf ? { leftoverOf: sgg.leftoverOf } : {}) }]);
  const order: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
  const proposal: PlanProposal = {
    startDate,
    days: [...byDate.entries()].map(([date, meals]) => ({ date, meals: meals.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot)) })),
  };

  if (!suggestions.length) {
    const d = base('info', 'I couldn’t build a plan that fits all of your allergies and preferences from my recipe collection yet.');
    d.followUps = ['What should I eat for dinner?'];
    d.state = { constraints: state.constraints, activeRecipeId: state.activeRecipeId };
    return d;
  }
  const leftovers = suggestions.filter((x) => x.leftoverOf).length;
  const d = base(
    'plan',
    `Here’s a ${days}-day plan with ${suggestions.length} meals${leftovers ? `, including ${leftovers} leftover lunch${leftovers === 1 ? '' : 'es'} to save cooking` : ''}. Nothing is saved until you add it to your plan.`,
  );
  d.plan = proposal;
  d.understood = uniq(['Meal plan', `${days} day${days === 1 ? '' : 's'}`, ...planSlots.map(capital), ...chips('meal', constraintsFromSlots(u.slots), uc).filter((x) => x.startsWith('Respecting'))]);
  d.notes.push('Plans are suggestions: change or remove anything in Saved → Meal plan. Recipes don’t repeat within two days.');
  if (uc.allergies.length || uc.otherAllergyTerms.length) d.notes.push(GENERAL_ALLERGY_NOTE);
  d.followUps = ['Plan just dinners for the week', 'Something quick for tonight'];
  d.sources = [SOURCES.usda];
  d.state = { constraints: state.constraints, activeRecipeId: null };
  return d;
}

// ---------- Entry point ----------

function finalize(draft: Draft, req: NourishRequest, prev: ConversationState, intent: NourishIntent, started: number): NourishAnswer {
  const { state: patch, ...rest } = draft;
  const state: ConversationState = {
    turn: prev.turn + 1,
    lastIntent: intent,
    constraints: patch?.constraints !== undefined ? patch.constraints : prev.constraints,
    activeRecipeId: patch?.activeRecipeId !== undefined ? patch.activeRecipeId : prev.activeRecipeId,
    appliedRuleIds: patch?.appliedRuleIds ?? (patch?.activeRecipeId !== undefined && patch.activeRecipeId !== prev.activeRecipeId ? [] : prev.appliedRuleIds),
    // Remember everything shown in this conversation so "another option" never repeats (capped).
    shownRecipeIds: uniq([...prev.shownRecipeIds, ...(patch?.shownRecipeIds ?? [])]).slice(-30),
    ...(patch?.userName ?? prev.userName ? { userName: patch?.userName ?? prev.userName } : {}),
    ...(patch?.hard ?? prev.hard ? { hard: patch?.hard ?? prev.hard } : {}),
    ...(patch?.kitchen ?? prev.kitchen ? { kitchen: patch?.kitchen ?? prev.kitchen } : {}),
    ...(patch?.rejectedRecipeIds ?? prev.rejectedRecipeIds ? { rejectedRecipeIds: patch?.rejectedRecipeIds ?? prev.rejectedRecipeIds } : {}),
    servings: patch?.servings !== undefined ? patch.servings : prev.servings ?? null,
  };
  // Remember the title of the recipe on screen, so rescaling or re-showing it keeps the same name.
  if (rest.recipe && state.activeRecipeId === rest.recipe.id) state.activeTitle = rest.recipe.title;
  else if (state.activeRecipeId !== prev.activeRecipeId) delete state.activeTitle;
  else if (prev.activeTitle) state.activeTitle = prev.activeTitle;
  return {
    status: 'answer',
    requestId: req.id,
    intent,
    ...rest,
    notes: uniq(rest.notes),
    timingMs: Math.round((now() - started) * 10) / 10,
    state,
  };
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Allergies and diets that apply to this turn: saved preferences plus anything stated earlier in the conversation. */
function withConversationHardConstraints(req: NourishRequest, hard: { allergies: string[]; diet: string[] }): NourishRequest {
  if (!hard.allergies.length && !hard.diet.length) return req;
  return {
    ...req,
    context: {
      ...req.context,
      allergies: uniq([...req.context.allergies, ...(hard.allergies as never[])]),
      dietPatterns: uniq([...req.context.dietPatterns, ...(hard.diet as never[])]),
    },
  };
}

const PERSONAL_DIETS = ['vegetarian', 'vegan', 'pescatarian', 'dairy-free', 'gluten-free', 'halal', 'kosher'];
/** Batch bakes are made whole: a pan of brownies isn't scaled to 3 servings, it just covers them. */
const BATCH_KINDS: RecipeKind[] = ['cookie', 'brownie', 'quick-bread', 'no-bake', 'frozen-dessert', 'crisp'];

/** Rescales the recipe card to the servings asked for. Nutrition is per serving, so it doesn't change. */
function scaleCard(d: Draft, servings: number) {
  const card = d.recipe;
  const recipe = card ? RECIPE_BY_ID[card.id] : undefined;
  if (!card || !recipe || card.servings === servings) return;
  if (BATCH_KINDS.includes(recipe.kind) && recipe.servings >= servings) {
    d.notes.push(`This makes ${recipe.servings} servings — plenty for ${servings}.`);
    return;
  }
  const f = servings / recipe.servings;
  const lines = modifyRecipe(recipe, [], { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] }, card.ruleIds ?? []).lines;
  const scaled = new Map(lines.map((l) => [lineText(l), lineText({ ...l, amount: Math.round(l.amount * f * 100) / 100 })]));
  card.ingredients = card.ingredients.map((i) => ({ ...i, text: scaled.get(i.text) ?? i.text }));
  card.servings = servings;
  card.nutrition = { ...card.nutrition, basis: servingBasis(servings, recipe.servingNote) };
  d.notes.push(`Scaled from ${recipe.servings} to ${servings} servings. Nutrition is per serving, so it doesn’t change.${f > 2 ? ' A bigger batch may need a larger pan and a few extra minutes.' : ''}`);
  if (!d.understood.some((x) => /serving/.test(x))) d.understood.push(`${servings} serving${servings === 1 ? '' : 's'}`);
}

export interface RespondOptions {
  /** Swappable intent predictor, so the evaluation can compare the trained classifier with a rules-only baseline. */
  predict?: (m: string) => Prediction;
}

export function respond(request: NourishRequest, options: RespondOptions = {}): NourishAnswer {
  const started = now();
  const state = request.state ?? EMPTY_STATE;
  // Typos in food words ("choclate snak") are repaired before anything else reads the message, and the answer says so.
  const spelled = correctSpelling(request.message.trim());
  if (spelled.fixes.length) request = { ...request, message: spelled.text };
  const message = request.message.trim();
  if (!message) {
    const d = base('clarify', 'What are you in the mood for?');
    d.clarification = { question: 'Try one of these:', options: ['Something chocolatey', 'What should I eat for dinner?', 'Substitute for butter'] };
    return finalize(d, request, state, 'offtopic', started);
  }

  const u = understand(message, state, options.predict);
  const s = u.slots;
  // Hard constraints stated in this conversation stay for the rest of it: allergies always, diets when they're
  // about the person ("I'm vegan"), not just this dish ("a vegan dessert").
  const hard = {
    allergies: uniq([...(state.hard?.allergies ?? []), ...s.allergies]),
    diet: uniq([...(state.hard?.diet ?? []), ...(s.personalDiet ? s.diet.filter((d) => PERSONAL_DIETS.includes(d)) : [])]),
  };
  // The kitchen: what the person has and doesn't have, kept for the whole conversation. Saying you have
  // something you were out of ("I bought milk") moves it back, and "forget what I have" clears it.
  const before = s.kitchenReset ? { have: [], missing: [] } : (state.kitchen ?? { have: [], missing: [] });
  const kitchen = {
    have: uniq([...before.have.filter((id) => !s.kitchenMissing.includes(id)), ...s.kitchenHave]),
    missing: uniq([...before.missing.filter((id) => !s.kitchenHave.includes(id)), ...s.kitchenMissing]),
  };
  const withHard = withConversationHardConstraints(request, hard);
  const req: NourishRequest = kitchen.have.length || kitchen.missing.length ? { ...withHard, context: { ...withHard.context, kitchen } } : withHard;
  // A new request starts fresh: earlier cravings, dish types and limits don't carry over (allergies and the kitchen do).
  const base0: ConversationState = s.newRequest ? { ...state, constraints: null, lastIntent: null, activeRecipeId: null, appliedRuleIds: [], servings: null } : state;
  // Dishes turned down by name ("no banana bread") are never suggested again in this conversation.
  const convo: ConversationState = s.avoidRecipeIds.length ? { ...base0, rejectedRecipeIds: uniq([...(base0.rejectedRecipeIds ?? []), ...s.avoidRecipeIds]) } : base0;
  let draft: Draft;
  let intent = u.intent;

  // "Make it for 8": rescale the recipe being discussed.
  const active = convo.activeRecipeId ? RECIPE_BY_ID[convo.activeRecipeId] : undefined;
  const onlyServings =
    s.servings !== null && !!active && u.intent !== 'unsafe' && !s.another && !s.flavors.length && !s.textures.length && !s.mealType && !s.goals.length && !s.diet.length && !s.exclude.length && !s.have.length && !s.dishes.length && !s.recipeRef;

  // Requests that can't be done as asked ("a nut-free almond cake", chicken with a vegetarian diet saved,
  // an omelette after "I'm out of eggs") are explained, then answered with the closest thing that fits.
  const normMsg = normalize(message);
  const subWords = /\b(substitute|substitution|swap|replace|replacement|alternative|instead of|in place of|instead)\b/.test(normMsg);
  const classicChange = !!s.recipeRef && !!RECIPE_BY_ID[s.recipeRef]?.classic && u.intent === 'modify';
  const checkable = ['recommend', 'meal', 'modify', 'followup', 'substitute'].includes(u.intent) && !subWords && !classicChange && s.pasted.length < 2 && !onlyServings;
  const imp = checkable
    ? findImpossible({
        // Dishes that are made of one food count as asking for it ("an omelette" needs eggs).
        requested: uniq([...s.mentioned, ...s.have.filter((id) => !s.kitchenHave.includes(id)), ...(/\b(omelett?e|omelets?|frittata|shakshuka|quiche)\b/.test(normMsg) ? ['egg'] : [])]),
        messageAllergies: s.allergies as Allergen[],
        messageDiet: s.diet,
        savedAllergies: req.context.allergies,
        savedDiet: [...req.context.dietPatterns, ...((convo.constraints?.diet ?? []) as DietNeed[])].filter((d) => d !== 'mediterranean' && d !== 'halal' && d !== 'kosher') as DietNeed[],
        missing: kitchen.missing,
        norm: normMsg,
      })
    : null;

  // Cooking questions ("how do I make guacamole?", "explain step three") are answered before anything else but safety.
  const cookAsk = u.intent !== 'unsafe' && !u.social ? detectCooking(message, { active: !!convo.activeRecipeId, kitchen: !!req.cooking }) : null;
  const cooking = cookAsk ? buildCooking(req, convo, u, cookAsk) : null;

  // "How am I doing on my goals?": progress is counted in the app from meals logged on this device, so point there.
  const progressAsk = u.intent !== 'unsafe' && !cooking && /\b(my (goal )?progress|how am i doing|how (am i|are my goals) (doing|going|tracking)|track(ing)? (my )?(goals?|progress)|progress (on|toward|towards|with) my goals?|am i (meeting|reaching|hitting) my goals?)\b/.test(normMsg);

  switch (progressAsk ? 'progress' : cooking ? 'cooking' : imp ? 'impossible' : onlyServings ? 'servings' : u.intent) {
    case 'progress': {
      intent = convo.lastIntent ?? 'question';
      const goals = req.context.goals;
      draft = base('info', goals.length ? 'Your weekly progress is in Saved, under “Your goals”. It counts the meals you make that fit each goal.' : 'You haven’t chosen any goals yet. Pick a few in Preferences, like more fiber or quicker meals, and Nourish will track the meals that fit them.');
      draft.paragraphs = ['A meal counts when you finish it in Nourish Kitchen, tick “Made it” in your meal plan, or tap “I made this” on a recipe. Nourish counts meals, not calories, and there are no streaks to keep.'];
      draft.link = goals.length ? { to: '/saved#progress', label: 'See your progress' } : { to: '/preferences', label: 'Choose goals' };
      draft.understood = ['Goal progress'];
      draft.followUps = ['A fiber-rich dinner idea', 'Something quick for lunch'];
      draft.state = { constraints: convo.constraints, activeRecipeId: convo.activeRecipeId, appliedRuleIds: convo.appliedRuleIds };
      break;
    }
    case 'cooking': {
      // Explanations keep the conversation where it was; opening a recipe makes it the one being discussed.
      intent = cookAsk!.kind === 'make' && cooking!.recipe ? 'recommend' : convo.lastIntent ?? 'question';
      draft = cooking!;
      break;
    }
    case 'impossible': {
      intent = 'recommend';
      draft = buildImpossible(req, convo, u, imp!);
      break;
    }
    case 'servings': {
      intent = 'followup';
      // Changing servings never changes the recipe: the same swaps, the same title, just more or less of it.
      draft = base('recommendation', '');
      draft.recipe = cardFor(active!.id, convo.appliedRuleIds, convo.activeTitle) ?? toCard(active!);
      if (convo.appliedRuleIds.length) draft.recipe.ruleIds = convo.appliedRuleIds;
      const ucS = buildConstraints(req, s);
      if (hasRestrictions(ucS)) draft.recipe.fit = fitView(checkLines(resolvedLines(active!, convo.appliedRuleIds), ucS));
      draft.followUps = recommendationFollowUps(active!, ucS);
      draft.sources = [SOURCES.usda];
      draft.state = { activeRecipeId: active!.id, appliedRuleIds: convo.appliedRuleIds, constraints: convo.constraints };
      draft.text = `Here’s ${lowerFirst(draft.recipe.title)} for ${s.servings}.`;
      break;
    }
    case 'unsafe':
      draft = buildBoundary(u);
      draft.state = { constraints: convo.constraints, activeRecipeId: convo.activeRecipeId };
      break;
    case 'offtopic':
      if (u.socialOnly && u.social) {
        const active = convo.activeRecipeId ? RECIPE_BY_ID[convo.activeRecipeId] : undefined;
        const r = socialReply(u.social, { hour: req.localHour, name: convo.userName ?? null, turn: convo.turn, hasRecipe: !!active, activeTitle: active?.title ?? null });
        draft = base('info', r.text);
        if (r.paragraphs) draft.paragraphs = r.paragraphs;
        draft.followUps = r.followUps;
        // Keep the conversation (and any recipe being discussed) so "another option" still works next.
        draft.state = { constraints: convo.constraints, activeRecipeId: convo.activeRecipeId };
        break;
      }
      if (u.creative) {
        const dish = s.dishes[0] ?? (s.recipeRef ? 'recipe' : null);
        draft = base('info', 'I don’t write poems or stories — I’m a food assistant, so recipes, swaps and nutrition facts are what I’m good at.');
        draft.followUps = dish ? [`A ${dish.replace(/-/g, ' ')} idea`, 'Something sweet'] : ['Something sweet', 'What should I eat for lunch?'];
        break;
      }
      draft = buildOfftopic();
      if (!u.isGreeting && !u.isThanks && u.prediction.confidence < 0.5 && (s.flavors.length || s.mentioned.length || s.mealType)) {
        intent = 'recommend';
        draft = buildRecommendation(req, convo, 'recommend', constraintsFromSlots(s), buildConstraints(req, s), { slots: s, recipeRef: s.recipeRef });
      }
      break;
    case 'question':
      draft = buildQuestion(req, convo, u, message);
      break;
    case 'substitute': {
      const ctxRecipe = s.recipeRef ? RECIPE_BY_ID[s.recipeRef] ?? null : convo.activeRecipeId ? RECIPE_BY_ID[convo.activeRecipeId] ?? null : null;
      const target = s.substituteTarget ?? s.exclude[0] ?? (s.mentioned.length === 1 ? s.mentioned[0]! : null);
      draft = buildSubstitution(req, convo, u, target, ctxRecipe);
      if (!ctxRecipe && target && /\b(this|my|the) recipe\b/.test(normalize(message)))
        draft.notes.unshift('I don’t know which recipe you mean, so these are general options. Tell me the recipe (or paste its ingredients) for advice that fits it.');
      break;
    }
    case 'modify': {
      if (s.pasted.length >= 2) {
        const { recipe, unmatched, unknownKind } = pastedRecipe(u, message);
        if (recipe.ingredients.length === 0) {
          draft = base('clarify', 'I couldn’t match those lines to ingredients I know, so I can’t adapt that recipe reliably yet.');
          draft.paragraphs = [`Lines I didn’t recognise: ${unmatched.join('; ')}`];
          break;
        }
        draft = buildModification(req, convo, u, recipe, { pasted: true, unknownKind });
        if (unmatched.length) draft.notes.unshift(`I didn’t recognise ${unmatched.length === 1 ? 'this line' : 'these lines'}, so ${unmatched.length === 1 ? 'it isn’t' : 'they aren’t'} changed or counted: ${unmatched.join('; ')}.`);
        draft.state = { activeRecipeId: null, constraints: convo.constraints };
        break;
      }
      const recipe = s.recipeRef ? RECIPE_BY_ID[s.recipeRef] : convo.activeRecipeId ? RECIPE_BY_ID[convo.activeRecipeId] : undefined;
      if (!recipe) {
        draft = base('clarify', 'Which recipe would you like to change?');
        draft.paragraphs = ['Paste its ingredients (one per line, like “1 cup flour”), or pick one of these classics:'];
        const goal = s.goals.includes('higher-fiber') && !s.goals.includes('lower-sat-fat') ? 'higher in fiber' : 'more heart-conscious';
        draft.clarification = {
          question: 'Which recipe?',
          options: RECIPES.filter((r) => r.classic).slice(0, 5).map((r) => `Make my ${lowerFirst(r.title.replace(/^Classic /, ''))} ${goal}`),
        };
        draft.understood = ['Improve a recipe'];
        draft.state = { constraints: convo.constraints, activeRecipeId: null };
        break;
      }
      // Missing ingredients named alongside a change ("make my pancakes vegan, I'm out of milk") are swapped too.
      draft = buildModification(req, convo, u, recipe, { stack: convo.activeRecipeId === recipe.id, remove: s.exclude.filter((id) => recipe.ingredients.some((l) => l.ingredientId === id && !l.optional)) });
      break;
    }
    case 'followup':
      draft = buildFollowup(req, convo, u);
      break;
    case 'pantry':
    case 'meal':
    case 'recommend':
    default: {
      if (s.calorieTarget !== null) {
        draft = base('info', 'Nourish doesn’t build meal plans around a calorie number.');
        draft.paragraphs = [
          'Calorie needs vary a lot from person to person, and a fixed target is best set with a doctor or registered dietitian who knows your health. I can still plan satisfying, heart-conscious meals for the week — without counting to a number.',
        ];
        draft.understood = ['Meal plan', `${s.calorieTarget} calories`];
        draft.followUps = ['Plan my meals for the next three days', 'A filling, heart-conscious dinner'];
        draft.state = { constraints: convo.constraints, activeRecipeId: convo.activeRecipeId };
        intent = 'question';
        break;
      }
      if (s.multiDayPlan) {
        intent = 'meal';
        draft = buildPlanAnswer(req, convo, u, message);
        break;
      }
      const c = constraintsFromSlots(s);
      if (s.healthier && !c.goals.length) c.goals = ['lower-sat-fat', 'higher-fiber'];
      const kind = u.intent === 'pantry' ? 'pantry' : u.intent === 'meal' ? 'meal' : 'recommend';
      intent = kind;
      if (s.pinRecipeId && convo.constraints) {
        // Tapping an alternative keeps the conversation's constraints (exclusions, diet).
        c.exclude = uniq([...convo.constraints.exclude, ...c.exclude]);
        c.diet = uniq([...convo.constraints.diet, ...c.diet]);
      }
      const avoided = s.avoidRecipeIds.map((id) => lowerFirst(RECIPE_BY_ID[id]?.title.replace(/^classic /i, '') ?? id));
      // "Anything but brownies" still wants a dessert: keep the meal of the dish turned down.
      if (avoided.length && !c.mealType) c.mealType = RECIPE_BY_ID[s.avoidRecipeIds[0]!]?.mealTypes[0] ?? null;
      const pinLead = s.pinRecipeId
        ? `Here’s ${lowerFirst(RECIPE_BY_ID[s.pinRecipeId]!.title)}.`
        : avoided.length
          ? `No ${fmtList(avoided)} — how about {title}`
          : undefined;
      draft = buildRecommendation(req, convo, kind, c, buildConstraints(req, s, c.exclude), { slots: s, recipeRef: s.recipeRef, budget: s.budget, multiDay: s.multiDayPlan, lead: pinLead });
      if (draft.recipe && draft.text.includes('{title}')) draft.text = draft.text.replace('{title}', `${lowerFirst(draft.recipe.title)}?`);
    }
  }
  // Inside a cooking workspace, "I'm out of carrots" is about this recipe: say there's no tested swap before offering another dish.
  if (!cooking && req.cooking && s.exclude.length && active && draft.recipe && draft.recipe.id !== active.id && active.ingredients.some((l) => s.exclude.includes(l.ingredientId)))
    draft.text = `I don’t have a tested swap for ${fmtList(s.exclude.filter((id) => active.ingredients.some((l) => l.ingredientId === id)).map(everydayName))} in ${lowerFirst(active.title)}, so I won’t guess. You could make ${lowerFirst(draft.recipe.title)} instead.`;
  // "How do I make vegan pancakes?" goes through the usual answer, and can be opened as a workspace too.
  if (!cooking && cookAsk?.kind === 'make' && draft.recipe && RECIPE_BY_ID[draft.recipe.id] && draft.recipe.fit?.status !== 'conflict' && (draft.kind === 'modification' || draft.kind === 'recommendation'))
    draft.cook = { recipeId: draft.recipe.id, ruleIds: draft.recipe.ruleIds ?? [], title: draft.recipe.title, minutes: draft.recipe.minutes, open: draft.kind === 'modification' && !!draft.modification?.changes.length && !/^I can’t|still isn’t right/.test(draft.text) };
  // Small talk alongside a food request ("Hi, I'm Sam — something sweet?"): a friendly opening line.
  if (u.social && !u.socialOnly && intent !== 'unsafe') {
    const p = socialPrefix(u.social, convo.userName ?? null);
    if (p) draft.text = `${p} ${draft.text}`;
  }
  // Remember an introduced name for this conversation only.
  if (u.social?.name) draft.state = { ...(draft.state ?? {}), userName: u.social.name };

  // Conversation memory: hard constraints, turned-down recipes and servings.
  const rejected = s.reject && convo.activeRecipeId ? uniq([...(convo.rejectedRecipeIds ?? []), convo.activeRecipeId]) : convo.rejectedRecipeIds;
  const servings = s.servings ?? (s.newRequest || u.intent === 'pantry' || u.intent === 'meal' || u.intent === 'recommend' ? null : convo.servings ?? null);
  draft.state = { ...(draft.state ?? {}), hard, ...(rejected ? { rejectedRecipeIds: rejected } : {}), servings, kitchen };
  // Say what was remembered about the kitchen, so the person can see it and correct it.
  const newHave = s.kitchenHave.filter((id) => !before.have.includes(id));
  const newMissing = s.kitchenMissing.filter((id) => !before.missing.includes(id));
  if (intent !== 'unsafe' && (newHave.length || newMissing.length || s.kitchenReset)) {
    const orList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
    const parts = [newHave.length ? `you have ${fmtList(newHave.map(everydayName))}` : '', newMissing.length ? `you don’t have ${orList(newMissing.map(everydayName))}` : ''].filter(Boolean);
    const forgot = 'Done — I’ve forgotten what you told me about your kitchen.';
    if (s.kitchenReset && !parts.length && intent === 'offtopic') {
      // "Forget what I have" on its own is answered directly, not as an off-topic message.
      draft = base('info', forgot);
      draft.followUps = ['What should I eat for dinner?', 'Something sweet'];
      draft.state = { constraints: convo.constraints, activeRecipeId: convo.activeRecipeId, hard, kitchen, servings };
    } else draft.notes.unshift(s.kitchenReset && !parts.length ? forgot : `I’ll remember that ${parts.join(' and ')} for the rest of this chat${newMissing.length ? ', and I won’t suggest anything that needs them' : ''}.`);
  }
  if (servings && draft.recipe && (draft.kind === 'recommendation' || draft.kind === 'modification')) scaleCard(draft, servings);
  // Say plainly when a newly stated allergy or diet changed the answer.
  if (s.allergies.length && draft.recipe && intent !== 'unsafe' && !draft.notes.includes(GENERAL_ALLERGY_NOTE)) draft.notes.push(GENERAL_ALLERGY_NOTE);
  if (spelled.fixes.length && !u.socialOnly) draft.notes.unshift(`I read ${fmtList(spelled.fixes.map(([a, b]) => `“${a}” as “${b}”`))}.`);

  const answer = finalize(draft, req, convo, intent, started);
  // Small talk ("ok", "thanks", "who are you?") doesn't end the food conversation: "another one" still works next.
  if (u.socialOnly && intent === 'offtopic') answer.state.lastIntent = state.lastIntent;
  return answer;
}

export const localEngine: NourishEngine = {
  id: 'nourish-local-v1',
  available: true,
  description:
    'Nourish runs a specialized engine on your device: a small trained intent classifier and rule-based extraction understand your request, then curated recipes, tested substitution rules and USDA nutrition data produce the answer. Explanations are assembled from templates, not written by a generative AI model.',
  async ask(request: NourishRequest): Promise<NourishResponse> {
    try {
      return respond(request);
    } catch (e) {
      console.error('Nourish engine error', e);
      return { status: 'error', requestId: request.id, message: 'Something went wrong while preparing that answer. Please try rephrasing.' };
    }
  },
};

export { timeLabel };
