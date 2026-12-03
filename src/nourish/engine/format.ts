import { INGREDIENT_BY_ID } from './data/ingredients';
import { calculateNutrition, roundNutrient } from './nutrition/calculator';
import { NUTRIENT_LABELS, PRIMARY_NUTRIENTS, type IngredientLine, type NutrientKey, type NutritionResult } from './nutrition/types';
import type { Recipe } from './data/recipes';
import type { NutrientRow, NutritionView, RecipeCard } from '../ai/types';
import type { AdaptedText } from './adapt';

const FRACTION_GLYPHS: [number, string][] = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [1 / 3, '⅓'],
  [0.5, '½'],
  [2 / 3, '⅔'],
  [0.75, '¾'],
];

/** 1.5 → "1½", 0.33 → "⅓", 170 → "170", 1.06 → "1.1". */
export function formatAmount(n: number): string {
  if (n >= 20) return String(Math.round(n));
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  if (frac < 0.04) return String(whole);
  const glyph = FRACTION_GLYPHS.find(([v]) => Math.abs(frac - v) < 0.04);
  if (glyph) return whole ? `${whole}${glyph[1]}` : glyph[1];
  return String(Math.round(n * 10) / 10);
}

const UNIT_LABEL: Record<string, [string, string]> = {
  cup: ['cup', 'cups'],
  tbsp: ['tbsp', 'tbsp'],
  tsp: ['tsp', 'tsp'],
  g: ['g', 'g'],
  kg: ['kg', 'kg'],
  oz: ['oz', 'oz'],
  lb: ['lb', 'lb'],
  slice: ['slice', 'slices'],
  clove: ['clove', 'cloves'],
  can: ['can', 'cans'],
  stick: ['stick', 'sticks'],
  container: ['container', 'containers'],
};

function plural(name: string, n: number): string {
  if (n <= 1) return name;
  if (/(berries|chickpeas|beans|lentils|oats|seeds|walnuts|almonds|tomatoes|peas|chips|edamame)$/.test(name)) return name;
  if (/(tomato|potato)$/.test(name)) return `${name}es`;
  return `${name}s`;
}

export function lineText(line: IngredientLine): string {
  const ing = INGREDIENT_BY_ID[line.ingredientId];
  const name = ing?.name ?? line.ingredientId;
  const amt = formatAmount(line.amount);
  let core: string;
  if (line.unit === 'piece') core = `${amt} ${plural(name, line.amount)}`;
  else {
    const [one, many] = UNIT_LABEL[line.unit] ?? [line.unit, line.unit];
    core = `${amt} ${line.amount > 1 ? many : one} ${name}`;
  }
  return line.note ? `${core}, ${line.note}` : core;
}

export function nutrientRows(values: Partial<Record<NutrientKey, number>>, keys: NutrientKey[] = PRIMARY_NUTRIENTS): NutrientRow[] {
  return keys
    .filter((k) => values[k] !== undefined)
    .map((k) => ({ key: k, label: NUTRIENT_LABELS[k].label, unit: NUTRIENT_LABELS[k].unit, value: roundNutrient(k, values[k]!) }));
}

export function nutritionView(result: NutritionResult, basis: string, optionalNames: string[] = []): NutritionView {
  const caveats: string[] = [];
  if (result.status === 'unavailable') caveats.push('Nutrition can’t be calculated because none of the ingredients could be matched to USDA data.');
  for (const m of result.missing) caveats.push(`Not included: ${INGREDIENT_BY_ID[m.ingredientId]?.name ?? m.ingredientId} (${m.reason}).`);
  if (optionalNames.length) caveats.push(`Optional extras aren’t counted: ${optionalNames.join(', ')}.`);
  if (result.incompleteNutrients.length)
    caveats.push(`USDA doesn’t report ${result.incompleteNutrients.map((k) => NUTRIENT_LABELS[k].label.toLowerCase()).join(', ')} for every ingredient, so those totals may be slightly low.`);
  if (result.derivedWeights.length) caveats.push('Some spoon measures are converted from USDA cup weights.');
  caveats.push('Calculated estimate: actual values vary with brands, ripeness and exact portions.');
  return { status: result.status, basis, rows: nutrientRows(result.perServing), caveats, source: result.source };
}

const nutritionCache = new Map<string, NutritionResult>();
export function recipeNutrition(recipe: Recipe): NutritionResult {
  let r = nutritionCache.get(recipe.id);
  if (!r) {
    r = calculateNutrition(recipe.ingredients, recipe.servings);
    nutritionCache.set(recipe.id, r);
  }
  return r;
}

export function servingBasis(servings: number, note?: string): string {
  return `per serving${note ? ` (${note})` : ''} · recipe makes ${servings} serving${servings === 1 ? '' : 's'}`;
}

export function toCard(
  recipe: Recipe,
  overrides?: { title?: string; ingredients?: IngredientLine[]; changedIds?: Set<string>; extraTips?: string[]; nutrition?: NutritionResult; dropOptional?: Set<string>; text?: AdaptedText },
): RecipeCard {
  const text = overrides?.text;
  const lines = (overrides?.ingredients ?? recipe.ingredients).filter((l) => !overrides?.dropOptional?.has(l.ingredientId) || !l.optional);
  const nutrition = overrides?.nutrition ?? (overrides?.ingredients ? calculateNutrition(lines, recipe.servings) : recipeNutrition(recipe));
  const optionalNames = lines.filter((l) => l.optional).map((l) => INGREDIENT_BY_ID[l.ingredientId]?.name ?? l.ingredientId);
  return {
    id: recipe.id,
    title: overrides?.title ?? text?.title ?? recipe.title,
    summary: text?.summary ?? recipe.summary,
    minutes: recipe.minutes + (text?.extraMinutes ?? 0),
    activeMinutes: recipe.activeMinutes,
    noCook: recipe.noCook,
    equipment: [...recipe.equipment, ...(text?.extraEquipment ?? [])],
    servings: recipe.servings,
    servingNote: recipe.servingNote,
    ingredients: lines.map((l) => ({ text: lineText(l), optional: !!l.optional, ...(overrides?.changedIds?.has(l.ingredientId) ? { changed: true } : {}) })),
    steps: text?.steps ?? recipe.steps,
    tips: [...(recipe.tips ?? []), ...(overrides?.extraTips ?? [])],
    nutrition: nutritionView(nutrition, servingBasis(recipe.servings, recipe.servingNote), optionalNames),
  };
}

export function timeLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
