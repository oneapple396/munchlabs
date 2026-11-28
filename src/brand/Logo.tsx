import { BRAND } from './brand';

export const LogoMark = ({ size = 44 }: { size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
    <path d="M25 6h14v16l17 25c4 6 0 13-7 13H15c-7 0-11-7-7-13l17-25Z" fill="#4385F5" />
    <path d="M39 6v16l17 25c4 6 0 13-7 13H38c8-2 10-8 6-14L33 28V6Z" fill="#2B62C9" />
    <path d="M14 41c8-5 14 3 22 0 6-2 9-2 14 0l6 8c3 5 0 10-7 10H15c-7 0-10-5-7-10Z" fill="#48C78E" />
    <circle cx={22} cy={50} r={5} fill="#FFD166" />
    <circle cx={37} cy={47} r={6} fill="#FF8066" />
    <circle cx={47} cy={53} r={3.500} fill="#fff" />
    <rect x={21} y={4} width={22} height={7.500} rx={3.750} fill="#9B7BF5" />
    <path d="M28 14v10" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </svg>
);

export const Logo = ({ size = 44 }: { size?: number }) => (
  <span className="logo">
    <LogoMark size={size} />
    <span className="logo-word">
      {BRAND.nameParts[0]}
      <b>{BRAND.nameParts[1]}</b>
    </span>
  </span>
);
