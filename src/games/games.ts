import type { ComponentType } from 'react';
import type { GameId } from '../foods/types';
import { BuildAPlate } from './plate/BuildAPlate';

export interface GameInfo {
  id: GameId;
  name: string;
  about: string;
  /** Chapter that introduces it. */
  chapter: string;
  firstMission: string;
  View: ComponentType<{ mission: string | null }>;
}

/** Only finished games are listed here. The Arcade shows the ones this child has unlocked. */
export const GAMES: GameInfo[] = [
  { id: 'build-a-plate', name: 'Build a Plate', about: 'Make picnic plates for Pip and friends.', chapter: 'fuel-up', firstMission: 'first-picnic', View: BuildAPlate },
];
