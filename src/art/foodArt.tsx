import type { ReactElement } from 'react';
import { Lit, Shine, circle, oval, rnd } from './Lit';
import { ART2 } from './foodArt2';

/**
 * Original food illustrations, one per food id, each in a 0–100 box and resting near y = 90.
 * Seen slightly from above, lit from the top left (see Lit.tsx).
 */

const Leaf = ({ x, y, r = 0, s = 1, fill = '#4FAF55', shade = '#358A41' }: { x: number; y: number; r?: number; s?: number; fill?: string; shade?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0C4-10 16-13 24-9 21 0 10 6 0 0Z" fill={fill} />
    <path d="M0 0C8 3 18 0 24-9 14-5 6-3 0 0Z" fill={shade} />
  </g>
);

/** A bowl with something in it. `top` is drawn inside the rim. */
const Bowl = ({ fill, shade, inside, children }: { fill: string; shade: string; inside: string; children?: ReactElement | ReactElement[] }) => (
  <g>
    <Lit d="M8 48C8 76 26 90 50 90S92 76 92 48Z" fill={fill} shade={shade} shift={7} />
    <path d="M36 88h28l-3 6H39Z" fill={shade} />
    <ellipse cx={50} cy={48} rx={42} ry={16} fill={shade} />
    <ellipse cx={50} cy={47} rx={42} ry={16} fill="#fff" opacity={0.85} />
    <ellipse cx={50} cy={48} rx={37} ry={13} fill={inside} />
    {children}
    <path d="M17 60c3 10 8 17 15 21" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.35} />
  </g>
);

const Glass = ({ liquid, liquidShade, accent, sprig }: { liquid: string; liquidShade: string; accent?: ReactElement; sprig?: ReactElement }) => (
  <g>
    <path d="M26 14h48l-6 70a7 7 0 0 1-7 6H39a7 7 0 0 1-7-6Z" fill="#CFE4FA" />
    <path d="M28.4 30h43.2l-4.8 53a5 5 0 0 1-5 4H38.200a5 5 0 0 1-5-4Z" fill={liquid} />
    <path d="M62 30h9.600l-4.800 53a5 5 0 0 1-5 4h-5Z" fill={liquidShade} />
    <ellipse cx={50} cy={30} rx={21.600} ry={4.500} fill="#fff" />
    <ellipse cx={50} cy={30.600} rx={19} ry={3.300} fill={liquid} />
    <ellipse cx={50} cy={14} rx={24} ry={4.500} fill="none" stroke="#A9CBEF" strokeWidth={2.500} />
    <path d="M34 24l4.600 52" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    {accent}
    {sprig}
  </g>
);

