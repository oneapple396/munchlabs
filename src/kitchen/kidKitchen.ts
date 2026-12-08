import { INGREDIENT_BY_ID } from '../nourish/engine/data/ingredients';
import { RECIPE_BY_ID, RECIPES, type Cuisine, type Recipe } from '../nourish/engine/data/recipes';
import { resolvedLines } from '../nourish/engine/plan';
import { calculateNutrition } from '../nourish/engine/nutrition/calculator';
import { cookingGuide, type CookingGuide } from '../nourish/kitchen/guide/compile';
import type { CookStep, SafetyNote } from '../nourish/kitchen/scene/schema';
import type { Allergen } from '../nourish/preferences/types';

/**
 * The Kitchen: real recipes from the Nourish collection (src/nourish, copied from the Nourish integration tag),
 * chosen and worded for children.
 *
 * Which recipes: every recipe in the collection except those with raw meat, chicken or fish, which stay with grown-up
 * cooks. Steps with a knife, the stove, the oven, boiling water, a blender, a grater or a can are grown-up steps: the
 * child confirms a grown-up is helping before moving on, so none can be skipped past.
 * Nothing here shows calories, calorie targets or heart-health guidance (those stay in Nourish, for adults). Each recipe
 * shows what one serving holds (carbohydrates, fibre, protein, sugars, fat, salt) in grams, from USDA data.
 */
const NEVER_FOR_KIDS: ReadonlySet<SafetyNote['kind']> = new Set(['raw-meat']);

export type KidGroup = 'breakfast' | 'meals' | 'snacks' | 'treats';
export const GROUPS: { id: KidGroup; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'meals', label: 'Lunch and dinner' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'treats', label: 'Sweet treats' },
];

export interface KidRecipe {
  id: string;
  title: string;
  minutes: number;
  grownUpSteps: number;
  allergens: Allergen[];
  group: KidGroup;
  /** Where the dish comes from, when it clearly has one home cuisine ("Korean"). */
  cuisine?: string;
  /** For lunch and dinner dishes: which of the two it suits (many suit both). */
  lunch?: boolean;
  dinner?: boolean;
}

/** The filters on the All recipes list: lunch and dinner are separate tabs (a dish that suits both is in each). */
export type KidFilter = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'treats';
export const FILTERS: { id: KidFilter; label: string; has: (r: KidRecipe) => boolean }[] = [
  { id: 'breakfast', label: 'Breakfast', has: (r) => r.group === 'breakfast' },
  { id: 'lunch', label: 'Lunch', has: (r) => r.group === 'meals' && !!r.lunch },
  { id: 'dinner', label: 'Dinner', has: (r) => r.group === 'meals' && !!r.dinner },
  { id: 'snacks', label: 'Snacks', has: (r) => r.group === 'snacks' },
  { id: 'treats', label: 'Sweet treats', has: (r) => r.group === 'treats' },
];

/** Home cuisines a child can explore in the Kitchen, in the order the chips show them. */
export const WORLD: { id: Cuisine; label: string; food: string }[] = [
  { id: 'chinese', label: 'Chinese', food: 'bok-choy' },
  { id: 'japanese', label: 'Japanese', food: 'sushi' },
  { id: 'korean', label: 'Korean', food: 'rice' },
  { id: 'french', label: 'French', food: 'bread' },
  { id: 'italian', label: 'Italian', food: 'pasta' },
  { id: 'american', label: 'American', food: 'sweet-potato' },
  { id: 'russian', label: 'Russian', food: 'mushrooms' },
  { id: 'indian', label: 'Indian', food: 'lentils' },
];
/** The recipe's home cuisine from the chips ("Chinese" for a dish tagged both Asian and Chinese). */
const cuisineOf = (r: Recipe) => WORLD.find((w) => r.cuisine?.includes(w.id))?.label;

const allergensOf = (r: Recipe): Allergen[] => {
  const out = new Set<Allergen>();
  for (const line of r.ingredients) for (const a of INGREDIENT_BY_ID[line.ingredientId]?.contains ?? []) out.add(a);
  return [...out];
};
const SWEET_KINDS = new Set(['cookie', 'brownie', 'frozen-dessert', 'no-bake', 'baked-fruit', 'crisp', 'quick-bread']);
const groupOf = (r: Recipe): KidGroup =>
  r.mealTypes.includes('breakfast') ? 'breakfast' : r.mealTypes.includes('lunch') || r.mealTypes.includes('dinner') ? 'meals' : SWEET_KINDS.has(r.kind) || (r.mealTypes.includes('dessert') && !r.mealTypes.includes('snack')) ? 'treats' : 'snacks';

