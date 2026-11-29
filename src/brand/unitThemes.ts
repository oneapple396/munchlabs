import type { CSSProperties } from 'react';

/**
 * Unit identities: every Adventure unit owns a small coordinated palette.
 * - primary: nodes, the path, progress fills and illustrations (decoration and large shapes)
 * - light: the unit's surfaces (banners, art panels, selected states)
 * - deep: text, icons and buttons in the unit's colour (4.5:1 or more on light and on the beige page)
 * Global, non-unit elements use the brand green and beige instead (styles/identity.css).
 * A new unit needs only a new entry here.
 */
export interface UnitTheme {
  primary: string;
  light: string;
  deep: string;
}

export type UnitThemeId = 'fuel' | 'move' | 'color' | 'detect' | 'explore' | 'meal';

export const UNIT_THEMES: Record<UnitThemeId, UnitTheme> = {
  fuel: { primary: '#ECA52C', light: '#FFF0CC', deep: '#8F5C0E' },
  move: { primary: '#3989DB', light: '#E0EEFF', deep: '#245FA0' },
  color: { primary: '#A16AD9', light: '#F0E3FF', deep: '#7545AC' },
  detect: { primary: '#E87559', light: '#FFE4DA', deep: '#A84832' },
  explore: { primary: '#18AD9C', light: '#DDF6EF', deep: '#07766A' },
  meal: { primary: '#D76B9D', light: '#FBE3EF', deep: '#A33E70' },
};

const FALLBACK: UnitTheme = { primary: '#58CC02', light: '#E8F5D9', deep: '#3B7A06' };
export const unitTheme = (id: string): UnitTheme => (UNIT_THEMES as Record<string, UnitTheme | undefined>)[id] ?? FALLBACK;

/** The CSS variables a unit's screens use: --unit, --unit-light, --unit-deep. */
export const unitVars = (id: string): CSSProperties => {
  const t = unitTheme(id);
  return { ['--unit' as string]: t.primary, ['--unit-light' as string]: t.light, ['--unit-deep' as string]: t.deep };
};
