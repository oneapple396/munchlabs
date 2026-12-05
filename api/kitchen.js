// @ts-check
/**
 * POST /api/kitchen: the Kitchen helper's language model, on the server.
 *
 * Request:  { question: string (≤200 chars), previous?: { question, recipeIds } }
 * Reply:    200 { answer, recipeIds, followUps }   (recipe ids only from the Kitchen's kid-safe list)
 *           4xx/5xx { error: { message } }        (message is safe to show; the page falls back to the local engine)
 *
 * The OpenAI key comes from getKey() and never leaves the server. Nothing is stored: questions are not logged,
 * no identifiers are sent to OpenAI, and OpenAI is asked not to store the completion.
 */
import { KeyServiceError, messageForUser, withOpenAIKey } from './_lib/getKey.js';
import { openAIRequest, readInput, readModelReply } from './_lib/kitchenAI.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const BUSY_MESSAGE = 'The AI helper is busy. Please try again in a minute.';
const UNAVAILABLE = 'The AI helper is not available right now. Please try again later.';

/** A small cap per server instance (no per-person tracking): at most this many questions a minute. */
const PER_MINUTE = 30;
let windowStart = 0;
let windowCount = 0;

/** @param {unknown} body @param {number} status */
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
/** @param {string} message @param {number} status */
const fail = (message, status) => json({ error: { message } }, status);

/** @param {string} origin */
function hostOf(origin) {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

/** @param {Request} request */
export async function POST(request) {
  // Only this site's own pages may ask (browsers send Origin on cross-site POSTs).
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && hostOf(origin) !== host) return fail('Not allowed.', 403);

  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    windowCount = 0;
  }
  if (++windowCount > PER_MINUTE) return fail(BUSY_MESSAGE, 429);

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 2000) return fail('That question is too long.', 413);
  /** @type {unknown} */
  let body;
  try {
    body = await request.json();
  } catch {
    return fail('Please type a question.', 400);
  }
  const input = readInput(body);
  if (!input) return fail('Please type a shorter question.', 400);

  try {
    const res = await withOpenAIKey((apiKey) =>
      fetch(OPENAI_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(openAIRequest(input)),
        signal: AbortSignal.timeout(20_000),
      }),
    );
    if (!res.ok) {
      const e = /** @type {any} */ (await res.json().catch(() => null))?.error;
      console.error(`[kitchen] OpenAI replied ${res.status}${e ? `: ${e.code ?? e.type ?? ''} ${typeof e.message === 'string' ? e.message.replace(/sk-[\w-]+/g, 'sk-…').slice(0, 200) : ''}` : ''}`);
      return fail(res.status === 429 ? BUSY_MESSAGE : UNAVAILABLE, 502);
    }
    const reply = readModelReply(await res.json(), input.question);
    if (!reply) {
      console.error('[kitchen] model reply was not usable; the page will use the local engine');
      return fail(UNAVAILABLE, 502);
    }
    return json(reply);
  } catch (err) {
    if (!(err instanceof KeyServiceError)) console.error('[kitchen] request failed:', err instanceof Error ? err.name : 'error');
    return fail(messageForUser(err), 503);
  }
}
