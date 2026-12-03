/**
 * Meal planning (Milestone 3): deterministic plan generation, recipe re-derivation for saved/modified
 * recipes, per-day nutrition estimates, and the shopping list.
 */
import { RECIPE_BY_ID, type MealType, type Recipe } from './data/recipes';
import { INGREDIENT_BY_ID, type Ingredient } from './data/ingredients';
import { rankRecipes, type RankQuery } from './rank';
import { checkLines, fitView, hasRestrictions, type UserConstraints } from './constraints';
import { modifyRecipe, convert } from './modify';
import { calculateNutrition, roundNutrient, toGrams } from './nutrition/calculator';
import { formatAmount, lineText, toCard } from './format';
import type { IngredientLine, NutrientKey, Unit } from './nutrition/types';
import type { PreferenceContext } from '../ai/context';
import type { RecipeCard } from '../ai/types';
import { addDays, type Plan, type PlannedMeal, type Slot } from '../meals/types';

// ---------- Constraints from saved preferences ----------

export function prefsConstraints(ctx: PreferenceContext): UserConstraints {
  return {
    allergies: ctx.allergies,
    otherAllergyTerms: ctx.otherAllergies,
    diet: ctx.dietPatterns.filter((d) => d !== 'mediterranean'),
    dislikeTerms: ctx.dislikes,
    exclude: [],
  };
}

/** The meal slot a recipe fits best when it's added to a plan (desserts go in the snack slot). */
export function slotFor(recipe: Recipe): Slot {
  const t = recipe.mealTypes[0];
  return t === 'dessert' || !t ? 'snack' : t;
}

export function householdServings(ctx: PreferenceContext): number {
  switch (ctx.household) {
    case 'two':
      return 2;
    case 'three-four':
      return 4;
    case 'five-plus':
      return 5;
    default:
      return 1;
  }
}

// ---------- Recipes with applied swaps ----------

/** Ingredient lines for a recipe with previously applied substitution rules (deterministic). */
export function resolvedLines(recipe: Recipe, ruleIds: string[]): IngredientLine[] {
  if (!ruleIds.length) return recipe.ingredients;
  const empty: UserConstraints = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };
  return modifyRecipe(recipe, [], empty, ruleIds).lines;
}

export function cardFor(recipeId: string, ruleIds: string[], title?: string): RecipeCard | null {
  const recipe = RECIPE_BY_ID[recipeId];
  if (!recipe) return null;
  if (!ruleIds.length) return toCard(recipe);
  const empty: UserConstraints = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };
  const result = modifyRecipe(recipe, [], empty, ruleIds);
  const lines = result.lines;
  const changed = new Set(lines.filter((l) => !recipe.ingredients.some((o) => o.ingredientId === l.ingredientId && o.amount === l.amount && o.unit === l.unit)).map((l) => l.ingredientId));
  return toCard(recipe, { title, ingredients: lines, changedIds: changed, text: result.text });
}

/** One-line summary matching the swaps (a version without butter never says "made with butter"). */
export function summaryFor(recipeId: string, ruleIds: string[]): string | null {
  return cardFor(recipeId, ruleIds)?.summary ?? null;
}

/** Allergy/diet verdict for a saved or planned recipe against current preferences (null without restrictions). */
export function fitFor(recipeId: string, ruleIds: string[], c: UserConstraints): ReturnType<typeof fitView> | null {
  const recipe = RECIPE_BY_ID[recipeId];
  if (!recipe || !hasRestrictions(c)) return null;
  return fitView(checkLines(resolvedLines(recipe, ruleIds), c));
}

/** Conflicts between a planned/saved recipe and the user's current allergies or diet (empty = fine). */
export function conflictsFor(recipeId: string, ruleIds: string[], c: UserConstraints): string[] {
  const recipe = RECIPE_BY_ID[recipeId];
  if (!recipe) return ['This recipe is no longer available.'];
  return checkLines(resolvedLines(recipe, ruleIds), c).blocked;
}

// ---------- Plan generation ----------

