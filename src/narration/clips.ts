import type { Screen } from '../learn/types';

/** What the narrator reads for a screen: its title, then body or prompt. */
export const spokenScreen = (s: Screen) =>
  [s.title, 'body' in s ? s.body : '', 'prompt' in s ? s.prompt : '']
    .filter((x): x is string => !!x)
    .map((x) => (/[.!?…”]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`))
    .join(' ');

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
