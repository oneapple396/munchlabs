/** Nutrient keys tracked by Nourish. Units: kcal for energy, mg for sodium, g for everything else. */
export type NutrientKey = 'kcal' | 'fat' | 'satFat' | 'carbs' | 'fiber' | 'protein' | 'sugars' | 'sodium';

export const NUTRIENT_LABELS: Record<NutrientKey, { label: string; unit: string }> = {
  kcal: { label: 'Calories', unit: 'kcal' },
  fat: { label: 'Total fat', unit: 'g' },
  satFat: { label: 'Saturated fat', unit: 'g' },
  carbs: { label: 'Carbohydrates', unit: 'g' },
  fiber: { label: 'Fiber', unit: 'g' },
  protein: { label: 'Protein', unit: 'g' },
  sugars: { label: 'Total sugars', unit: 'g' },
  sodium: { label: 'Sodium', unit: 'mg' },
};

/** The six nutrients Nourish shows by default (milestone priority list). */
export const PRIMARY_NUTRIENTS: NutrientKey[] = ['kcal', 'satFat', 'fat', 'fiber', 'protein', 'carbs'];

export type Unit = 'g' | 'kg' | 'oz' | 'lb' | 'cup' | 'tbsp' | 'tsp' | 'piece' | 'slice' | 'clove' | 'can' | 'stick' | 'container';

export interface UnitWeight {
  grams: number;
  /** 'usda' = USDA household portion; 'derived' = computed from a USDA portion (e.g. cup ÷ 16). */
  source: 'usda' | 'derived';
  usda: string;
}

export interface UsdaFood {
  fdcId: number;
  description: string;
  /** Per 100 g. `null` means USDA does not report this nutrient for this food. */
  per100g: Record<NutrientKey, number | null>;
  units: Partial<Record<Unit, UnitWeight>>;
}

export interface IngredientLine {
  ingredientId: string;
  amount: number;
  unit: Unit;
  /** Display note such as "chopped" or "about 1½ tbsp". Never used in calculations. */
  note?: string;
  /** Optional garnish/extra: shown, but excluded from nutrition totals. */
  optional?: boolean;
}

export type NutritionStatus = 'complete' | 'partial' | 'unavailable';

export interface NutritionResult {
  status: NutritionStatus;
  servings: number;
  /** Totals for the whole recipe and per serving, over the ingredients that could be calculated. */
  total: Partial<Record<NutrientKey, number>>;
  perServing: Partial<Record<NutrientKey, number>>;
  /** Ingredients that could not be counted, with the reason. */
  missing: { ingredientId: string; reason: string }[];
  /** Nutrients that USDA doesn't report for at least one counted ingredient (totals may be understated). */
  incompleteNutrients: NutrientKey[];
  /** Spoon measures derived from USDA cup weights (still USDA-based, but not directly listed). */
  derivedWeights: string[];
  source: string;
}
