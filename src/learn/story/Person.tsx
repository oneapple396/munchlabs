/**
 * A friendly cartoon person for story scenes: a scientist, a cook, a doctor or a kid. Drawn, never a real likeness:
 * the name tag under them says who they are.
 */
type Look = { skin: string; hair: string; style: 'short' | 'long' | 'bun' | 'curly' | 'wavy' | 'bald' | 'cap' | 'wig'; coat: string; glasses?: boolean; beard?: boolean; mustache?: boolean; kid?: boolean };

export const PEOPLE: Record<string, Look> = {
  // Scientists and doctors, by story (looks are invented, only roughly matching the time and place).
  lavoisier: { skin: '#F4C7A1', hair: '#E8E2D6', style: 'wig', coat: '#4A5FB4' },
  laplace: { skin: '#EDBE95', hair: '#D9D2C4', style: 'wig', coat: '#7A4FB0' },
  beaumont: { skin: '#F1C29A', hair: '#5B3A22', style: 'short', coat: '#2F4A7A', mustache: true },
  hunt: { skin: '#F3CBA8', hair: '#7A4A2A', style: 'bun', coat: '#B4547A' },
  atwater: { skin: '#EEC09A', hair: '#8A8A8A', style: 'short', coat: '#3D6E5A', beard: true },
  hall: { skin: '#E8B48C', hair: '#3A2A1E', style: 'short', coat: '#FFFFFF', glasses: true },
  bernard: { skin: '#F0C39C', hair: '#6B4A2E', style: 'wavy', coat: '#2F3E66' },
  rose: { skin: '#F2C6A0', hair: '#B9B9B9', style: 'short', coat: '#FFFFFF', glasses: true },
  eijkman: { skin: '#EDC09B', hair: '#4A3524', style: 'short', coat: '#FFFFFF', mustache: true },
  widdowson: { skin: '#F4CCAA', hair: '#6E4A2C', style: 'wavy', coat: '#FFFFFF' },
  mccance: { skin: '#EDBE96', hair: '#2E2A26', style: 'short', coat: '#FFFFFF', glasses: true },
  davis: { skin: '#F3C9A5', hair: '#3C2A1E', style: 'bun', coat: '#FFFFFF' },
  huxleyA: { skin: '#F0C29B', hair: '#5A4130', style: 'short', coat: '#FFFFFF' },
  huxleyH: { skin: '#EDBE95', hair: '#2F2A26', style: 'short', coat: '#FFFFFF', glasses: true },
  mulder: { skin: '#F2C5A0', hair: '#7A5A3A', style: 'wavy', coat: '#3A4B78', beard: true },
  bergstrom: { skin: '#F4CDAE', hair: '#C9A15A', style: 'short', coat: '#FFFFFF' },
  burkitt: { skin: '#F0C39E', hair: '#6A6A6A', style: 'bald', coat: '#FFFFFF', glasses: true },
  burrs: { skin: '#F3C8A3', hair: '#4A3020', style: 'bun', coat: '#FFFFFF' },
  burr: { skin: '#EDBF98', hair: '#3E2C1E', style: 'short', coat: '#FFFFFF' },
  mccollum: { skin: '#EEC19A', hair: '#4D3A2A', style: 'short', coat: '#FFFFFF', glasses: true },
  mdavis: { skin: '#F2C8A4', hair: '#8A5A34', style: 'bun', coat: '#FFFFFF' },
  chick: { skin: '#F4CBAA', hair: '#5E4632', style: 'bun', coat: '#FFFFFF' },
  perutz: { skin: '#EBBA92', hair: '#2E2620', style: 'short', coat: '#FFFFFF', glasses: true },
  lind: { skin: '#F1C49E', hair: '#E5DED2', style: 'wig', coat: '#2B3F75' },
  wald: { skin: '#EDBF97', hair: '#3A2C22', style: 'wavy', coat: '#FFFFFF' },
  santorio: { skin: '#E6B38A', hair: '#3A2A1E', style: 'short', coat: '#6A2E3E', beard: true },
  marggraf: { skin: '#F2C7A2', hair: '#E1D9CC', style: 'wig', coat: '#5A4A8A' },
  chevreul: { skin: '#F0C39E', hair: '#8A8A8A', style: 'wavy', coat: '#2F3E66' },
  rolls: { skin: '#F4CDAE', hair: '#B98A4A', style: 'long', coat: '#FFFFFF' },
  grigorov: { skin: '#EBBA90', hair: '#2E2620', style: 'short', coat: '#FFFFFF', mustache: true },
  bartoshuk: { skin: '#F2C8A4', hair: '#6A4A30', style: 'long', coat: '#FFFFFF', glasses: true },
  spence: { skin: '#F0C6A2', hair: '#4A3A2C', style: 'short', coat: '#3D6E9A' },
  maillard: { skin: '#EEC19C', hair: '#3A2C22', style: 'short', coat: '#FFFFFF', mustache: true },
  vavilov: { skin: '#EEC39E', hair: '#2E2620', style: 'short', coat: '#7A6A4A', mustache: true },
  carver: { skin: '#8A5A3C', hair: '#BDBDBD', style: 'short', coat: '#5A6A3A', mustache: true },
  belser: { skin: '#F0C5A0', hair: '#5A4434', style: 'short', coat: '#2F4A7A', glasses: true },
  roberts: { skin: '#F3C9A6', hair: '#9A9A9A', style: 'bun', coat: '#4A6A9A', glasses: true },
  semmelweis: { skin: '#EFC29C', hair: '#3A2A1E', style: 'bald', coat: '#2B2B3E', mustache: true },
  // Everyday people.
  cook: { skin: '#C98E66', hair: '#2E2620', style: 'cap', coat: '#FFFFFF' },
  farmer: { skin: '#D9A27A', hair: '#6A4A2E', style: 'cap', coat: '#4F8A3A' },
  sailor: { skin: '#E4AE84', hair: '#4A3524', style: 'cap', coat: '#2B4A8A' },
  grownup: { skin: '#A86F4C', hair: '#1E1A18', style: 'curly', coat: '#E0614A' },
  doctor: { skin: '#C48A62', hair: '#2E2620', style: 'long', coat: '#FFFFFF', glasses: true },
  volunteer: { skin: '#E8B48C', hair: '#8A5A2E', style: 'short', coat: '#4FA3D8' },
  volunteer2: { skin: '#9A6446', hair: '#1E1A18', style: 'curly', coat: '#F2A33A' },
  kid: { skin: '#E8B48C', hair: '#4A3020', style: 'short', coat: '#58CC02', kid: true },
  kid2: { skin: '#8A5A3C', hair: '#1E1A18', style: 'curly', coat: '#A560F2', kid: true },
  kid3: { skin: '#F3CBA8', hair: '#C9853A', style: 'long', coat: '#FF9600', kid: true },
  toddler: { skin: '#F0C29B', hair: '#B98A4A', style: 'short', coat: '#FFCB52', kid: true },
};

