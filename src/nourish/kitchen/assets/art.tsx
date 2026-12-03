/**
 * Ingredient artwork: layered geometric SVG, lit from the top left, seen slightly from above.
 * Whole foods are drawn around (0, 0) and sit on y = +44 (the board). Nothing here knows about time.
 */
import type { ReactElement } from 'react';
import type { AssetDef, PieceId } from './registry';
import type { StateId } from '../scene/schema';
import { rand, mixColor } from '../render/math';

const Shade = ({ d, o = 0.22 }: { d: string; o?: number }) => <path d={d} fill="#14284B" opacity={o} />;
const Shine = ({ cx, cy, rx, ry, r = -24, o = 0.55 }: { cx: number; cy: number; rx: number; ry: number; r?: number; o?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${r} ${cx} ${cy})`} />
);

type Draw = (a: AssetDef) => ReactElement;

const pack = (icon: ReactElement | null, body: ReactElement) => (
  <g>
    {body}
    {icon}
  </g>
);

/** Small picture of what's inside, for package labels. */
function Contents({ a, x, y, s = 1 }: { a: AssetDef; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={15} fill="#fff" />
      <g transform="translate(0 2)">
        {a.form === 'liquid' ? (
          <path d="M0 -10C6 -2 8 2 8 5a8 8 0 0 1-16 0C-8 2-6-2 0-10Z" fill={a.base} stroke={a.dark} strokeWidth={1.2} />
        ) : a.form === 'powder' ? (
          <path d="M-11 7C-7-4 -3-7 0-7S7-4 11 7Z" fill={mixColor(a.base, a.dark, a.base === '#FFFFFF' ? 0.35 : 0)} />
        ) : a.form === 'paste' ? (
          <path d="M-10 6c0-5 4-5 4-9s6-5 8-1 8 3 8 10Z" fill={a.base} stroke={a.dark} strokeWidth={1} />
        ) : (
          <>
            <Piece a={a} x={-4} y={-2} s={0.62} seed={1} />
            <Piece a={a} x={5} y={1} s={0.62} seed={2} />
            <Piece a={a} x={-1} y={5} s={0.62} seed={3} />
          </>
        )}
      </g>
    </g>
  );
}

const ART: Record<string, Draw> = {
  avocado: (a) => (
    <g>
      <path d="M-70 8C-70-24-38-44-2-43 36-42 72-24 73 4c1 28-34 44-72 42C-40 44-70 36-70 8Z" fill={a.base} />
      <Shade d="M-62 22C-40 42 40 46 70 14 70 34 36 48 0 46-38 44-64 38-62 22Z" />
      <path d="M-40-22C-22-34 14-36 34-30" stroke={a.light} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75} />
      {[[-20, -6], [2, -14], [24, -8], [44, 4], [-40, 6], [8, 8], [-8, 22], [30, 18]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.9} fill={a.light} opacity={0.55} />
      ))}
      <path d="M-70 5l-9 1" stroke="#6C4A2B" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  egg: (a) => (
    <g>
      <path d="M-52 10C-52-18-22-42 8-38 36-35 56-12 54 12 52 34 28 44 0 44-30 44-52 34-52 10Z" fill={a.base} />
      <Shade d="M-46 22C-20 42 36 40 53 10 54 34 28 45 0 44-26 44-46 38-46 22Z" o={0.12} />
      <Shine cx={-14} cy={-16} rx={17} ry={8} />
    </g>
  ),
  tomato: (a) => (
    <g>
      <path d="M-58 4C-58-24-34-40 0-38 34-40 58-24 58 4 58 32 32 46 0 46-32 46-58 32-58 4Z" fill={a.base} />
      <Shade d="M-54 18C-30 40 30 40 56 8 58 34 32 46 0 46-28 46-52 36-54 18Z" o={0.18} />
      <Shine cx={-26} cy={-14} rx={15} ry={8} />
      <path d="M0-30l-20-9 13 1-6-12 11 8 2-14 4 14 11-8-6 12 14 0-18 8Z" fill="#3F9A50" />
      <path d="M0-34v-14" stroke="#2F7C39" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  'cherry-tomato': (a) => (
    <g>
      {[[-38, 14, 25], [14, -4, 27], [44, 20, 24], [-6, 24, 25]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse rx={r} ry={r! * 0.92} fill={a.base} />
          <Shade d={`M${-r! * 0.9} ${r! * 0.3}Q0 ${r! * 1.1} ${r! * 0.95} 0Q${r! * 0.9} ${r! * 0.92} 0 ${r! * 0.92}Q${-r! * 0.7} ${r! * 0.9} ${-r! * 0.9} ${r! * 0.3}Z`} o={0.16} />
          <Shine cx={-r! * 0.35} cy={-r! * 0.35} rx={r! * 0.3} ry={r! * 0.17} />
          <path d={`M0 ${-r! * 0.86}l-9-3 5-1-2-6 6 4 6-4-2 6 6 1Z`} fill="#3F9A50" />
        </g>
      ))}
    </g>
  ),
  onion: (a) => (
    <g>
      <path d="M-58 8C-56-22-26-36 0-38 26-36 56-22 58 8 58 32 32 45 0 45-32 45-58 32-58 8Z" fill={a.base} />
      <path d="M0-38C-20-20-28 20-18 44M0-38C20-20 28 20 18 44M0-38C-40-20-52 14-40 36M0-38C40-20 52 14 40 36" stroke={a.dark} strokeWidth={2} fill="none" opacity={0.5} />
      <Shade d="M-52 22C-24 42 36 40 57 6 58 32 32 45 0 45-28 45-50 38-52 22Z" o={0.16} />
      <Shine cx={-24} cy={-10} rx={12} ry={7} o={0.5} />
      <path d="M-5-36C-4-46-10-50-8-56M4-36c0-9 6-12 4-20" stroke="#C9A66B" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  garlic: (a) => (
    <g>
      <path d="M0-44C-4-32-14-28-34-16-52-4-52 26-28 38-12 46 12 46 28 38 52 26 52-4 34-16 14-28 4-32 0-44Z" fill={a.base} stroke={a.dark} strokeWidth={1.5} />
      <path d="M-2-30C-24-8-24 24-10 42M2-30C24-8 24 24 10 42" stroke={a.dark} strokeWidth={2} fill="none" opacity={0.7} />
      <path d="M0-42l-2-14" stroke="#C9B58D" strokeWidth={6} strokeLinecap="round" />
      <path d="M-30 4C-30-6-20-12-16-12" stroke="#B995C6" strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
      <Shade d="M-30 36C0 46 40 34 46 4 52 24 40 34 28 38 12 46-12 46-30 36Z" o={0.12} />
    </g>
  ),
  banana: (a) => (
    <g>
      <path d="M-104 -14C-96 20-50 44 10 42 60 40 96 18 104-10 106-18 98-22 94-15 78 8 46 16 8 16-40 16-76 2-90-20-96-30-108-26-104-14Z" fill={a.base} />
      <path d="M-100-8C-86 24-40 46 10 42 60 40 96 18 103-8 84 26 50 34 10 34-44 34-84 18-100-8Z" fill={a.dark} opacity={0.5} />
      <path d="M-84-6C-60 18-22 26 10 26 42 26 68 20 88 4" stroke={a.light} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d="M-104-14l-5-10M102-12l6-8" stroke="#6B4A22" strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
  strawberry: (a) => (
    <g>
      {[[-30, 6, 1], [34, 8, 0.92]].map(([x, y, s], k) => (
        <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-32-16C-32-32-12-36 0-32 12-36 32-32 32-16 32 10 14 34 0 40-14 34-32 10-32-16Z" fill={a.base} />
          <Shade d="M-20 14C-6 32 22 14 31-14 32 10 14 34 0 40-10 36-18 26-20 14Z" o={0.18} />
          {[[-14, -10], [2, -14], [16, -8], [-8, 4], [8, 6], [0, 20], [-18, 2], [18, 4]].map(([a1, b1], i) => (
            <ellipse key={i} cx={a1} cy={b1} rx={1.6} ry={2.6} fill="#FFE08A" />
          ))}
          <path d="M0-30l-22-8 13-1-7-9 14 6 2-8 4 8 13-6-6 9 13 1-22 8Z" fill="#3F9A50" />
        </g>
      ))}
    </g>
  ),
  apple: (a) => (
    <g>
      <path d="M0-28C-20-42-56-34-56 2-56 30-30 47-12 45-4 44 4 44 12 45 30 47 56 30 56 2 56-34 20-42 0-28Z" fill={a.base} />
      <Shade d="M-46 24C-20 44 36 36 55 2 57 30 30 47 12 45 4 44-4 44-12 45-28 46-42 36-46 24Z" o={0.17} />
      <Shine cx={-28} cy={-10} rx={12} ry={8} />
      <path d="M0-26C0-38 4-46 10-50" stroke="#6B4A2B" strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M8-40C16-54 34-52 38-46 28-36 16-34 8-40Z" fill="#4FA552" />
    </g>
  ),
  carrot: (a) => (
    <g>
      <path d="M-108 10C-108 2-100-2-90-4L54-30C78-34 92-12 88 6 85 24 68 34 46 30L-92 18C-102 17-108 16-108 10Z" fill={a.base} />
      <path d="M-104 12L46 20C66 22 82 16 88 4 88 24 68 34 46 30L-92 18C-100 17-104 16-104 12Z" fill={a.dark} opacity={0.55} />
      {[[-60, -6, 8], [-24, -6, 14], [10, -10, 16], [44, -10, 14]].map(([x, y, h], i) => (
        <path key={i} d={`M${x} ${y}q4 ${h! / 2} 0 ${h}`} stroke={a.dark} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
      ))}
      <path d="M-70-6L40-24" stroke={a.light} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
      <path d="M84-12C98-32 116-34 120-28M88-4c16-10 30-10 34-4M86 6c14 2 24 8 26 14" stroke="#4FA552" strokeWidth={8} strokeLinecap="round" fill="none" />
    </g>
  ),
  potato: (a) => (
    <g>
      <path d="M-62 10C-64-18-34-38 0-36 38-36 66-20 64 8 62 34 30 46-4 45-38 44-60 34-62 10Z" fill={a.base} />
      <Shade d="M-56 24C-26 44 40 40 63 4 64 34 30 47-4 45-34 44-52 38-56 24Z" o={0.17} />
      {[[-26, -8], [8, -16], [30, 4], [-8, 14], [-38, 14]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={4} ry={2} fill={a.dark} opacity={0.6} />
      ))}
      <Shine cx={-24} cy={-20} rx={16} ry={6} o={0.35} />
    </g>
  ),
  'sweet-potato': (a) => (
    <g>
      <path d="M-100 12C-90-10-56-34-4-34 50-34 88-14 100 4 88 30 46 46 0 45-50 44-88 32-100 12Z" fill={a.base} />
      <Shade d="M-90 18C-50 42 50 42 98 6 86 32 46 46 0 45-44 44-78 36-90 18Z" o={0.18} />
      {[[-46, -6], [-6, -14], [34, -8], [12, 12], [-30, 18], [58, 8]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y}h12`} stroke={a.dark} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
      ))}
      <Shine cx={-34} cy={-20} rx={26} ry={5} r={-12} o={0.35} />
    </g>
  ),
  cucumber: (a) => (
    <g>
      <path d="M-106 8C-108-14-92-24-72-24L74-28C96-28 110-14 108 6 106 26 92 34 72 34L-70 36C-92 36-104 26-106 8Z" fill={a.base} />
      <Shade d="M-104 14C-92 28 86 28 108 4 108 26 92 34 72 34L-70 36C-90 36-102 28-104 14Z" o={0.2} />
      <path d="M-90-8L92-12M-96 8L98 4M-84 22L86 18" stroke={a.light} strokeWidth={3} strokeLinecap="round" opacity={0.55} strokeDasharray="18 9" />
      <Shine cx={-30} cy={-16} rx={44} ry={3.5} r={-1} o={0.4} />
    </g>
  ),
  zucchini: (a) => (
    <g>
      <path d="M-106 8C-108-12-92-22-72-22L70-30C96-32 112-14 108 6 106 26 92 34 72 34L-70 34C-92 34-104 26-106 8Z" fill={a.base} />
      <Shade d="M-104 14C-92 28 86 28 108 4 108 26 92 34 72 34L-70 34C-90 34-102 28-104 14Z" o={0.2} />
      <path d="M-84-10L88-18M-94 10L98 2" stroke={a.light} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <path d="M106-6l16-4 2 18-16 2Z" fill="#8FB765" />
    </g>
  ),
  lemon: (a) => (
    <g>
      <path d="M-70 4C-64 0-58-10-48-20-30-38 22-40 46-20 56-10 62-2 70 2 72 6 70 10 66 12 56 18 50 28 36 36 8 50-32 46-50 28-58 18-64 14-70 10-73 8-73 6-70 4Z" fill={a.base} />
      <Shade d="M-48 26C-14 40 40 30 66 8 56 18 50 28 36 36 8 50-32 46-48 26Z" o={0.15} />
      <Shine cx={-20} cy={-16} rx={17} ry={7} />
    </g>
  ),
  lime: (a) => ART.lemon!(a),
  pepper: (a) => (
    <g>
      <path d="M-52-8C-56-34-30-40-14-32-6-38 8-38 14-32 32-40 56-32 54-6 53 24 40 44 24 44 14 46 8 42 0 42-8 42-14 46-26 44-40 44-50 22-52-8Z" fill={a.base} />
      <path d="M-14-32C-20-6-18 24-14 43M14-32C20-6 18 24 14 43" stroke={a.dark} strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
      <Shade d="M-40 26C-10 44 34 36 53 0 52 26 40 44 24 44 14 46 8 42 0 42-8 42-14 46-26 44-34 44-38 36-40 26Z" o={0.17} />
      <Shine cx={-34} cy={-10} rx={6} ry={14} r={6} />
      <path d="M-14-32C-8-42 8-42 14-32 6-28-6-28-14-32Z" fill="#4FA552" />
      <path d="M0-36C0-46 6-50 12-52" stroke="#3C8437" strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>
  ),
  mushroom: (a) => (
    <g>
      <path d="M-16 4C-18 24-22 36-18 42-8 47 8 47 18 42 22 36 18 24 16 4Z" fill={a.light} stroke={a.dark} strokeWidth={1.5} />
      <path d="M-56 8C-56-22-32-40 0-40 32-40 56-22 56 8 40 16-40 16-56 8Z" fill={a.base} />
      <Shade d="M-50 6C-20 14 40 8 55-8 58 8 56 8 56 8 40 16-40 16-50 6Z" o={0.18} />
      <Shine cx={-22} cy={-20} rx={16} ry={8} />
    </g>
  ),
  broccoli: (a) => (
    <g>
      <path d="M-16 8C-14 26-20 38-18 44H18C20 38 14 26 16 8Z" fill={a.flesh} />
      <path d="M4 10c4 14 2 26 8 34h6c2-6-4-18-2-34Z" fill="#14284B" opacity={0.12} />
      {[[-36, 0, 22], [36, 0, 22], [-18, -20, 24], [18, -20, 24], [0, -2, 26], [0, -30, 18]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? mixColor(a.base, a.dark, 0.25) : a.base} />
      ))}
      {[[-40, -8], [-22, -30], [4, -38], [24, -26], [40, -8], [-6, -10], [12, -6], [-24, -6]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill={a.light} opacity={0.65} />
      ))}
    </g>
  ),
  cauliflower: (a) => (
    <g>
      <path d="M-58 22C-66-4-50-22-40-24-30 10-10 30 0 44-28 46-50 40-58 22ZM58 22C66-4 50-22 40-24 30 10 10 30 0 44 28 46 50 40 58 22Z" fill="#7DB86D" />
      {[[-30, 2, 22], [30, 2, 22], [-16, -20, 22], [16, -20, 22], [0, 4, 26], [0, -28, 16]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#EFE6CF' : a.base} />
      ))}
      {[[-32, -8], [-18, -28], [4, -34], [20, -22], [34, -6], [-4, -8]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#fff" opacity={0.8} />
      ))}
    </g>
  ),
  celery: (a) => (
    <g>
      {[-14, 6].map((y, i) => (
        <g key={i} transform={`translate(0 ${y})`}>
          <path d="M-104-2C-104-12-96-14-84-14L70-16C90-16 92 14 70 14L-84 14C-96 14-104 8-104-2Z" fill={i ? a.base : mixColor(a.base, a.dark, 0.3)} />
          <path d="M-92-4L66-6M-92 5L66 3" stroke={a.light} strokeWidth={2.5} opacity={0.7} strokeLinecap="round" />
        </g>
      ))}
      <path d="M74-18C92-44 112-38 112-26 122-24 122-8 110-8 112 8 94 14 78 4Z" fill="#5E9646" />
    </g>
  ),
  'green-onion': (a) => (
    <g>
      {[-16, 0, 16].map((y, i) => (
        <g key={i} transform={`translate(${i * 4} ${y})`}>
          <path d="M-106 0C-106-7-98-8-90-7L-20-6V6L-90 7C-98 8-106 7-106 0Z" fill="#F2F7E4" />
          <path d="M-24-6L60-8 104-16 70 0 106 12 60 8-24 6Z" fill={i === 1 ? a.base : a.dark} />
          <path d="M-20-2L60-3" stroke={a.light} strokeWidth={2} opacity={0.7} />
        </g>
      ))}
    </g>
  ),
  'green-beans': (a) => (
    <g>
      {[-22, -8, 6, 20, 32].map((y, i) => (
        <path key={i} d={`M${-76 + (i % 2) * 12} ${y}C-30 ${y - 12} 30 ${y - 10} ${74 + (i % 2) * 8} ${y + 2}`} stroke={i % 2 ? a.dark : a.base} strokeWidth={12} strokeLinecap="round" fill="none" />
      ))}
    </g>
  ),
  ginger: (a) => (
    <g>
      <path d="M-60 12C-64-8-44-16-30-10-34-32-10-42 2-26 8-14 10-12 22-16 36-38 58-26 50-6 64 0 66 22 48 26 40 44 14 46 0 36-14 48-56 42-60 12Z" fill={a.base} />
      <path d="M-34-8C-30 4-34 16-30 26M20-14c6 12 0 26 6 34M0-22c6 6 2 12 6 18" stroke={a.dark} strokeWidth={2.5} fill="none" opacity={0.65} strokeLinecap="round" />
      <Shade d="M-54 22C-20 40 34 34 54 10 54 24 40 44 14 46 0 36-14 48-50 40-54 22Z" o={0.14} />
    </g>
  ),
  pear: (a) => (
    <g>
      <path d="M64 4C64 32 40 45 14 44-14 43-32 28-56 24-76 20-76-8-56-12-32-16-16-34 12-36 42-38 64-22 64 4Z" fill={a.base} />
      <Shade d="M-50 22C-10 30 40 40 63 2 64 32 40 45 14 44-12 43-30 30-50 22Z" o={0.15} />
      <Shine cx={14} cy={-18} rx={18} ry={7} />
      <path d="M-70 6C-80 6-86 0-90-6" stroke="#6B4A2B" strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
  ),
  mango: (a) => (
    <g>
      <path d="M-62 8C-64-20-30-40 8-38 46-36 66-12 62 10 58 34 26 46-8 45-40 44-60 32-62 8Z" fill={a.base} />
      <path d="M8-38C46-36 66-12 62 10 58 30 36 42 8 45 34 20 34-14 8-38Z" fill={a.dark} opacity={0.55} />
      <Shine cx={-24} cy={-14} rx={18} ry={8} />
    </g>
  ),
  pineapple: (a) => (
    <g>
      <path d="M-40 8C-40-16-20-26 0-26S40-16 40 8 20 46 0 46-40 32-40 8Z" fill={a.base} />
      <path d="M-34-8L20 42M-20-20L36 26M34-8L-20 42M20-20L-36 26" stroke={a.dark} strokeWidth={2.5} opacity={0.7} />
      <path d="M0-24C-22-30-30-46-30-54-18-46-14-40-10-36-12-50-6-58 0-62 6-58 12-50 10-36 14-40 18-46 30-54 30-46 22-30 0-24Z" fill="#4FA552" />
    </g>
  ),
  grapes: (a) => (
    <g>
      {[[-28, -14], [0, -18], [28, -14], [-16, 4], [14, 4], [0, 24], [-34, 8], [34, 8], [-14, 28]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={17} fill={i % 2 ? a.base : mixColor(a.base, a.dark, 0.25)} />
          <Shine cx={x! - 5} cy={y! - 6} rx={5} ry={3} />
        </g>
      ))}
      <path d="M0-30C0-42 6-50 14-52" stroke="#6B4A2B" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  ),
  berry: (a) => (
    <g>
      {[[-36, 16], [-8, 22], [22, 18], [44, 22], [-22, -4], [8, -4], [32, -2], [-4, -24]].map(([x, y], i) => (
        <Piece key={i} a={a} x={x!} y={y!} s={1.9} seed={i + 1} />
      ))}
    </g>
  ),
  leafy: (a) => (
    <g>
      {[[-44, 8, -38], [-20, -8, -18], [4, -14, 4], [28, -6, 24], [48, 10, 42], [-8, 14, -8], [18, 16, 14]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 34C-26 20-30-12 0-36 30-12 26 20 0 34Z" fill={i % 2 ? a.base : a.dark} />
          <path d="M0 32V-26M0 12l-12-10M0 12l12-10M0-4l-10-8M0-4l10-8" stroke={a.light} strokeWidth={2.2} fill="none" opacity={0.75} strokeLinecap="round" />
        </g>
      ))}
    </g>
  ),
  herb: (a) => (
    <g>
      {[-24, -4, 18].map((x, k) => (
        <g key={k} transform={`translate(${x} 6) rotate(${(k - 1) * 14})`}>
          <path d="M0 38C0 14 0-10 0-30" stroke={a.dark} strokeWidth={4} strokeLinecap="round" />
          {[[-14, -8, -40], [14, -14, 40], [-12, 10, -50], [12, 6, 50], [0, -32, 0]].map(([dx, dy, r], i) => (
            <path key={i} d="M0 10C-13 4-13-10 0-18 13-10 13 4 0 10Z" fill={i % 2 ? a.base : mixColor(a.base, a.light, 0.35)} transform={`translate(${dx} ${dy}) rotate(${r})`} />
          ))}
        </g>
      ))}
    </g>
  ),
  chicken: (a) => (
    <g>
      <path d="M-78 8C-76-20-40-34-4-34 36-36 74-26 80-2 84 20 58 34 20 40-14 46-78 44-78 8Z" fill={a.base} />
      <path d="M-70 22C-30 40 40 36 80 4 80 24 56 34 20 40-12 45-62 44-70 22Z" fill={a.dark} opacity={0.55} />
      <path d="M-50-8C-20-22 20-24 50-14M-54 8C-20-6 20-8 54 0" stroke={a.light} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  salmon: (a) => (
    <g>
      <path d="M-86-4C-70-28 50-36 84-22 94-14 92 10 80 22 44 38-58 42-82 30-94 22-94 8-86-4Z" fill={a.base} />
      <path d="M-82 30C-58 42 44 38 80 22 84 18 88 12 90 4 50 24-50 30-90 14-90 22-88 27-82 30Z" fill="#9AA7B8" />
      <path d="M-60-18C-52-6-54 8-60 20M-28-24C-18-10-20 8-28 24M6-28C16-12 14 8 4 26M40-28C50-12 48 4 38 20" stroke={a.light} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  cod: (a) => (
    <g>
      <path d="M-86-2C-70-26 50-34 84-20 94-12 92 10 80 22 44 38-58 42-82 30-94 22-94 8-86-2Z" fill={a.base} stroke={a.dark} strokeWidth={2} />
      <path d="M-58-16C-50-4-52 8-58 20M-26-22C-16-8-18 8-26 24M8-26C18-10 16 8 6 26M42-26C52-10 50 4 40 20" stroke={a.dark} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  ),
  mince: (a) => (
    <g>
      <path d="M-70 30C-72 4-46-26 0-28 46-26 72 4 70 30 60 46-60 46-70 30Z" fill={mixColor(a.base, a.dark, 0.35)} />
      {Array.from({ length: 34 }, (_, i) => {
        const r = rand(i + 3);
        const y = -20 + r() * 56;
        const w = 62 - Math.abs(y - 22) * 0.5;
        const x = (r() * 2 - 1) * w;
        return <path key={i} d={`M${x - 8} ${y}q4-5 8 0t8 0`} stroke={i % 3 ? a.base : a.light} strokeWidth={7} strokeLinecap="round" fill="none" />;
      })}
    </g>
  ),
  butter: (a) => (
    <g>
      <path d="M-72-8L-44-30H74L50-8Z" fill={a.light} />
      <path d="M-72-8H50V40H-72Z" fill={a.base} />
      <path d="M50-8L74-30V18L50 40Z" fill={a.dark} />
      <path d="M-52-8V40M-32-8V40" stroke={a.dark} strokeWidth={1.5} opacity={0.45} />
      <path d="M0-8H50V40H0Z" fill="#E8F1FD" />
      <path d="M50-8L74-30V18L50 40Z" fill="#C6DAF4" />
      <path d="M0-8L26-30H74L50-8Z" fill="#fff" />
    </g>
  ),
  cheese: (a) => (
    <g>
      <path d="M-74 10L40-34 78-6 78 34H-74Z" fill={a.base} />
      <path d="M-74 10L40-34 78-6Z" fill={a.light} />
      <path d="M-74 10H78V38H-74Z" fill={a.base} />
      <path d="M-74 30H78V40H-74Z" fill={a.dark} opacity={0.6} />
      {[[-30, 22, 8], [12, 18, 6], [48, 26, 9], [20, -8, 6]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r! * 0.8} fill={a.dark} opacity={0.6} />
      ))}
    </g>
  ),
  mozzarella: (a) => (
    <g>
      <ellipse cx={0} cy={6} rx={56} ry={40} fill={a.base} stroke={a.dark} strokeWidth={2} />
      <Shade d="M-48 20C-20 42 40 34 56 4 58 32 30 46 0 46-24 46-44 36-48 20Z" o={0.1} />
      <path d="M-34-4C-20-16 4-18 18-12" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>
  ),
  block: (a) => (
    <g>
      <path d="M-66-10L-40-34H70L46-10Z" fill={a.light} stroke={a.dark} strokeWidth={1.2} />
      <path d="M-66-10H46V42H-66Z" fill={a.base} stroke={a.dark} strokeWidth={1.2} />
      <path d="M46-10L70-34V16L46 42Z" fill={a.dark} />
      {[[-44, 8], [-20, 24], [6, 6], [26, 28], [-52, 32]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.2} fill={a.dark} opacity={0.6} />
      ))}
    </g>
  ),
  chocolate: (a) => (
    <g>
      <path d="M-76 0L-50-30H78L56 0Z" fill={a.base} />
      <path d="M-76 0H56V16H-76Z" fill={a.dark} />
      <path d="M56 0L78-30V-14L56 16Z" fill="#2C1710" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M${-68 + i * 31} -4L${-57 + i * 31} -15H${-30 + i * 31}L${-41 + i * 31} -4Z`} fill={a.light} opacity={0.75} />
          <path d={`M${-54 + i * 31} -18L${-45 + i * 31} -27H${-18 + i * 31}L${-27 + i * 31} -18Z`} fill={a.light} opacity={0.55} />
        </g>
      ))}
    </g>
  ),
  bread: (a) => (
    <g>
      <path d="M-58 12C-70-2-64-34-36-34H36C64-34 70-2 58 12V40C58 45 54 46 50 46H-50C-54 46-58 45-58 40Z" fill={a.base} />
      <path d="M-48 12C-58 0-52-24-32-24H32C52-24 58 0 48 12V36H-48Z" fill={a.flesh} />
      {[[-24, -4], [4, -12], [24, 4], [-8, 16], [-34, 22], [30, 24], [10, 28]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={3.4} ry={2.4} fill={a.dark} opacity={0.3} />
      ))}
    </g>
  ),
  tortilla: (a) => (
    <g>
      <ellipse cx={0} cy={14} rx={92} ry={36} fill={a.dark} />
      <ellipse cx={0} cy={9} rx={92} ry={36} fill={a.base} />
      <ellipse cx={0} cy={8} rx={82} ry={30} fill={a.light} opacity={0.6} />
      {[[-44, 2], [-14, 18], [20, -4], [46, 14], [4, 6], [-60, 14], [30, 24]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={7} ry={3} fill={a.dark} opacity={0.45} />
      ))}
    </g>
  ),
  pita: (a) => (
    <g>
      <path d="M-84 16C-84-8-48-24 0-24S84-8 84 16C84 34 46 44 0 44S-84 34-84 16Z" fill={a.base} />
      <path d="M-84 18C-70 34-34 38 0 38S70 34 84 18C84 34 46 44 0 44S-84 36-84 18Z" fill={a.dark} opacity={0.6} />
      {[[-34, 2], [0, -8], [34, 4], [10, 14], [-14, 18]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={11} ry={4.5} fill={a.dark} opacity={0.4} />
      ))}
    </g>
  ),
  bun: (a) => (
    <g>
      <path d="M-62 26H62C62 40 52 46 40 46H-40C-52 46-62 40-62 26Z" fill={a.flesh} />
      <path d="M-62 34C-40 40 40 40 62 34 60 42 52 46 40 46H-40C-52 46-60 42-62 34Z" fill={a.dark} opacity={0.4} />
      <path d="M-66 24C-66-14-36-36 0-36S66-14 66 24C40 32-40 32-66 24Z" fill={a.base} />
      <Shade d="M-60 22C-20 30 46 20 64 0 66 12 66 24 66 24 40 32-40 32-60 22Z" o={0.15} />
      {[[-26, -14], [0, -24], [26, -14], [-12, -2], [16, 0], [-40, 4], [42, 4]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={4} ry={2.4} fill="#FFF1CF" />
      ))}
    </g>
  ),
  bits: (a) => (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const r = rand(i + 11);
        const row = Math.floor(i / 6);
        return <Piece key={i} a={a} x={-46 + (i % 6) * 18 + row * 9 + r() * 6} y={32 - row * 18 + r() * 5} s={1.35} seed={i} />;
      })}
    </g>
  ),
  pasta: (a) =>
    a.piece === 'noodle' ? (
      <g>
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M-86 ${-18 + i * 4.4}L86 ${-22 + i * 5}`} stroke={i % 3 ? a.base : a.light} strokeWidth={4} strokeLinecap="round" />
        ))}
        <path d="M-12-26C-18 0-18 22-12 44h24c-6-22-6-46 0-70Z" fill="#2F6FE4" />
      </g>
    ) : (
      ART.bits!(a)
    ),

  // Packages: label shows what's inside.
  carton: (a) =>
    pack(<Contents a={a} x={-4} y={14} s={1.15} />, (
      <g>
        <path d="M-34-26L-22-58H22L34-26V46H-34Z" fill="#fff" stroke="#C6DAF4" strokeWidth={2} />
        <path d="M34-26L22-58h10L48-30V36L34 46Z" fill="#D5E4F7" />
        <path d="M-34-26H34V-8H-34Z" fill={a.base === '#FFFFFF' ? '#4C8DF6' : mixColor(a.base, a.dark, 0.35)} />
        <path d="M-34 34H34V46H-34Z" fill={a.base === '#FFFFFF' ? '#2F6FE4' : a.dark} />
        <path d="M-22-58H22V-68H-22Z" fill="#E8F1FD" />
      </g>
    )),
  bottle: (a) =>
    pack(<Contents a={a} x={0} y={18} s={0.95} />, (
      <g>
        <path d="M-11-62H11V-40C11-30 28-26 28-8V38C28 44 24 46 20 46H-20C-24 46-28 44-28 38V-8C-28-26-11-30-11-40Z" fill={a.base} opacity={0.95} />
        <path d="M-11-40C-11-30-28-26-28-8V38C-28 44-24 46-20 46H-10C-18 40-16 0-14-8-10-22-2-30-3-44Z" fill="#fff" opacity={0.35} />
        <path d="M18-22C26-18 28-14 28-8V38C28 44 24 46 20 46H12C20 34 22 4 18-22Z" fill={a.dark} opacity={0.6} />
        <rect x={-13} y={-74} width={26} height={16} rx={4} fill="#2F6FE4" />
      </g>
    )),
  jar: (a) =>
    pack(<Contents a={a} x={0} y={8} s={1.05} />, (
      <g>
        <path d="M-42-26C-42-32-36-34-30-34H30C36-34 42-32 42-26V36C42 44 38 46 32 46H-32C-38 46-42 44-42 36Z" fill={a.base} />
        <path d="M22-34H30C36-34 42-32 42-26V36C42 44 38 46 32 46H20C30 30 30-14 22-34Z" fill={a.dark} opacity={0.55} />
        <path d="M-32-26V34" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
        <rect x={-38} y={-52} width={76} height={20} rx={5} fill="#2F6FE4" />
        <rect x={-38} y={-40} width={76} height={8} rx={4} fill="#255DCC" />
      </g>
    )),
  can: (a) =>
    pack(<Contents a={a} x={0} y={4} s={1.2} />, (
      <g>
        <path d="M-40-34V32C-40 42-22 47 0 47S40 42 40 32V-34Z" fill={mixColor(a.base, a.dark, 0.2)} />
        <path d="M16-34H40V32C40 40 30 44 18 46Z" fill="#14284B" opacity={0.16} />
        <path d="M-40 24C-40 34-22 39 0 39S40 34 40 24V32C40 42-22 47 0 47-22 47-40 42-40 32Z" fill="#B7C6DA" />
        <ellipse cx={0} cy={-34} rx={40} ry={13} fill="#E6EEF8" stroke="#B7C6DA" strokeWidth={3} />
        <ellipse cx={0} cy={-34} rx={30} ry={9} fill="none" stroke="#C9D6E8" strokeWidth={2} />
      </g>
    )),
  tub: (a) =>
    pack(<Contents a={a} x={0} y={16} s={1.1} />, (
      <g>
        <path d="M-52-18L-42 40C-40 45-36 46-30 46H30C36 46 40 45 42 40L52-18Z" fill="#fff" stroke="#C6DAF4" strokeWidth={2} />
        <path d="M30-18H52L42 40C40 45 36 46 30 46H20Z" fill="#D5E4F7" />
        <ellipse cx={0} cy={-20} rx={56} ry={15} fill="#2F6FE4" />
        <ellipse cx={0} cy={-24} rx={56} ry={15} fill="#4C8DF6" />
        <ellipse cx={0} cy={-24} rx={44} ry={10} fill="none" stroke="#7FB0FA" strokeWidth={2} />
      </g>
    )),
  bag: (a) =>
    pack(<Contents a={a} x={0} y={14} s={1.3} />, (
      <g>
        <path d="M-44-36L-48 38C-48 44-44 46-38 46H38C44 46 48 44 48 38L44-36Z" fill="#E9D6B4" />
        <path d="M26-36H44L48 38C48 44 44 46 38 46H24Z" fill="#CDB48A" />
        <path d="M-44-36L-38-52H38L44-36Z" fill="#F6E9D0" />
        <path d="M-46-6H46" stroke="#2F6FE4" strokeWidth={7} />
        <path d="M-47 36H47" stroke="#2F6FE4" strokeWidth={5} />
      </g>
    )),
  shaker: (a) =>
    pack(null, (
      <g>
        <path d="M-26-22V36C-26 44-20 46-14 46H14C20 46 26 44 26 36V-22Z" fill="#EAF3FE" stroke="#BCD4F2" strokeWidth={2} />
        <path d="M-24-4V35C-24 42-20 44-14 44H14C20 44 24 42 24 35V-4C10 2-10-8-24-4Z" fill={mixColor(a.base, a.dark, a.base === '#FFFFFF' ? 0.18 : 0)} />
        <path d="M-18-16V34" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        <path d="M-28-22C-28-42-16-50 0-50S28-42 28-22Z" fill="#2F6FE4" />
        {[-10, 0, 10].map((x) => (
          <circle key={x} cx={x} cy={-40 + Math.abs(x) * 0.3} r={2.2} fill="#fff" />
        ))}
      </g>
    )),
};

