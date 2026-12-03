/**
 * Cooking requests: "how do I make guacamole?", "explain step three", "what does whisk mean?", "how do I know
 * when it's done?". Detection is rule-based; answers come only from the recipe, the glossary and the guide.
 */
import { RECIPES, RECIPE_BY_ID, type Recipe } from './data/recipes';
import { INGREDIENT_BY_ID } from './data/ingredients';
import { checkLines, type UserConstraints } from './constraints';
import { modifyRecipe, ruleIdsFor } from './modify';
import type { ModGoal } from './data/substitutions';
import { RECIPE_REFS } from './nlp/slots';
import { normalize } from './nlp/text';
import { cookingGuide, type CookingGuide } from '../kitchen/guide/compile';
import { defineTerm, isRawMeat, lookFor, termsIn } from '../kitchen/guide/language';

export type CookAsk =
  | { kind: 'make'; object: string | null }
  | { kind: 'can-i' }
  | { kind: 'step'; n: number | null }
  | { kind: 'term'; term: string; text: string }
  | { kind: 'no-tool'; tool: string }
  | { kind: 'scale'; factor: number }
  | { kind: 'done' };

const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6 };

const MAKE = [
  /^(?:ok |okay |so |hey |please |can you |could you )*(?:how (?:do|can|would|should|could) (?:i|you|we|u) (?:make|cook|prepare|bake|fix)|how to (?:make|cook|prepare|bake)|(?:show|teach|tell) me how (?:to|i|you|we)(?: can)? (?:make|cook|prepare|bake)|teach me to (?:make|cook|bake)|(?:walk|guide|talk|take) me through(?: making| cooking)?|help me (?:make|cook|bake)|lets (?:make|cook|bake)|i want to (?:make|cook|bake)|i would like to (?:make|cook|bake)|(?:give me |show me )?(?:the )?(?:steps|instructions|directions) (?:for|to make)|start cooking|open (?:the )?(?:cooking )?(?:workspace|tab) for)\b\s*(.*)$/,
  /^(?:can|could) you (?:show|teach|help) me (?:how to )?(?:make|cook|bake)\b\s*(.*)$/,
  /^(?:cook|make) (?:this|it|that) (?:with me|now|step by step)()$/,
];
const THIS = /^(?:this|it|that|this one|that one|them|these|the recipe|this recipe|that recipe|the dish|this dish)?(?: (?:recipe|please|now|step by step|from scratch|at home|with me))*$/;

/** Tools and appliances people say they don't have, with the everyday stand-in when there is a reliable one. */
export const STAND_INS: Record<string, string | null> = {
  fork: 'Press or stir with the back of a spoon instead. It takes a little longer to get smooth.',
  knife: null,
  'frying pan': null,
  saucepan: null,
  whisk: 'Use a fork. Stir quickly in circles and keep going a little longer; it works well for eggs, dressings and batters.',
  grater: 'Chop the food as finely as you can with a knife instead (an adult should help younger cooks). The pieces will be a bit bigger.',
  'potato masher': 'A fork works. Press down again and again until it’s as smooth as you like.',
  masher: 'A fork works. Press down again and again until it’s as smooth as you like.',
  colander: 'Hold the food back with a large spoon or the pot lid and pour the liquid slowly into the sink. Steam burns, so an adult should do this with hot pots.',
  strainer: 'Hold the food back with a large spoon or the pot lid and pour the liquid slowly into the sink. Steam burns, so an adult should do this with hot pots.',
  spatula: 'A wide spoon or a butter knife can help you turn food. Go slowly and keep your hand away from the heat.',
  'parchment paper': 'Rub the tray with a thin layer of oil so food doesn’t stick.',
  parchment: 'Rub the tray with a thin layer of oil so food doesn’t stick.',
  'cutting board': 'Use a flat plate that won’t slide, with a damp towel under it. Cut slowly.',
  'measuring cups': 'A standard mug or teacup is close to 1 cup, so use the same one for everything. It’s less exact, which matters most in baking.',
  'measuring cup': 'A standard mug or teacup is close to 1 cup, so use the same one for everything. It’s less exact, which matters most in baking.',
  'measuring spoons': 'A regular eating spoon is close to 1 tablespoon and a small teaspoon is close to 1 teaspoon. It’s less exact, which matters most in baking.',
  toaster: 'Toast the bread in a dry pan over medium heat for about 2 minutes a side, with an adult’s help if you’re new to the stove.',
  'mixing bowl': 'Any large bowl or clean pot works.',
  microwave: null,
  blender: null,
  oven: null,
  stove: null,
  'muffin tin': null,
  thermometer: null,
};
const TOOL_RE = new RegExp(`\\b(?:i )?(?:dont have|do not have|have no|dont own|without|no)\\s+(?:a |an |any |the )?(${Object.keys(STAND_INS).sort((a, b) => b.length - a.length).join('|')})s?\\b`);

