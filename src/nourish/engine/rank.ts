import { RECIPES, type Cuisine, type Equipment, type Flavor, type MealType, type Recipe, type RecipeKind, type Texture } from './data/recipes';
import { CUISINE_FAMILY } from './nlp/slots';
import { INGREDIENT_BY_ID } from './data/ingredients';
import { checkLines, dietLabel, type CheckResult, type UserConstraints } from './constraints';
import { recipeNutrition, timeLabel } from './format';
import type { Goal } from './nlp/slots';
import type { PreferenceContext } from '../ai/context';
import { roundNutrient } from './nutrition/calculator';

export interface RankQuery {
  intent: 'recommend' | 'meal' | 'pantry';
  cuisines?: Cuisine[];
  dishes?: RecipeKind[];
  /** Ingredients named in the request ("chicken for dinner") — preferred, not required. */
  mentioned?: string[];
  /** Flavors to steer away from ("make it savory instead" after something sweet). */
  avoidFlavors?: Flavor[];
  flavors: Flavor[];
  textures: Texture[];
  mealType: MealType | null;
  inferredMeal: MealType | null;
  maxMinutes: number | null;
  noCook: boolean;
  noOven: boolean;
  have: string[];
  goals: Goal[];
  recipeRef: string | null;
  /** Show this recipe first (still subject to allergy/diet checks). */
  pin?: string | null;
  skipIds: string[];
  budget: boolean;
  /** Relative limits for follow-ups ("less saturated fat" than the current recipe, "faster", …). */
  bounds?: { satFatBelow?: number; fiberAbove?: number; minutesBelow?: number; proteinAbove?: number; fillingAbove?: number };
  /** True when the user wants to eat soon (no "make ahead" signal). */
  eatSoon?: boolean;
  /** Only this equipment is available ("only a microwave"). */
  equipmentOnly?: Equipment[] | null;
  /** Dish types the person ruled out ("not a salad"). */
  avoidKinds?: RecipeKind[];
  /** Dish types already shown in this conversation: "another option" prefers something genuinely different. */
  shownKinds?: RecipeKind[];
}

export interface Ranked {
  recipe: Recipe;
  score: number;
  reasons: string[];
  check: CheckResult;
  usedHave: string[];
  missingForPantry: string[];
}

export interface RankResult {
  ranked: Ranked[];
  /** Soft constraints that had to be relaxed to find anything, in plain language. */
  relaxed: string[];
  /** Number of recipes removed by allergy/diet/exclusion filters. */
  filteredOut: number;
}

/** Savory dish types eaten as a meal: the closest match for one of them is another savory meal. */
const SAVORY_MAINS: RecipeKind[] = ['salad', 'wrap', 'soup', 'pasta', 'cheese-sauce-pasta', 'meat-sauce-pasta', 'stir-fry', 'sheet-pan', 'bowl', 'chili', 'quesadilla', 'taco', 'burger', 'pizza', 'curry', 'fried-rice', 'egg-dish'];

const FLAVOR_WORD: Record<Flavor, string> = { chocolate: 'chocolatey', sweet: 'sweet', savory: 'savory', salty: 'salty', fruity: 'fruity', spicy: 'spicy', cheesy: 'cheesy', nutty: 'nutty', fresh: 'fresh' };

const fmtList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** Interchangeable forms of an ingredient for matching what people say they have or want. */
const FAMILIES: string[][] = [
  ['chicken-breast', 'raw-chicken-breast'],
  ['white-rice', 'brown-rice'],
  ['pasta', 'whole-wheat-pasta', 'macaroni', 'whole-wheat-macaroni'],
  ['whole-wheat-tortilla', 'corn-tortilla'],
  ['whole-wheat-bread', 'whole-wheat-pita', 'whole-wheat-bun'],
  ['tomato', 'cherry-tomatoes', 'canned-tomatoes'],
  ['milk', 'soy-milk'],
  ['flour', 'whole-wheat-flour'],
  ['olive-oil', 'canola-oil'],
];
export function sameFamily(a: string, b: string): boolean {
  return a === b || FAMILIES.some((f) => f.includes(a) && f.includes(b));
}
const hasAny = (ids: string[], id: string) => ids.some((x) => sameFamily(x, id));

