import type { ReactNode } from 'react';
import { LogoMark } from './Logo';
import { BRAND } from './brand';

/**
 * Development only: logo concepts for the Project Director to compare (#/gallery). Nothing here is used in the app
 * until a concept is approved.
 *
 * Shared rules: a 64-unit grid, at most two colours plus ink, no gradients, no detail smaller than 4 units (1 px at
 * favicon size), and a dark-background version of every mark.
 */
const BLUE = '#2F6FE4';
const GREEN = '#22A06B';
const INK = '#1F2A55';

type MarkProps = { size?: number; dark?: boolean };
export interface Concept {
  id: string;
  name: string;
  idea: string;
  Mark: (p: MarkProps) => ReactNode;
}

const svg = (size: number, children: ReactNode, label?: string) => (
  <svg viewBox="0 0 64 64" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
    {children}
  </svg>
);

/** A. Bite tile: an app-icon tile, a geometric M, and one clean bite. */
const BiteTile = ({ size = 44 }: MarkProps) =>
  svg(
    size,
    <>
      <defs>
        <mask id="lc-bite">
          <rect width={64} height={64} fill="#fff" />
          <circle cx={63} cy={1} r={14} fill="#000" />
        </mask>
      </defs>
      <rect width={64} height={64} rx={16} fill={BLUE} mask="url(#lc-bite)" />
      <path d="M16 47V24l15 15 15-15v23" fill="none" stroke="#fff" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
    </>,
  );

/** B. Orbit: a fruit-round with a leaf, circled by an orbit. Food, science and discovery in three shapes. */
const Orbit = ({ size = 44, dark }: MarkProps) => {
  const ring = dark ? '#fff' : INK;
  return svg(
    size,
    <>
      <defs>
        <clipPath id="lc-front">
          <path d="M-10 36 L74 22 L74 74 L-10 74Z" />
        </clipPath>
      </defs>
      <ellipse cx={32} cy={35} rx={29} ry={10.5} transform="rotate(-10 32 35)" fill="none" stroke={ring} strokeWidth={4.5} />
      <circle cx={32} cy={35} r={17} fill={BLUE} />
      <path d="M32 18c1-7 6-11 13-11-1 7-6 11-13 11Z" fill={GREEN} />
      <ellipse cx={32} cy={35} rx={29} ry={10.5} transform="rotate(-10 32 35)" fill="none" stroke={ring} strokeWidth={4.5} clipPath="url(#lc-front)" />
    </>,
  );
};

/** C. Flask bite: the current flask reduced to one silhouette, with a bite from its shoulder and one bubble. */
const FlaskBite = ({ size = 44, dark }: MarkProps) =>
  svg(
    size,
    <>
      <defs>
        <mask id="lc-flask">
          <rect width={64} height={64} fill="#fff" />
          <circle cx={50} cy={31} r={9} fill="#000" />
          <circle cx={30} cy={46} r={4.5} fill="#000" />
        </mask>
      </defs>
      <path d="M24 6h16v17l14 23c3.5 6-.5 13-7.5 13h-29c-7 0-11-7-7.5-13L24 23Z" fill={dark ? '#5B93F0' : BLUE} mask="url(#lc-flask)" />
    </>,
  );

/** D. Plate chart: a plate that is also a pie chart. One quarter lifts out: the part you are learning now. */
const PlateChart = ({ size = 44, dark }: MarkProps) => {
  const base = dark ? '#5B93F0' : BLUE;
  const q = (a0: number, a1: number, dx = 0, dy = 0) => {
    const p = (a: number) => [32 + dx + 26 * Math.cos(((a - 90) * Math.PI) / 180), 32 + dy + 26 * Math.sin(((a - 90) * Math.PI) / 180)].map((v) => v.toFixed(2)).join(' ');
    return `M${32 + dx} ${32 + dy}L${p(a0)}A26 26 0 0 1 ${p(a1)}Z`;
  };
  return svg(
    size,
    <>
      <path d={q(92, 178)} fill={base} />
      <path d={q(182, 268)} fill={base} />
      <path d={q(272, 358)} fill={base} />
      <path d={q(2, 88, 4, -4)} fill={GREEN} />
    </>,
  );
};

