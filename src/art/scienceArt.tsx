import type { ReactElement } from 'react';
import { Lit, Shine, circle, rrect } from './Lit';

/**
 * Science pictures for lessons, in the same 0–100 box and light as the other props.
 * Simplified on purpose; lessons say so where it matters (for example, real proteins are far longer chains).
 */
const bead = (x: number, y: number, r: number, fill: string, shade: string) => (
  <g key={`${x}-${y}`}>
    <Lit d={circle(x, y, r)} fill={fill} shade={shade} shift={3} />
    <Shine x={x - r * 0.3} y={y - r * 0.35} rx={r * 0.3} ry={r * 0.2} />
  </g>
);
const BEADS: [string, string][] = [
  ['#FF8066', '#D9563F'],
  ['#FFD166', '#E5AE25'],
  ['#48C78E', '#2B9E6A'],
  ['#5B9BF8', '#2F6BD6'],
  ['#9B7BF5', '#7352D6'],
];

export const SCIENCE: Record<string, () => ReactElement> = {
  /** A short chain of amino acids. */
  chain: () => (
    <g>
      <path d="M12 62C24 40 36 40 46 56S70 74 88 40" stroke="#B9C5DE" strokeWidth={5} fill="none" strokeLinecap="round" />
      {[
        [12, 62],
        [29, 46],
        [46, 56],
        [64, 66],
        [80, 52],
        [90, 36],
      ].map(([x, y], i) => bead(x!, y!, 10, BEADS[i % 5]![0], BEADS[i % 5]![1]))}
    </g>
  ),
  /** Separate amino acids, as they are after digestion. */
  'amino-acids': () => <g>{[[22, 30], [60, 24], [34, 66], [74, 62], [52, 46]].map(([x, y], i) => bead(x!, y!, 11, BEADS[i]![0], BEADS[i]![1]))}</g>,
  /** An enzyme: a protein machine with a pocket that fits one job. */
  enzyme: () => (
    <g>
      <Lit d="M14 50C14 26 34 12 54 14 76 16 90 34 86 50L62 50 74 66C66 82 50 90 34 84 20 78 14 64 14 50Z" fill="#9B7BF5" shade="#7352D6" />
      <path d="M62 50L86 50 74 66Z" fill="#fff" opacity={0.9} />
      {bead(84, 62, 7, '#FFD166', '#E5AE25')}
      <Shine x={34} y={30} rx={9} ry={5} />
    </g>
  ),
  /** An antibody: the Y-shaped protein that grabs germs. */
  antibody: () => (
    <g>
      <path d="M50 92V56L24 24M50 56L76 24" stroke="#5B9BF8" strokeWidth={12} strokeLinecap="round" fill="none" />
      <path d="M50 92V56L24 24M50 56L76 24" stroke="#2F6BD6" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
      <circle cx={20} cy={18} r={9} fill="#48C78E" />
      <circle cx={80} cy={18} r={9} fill="#48C78E" />
    </g>
  ),
  /** A body cell with its nucleus. */
  cell: () => (
    <g>
      <Lit d="M50 10C74 10 92 28 90 52 88 76 70 92 48 90 24 88 8 70 10 48 12 26 28 10 50 10Z" fill="#FFB4A6" shade="#F28C79" />
      <Lit d={circle(56, 46, 14)} fill="#9B7BF5" shade="#7352D6" shift={3} />
      <circle cx={30} cy={64} r={4} fill="#F28C79" />
      <circle cx={70} cy={70} r={3} fill="#F28C79" />
      <circle cx={34} cy={34} r={3} fill="#F28C79" />
      <Shine x={36} y={22} rx={10} ry={5} />
    </g>
  ),
  brain: () => (
    <g>
      <Lit d="M30 22C40 10 58 10 66 18 80 14 92 28 88 42 96 52 92 70 80 74 76 88 58 92 50 84 40 92 22 88 20 74 6 70 6 52 14 44 8 30 18 20 30 22Z" fill="#FFA8C5" shade="#E57AA0" />
      <path d="M50 22V82M30 36c8 2 12 8 10 16M70 36c-8 2-12 8-10 16M28 62c8-4 14-2 18 4M72 62c-8-4-14-2-18 4" stroke="#E57AA0" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  /** A friendly nose in profile, with aroma wisps drifting in: for smell and flavor. */
  nose: () => (
    <g>
      <path d="M14 30c8-6 14 2 8 8s0 12 8 8M10 52c8-6 14 2 8 8s0 12 8 8" stroke="#C9A7F5" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Lit d="M62 8C58 26 50 44 40 62 34 72 40 84 52 84H70C80 84 86 76 84 68 82 60 76 58 72 60L74 8Z" fill="#FFC9A8" shade="#EFA27C" />
      <path d="M56 76C60 72 66 72 70 76" stroke="#D98462" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Shine x={64} y={30} rx={4} ry={10} />
    </g>
  ),
  lungs: () => (
    <g>
      <path d="M50 10V44M50 44L40 52M50 44L60 52" stroke="#C7D3E8" strokeWidth={7} strokeLinecap="round" fill="none" />
      <Lit d="M40 34C26 30 10 48 10 70 10 86 22 92 34 88 42 84 44 74 44 60L44 44Z" fill="#FF9FB1" shade="#E07088" />
      <Lit d="M60 34C74 30 90 48 90 70 90 86 78 92 66 88 58 84 56 74 56 60L56 44Z" fill="#FF9FB1" shade="#E07088" />
    </g>
  ),
  /** A miniature Nutrition Facts label. */
  label: () => (
    <g>
      <path d={rrect(20, 8, 60, 84, 6)} fill="#fff" stroke="#1F2A55" strokeWidth={3} />
      <path d="M28 20H64M28 30H52" stroke="#1F2A55" strokeWidth={5} strokeLinecap="round" />
      <path d="M26 38H74" stroke="#1F2A55" strokeWidth={4} />
      <path d="M28 48H58M28 58H66M28 68H54M28 78H62" stroke="#8A95B5" strokeWidth={3.5} strokeLinecap="round" />
      <path d="M66 48H72M70 58H72M60 68H72M66 78H72" stroke="#1F2A55" strokeWidth={3.5} strokeLinecap="round" />
    </g>
  ),
  /** Germs, for the immune system. Friendly, not scary. */
  germ: () => (
    <g>
      <Lit d={circle(50, 52, 28)} fill="#7FD1AE" shade="#4FAE86" />
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const r = (a * Math.PI) / 180;
        return <circle key={a} cx={50 + Math.cos(r) * 36} cy={52 + Math.sin(r) * 36} r={6} fill="#4FAE86" />;
      })}
      <circle cx={42} cy={48} r={4} fill="#1F2A55" />
      <circle cx={58} cy={48} r={4} fill="#1F2A55" />
    </g>
  ),
  sweat: () => (
    <g>
      <Lit d="M50 10C62 30 76 46 76 64 76 80 64 92 50 92S24 80 24 64C24 46 38 30 50 10Z" fill="#8FD3FF" shade="#5BB5F0" />
      <Shine x={40} y={50} rx={4} ry={9} r={20} />
    </g>
  ),
  /** A joint, for water cushioning joints. */
  joint: () => (
    <g>
      <path d={rrect(14, 8, 22, 40, 10)} fill="#F1E6D2" stroke="#D9C7A6" strokeWidth={3} transform="rotate(-20 25 28)" />
      <path d={rrect(56, 52, 22, 40, 10)} fill="#F1E6D2" stroke="#D9C7A6" strokeWidth={3} transform="rotate(-20 67 72)" />
      <ellipse cx={48} cy={50} rx={14} ry={10} fill="#8FD3FF" opacity={0.8} />
    </g>
  ),
};
