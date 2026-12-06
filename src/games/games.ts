import { lazy, type ComponentType } from 'react';
import type { GameId } from '../foods/types';

/** Every game loads only when opened, so the Adventure stays quick to load. */
const Cafe = lazy(() => import('./cafe/Cafe').then((m) => ({ default: m.Cafe })));
const Blaster = lazy(() => import('./blaster/Blaster').then((m) => ({ default: m.Blaster })));
const Grocery = lazy(() => import('./grocery/Grocery').then((m) => ({ default: m.Grocery })));

export interface GameInfo {
  id: GameId;
  name: string;
  about: string;
  /** The lesson whose completion opens it. */
  after: string;
  View: ComponentType<{ mission: string | null }>;
}

/** Only finished games are listed here. The Arcade shows the ones this child has unlocked. */
export const GAMES: GameInfo[] = [
  { id: 'build-a-plate', name: 'Restaurant Rush', about: 'Run the Munch Café: chop, cook and serve every guest just what they asked for.', after: 'fuel-challenge', View: Cafe },
  { id: 'snack-blaster', name: 'Snack Blaster', about: 'A space-snack shooter: blast the foods that match the mission, using real USDA numbers.', after: 'move-challenge', View: Blaster },
  { id: 'grocery-quest', name: 'Grocery Quest', about: 'Walk a whole grocery store, read real food labels, fill your basket and check out.', after: 'color-challenge', View: Grocery },
];

/** Extra content inside a game, opened by finishing later units. The id is saved like a game id. */
export const CONTENT_UNLOCKS: Record<string, { game: GameId; text: string }> = {
  'blaster:unit4': { game: 'snack-blaster', text: 'New Snack Blaster missions: sugar, salt and fiber targets.' },
  'grocery:unit5': { game: 'grocery-quest', text: 'Grocery Quest: the Bakery and World foods are open, with new missions.' },
  'grocery:unit6': { game: 'grocery-quest', text: 'Grocery Quest: the Drinks and snacks aisle and label-reading missions are open.' },
  'cafe:unit6': { game: 'build-a-plate', text: 'Restaurant Rush: the Chef’s Kitchen with new recipes is open.' },
};

/**
 * The three original games (Restaurant Rush, Snack Blaster, Grocery Quest) are hidden by the user's choice
 * (2026-12-05): they are left out of the Arcade, lesson rewards and chests. Their code and #/play/ routes are kept.
 * Set this to false to bring them back.
 */
export const ORIGINAL_GAMES_HIDDEN = true;
/** The games children are shown (none while the originals are hidden). */
export const SHOWN_GAMES: GameInfo[] = ORIGINAL_GAMES_HIDDEN ? [] : GAMES;