export interface PlanOptions {
  startDate: string;
  days: number;
  slots: Slot[];
  /** Existing plan: occupied slots are kept, not overwritten. */
  existing?: Plan;
  /** Reuse dinner as next day's lunch when the user likes leftovers / batch cooking. */
  leftovers?: boolean;
  servings?: number;
  /** Overrides the constraints derived from saved preferences (e.g. "a vegetarian plan" in chat). */
  constraints?: UserConstraints;
}

export interface PlannedSuggestion {
  date: string;
  slot: Slot;
  recipeId: string;
  title: string;
  minutes: number;
  reason: string;
  servings: number;
  /** Planner-local id, used to link leftovers. */
  tempId: string;
  leftoverOf?: string;
}

const COOK_LIMIT: Record<string, number> = { 'under-15': 15, '15-30': 30, '30-45': 45 };

/**
 * Builds a varied plan for empty slots. Same inputs always give the same plan.
 * Allergies, diet and dislikes are hard filters (via rankRecipes); variety comes from never repeating a
 * recipe within two days and rotating through the top-ranked options.
 */
export function generatePlan(opts: PlanOptions, ctx: PreferenceContext): PlannedSuggestion[] {
  const out: PlannedSuggestion[] = [];
  const constraints = opts.constraints ?? prefsConstraints(ctx);
  const servings = opts.servings ?? householdServings(ctx);
  const leftovers = opts.leftovers ?? (ctx.prepHabits.includes('leftovers') || ctx.prepHabits.includes('batch-cook'));
  const used = new Map<string, string[]>(); // recipeId → dates used
  const limit = ctx.weekdayCookTime ? COOK_LIMIT[ctx.weekdayCookTime] ?? null : null;
  let n = 0;

  for (let d = 0; d < opts.days; d++) {
    const date = addDays(opts.startDate, d);
    for (const slot of opts.slots) {
      if (opts.existing?.[date]?.[slot]) continue;
      if (out.some((o) => o.date === date && o.slot === slot)) continue;
      const mealType: MealType = slot;
      const recent = [...used.entries()].filter(([, dates]) => dates.some((x) => x >= addDays(date, -2)) || dates.length >= 2).map(([id]) => id);
      const sameDay = out.filter((o) => o.date === date).map((o) => o.recipeId);
      const q: RankQuery = {
        intent: 'meal',
        flavors: [],
        textures: [],
        mealType,
        inferredMeal: null,
        maxMinutes: slot === 'dinner' && limit ? limit : null,
        noCook: false,
        noOven: false,
        have: [],
        goals: [],
        recipeRef: null,
        skipIds: [...recent, ...sameDay],
        budget: false,
        eatSoon: true,
      };
      const { ranked } = rankRecipes(q, constraints, ctx);
      let pool = ranked.filter((r) => !r.recipe.classic && r.recipe.mealTypes.includes(mealType));
      // People who like leftovers get big-batch dinners first, so tomorrow's lunch is covered.
      if (leftovers && slot === 'dinner') {
        const batch = (r: (typeof pool)[number]) => r.recipe.tags.includes('make-ahead') || r.recipe.servings >= 4;
        pool = [...pool.slice(0, 10).filter(batch), ...pool.filter((r, i) => i >= 10 || !batch(r))];
      }
      const candidates = pool.slice(0, 3);
      if (!candidates.length) continue;
      const pick = candidates[(d + n) % candidates.length]!;
      n++;
      const tempId = `t${out.length}`;
      out.push({
        date,
        slot,
        recipeId: pick.recipe.id,
        title: pick.recipe.title,
        minutes: pick.recipe.minutes,
        reason: pick.reasons[0] ?? pick.recipe.summary,
        servings,
        tempId,
      });
      used.set(pick.recipe.id, [...(used.get(pick.recipe.id) ?? []), date]);

      // Leftovers: a make-ahead or big-batch dinner covers tomorrow's lunch.
      const next = addDays(date, 1);
      if (
        leftovers &&
        slot === 'dinner' &&
        opts.slots.includes('lunch') &&
        d + 1 < opts.days &&
        !opts.existing?.[next]?.lunch &&
        (pick.recipe.tags.includes('make-ahead') || pick.recipe.servings >= 4) &&
        pick.recipe.mealTypes.includes('lunch')
      ) {
        out.push({ date: next, slot: 'lunch', recipeId: pick.recipe.id, title: pick.recipe.title, minutes: 0, reason: `Leftovers from ${lowerFirst(pick.recipe.title)}`, servings, tempId: `t${out.length}`, leftoverOf: tempId });
      }
    }
  }
  return out;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ---------- Nutrition per day ----------

export interface DayNutrition {
  meals: number;
  perPerson: Partial<Record<NutrientKey, number>>;
}

/** Estimated nutrition for one person eating one serving of each planned meal that day. */
export function dayNutrition(day: Partial<Record<Slot, PlannedMeal>> | undefined): DayNutrition {
  const totals: Partial<Record<NutrientKey, number>> = {};
  let meals = 0;
  for (const pm of Object.values(day ?? {})) {
    const recipe = pm ? RECIPE_BY_ID[pm.recipeId] : undefined;
    if (!recipe || !pm) continue;
    const per = calculateNutrition(resolvedLines(recipe, pm.ruleIds), recipe.servings).perServing;
    meals++;
    for (const [k, v] of Object.entries(per) as [NutrientKey, number][]) totals[k] = (totals[k] ?? 0) + v;
  }
  const perPerson = Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, roundNutrient(k as NutrientKey, v)])) as Partial<Record<NutrientKey, number>>;
  return { meals, perPerson };
}

