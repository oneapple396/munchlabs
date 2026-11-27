import { FOODS } from '../foods/foods';
import { amount, CUTOFF, DAILY_VALUES } from '../foods/helpers';

export type RichNutrient = keyof typeof DAILY_VALUES;

/** Sweetened versions are left out of examples: the plain food makes the point better. */
const NOT_AS_EXAMPLE = new Set(['chocolate-milk', 'fruit-yogurt', 'orange-juice']);

/**
 * Foods in the app that have a lot of a nutrient: one listed serving gives at least 10% of the FDA Daily Value,
 * the same rule as the helper icons. Worked out from the USDA numbers, never typed by hand, richest first.
 */
export function foodsRichIn(n: RichNutrient, max = 12): string[] {
  return FOODS.filter((f) => !['treat', 'mixed', 'drink'].includes(f.kind as string) && !NOT_AS_EXAMPLE.has(f.id) && amount(f.id, n) >= DAILY_VALUES[n] * CUTOFF)
    .sort((a, b) => amount(b.id, n) / DAILY_VALUES[n] - amount(a.id, n) / DAILY_VALUES[n])
    .slice(0, max)
    .map((f) => f.id);
}
