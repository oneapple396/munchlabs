// @ts-check
/**
 * POST /api/quest: Pip's Food Quest, the story maker.
 *
 * Request:  { theme, era, characters: string[1..2], foods: string[2], story: string } (ids from src/quest/options.js;
 *           story is the child's own story, typed or spoken, at most STORY_MAX characters, and may be empty)
 * Reply:    200 { title, parts, facts, cheer }   or   4xx/5xx { error: { message } }
 * No identifiers are sent; the page asks children not to type names or where they live. Nothing is stored
 * (api/_lib/aiRoute.js).
 */
import { aiRoute } from './_lib/aiRoute.js';
import { questRequest, readQuestInput, readQuestReply } from './_lib/questAI.js';

export const POST = aiRoute({
  tag: 'quest',
  perMinute: 20,
  maxBytes: 8000,
  timeoutMs: 50_000,
  readInput: readQuestInput,
  badInput: 'Please pick your story again.',
  openAIBody: questRequest,
  readReply: readQuestReply,
});