/** Cut faces for foods that are shown halved. */
const HALF: Record<string, Draw> = {
  avocado: (a) => (
    <g>
      <path d="M-70 8C-70-24-38-44-2-43 36-42 72-24 73 4c1 28-34 44-72 42C-40 44-70 36-70 8Z" fill={a.base} />
      <path d="M-62 8C-62-20-34-37-2-36 32-36 64-20 65 4c1 24-30 37-64 35C-36 38-62 32-62 8Z" fill="#8FB84A" />
      <path d="M-56 8C-56-16-32-32-2-31 28-31 58-18 59 4c0 20-28 32-58 30C-34 33-56 28-56 8Z" fill={a.flesh} />
      <circle cx={22} cy={4} r={20} fill="#8A5A34" />
      <circle cx={22} cy={4} r={20} fill="#14284B" opacity={0.12} />
      <ellipse cx={15} cy={-4} rx={7} ry={5} fill="#B98355" />
    </g>
  ),
  tomato: (a) => (
    <g>
      <ellipse cx={0} cy={6} rx={58} ry={40} fill={a.dark} />
      <ellipse cx={0} cy={4} rx={54} ry={36} fill={a.flesh} />
      {[-34, 0, 34].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={4 + (i === 1 ? -12 : 4)} rx={13} ry={10} fill="#FFB199" />
          <ellipse cx={x - 3} cy={4 + (i === 1 ? -12 : 4)} rx={2} ry={3} fill="#FFE4A8" />
          <ellipse cx={x + 4} cy={6 + (i === 1 ? -12 : 4)} rx={2} ry={3} fill="#FFE4A8" />
        </g>
      ))}
    </g>
  ),
  onion: (a) => (
    <g>
      <ellipse cx={0} cy={8} rx={58} ry={38} fill={a.base} />
      {[50, 40, 30, 20, 10].map((r, i) => (
        <ellipse key={r} cx={0} cy={8} rx={r} ry={r * 0.64} fill={i % 2 ? '#F9EEF8' : '#EBD3E8'} />
      ))}
    </g>
  ),
  citrus: (a) => (
    <g>
      <ellipse cx={0} cy={6} rx={50} ry={40} fill={a.base} />
      <ellipse cx={0} cy={5} rx={43} ry={34} fill="#FFFDF0" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M0 0L-12-28Q0-35 12-28Z" fill={mixColor(a.base, a.light, 0.45)} transform={`translate(0 5) scale(1 .8) rotate(${i * 45})`} />
      ))}
    </g>
  ),
  pome: (a) => (
    <g>
      <path d="M0-28C-20-40-54-32-54 4-54 30-28 46 0 44 28 46 54 30 54 4 54-32 20-40 0-28Z" fill={a.base} />
      <path d="M0-22C-18-32-47-26-47 4-47 26-24 39 0 38 24 39 47 26 47 4 47-26 18-32 0-22Z" fill={a.flesh} />
      <path d="M0-8C-14-4-16 14 0 24 16 14 14-4 0-8Z" fill="#F1DDA4" />
      <ellipse cx={-5} cy={8} rx={3} ry={6} fill="#6B4022" />
      <ellipse cx={5} cy={8} rx={3} ry={6} fill="#6B4022" />
    </g>
  ),
  long: (a) => (
    <g>
      <path d="M-100 12C-90-10-56-30-4-30 50-30 88-12 100 6 88 30 46 44 0 43-50 42-88 32-100 12Z" fill={a.base} />
      <path d="M-90 12C-80-6-52-23-4-23 46-23 80-8 90 6 80 24 42 36 0 35-46 34-80 28-90 12Z" fill={a.flesh} />
    </g>
  ),
  generic: (a) => (
    <g>
      <ellipse cx={0} cy={6} rx={50} ry={36} fill={a.base} />
      <ellipse cx={0} cy={4} rx={44} ry={30} fill={a.flesh ?? a.light} />
    </g>
  ),
};
const HALF_FOR: Record<string, string> = { avocado: 'avocado', tomato: 'tomato', onion: 'onion', lemon: 'citrus', lime: 'citrus', apple: 'pome', pear: 'pome', 'sweet-potato': 'long', potato: 'generic', 'cherry-tomato': 'tomato' };

