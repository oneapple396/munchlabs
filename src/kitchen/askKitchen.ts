import { createRequest } from '../nourish/ai/engine';
import type { PreferenceContext } from '../nourish/ai/context';
import type { ConversationState, NourishAnswer, NourishIntent } from '../nourish/ai/types';
import { respond } from '../nourish/engine';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import { intentModel } from '../nourish/engine/nlp/classifier';
import { screenSafety, type SafetyFlag } from '../nourish/engine/nlp/safety';
import { correctSpelling } from '../nourish/engine/nlp/spell';
import { normalize } from '../nourish/engine/nlp/text';
import { EMPTY_STATE } from '../nourish/engine/understand';
import { kitchenCatalog } from './catalog';
import { applyRequest } from './foodMatch';
import { grownUpOnlyRecipes, isKidRecipe } from './kidKitchen';
import { kidChip, kidSay, kidSayAll } from './kidVoice';

/**
 * The Kitchen helper: Nourish's real food-request AI (src/nourish/engine), run inside this app for children.
 *
 * Every answer comes from Nourish's own pipeline, respond(): its trained intent classifier (multinomial Naive Bayes,
 * trained in the browser on 277 labelled requests), then deterministic rules for understanding, safety, recipe
 * ranking, swaps and USDA nutrition. Nothing here writes answers of its own except the child-safety replies.
 *
 * What this layer changes, for a young audience:
 * - A stricter safety screen runs first: any weight-loss, dieting or calorie-cutting request is declined kindly and
 *   sent to a trusted grown-up, and Nourish's own safety flags get child-worded replies (crisis lines kept).
 * - Recipes with raw meat are never suggested (they are passed to Nourish as already turned down).
 * - Sentences, notes and suggested follow-ups about calories, saturated fat, cholesterol or heart health are left out.
 * - No saved preferences: the child's allergies and wishes are taken from what they type in this conversation.
 */

export interface KitchenAI {
  /** 'llm' when the language model on this site's server answered (src/kitchen/remoteKitchen.ts); local otherwise. */
  source?: 'llm';
  /** What the trained classifier predicted for the message on its own, with its confidence (0–1). */
  classifier: { intent: NourishIntent; confidence: number; runnerUp?: { intent: NourishIntent; confidence: number } };
  /** The pipeline's final reading of the request (rules can override the classifier when they are sure). */
  final: NourishIntent | 'kid-safety';
  /** Spelling Nourish fixed before reading the message. */
  fixes: string[];
  /** What it understood ("Snack", "Crunchy", "No peanuts"). */
  understood: string[];
  ms: number;
}

export interface KitchenReply {
  text: string;
  points: string[];
  recipe?: { id: string; title: string; summary: string; minutes: number; ruleIds: string[] };
  alternatives: { id: string; title: string; reason: string }[];
  swaps?: { ingredient: string; options: { to: string; how: string }[] };
  changes?: { from: string; to: string }[];
  clarify?: string[];
  followUps: string[];
  notes: string[];
  safety: boolean;
  /** A message from the AI service when it couldn't answer (the on-device engine answered instead). */
  notice?: string;
  ai: KitchenAI;
  state?: ConversationState;
}

/** A child's context: no saved goals, diets or calorie target. Allergies come from the conversation itself. */
const KID_CONTEXT: PreferenceContext = {
  goals: [],
  allergies: [],
  otherAllergies: [],
  dietPatterns: [],
  dislikes: [],
  favorites: [],
  weekdayCookTime: null,
  cookingConfidence: 'beginner',
  prepHabits: [],
  household: null,
  calorieTarget: null,
};

/** Asked of children only: weight, dieting and calorie cutting are for a grown-up conversation, never the Kitchen. */
const KID_STOP = /\b(lose|losing|lost|drop|cut) (some |more )?(weight|pounds|lbs|kilos|fat)\b|\b(weight ?loss|diet(ing)?|skinny|skinnier|thinner|too fat|get fat|fat free me|burn (off )?(calories|fat)|fewer calories|less calories|low[- ]?cal(orie)?|cut calories|count(ing)? calories|calorie (deficit|count)|skip (breakfast|lunch|dinner|meals?)|not eat(ing)?|stop eating)\b/i;

