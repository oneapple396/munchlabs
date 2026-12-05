import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import { extractSlots } from '../nourish/engine/nlp/slots';
import type { ConversationState } from '../nourish/ai/types';
import type { KitchenReply } from './askKitchen';
import { avoidedAllergens } from './foodMatch.js';
import { kidRecipes } from './kidKitchen';

/**
 * The Kitchen helper's language model, asked through this site's own server (api/kitchen.js). The browser sends only
 * the question (and the previous one, for follow-ups) and gets back a short answer plus recipe ids. It never sees the
 * OpenAI key or the key service. Recipe ids are checked again here: only kid recipes, and never one with an allergen
 * or a food the child said to leave out in this conversation. Anything unusable falls back to the on-device engine.
 */
export const KITCHEN_API = '/api/kitchen';

/** Off in tests, so the on-device engine answers there; on in the browser. */
export const remoteKitchenEnabled = () => import.meta.env.MODE !== 'test';

export interface RemoteAnswer {
  answer: string;
  recipeIds: string[];
  followUps: string[];
}
export type RemoteResult = { ok: true; reply: RemoteAnswer; ms: number } | { ok: false; message?: string };

export async function askRemote(question: string, previous?: { question: string; recipeIds: string[] }, fetcher: typeof fetch = fetch): Promise<RemoteResult> {
  const t0 = performance.now();
  try {
    const res = await fetcher(KITCHEN_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(previous ? { question, previous } : { question }),
      signal: AbortSignal.timeout(25_000),
    });
    const body = (await res.json().catch(() => null)) as { answer?: unknown; recipeIds?: unknown; followUps?: unknown; error?: { message?: unknown } } | null;
    if (!res.ok || !body || typeof body.answer !== 'string') {
      const message = typeof body?.error?.message === 'string' ? body.error.message : undefined;
      return message ? { ok: false, message } : { ok: false };
    }
    const strings = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
    return { ok: true, reply: { answer: body.answer, recipeIds: strings(body.recipeIds), followUps: strings(body.followUps) }, ms: Math.round(performance.now() - t0) };
  } catch {
    // No server (the dev server, offline): the on-device engine answers.
    return { ok: false };
  }
}

/**
 * Allergens and left-out foods the child named in this question or earlier in the conversation. Plain words count as
 * well as "allergic to" ("no peanuts", "without eggs", "gluten-free"), read by the shared request rules.
 */
export function avoidList(question: string, state?: ConversationState): { allergens: Set<string>; ingredients: Set<string> } {
  const slots = extractSlots(question);
  return {
    allergens: new Set<string>([...slots.allergies, ...avoidedAllergens(question), ...(state?.hard?.allergies ?? [])]),
    ingredients: new Set<string>([...slots.exclude, ...(state?.kitchen?.missing ?? [])]),
  };
}

/**
 * Turns the model's answer into the Kitchen's reply. Returns null if a recipe it picked fails the checks here, so the
 * on-device engine answers instead (the model's words may describe that recipe).
 */
export function fromRemote(r: RemoteAnswer, ms: number, question: string, state?: ConversationState): KitchenReply | null {
  const avoid = avoidList(question, state);
  const kids = kidRecipes();
  const picked = r.recipeIds.map((id) => kids.find((k) => k.id === id));
  if (picked.some((k) => !k)) return null;
  for (const k of picked) {
    if (k!.allergens.some((a) => avoid.allergens.has(a))) return null;
    if (RECIPE_BY_ID[k!.id]!.ingredients.some((l) => !l.optional && avoid.ingredients.has(l.ingredientId))) return null;
  }
  const [first, ...rest] = picked as NonNullable<(typeof picked)[number]>[];
  return {
    text: r.answer,
    points: [],
    recipe: first && { id: first.id, title: first.title, summary: RECIPE_BY_ID[first.id]!.summary, minutes: first.minutes, ruleIds: [] },
    alternatives: rest.map((k) => ({ id: k.id, title: k.title, reason: '' })),
    followUps: r.followUps.slice(0, 3),
    notes: [],
    safety: false,
    ai: { source: 'llm', classifier: { intent: 'recommend', confidence: 0 }, final: 'recommend', fixes: [], understood: [], ms },
    state,
  };
}