let cache: KidRecipe[] | null = null;
/** The recipes children can cook here, quickest first. */
export function kidRecipes(): KidRecipe[] {
  if (cache) return cache;
  cache = RECIPES.flatMap((r) => {
    const g = cookingGuide(r.id, []);
    if (!g) return [];
    if (g.steps.some((s) => s.safety.some((n) => NEVER_FOR_KIDS.has(n.kind)))) return [];
    return [{ id: r.id, title: r.title, minutes: r.minutes, grownUpSteps: g.adultSteps, allergens: allergensOf(r), group: groupOf(r), ...(groupOf(r) === 'meals' ? { lunch: r.mealTypes.includes('lunch'), dinner: r.mealTypes.includes('dinner') } : {}), ...(cuisineOf(r) ? { cuisine: cuisineOf(r) } : {}) }];
  }).sort((a, b) => a.minutes - b.minutes || a.title.localeCompare(b.title));
  return cache;
}

export const isKidRecipe = (id: string) => kidRecipes().some((r) => r.id === id);
/** Recipes the Kitchen leaves to grown-up cooks (raw meat): the helper never suggests them. */
export const grownUpOnlyRecipes = () => RECIPES.filter((r) => !isKidRecipe(r.id)).map((r) => r.id);

/** "No grown-up steps", "1 grown-up step", or "Cook together" when a grown-up is needed for several steps. */
export const helpLabel = (n: number) => (n === 0 ? 'No grown-up steps' : n === 1 ? '1 grown-up step' : n <= 3 ? `${n} grown-up steps` : 'Cook together');

/**
 * The cooking guide for a kid recipe, as written or with swaps applied (rule ids from the Kitchen helper's answer),
 * or null if it isn't one.
 */
export function kidGuide(id: string, ruleIds: string[] = []): CookingGuide | null {
  if (!isKidRecipe(id) || !RECIPE_BY_ID[id]) return null;
  const g = cookingGuide(id, ruleIds) ?? (ruleIds.length ? cookingGuide(id, []) : null);
  if (!g || g.steps.some((s) => s.safety.some((n) => NEVER_FOR_KIDS.has(n.kind)))) return null;
  return { ...g, steps: joinPlaceFragments(g.steps) };
}

export interface KidNutrition {
  carbs: number;
  fiber: number;
  sugars: number;
  protein: number;
  fat: number;
  /** Milligrams of sodium. */
  sodium: number;
}
/**
 * What one serving holds, from USDA data, with any swaps applied. Grams are whole numbers (sodium in mg). Calories are
 * deliberately left out for children. Null if any ingredient can't be counted, so a child never sees a half-total.
 */
export function kidNutrition(id: string, ruleIds: string[] = []): KidNutrition | null {
  const r = RECIPE_BY_ID[id];
  if (!r) return null;
  const n = calculateNutrition(resolvedLines(r, ruleIds), r.servings);
  if (n.missing.length) return null;
  const g = (k: keyof KidNutrition) => Math.round(n.perServing[k] ?? 0);
  return { carbs: g('carbs'), fiber: g('fiber'), sugars: g('sugars'), protein: g('protein'), fat: g('fat'), sodium: g('sodium') };
}

/** Safety notes said to a child: who does the risky part, in one short sentence. */
export const KID_SAFETY: Record<SafetyNote['kind'], string> = {
  knife: 'A grown-up does the cutting. You can watch from a safe spot.',
  stove: 'The stove gets very hot. A grown-up does this part with you.',
  blender: 'Blender blades are sharp. A grown-up puts the lid on and runs it.',
  grater: 'Graters are sharp. A grown-up does the grating.',
  oven: 'The oven is very hot. A grown-up does this part.',
  boiling: 'Boiling water can burn. A grown-up does this part.',
  can: 'Can lids are sharp. A grown-up opens the can.',
  'raw-meat': 'Raw meat needs a grown-up.',
  microwave: 'The bowl and the steam get hot. Use oven mitts, or ask a grown-up to take it out.',
  'raw-egg': 'Wash your hands after touching raw egg, and don’t taste the raw mix.',
};

export const grownUpStep = (s: CookStep) => s.safety.some((n) => n.adult);

const ALLERGEN_NAME: Record<Allergen, string> = { milk: 'milk', eggs: 'eggs', fish: 'fish', shellfish: 'shellfish', 'tree-nuts': 'tree nuts', peanuts: 'peanuts', wheat: 'wheat', soy: 'soy', sesame: 'sesame' };
export const allergenWords = (a: Allergen[]) => a.map((x) => ALLERGEN_NAME[x]);

/** "5 min", "1 hr", or "Overnight" for recipes that sit in the fridge. */
export const timeLabel = (minutes: number) => (minutes >= 120 ? 'Overnight' : minutes >= 60 ? `${Math.round(minutes / 60)} hr` : `${minutes} min`);

