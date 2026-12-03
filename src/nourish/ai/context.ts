import type { Allergen, CookTime, CookingConfidence, DietPattern, GoalId, Household, Preferences, PrepHabit } from '../preferences/types';

/**
 * The slice of preferences the AI engine is allowed to see.
 * Keeping this separate means the stored model can evolve without breaking the engine,
 * and makes it explicit that nothing else (such as the user's name) is sent.
 */
export interface PreferenceContext {
  goals: GoalId[];
  /** Hard constraints: suggestions must never include these. */
  allergies: Allergen[];
  otherAllergies: string[];
  dietPatterns: DietPattern[];
  dislikes: string[];
  favorites: string[];
  weekdayCookTime: CookTime | null;
  cookingConfidence: CookingConfidence | null;
  prepHabits: PrepHabit[];
  household: Household | null;
  /** What the person said they have and don't have in this conversation. Missing items are never used. */
  kitchen?: { have: string[]; missing: string[] };
  /** Only present when an adult user chose to set one. */
  calorieTarget: number | null;
}

export function toPreferenceContext(p: Preferences): PreferenceContext {
  return {
    goals: [...p.goals],
    allergies: [...p.food.allergies],
    otherAllergies: [...p.food.otherAllergies],
    dietPatterns: [...p.food.patterns],
    dislikes: [...p.food.dislikes],
    favorites: [...p.food.favorites],
    weekdayCookTime: p.cooking.weekdayTime,
    cookingConfidence: p.cooking.confidence,
    prepHabits: [...p.cooking.habits],
    household: p.cooking.household,
    calorieTarget: p.energy.calorieTarget,
  };
}
