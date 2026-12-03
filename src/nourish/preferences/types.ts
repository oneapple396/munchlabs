/**
 * The Nourish preference model.
 *
 * Every answer is optional: an empty array or `null` means "not answered", never a default
 * the app invented. Later milestones (AI, meal plans, nutrition) read this through
 * `src/ai/context.ts` rather than reaching into the raw object.
 */

export const PREFERENCES_VERSION = 1;

export type OnboardingStatus = 'not-started' | 'completed' | 'skipped';

export type GoalId =
  | 'heart-conscious'
  | 'less-saturated-fat'
  | 'more-fiber'
  | 'enjoyable-meals'
  | 'more-plants'
  | 'quick-meals'
  | 'budget-friendly';

export type DietPattern =
  | 'vegetarian'
  | 'vegan'
  | 'pescatarian'
  | 'mediterranean'
  | 'dairy-free'
  | 'gluten-free'
  | 'halal'
  | 'kosher';

/** The nine major allergens commonly labelled in the US, plus free-text "other" allergies. */
export type Allergen = 'milk' | 'eggs' | 'fish' | 'shellfish' | 'tree-nuts' | 'peanuts' | 'wheat' | 'soy' | 'sesame';

export type CookTime = 'under-15' | '15-30' | '30-45' | '45-plus' | 'varies';
export type CookingConfidence = 'beginner' | 'comfortable' | 'confident';
export type PrepHabit = 'cook-daily' | 'batch-cook' | 'leftovers' | 'one-pan' | 'minimal-cleanup' | 'eat-out-often';
export type Household = 'just-me' | 'two' | 'three-four' | 'five-plus';

export interface Preferences {
  version: typeof PREFERENCES_VERSION;
  onboarding: {
    status: OnboardingStatus;
    /** ISO timestamp of the last completion or skip. */
    updatedAt: string | null;
  };
  /** Optional first name used in greetings. */
  name: string;
  goals: GoalId[];
  food: {
    patterns: DietPattern[];
    allergies: Allergen[];
    otherAllergies: string[];
    dislikes: string[];
    favorites: string[];
  };
  cooking: {
    weekdayTime: CookTime | null;
    confidence: CookingConfidence | null;
    habits: PrepHabit[];
    household: Household | null;
  };
  energy: {
    /** User-chosen daily calorie target, adults only. Nourish never prescribes one. */
    calorieTarget: number | null;
  };
  display: {
    /** Calorie numbers can feel stressful; when false, Nourish hides them in recipe and plan summaries. */
    showCalories: boolean;
  };
}

export function createEmptyPreferences(): Preferences {
  return {
    version: PREFERENCES_VERSION,
    onboarding: { status: 'not-started', updatedAt: null },
    name: '',
    goals: [],
    food: { patterns: [], allergies: [], otherAllergies: [], dislikes: [], favorites: [] },
    cooking: { weekdayTime: null, confidence: null, habits: [], household: null },
    energy: { calorieTarget: null },
    display: { showCalories: true },
  };
}
