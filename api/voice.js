// @ts-check
/**
 * POST /api/voice: reads words aloud in the site's own voices, for words that have no recorded clip (Pip's and the
 * Recipe Helper's AI answers, Food Quest stories, Check-up tips, and Chef Rosa's lines after a swap).
 *
 * Request:  { text: string (≤ 400 chars, one or two sentences), voice: "af_heart" | "bf_isabella" }
 * Reply:    200 audio/wav (24 kHz, 16-bit mono)   or   4xx/5xx { error: { message } }
 * GET /api/voice loads the model (the page asks this early, so the first answer isn't slow) and answers 204.
 *
 * The voice is Kokoro-82M (Apache-2.0), the same model and voices as the recorded clips: "af_heart" is the site's
 * voice and "bf_isabella" is Chef Rosa's. It runs here on this server, so the words go to no speech service, and
 * nothing is stored or logged.
 */

const VOICES = new Set(['af_heart', 'bf_isabella']);
const MAX_CHARS = 400;
const PER_MINUTE = 240;

/** @type {Promise<import('kokoro-js').KokoroTTS> | null} */
let model = null;
// The model is loaded only when words are to be read (not for a request that is turned away).
const load = () =>
  (model ??= (async () => {
    const { env } = await import('@huggingface/transformers');
    // On Vercel the only writable folder is /tmp: the model (about 330 MB) is downloaded there once per server instance.
    if (process.env.VERCEL) env.cacheDir = '/tmp/hf-cache';
    const { KokoroTTS } = await import('kokoro-js');
    return KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  })().catch((e) => {
    model = null;
    throw e;
  }));

// The same respellings the recorded clips use, for words the model says wrongly.
/** @param {string} t */
const speech = (t) => t.replace(/umami/gi, 'oo mahmee').replace(/edamame/gi, 'edda mah may').replace(/quinoa/gi, 'keen wah');

/** @param {Float32Array} pcm @param {number} rate */
function wav(pcm, rate) {
  const b = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const str = (/** @type {number} */ o, /** @type {string} */ s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  b.setUint32(4, 36 + pcm.length * 2, true);
  str(8, 'WAVEfmt ');
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true);
  b.setUint16(22, 1, true);
  b.setUint32(24, rate, true);
  b.setUint32(28, rate * 2, true);
  b.setUint16(32, 2, true);
  b.setUint16(34, 16, true);
  str(36, 'data');
  b.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) b.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32767))), true);
  return b.buffer;
}

/** @param {string} message @param {number} status */
const fail = (message, status) => new Response(JSON.stringify({ error: { message } }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** @param {string} origin */
function hostOf(origin) {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

/** @param {{ text: unknown, voice: unknown }} b @returns {{ text: string, voice: 'af_heart' | 'bf_isabella' } | null} */
export function readVoiceInput(b) {
  if (!b || typeof b !== 'object') return null;
  const { text, voice } = b;
  if (typeof text !== 'string' || typeof voice !== 'string' || !VOICES.has(voice)) return null;
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t || t.length > MAX_CHARS) return null;
  return { text: t, voice: /** @type {'af_heart' | 'bf_isabella'} */ (voice) };
}

let windowStart = 0;
let windowCount = 0;

/** @param {Request} request */
export async function POST(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && hostOf(origin) !== host) return fail('Not allowed.', 403);
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    windowCount = 0;
  }
  if (++windowCount > PER_MINUTE) return fail('The voice is busy. Please try again in a minute.', 429);
  /** @type {any} */
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 2000) return fail('That is too long to read.', 413);
    body = JSON.parse(raw);
  } catch {
    return fail('Please send words to read.', 400);
  }
  const input = readVoiceInput(body);
  if (!input) return fail('Please send words to read.', 400);
  try {
    const tts = await load();
    const audio = await tts.generate(speech(input.text), { voice: input.voice, speed: 0.95 });
    return new Response(wav(audio.audio, audio.sampling_rate), { headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' } });
  } catch {
    return fail('The voice is not available right now.', 503);
  }
}

export async function GET() {
  try {
    await load();
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return fail('The voice is not available right now.', 503);
  }
}