const INK = '#23204a';

export function Person({ look }: { look: string }) {
  const p = PEOPLE[look] ?? PEOPLE.kid!;
  const kid = !!p.kid;
  const headY = kid ? 46 : 38;
  const r = kid ? 22 : 20;
  const lab = p.coat === '#FFFFFF';
  return (
    <svg viewBox="0 0 100 130" width="100%" height="100%" aria-hidden="true" focusable="false">
      {/* body */}
      <path d={kid ? 'M28 128 Q28 82 50 80 Q72 82 72 128Z' : 'M22 128 Q22 70 50 66 Q78 70 78 128Z'} fill={p.coat} stroke={INK} strokeWidth={3} />
      {lab && <path d={kid ? 'M50 82 L50 128' : 'M50 68 L50 128'} stroke={INK} strokeWidth={2} opacity={0.5} />}
      {lab && <path d="M40 70 L50 86 L60 70" fill="#8FB8FF" stroke={INK} strokeWidth={2} />}
      {/* neck and head */}
      <rect x={44} y={headY + r - 6} width={12} height={10} fill={p.skin} />
      {p.style === 'long' && <path d={`M${50 - r - 3} ${headY} Q${50 - r - 6} ${headY + r + 18} ${50 - r + 4} ${headY + r + 16} L${50 + r - 4} ${headY + r + 16} Q${50 + r + 6} ${headY + r + 18} ${50 + r + 3} ${headY}Z`} fill={p.hair} stroke={INK} strokeWidth={2.5} />}
      {p.style === 'wig' && (
        <g fill={p.hair} stroke={INK} strokeWidth={2.5}>
          <circle cx={50 - r - 2} cy={headY + 6} r={8} />
          <circle cx={50 + r + 2} cy={headY + 6} r={8} />
        </g>
      )}
      <circle cx={50} cy={headY} r={r} fill={p.skin} stroke={INK} strokeWidth={3} />
      {/* hair */}
      {p.style === 'short' && <path d={`M${50 - r} ${headY - 2} Q${50 - r} ${headY - r - 4} 50 ${headY - r - 3} Q${50 + r} ${headY - r - 4} ${50 + r} ${headY - 2} Q${50 + 6} ${headY - r + 6} ${50 - r} ${headY - 2}Z`} fill={p.hair} stroke={INK} strokeWidth={2.5} />}
      {(p.style === 'long' || p.style === 'wavy') && <path d={`M${50 - r - 1} ${headY + 2} Q${50 - r} ${headY - r - 6} 50 ${headY - r - 4} Q${50 + r} ${headY - r - 6} ${50 + r + 1} ${headY + 2} Q50 ${headY - r + 8} ${50 - r - 1} ${headY + 2}Z`} fill={p.hair} stroke={INK} strokeWidth={2.5} />}
      {p.style === 'bun' && (
        <g fill={p.hair} stroke={INK} strokeWidth={2.5}>
          <circle cx={50} cy={headY - r - 6} r={9} />
          <path d={`M${50 - r} ${headY} Q${50 - r} ${headY - r - 4} 50 ${headY - r - 2} Q${50 + r} ${headY - r - 4} ${50 + r} ${headY} Q50 ${headY - r + 8} ${50 - r} ${headY}Z`} />
        </g>
      )}
      {p.style === 'curly' && (
        <g fill={p.hair} stroke={INK} strokeWidth={2.5}>
          {[-16, -8, 0, 8, 16].map((dx) => (
            <circle key={dx} cx={50 + dx} cy={headY - r + 2 + Math.abs(dx) * 0.25} r={8} />
          ))}
        </g>
      )}
      {p.style === 'wig' && <path d={`M${50 - r} ${headY} Q${50 - r} ${headY - r - 5} 50 ${headY - r - 3} Q${50 + r} ${headY - r - 5} ${50 + r} ${headY} Q50 ${headY - r + 6} ${50 - r} ${headY}Z`} fill={p.hair} stroke={INK} strokeWidth={2.5} />}
      {p.style === 'bald' && <path d={`M${50 - r + 1} ${headY + 2} Q${50 - r - 3} ${headY - 8} ${50 - r + 6} ${headY - 10} M${50 + r - 1} ${headY + 2} Q${50 + r + 3} ${headY - 8} ${50 + r - 6} ${headY - 10}`} fill="none" stroke={p.hair} strokeWidth={5} strokeLinecap="round" />}
      {p.style === 'cap' && (
        <g stroke={INK} strokeWidth={2.5}>
          <path d={`M${50 - r - 1} ${headY - 4} Q50 ${headY - r - 14} ${50 + r + 1} ${headY - 4}Z`} fill={p.coat === '#FFFFFF' ? '#FFFFFF' : p.coat} />
          <path d={`M${50 + r - 2} ${headY - 5} L${50 + r + 12} ${headY - 3}`} />
        </g>
      )}
      {p.beard && <path d={`M${50 - r + 3} ${headY + 4} Q50 ${headY + r + 12} ${50 + r - 3} ${headY + 4} Q50 ${headY + r - 2} ${50 - r + 3} ${headY + 4}Z`} fill={p.hair} stroke={INK} strokeWidth={2.5} />}
      {/* face */}
      <circle cx={42} cy={headY - 1} r={2.8} fill={INK} />
      <circle cx={58} cy={headY - 1} r={2.8} fill={INK} />
      {p.glasses && (
        <g fill="none" stroke={INK} strokeWidth={2}>
          <circle cx={42} cy={headY - 1} r={6} />
          <circle cx={58} cy={headY - 1} r={6} />
          <path d={`M48 ${headY - 1} L52 ${headY - 1}`} />
        </g>
      )}
      {p.mustache && <path d={`M43 ${headY + 9} Q50 ${headY + 5} 57 ${headY + 9}`} fill="none" stroke={p.hair} strokeWidth={4} strokeLinecap="round" />}
      {!p.beard && <path d={`M44 ${headY + 10} Q50 ${headY + 15} 56 ${headY + 10}`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />}
      <circle cx={37} cy={headY + 7} r={3} fill="#FF8F8F" opacity={0.45} />
      <circle cx={63} cy={headY + 7} r={3} fill="#FF8F8F" opacity={0.45} />
    </svg>
  );
}
