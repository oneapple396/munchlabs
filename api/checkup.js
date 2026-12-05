// @ts-check
/**
 * POST /api/checkup: Pip's Food Check-up.
 *
 * Request:  { answers: { plants, drink, snack, breakfast, meals } } (answer ids from src/checkup/questions.js)
 * Reply:    200 { headline, strengths, levelUps, recipes, cheer }   or   4xx/5xx { error: { message } }
 * Only those ids are sent on: no identifiers, nothing typed. Nothing is stored (api/_lib/aiRoute.js).
 */
import { aiRoute } from './_lib/aiRoute.js';
import { checkupRequest, readCheckupInput, readCheckupReply } from './_lib/checkupAI.js';

export const POST = aiRoute({
  tag: 'checkup',
  perMinute: 20,
  maxBytes: 1000,
  timeoutMs: 40_000,
  readInput: readCheckupInput,
  badInput: 'Please answer the check-up again.',
  openAIBody: checkupRequest,
  readReply: readCheckupReply,
});