// ---------- Shopping list ----------

export interface ShoppingItem {
  key: string;
  ingredientId: string;
  text: string;
  group: ShoppingGroup;
  /** Recipes this item is for. */
  forRecipes: string[];
}

export type ShoppingGroup = 'Produce' | 'Protein & dairy' | 'Grains & bakery' | 'Pantry' | 'Staples you may already have';
export const SHOPPING_GROUPS: ShoppingGroup[] = ['Produce', 'Protein & dairy', 'Grains & bakery', 'Pantry', 'Staples you may already have'];

function groupFor(i: Ingredient): ShoppingGroup {
  if (i.staple) return 'Staples you may already have';
  switch (i.category) {
    case 'fruit':
    case 'vegetable':
      return 'Produce';
    case 'dairy':
    case 'egg':
    case 'protein':
      return 'Protein & dairy';
    case 'grain':
      return 'Grains & bakery';
    default:
      return 'Pantry';
  }
}

/**
 * How much of a recipe to make for `servings` people. Small recipes scale exactly; batch and
 * make-ahead recipes (cookies, bites, soups, chili) are made at least once rather than in awkward
 * fractions — the extra keeps for later.
 */
export function scaleFactor(recipe: Recipe, servings: number): number {
  const f = servings / recipe.servings;
  return recipe.servings > 4 || recipe.tags.includes('make-ahead') ? Math.max(1, Math.ceil(f * 2) / 2) : f;
}

type Family = 'volume' | 'mass' | Unit;
const familyOf = (u: Unit): Family => (u === 'cup' || u === 'tbsp' || u === 'tsp' ? 'volume' : u === 'g' || u === 'kg' || u === 'oz' || u === 'lb' ? 'mass' : u);

function bestVolume(tsp: number): { amount: number; unit: Unit } {
  if (tsp >= 12) return { amount: convert(tsp, 'tsp', 'cup')!, unit: 'cup' };
  if (tsp >= 3) return { amount: convert(tsp, 'tsp', 'tbsp')!, unit: 'tbsp' };
  return { amount: tsp, unit: 'tsp' };
}

/** Rounds up to a practical kitchen amount (never down, so you buy enough). */
function practical(amount: number, unit: Unit): number {
  const step = unit === 'cup' || unit === 'tbsp' || unit === 'tsp' ? 0.25 : unit === 'g' ? 5 : unit === 'oz' ? 0.5 : unit === 'lb' ? 0.25 : 0.5;
  return Math.ceil(amount / step - 1e-9) * step;
}

