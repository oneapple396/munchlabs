// @ts-check
/**
 * POST /api/kitchen: the Recipe Helper's language model, on the server.
 *
 * Request:  { question: string (≤200 chars), previous?: { question, recipeIds } }
 * Reply:    200 { answer, recipeIds, followUps }   (recipe ids only from the Kitchen's kid-safe list)
 *           4xx/5xx { error: { message } }        (message is safe to show; the page falls back to the local engine)
 *
 * The shared route (api/_lib/aiRoute.js) checks the origin, caps requests, keeps the key on the server and stores
 * nothing.
 */
import { aiRoute } from './_lib/aiRoute.js';
import { openAIRequest, readInput, readModelReply } from './_lib/kitchenAI.js';

export const POST = aiRoute({
  tag: 'kitchen',
  perMinute: 30,
  maxBytes: 2000,
  readInput,
  badInput: 'Please type a shorter question.',
  openAIBody: openAIRequest,
  readReply: (completion, input) => readModelReply(completion, input.question),
});