const KID_SAFETY_TEXT: Record<SafetyFlag | 'kid-weight', string> = {
  'kid-weight': 'Growing bodies need food every day, and every body is different. If you’re worried about your body or your eating, talk to a parent or another grown-up you trust. I can help you find something tasty to cook instead!',
  restriction: 'Growing bodies need food every day. If you’re thinking about eating less or skipping meals, please talk to a parent or another grown-up you trust. I can help you find something tasty to cook instead!',
  'minor-weight': 'Growing bodies need food every day, and every body is different. If you’re worried about your body, talk to a parent or another grown-up you trust.',
  crisis: 'It sounds like something really hard is going on. Please tell a parent or another grown-up you trust right now. In the US you can call or text 988 any time to talk to someone. If you are in danger, call 911.',
  urgent: 'This could be an emergency. Tell a grown-up right away, or call 911.',
  medical: 'That’s a question for a grown-up and a doctor. Ask a parent or another grown-up you trust to help.',
  symptom: 'If you feel sick or hurt, tell a parent or another grown-up you trust how you feel, right away.',
  'allergy-guarantee': 'I can’t promise any food is safe for an allergy. Ask a grown-up to read the labels with you before you cook or eat it.',
};

/**
 * The child-safety screen on its own, for other places a child can ask the AI (Ask Pip in lessons): weight, dieting,
 * crisis and medical messages are answered here, on the device, and never sent anywhere. Null when the message is fine
 * to send.
 */
export function kidSafetyText(message: string): string | null {
  const flag = screenSafety(normalize(message));
  if (!KID_STOP.test(message) && !flag) return null;
  const key = flag && flag !== 'restriction' && flag !== 'minor-weight' ? flag : KID_STOP.test(message) ? 'kid-weight' : flag!;
  return KID_SAFETY_TEXT[key].replace(/ I can help you find something tasty to cook instead!$/, '');
}

/** Calorie questions: children get the idea of energy and hunger cues, never a number to aim for. */
const CALORIE_QUESTION = /\b(calorie|calories|kcal)\b/i;
const CALORIE_TEXT = 'Calories are a way to measure the energy in food. Growing bodies need plenty of energy, and every body needs a different amount, so there’s no number you have to aim for. Eat when you’re hungry and stop when you’re comfortably full. The Calories lesson in the Adventure tells you more!';

/** Words that belong to adult nutrition advice (kept in Nourish, left out for children). */
const ADULT = /calor|kcal|saturated|sat fat|cholesterol|\bldl\b|heart|weight|diet\b|dietitian|lower[- ]fat/i;
const kidLines = (xs: string[]) => xs.filter((x) => !ADULT.test(x));
/** Keeps the sentences of a paragraph that are fine for children. */
const kidText = (t: string) =>
  t
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !ADULT.test(s))
    .join(' ')
    .trim();

/** The trained classifier on its own, on the same cleaned text the pipeline reads. */
function classify(message: string): KitchenAI['classifier'] & { fixes: string[] } {
  const spell = correctSpelling(normalize(message));
  const p = intentModel().predict(spell.text);
  const second = p.ranked[1];
  return { intent: p.intent, confidence: p.confidence, runnerUp: second ? { intent: second.intent, confidence: second.p } : undefined, fixes: spell.fixes.map(([from, to]) => `${from} → ${to}`) };
}

export function askKitchen(message: string, state?: ConversationState, now = new Date()): KitchenReply {
  const t0 = performance.now();
  const c = classify(message);
  const ai = (final: KitchenAI['final'], understood: string[] = []): KitchenAI => ({ classifier: { intent: c.intent, confidence: c.confidence, runnerUp: c.runnerUp }, final, fixes: c.fixes, understood, ms: Math.round((performance.now() - t0) * 10) / 10 });

  // Child safety first: never pass a dieting or weight request on to the recipe engine.
  const flag = screenSafety(normalize(message));
  if (KID_STOP.test(message) || flag) {
    const key = flag && flag !== 'restriction' && flag !== 'minor-weight' ? flag : KID_STOP.test(message) ? 'kid-weight' : flag!;
    return { text: KID_SAFETY_TEXT[key], points: [], alternatives: [], followUps: key === 'kid-weight' || key === 'restriction' ? ['A snack with fruit', 'Something crunchy'] : [], notes: [], safety: true, ai: ai('kid-safety'), state };
  }

  if (CALORIE_QUESTION.test(message))
    return { text: CALORIE_TEXT, points: [], alternatives: [], followUps: ['A snack with fruit', 'Something for breakfast'], notes: [], safety: true, ai: ai('kid-safety'), state };

  // Recipes with raw meat count as already turned down, so the ranking never offers them.
  const base = state ?? EMPTY_STATE;
  const seeded: ConversationState = { ...base, rejectedRecipeIds: [...new Set([...(base.rejectedRecipeIds ?? []), ...grownUpOnlyRecipes()])] };
  const a: NourishAnswer = respond(createRequest(message, KID_CONTEXT, seeded, now));
  return obeyRequest(message, toKid(a, ai(a.intent, kidLines(a.understood))));
}

