// @ts-check
/**
 * One server route that asks OpenAI, shared by the Recipe Helper (/api/kitchen), Ask Pip (/api/pip) and Snap your
 * fridge (/api/fridge). Each route says how to read its request, what to send OpenAI and how to check the reply; this
 * file does the rest the same way for all of them:
 *
 * - Only this site's own pages may ask (Origin must match the host).
 * - A small cap per server instance (no per-person tracking), and a size limit on the request.
 * - The OpenAI key comes from getKey() and never leaves the server; a rejected key is fetched again once.
 * - Nothing is stored: requests are not logged, and OpenAI is asked not to store them (store: false in each body).
 * - Errors come back as { error: { message } } with a message that is safe to show; the page then falls back.
 */
import { KeyServiceError, messageForUser, withOpenAIKey } from './getKey.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const BUSY_MESSAGE = 'The AI helper is busy. Please try again in a minute.';
const UNAVAILABLE = 'The AI helper is not available right now. Please try again later.';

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

/**
 * @template I
 * @param {{
 *   tag: string,
 *   perMinute: number,
 *   maxBytes: number,
 *   timeoutMs?: number,
 *   readInput: (body: unknown) => I | null,
 *   badInput: string,
 *   openAIBody: (input: I) => unknown,
 *   readReply: (completion: unknown, input: I) => object | null,
 * }} route
 * @returns {(request: Request) => Promise<Response>}
 */
export function aiRoute(route) {
  let windowStart = 0;
  let windowCount = 0;
  return async function POST(request) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (origin && host && hostOf(origin) !== host) return fail('Not allowed.', 403);

    const now = Date.now();
    if (now - windowStart > 60_000) {
      windowStart = now;
      windowCount = 0;
    }
    if (++windowCount > route.perMinute) return fail(BUSY_MESSAGE, 429);

    const length = Number(request.headers.get('content-length') ?? 0);
    if (length > route.maxBytes) return fail('That is too big to send.', 413);
    /** @type {unknown} */
    let body;
    try {
      const text = await request.text();
      if (text.length > route.maxBytes) return fail('That is too big to send.', 413);
      body = JSON.parse(text);
    } catch {
      return fail(route.badInput, 400);
    }
    const input = route.readInput(body);
    if (!input) return fail(route.badInput, 400);

    try {
      const res = await withOpenAIKey((apiKey) =>
        fetch(OPENAI_URL, {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(route.openAIBody(input)),
          signal: AbortSignal.timeout(route.timeoutMs ?? 20_000),
        }),
      );
      if (!res.ok) {
        const e = /** @type {any} */ (await res.json().catch(() => null))?.error;
        console.error(`[${route.tag}] OpenAI replied ${res.status}${e ? `: ${e.code ?? e.type ?? ''} ${typeof e.message === 'string' ? e.message.replace(/sk-[\w-]+/g, 'sk-…').slice(0, 200) : ''}` : ''}`);
        return fail(res.status === 429 ? BUSY_MESSAGE : UNAVAILABLE, 502);
      }
      const reply = route.readReply(await res.json(), input);
      if (!reply) {
        console.error(`[${route.tag}] model reply was not usable; the page will fall back`);
        return fail(UNAVAILABLE, 502);
      }
      return json(reply);
    } catch (err) {
      if (!(err instanceof KeyServiceError)) console.error(`[${route.tag}] request failed:`, err instanceof Error ? err.name : 'error');
      return fail(messageForUser(err), 503);
    }
  };
}
