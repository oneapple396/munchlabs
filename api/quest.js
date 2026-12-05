// @ts-check
/**
 * POST /api/quest: Pip's Food Quest.
 *
 * Request:  { theme, power, loves: string[1..3], unsure: string | null, learned: string[] } (ids only, see src/quest/options.js)
 * Reply:    200 { title, intro, rounds, finale }   or   4xx/5xx { error: { message } }
 * Only those ids are sent on: no identifiers, nothing typed. Nothing is stored (api/_lib/aiRoute.js).
 */
import { aiRoute } from './_lib/aiRoute.js';
import { questRequest, readQuestInput, readQuestReply } from './_lib/questAI.js';

export const POST = aiRoute({
  tag: 'quest',
  perMinute: 20,
  maxBytes: 4000,
  timeoutMs: 50_000,
  readInput: readQuestInput,
  badInput: 'Please pick your quest again.',
  openAIBody: questRequest,
  readReply: readQuestReply,
});
