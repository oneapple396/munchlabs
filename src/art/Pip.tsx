import type { CSSProperties } from 'react';
import { PipConcept, type PipFace } from './pipFoods';

/**
 * Pip: the app's learning companion and the face of its adaptive engine. A green apple wearing lab goggles: the
 * simplest food shape there is, and a scientist, because the "lab" is where the engine works out what each learner
 * might be mixing up. Chosen by the Project Director from six food concepts (docs/pip/board.html).
 *
 * Every Pip on the site comes from here, in the "clean" look the Project Director chose (docs/pip/looks.html): one
 * soft shade, one shine, solid pupils, small goggles. The apple is drawn by the shared rig in pipFoods.tsx (body,
 * big expressive eyes, stubby arms and legs); its motion loops live in styles/pip-motion.css and stop under reduced
 * motion. Pip's look never changes what Pip says: suggestions still come only from the learner model.
 */
export type PipExpression = 'calm' | 'curious' | 'wow' | 'encourage' | 'think' | 'celebrate' | 'happy' | 'concern' | 'wave';
export type PipMotion = 'none' | 'idle' | 'think' | 'cheer';
export const PIP_EXPRESSIONS: PipExpression[] = ['calm', 'happy', 'curious', 'wow', 'think', 'encourage', 'concern', 'celebrate', 'wave'];

/** The app's expression names, mapped onto the rig's faces. */
const FACE: Record<PipExpression, PipFace> = {
  calm: 'neutral',
  happy: 'happy',
  curious: 'curious',
  wow: 'excited',
  encourage: 'encourage',
  think: 'think',
  celebrate: 'celebrate',
  concern: 'concern',
  wave: 'wave',
};

export function Pip({ expression = 'calm', motion = 'none', size = 96, label, className, style }: { expression?: PipExpression; motion?: PipMotion; size?: number | string; label?: string; className?: string; style?: CSSProperties }) {
  return <PipConcept food="apple" look="clean" face={FACE[expression]} size={size} square animate={motion !== 'none'} label={label} className={`pip ${className ?? ''}`} style={style} />;
}
