/**
 * My Meals data model (Milestone 3). Stored locally like preferences.
 *
 * Recipes are referenced by id plus the substitution rule ids that were applied (for modified
 * versions), so the full recipe and its nutrition can always be re-derived deterministically.
 * A small snapshot (title, minutes) lets lightweight screens like Home show meals without
 * loading the recipe engine.
 */
import type { GoalId } from '../preferences/types';

export const MEALS_VERSION = 1;

export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
export const SLOT_LABEL: Record<Slot, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

export interface RecipeRef {
  recipeId: string;
  /** Substitution rules applied (empty for the original recipe). */
  ruleIds: string[];
  title: string;
  minutes: number;
}

export interface PlannedMeal extends RecipeRef {
  id: string;
  /** Portions to make for this meal (usually the number of people eating). */
  servings: number;
  /** When set, this meal is leftovers of another planned meal (no extra shopping). */
  leftoverOf?: string;
}

/** A meal the person says they made (or ate from the plan). The only thing goal progress is counted from. */
export interface MadeMeal extends RecipeRef {
  id: string;
  /** Local date it was made (YYYY-MM-DD). */
  date: string;
  /** The planned meal it was ticked from, so un-ticking removes the right entry. */
  plannedId?: string;
}

export interface SavedRecipe extends RecipeRef {
  id: string;
  savedAt: string;
}

/** Plan keyed by local date (YYYY-MM-DD), one meal per slot. */
export type Plan = Record<string, Partial<Record<Slot, PlannedMeal>>>;

export interface MealsData {
  version: typeof MEALS_VERSION;
  saved: SavedRecipe[];
  plan: Plan;
  shopping: { checked: string[] };
  /** Meals made, newest first (kept for 120 days). */
  made: MadeMeal[];
  /** Meals a week the person is aiming for, per goal (default 3). */
  targets: Partial<Record<GoalId, number>>;
}

export function createEmptyMeals(): MealsData {
  return { version: MEALS_VERSION, saved: [], plan: {}, shopping: { checked: [] }, made: [], targets: {} };
}

// ---------- Local dates ----------

export function toLocalISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fromLocalISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

export function addDays(iso: string, n: number): string {
  const d = fromLocalISO(iso);
  d.setDate(d.getDate() + n);
  return toLocalISO(d);
}

/** Monday of the week a date falls in. */
export function weekStart(iso: string): string {
  const d = fromLocalISO(iso);
  return addDays(iso, -((d.getDay() + 6) % 7));
}

export function dayRange(startIso: string, days: number): string[] {
  return Array.from({ length: days }, (_, i) => addDays(startIso, i));
}

export function dayLabel(iso: string, todayIso: string): string {
  if (iso === todayIso) return 'Today';
  if (iso === addDays(todayIso, 1)) return 'Tomorrow';
  if (iso === addDays(todayIso, -1)) return 'Yesterday';
  return fromLocalISO(iso).toLocaleDateString(undefined, { weekday: 'long' });
}

export function shortDate(iso: string): string {
  return fromLocalISO(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function newMealId(): string {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
