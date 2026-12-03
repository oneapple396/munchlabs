import type { Allergen, CookTime, CookingConfidence, DietPattern, GoalId, Household, PrepHabit } from './types';

/** Display labels and descriptions for every preference option. Single source of truth for UI and validation. */

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export const GOALS: Option<GoalId>[] = [
  { value: 'enjoyable-meals', label: 'Find meals I really enjoy', hint: 'Flavour first, health built in' },
  { value: 'heart-conscious', label: 'Heart-conscious eating', hint: 'Patterns linked to healthy cholesterol' },
  { value: 'less-saturated-fat', label: 'Reduce saturated fat', hint: 'Smarter swaps, same satisfaction' },
  { value: 'more-fiber', label: 'Eat more fiber', hint: 'Oats, beans, whole grains and more' },
  { value: 'more-plants', label: 'Eat more plants', hint: 'Without giving anything up' },
  { value: 'quick-meals', label: 'Quicker weeknight meals', hint: 'Less time in the kitchen' },
  { value: 'budget-friendly', label: 'Eat well on a budget', hint: 'Affordable, everyday ingredients' },
];

export const DIET_PATTERNS: Option<DietPattern>[] = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'mediterranean', label: 'Mediterranean-style' },
  { value: 'dairy-free', label: 'Dairy-free' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
];

export const ALLERGENS: Option<Allergen>[] = [
  { value: 'milk', label: 'Milk' },
  { value: 'eggs', label: 'Eggs' },
  { value: 'fish', label: 'Fish' },
  { value: 'shellfish', label: 'Shellfish' },
  { value: 'tree-nuts', label: 'Tree nuts' },
  { value: 'peanuts', label: 'Peanuts' },
  { value: 'wheat', label: 'Wheat' },
  { value: 'soy', label: 'Soy' },
  { value: 'sesame', label: 'Sesame' },
];

export const COOK_TIMES: Option<CookTime>[] = [
  { value: 'under-15', label: 'Under 15 min' },
  { value: '15-30', label: '15–30 min' },
  { value: '30-45', label: '30–45 min' },
  { value: '45-plus', label: '45 min or more' },
  { value: 'varies', label: 'It varies' },
];

export const CONFIDENCE: Option<CookingConfidence>[] = [
  { value: 'beginner', label: 'Just starting', hint: 'Simple steps, few tools' },
  { value: 'comfortable', label: 'Comfortable', hint: 'Happy to follow most recipes' },
  { value: 'confident', label: 'Confident', hint: 'Bring on new techniques' },
];

export const PREP_HABITS: Option<PrepHabit>[] = [
  { value: 'cook-daily', label: 'I cook most days' },
  { value: 'batch-cook', label: 'I like to batch-cook' },
  { value: 'leftovers', label: 'Leftovers are welcome' },
  { value: 'one-pan', label: 'One-pan or one-pot' },
  { value: 'minimal-cleanup', label: 'Minimal clean-up' },
  { value: 'eat-out-often', label: 'I often eat out' },
];

export const HOUSEHOLD: Option<Household>[] = [
  { value: 'just-me', label: 'Just me' },
  { value: 'two', label: 'Two people' },
  { value: 'three-four', label: '3–4 people' },
  { value: 'five-plus', label: '5 or more' },
];

/** Accepted range for a user-entered adult daily calorie target. Outside this range we ask the user to re-check. */
export const CALORIE_TARGET_RANGE = { min: 1000, max: 5000 } as const;

export function labelFor<T extends string>(options: Option<T>[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
