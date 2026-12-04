import type { LiveScene } from './kit';
import { JOURNEY } from './journey';
import { WHY_EAT } from './whyEat';
import { GROUPS } from './groups';
import { U1B } from './u1b';

/** Unit 1's live diagrams. */
export const U1: Record<string, LiveScene> = {
  'fuel-why-eat': WHY_EAT,
  'fuel-journey': JOURNEY,
  'fuel-groups': GROUPS,
  ...U1B,
};
