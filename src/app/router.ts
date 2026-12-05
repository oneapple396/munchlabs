import { useSyncExternalStore } from 'react';

/** Hash routes: they work on any static host, and the browser's Back button just works. */
export type Route =
  | { page: 'adventure' }
  | { page: 'arcade' }
  | { page: 'quest' }
  | { page: 'checkup' }
  | { page: 'kitchen'; recipe: string | null; rules: string[] }
  | { page: 'grown-ups' }
  | { page: 'judges' }
  | { page: 'gallery' }
  | { page: 'lesson'; chapter: string; scene: number | null }
  | { page: 'play'; game: string; mission: string | null }
  | { page: 'practice'; id: string };

export function parseRoute(hash: string): Route {
  const [page, a, b] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'arcade' || page === 'quest' || page === 'checkup' || page === 'grown-ups' || page === 'gallery' || page === 'judges') return { page };
  if (page === 'kitchen') return { page, recipe: a || null, rules: b ? b.split('+').filter(Boolean) : [] };
  if (page === 'lesson' && a) return { page, chapter: a, scene: b && /^\d{1,3}$/.test(b) ? Number(b) - 1 : null };
  if (page === 'play' && a) return { page, game: a, mission: b || null };
  if (page === 'practice' && a) return { page, id: a };
  return { page: 'adventure' };
}

export const href = {
  adventure: '#/adventure',
  arcade: '#/arcade',
  quest: '#/quest',
  checkup: '#/checkup',
  kitchen: (recipe?: string, rules: string[] = []) => `#/kitchen${recipe ? `/${recipe}${rules.length ? `/${rules.join('+')}` : ''}` : ''}`,
  grownUps: '#/grown-ups',
  judges: '#/judges',
  lesson: (chapter: string, scene?: number) => `#/lesson/${chapter}${scene === undefined ? '' : `/${scene + 1}`}`,
  play: (game: string, mission?: string) => `#/play/${game}${mission ? `/${mission}` : ''}`,
  practice: (id: string) => `#/practice/${id}`,
};

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);

export function go(to: string, replace = false) {
  if (replace) {
    window.history.replaceState(null, '', to);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else window.location.hash = to;
}
