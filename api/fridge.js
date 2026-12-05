// @ts-check
/**
 * POST /api/fridge: Snap your fridge.
 *
 * Request:  { image: "data:image/jpeg;base64,…" } (shrunk in the browser, about 100 KB)
 * Reply:    200 { foods: string[] } (only foods the Kitchen's recipes use)   or   4xx/5xx { error: { message } }
 * The photo is used once and never stored (api/_lib/aiRoute.js).
 */
import { aiRoute } from './_lib/aiRoute.js';
import { fridgeRequest, MAX_IMAGE, readFridgeInput, readFridgeReply } from './_lib/fridgeAI.js';

export const POST = aiRoute({
  tag: 'fridge',
  perMinute: 10,
  maxBytes: MAX_IMAGE + 200,
  timeoutMs: 30_000,
  readInput: readFridgeInput,
  badInput: 'That photo couldn’t be read. Please try another one.',
  openAIBody: fridgeRequest,
  readReply: (completion) => readFridgeReply(completion),
});
