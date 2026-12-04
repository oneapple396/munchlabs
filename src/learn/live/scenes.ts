import type { LiveScene } from './kit';
import { U1 } from './u1';
import { U2 } from './u2';
import { U3 } from './u3';
import { U4 } from './u4';
import { U5 } from './u5';
import { U6 } from './u6';

/** Each lesson's live diagram, by lesson id. */
export const SCENES: Record<string, LiveScene> = { ...U1, ...U2, ...U3, ...U4, ...U5, ...U6 };
