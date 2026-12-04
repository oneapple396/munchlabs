import { introText } from '../learn/speech';
import type { Screen } from '../learn/types';

/** What the narrator reads for a screen when it opens: see `introText` in learn/speech.ts. */
export const spokenScreen = (s: Screen) => introText(s);

export { PART, partsOf } from './parts';

/** A short, stable key for a sentence (FNV-1a, 32-bit), used to find its pregenerated clip. */
export function narrationKey(text: string): string {
  let h = 0x811c9dc5;
  const t = text.trim().replace(/\s+/g, ' ');
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}