/** What cooking question this is, if any. `active`: a recipe is being discussed; `kitchen`: asked inside a workspace. */
export function detectCooking(message: string, opts: { active: boolean; kitchen: boolean }): CookAsk | null {
  const t = normalize(message).replace(/[?!.]+$/, '').replace(/'/g, '').trim();
  const step = t.match(/\bstep (?:number )?(\d{1,2}|[a-z]+)\b/);
  if (opts.active && (step || /\bthis step\b/.test(t)) && /\b(explain|what|how|help|mean|understand|show|tell|describe|confus|stuck|repeat)\b|^step\b/.test(t)) {
    const n = step ? Number(step[1]) || NUM[step[1]!] || null : null;
    if (n || /\bthis step\b/.test(t)) return { kind: 'step', n };
  }
  const meaning = t.match(/\bwhat (?:does|do) (?:it mean to |you mean by )?["“]?(.+?)["”]? mean\b/) ?? t.match(/\bwhat (?:is|are) (?:the meaning of |meant by )(.+)$/) ?? t.match(/^(?:define|whats the definition of) (.+)$/) ?? t.match(/^what is (?:a |an )?([a-z-]+ing)$/) ?? t.match(/^how do (?:i|you) (whisk|dice|mince|simmer|fold|sear|preheat|grate|mash|drain|drizzle|season|beat|slice|chop)(?: it| this| them| something)?$/);
  if (meaning) {
    const def = defineTerm(meaning[1]!);
    if (def) return { kind: 'term', ...def };
  }
  if (opts.active && /\bhow (?:do|can|will|would|should) (?:i|you|we) (?:know|tell) (?:when|if|that)?\b.*\b(done|ready|cooked|finished|baked|set)\b|\b(?:when|how) (?:is|are) (?:it|they|this) (?:done|ready|cooked)\b|\bis it (?:done|ready|cooked) yet\b|\bwhat should it look like\b/.test(t)) return { kind: 'done' };
  if (opts.active) {
    const f = /\b(half as much|half the (?:recipe|amount|batch)|halve (?:it|this|the recipe)|half (?:a )?batch|make half)\b/.test(t) ? 0.5 : /\b(double (?:it|this|the recipe|the batch)|twice as much|two batches|make double)\b/.test(t) ? 2 : /\b(triple (?:it|this|the recipe)|three times as much)\b/.test(t) ? 3 : null;
    if (f) return { kind: 'scale', factor: f };
    const tool = t.match(TOOL_RE);
    if (tool && (opts.kitchen || !/\b(oven|microwave|stove)\b/.test(tool[1]!))) return { kind: 'no-tool', tool: tool[1]! };
    if (/\b(?:can|could|should) (?:i|a (?:kid|child|beginner|teen)|my (?:kid|child|son|daughter)|kids) (?:make|cook|do|try) (?:this|it|that)\b/.test(t) && /\b(myself|alone|own|kid|kids|child|beginner|son|daughter|teen)\b/.test(t)) return { kind: 'can-i' };
    if (/\bis (?:this|it) (?:easy|hard|difficult|safe for (?:a |my )?(?:kid|kids|child|beginner)s?)\b/.test(t) && !/allerg/.test(t)) return { kind: 'can-i' };
  }
  for (const re of MAKE) {
    const m = t.match(re);
    if (!m) continue;
    const object = (m[1] ?? '').trim();
    if (THIS.test(object)) return opts.active ? { kind: 'make', object: null } : null;
    return { kind: 'make', object: object.replace(/\b(please|for me|from scratch|at home|step by step|myself|by myself)\b/g, '').replace(/\s+/g, ' ').trim() };
  }
  return null;
}

const STOP = new Set('a an the some my our your me us please homemade easy good best simple basic recipe for of with and or to dish style quick classic really nice own this that it n'.split(' '));
const stem = (w: string) => w.replace(/ies$/, 'y').replace(/(ch|sh|x|o)es$/, '$1').replace(/([^s])s$/, '$1');
const words = (s: string) => normalize(s).replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem);

