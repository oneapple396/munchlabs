import { USDA } from './usda.generated';
import type { Nutrients } from './types';
import type { SourceId } from './sources';

/**
 * The "jobs" foods help with. A job lights up when one listed serving of the food provides at least 10% of
 * the FDA Daily Value of a nutrient that does that job. Energy lights up for every food.
 * Nothing here is hand-picked per food, so lessons and games can never disagree.
 */
export const DAILY_VALUES = { protein: 50, fiber: 28, calcium: 1300, vitaminD: 20, vitaminA: 900, vitaminC: 90, iron: 18 } as const;
export const CUTOFF = 0.1;

export type NutrientKey = keyof Nutrients;
export type HelperId = 'energy' | 'grow' | 'bone' | 'tummy' | 'skin';

export interface Helper {
  id: HelperId;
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
  { id: 'tummy', name: 'Tummy mover', line: 'helps food move along through your gut', icon: 'tummy', color: '#48C78E', nutrients: ['fiber'], sources: ['fiber'] },
  { id: 'skin', name: 'Skin and healing', line: 'helps skin and healing', icon: 'skin', color: '#FF8066', nutrients: ['vitaminA', 'vitaminC'], sources: ['vitaminA', 'vitaminC'] },
];

const record = (foodId: string) => {
  const r = USDA[foodId];
  if (!r) throw new Error(`No USDA record for ${foodId}`);
  return r;
};

export const amount = (foodId: string, n: NutrientKey): number => record(foodId).perServing[n] ?? 0;
/** Per 100 grams: the fair way to compare foods whose servings differ. */
export const per100 = (foodId: string, n: NutrientKey): number => record(foodId).per100g[n] ?? 0;
/** Null when USDA reports no value, which is not the same as zero. */
export const reported = (foodId: string, n: NutrientKey): number | null => record(foodId).perServing[n];

export function helpersOf(foodId: string): Helper[] {
  // Energy comes from carbs, fat and protein; water and other foods with almost none of them give none.
  const energy = amount(foodId, 'carbs') + amount(foodId, 'fat') + amount(foodId, 'protein') >= 1;
  return HELPERS.filter((h) => (h.id === 'energy' ? energy : h.nutrients.some((n) => amount(foodId, n) >= DAILY_VALUES[n] * CUTOFF)));
}
export const helps = (foodId: string, job: HelperId) => helpersOf(foodId).some((h) => h.id === job);

/** Plain words for nutrients, as shown to children. */
export const NUTRIENT_WORDS: Record<NutrientKey, { name: string; unit: string }> = {
  water: { name: 'water', unit: 'g' },
  protein: { name: 'protein', unit: 'g' },
  carbs: { name: 'carbs', unit: 'g' },
  fat: { name: 'fat', unit: 'g' },
  fiber: { name: 'fiber', unit: 'g' },
  calcium: { name: 'calcium', unit: 'mg' },
  vitaminA: { name: 'vitamin A', unit: 'mcg' },
  vitaminC: { name: 'vitamin C', unit: 'mg' },
  vitaminD: { name: 'vitamin D', unit: 'mcg' },
  iron: { name: 'iron', unit: 'mg' },
  potassium: { name: 'potassium', unit: 'mg' },
  totalSugars: { name: 'sugars', unit: 'g' },
  saturatedFat: { name: 'saturated fat', unit: 'g' },
  sodium: { name: 'sodium', unit: 'mg' },
};

/** Carb-rich and low-carb lines used in lessons. A test keeps lesson sorting consistent with them. */
export const LOTS_OF_CARBS = 15;
export const FEW_CARBS = 3;
/** 10% of the protein Daily Value per serving. */
export const LOTS_OF_PROTEIN = DAILY_VALUES.protein * CUTOFF;
