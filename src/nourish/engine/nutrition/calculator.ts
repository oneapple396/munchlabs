import { USDA, USDA_DATASET } from '../data/usda.generated';
import type { IngredientLine, NutrientKey, NutritionResult, Unit, UsdaFood } from './types';

/** Exact mass units, valid for every food. */
const MASS_UNITS: Partial<Record<Unit, number>> = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 };

const KEYS: NutrientKey[] = ['kcal', 'fat', 'satFat', 'carbs', 'fiber', 'protein', 'sugars', 'sodium'];

export type GramsResult = { ok: true; grams: number; derived: boolean } | { ok: false; reason: string };

/** Converts an ingredient line to grams using exact mass units or USDA household portions. */
export function toGrams(line: IngredientLine, foods: Record<string, UsdaFood> = USDA): GramsResult {
  if (!Number.isFinite(line.amount) || line.amount < 0) return { ok: false, reason: 'invalid amount' };
  const food = foods[line.ingredientId];
  if (!food) return { ok: false, reason: 'no nutrition data for this ingredient' };
  const mass = MASS_UNITS[line.unit];
  if (mass !== undefined) return { ok: true, grams: line.amount * mass, derived: false };
  const w = food.units[line.unit];
  if (!w) return { ok: false, reason: `no USDA weight for "${line.unit}"` };
  return { ok: true, grams: line.amount * w.grams, derived: w.source === 'derived' };
}

/** Rounds a nutrient value for display: whole numbers for kcal and sodium, 1 decimal place otherwise. */
export function roundNutrient(key: NutrientKey, v: number): number {
  if (key === 'kcal' || key === 'sodium') return Math.round(v);
  return Math.round(v * 10) / 10;
}

/**
 * Deterministic nutrition calculation. Sums USDA per-100 g values over the ingredient weights.
 * Ingredients without data or a usable weight are reported in `missing` rather than guessed.
 */
export function calculateNutrition(lines: IngredientLine[], servings: number, foods: Record<string, UsdaFood> = USDA): NutritionResult {
  const safeServings = Number.isFinite(servings) && servings > 0 ? servings : 1;
  const total: Partial<Record<NutrientKey, number>> = {};
  const missing: NutritionResult['missing'] = [];
  const incomplete = new Set<NutrientKey>();
  const derived: string[] = [];
  let counted = 0;

  for (const line of lines) {
    if (line.optional) continue;
    const g = toGrams(line, foods);
    if (!g.ok) {
      missing.push({ ingredientId: line.ingredientId, reason: g.reason });
      continue;
    }
    const food = foods[line.ingredientId]!;
    if (g.derived) derived.push(`${line.ingredientId} (${line.unit})`);
    counted++;
    for (const k of KEYS) {
      const per = food.per100g[k];
      if (per === null) {
        incomplete.add(k);
        continue;
      }
      total[k] = (total[k] ?? 0) + (per * g.grams) / 100;
    }
  }

  const perServing: Partial<Record<NutrientKey, number>> = {};
  for (const k of KEYS) if (total[k] !== undefined) perServing[k] = total[k]! / safeServings;

  return {
    status: counted === 0 ? 'unavailable' : missing.length ? 'partial' : 'complete',
    servings: safeServings,
    total,
    perServing,
    missing,
    incompleteNutrients: [...incomplete],
    derivedWeights: derived,
    source: USDA_DATASET,
  };
}

/** Nutrients in a given amount of one food (used for "how much saturated fat is in…" questions). */
export function nutrientsFor(ingredientId: string, amount: number, unit: Unit): NutritionResult {
  return calculateNutrition([{ ingredientId, amount, unit }], 1);
}