export function cuisineMatches(r: Recipe, wanted: Cuisine[]): boolean {
  const ok = new Set(wanted.flatMap((c) => CUISINE_FAMILY[c] ?? [c]));
  return !!r.cuisine?.some((c) => ok.has(c));
}

/** Cooking oils are pantry basics: people rarely list them, so pantry matching doesn't count them as missing. */
export const PANTRY_BASICS = ['olive-oil', 'canola-oil'];

function mainIngredients(r: Recipe): string[] {
  return [...new Set(r.ingredients.filter((l) => !l.optional && !INGREDIENT_BY_ID[l.ingredientId]?.staple && !PANTRY_BASICS.includes(l.ingredientId)).map((l) => l.ingredientId))];
}

function isNoCook(r: Recipe) {
  return r.noCook || (!r.equipment.some((e) => e === 'oven' || e === 'stovetop') && r.activeMinutes <= 6 && r.minutes <= 10);
}

const n1 = (v: number | undefined) => (v === undefined ? 0 : v);

function score(r: Recipe, q: RankQuery, prefs: PreferenceContext): { score: number; reasons: string[]; usedHave: string[]; missing: string[] } {
  const reasons: string[] = [];
  let s = 0;
  const per = recipeNutrition(r).perServing;

  // Cravings
  const flavorHits = q.flavors.filter((f) => r.flavors.includes(f));
  s += flavorHits.reduce((acc, f) => acc + (f === 'chocolate' ? 4 : 3), 0);
  if (q.flavors.length && !flavorHits.length) s -= 4;
  const textureHits = q.textures.filter((t) => r.textures.includes(t) || (t === 'crunchy' && r.textures.includes('crispy')) || (t === 'crispy' && r.textures.includes('crunchy')));
  s += textureHits.length * 2.5;
  if (q.textures.length && !textureHits.length) s -= 3;
  // A recipe whose main texture is the one requested fits better than one with it as a topping.
  if (q.textures.length && r.textures[0] && q.textures.includes(r.textures[0])) s += 1;
  const words = [...flavorHits.map((f) => FLAVOR_WORD[f]), ...textureHits];
  if (words.length) reasons.push(`${capital(fmtList([...new Set(words)]))}, just as you asked`);

  // Meal
  if (q.mealType) {
    if (r.mealTypes.includes(q.mealType)) {
      s += 3 + (r.mealTypes[0] === q.mealType ? 1.5 : 0);
      if (q.intent === 'meal') reasons.push(`Works well for ${q.mealType}`);
    } else s -= 3;
  } else if (q.inferredMeal && r.mealTypes.includes(q.inferredMeal)) s += 2;
  else if (q.intent === 'recommend' && (r.mealTypes.includes('snack') || r.mealTypes.includes('dessert'))) s += 1;

  // Time
  if (q.maxMinutes !== null && r.minutes <= q.maxMinutes) {
    s += r.minutes <= q.maxMinutes / 2 ? 2 : 1;
  }
  if (q.noCook && isNoCook(r)) s += 1;
  // Recipes that need hours of chilling or baking don't suit "what should I eat now?".
  if (q.eatSoon && q.maxMinutes === null && r.minutes > 60) s -= 2.5;
  if (q.maxMinutes !== null || q.noCook || r.minutes <= 10) {
    reasons.push(`Ready in ${timeLabel(r.minutes)}${r.noCook ? ' with no cooking' : r.activeMinutes < r.minutes ? ` (${timeLabel(r.activeMinutes)} hands-on)` : ''}`);
  }

  // Ingredients on hand
  const main = mainIngredients(r);
  const usedHave = main.filter((id) => hasAny(q.have, id));
  const missing = main.filter((id) => !hasAny(q.have, id));
  if (q.have.length) {
    s += usedHave.length * 3 + (main.length ? (4 * usedHave.length) / main.length : 0);
    if (usedHave.length) reasons.push(`Uses your ${fmtList(usedHave.map((id) => INGREDIENT_BY_ID[id]!.name))}`);
  }

  // Nutrition goals (explicit), with real numbers in the reasons
  const sat = per.satFat;
  const fiber = per.fiber;
  const protein = per.protein;
  for (const g of q.goals) {
    if (g === 'lower-sat-fat' && sat !== undefined) {
      s += sat <= 1.5 ? 3 : sat <= 3 ? 2 : sat <= 5 ? 0 : -3;
      if (sat <= 3) reasons.push(`About ${roundNutrient('satFat', sat)} g saturated fat per serving`);
    }
    if (g === 'higher-fiber' && fiber !== undefined) {
      s += fiber >= 6 ? 3 : fiber >= 4 ? 2 : fiber >= 2.5 ? 1 : -1;
      if (fiber >= 3) reasons.push(`${roundNutrient('fiber', fiber)} g fiber per serving`);
    }
    if (g === 'higher-protein' && protein !== undefined) {
      s += protein >= 20 ? 3 : protein >= 12 ? 2 : protein >= 8 ? 1 : -1;
      if (protein >= 8) reasons.push(`${roundNutrient('protein', protein)} g protein per serving`);
    }
    if (g === 'lower-sugar' && per.sugars !== undefined) s += per.sugars <= 6 ? 2 : per.sugars <= 12 ? 1 : per.sugars > 25 ? -2 : 0;
    if (g === 'filling') {
      const fp = n1(fiber) + n1(protein);
      s += fp >= 15 ? 2 : fp >= 10 ? 1 : 0;
      if (r.tags.includes('filling')) s += 1;
      if (fp >= 10) reasons.push(`Filling: ${roundNutrient('protein', n1(protein))} g protein and ${roundNutrient('fiber', n1(fiber))} g fiber per serving`);
    }
  }

  // Saved preferences (gentle nudges, never filters)
  const pg = prefs.goals;
  if (!q.goals.includes('lower-sat-fat') && (pg.includes('heart-conscious') || pg.includes('less-saturated-fat')) && sat !== undefined) s += sat <= 2 ? 0.75 : sat > 5 ? -0.75 : 0;
  if (!q.goals.includes('higher-fiber') && pg.includes('more-fiber') && fiber !== undefined) s += fiber >= 4 ? 0.75 : 0;
  if (pg.includes('more-plants') && !r.ingredients.some((l) => INGREDIENT_BY_ID[l.ingredientId]?.flags?.some((f) => f === 'meat' || f === 'poultry' || f === 'fish'))) s += 0.5;
  if ((pg.includes('quick-meals') || prefs.weekdayCookTime === 'under-15') && r.minutes <= 15) s += 0.5;
  if (prefs.cookingConfidence === 'beginner' && r.steps.length <= 3) s += 0.3;
  const favHit = prefs.favorites.find((f) => {
    const t = f.toLowerCase();
    return r.title.toLowerCase().includes(t) || r.ingredients.some((l) => INGREDIENT_BY_ID[l.ingredientId]?.name.toLowerCase().includes(t));
  });
  if (favHit) {
    s += 1.5;
    reasons.push(`Features one of your favourites: ${favHit}`);
  }
  if (q.budget) s += !r.ingredients.some((l) => INGREDIENT_BY_ID[l.ingredientId]?.category === 'protein' && INGREDIENT_BY_ID[l.ingredientId]?.flags?.length) && r.ingredients.length <= 8 ? 1.5 : 0;

  // Cuisine and dish type ("something Mexican", "a burger")
  if (q.cuisines?.length) s += cuisineMatches(r, q.cuisines) ? 6 : -3;
  if (q.dishes?.length) s += q.dishes.includes(r.kind) ? 6 : -2;
  // Named ingredients ("chicken for dinner")
  const named = (q.mentioned ?? []).filter((id) => !INGREDIENT_BY_ID[id]?.staple);
  if (named.length) {
    const hits = named.filter((id) => mainIngredients(r).some((m) => sameFamily(m, id)));
    s += hits.length * 3.5 - (hits.length ? 0 : 1);
    if (hits.length) reasons.push(`Made with ${fmtList(hits.map((id) => INGREDIENT_BY_ID[id]!.name))}`);
  }
  if (q.avoidFlavors?.length && q.avoidFlavors.some((f) => r.flavors.includes(f))) s -= 6;
  // Diversity: after "another option", a different kind of dish beats a near-copy of one already shown.
  if (q.shownKinds?.length) s -= q.shownKinds.filter((k) => k === r.kind).length * 1.5;

  // Explicit references ("I want cookies")
  if (q.recipeRef) {
    const ref = RECIPES.find((x) => x.id === q.recipeRef);
    if (ref && ref.kind === r.kind) s += 3;
    if (q.recipeRef === r.id) s += 2;
  }

  if (q.pin === r.id) s += 100;

  // Classic recipes exist mainly to be modified; offer them only when they clearly fit.
  if (r.classic && q.recipeRef !== r.id && q.pin !== r.id) s -= 1.5;

  return { score: s, reasons, usedHave, missing };
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function rankRecipes(q: RankQuery, constraints: UserConstraints, prefs: PreferenceContext): RankResult {
  const relaxed: string[] = [];
  let filteredOut = 0;
  const base: Ranked[] = [];
  for (const r of RECIPES) {
    if (q.skipIds.includes(r.id) && q.pin !== r.id) continue;
    const check = checkLines(r.ingredients, constraints);
    if (!check.ok) {
      filteredOut++;
      continue;
    }
    const sc = score(r, q, prefs);
    base.push({ recipe: r, score: sc.score, reasons: sc.reasons, check, usedHave: sc.usedHave, missingForPantry: sc.missing });
  }

  // Soft filters, relaxed one at a time if nothing fits. Allergy/diet/exclusions above are never relaxed.
  type Filter = { name: string; test: (x: Ranked) => boolean; relaxNote: string };
  const filters: Filter[] = [];
  const per = (x: Ranked) => recipeNutrition(x.recipe).perServing;
  const b = q.bounds ?? {};
  // Physical limits come first (relaxed last): you can't use an oven you don't have, and a stated time limit is real.
  if (q.equipmentOnly) filters.push({ name: 'equipment', test: (x) => x.recipe.equipment.every((e) => q.equipmentOnly!.includes(e)), relaxNote: 'Everything that fits needs equipment you didn’t mention, so check the method first.' });
  if (q.noOven) filters.push({ name: 'oven', test: (x) => !x.recipe.equipment.includes('oven'), relaxNote: 'Everything that fits needs an oven.' });
  if (q.noCook) filters.push({ name: 'nocook', test: (x) => isNoCook(x.recipe), relaxNote: 'I couldn’t find a no-cook option that fits, so this one needs a little cooking.' });
  if (q.maxMinutes !== null)
    filters.push({ name: 'time', test: (x) => x.recipe.minutes <= q.maxMinutes!, relaxNote: `Nothing in my collection fits in ${q.maxMinutes} minutes with your other requests, so this is the quickest close match.` });
  if (q.avoidKinds?.length) filters.push({ name: 'avoid-dish', test: (x) => !q.avoidKinds!.includes(x.recipe.kind), relaxNote: 'Everything that fits is the kind of dish you said you didn’t want, so this is the closest match.' });
  if (b.satFatBelow !== undefined)
    filters.push({ name: 'satfat', test: (x) => (per(x).satFat ?? Infinity) < b.satFatBelow! - 0.05, relaxNote: `I don’t have anything lower in saturated fat that still matches your other requests, so this is the closest option.` });
  if (b.fillingAbove !== undefined)
    filters.push({ name: 'filling', test: (x) => (per(x).fiber ?? 0) + (per(x).protein ?? 0) > b.fillingAbove! + 0.5, relaxNote: 'I don’t have anything more filling that still matches, so this is the closest option.' });
  if (b.fiberAbove !== undefined)
    filters.push({ name: 'fiber', test: (x) => (per(x).fiber ?? 0) > b.fiberAbove! + 0.05, relaxNote: 'I don’t have anything higher in fiber that still matches your other requests, so this is the closest option.' });
  if (b.proteinAbove !== undefined)
    filters.push({ name: 'protein', test: (x) => (per(x).protein ?? 0) > b.proteinAbove! + 0.05, relaxNote: 'I don’t have anything higher in protein that still matches your other requests.' });
  if (b.minutesBelow !== undefined)
    filters.push({ name: 'faster', test: (x) => x.recipe.minutes < b.minutesBelow!, relaxNote: 'That was already one of my quickest options, so this one takes about as long.' });
  // When the exact dish isn't available (a gluten-free pasta, a vegan burger), the closest match is still a
  // savory meal, never a sweet snack. This sits before "dish" so it survives when the dish is relaxed.
  if (q.dishes?.length && q.dishes.every((k) => SAVORY_MAINS.includes(k)))
    filters.push({ name: 'dish-family', test: (x) => SAVORY_MAINS.includes(x.recipe.kind) || (x.recipe.mealTypes.some((m) => m === 'lunch' || m === 'dinner') && !x.recipe.flavors.includes('sweet')), relaxNote: 'I don’t have a savory meal that fits everything you asked for, so this is the closest match.' });
  if (q.dishes?.length) filters.push({ name: 'dish', test: (x) => q.dishes!.includes(x.recipe.kind), relaxNote: 'I don’t have that exact dish yet, so here is the closest match.' });
  if (q.cuisines?.length) filters.push({ name: 'cuisine', test: (x) => cuisineMatches(x.recipe, q.cuisines!), relaxNote: 'I don’t have a recipe in that style that fits everything you asked for, so here is the closest match.' });
  if (q.intent === 'pantry' && q.have.length) filters.push({ name: 'pantry', test: (x) => x.usedHave.length > 0, relaxNote: 'None of my recipes use those ingredients yet, so here is the closest match.' });
  // An explicit "lower in saturated fat" is a real requirement, not just a nudge: keep to 3 g or less per serving
  // when possible. A requested dish, cuisine or ingredients on hand still come first ("pizza night but lighter").
  if (q.goals.includes('lower-sat-fat') && b.satFatBelow === undefined)
    filters.push({ name: 'satfat-goal', test: (x) => (per(x).satFat ?? Infinity) <= 3, relaxNote: 'Nothing that fits everything else is under 3 g of saturated fat per serving, so this is the lightest close match.' });
  // A savory craving that can't be met exactly (a vegan "cheesy") still gets something savory, and a sweet one
  // something sweet. This sits before "flavor" so it survives when the exact flavor is relaxed.
  const SAVORY_F: Flavor[] = ['savory', 'salty', 'spicy', 'cheesy'];
  const SWEET_F: Flavor[] = ['sweet', 'chocolate'];
  const family = q.flavors.length && q.flavors.every((f) => SAVORY_F.includes(f)) ? SAVORY_F : q.flavors.length && q.flavors.every((f) => SWEET_F.includes(f)) ? SWEET_F : null;
  if (family) filters.push({ name: 'flavor-family', test: (x) => family.some((f) => x.recipe.flavors.includes(f)), relaxNote: 'Nothing like that fits everything else you asked for, so this is the closest match.' });
  if (q.flavors.length) filters.push({ name: 'flavor', test: (x) => q.flavors.some((f) => x.recipe.flavors.includes(f)), relaxNote: 'Nothing fits that flavor along with everything else you asked for, so this is the closest match.' });
  // A meal named in the request ("a warm dinner") is kept through follow-ups ("no oven please").
  if (q.mealType) filters.push({ name: 'meal', test: (x) => x.recipe.mealTypes.includes(q.mealType!), relaxNote: `I didn’t find a ${q.mealType} recipe that fits everything, so this one is from another meal.` });

  if (q.pin) {
    const pinned = base.find((x) => x.recipe.id === q.pin);
    if (pinned) return { ranked: [pinned, ...base.filter((x) => x !== pinned).sort((a, b) => b.score - a.score)], relaxed: [], filteredOut };
  }
  let pool = base;
  for (let i = 0; i <= filters.length; i++) {
    const active = filters.slice(0, filters.length - i);
    const dropped = filters.slice(filters.length - i);
    const candidates = base.filter((x) => active.every((f) => f.test(x)));
    if (candidates.length) {
      pool = candidates;
      relaxed.push(...dropped.map((f) => f.relaxNote));
      break;
    }
    if (i === filters.length) pool = base;
  }

  pool.sort((a, b) => b.score - a.score || a.recipe.minutes - b.recipe.minutes);
  return { ranked: pool, relaxed, filteredOut };
}

export function dietReason(diet: string[]): string | null {
  const shown = diet.filter((d) => ['vegan', 'vegetarian', 'pescatarian', 'dairy-free', 'gluten-free', 'egg-free', 'nut-free'].includes(d));
  return shown.length ? `Fits ${fmtList(shown.map(dietLabel))} (based on its ingredient list)` : null;
}

export { fmtList };
