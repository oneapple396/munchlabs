import { USDA } from './usda.generated';
import type { Nutrients } from './types';
import type { SourceId } from './sources';

/**
 * The introductory "jobs" in Chapter 1. A job lights up when one listed serving of the food provides at
 * least 10% of the FDA Daily Value of a nutrient that does that job. Energy lights up for every food.
 * Nothing here is hand-picked per food, so lessons and games can never disagree.
 */
export const DAILY_VALUES = { protein: 50, fiber: 28, calcium: 1300, vitaminD: 20, vitaminA: 900, vitaminC: 90 } as const;
export const CUTOFF = 0.1;

export interface Helper {
  id: 'energy' | 'grow' | 'bone' | 'tummy' | 'skin';
  name: string;
  line: string;
  icon: string;
  color: string;
  nutrients: (keyof typeof DAILY_VALUES)[];
  sources: SourceId[];
}

export const HELPERS: Helper[] = [
  { id: 'energy', name: 'Energy', line: 'gives energy to move, think and play', icon: 'bolt', color: '#FFD166', nutrients: [], sources: ['digestion', 'metabolism', 'carbs', 'fats'] },
  { id: 'grow', name: 'Grow and repair', line: 'helps your body repair itself and make new parts', icon: 'grow', color: '#9B7BF5', nutrients: ['protein'], sources: ['protein'] },
  { id: 'bone', name: 'Bones and teeth', line: 'helps bones and teeth', icon: 'bone', color: '#4385F5', nutrients: ['calcium', 'vitaminD'], sources: ['calcium', 'vitaminD'] },
  { id: 'tummy', name: 'Tummy mover', line: 'helps food move along through your tummy', icon: 'tummy', color: '#48C78E', nutrients: ['fiber'], sources: ['fiber'] },
  { id: 'skin', name: 'Skin and healing', line: 'helps skin and healing', icon: 'skin', color: '#FF8066', nutrients: ['vitaminA', 'vitaminC'], sources: ['vitaminA', 'vitaminC'] },
];

export function helpersOf(foodId: string): Helper[] {
  const record = USDA[foodId];
  if (!record) throw new Error(`No USDA record for ${foodId}`);
  return HELPERS.filter((h) => h.id === 'energy' || h.nutrients.some((n) => (record.perServing[n as keyof Nutrients] ?? 0) >= DAILY_VALUES[n] * CUTOFF));
}