/** The Nourish recipe a dish name means, or null when there isn't one (never a loosely related dish). */
export function findRecipe(name: string): Recipe | null {
  const want = words(name);
  if (!want.length) return null;
  const phrase = normalize(name).replace(/^(a|an|the|some|my) /, '');
  const exact = RECIPE_REFS.find(([, phrases]) => phrases.includes(phrase));
  if (exact && RECIPE_BY_ID[exact[0]]) return RECIPE_BY_ID[exact[0]]!;
  let best: { r: Recipe; extra: number } | null = null;
  for (const r of RECIPES) {
    const have = new Set(words(r.title));
    if (!want.every((w) => have.has(w))) continue;
    const extra = have.size - want.length + (r.classic ? -0.5 : 0);
    if (!best || extra < best.extra) best = { r, extra };
  }
  if (best) return best.r;
  // "Banana pancakes" for a recipe whose title uses more words is covered above; here, a reference plus extra words
  // only counts when every extra word is one of that recipe's ingredients ("avocado toast with egg").
  for (const [id, phrases] of RECIPE_REFS) {
    const r = RECIPE_BY_ID[id];
    const hit = phrases.find((p) => words(p).every((w) => want.includes(w)));
    if (!r || !hit) continue;
    const rest = want.filter((w) => !words(hit).includes(w));
    const ing = new Set(r.ingredients.flatMap((l) => words([INGREDIENT_BY_ID[l.ingredientId]?.name ?? '', ...(INGREDIENT_BY_ID[l.ingredientId]?.aliases ?? [])].join(' '))));
    if (rest.every((w) => ing.has(w))) return r;
  }
  return null;
}

const ALLERGY_GOAL: Record<string, ModGoal> = { milk: 'dairy-free', eggs: 'egg-free', wheat: 'gluten-free', peanuts: 'nut-free', 'tree-nuts': 'nut-free' };
const DIET_GOAL: Record<string, ModGoal> = { vegan: 'vegan', 'dairy-free': 'dairy-free', 'egg-free': 'egg-free', 'gluten-free': 'gluten-free', 'nut-free': 'nut-free' };

export interface CookVersion {
  ruleIds: string[];
  /** Ingredients that still don't fit, when no version works. */
  blocked: string[];
  swaps: string[];
}

