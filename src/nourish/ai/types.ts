/**
 * Nourish AI — integration contract between the UI and the engine.
 *
 * Milestone 2 engine (src/engine): a specialized, fully local pipeline —
 *   message → intent classifier (trained Naive Bayes) + rule-based slot extraction
 *           → safety checks → recipe retrieval & ranking / recipe modification / substitution /
 *             knowledge retrieval → deterministic USDA nutrition calculation
 *           → template-based explanation.
 * There is no large language model: explanations are assembled from verified facts with templates,
 * which is why every number in a response can be traced to USDA data. See docs/AI-ENGINE.md.
 */

import type { PreferenceContext } from './context';
import type { NutrientKey, NutritionStatus } from '../engine/nutrition/types';
import type { Source } from '../engine/data/knowledge';

export type NourishIntent =
  | 'recommend' // cravings and snack/food ideas
  | 'meal' // "what should I eat for breakfast?"
  | 'pantry' // "I have bananas and oats — what can I make?"
  | 'modify' // "make my cookies more heart-conscious"
  | 'substitute' // "what can I use instead of butter?"
  | 'question' // nutrition and food questions
  | 'followup' // "make it crunchier", "another option"
  | 'unsafe' // extreme restriction, medical or crisis messages
  | 'offtopic';

/** Small, explicit conversation memory carried between turns (no long-term storage). */
export interface ConversationState {
  turn: number;
  lastIntent: NourishIntent | null;
  /** Constraints from the previous recommendation, so follow-ups can refine them. */
  constraints: RequestConstraints | null;
  /** Recipe currently being discussed (shown, modified, or referenced). */
  activeRecipeId: string | null;
  /** If the last answer was a modification, the applied rule ids (so "less saturated fat" can stack). */
  appliedRuleIds: string[];
  shownRecipeIds: string[];
  /** A name the person introduced in this chat ("Hi, I'm Sam"). Session only; never saved. */
  userName?: string;
  /**
   * Hard constraints stated during this conversation ("I'm allergic to peanuts", "I'm vegan"). They apply
   * to every later answer, on top of saved preferences, and are never relaxed. Session only; never saved.
   */
  hard?: { allergies: string[]; diet: string[] };
  /** Recipes the person turned down ("nah, not that"), never suggested again in this conversation. */
  rejectedRecipeIds?: string[];
  /** Servings asked for in the current request ("dinner for 6"). */
  servings?: number | null;
  /** Ingredients the person said they have / don't have, kept for the whole conversation. Session only. */
  kitchen?: { have: string[]; missing: string[] };
  /** Title of the recipe on screen (modified versions have their own names). */
  activeTitle?: string;
}

export interface RequestConstraints {
  /** Cuisines and dish types asked for ("Mexican", "burger"); optional for older states. */
  cuisines?: string[];
  dishes?: string[];
  /** Ingredients named without a have/avoid cue ("chicken for dinner"). */
  mentioned?: string[];
  flavors: string[];
  textures: string[];
  mealType: string | null;
  maxMinutes: number | null;
  noCook: boolean;
  noOven: boolean;
  have: string[];
  exclude: string[];
  goals: string[];
  diet: string[];
  /** Per-serving limits set by "less saturated fat / more fiber than that", kept for later follow-ups. */
  limits?: { satFatBelow?: number; fiberAbove?: number };
  /** Dish types ruled out ("not a salad"). */
  avoidDishes?: string[];
  /** Flavors taken back ("forget the chocolate"). */
  avoidFlavors?: string[];
  /** Equipment limit ("only a microwave"), or null. */
  equipmentOnly?: string[] | null;
}

export interface NourishRequest {
  id: string;
  message: string;
  createdAt: string;
  /** Hour of day on the user's device (0–23), used for "what should I eat?" without a meal named. */
  localHour: number;
  /** Local calendar date on the user's device (YYYY-MM-DD), used for meal plans. */
  localDate: string;
  context: PreferenceContext;
  state?: ConversationState;
  /** Asked inside a cooking workspace: its steps, and which one is on screen. */
  cooking?: { steps: string[]; current: number; servings: number };
}

