import type { CSSProperties } from 'react';

/**
 * Unit identities: every Adventure unit owns a small, saturated palette.
 * - primary: nodes, the path, progress fills and illustrations (decoration and large shapes)
 * - light: the unit's surfaces (banners, art panels, selected states)
 * - strong: solid fills that carry white bold text (3:1 or more with white: badges, unit buttons)
 * - deep: the unit's colour as text and icons (4.5:1 or more on light and on the cream page)
 * Global, non-unit elements use the brand green and cream instead (styles/identity.css).
 * A new unit needs only a new entry here.
 */
export interface UnitTheme {
  primary: string;
  light: string;
  strong: string;
  deep: string;
}

export type UnitThemeId = 'fuel' | 'move' | 'color' | 'detect' | 'explore' | 'meal';

export const UNIT_THEMES: Record<UnitThemeId, UnitTheme> = {
  fuel: { primary: '#FFA41B', light: '#FFEFC7', strong: '#CF7C00', deep: '#9E5F00' },
  move: { primary: '#1CB0F6', light: '#DDF3FF', strong: '#0A99DD', deep: '#0072A8' },
  color: { primary: '#B45CF0', light: '#F3E3FF', strong: '#A33FEA', deep: '#8524CC' },
  detect: { primary: '#FF6B4A', light: '#FFE3DA', strong: '#F04E2B', deep: '#C42600' },
  explore: { primary: '#00C2A8', light: '#D6F8F1', strong: '#00A690', deep: '#007A6A' },
  meal: { primary: '#FF5FA2', light: '#FFE1EE', strong: '#F2358A', deep: '#C7005A' },
};

const FALLBACK: UnitTheme = { primary: '#58CC02', light: '#E3F8CF', strong: '#46A302', deep: '#357D00' };
export const unitTheme = (id: string): UnitTheme => (UNIT_THEMES as Record<string, UnitTheme | undefined>)[id] ?? FALLBACK;

/** The CSS variables a unit's screens use: --unit, --unit-light, --unit-strong, --unit-deep. */
export const unitVars = (id: string): CSSProperties => {
  const t = unitTheme(id);
  return { ['--unit' as string]: t.primary, ['--unit-light' as string]: t.light, ['--unit-strong' as string]: t.strong, ['--unit-deep' as string]: t.deep };
};