const ART: Record<string, () => ReactElement> = {
  apple: () => (
    <g>
      <path d="M50 30C49 20 52 14 57 9" stroke="#7A4B2A" strokeWidth={4.5} strokeLinecap="round" fill="none" />
      <Leaf x={54} y={20} r={4} s={1.05} />
      <Lit d="M50 31C42 23 25 23 17 36 9 50 15 77 31 88 38 92 44 88 50 88S62 92 69 88C85 77 91 50 83 36 75 23 58 23 50 31Z" fill="#F0524B" shade="#C2322F">
        <path d="M50 31C46 33 44 36 43 39 48 36 53 36 58 39 57 36 54 33 50 31Z" fill="#A82626" opacity={0.7} />
      </Lit>
      <Shine x={29} y={45} rx={6} ry={11} r={18} o={0.45} />
    </g>
  ),
  banana: () => (
    <g>
      <Lit d="M22 14C26 11 31 12 32 17 33 40 48 60 82 66 88 67 91 72 88 76 84 82 74 86 62 86 34 86 14 62 18 28 18 22 19 17 22 14Z" fill="#FFD84F" shade="#E5AE25" shift={5}>
        <path d="M24 20C24 48 42 72 84 74" stroke="#F2C135" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Lit>
      <path d="M21 15C23 10 30 9 32 14L31 20C28 22 23 21 21 19Z" fill="#8A6A2E" />
      <path d="M84 66.500C89 67 91 73 88 76L83 78C80 75 81 69 84 66.500Z" fill="#8A6A2E" />
      <path d="M24 36C27 52 36 64 48 71" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
    </g>
  ),
  strawberries: () => {
    const berry = (x: number, y: number, s: number, r: number) => (
      <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <Lit d="M0-20C14-26 28-18 26-2 24 14 10 28 0 32-10 28-24 14-26-2-28-18-14-26 0-20Z" fill="#F2504F" shade="#C62F38" shift={5}>
          {[[-14, -8], [0, -10], [14, -8], [-8, 4], [7, 4], [-14, 10], [0, 16], [13, 12]].map(([a, b], i) => (
            <ellipse key={i} cx={a} cy={b} rx={1.700} ry={2.600} fill="#FFE08A" />
          ))}
        </Lit>
        <path d="M0-30C2-25 5-23 9-25 16-28 20-25 23-20 16-21 12-18 9-13 6-17 3-18 0-13-3-18-6-17-9-13-12-18-16-21-23-20-20-25-16-28-9-25-5-23-2-25 0-30Z" fill="#4FAF55" />
        <Shine x={-13} y={-4} rx={3} ry={6} r={12} o={0.4} />
      </g>
    );
    return (
      <g>
        {berry(68, 44, 0.88, 14)}
        {berry(36, 56, 1.06, -8)}
      </g>
    );
  },
  blueberries: () => {
    const berry = (x: number, y: number, r: number, k: number) => (
      <g key={k}>
        <Lit d={circle(x, y, r)} fill="#5568D6" shade="#36429C" shift={4} />
        <path d={`M${x} ${y - 7}l2.200 4 4.600-.6-2 4.200 2.700 3.600-4.600.5-2.900 3.700-2.900-3.700-4.600-.5 2.700-3.600-2-4.200 4.600.6Z`} fill="#2B347F" transform={`rotate(${k * 37} ${x} ${y})`} />
        <Shine x={x - r * 0.45} y={y - r * 0.5} rx={r * 0.28} ry={r * 0.16} o={0.55} />
      </g>
    );
    return (
      <g>
        <Leaf x={58} y={32} r={-20} s={1.1} />
        {[berry(36, 42, 16, 1), berry(66, 46, 17, 2), berry(22, 70, 16, 3), berry(52, 72, 18, 4), berry(80, 72, 15, 5)]}
      </g>
    );
  },
  orange: () => (
    <g>
      <Lit d={circle(42, 52, 34)} fill="#FF9E3D" shade="#E2751B">
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={14 + rnd(i) * 54} cy={26 + rnd(i + 40) * 54} r={1.200} fill="#E2751B" opacity={0.7} />
        ))}
      </Lit>
      <Leaf x={42} y={20} r={10} s={0.95} />
      <circle cx={41} cy={20} r={3} fill="#7A4B2A" />
      <Shine x={27} y={38} rx={9} ry={5} />
      <g transform="translate(70 70)">
        <Lit d={circle(0, 0, 22)} fill="#FF9E3D" shade="#E2751B" shift={3} />
        <circle r={18.500} fill="#FFF1DC" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0-2.500C4-6 6-12 5-15.500 2-17-2-17-5-15.500-6-12-4-6 0-2.500Z" fill={i % 2 ? '#FFB155' : '#FFA63F'} transform={`rotate(${i * 45}) translate(0 -.6)`} />
        ))}
      </g>
    </g>
  ),
  mango: () => (
    <g>
      <path d="M62 20c2-5 5-8 9-9" stroke="#7A4B2A" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Leaf x={66} y={16} r={22} s={1.100} />
      <Lit d="M62 19C82 22 92 42 86 62 79 84 54 94 33 87 14 80 8 60 18 46 27 33 42 16 62 19Z" fill="#FFB03B" shade="#E98524">
        <ellipse cx={66} cy={30} rx={34} ry={26} fill="#F2604A" opacity={0.75} transform="rotate(24 66 30)" />
        <ellipse cx={76} cy={24} rx={22} ry={20} fill="#D9463F" opacity={0.55} />
        <ellipse cx={24} cy={74} rx={26} ry={18} fill="#FFC95A" opacity={0.8} />
      </Lit>
      <Shine x={42} y={37} rx={11} ry={5} r={-38} o={0.45} />
    </g>
  ),
  kiwi: () => (
    <g>
      <Lit d={oval(60, 42, 31, 27)} fill="#9A7546" shade="#735430">
        {Array.from({ length: 26 }, (_, i) => (
          <path key={i} d={`M${32 + rnd(i) * 54} ${18 + rnd(i + 9) * 44}l2 3`} stroke="#B89263" strokeWidth={1.500} strokeLinecap="round" />
        ))}
      </Lit>
      <g transform="translate(38 64)">
        <path d={circle(0, 0, 28)} fill="#735430" />
        <circle cx={-1} cy={-1} r={25.500} fill="#8FCB4C" />
        <circle cx={-1} cy={-1} r={21} fill="#A6DA5F" />
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 25.700})`}>
            <path d="M0-9L1.400-22-1.400-22Z" fill="#C5EA86" />
            <ellipse cx={0} cy={-12.500} rx={1.500} ry={2.700} fill="#2F2A20" transform="rotate(12 0 -12)" />
          </g>
        ))}
        <ellipse rx={8} ry={7} fill="#F3F6D2" />
      </g>
    </g>
  ),
  carrot: () => (
    <g>
      <path d="M70 28C66 16 70 8 78 4 78 14 78 18 76 24 82 14 90 12 96 14 94 22 86 26 80 28 88 28 94 32 95 38 88 40 80 38 74 33Z" fill="#4FAF55" />
      <path d="M74 32C80 28 88 22 92 16M74 31C76 22 77 14 78 8" stroke="#358A41" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Lit d="M66 28C74 25 82 34 78 42 70 58 38 84 16 92 11 93 7 89 9 84 18 62 48 36 66 28Z" fill="#FF8E3C" shade="#DB6419" shift={5}>
        <path d="M60 34l8 7M46 46l9 8M34 58l8 7M66 50l-6-5M44 68l-6-6M24 74l5 5" stroke="#DB6419" strokeWidth={2.600} strokeLinecap="round" opacity={0.8} />
      </Lit>
      <path d="M58 37C44 46 30 58 22 72" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.35} />
    </g>
  ),
  broccoli: () => (
    <g>
      <Lit d="M38 52C40 66 38 78 34 88 34 92 66 92 66 88 62 78 60 66 62 52Z" fill="#A4D17C" shade="#7CB257" shift={5} />
      <path d="M40 66C32 62 26 58 22 52L34 46Z" fill="#8FC268" />
      <path d="M60 66C68 62 74 58 78 52L66 46Z" fill="#7CB257" />
      <Lit d="M50 12C60 6 74 12 75 24 88 24 96 38 90 49 86 60 72 62 64 56 58 64 42 64 36 56 28 62 14 60 10 49 4 38 12 24 25 24 26 12 40 6 50 12Z" fill="#4CA64F" shade="#2F7D3B" shift={6}>
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={10 + rnd(i + 3) * 78} cy={12 + rnd(i + 77) * 44} r={2 + rnd(i) * 2} fill={i % 3 ? '#63BE62' : '#398F44'} opacity={0.8} />
        ))}
      </Lit>
      <Shine x={34} y={24} rx={9} ry={5} o={0.28} />
    </g>
  ),
  tomato: () => (
    <g>
      <Lit d="M50 26C70 20 90 34 90 56 90 78 72 90 50 90S10 78 10 56C10 34 30 20 50 26Z" fill="#EC4B41" shade="#BD2F2E">
        <path d="M50 26C42 40 40 60 44 90M50 26C58 40 60 60 56 90" stroke="#D63D37" strokeWidth={3} fill="none" opacity={0.6} />
      </Lit>
      <path d="M50 30C44 24 36 22 28 26 34 30 38 33 38 40 43 37 47 36 50 42 53 36 57 37 62 40 62 33 66 30 72 26 64 22 56 24 50 30Z" fill="#4FAF55" />
      <path d="M50 30C49 22 51 16 55 12" stroke="#358A41" strokeWidth={4.500} strokeLinecap="round" fill="none" />
      <Shine x={25} y={50} rx={5} ry={11} r={16} o={0.45} />
    </g>
  ),
  'yellow-pepper': () => (
    <g>
      <path d="M50 28C48 18 52 12 60 8" stroke="#3F9348" strokeWidth={7} strokeLinecap="round" fill="none" />
      <Lit d="M50 30C42 22 26 22 18 32 8 46 16 78 28 88 34 92 40 90 44 86 48 92 56 92 60 86 64 91 72 90 76 84 88 66 92 44 82 32 74 22 58 22 50 30Z" fill="#FFD046" shade="#E0A21C">
        <path d="M40 34C34 52 36 72 44 88M61 34C67 52 66 72 60 88" stroke="#EDB42B" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Lit>
      <path d="M36 32C42 25 58 25 64 32 58 35 54 33 50 34 46 33 42 35 36 32Z" fill="#4FAF55" />
      <Shine x={25} y={46} rx={4} ry={11} r={10} o={0.6} />
    </g>
  ),
  'sweet-potato': () => (
    <g>
      <Lit d="M6 62C10 44 30 34 52 32 74 30 94 40 95 56 96 72 76 88 48 90 24 91 4 80 6 62Z" fill="#C86B4A" shade="#994A34">
        <path d="M18 66l7 2M40 82l9-1M76 76l7-3M84 54l5 1M14 56l5-2" stroke="#8B4230" strokeWidth={2.500} strokeLinecap="round" />
      </Lit>
      <path d="M22 60C32 44 66 38 80 48 84 56 70 68 48 71 34 73 22 70 22 60Z" fill="#F5A24B" />
      <path d="M27 60C36 49 64 44 76 51 78 57 66 64 48 66.500 36 68 28 66 27 60Z" fill="#FFB95F" />
      <path d="M36 58c4 2 7-3 11-1s7-4 11-2 6-3 9-2" stroke="#E68A34" strokeWidth={2.600} fill="none" strokeLinecap="round" />
    </g>
  ),
  mushrooms: () => {
    const shroom = (x: number, y: number, s: number) => (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Lit d="M-11 4C-9 16-12 24-13 32-12 38 12 38 13 32 12 24 9 16 11 4Z" fill="#FBF1E1" shade="#E0CDB2" shift={4} />
        <path d="M-27 6C-18 12 18 12 27 6L20 11C8 15-8 15-20 11Z" fill="#B99370" />
        <Lit d="M0-30C18-30 31-14 31 2 31 8 20 10 0 10S-31 8-31 2C-31-14-18-30 0-30Z" fill="#D9B58D" shade="#B48A61" shift={6} />
        <Shine x={-13} y={-13} rx={8} ry={4.500} o={0.5} />
      </g>
    );
    return (
      <g>
        {shroom(66, 42, 0.82)}
        {shroom(38, 52, 1.08)}
      </g>
    );
  },
  eggplant: () => (
    <g>
      <Lit d="M68 26C78 34 80 46 72 56 68 62 66 70 58 80 48 92 24 94 14 82 4 68 12 48 28 42 42 38 50 30 58 24Z" fill="#6B46A6" shade="#472C78">
        <ellipse cx={32} cy={58} rx={10} ry={16} fill="#8660C4" opacity={0.8} transform="rotate(32 32 58)" />
      </Lit>
      <path d="M50 30C54 20 64 14 74 18 80 22 84 32 80 42 77 38 74 37 70 40 68 34 64 32 58 34 57 30 54 29 50 30Z" fill="#5BB060" />
      <path d="M72 20C74 14 79 10 85 9" stroke="#3F9348" strokeWidth={7} strokeLinecap="round" fill="none" />
      <Shine x={27} y={56} rx={4} ry={9} r={30} o={0.55} />
    </g>
  ),
  rice: () => (
    <Bowl fill="#5C9DF7" shade="#3272D9" inside="#E9D6B3">
      <path d="M15 47C18 30 34 20 50 20S82 30 85 47C76 58 24 58 15 47Z" fill="#E9D6B3" />
      <g>
        {Array.from({ length: 46 }, (_, i) => {
          const a = rnd(i) * Math.PI;
          const q = Math.sqrt(rnd(i + 50));
          const x = 50 + Math.cos(a) * 32 * q;
          const y = 49 - Math.sin(a) * 26 * q;
          return <ellipse key={i} cx={x} cy={y} rx={4.200} ry={1.900} fill={i % 3 === 0 ? '#CDB384' : i % 3 === 1 ? '#F8EBD0' : '#DEC798'} transform={`rotate(${rnd(i + 8) * 180} ${x} ${y})`} />;
        })}
      </g>
    </Bowl>
  ),
  bread: () => (
    <g>
      <Lit d="M20 36C8 32 10 14 28 13H74C92 14 94 32 82 36L81 82C81 87 78 90 73 90H29C24 90 21 87 21 82Z" fill="#B9794A" shade="#8E5630" shift={4} />
      <path d="M25 33C16 30 18 19 29 18H71C82 19 84 30 76 33L75.500 79C75.500 83 73 85 70 85H31C28 85 26 83 26 79Z" fill="#E6BE8D" />
      {Array.from({ length: 20 }, (_, i) => (
        <ellipse key={i} cx={31 + rnd(i) * 40} cy={25 + rnd(i + 30) * 54} rx={1.500 + rnd(i + 5) * 1.500} ry={1.300} fill={i % 2 ? '#C79661' : '#F3D7B0'} />
      ))}
    </g>
  ),
  tortilla: () => (
    <g>
      <ellipse cx={52} cy={74} rx={40} ry={16} fill="#D9A945" />
      <ellipse cx={50} cy={71} rx={40} ry={16} fill="#F3CD74" />
      <ellipse cx={52} cy={63} rx={40} ry={16} fill="#D9A945" />
      <ellipse cx={50} cy={60} rx={40} ry={16} fill="#F6D684" />
      <ellipse cx={52} cy={51} rx={40} ry={17} fill="#D9A945" />
      <ellipse cx={50} cy={48} rx={40} ry={17} fill="#FADF96" />
      {[[34, 44, 6], [54, 40, 4], [66, 50, 7], [46, 54, 5], [26, 52, 3.500], [72, 42, 3]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={(r ?? 4) * 0.5} fill="#C98C3C" opacity={0.65} />
      ))}
    </g>
  ),
  oatmeal: () => (
    <Bowl fill="#FF9179" shade="#DE5D43" inside="#E8D2AE">
      <g>
        {Array.from({ length: 30 }, (_, i) => {
          const a = rnd(i) * Math.PI * 2;
          const q = Math.sqrt(rnd(i + 22));
          const x = 50 + Math.cos(a) * 32 * q;
          const y = 48 + Math.sin(a) * 10 * q;
          return (
            <g key={i} transform={`rotate(${rnd(i + 4) * 160} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx={3.800} ry={2.400} fill={i % 2 ? '#F7E8CB' : '#D6B98B'} />
              <path d={`M${x - 2.500} ${y}h5`} stroke="#BF9D6B" strokeWidth={0.800} />
            </g>
          );
        })}
      </g>
      <g stroke="#B9C9E2" strokeWidth={3.500} strokeLinecap="round" fill="none" opacity={0.8}>
        <path d="M36 28c-4-5 4-8 0-14" />
        <path d="M51 26c-4-5 4-8 0-14" />
        <path d="M66 28c-4-5 4-8 0-14" />
      </g>
    </Bowl>
  ),
  pasta: () => {
    const penne = (x: number, y: number, r: number, k: number) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
        <path d="M-15-5.500L13-5.500 17 5.500-11 5.500Z" fill="#F6D27A" />
        <path d="M-12.500 1.500L15.500 1.500 17 5.500-11 5.500Z" fill="#D9A844" />
        <path d="M-13-2.500h26" stroke="#FFE9AE" strokeWidth={1.600} />
        <ellipse cx={15} cy={0} rx={2.700} ry={5.200} fill="#A9782A" transform="rotate(-18 15 0)" />
      </g>
    );
    return (
      <Bowl fill="#5FD3A0" shade="#2E9F6C" inside="#E9BF62">
        <g>{[penne(30, 46, -24, 1), penne(70, 47, 22, 2), penne(50, 50, 4, 3), penne(40, 37, 14, 4), penne(62, 36, -18, 5), penne(51, 27, 6, 6), penne(34, 53, 8, 7), penne(66, 55, -8, 8)]}</g>
      </Bowl>
    );
  },
  popcorn: () => {
    const pop = (x: number, y: number, s: number, k: number) => (
      <g key={k} transform={`translate(${x} ${y}) scale(${s}) rotate(${k * 53})`}>
        <path d="M0-9C5-13 12-9 10-3 16 0 14 8 8 8 6 14-4 14-5 8-12 9-14 0-9-3-11-10-4-13 0-9Z" fill="#E9D6A4" />
        <path d="M-1-9C4-12 10-9 8.500-4 13 0 11 6 6 5 4 10-4 10-5 5-11 6-12 0-8-3-10-9-4-12-1-9Z" fill="#FFF6DC" />
        <circle cx={1} cy={1} r={2.600} fill="#F0B94A" />
      </g>
    );
    return (
      <g>
        {[pop(30, 34, 1, 1), pop(50, 24, 1.050, 2), pop(70, 34, 1, 3), pop(40, 32, 1, 4), pop(60, 32, 1, 5), pop(24, 40, 0.800, 6), pop(76, 40, 0.800, 7)]}
        <Lit d="M18 40H82L74 88C74 91 72 92 70 92H30C28 92 26 91 26 88Z" fill="#fff" shade="#D5DEEC" shift={5}>
          <path d="M18 40H29L35 92H26ZM41 40H51L51 92H44ZM63 40H73L67 92H60Z" fill="#F0605A" />
        </Lit>
        {[pop(34, 40, 0.900, 8), pop(52, 39, 0.950, 9), pop(68, 41, 0.850, 10)]}
      </g>
    );
  },
  egg: () => (
    <g>
      <Lit d="M62 14C80 14 92 38 92 56 92 74 80 84 64 84S36 74 36 56C36 38 46 14 62 14Z" fill="#F7E3CB" shade="#DBBB97" shift={6} />
      <Shine x={53} y={36} rx={6} ry={11} r={20} o={0.7} />
      <g transform="translate(34 66)">
        <Lit d="M0-26C18-26 30-12 29 4 28 18 14 26-1 26S-28 18-28 3C-28-12-16-26 0-26Z" fill="#fff" shade="#DCE4F0" shift={4} />
        <Lit d={circle(0, 2, 13.500)} fill="#FFC23D" shade="#EB9C1E" shift={3} />
        <Shine x={-5} y={-3} rx={4} ry={2.500} o={0.7} />
      </g>
    </g>
  ),
  chicken: () => (
    <g>
      <path d="M62 62L84 82" stroke="#E9DDC9" strokeWidth={10} strokeLinecap="round" />
      <circle cx={88} cy={79} r={7} fill="#FFF8EC" />
      <circle cx={80} cy={88} r={7} fill="#F5EAD8" />
      <Lit d="M38 14C58 10 76 26 76 46 76 58 72 66 66 70 60 75 52 74 44 72 24 68 10 54 12 38 14 24 24 16 38 14Z" fill="#D98B45" shade="#A95F27">
        <path d="M24 34c5-6 11-9 18-10M30 46c6-7 13-10 22-12M42 58c5-6 11-9 20-11" stroke="#B8702F" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.75} />
      </Lit>
      <Shine x={31} y={28} rx={9} ry={5} o={0.4} />
      <Leaf x={14} y={84} r={10} s={0.9} />
      <Leaf x={30} y={88} r={-12} s={0.8} />
    </g>
  ),
  /** A steak with a thin edge of fat and grill marks. */
  beef: () => (
    <g>
      <Lit d="M18 34C26 18 52 12 72 18 90 24 94 44 86 60 78 76 56 86 36 82 16 78 8 54 18 34Z" fill="#F3D9C4" shade="#D9B595" />
      <Lit d="M24 38C30 25 52 20 69 25 83 30 86 45 80 58 73 71 55 78 39 75 22 71 16 52 24 38Z" fill="#B4513C" shade="#86362A">
        <path d="M34 44L50 36M36 58L62 42M48 68L72 52" stroke="#6E2A20" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </Lit>
      <Shine x={40} y={34} rx={9} ry={4} o={0.35} />
      <Leaf x={86} y={82} r={20} s={0.8} />
    </g>
  ),
  /** Three slices of roast pork tenderloin. */
  pork: () => (
    <g>
      {[
        [30, 58],
        [50, 48],
        [70, 58],
      ].map(([x = 0, y = 0]) => (
        <g key={x}>
          <Lit d={oval(x, y, 20, 17)} fill="#C98A64" shade="#A36843" />
          <Lit d={oval(x, y - 1, 15, 12)} fill="#F1CDB5" shade="#DDAE90" />
        </g>
      ))}
      <Shine x={46} y={42} rx={6} ry={3} o={0.4} />
      <Leaf x={16} y={84} r={-14} s={0.8} />
      <Leaf x={86} y={84} r={16} s={0.75} />
    </g>
  ),
  /** A lamb chop with its bone. */
  lamb: () => (
    <g>
      <path d="M58 44L86 18" stroke="#F4EEDF" strokeWidth={10} strokeLinecap="round" />
      <circle cx={88} cy={14} r={6} fill="#FFF8EC" />
      <circle cx={92} cy={21} r={6} fill="#F5EAD8" />
      <Lit d="M14 56C14 40 30 30 48 34 62 37 68 50 64 64 60 78 44 86 30 82 18 78 14 68 14 56Z" fill="#F0D3BD" shade="#D3AD90" />
      <Lit d="M20 57C21 45 33 38 47 41 58 44 61 54 58 64 55 74 43 79 32 76 23 73 19 66 20 57Z" fill="#B85E4C" shade="#8C4033">
        <path d="M28 60c6-6 13-9 22-9" stroke="#7A3328" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
      </Lit>
      <Shine x={32} y={48} rx={7} ry={3} o={0.35} />
      <Leaf x={78} y={80} r={12} s={0.8} />
    </g>
  ),
  /** A curly kale leaf. */
  kale: () => (
    <g>
      <path d="M50 92V40" stroke="#2F7D3E" strokeWidth={5} strokeLinecap="round" />
      <Lit d="M50 14C40 18 30 16 24 26 16 30 14 42 20 50 12 58 18 70 28 72 30 82 42 86 50 80 58 86 70 82 72 72 82 70 88 58 80 50 86 42 84 30 76 26 70 16 60 18 50 14Z" fill="#2F8F4A" shade="#1D6434">
        <path d="M50 24V78M50 40L34 32M50 40L66 32M50 54L30 48M50 54L70 48M50 68L36 64M50 68L64 64" stroke="#7FD18F" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.8} />
      </Lit>
      <Shine x={38} y={30} rx={6} ry={3} o={0.3} />
    </g>
  ),
  /** A round orange pumpkin. */
  pumpkin: () => (
    <g>
      <path d="M50 22C50 14 54 10 60 8" stroke="#6B8E23" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Lit d={oval(50, 58, 40, 32)} fill="#FF9A3C" shade="#D96D12">
        <path d="M50 28C40 40 40 76 50 88M50 28C60 40 60 76 50 88M30 32C18 46 20 74 32 86M70 32C82 46 80 74 68 86" stroke="#D96D12" strokeWidth={3} fill="none" opacity={0.7} />
      </Lit>
      <Shine x={34} y={42} rx={7} ry={4} o={0.35} />
      <Leaf x={66} y={22} r={30} s={0.8} />
    </g>
  ),
  /** A cantaloupe wedge. */
  cantaloupe: () => (
    <g>
      <Lit d="M10 46C24 82 76 82 90 46Z" fill="#C9B27A" shade="#A08850" />
      <Lit d="M16 46C30 74 70 74 84 46Z" fill="#FFAE6B" shade="#F08A3E" />
      <path d="M16 46H84" stroke="#FFC895" strokeWidth={4} />
      {[30, 40, 50, 60, 70].map((x) => (
        <ellipse key={x} cx={x} cy={50} rx={2.4} ry={1.4} fill="#E9C98A" />
      ))}
      <path d="M22 62L30 70M40 70L46 76M60 72L64 76M76 62L70 70" stroke="#E7D7A8" strokeWidth={2} />
      <Shine x={36} y={56} rx={6} ry={3} o={0.35} />
    </g>
  ),
  /** Bok choy: white stalks and dark green leaves. */
  'bok-choy': () => (
    <g>
      {[-14, 0, 14].map((dx, i) => (
        <g key={i} transform={`rotate(${dx * 0.9} 50 90)`}>
          <Lit d={`M${46 + dx * 0.3} 90C${44 + dx * 0.3} 70 ${44 + dx * 0.3} 56 ${50 + dx * 0.3} 46C${56 + dx * 0.3} 56 ${56 + dx * 0.3} 70 ${54 + dx * 0.3} 90Z`} fill="#F3FAEF" shade="#CFE5C6" />
          <Lit d={`M${50 + dx * 0.3} 50C${34 + dx * 0.3} 46 ${30 + dx * 0.3} 22 ${50 + dx * 0.3} 8C${70 + dx * 0.3} 22 ${66 + dx * 0.3} 46 ${50 + dx * 0.3} 50Z`} fill={i === 1 ? '#3FA45B' : '#2F8F4A'} shade="#1D6434" />
        </g>
      ))}
      <Shine x={46} y={24} rx={4} ry={7} o={0.3} />
    </g>
  ),
  /** A big flat collard leaf with pale veins. */
  'collard-greens': () => (
    <g>
      <Lit d="M50 92C26 84 10 60 14 36 18 18 34 8 50 10 66 8 82 18 86 36 90 60 74 84 50 92Z" fill="#3B8C4F" shade="#24663A">
        <path d="M50 88V16M50 36L30 26M50 36L70 26M50 52L24 44M50 52L76 44M50 68L30 64M50 68L70 64" stroke="#A9DDB2" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </Lit>
      <Shine x={34} y={28} rx={7} ry={4} o={0.3} />
    </g>
  ),
  /** Two sardines in an open tin. */
  sardines: () => (
    <g>
      <Lit d="M8 46C8 38 14 34 22 34H78C86 34 92 38 92 46V66C92 74 86 78 78 78H22C14 78 8 74 8 66Z" fill="#C9D3E2" shade="#9AA8BE" />
      <path d="M16 44H84V68H16Z" fill="#E8C98A" />
      {[50, 62].map((y) => (
        <g key={y}>
          <Lit d={`M20 ${y}C30 ${y - 7} 62 ${y - 7} 72 ${y}C62 ${y + 6} 30 ${y + 6} 20 ${y}Z`} fill="#AFC1D6" shade="#7D93AE" />
          <path d={`M72 ${y}L82 ${y - 5}V${y + 5}Z`} fill="#7D93AE" />
          <circle cx={27} cy={y - 1} r={1.6} fill="#1F2A55" />
          <path d={`M34 ${y - 1}H64`} stroke="#E5EDF5" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
      <Shine x={26} y={40} rx={8} ry={2} o={0.5} />
    </g>
  ),
  /** A bowl of chickpeas. */
  chickpeas: () => (
    <Bowl fill="#8FC0FB" shade="#5B9BF8" inside="#E3C48F">
      <g>
        {Array.from({ length: 20 }, (_, i) => {
          const row = i < 9 ? 0 : i < 15 ? 1 : 2;
          const n = [9, 6, 5][row]!;
          const j = row === 0 ? i : row === 1 ? i - 9 : i - 15;
          const x = 50 + (j - (n - 1) / 2) * 8;
          const y = 52 - row * 8 - Math.cos((j - (n - 1) / 2) * 0.35) * 4;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={4.6} fill={i % 2 ? '#E9C88E' : '#DDB878'} />
              <circle cx={x - 1.4} cy={y - 1.4} r={1.4} fill="#F7E3BC" />
            </g>
          );
        })}
      </g>
    </Bowl>
  ),
  /** A bowl of red kidney beans. */
  'kidney-beans': () => (
    <Bowl fill="#FFD97D" shade="#E3A92E" inside="#5A1E22">
      <g>
        {Array.from({ length: 20 }, (_, i) => {
          const row = i < 9 ? 0 : i < 15 ? 1 : 2;
          const n = [9, 6, 5][row]!;
          const j = row === 0 ? i : row === 1 ? i - 9 : i - 15;
          const x = 50 + (j - (n - 1) / 2) * 8;
          const y = 52 - row * 8 - Math.cos((j - (n - 1) / 2) * 0.35) * 4;
          return (
            <g key={i} transform={`rotate(${rnd(i) * 80 - 40} ${x} ${y})`}>
              <path d={`M${x - 5} ${y}C${x - 5} ${y - 4} ${x - 1} ${y - 4} ${x} ${y - 2}C${x + 1} ${y - 4} ${x + 5} ${y - 4} ${x + 5} ${y}C${x + 5} ${y + 4} ${x - 5} ${y + 4} ${x - 5} ${y}Z`} fill={i % 2 ? '#9B2C2C' : '#7E2024'} />
              <ellipse cx={x - 1.5} cy={y - 1} rx={1.6} ry={0.8} fill="#D9777A" opacity={0.9} />
            </g>
          );
        })}
      </g>
    </Bowl>
  ),
  /** A spoonful of chia seeds. */
  'chia-seeds': () => (
    <g>
      <path d="M58 58L92 88" stroke="#C9D3E2" strokeWidth={8} strokeLinecap="round" />
      <Lit d={oval(38, 46, 30, 22)} fill="#DCE4EF" shade="#AEBCCF" />
      <ellipse cx={38} cy={44} rx={24} ry={16} fill="#F4F7FB" />
      {Array.from({ length: 40 }, (_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const r = Math.sqrt(rnd(i + 99)) * 0.9;
        return <ellipse key={i} cx={38 + Math.cos(a) * 20 * r} cy={44 + Math.sin(a) * 12 * r} rx={1.6} ry={1.2} fill={i % 3 ? '#4A4A55' : '#9A9AA5'} />;
      })}
    </g>
  ),
  /** A stick of mozzarella string cheese. */
  mozzarella: () => (
    <g>
      <g transform="rotate(-30 50 50)">
        <Lit d="M18 40C18 34 22 32 28 32H72C78 32 82 34 82 40V60C82 66 78 68 72 68H28C22 68 18 66 18 60Z" fill="#FFFBF0" shade="#E6DCC3" />
        <path d="M28 42H74M28 50H74M28 58H74" stroke="#EDE4CC" strokeWidth={2} strokeLinecap="round" />
        <path d="M18 44C10 46 8 54 18 56" fill="#F5EEDB" />
      </g>
      <Shine x={36} y={44} rx={8} ry={3} o={0.5} />
    </g>
  ),
  salmon: () => (
    <g>
      <Lit d="M10 60C14 40 40 24 70 26 86 27 94 36 92 48 90 66 70 82 40 86 20 88 7 78 10 60Z" fill="#FF9A7B" shade="#DE6A4D" shift={5}>
        <path d="M20 72C34 50 56 38 84 36M34 80C48 60 66 50 90 48M12 62C24 46 44 34 66 30" stroke="#FFD0BF" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Lit>
      <path d="M10 64C8 78 20 88 40 86 70 82 90 66 92 48 95 58 88 76 64 86 40 96 8 92 10 64Z" fill="#8C9AB2" />
      <g transform="translate(74 74)">
        <circle r={15} fill="#E8B92D" />
        <circle r={12.500} fill="#FFF6CF" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d="M0-2L3.500-10.500H-3.500Z" fill="#FFDF5E" transform={`rotate(${i * 60})`} />
        ))}
      </g>
    </g>
  ),
  'black-beans': () => (
    <Bowl fill="#FFD97D" shade="#E3A92E" inside="#4A3A48">
      <g>
        {Array.from({ length: 24 }, (_, i) => {
          const row = i < 10 ? 0 : i < 18 ? 1 : 2;
          const n = [10, 8, 6][row]!;
          const j = row === 0 ? i : row === 1 ? i - 10 : i - 18;
          const x = 50 + (j - (n - 1) / 2) * [7, 7, 7.500][row]!;
          const y = 52 - row * 8 - Math.cos((j - (n - 1) / 2) * 0.35) * 4;
          return (
            <g key={i} transform={`rotate(${rnd(i) * 80 - 40} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx={6} ry={4.300} fill={i % 2 ? '#3A2D3B' : '#2B2130'} />
              <ellipse cx={x - 1.500} cy={y - 1.500} rx={2} ry={1} fill="#8A7A90" opacity={0.9} />
              <ellipse cx={x} cy={y + 2.200} rx={1.800} ry={0.800} fill="#EDE3D4" />
            </g>
          );
        })}
      </g>
    </Bowl>
  ),
  lentils: () => (
    <Bowl fill="#B59BFA" shade="#7D5CE0" inside="#A66B37">
      <path d="M15 47C22 34 36 30 50 30S78 34 85 47C76 58 24 58 15 47Z" fill="#A66B37" />
      <g>
        {Array.from({ length: 60 }, (_, i) => {
          const a = rnd(i) * Math.PI;
          const q = Math.sqrt(rnd(i + 60));
          const x = 50 + Math.cos(a) * 33 * q;
          const y = 51 - Math.sin(a) * 19 * q;
          return <ellipse key={i} cx={x} cy={y} rx={3.100} ry={2.100} fill={['#C98B4F', '#B27640', '#DDA467'][i % 3]} stroke="#8C5527" strokeWidth={0.600} />;
        })}
      </g>
      <Leaf x={46} y={40} r={-10} s={0.75} />
    </Bowl>
  ),
  tofu: () => (
    <g>
      <path d="M16 40L50 26 88 38 54 54Z" fill="#FFFDF6" />
      <path d="M16 40L54 54V88L16 72Z" fill="#F5EBD5" />
      <path d="M88 38L54 54V88L88 70Z" fill="#DFCFB0" />
      {[[26, 50], [36, 62], [24, 66], [44, 72], [42, 56], [66, 58], [76, 52], [72, 68], [62, 74], [46, 36], [60, 40], [36, 40]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.500} fill="#CDB98F" opacity={0.7} />
      ))}
      <path d="M16 40L50 26 88 38" stroke="#fff" strokeWidth={2.500} fill="none" strokeLinejoin="round" />
      <g transform="translate(58 30)">
        <path d="M-14-2C-8-8 6-8 12-4" stroke="#4FAF55" strokeWidth={5} strokeLinecap="round" fill="none" />
        <circle cx={-10} cy={4} r={3.500} fill="none" stroke="#63BE62" strokeWidth={2.500} />
        <circle cx={2} cy={2} r={3.500} fill="none" stroke="#63BE62" strokeWidth={2.500} />
      </g>
    </g>
  ),
  almonds: () => {
    const nut = (x: number, y: number, r: number, s: number, k: number) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <Lit d="M0-28C14-18 19-2 15 12 12 22 6 28 0 28S-12 22-15 12C-19-2-14-18 0-28Z" fill="#C98650" shade="#965A2C" shift={4}>
          <path d="M-7-12C-9 0-8 12-5 22M0-22V24M7-12C9 0 8 12 5 22" stroke="#A86736" strokeWidth={1.800} fill="none" />
        </Lit>
        <Shine x={-6} y={-8} rx={2.500} ry={6} r={10} o={0.4} />
      </g>
    );
    return <g>{[nut(32, 42, -32, 0.95, 1), nut(68, 40, 28, 0.95, 2), nut(50, 66, 78, 1, 3)]}</g>;
  },
  milk: () => <Glass liquid="#FFFFFF" liquidShade="#DDE6F3" />,
  'soy-drink': () => (
    <Glass
      liquid="#FBF0D9"
      liquidShade="#E6D3AC"
      sprig={
        <g transform="translate(66 70) rotate(-24)">
          <Lit d="M-24-2C-20-12-8-8-2-11 6-14 18-12 24-2 18 10 6 9-2 10-10 12-22 10-24-2Z" fill="#7CC05A" shade="#559A3B" shift={4} />
          <circle cx={-12} cy={-1} r={5} fill="#9BD577" />
          <circle cx={1} cy={-1} r={5.500} fill="#9BD577" />
          <circle cx={13} cy={-1} r={4.800} fill="#9BD577" />
        </g>
      }
    />
  ),
  yogurt: () => (
    <g>
      <path d="M72 8L56 46" stroke="#AEBBD0" strokeWidth={6} strokeLinecap="round" />
      <Lit d="M16 40H84L77 84C76 88 73 90 69 90H31C27 90 24 88 23 84Z" fill="#8FC0FB" shade="#5B95E8" shift={6}>
        <path d="M14 56H90V72H14Z" fill="#fff" opacity={0.55} />
      </Lit>
      <ellipse cx={50} cy={40} rx={36} ry={11} fill="#5B95E8" />
      <ellipse cx={50} cy={39} rx={34} ry={9.500} fill="#fff" />
      <path d="M22 38C28 26 42 34 48 26 52 20 60 22 58 28 66 26 80 30 78 38 70 46 30 46 22 38Z" fill="#FFFDF8" />
      <path d="M34 38c8 4 20 4 30-2" stroke="#DCE4F0" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  ),
  cheese: () => (
    <g>
      <path d="M10 56L66 26C80 32 90 44 91 56Z" fill="#FFE08A" />
      <Lit d="M10 56H91V84C91 87 89 88 87 88H14C11 88 10 86 10 84Z" fill="#FFC94A" shade="#E5A326" shift={5}>
        <circle cx={30} cy={72} r={8} fill="#E5A326" />
        <circle cx={31.500} cy={73.500} r={6.500} fill="#EDB238" />
        <circle cx={62} cy={66} r={6} fill="#E5A326" />
        <circle cx={63} cy={67} r={4.800} fill="#EDB238" />
        <circle cx={76} cy={82} r={7} fill="#E5A326" />
      </Lit>
      <ellipse cx={62} cy={44} rx={8} ry={5} fill="#EDBF55" />
      <ellipse cx={40} cy={50} rx={5} ry={2.800} fill="#EDBF55" />
      <path d="M12 56H90" stroke="#FFF0BE" strokeWidth={2.500} />
    </g>
  ),
  pizza: () => (
    <g>
      <path d="M10 26C30 10 70 10 90 26L54 88C52 92 48 92 46 88Z" fill="#E3B04B" />
      <path d="M17 32C34 20 66 20 83 32L53 84C51.500 87 48.500 87 47 84Z" fill="#E4553F" />
      <path d="M20 34C36 24 64 24 80 34L72 47C70 54 66 46 63 52 60 62 57 54 54 60 52 74 49 78 47 72 45 60 41 66 38 57 35 50 30 54 28 48Z" fill="#FFDD7A" />
      <Lit d="M8 22C28 2 72 2 92 22 95 26 92 33 86 32 66 18 34 18 14 32 8 33 5 26 8 22Z" fill="#DE9F55" shade="#B3743A" shift={4} />
      <path d="M36 37c3-2 6-1 7 2M58 35c3-1 6 1 6 4M47 49c2-2 5-2 6 1" stroke="#F0BC4C" strokeWidth={3.500} strokeLinecap="round" fill="none" />
      <Leaf x={44} y={44} r={0} s={0.550} />
      <Leaf x={62} y={44} r={150} s={0.450} />
    </g>
  ),
  taco: () => (
    <g>
      <path d="M14 70C14 40 34 20 56 20S94 40 94 66L90 72Z" fill="#E2A93F" />
      <path d="M12 60C14 50 20 52 20 44 22 36 30 40 32 32 36 26 42 32 48 26 54 20 60 28 66 25 72 24 74 34 80 34 86 38 82 46 88 50 92 54 90 60 90 64L20 74Z" fill="#6CBF5F" />
      <path d="M20 58C26 48 30 50 34 44 40 38 46 44 52 38 60 34 64 42 72 40 80 44 82 52 86 58L30 72Z" fill="#8A4F33" />
      {[[34, 48, -20], [50, 41, 14], [66, 44, -10], [78, 52, 30], [42, 52, 60]].map(([x, y, r], i) => (
        <rect key={i} x={(x ?? 0) - 7} y={(y ?? 0) - 2} width={14} height={4} rx={2} fill="#FFC94A" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <circle cx={58} cy={48} r={4} fill="#EC4B41" />
      <circle cx={28} cy={58} r={4} fill="#EC4B41" />
      <Lit d="M6 84C6 58 26 46 48 46S90 58 90 84C90 88 88 89 85 89H11C8 89 6 88 6 84Z" fill="#F8CE6A" shade="#DDA03A" shift={5}>
        {[[24, 70], [44, 60], [62, 72], [38, 80], [76, 78], [56, 84], [18, 82]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={3.500} ry={2.200} fill="#D9983A" opacity={0.6} />
        ))}
      </Lit>
    </g>
  ),
  sushi: () => {
    const roll = (x: number, y: number, s: number, k: number) => (
      <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-24-6V14C-24 24 24 24 24 14V-6Z" fill="#24423A" />
        <path d="M6-6V21C16 20 24 18 24 14V-6Z" fill="#16302A" />
        <ellipse cy={-6} rx={24} ry={13} fill="#2F5448" />
        <ellipse cy={-6} rx={21} ry={10.800} fill="#FFFDF6" />
        {Array.from({ length: 14 }, (_, i) => (
          <ellipse key={i} cx={Math.cos(i * 0.449) * 16} cy={-6 + Math.sin(i * 0.449) * 8} rx={3} ry={1.500} fill="#E9E1CD" transform={`rotate(${i * 40} ${Math.cos(i * 0.449) * 16} ${-6 + Math.sin(i * 0.449) * 8})`} />
        ))}
        <circle cx={-4.500} cy={-8} r={4.500} fill="#FF8E3C" />
        <circle cx={5} cy={-8} r={4.500} fill="#8CCB5E" />
        <circle cx={0} cy={-2} r={4.300} fill="#FFD84F" />
      </g>
    );
    return <g>{[roll(50, 34, 0.95, 1), roll(28, 64, 1, 2), roll(73, 64, 1, 3)]}</g>;
  },
  cookie: () => (
    <g>
      <Lit d="M50 14C60 11 72 18 78 26 88 34 92 46 88 58 88 70 78 80 68 84 58 92 42 92 32 86 20 82 12 70 12 58 8 46 14 34 24 26 30 17 40 12 50 14Z" fill="#DDA564" shade="#B27838">
        {[[34, 34, 7], [60, 30, 6], [74, 50, 7], [50, 52, 7.500], [28, 60, 6.500], [60, 72, 7], [42, 76, 5]].map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#5A3522" />
            <ellipse cx={(x ?? 0) - 2} cy={(y ?? 0) - 2} rx={(r ?? 6) * 0.4} ry={(r ?? 6) * 0.25} fill="#8B5C42" />
          </g>
        ))}
        <path d="M44 30l5 3M22 46l4-2M66 60l5 2M46 64l-5 2" stroke="#C28A48" strokeWidth={2.500} strokeLinecap="round" />
      </Lit>
    </g>
  ),
};

Object.assign(ART, ART2);
export const FOOD_ART_IDS = Object.keys(ART);
/** A food picture's shapes alone (drawn in a 100 by 100 box), for placing inside a bigger drawing. */
export const foodDrawing = (id: string) => ART[id]?.() ?? null;

export function FoodArt({ id, size, shadow = true, className }: { id: string; size?: number | string; shadow?: boolean; className?: string }) {
  const draw = ART[id];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {shadow && <ellipse cx={52} cy={90} rx={34} ry={6} fill="#1F2A55" opacity={0.12} />}
      {draw?.()}
    </svg>
  );
}
