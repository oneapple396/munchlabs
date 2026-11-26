import type { ReactElement } from 'react';
import { Lit, Shine, circle, oval, rnd, rrect } from './Lit';

/** More foods, drawn with the same rules as foodArt.tsx: 0–100 box, resting near y = 90, light from the top left. */
const Leaf = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0C4-10 16-13 24-9 21 0 10 6 0 0Z" fill="#4FAF55" />
    <path d="M0 0C8 3 18 0 24-9 14-5 6-3 0 0Z" fill="#358A41" />
  </g>
);

const Bowl = ({ fill, shade, inside, children }: { fill: string; shade: string; inside: string; children?: React.ReactNode }) => (
  <g>
    <Lit d="M8 48C8 76 26 90 50 90S92 76 92 48Z" fill={fill} shade={shade} shift={7} />
    <path d="M36 88h28l-3 6H39Z" fill={shade} />
    <ellipse cx={50} cy={48} rx={42} ry={16} fill={shade} />
    <ellipse cx={50} cy={47} rx={42} ry={16} fill="#fff" opacity={0.85} />
    <ellipse cx={50} cy={48} rx={37} ry={13} fill={inside} />
    {children}
  </g>
);

/** A drink in a clear glass or a printed cup. */
const Glass = ({ liquid, dark, bubbles }: { liquid: string; dark: string; bubbles?: boolean }) => (
  <g>
    <path d="M26 14h48l-6 70a7 7 0 0 1-7 6H39a7 7 0 0 1-7-6Z" fill="#DCEBFA" />
    <path d="M28.4 30h43.2l-4.8 53a5 5 0 0 1-5 4H38.2a5 5 0 0 1-5-4Z" fill={liquid} />
    <path d="M62 30h9.6l-4.8 53a5 5 0 0 1-5 4h-5Z" fill={dark} />
    <ellipse cx={50} cy={30} rx={21.6} ry={4.5} fill={dark} />
    <ellipse cx={50} cy={29.6} rx={20} ry={3.6} fill={liquid} />
    <ellipse cx={50} cy={14} rx={24} ry={4.5} fill="none" stroke="#A9CBEF" strokeWidth={2.5} />
    <path d="M34 24l4.6 52" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    {bubbles && [[44, 50, 2.5], [56, 62, 2], [48, 72, 2.5], [58, 44, 1.8], [42, 64, 1.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.55} />)}
  </g>
);

