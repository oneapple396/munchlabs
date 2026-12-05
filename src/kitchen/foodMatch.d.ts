export interface MatchRecipe {
  id: string;
  title: string;
  cuisine?: string;
  allergens?: string[];
  ingredients: string[];
  perServing: Record<string, number> | null | object;
}
export interface FoodGroup {
  key: string;
  label: string;
  ask: RegExp;
  has: RegExp;
  parent?: string;
}
export interface NutrientWish {
  key: 'sodium' | 'sugars' | 'protein' | 'fiber';
  lower: boolean;
  label: string;
}
export const FOOD_GROUPS: FoodGroup[];
export function requestedFoods(question: string): FoodGroup[];
export function requestedCuisine(question: string): string | null;
export function avoidedAllergens(question: string): string[];
export function nutrientWish(question: string): NutrientWish | null;
export function applyRequest(question: string, recipes: MatchRecipe[], picked: string[]): { ids: string[]; changed: boolean; text: string | null; foods: string[]; cuisine: string | null; wish: NutrientWish | null };
export function requestHint(question: string, recipes: MatchRecipe[]): string | null;