/** A recipe version that can be opened as a cooking workspace. */
export interface CookLinkView {
  recipeId: string;
  ruleIds: string[];
  title: string;
  minutes: number;
  servings?: number;
  /** True when the person asked to make it, so the workspace opens right away. */
  open: boolean;
}

export interface NutrientRow {
  key: NutrientKey;
  label: string;
  unit: string;
  value: number;
}

export interface NutritionView {
  status: NutritionStatus;
  basis: string; // e.g. "per serving (2 cookies)"
  rows: NutrientRow[];
  /** Plain-language caveats: missing ingredients, derived spoon weights, unreported nutrients. */
  caveats: string[];
  source: string;
}

/** How a recipe fits the person's allergies and diet. Never a guarantee — labels still matter. */
export interface RecipeFit {
  status: 'compatible' | 'check-labels' | 'conflict';
  label: string;
  details: string[];
}

export interface RecipeCard {
  id: string;
  /** Shown when the person has allergies or diet restrictions. */
  fit?: RecipeFit;
  /** Substitution rules applied to this card (modified recipes), so it can be saved or planned. */
  ruleIds?: string[];
  title: string;
  summary: string;
  minutes: number;
  activeMinutes: number;
  noCook: boolean;
  equipment: string[];
  servings: number;
  servingNote?: string;
  ingredients: { text: string; optional: boolean; changed?: boolean }[];
  steps: string[];
  tips: string[];
  nutrition: NutritionView;
}

export interface ChangeView {
  from: string;
  to: string;
  how: string;
  tradeoff: string;
  confidence: 'reliable' | 'good' | 'experimental';
  /** Calculated nutrition effect, e.g. "Per 1 tbsp butter replaced: saturated fat 7.2 g → 1 g". */
  effect?: string;
  /** Why it isn't recommended for the recipe being discussed (shown, not hidden). */
  caution?: string;
  /** The job the replaced ingredient does in the dish, which the swap keeps ("fat — tenderness and moisture"). */
  role?: string;
}

export interface ComparisonRow {
  key: NutrientKey;
  label: string;
  unit: string;
  before: number;
  after: number;
}

export interface FoodFact {
  ingredientId: string;
  name: string;
  serving: string;
  rows: NutrientRow[];
}

export type AnswerKind = 'recommendation' | 'modification' | 'substitution' | 'info' | 'clarify' | 'boundary' | 'plan';

export interface PlanProposal {
  startDate: string;
  days: { date: string; meals: { slot: 'breakfast' | 'lunch' | 'dinner' | 'snack'; recipeId: string; title: string; minutes: number; reason: string; servings: number; tempId: string; leftoverOf?: string }[] }[];
}

export interface NourishAnswer {
  status: 'answer';
  requestId: string;
  intent: NourishIntent;
  kind: AnswerKind;
  /** Short chips describing what Nourish understood, e.g. ["Snack", "Chocolate", "Crunchy"]. */
  understood: string[];
  /** One- or two-sentence lead. */
  text: string;
  /** Why the recommendation fits, each backed by data. */
  reasons: string[];
  recipe?: RecipeCard;
  alternatives: { id: string; title: string; reason: string }[];
  modification?: { baseTitle: string; changes: ChangeView[]; comparison: ComparisonRow[]; skipped: string[] };
  substitutions?: { ingredient: string; options: ChangeView[] };
  facts?: FoodFact[];
  plan?: PlanProposal;
  /** Opens Nourish Kitchen for this recipe version. */
  cook?: CookLinkView;
  /** A place in the app the answer points to ("Your goals" in Saved). */
  link?: { to: string; label: string };
  paragraphs?: string[];
  clarification?: { question: string; options: string[] };
  /** Suggested next messages shown as buttons. */
  followUps: string[];
  /** Safety and honesty notes (allergen label reminders, uncertainty). */
  notes: string[];
  sources: Source[];
  timingMs: number;
  state: ConversationState;
}

export type NourishResponse =
  | NourishAnswer
  | { status: 'unavailable'; requestId: string; reason: string; availableIn: string }
  | { status: 'error'; requestId: string; message: string };

export interface NourishEngine {
  readonly id: string;
  readonly available: boolean;
  /** Human-readable description of how the engine works, shown in the UI. */
  readonly description: string;
  ask(request: NourishRequest, options?: { signal?: AbortSignal }): Promise<NourishResponse>;
}