/** One cut piece, pebble, leaf or grain. Lies flat around (x, y). */
export function Piece({ a, x, y, s = 1, seed = 0, cook = 0, kind }: { a: AssetDef; x: number; y: number; s?: number; seed?: number; cook?: number; kind?: PieceId }) {
  const r = rand(seed * 7 + 5);
  const rot = (r() * 2 - 1) * 28;
  const f = cook && a.cooked ? mixColor(a.flesh ?? a.base, a.cooked, cook) : a.flesh ?? a.base;
  const skin = cook && a.cooked ? mixColor(a.base, a.cooked, cook * 0.8) : a.base;
  const dark = mixColor(a.dark, '#5A3A1E', cook * 0.25);
  const k = kind ?? a.piece;
  let body: ReactElement;
  switch (k) {
    case 'disc':
      body = (
        <g>
          <ellipse cx={0} cy={3.5} rx={15} ry={9} fill={dark} />
          <ellipse cx={0} cy={0} rx={15} ry={9} fill={skin} />
          <ellipse cx={0} cy={0} rx={12.4} ry={7.2} fill={f} />
          {a.art === 'cucumber' || a.art === 'zucchini' ? (
            [-5, 0, 5].map((q) => <ellipse key={q} cx={q} cy={q === 0 ? -2 : 1.5} rx={1.5} ry={2.2} fill="#fff" opacity={0.85} />)
          ) : a.art === 'carrot' ? (
            <ellipse cx={0} cy={0} rx={5} ry={3} fill={a.light} />
          ) : a.art === 'banana' ? (
            [-3, 0, 3].map((q) => <circle key={q} cx={q} cy={q === 0 ? -2 : 1} r={1} fill="#B98A4A" />)
          ) : null}
        </g>
      );
      break;
    case 'cube':
      body = (
        <g>
          <path d="M-8-4L0-9 9-5 1 0Z" fill={mixColor(f, '#FFFFFF', 0.35)} />
          <path d="M-8-4L1 0V10L-8 5Z" fill={f} />
          <path d="M1 0L9-5V5L1 10Z" fill={seed % 3 === 0 ? skin : mixColor(f, dark, 0.28)} />
        </g>
      );
      break;
    case 'strand':
      body = <path d={`M-9 ${r() * 4}q5-6 9 0t9 ${-r() * 3}`} stroke={seed % 2 ? f : mixColor(f, dark, 0.2)} strokeWidth={3.4} strokeLinecap="round" fill="none" />;
      break;
    case 'noodle':
      body = <path d="M-20 4C-10-10 4 10 20-4" stroke={seed % 2 ? f : a.light} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      break;
    case 'stick':
      body = (
        <g>
          <path d="M-20-2L-16-6 22-6 18-2Z" fill={mixColor(f, '#FFFFFF', 0.3)} />
          <path d="M-20-2H18V4H-20Z" fill={seed % 2 ? f : skin} />
          <path d="M18-2L22-6V0L18 4Z" fill={dark} />
        </g>
      );
      break;
    case 'wedge':
      body = (
        <g>
          <path d="M-18 4C-10-12 10-12 18 4 8 10-8 10-18 4Z" fill={skin} />
          <path d="M-16 3C-9-9 9-9 16 3 7 7-7 7-16 3Z" fill={f} />
        </g>
      );
      break;
    case 'leaf':
      body = (
        <g>
          <path d="M-15 2C-8-10 8-11 16-2 8 9-8 10-15 2Z" fill={cook ? skin : seed % 2 ? a.base : a.dark} />
          <path d="M-13 2L12-1" stroke={a.light} strokeWidth={1.4} opacity={0.8} />
        </g>
      );
      break;
    case 'bean':
      body = (
        <g>
          <path d="M-9 1C-9-6-2-8 3-6 9-4 10 2 7 5 3 8-3 4-5 5-8 6-9 4-9 1Z" fill={seed % 3 ? skin : mixColor(skin, dark, 0.2)} />
          <ellipse cx={-2} cy={-3} rx={3} ry={1.6} fill={a.light} opacity={0.8} />
        </g>
      );
      break;
    case 'grain':
      body = <ellipse cx={0} cy={0} rx={5} ry={2.6} fill={seed % 3 ? skin : mixColor(skin, dark, 0.35)} />;
      break;
    case 'kernel':
      body = (
        <g>
          <path d="M-5 3C-6-4-2-6 0-6S6-4 5 3C3 6-3 6-5 3Z" fill={seed % 3 ? skin : mixColor(skin, dark, 0.3)} />
          <ellipse cx={-1} cy={-2} rx={1.8} ry={1.4} fill={a.light} />
        </g>
      );
      break;
    case 'berry':
      body = (
        <g>
          <circle r={8} fill={seed % 3 ? skin : mixColor(skin, dark, 0.22)} />
          <path d="M-7 3A8 8 0 0 0 8 0 8 8 0 0 1-7 3Z" fill={dark} opacity={0.5} />
          {a.id === 'raspberries' ? (
            [[-3, -3], [3, -3], [0, 1], [-4, 2], [4, 2]].map(([p, q], i) => <circle key={i} cx={p} cy={q} r={2.3} fill={a.light} opacity={0.55} />)
          ) : a.id === 'blueberries' ? (
            <path d="M0-6l2 2 3-1-1 3 2 2-3 0-2 2-1-3-3-1 2-2Z" fill={a.dark} opacity={0.7} />
          ) : a.id === 'olives' ? (
            <ellipse cx={0} cy={0} rx={2.6} ry={2.2} fill="#8C7A93" />
          ) : (
            <ellipse cx={-2.6} cy={-3} rx={2.6} ry={1.7} fill="#fff" opacity={0.6} />
          )}
        </g>
      );
      break;
    case 'flake':
      body = <path d="M-8 0C-7-5 2-6 8-2 8 3 0 6-5 4-8 3-9 2-8 0Z" fill={seed % 3 ? skin : mixColor(skin, dark, 0.25)} />;
      break;
    case 'nut':
      body = (
        <g>
          <path d="M-10 1C-11-6-4-9 1-7 8-8 11-1 8 4 3 9-8 8-10 1Z" fill={skin} />
          <path d="M-7 0C-3-4 0 2 4-3M-4 4c3-3 5 0 8-2" stroke={dark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </g>
      );
      break;
    case 'floret':
      body = (
        <g>
          {a.id === 'popcorn' ? null : <path d="M-4 2L-3 12H4L5 2Z" fill={a.id === 'cauliflower' ? '#EFE6CF' : a.flesh} />}
          {[[-7, 0, 6], [7, 0, 6], [0, -5, 8], [0, 2, 6]].map(([p, q, c], i) => (
            <circle key={i} cx={p} cy={q} r={c} fill={i % 2 ? mixColor(skin, dark, 0.2) : skin} />
          ))}
          <circle cx={-3} cy={-7} r={2.4} fill={a.light} opacity={0.8} />
        </g>
      );
      break;
    case 'tube':
      body = (
        <g>
          <path d="M-11-3C-4-9 6-8 11-1L8 5C4 0-4-1-8 4Z" fill={seed % 3 ? skin : mixColor(skin, dark, 0.18)} />
          <ellipse cx={9.5} cy={2} rx={2.2} ry={3.4} fill={dark} />
        </g>
      );
      break;
    case 'chunk':
      body = (
        <g>
          <path d="M-13 2C-13-8-4-11 3-9 11-8 14-1 12 5 7 10-11 10-13 2Z" fill={mixColor(f, dark, 0.22)} />
          <path d="M-12 0C-12-8-4-11 3-9 10-8 13-2 11 2 6 6-10 7-12 0Z" fill={f} />
        </g>
      );
      break;
    default: // bit
      body = <path d="M-7 2L-4-5 4-4 7 1 2 5Z" fill={seed % 3 === 0 ? skin : seed % 3 === 1 ? f : mixColor(f, dark, 0.18)} />;
  }
  // Near-white foods get a thin outline so they read on pale backgrounds.
  const pale = parseInt(f.slice(1, 3), 16) > 238 && parseInt(f.slice(3, 5), 16) > 230 && parseInt(f.slice(5, 7), 16) > 200;
  return (
    <g transform={`translate(${x} ${y}) rotate(${k === 'cube' || k === 'floret' ? rot * 0.3 : rot}) scale(${s})`} {...(pale && k !== 'strand' ? { stroke: a.dark, strokeWidth: 1 } : {})}>
      {body}
    </g>
  );
}

/** The piece a food turns into for a state ("diced" cubes, "sliced" discs, "grated" shreds). */
export function pieceFor(a: AssetDef, state: StateId, cut?: string): PieceId {
  if (state === 'diced') return 'cube';
  if (state === 'chopped') return a.form === 'leaf' ? 'bit' : a.piece === 'nut' ? 'nut' : a.form === 'protein' ? 'cube' : 'bit';
  if (state === 'grated') return 'strand';
  if (state === 'sliced') {
    if (cut === 'sticks') return 'stick';
    if (cut === 'wedges') return 'wedge';
    if (cut === 'chunks') return a.piece;
    if (a.piece === 'floret') return 'floret';
    if (['pepper', 'onion', 'chicken'].includes(a.art)) return 'stick';
    if (['avocado', 'apple', 'strawberry', 'mushroom', 'pear', 'potato', 'sweet-potato'].includes(a.art)) return 'wedge';
    return 'disc';
  }
  if (a.form === 'egg') return 'chunk';
  return a.piece;
}

/** A whole (or halved) food. */
export function Whole({ a, half, x = 0, y = 0, s = 1, rot = 0 }: { a: AssetDef; half?: boolean; x?: number; y?: number; s?: number; rot?: number }) {
  const draw = half ? HALF[HALF_FOR[a.art] ?? 'generic']! : ART[a.art] ?? ART.bits!;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{draw(a)}</g>;
}

export const hasWholeArt = (a: AssetDef) => !!ART[a.art];
export const ART_IDS = Object.keys(ART);
