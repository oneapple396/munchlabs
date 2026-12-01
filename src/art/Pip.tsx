import type { CSSProperties } from 'react';
import { Buddy, type Mood, type Pose } from './Buddy';

/**
 * Pip: the app's learning companion and the face of its adaptive engine. A very round, violet alien with two
 * antennae: Pip's first look, brought back by the Project Director. Pip is drawn on the same rig as the other
 * friends (src/art/Buddy.tsx), and every Pip on the site comes from here. Pip's look never changes what Pip says:
 * suggestions still come only from the learner model.
 */
export type PipExpression = 'calm' | 'curious' | 'wow' | 'encourage' | 'think' | 'celebrate' | 'happy' | 'concern' | 'wave';
export type PipMotion = 'none' | 'idle' | 'think' | 'cheer';
export const PIP_EXPRESSIONS: PipExpression[] = ['calm', 'happy', 'curious', 'wow', 'think', 'encourage', 'concern', 'celebrate', 'wave'];

/** The app's expression names, mapped onto the rig's moods and poses. */
const LOOK: Record<PipExpression, [Mood, Pose]> = {
  calm: ['happy', 'rest'],
  happy: ['happy', 'rest'],
  curious: ['think', 'rest'],
  wow: ['wow', 'rest'],
  encourage: ['happy', 'up'],
  think: ['think', 'hold'],
  celebrate: ['cheer', 'up'],
  concern: ['think', 'rest'],
  wave: ['happy', 'wave'],
};

export function Pip({ expression = 'calm', motion = 'none', size = 96, label, className, style }: { expression?: PipExpression; motion?: PipMotion; size?: number | string; label?: string; className?: string; style?: CSSProperties }) {
  const [mood, pose] = LOOK[expression];
  // The rig is 200 × 224, so a numeric size is scaled to keep Pip as tall as the square slot callers give it.
  const width = typeof size === 'number' ? Math.round((size * 200) / 224) : size;
  return <Buddy who="pip" mood={mood} pose={pose} size={width} label={label} className={`pip pip-${motion} ${className ?? ''}`} style={style} />;
}
