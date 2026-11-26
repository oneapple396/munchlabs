import type { ComponentType } from 'react';
import type { GameId } from '../foods/types';
import { Cafe } from './cafe/Cafe';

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
];