/** Combines ingredients for every planned meal in `dates`, scaled to servings; leftovers add no shopping. */
export function shoppingList(plan: Plan, dates: string[]): ShoppingItem[] {
  // Leftover servings are cooked with the original meal.
  const extra = new Map<string, number>();
  for (const d of dates) for (const pm of Object.values(plan[d] ?? {})) if (pm?.leftoverOf) extra.set(pm.leftoverOf, (extra.get(pm.leftoverOf) ?? 0) + pm.servings);

  const acc = new Map<string, { ingredientId: string; family: Family; amount: number; unit: Unit; recipes: Set<string> }>();
  for (const d of dates) {
    for (const pm of Object.values(plan[d] ?? {})) {
      if (!pm || pm.leftoverOf) continue;
      const recipe = RECIPE_BY_ID[pm.recipeId];
      if (!recipe) continue;
      const factor = scaleFactor(recipe, pm.servings + (extra.get(pm.id) ?? 0));
      for (const line of resolvedLines(recipe, pm.ruleIds)) {
        if (line.optional) continue;
        const fam = familyOf(line.unit);
        const key = `${line.ingredientId}|${fam}`;
        const amount = line.amount * factor;
        const cur = acc.get(key);
        // Normalise volumes to tsp and masses to grams so different units add up exactly.
        const norm = fam === 'volume' ? convert(amount, line.unit, 'tsp')! : fam === 'mass' ? convert(amount, line.unit, 'g')! : amount;
        const unit: Unit = fam === 'volume' ? 'tsp' : fam === 'mass' ? 'g' : line.unit;
        if (cur) {
          cur.amount += norm;
          cur.recipes.add(recipe.title);
        } else acc.set(key, { ingredientId: line.ingredientId, family: fam, amount: norm, unit, recipes: new Set([recipe.title]) });
      }
    }
  }

  // Items bought whole (cucumbers, onions) may appear both as "1 cucumber" and "½ cup diced cucumber".
  // When USDA has weights for both forms, convert the measured amount into whole items and merge.
  for (const [key, a] of [...acc]) {
    if (a.family === 'piece') continue;
    const pieceKey = `${a.ingredientId}|piece`;
    const piece = acc.get(pieceKey);
    if (!piece) continue;
    const grams = toGrams({ ingredientId: a.ingredientId, amount: a.amount, unit: a.unit });
    const one = toGrams({ ingredientId: a.ingredientId, amount: 1, unit: 'piece' });
    if (!grams.ok || !one.ok || one.grams <= 0) continue;
    piece.amount += grams.grams / one.grams;
    a.recipes.forEach((r) => piece.recipes.add(r));
    acc.delete(key);
  }

  const items: ShoppingItem[] = [];
  for (const [key, a] of acc) {
    const ing = INGREDIENT_BY_ID[a.ingredientId];
    if (!ing) continue;
    let amount = a.amount;
    let unit = a.unit;
    if (a.family === 'volume') ({ amount, unit } = bestVolume(a.amount));
    else if (a.family === 'mass') {
      // Show grams for small amounts; ounces/pounds for meat and fish.
      if (ing.category === 'protein') {
        const oz = convert(a.amount, 'g', 'oz')!;
        ({ amount, unit } = oz >= 16 ? { amount: convert(a.amount, 'g', 'lb')!, unit: 'lb' } : { amount: oz, unit: 'oz' });
      } else if (a.amount >= 1000) ({ amount, unit } = { amount: a.amount / 1000, unit: 'kg' });
    }
    amount = practical(amount, unit);
    const text = ing.staple ? capital(ing.name) : lineText({ ingredientId: a.ingredientId, amount, unit });
    items.push({ key, ingredientId: a.ingredientId, text, group: groupFor(ing), forRecipes: [...a.recipes] });
  }
  return items.sort((x, y) => SHOPPING_GROUPS.indexOf(x.group) - SHOPPING_GROUPS.indexOf(y.group) || x.text.localeCompare(y.text));
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function shoppingText(items: ShoppingItem[], checked: string[]): string {
  const lines: string[] = ['Nourish shopping list', ''];
  for (const g of SHOPPING_GROUPS) {
    const gi = items.filter((i) => i.group === g);
    if (!gi.length) continue;
    lines.push(`${g}:`);
    for (const i of gi) lines.push(`${checked.includes(i.key) ? '[x]' : '[ ]'} ${i.text}`);
    lines.push('');
  }
  return lines.join('\n').trim();
}

export { formatAmount };
