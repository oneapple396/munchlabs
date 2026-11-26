import type { SourceId } from './sources';

export const GROUPS = ['fruit', 'vegetable', 'grain', 'protein', 'dairy'] as const;
export type FoodGroup = (typeof GROUPS)[number];

export const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'white'] as const;
/** `blue` means blue and purple; `white` means white, tan and brown. */
export type FoodColor = (typeof COLORS)[number];

export type GameId = 'build-a-plate' | 'snack-blaster' | 'grocery-quest';

/** Amounts per serving. Energy is deliberately not stored: the app never shows calories. */
export interface Nutrients {
  water: number; // g
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  calcium: number; // mg
  vitaminA: number; // mcg RAE
  vitaminC: number; // mg
  vitaminD: number; // mcg
  iron: number; // mg
  potassium: number; // mg
  totalSugars: number; // g
  saturatedFat: number; // g
  sodium: number; // mg
}

export interface UsdaRecord {
  fdcId: number;
  description: string;
  dataType: string;
  servingGrams: number;
  servingLabel: string;
  /** null = USDA does not report the nutrient for this food. */
  perServing: { [K in keyof Nutrients]: number | null };
  /** The same nutrients per 100 grams, for fair comparisons between foods with different serving sizes. */
  per100g: { [K in keyof Nutrients]: number | null };
}

export interface Food {
  /** Stable forever: saved progress may refer to it. */
  id: string;
  name: string;
  /** "Strawberries are", "Rice is". */
  plural: boolean;
  groups: FoodGroup[];
  /** `either`: counts in one of its groups at a time (beans). `all`: a mixed food that brings several groups. */
  groupMode: 'all' | 'either';
  kind: 'single' | 'mixed' | 'treat' | 'drink';
  color: FoodColor;
  /** One or two short sentences for a young child. */
  blurb: string;
  sources: SourceId[];
  games: GameId[];
}
