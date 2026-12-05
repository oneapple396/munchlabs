// @ts-check
/**
 * Server-only: gets the OpenAI key from the MindDo key service.
 *
 * Only server code (files under api/) may import this. The browser never sees the key,
 * KEYGEN_URL or KEYGEN_TOKEN: endpoints send back the AI's answer and nothing else.
 * Vercel does not serve files in folders that start with "_" as routes, so this file is never a URL.
 *
 * - getKey() POSTs to KEYGEN_URL + '/api/lookup-key' with "Authorization: Bearer KEYGEN_TOKEN".
 *   The reply is { apiKey, expiresAt }. The key is kept in memory until expiresAt, then fetched again.
 * - If the service replies with { error: { message, fix } }, error.message is what the person sees
 *   (KeyServiceError.message) and error.fix goes to the server log only. One attempt, no retry loop.
 * - withOpenAIKey(call) runs one OpenAI call; if OpenAI rejects the key (401 / invalid_api_key) it
 *   fetches a new key and retries that call exactly once.
 *
 * Uses only built-in fetch (Node 18+), no extra packages.
 */

/** An error whose message is safe to show the person. Never carries the key, the token or the fix. */
export class KeyServiceError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(message);
    this.name = 'KeyServiceError';
  }
}

const GENERIC_MESSAGE = 'The AI helper is not available right now. Please try again later.';

/** @type {{ apiKey: string, expiresAtMs: number } | null} */
let cached = null;
/** @type {Promise<string> | null} */
let inFlight = null;

/** Reads KEYGEN_URL and KEYGEN_TOKEN, loading .env first when they are not already set (local runs). */
function readConfig() {
  if (!process.env.KEYGEN_URL || !process.env.KEYGEN_TOKEN) {
    try {
      process.loadEnvFile?.('.env');
    } catch {
      // No .env file: on Vercel the values come from the project's environment variables.
    }
  }
  const url = (process.env.KEYGEN_URL ?? '').trim();
  const token = (process.env.KEYGEN_TOKEN ?? '').trim();
  const unset = (/** @type {string} */ v) => !v || v === 'paste-here';
  if (unset(url) || unset(token)) {
    logFix('Set KEYGEN_URL and KEYGEN_TOKEN in .env (locally) or in the Vercel project settings.');
    throw new KeyServiceError(GENERIC_MESSAGE);
  }
  return { url: url.replace(/\/+$/, ''), token };
}

/** @param {unknown} fix */
function logFix(fix) {
  console.error('[getKey] fix:', typeof fix === 'string' ? fix : JSON.stringify(fix));
}

/** Accepts an ISO date, epoch milliseconds or epoch seconds. Returns NaN when it cannot be read. */
function toMs(/** @type {unknown} */ expiresAt) {
  if (typeof expiresAt === 'number') return expiresAt < 1e12 ? expiresAt * 1000 : expiresAt;
  if (typeof expiresAt === 'string') {
    const n = Number(expiresAt);
    if (expiresAt.trim() !== '' && Number.isFinite(n)) return toMs(n);
    return Date.parse(expiresAt);
  }
  return NaN;
}

async function lookupKey() {
  const { url, token } = readConfig();
  /** @type {Response} */
  let res;
  try {
    res = await fetch(`${url}/api/lookup-key`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
  } catch (err) {
    logFix(`Could not reach the key service: ${err instanceof Error ? err.message : String(err)}`);
    throw new KeyServiceError(GENERIC_MESSAGE);
  }

  /** @type {any} */
  let body = null;
  try {
    body = await res.json();
  } catch {
    // Not JSON: handled below.
  }

  if (body && typeof body === 'object' && body.error) {
    const message = typeof body.error.message === 'string' && body.error.message ? body.error.message : GENERIC_MESSAGE;
    if (body.error.fix !== undefined) logFix(body.error.fix);
    throw new KeyServiceError(message);
  }
  if (!res.ok || !body || typeof body.apiKey !== 'string' || !body.apiKey) {
    logFix(`The key service replied with status ${res.status} and no apiKey.`);
    throw new KeyServiceError(GENERIC_MESSAGE);
  }

  const expiresAtMs = toMs(body.expiresAt);
  // Without a readable expiry the key is used for this request only and not kept.
  cached = Number.isFinite(expiresAtMs) ? { apiKey: body.apiKey, expiresAtMs } : null;
  return body.apiKey;
}

/**
 * Returns an OpenAI key, reusing the cached one until it expires.
 * @param {{ fresh?: boolean }} [options] fresh: ignore the cache and fetch a new key.
 * @returns {Promise<string>}
 */
export async function getKey(options = {}) {
  if (!options.fresh && cached && Date.now() < cached.expiresAtMs) return cached.apiKey;
  if (options.fresh) cached = null;
  // Requests that arrive together share one lookup.
  if (!inFlight) inFlight = lookupKey().finally(() => { inFlight = null; });
  return inFlight;
}

/** Forgets the cached key (used when OpenAI rejects it). */
export function clearKey() {
  cached = null;
}

/** True when an OpenAI response or thrown error means the key was rejected. */
export async function isKeyRejected(/** @type {unknown} */ result) {
  if (typeof Response !== 'undefined' && result instanceof Response) {
    if (result.status === 401) return true;
    if (result.status >= 400) {
      try {
        const body = await result.clone().json();
        return body?.error?.code === 'invalid_api_key';
      } catch {
        return false;
      }
    }
    return false;
  }
  const e = /** @type {any} */ (result);
  return !!e && typeof e === 'object' && (e.status === 401 || e.code === 'invalid_api_key' || e.error?.code === 'invalid_api_key');
}

/**
 * Runs one OpenAI call with the current key. If OpenAI rejects the key, gets a new one and retries once.
 * `call` may return a fetch Response or throw an SDK-style error with `status`/`code`.
 * @template T
 * @param {(apiKey: string) => Promise<T>} call
 * @returns {Promise<T>}
 */
export async function withOpenAIKey(call) {
  const first = await attempt(call, await getKey());
  if (!(await isKeyRejected(first.value ?? first.error))) return unwrap(first);
  clearKey();
  return unwrap(await attempt(call, await getKey({ fresh: true })));
}

/**
 * @template T
 * @param {(apiKey: string) => Promise<T>} call
 * @param {string} key
 * @returns {Promise<{ value?: T, error?: unknown }>}
 */
async function attempt(call, key) {
  try {
    return { value: await call(key) };
  } catch (error) {
    return { error };
  }
}

/** @template T @param {{ value?: T, error?: unknown }} r @returns {T} */
function unwrap(r) {
  if ('error' in r) throw r.error;
  return /** @type {T} */ (r.value);
}

/** The text to show the person for any error from an AI endpoint. Never includes secrets or fixes. */
export function messageForUser(/** @type {unknown} */ err) {
  return err instanceof KeyServiceError ? err.message : GENERIC_MESSAGE;
}

/** Test helper: resets the in-memory cache. */
export function _resetForTests() {
  cached = null;
  inFlight = null;
}