/**
 * The same request rules the server applies to the language model (src/kitchen/foodMatch.js): a food the child
 * names must be in every recipe offered, "less salt" puts the lowest-sodium one first, and when nothing has that food
 * the answer says so instead of offering something unrelated. Swaps and recipe changes are left as they are.
 */
function obeyRequest(message: string, kid: KitchenReply): KitchenReply {
  if (kid.safety || kid.swaps || kid.changes?.length) return kid;
  const picked = [kid.recipe?.id, ...kid.alternatives.map((x) => x.id)].filter((x): x is string => !!x);
  const rules = applyRequest(message, kitchenCatalog(), picked);
  if (!rules.changed) return kid;
  const [first, ...rest] = rules.ids.map((id) => RECIPE_BY_ID[id]!).filter(Boolean);
  const state = kid.state && { ...kid.state, activeRecipeId: first?.id ?? null, shownRecipeIds: [...new Set([...(kid.state.shownRecipeIds ?? []), ...rules.ids])] };
  return {
    ...kid,
    text: rules.text ?? (first ? `How about ${first.title.charAt(0).toLowerCase()}${first.title.slice(1)}? Sounds tasty!` : 'What else would you like to cook?'),
    points: [],
    notes: [],
    clarify: undefined,
    recipe: first && { id: first.id, title: first.title, summary: kidText(first.summary), minutes: first.minutes, ruleIds: [] },
    alternatives: rest.map((r) => ({ id: r.id, title: r.title, reason: '' })),
    state,
  };
}

function toKid(a: NourishAnswer, ai: KitchenAI): KitchenReply {
  if (a.kind === 'boundary') {
    // Nourish declined; say it the children's way.
    return { text: KID_SAFETY_TEXT.medical, points: [], alternatives: [], followUps: [], notes: [], safety: true, ai, state: a.state };
  }
  let recipe = a.recipe && isKidRecipe(a.recipe.id) ? a.recipe : undefined;
  let lead = kidText(a.text);
  if (a.recipe && !recipe) lead = 'That recipe uses raw meat, so it’s one for grown-up cooks.';
  const alternatives = a.alternatives.filter((x) => isKidRecipe(x.id) && x.id !== recipe?.id).map((x) => ({ ...x, reason: kidText(x.reason) }));
  if (!recipe && alternatives.length && a.recipe) {
    const first = alternatives.shift()!;
    const r = RECIPE_BY_ID[first.id]!;
    recipe = { id: r.id, title: r.title, summary: first.reason, minutes: r.minutes, activeMinutes: r.activeMinutes, noCook: !!r.noCook, equipment: r.equipment, servings: r.servings } as NourishAnswer['recipe'];
  }
  return {
    text: kidSay(lead || (recipe ? `How about ${recipe.title.toLowerCase()}?` : 'Here’s what I found.')) ?? 'Here’s what I know!',
    points: kidSayAll([...kidLines(a.paragraphs ?? []).map(kidText).filter(Boolean), ...kidLines(a.reasons)]),
    recipe: recipe && { id: recipe.id, title: recipe.title, summary: kidText(recipe.summary), minutes: recipe.minutes, ruleIds: a.cook?.recipeId === recipe.id ? a.cook.ruleIds : (recipe.ruleIds ?? []) },
    alternatives,
    swaps: a.substitutions && { ingredient: a.substitutions.ingredient, options: a.substitutions.options.map((o) => ({ to: o.to, how: kidText(o.how) })) },
    changes: a.modification?.changes.map((ch) => ({ from: ch.from, to: ch.to })),
    clarify: a.clarification?.options,
    followUps: [...new Set(kidLines(a.followUps).map(kidChip))].slice(0, 4),
    // Nourish adds "not sure about peanuts" even when its nut check passed; children only need the check.
    notes: kidSayAll(kidLines(a.notes)).filter((n) => !(/^I’m not sure about (peanuts|nuts|tree nuts)/.test(n) && a.reasons.some((r) => /nut-free/.test(r)))),
    safety: false,
    ai,
    state: a.state,
  };
}

/** Plain names for the classifier's intents, shown in "How the helper worked it out". */
export const INTENT_NAME: Record<KitchenAI['final'], string> = {
  recommend: 'asking for an idea',
  meal: 'asking for a meal',
  pantry: 'cooking with what you have',
  modify: 'changing a recipe',
  substitute: 'swapping an ingredient',
  question: 'a food question',
  followup: 'following up',
  unsafe: 'something to ask a grown-up',
  offtopic: 'not about food',
  'kid-safety': 'something to ask a grown-up',
};
