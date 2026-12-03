import { INGREDIENT_BY_ID } from '../nourish/engine/data/ingredients';
import { RECIPE_BY_ID, RECIPES, type Recipe } from '../nourish/engine/data/recipes';
import { cookingGuide, type CookingGuide } from '../nourish/kitchen/guide/compile';
import type { CookStep, SafetyNote } from '../nourish/kitchen/scene/schema';
import type { Allergen } from '../nourish/preferences/types';

/**
 * The Kitchen: real recipes from the Nourish collection (src/nourish, copied from the Nourish integration tag),
 * chosen and worded for children.
 *
 * Which recipes: those with at most one step that needs a grown-up, and never raw meat, the oven, boiling water or a
 * can opener. A grown-up step can't be skipped past: the child confirms a grown-up is helping before moving on.
 * Nothing here shows calories, calorie targets or heart-health guidance (those stay in Nourish, for adults).
 */
const NEVER_FOR_KIDS: ReadonlySet<SafetyNote['kind']> = new Set(['raw-meat', 'oven', 'boiling', 'can']);
const MAX_GROWN_UP_STEPS = 1;

export interface KidRecipe {
  id: string;
  title: string;
  minutes: number;
  grownUpSteps: number;
  allergens: Allergen[];
}

const allergensOf = (r: Recipe): Allergen[] => {
  const out = new Set<Allergen>();
  for (const line of r.ingredients) for (const a of INGREDIENT_BY_ID[line.ingredientId]?.contains ?? []) out.add(a);
  return [...out];
};

let cache: KidRecipe[] | null = null;
/** The recipes children can cook here, quickest first. */
export function kidRecipes(): KidRecipe[] {
  if (cache) return cache;
  cache = RECIPES.flatMap((r) => {
    const g = cookingGuide(r.id, []);
    if (!g || g.adultSteps > MAX_GROWN_UP_STEPS) return [];
    if (g.steps.some((s) => s.safety.some((n) => NEVER_FOR_KIDS.has(n.kind)))) return [];
    return [{ id: r.id, title: r.title, minutes: r.minutes, grownUpSteps: g.adultSteps, allergens: allergensOf(r) }];
  }).sort((a, b) => a.minutes - b.minutes || a.title.localeCompare(b.title));
  return cache;
}

export const isKidRecipe = (id: string) => kidRecipes().some((r) => r.id === id);

/** The cooking guide for a kid recipe (the original version; swaps come later), or null if it isn't one. */
export function kidGuide(id: string): CookingGuide | null {
  if (!isKidRecipe(id) || !RECIPE_BY_ID[id]) return null;
  const g = cookingGuide(id, []);
  return g && { ...g, steps: joinPlaceFragments(g.steps) };
}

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
