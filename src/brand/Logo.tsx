import { useId } from 'react';
import { BRAND } from './brand';

/**
 * The logo mark (concept F, approved 2026-11-29): a brand-green app tile with a bite from one corner, a plate that is
 * also a pie chart, and an orbit around it. One piece lifts toward the bite in gold: the part you are learning now.
 * At 32 px and below the tile's edge and the plate's shadow are left out so it stays crisp.
 */
const C = { x: 31, y: 33, r: 13.5 };
const TILT = Math.tan((18 * Math.PI) / 180) * 42;
const piece = (a0: number, a1: number, dx = 0, dy = 0) => {
  const p = (a: number) => [C.x + dx + C.r * Math.cos(((a - 90) * Math.PI) / 180), C.y + dy + C.r * Math.sin(((a - 90) * Math.PI) / 180)].map((v) => v.toFixed(2)).join(' ');
  return `M${C.x + dx} ${C.y + dy}L${p(a0)}A${C.r} ${C.r} 0 0 1 ${p(a1)}Z`;
};
const RING = { cx: C.x, cy: C.y, rx: 25, ry: 8.5, transform: `rotate(-18 ${C.x} ${C.y})`, fill: 'none' } as const;

export const LogoMark = ({ size = 44 }: { size?: number }) => {
  const id = 'lg' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const small = size <= 32;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <mask id={`${id}b`}>
          <rect width={64} height={64} fill="#fff" />
          <circle cx={63} cy={1} r={13} fill="#000" />
        </mask>
        <clipPath id={`${id}f`}>
          <path d={`M-10 ${(C.y + TILT).toFixed(2)} L74 ${(C.y - TILT).toFixed(2)} L74 74 L-10 74Z`} />
        </clipPath>
      </defs>
      {!small && <rect y={4} width={64} height={60} rx={16} fill="#3A8A02" mask={`url(#${id}b)`} />}
      <rect width={64} height={small ? 64 : 60} rx={16} fill="#58CC02" mask={`url(#${id}b)`} />
      <ellipse {...RING} stroke="#fff" strokeWidth={3.5} opacity={0.55} />
      {!small && <circle cx={C.x} cy={C.y + 1.2} r={C.r + 0.3} fill="#3A8A02" opacity={0.22} />}
      <path d={piece(92, 178)} fill="#fff" />
      <path d={piece(182, 268)} fill="#fff" />
      <path d={piece(272, 358)} fill="#fff" />
      {!small && <path d={piece(2, 88, 3.5, -1.5)} fill="#E0A000" />}
      <path d={piece(2, 88, 3.5, -3.5)} fill="#FFC800" />
      {!small && <path d={piece(20, 60, 3.5, -3.5)} fill="#FFE27A" opacity={0.7} />}
      <g clipPath={`url(#${id}f)`}>
        <ellipse {...RING} stroke="#58CC02" strokeWidth={7.5} />
        <ellipse {...RING} stroke="#fff" strokeWidth={3.5} />
      </g>
    </svg>
  );
};

export const Logo = ({ size = 44 }: { size?: number }) => (
  <span className="logo">
    <LogoMark size={size} />
    <span className="logo-word">
      {BRAND.nameParts[0]}{' '}
      <b>{BRAND.nameParts[1]}</b>
    </span>
  </span>
);
