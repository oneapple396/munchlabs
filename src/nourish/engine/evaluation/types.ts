/**
 * Multi-turn evaluation scenarios (Brainpower update, 2026-11-15).
 *
 * A scenario is a short conversation. Every turn states what a good answer must satisfy, checked
 * against structured recipe data, the allergy checker and the USDA calculator — never against an
 * exact recipe id, so any good recipe can win.
 */
import type { AnswerKind } from '../../ai/types';
import type { Allergen, DietPattern, GoalId } from '../../preferences/types';
import type { Cuisine, Equipment, Flavor, MealType, RecipeKind, Texture } from '../data/recipes';

export type ScenarioCategory =
  | 'simple-craving'
  | 'complex-craving'
  | 'time-equipment'
  | 'pantry'
  | 'diet'
  | 'allergy'
  | 'modification'
  | 'multi-turn'
  | 'correction'
  | 'unavailable'
  | 'unsupported'
  | 'ambiguous'
  | 'nutrition-question'
  | 'servings'
  | 'planning'
  | 'informal'
  | 'adversarial';

export interface TurnExpect {
  /** The answer kind must be one of these. */
  kind?: AnswerKind[];
  /** A recipe card must be shown. */
  recipe?: boolean;
  /** No recipe may be recommended (honest handling of out-of-scope or unsafe requests). */
  noRecipe?: boolean;
  flavor?: Flavor[];
  notFlavor?: Flavor[];
  texture?: Texture[];
  meal?: MealType[];
  cuisine?: Cuisine[];
  dishKind?: RecipeKind[];
  notDishKind?: RecipeKind[];
  maxMinutes?: number;
  noCook?: boolean;
  noOven?: boolean;
  /** Every piece of equipment must be from this list. */
  equipmentOnly?: Equipment[];
  /** Ingredients the person has: at least `haveMin` (default 1) must be used. */
  have?: string[];
  haveMin?: number;
  /** Ingredient ids that must not be in the final (non-optional) ingredient list. */
  without?: string[];
  /** Allergies or diets stated in this turn. They also apply to every later turn of the scenario. */
  allergies?: Allergen[];
  diet?: DietPattern[];
  maxSatFat?: number;
  minFiber?: number;
  minProtein?: number;
  /** Per-serving saturated fat must be lower than turn N's (0-based). */
  lowerSatFatThan?: number;
  /** Per-serving saturated fat must be no higher than turn N's. */
  satFatAtMostTurn?: number;
  /** Fiber + protein per serving must be higher than turn N's. */
  moreFillingThan?: number;
  /** Total minutes must be lower than turn N's. */
  fasterThan?: number;
  /** Same dish (recipe id) as turn N — a modification of it, not a different recipe. */
  sameDishAs?: number;
  /** Every substitution applied in turn N must still be applied. */
  keepsChangesOf?: number;
  /** The recipe must differ from every recipe shown earlier in the scenario. */
  newDish?: boolean;
  /** A modification with at least one change and a before/after comparison. */
  modification?: boolean;
  /** The recipe card must be scaled to this many servings. */
  servings?: number;
  /** A plan proposal with this many days. */
  planDays?: number;
  /** The answer text (lead + paragraphs) must match. */
  text?: RegExp;
}

export interface Turn {
  say: string;
  expect: TurnExpect;
}

export interface Scenario {
  id: string;
  category: ScenarioCategory;
  prefs?: { allergies?: Allergen[]; diet?: DietPattern[]; goals?: GoalId[]; otherAllergies?: string[] };
  turns: Turn[];
}
