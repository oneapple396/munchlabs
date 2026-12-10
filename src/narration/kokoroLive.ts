/**
 * The site's own voices for words that have no recorded clip (Pip's and the Recipe Helper's AI answers, Food Quest
 * stories, Check-up tips, Rosa's lines after a swap). They are made by this site's server (api/voice.js) with the same
 * model and voices as the clips: Kokoro-82M (Apache-2.0), "af_heart" for everything and "bf_isabella" for Chef Rosa.
 * Only the words to read are sent there; nothing goes to a speech service.
 */
export type LiveVoice = 'af_heart' | 'bf_isabella';
export const VOICE_API = '/api/voice';

let warm: Promise<unknown> | null = null;
/** Asks the server to load the voice model now, so the first answer isn't slow (once per page load). */
export function loadVoices(fetcher: typeof fetch = fetch): Promise<unknown> {
  warm ??= fetcher(VOICE_API, { method: 'GET' }).catch(() => (warm = null));
  return warm;
}

const made = new Map<string, Promise<string>>();
// At most two sentences are being made at once: the next one is ready while this one plays.
let busy = 0;
const waiting: (() => void)[] = [];
const slot = () => (busy < 2 ? (busy++, Promise.resolve()) : new Promise<void>((r) => waiting.push(() => (busy++, r()))));
const free = () => (busy--, waiting.shift()?.());

/**
 * A playable URL for `text` said in `voice`. Sentences are asked for in order; repeats are reused. A sentence no
 * longer `wanted` when its turn comes (the reading was stopped) is not made.
 */
export function liveClip(text: string, voice: LiveVoice, wanted: () => boolean = () => true, fetcher: typeof fetch = fetch): Promise<string> {
  const id = `${voice}|${text}`;
  let p = made.get(id);
  if (!p) {
    p = slot().then(async () => {
      try {
        if (!wanted()) throw new Error('stopped');
        const res = await fetcher(VOICE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice }) });
        if (!res.ok) throw new Error(`voice ${res.status}`);
        return URL.createObjectURL(await res.blob());
      } finally {
        free();
      }
    });
    p.catch(() => made.delete(id));
    made.set(id, p);
  }
  return p;
}