export const ART2: Record<string, () => ReactElement> = {
  watermelon: () => (
    <g>
      <path d="M8 40A42 42 0 0 0 92 40Z" fill="#2E8B47" />
      <path d="M12 40A38 38 0 0 0 88 40Z" fill="#B8E3A2" />
      <path d="M16 40A34 34 0 0 0 84 40Z" fill="#F2504F" />
      <path d="M60 40A34 34 0 0 1 32 72 30 30 0 0 0 84 40Z" fill="#D63D44" opacity={0.6} />
      {[[30, 50], [44, 58], [58, 54], [70, 47], [50, 66], [38, 46]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={2} ry={3.2} fill="#2B2130" transform={`rotate(${(x! - 50) * 0.8} ${x} ${y})`} />
      ))}
      <path d="M10 40h80" stroke="#1F6B35" strokeWidth={2} />
      <Shine x={28} y={44} rx={5} ry={2.4} r={-10} o={0.35} />
    </g>
  ),
  grapes: () => (
    <g>
      <path d="M50 18C50 12 54 8 60 6" stroke="#7A4B2A" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Leaf x={52} y={16} r={-30} s={1} />
      {[[38, 30], [52, 28], [66, 32], [32, 44], [46, 44], [60, 44], [72, 46], [40, 58], [54, 58], [66, 60], [46, 72], [60, 72], [52, 84]].map(([x, y], i) => (
        <g key={i}>
          <Lit d={circle(x!, y!, 9)} fill="#A6D46A" shade="#7BAF41" shift={3} />
          <Shine x={x! - 3} y={y! - 3} rx={2.6} ry={1.6} o={0.6} />
        </g>
      ))}
    </g>
  ),
  pineapple: () => (
    <g>
      {[-26, -12, 0, 12, 26].map((r, i) => (
        <path key={i} d="M50 36C46 24 46 12 50 2 54 12 54 24 50 36Z" fill={i % 2 ? '#3F9348' : '#4FAF55'} transform={`rotate(${r} 50 36)`} />
      ))}
      <Lit d={oval(50, 64, 26, 30)} fill="#F5B93C" shade="#D9922A">
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M${22 + i * 14} 36L${8 + i * 14} 96M${22 + i * 14} 36L${36 + i * 14} 96`} stroke="#C9822A" strokeWidth={2} opacity={0.65} />
        ))}
      </Lit>
      <Shine x={38} y={52} rx={4} ry={9} r={14} o={0.4} />
    </g>
  ),
  avocado: () => (
    <g>
      <Lit d="M52 10C66 10 74 26 78 42 84 64 74 90 50 90S16 64 22 42C26 26 38 10 52 10Z" fill="#2F6B3C" shade="#1F4D2B" />
      <path d="M52 18C62 18 68 30 71 44 76 62 68 84 50 84S24 62 29 44C32 30 42 18 52 18Z" fill="#D7E58A" />
      <path d="M50 84C68 84 76 62 71 44 74 64 66 80 50 80Z" fill="#B9CE62" />
      <Lit d={circle(50, 60, 13)} fill="#9A5B33" shade="#713F21" shift={3} />
      <Shine x={45} y={55} rx={4} ry={2.4} o={0.45} />
    </g>
  ),
  spinach: () => (
    <g>
      {[[-34, 36, 64], [0, 50, 58], [30, 64, 62]].map(([r, x, y], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <path d={`M${x} ${(y ?? 0) + 30}V${(y ?? 0) + 4}`} stroke="#7CB257" strokeWidth={4} strokeLinecap="round" />
          <Lit d={`M${x} ${(y ?? 0) + 6}C${(x ?? 0) - 20} ${(y ?? 0) - 6} ${(x ?? 0) - 18} ${(y ?? 0) - 40} ${x} ${(y ?? 0) - 46}C${(x ?? 0) + 18} ${(y ?? 0) - 40} ${(x ?? 0) + 20} ${(y ?? 0) - 6} ${x} ${(y ?? 0) + 6}Z`} fill={i === 1 ? '#3E9C4A' : '#2F8A41'} shade="#226B32" shift={4}>
            <path d={`M${x} ${(y ?? 0) + 4}V${(y ?? 0) - 40}`} stroke="#7CC56A" strokeWidth={2} />
          </Lit>
        </g>
      ))}
    </g>
  ),
  cucumber: () => (
    <g>
      <Lit d="M14 60C14 40 40 26 70 22 86 20 94 30 90 40 84 56 56 76 30 80 20 82 14 74 14 60Z" fill="#3E9C4A" shade="#2B7A37" shift={5}>
        {[[30, 58], [46, 46], [62, 36], [74, 30], [40, 66], [58, 56]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.6} fill="#9BD577" />
        ))}
      </Lit>
      <g transform="translate(70 70)">
        <circle r={18} fill="#2B7A37" />
        <circle r={15.5} fill="#D8F0B8" />
        <circle r={10} fill="#C2E59A" />
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx={6 * Math.cos((i * Math.PI) / 3)} cy={6 * Math.sin((i * Math.PI) / 3)} rx={1.6} ry={2.6} fill="#F3F8D9" transform={`rotate(${i * 60 + 90} ${6 * Math.cos((i * Math.PI) / 3)} ${6 * Math.sin((i * Math.PI) / 3)})`} />
        ))}
      </g>
    </g>
  ),
  peas: () => (
    <g>
      <Lit d="M10 56C14 40 40 30 66 30 86 30 94 40 90 50 80 66 50 74 26 72 14 70 8 64 10 56Z" fill="#5CB85C" shade="#3F9348" shift={4} />
      <path d="M18 56C30 46 54 40 84 42" stroke="#3F9348" strokeWidth={2} fill="none" />
      {[24, 38, 52, 66, 80].map((x, i) => (
        <g key={i}>
          <Lit d={circle(x, 52 - i * 2, 7.5)} fill="#8CD06A" shade="#5CA845" shift={2.5} />
          <Shine x={x - 2} y={49 - i * 2} rx={2} ry={1.2} o={0.6} />
        </g>
      ))}
      <path d="M88 44c6-6 8-14 4-20" stroke="#4FAF55" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  ),
  corn: () => (
    <g>
      <Lit d="M56 8C70 12 76 30 74 50 72 70 64 88 52 90 40 88 32 70 30 50 28 30 40 6 56 8Z" fill="#FFD84F" shade="#E5AE25" shift={4}>
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={`${r}-${c}`} x={34 + c * 8} y={14 + r * 8.5} width={6.5} height={7} rx={2.5} fill={(r + c) % 2 ? '#FFE27A' : '#F7C93C'} />))}
      </Lit>
      <path d="M30 56C16 64 14 80 26 94 34 84 40 76 44 66Z" fill="#4FAF55" />
      <path d="M74 56C88 62 92 78 80 94 70 84 64 76 60 66Z" fill="#3F9348" />
    </g>
  ),
  potato: () => (
    <g>
      <Lit d="M10 60C10 40 30 30 52 30 76 30 92 42 92 58 92 74 74 86 50 86 26 86 10 78 10 60Z" fill="#C79A62" shade="#9E7443">
        {[[30, 50], [62, 44], [76, 64], [44, 72], [24, 68]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={2.6} ry={1.6} fill="#8E6538" />
        ))}
      </Lit>
      <path d="M34 48C44 38 62 38 72 48 66 52 40 54 34 48Z" fill="#FFF2C9" />
      <path d="M40 48C48 42 60 42 66 48" stroke="#FFD166" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Shine x={28} y={44} rx={6} ry={3} o={0.35} />
    </g>
  ),
  plantain: () => (
    <g>
      <Lit d="M14 30C18 26 24 28 26 34 32 52 50 64 80 66 88 66 90 74 84 78 76 84 62 86 48 84 26 78 12 58 14 30Z" fill="#F2C23C" shade="#C99222" shift={5}>
        {[[34, 52], [52, 66], [70, 72], [28, 40]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={4} ry={2.4} fill="#5A3522" opacity={0.7} />
        ))}
      </Lit>
      <path d="M13 31C14 25 22 24 25 29L25 35C21 37 15 36 13 34Z" fill="#5A3522" />
    </g>
  ),
  edamame: () => (
    <g>
      {[[-18, 40, 52], [14, 58, 60]].map(([r, x, y], k) => (
        <g key={k} transform={`rotate(${r} ${x} ${y})`}>
          <Lit d={`M${(x ?? 0) - 30} ${y}C${(x ?? 0) - 28} ${(y ?? 0) - 14} ${(x ?? 0) + 28} ${(y ?? 0) - 14} ${(x ?? 0) + 30} ${y}C${(x ?? 0) + 28} ${(y ?? 0) + 14} ${(x ?? 0) - 28} ${(y ?? 0) + 14} ${(x ?? 0) - 30} ${y}Z`} fill="#6CBF5F" shade="#4C9A45" shift={3}>
            {[-16, 0, 16].map((d, i) => (
              <ellipse key={i} cx={(x ?? 0) + d} cy={y} rx={7} ry={6} fill="#8CD27A" />
            ))}
          </Lit>
        </g>
      ))}
    </g>
  ),
  hummus: () => (
    <Bowl fill="#5FD3A0" shade="#2E9F6C" inside="#E8D3A8">
      <path d="M18 47C30 38 70 38 82 47 70 56 30 56 18 47Z" fill="#E1C48E" />
      <path d="M28 47c8-6 36-6 44 0" stroke="#F3E2BE" strokeWidth={3} fill="none" />
      <circle cx={50} cy={46} r={5} fill="#E0B64A" opacity={0.85} />
      {[[40, 44], [60, 48], [52, 42]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="#C98C3C" />
      ))}
    </Bowl>
  ),
  quinoa: () => (
    <Bowl fill="#FF9179" shade="#DE5D43" inside="#EADCC0">
      {Array.from({ length: 70 }, (_, i) => {
        const a = rnd(i) * Math.PI;
        const q = Math.sqrt(rnd(i + 33));
        return <circle key={i} cx={50 + Math.cos(a) * 33 * q} cy={50 - Math.sin(a) * 14 * q} r={1.8} fill={['#F3E6CC', '#D9C49D', '#C46A4A'][i % 3]} />;
      })}
    </Bowl>
  ),
  pita: () => (
    <g>
      <Lit d="M8 58C8 40 28 28 50 28S92 40 92 58 72 88 50 88 8 76 8 58Z" fill="#DDB27A" shade="#B5864D" shift={4}>
        {[[30, 48], [62, 44], [70, 66], [40, 70], [52, 56]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={4} ry={2.4} fill="#C08A4E" opacity={0.6} />
        ))}
      </Lit>
      <Shine x={34} y={40} rx={8} ry={3} o={0.3} />
    </g>
  ),
  'peanut-butter': () => (
    <g>
      <Lit d={rrect(22, 32, 56, 56, 12)} fill="#E7EEF8" shade="#C4D2E6" shift={4} />
      <path d={rrect(25, 40, 50, 46, 10)} fill="#B9773E" />
      <Lit d={rrect(20, 18, 60, 18, 6)} fill="#FF8066" shade="#D9563F" shift={3} />
      <path d={rrect(28, 52, 44, 22, 6)} fill="#FFF5DC" />
      <ellipse cx={50} cy={63} rx={10} ry={7} fill="#C98650" />
      <path d="M44 63h12" stroke="#965A2C" strokeWidth={2} />
    </g>
  ),
  'french-fries': () => (
    <g>
      {[[30, -10], [38, -4], [46, 2], [54, -6], [62, 4], [70, -2], [42, 8], [58, 10]].map(([x, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} 40)`}>
          <rect x={(x ?? 0) - 4} y={10 + (i % 3) * 4} width={9} height={46} rx={2} fill="#F7C14A" />
          <rect x={(x ?? 0) + 2} y={10 + (i % 3) * 4} width={3} height={46} rx={1.5} fill="#E3A12C" />
        </g>
      ))}
      <Lit d="M22 42H78L72 88C72 91 70 92 68 92H32C30 92 28 91 28 88Z" fill="#E5484D" shade="#B32D35" shift={5}>
        <path d="M38 56c6 8 18 8 24 0" stroke="#FFD166" strokeWidth={5} strokeLinecap="round" fill="none" />
      </Lit>
    </g>
  ),
  'potato-chips': () => (
    <g>
      <Lit d="M24 24H76L80 88C80 91 78 92 75 92H25C22 92 20 91 20 88Z" fill="#4385F5" shade="#2B62C9" shift={5}>
        <circle cx={50} cy={62} r={14} fill="#FFD166" />
        <path d="M20 40H80" stroke="#fff" strokeWidth={3} opacity={0.5} />
      </Lit>
      <path d="M24 24l4-8h44l4 8Z" fill="#2B62C9" />
      {[[36, 20, -20], [56, 16, 15], [46, 10, 5]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx={12} ry={8} fill="#F7D46A" />
          <ellipse cx={(x ?? 0) - 2} cy={(y ?? 0) - 2} rx={6} ry={3} fill="#FFE9A3" />
        </g>
      ))}
    </g>
  ),
  pretzels: () => (
    <g>
      {[[34, 52, -10, 1], [62, 60, 12, 0.9]].map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M-20 14C-34 4-26-20-10-16 0-12 6 4 0 14M20 14C34 4 26-20 10-16 0-12-6 4 0 14M-20 14C-12 20 12 20 20 14" fill="none" stroke="#9A5B2B" strokeWidth={9} strokeLinecap="round" />
          <path d="M-20 14C-34 4-26-20-10-16 0-12 6 4 0 14M20 14C34 4 26-20 10-16 0-12-6 4 0 14M-20 14C-12 20 12 20 20 14" fill="none" stroke="#C47A3C" strokeWidth={6} strokeLinecap="round" />
          {[[-22, -6], [18, -10], [0, 4], [-8, 16], [12, 16]].map(([a, b], k) => (
            <rect key={k} x={a} y={b} width={2.6} height={2.6} fill="#fff" />
          ))}
        </g>
      ))}
    </g>
  ),
  cola: () => (
    <g>
      <Lit d={rrect(26, 16, 48, 74, 10)} fill="#E5484D" shade="#B32D35" shift={5}>
        <path d="M26 50c10-8 22 8 48-4v12c-26 12-38-4-48 4Z" fill="#fff" opacity={0.9} />
      </Lit>
      <path d={rrect(30, 10, 40, 10, 4)} fill="#C3CCDA" />
      <path d="M44 12h12" stroke="#9AA6BC" strokeWidth={3} strokeLinecap="round" />
      <path d="M34 26v54" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.35} />
    </g>
  ),
  'orange-juice': () => (
    <g>
      <Glass liquid="#FFB347" dark="#F08F1E" />
      <g transform="translate(70 22) rotate(20)">
        <circle r={11} fill="#F08F1E" />
        <circle r={9} fill="#FFE1A8" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d="M0-1L2.5-7.5H-2.5Z" fill="#FFB347" transform={`rotate(${i * 60})`} />
        ))}
      </g>
    </g>
  ),
  'chocolate-milk': () => (
    <g>
      <Glass liquid="#9A6A4A" dark="#7A4F33" />
      <path d="M64 4L56 34" stroke="#FF8066" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  'fruit-yogurt': () => (
    <g>
      <Lit d="M18 40H82L76 84C75 88 72 90 68 90H32C28 90 25 88 24 84Z" fill="#FFB3C1" shade="#E5859A" shift={6}>
        <path d="M14 56H90V70H14Z" fill="#fff" opacity={0.55} />
        <circle cx={50} cy={63} r={6} fill="#F2504F" />
      </Lit>
      <ellipse cx={50} cy={40} rx={34} ry={10} fill="#E5859A" />
      <ellipse cx={50} cy={39} rx={32} ry={8.5} fill="#FFDDE4" />
      <path d="M28 38c8 4 18-4 24 0s14-2 20 0" stroke="#F2A1B4" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={44} cy={36} r={3.5} fill="#F2504F" />
      <circle cx={58} cy={38} r={3} fill="#F2504F" />
    </g>
  ),
  water: () => <Glass liquid="#BFE3FF" dark="#94CBF5" bubbles />,
};