/** Recipe tips worth showing a child: never about calories, fat or heart health. */
const ADULT_TIP = /calor|kcal|saturated|sat fat|cholesterol|ldl|heart|diet|weight/i;
export const kidTips = (tips: string[]) => tips.filter((t) => !ADULT_TIP.test(t));

/**
 * The step splitter sometimes leaves a place on its own ("In a small bowl."). For a child that reads as a step with
 * nothing to do, so it is joined to the step after it ("In a small bowl, rub the oats…"). The recipe's words are kept.
 */
const PLACE_ONLY = /^(in|into|on|onto) [a-z ,-]{2,40}\.$/i;
function joinPlaceFragments(steps: CookStep[]): CookStep[] {
  const out: CookStep[] = [];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i]!;
    const next = steps[i + 1];
    if (next && PLACE_ONLY.test(s.text.trim()) && s.scenes.every((x) => x.action === 'still')) {
      const lead = s.text.trim().replace(/\.$/, '');
      out.push({ ...next, text: `${lead}, ${next.text.charAt(0).toLowerCase()}${next.text.slice(1)}`, safety: [...s.safety, ...next.safety.filter((n) => !s.safety.some((m) => m.kind === n.kind))] });
      i++;
      continue;
    }
    out.push(s);
  }
  return out;
}

/**
 * Recipes the child has found by asking the Kitchen helper (or opening one it suggested). Only recipe ids are kept,
 * in this browser; nothing personal. If storage is blocked it just lasts for this visit.
 */
const FOUND_KEY = 'ml.kitchen-found';
let foundMemory: string[] = [];
export function foundRecipes(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]');
    if (Array.isArray(raw)) foundMemory = raw.filter((x): x is string => typeof x === 'string' && isKidRecipe(x));
  } catch {
    /* blocked or corrupt: keep what this visit found */
  }
  return foundMemory;
}
export function markFound(id: string) {
  if (!isKidRecipe(id)) return;
  const next = [id, ...foundRecipes().filter((x) => x !== id)];
  foundMemory = next;
  try {
    localStorage.setItem(FOUND_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked */
  }
}

/**
 * An ingredient as a child shops for it: just the food and how much ("Half a carrot", "1 cup brown rice"), not what is
 * done to it later ("finely diced", "drained and rinsed"): the steps say that. Words that say which food to get stay
 * ("cooked rice", "ripe banana", "or soy milk").
 */
export function kidIngredient(i: { ingredientId?: string; amount: string; name: string; note?: string }): { amount: string; name: string; note?: string } {
  // The short name drops words like "cooked" and "frozen" ("brown rice"), but they matter when shopping.
  const full = (i.ingredientId && INGREDIENT_BY_ID[i.ingredientId]?.name.toLowerCase()) || '';
  const adjectives: string[] = [/^cooked\b/.test(full) ? 'cooked' : '', /^frozen\b/.test(full) ? 'frozen' : ''].filter(Boolean);
  const notes: string[] = [];
  for (const part of (i.note ?? '').split(/,\s*|\s+and\s+/)) {
    const p = part.trim().toLowerCase();
    const kind = KEEP_KIND[p];
    if (kind) adjectives.push(kind);
    else if (KEEP_NOTE.has(p)) notes.push(p);
  }
  const words = [...new Set(adjectives)].filter((a) => !i.name.toLowerCase().includes(a));
  const name = [...words, i.name].join(' ');
  const part = PART_OF[i.amount];
  const out = part ? { amount: `${part} ${/^[aeiou]/i.test(name) ? 'an' : 'a'}`, name } : { amount: i.amount, name };
  return notes.length ? { ...out, note: notes.join(', ') } : out;
}
/** Note words that say which food to buy, as the word to put before its name. */
const KEEP_KIND: Record<string, string> = {
  cooked: 'cooked',
  'cooked, ideally cold': 'cooked',
  frozen: 'frozen',
  'frozen chunks': 'frozen',
  ripe: 'ripe',
  'very ripe': 'very ripe',
  large: 'large',
  firm: 'firm',
  flaky: 'flaky',
  'air-popped': 'air-popped',
  shelled: 'shelled',
  red: 'red',
  'red onion': 'red',
  'finely chopped red onion': 'red',
  'red lentils': 'red',
};
/** Notes kept after the name: a kind of pasta, or another milk. */
const KEEP_NOTE = new Set(['spaghetti', 'penne', 'small shapes', 'or soy milk']);
/** Part of one whole food, in words. */
const PART_OF: Record<string, string> = { '⅛': 'An eighth of', '½': 'Half', '¼': 'A quarter of', '¾': 'Three quarters of', '⅓': 'A third of', '⅔': 'Two thirds of' };