/** E. Sprout m: a lowercase m drawn in one stroke, its last stem growing into a leaf. */
const SproutM = ({ size = 44, dark }: MarkProps) =>
  svg(
    size,
    <>
      <path d="M12 52V32a8.5 8.5 0 0 1 17 0v20M29 32a8.5 8.5 0 0 1 17 0v20" fill="none" stroke={dark ? '#fff' : INK} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 52V22" fill="none" stroke={BLUE} strokeWidth={7.5} strokeLinecap="round" />
      <path d="M46 22c0-9 6-15 14-15 0 9-6 15-14 15Z" fill={GREEN} />
    </>,
  );

/**
 * F. Combined (A + B + D): A's app tile and corner bite, D's plate chart inside it, B's orbit around the plate.
 * The green piece lifts toward the bite: the piece you are learning now. White on blue, so it works on any background.
 */
const Combined = ({ size = 44 }: MarkProps) => {
  const C = { x: 31, y: 34, r: 13.5 };
  // The ring is tilted 18°; the clip keeps the half in front of the plate (below the tilted centre line).
  const t = Math.tan((18 * Math.PI) / 180) * 42;
  const piece = (a0: number, a1: number, dx = 0, dy = 0) => {
    const p = (a: number) => [C.x + dx + C.r * Math.cos(((a - 90) * Math.PI) / 180), C.y + dy + C.r * Math.sin(((a - 90) * Math.PI) / 180)].map((v) => v.toFixed(2)).join(' ');
    return `M${C.x + dx} ${C.y + dy}L${p(a0)}A${C.r} ${C.r} 0 0 1 ${p(a1)}Z`;
  };
  const ring = { cx: C.x, cy: C.y, rx: 25, ry: 8.5, transform: `rotate(-18 ${C.x} ${C.y})`, fill: 'none' };
  return svg(
    size,
    <>
      <defs>
        <mask id="lc-f-bite">
          <rect width={64} height={64} fill="#fff" />
          <circle cx={63} cy={1} r={13} fill="#000" />
        </mask>
        <clipPath id="lc-f-front">
          <path d={`M-10 ${(C.y + t).toFixed(2)} L74 ${(C.y - t).toFixed(2)} L74 74 L-10 74Z`} />
        </clipPath>
      </defs>
      <rect width={64} height={64} rx={16} fill={BLUE} mask="url(#lc-f-bite)" />
      <ellipse {...ring} stroke="#fff" strokeWidth={3.5} opacity={0.6} />
      <path d={piece(92, 178)} fill="#fff" />
      <path d={piece(182, 268)} fill="#fff" />
      <path d={piece(272, 358)} fill="#fff" />
      <path d={piece(2, 88, 3.5, -3.5)} fill="#3DDC97" />
      <g clipPath="url(#lc-f-front)">
        <ellipse {...ring} stroke={BLUE} strokeWidth={7.5} />
        <ellipse {...ring} stroke="#fff" strokeWidth={3.5} />
      </g>
    </>,
  );
};

export const CONCEPTS: Concept[] = [
  { id: 'F', name: 'Combined: A + B + D', idea: 'A’s app tile and bite, D’s plate chart inside it, B’s orbit around the plate. The green piece lifts toward the bite: the part you are learning now.', Mark: Combined },
  { id: 'A', name: 'Bite tile', idea: 'An app-icon tile with a geometric M and one clean bite. Reads instantly as a tech product; the bite says food.', Mark: BiteTile },
  { id: 'B', name: 'Orbit', idea: 'A fruit-round with a leaf inside an orbit: food meets science and discovery, in three simple shapes.', Mark: Orbit },
  { id: 'C', name: 'Flask bite', idea: 'Keeps the flask people know, reduced to one silhouette with a bite and a bubble. The calmest step from today.', Mark: FlaskBite },
  { id: 'D', name: 'Plate chart', idea: 'A plate that is also a pie chart: food and data. One piece lifts out in green: the part you are learning now.', Mark: PlateChart },
  { id: 'E', name: 'Sprout m', idea: 'A lowercase m in one stroke; its last stem grows into a leaf. A lettermark about growing.', Mark: SproutM },
];

/** The wordmark every concept is shown with: one weight, tight tracking, one colour. */
export const Wordmark = ({ dark, px = 27 }: { dark?: boolean; px?: number }) => (
  <span className="lc-word" style={{ fontSize: px, color: dark ? '#fff' : INK }}>
    {BRAND.name}
  </span>
);

export const CurrentMark = ({ size = 44 }: MarkProps) => <LogoMark size={size} />;
