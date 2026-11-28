import { BRAND } from './brand';

/**
 * The mark: a flat, rounded-square tile with a white disc that has a scalloped "munch" bite out of its side, and a
 * small four-point spark for the "lab". Simple and geometric, with no outlines or shine, so it reads from a browser
 * tab to a poster. (No leaf on a bitten round fruit, so it can't be mistaken for another company's logo.)
 */
const TILE = '#2563EB';
export const LogoMark = ({ size = 44 }: { size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
    <rect x={2} y={2} width={60} height={60} rx={17} fill={TILE} />
    <circle cx={30} cy={34} r={18} fill="#fff" />
    {/* the bite: three tooth marks cut with the tile colour */}
    <circle cx={48} cy={25} r={6} fill={TILE} />
    <circle cx={50} cy={34.5} r={6} fill={TILE} />
    <circle cx={48} cy={44} r={6} fill={TILE} />
    {/* the spark */}
    <path d="M17 9C17.8 13 19 14.2 23 15 19 15.8 17.8 17 17 21 16.2 17 15 15.8 11 15 15 14.2 16.2 13 17 9Z" fill="#34D399" />
  </svg>
);

export const Logo = ({ size = 40 }: { size?: number }) => (
  <span className="logo">
    <LogoMark size={size} />
    <span className="logo-word">
      {BRAND.nameParts[0]}
      <b>{BRAND.nameParts[1]}</b>
    </span>
  </span>
);
