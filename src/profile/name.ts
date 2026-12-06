import { useSyncExternalStore } from 'react';

/**
 * The child's first name, asked once on the welcome screen and used to greet them around the site. It is kept only
 * in this browser (key ml.name), never sent to the server or any AI, and not part of the progress code. A child may
 * skip it; a grown-up can change or forget it on the For grown-ups page.
 */
export const NAME_KEY = 'ml.name';
export const NAME_MAX = 20;

interface Saved {
  /** True once the welcome screen was answered or skipped. */
  asked: boolean;
  name: string;
}

/** Letters (any language), spaces, hyphens and apostrophes only; the first word, capitalised, at most NAME_MAX. */
export function cleanName(raw: string): string {
  const word = raw.normalize('NFC').replace(/[^\p{L}\p{M}'’ -]/gu, '').trim().split(/\s+/)[0] ?? '';
  const short = [...word].slice(0, NAME_MAX).join('').replace(/^['’-]+|['’-]+$/g, '');
  return short ? short.charAt(0).toLocaleUpperCase() + short.slice(1) : '';
}

let state: Saved = read();
const listeners = new Set<() => void>();

function read(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(NAME_KEY) ?? 'null');
    if (raw && typeof raw === 'object' && typeof raw.asked === 'boolean') return { asked: raw.asked, name: typeof raw.name === 'string' ? cleanName(raw.name) : '' };
  } catch {
    /* blocked or broken: ask again */
  }
  return { asked: false, name: '' };
}

function write(next: Saved) {
  state = next;
  try {
    localStorage.setItem(NAME_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the name lasts for this visit */
  }
  listeners.forEach((l) => l());
}

export const setFirstName = (raw: string) => write({ asked: true, name: cleanName(raw) });
export const skipName = () => write({ asked: true, name: '' });
/** Forgets the name; the welcome screen asks again next time. */
export const forgetName = () => {
  try {
    localStorage.removeItem(NAME_KEY);
  } catch {
    /* blocked */
  }
  state = { asked: false, name: '' };
  listeners.forEach((l) => l());
};
/** Reads the saved name again (tests, and other tabs). */
export const reloadName = () => {
  state = read();
  listeners.forEach((l) => l());
};
export const firstName = () => state.name;

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key === NAME_KEY || e.key === null) reloadName();
  });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useNameState = () => useSyncExternalStore(subscribe, () => state);
export const useFirstName = () => useNameState().name;
/** ", Sam" when there is a name, otherwise "" (for "Lesson complete, Sam!"). */
export const withName = (name: string) => (name ? `, ${name}` : '');
