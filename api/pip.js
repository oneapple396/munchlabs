// @ts-check
/**
 * POST /api/pip: Ask Pip, during a lesson.
 *
 * Request:  { lessonId: string, question: string (≤200 chars) }
 * Reply:    200 { answer, followUps }   or   4xx/5xx { error: { message } }
 * Only the lesson id and the question are sent on: no identifiers. Nothing is stored (api/_lib/aiRoute.js).
 */
import { aiRoute } from './_lib/aiRoute.js';
import { pipRequest, readPipInput, readPipReply } from './_lib/pipAI.js';

export const POST = aiRoute({
  tag: 'pip',
  perMinute: 30,
  maxBytes: 2000,
  readInput: readPipInput,
  badInput: 'Please type a shorter question.',
  openAIBody: pipRequest,
  readReply: (completion) => readPipReply(completion),
});