/** The version of a recipe that fits the person: as written, or with tested swaps, or not possible. */
export function versionFor(recipe: Recipe, uc: UserConstraints, missing: string[], previous: string[] = []): CookVersion {
  const required = (lines: Recipe['ingredients']) => lines.filter((l) => !l.optional);
  const none: UserConstraints = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };
  // Dislikes never stop someone making a dish they asked for by name.
  const hard: UserConstraints = { ...uc, dislikeTerms: [] };
  const start = previous.length ? modifyRecipe(recipe, [], none, previous).lines : recipe.ingredients;
  if (checkLines(required(start), hard).ok) return { ruleIds: previous, blocked: [], swaps: [] };
  const goals = [...new Set([...uc.allergies.map((a) => ALLERGY_GOAL[a]), ...uc.diet.map((d) => DIET_GOAL[d])].filter((g): g is ModGoal => !!g))];
  const remove = missing.filter((id) => start.some((l) => l.ingredientId === id && !l.optional));
  const res = modifyRecipe(recipe, goals, { ...hard, exclude: missing }, previous, undefined, false, remove);
  const check = checkLines(required(res.lines), hard);
  if (!check.ok) return { ruleIds: previous, blocked: check.blocked, swaps: [] };
  return { ruleIds: [...new Set([...previous, ...ruleIdsFor(res)])], blocked: [], swaps: res.applied.map((a) => `${a.view.from.toLowerCase()} → ${a.view.to}`) };
}

// ---------- Answers built from the guide ----------

const HAZARD: Record<string, string> = { knife: 'cutting with a sharp knife', stove: 'a hot stove', oven: 'a hot oven', boiling: 'boiling liquid', 'raw-meat': 'raw meat or fish', blender: 'a blender', grater: 'a grater', can: 'opening a can' };

export function hazardsOf(g: CookingGuide): string[] {
  const seen = new Set(g.steps.flatMap((s) => s.safety.filter((x) => x.adult).map((x) => x.kind)));
  return [...seen].map((k) => HAZARD[k]).filter((x): x is string => !!x);
}

const join = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

export function canIMakeIt(g: CookingGuide): { text: string; paragraphs: string[] } {
  const hazards = hazardsOf(g);
  const cook = g.steps.length;
  return hazards.length
    ? {
        text: `Yes, with the right help. ${g.title} has ${cook} short steps and takes about ${g.minutes} minutes.`,
        paragraphs: [`It includes ${join(hazards)}. If you’re a younger or new cook, have an adult do those parts or stand with you. The animations show the idea, but they can’t make a hot or sharp job safe on your own.`, 'You can do the measuring, mixing and adding yourself.'],
      }
    : { text: `Yes! ${g.title} has ${cook} short steps, takes about ${g.minutes} minutes, and needs no knife, stove or oven.`, paragraphs: ['Wash your hands first, and read through the steps before you start.'] };
}

export function doneCues(g: CookingGuide): string[] {
  const cues = g.steps.filter((s) => s.lookFor && s.phase === 'cook' && /\b(bake|roast|cook|simmer|fry|soften|brown|melt|microwave|chill|freeze|boil|sear|until|warm|toast)\b/i.test(s.text));
  const out = cues.map((s) => `${s.text.split(/[,.;]/)[0]!.trim()}: look for “${s.lookFor}”.`);
  if (g.ingredients.some((i) => ['raw-chicken-breast', 'ground-turkey', 'ground-beef'].includes(i.ingredientId)) && !out.join(' ').includes('165°F')) out.push(g.ingredients.some((i) => i.ingredientId === 'ground-beef') ? 'Ground beef is safe at 160°F (71°C) and poultry at 165°F (74°C), measured with a food thermometer.' : 'Chicken and turkey are safe at 165°F (74°C), measured with a food thermometer in the thickest part.');
  return out;
}
export const needsThermometer = (g: CookingGuide) => g.ingredients.some((i) => isRawMeat(i.ingredientId));

export function explainStep(text: string, n: number, total: number): { text: string; paragraphs: string[] } {
  const terms = termsIn(text);
  const look = lookFor(text);
  return {
    text: `Step ${n} of ${total}: ${text}`,
    paragraphs: [...terms.slice(0, 4).map((x) => `${x.term}: ${x.text}`), ...(look ? [`You’re looking for: ${look}.`] : []), ...(!terms.length && !look ? ['Do just what the step says, with the amounts in the ingredient list. Take your time.'] : [])],
  };
}

export { cookingGuide };
