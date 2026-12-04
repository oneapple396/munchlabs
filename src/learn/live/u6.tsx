import { clamp, ease, Food, INK, Layer, lerp, loop, Sparkle, Spot, Tag, useTween, wave, type LiveScene, type SceneProps } from './kit';
import { Kid, useSteps } from './u1b';

/** Unit 6's live diagrams: Meal Builders. */

type Row = { name: string; val: string; indent?: boolean; mark?: 'more' | 'less' };
const CEREAL: Row[] = [
  { name: 'Total Fat', val: '2g' },
  { name: 'Sodium', val: '160mg', mark: 'less' },
  { name: 'Total Carbs', val: '24g' },
  { name: 'Fiber', val: '4g', indent: true, mark: 'more' },
  { name: 'Added Sugars', val: '9g', indent: true, mark: 'less' },
  { name: 'Protein', val: '3g' },
  { name: 'Vitamins & Minerals', val: '' },
];
/** A Nutrition Facts label, drawn line by line. `shown` is how many rows have appeared. */
function Label({ x, y, w = 170, rows, shown = rows.length, serving = '1 cup (30g)', hl = -2, mult = 1, servHl = 0 }: { x: number; y: number; w?: number; rows: Row[]; shown?: number; serving?: string; hl?: number; mult?: number; servHl?: number }) {
  const rh = 20;
  const h = 70 + rows.length * rh + 8;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <text x={x + 8} y={y + 22} fontSize={16} fontWeight={900} fill={INK}>
        Nutrition Facts
      </text>
      <line x1={x + 6} y1={y + 30} x2={x + w - 6} y2={y + 30} stroke={INK} strokeWidth={1.5} />
      {servHl > 0.01 && <rect x={x + 3} y={y + 33} width={w - 6} height={24} rx={4} fill="#FFE066" opacity={servHl} />}
      <text x={x + 8} y={y + 49} fontSize={11} fontWeight={800} fill={INK}>
        Serving size
      </text>
      <text x={x + w - 8} y={y + 49} textAnchor="end" fontSize={11} fontWeight={800} fill={INK}>
        {serving}
      </text>
      <rect x={x + 6} y={y + 60} width={w - 12} height={5} fill={INK} />
      {rows.map((r, i) => {
        const ry = y + 70 + i * rh;
        const k = clamp(shown - i);
        if (k <= 0) return null;
        const num = r.val.match(/^(\d+)(.*)$/);
        const val = num ? `${Number(num[1]) * mult}${num[2]}` : r.val;
        return (
          <g key={r.name} opacity={k}>
            {hl === i && <rect x={x + 3} y={ry} width={w - 6} height={rh} rx={4} fill="#FFE066" />}
            <text x={x + (r.indent ? 20 : 8)} y={ry + 14} fontSize={11} fontWeight={r.indent ? 600 : 800} fill={INK}>
              {r.name}
            </text>
            <text x={x + w - 8} y={ry + 14} textAnchor="end" fontSize={11} fontWeight={700} fill={mult > 1 && num ? '#E5484D' : INK}>
              {val}
            </text>
            <line x1={x + 6} y1={ry + rh} x2={x + w - 6} y2={ry + rh} stroke={INK} strokeOpacity={0.3} />
          </g>
        );
      })}
    </g>
  );
}
function CerealBox({ x, y, s = 1, color = '#FF8A5B' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 -60 h70 l14 -10 v130 l-14 10 h-70 z" fill={color} stroke={INK} strokeWidth={2.5} />
      <path d="M30 -60 l14 -10 v130 l-14 10 z" fill="#000" opacity={0.15} />
      <circle cx={-5} cy={-10} r={20} fill="#FFE066" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={-14 + i * 9} cy={-10 + (i % 2) * 5} r={5} fill="#E8B84A" />
      ))}
      <rect x={-30} y={22} width={50} height={8} rx={4} fill="#fff" opacity={0.8} />
    </g>
  );
}
const Arrow = ({ x, y, up, t }: { x: number; y: number; up: boolean; t: number }) => (
  <g transform={`translate(${x} ${y + (up ? -1 : 1) * wave(t, 1) * 4})`}>
    <circle r={12} fill={up ? '#3FB950' : '#FF8A5B'} />
    <path d={up ? 'M0 -6 L6 2 H2 V7 H-2 V2 H-6 Z' : 'M0 6 L6 -2 H2 V-7 H-2 V-2 H-6 Z'} fill="#fff" />
  </g>
);

/* ---------------------------------------------------------------- Reading a label (flagship) */
function LabelScene({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const build = clamp(loop(t, 7) * 11);
  const scan = Math.floor(t / 1.2) % CEREAL.length;
  const mult = Math.floor(t / 2.5) % 2 ? 2 : 1;
  const cmp = Math.floor(t / 1.6) % 4;
  const B: Row[] = [
    { name: 'Fiber', val: '1g', mark: 'more' },
    { name: 'Added Sugars', val: '12g', mark: 'less' },
    { name: 'Sodium', val: '210mg', mark: 'less' },
    { name: 'Protein', val: '2g' },
  ];
  const A: Row[] = [
    { name: 'Fiber', val: '4g', mark: 'more' },
    { name: 'Added Sugars', val: '9g', mark: 'less' },
    { name: 'Sodium', val: '160mg', mark: 'less' },
    { name: 'Protein', val: '3g' },
  ];
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="box" label="Cereal box" pick={pick} picked={picked} at={[110, 160, 60]}>
          <CerealBox x={110} y={160} s={1.2} />
        </Spot>
        <path d={`M170 160 C 200 ${150 + wave(t, 2) * 10}, 220 150, 250 150`} stroke={INK} strokeOpacity={0.3} strokeWidth={3} strokeDasharray="4 6" fill="none" />
        <Spot id="label" label="Nutrition Facts" pick={pick} picked={picked}>
          <Label x={260} y={40} rows={CEREAL} shown={build} hl={Math.floor(build) - 1} />
        </Spot>
        <Tag x={110} y={270} size={12} fill="#FFE9B0">On the side or back</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="serving" label="Serving size" pick={pick} picked={picked}>
          <Label x={40} y={40} rows={CEREAL.slice(0, 5)} servHl={0.6 + wave(t, 1.2) * 0.4} mult={mult} />
        </Spot>
        <Spot id="bowls" label="Servings" pick={pick} picked={picked} at={[340, 160, 70]}>
          {[0, 1].map((i) => {
            const on = i < mult;
            const x = 300 + i * 90;
            return (
              <g key={i} opacity={on ? 1 : 0.25}>
                <path d={`M${x - 36} 170 h72 a36 30 0 0 1 -72 0 z`} fill="#58A6FF" stroke={INK} strokeWidth={2} />
                {[0, 1, 2, 3].map((j) => (
                  <circle key={j} cx={x - 18 + j * 12} cy={166 - (j % 2) * 4} r={6} fill="#E8B84A" />
                ))}
                <text x={x} y={226} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>
                  1 serving
                </text>
              </g>
            );
          })}
          <text x={345} y={110} textAnchor="middle" fontSize={36} fontWeight={900} fill={mult > 1 ? '#E5484D' : INK}>
            ×{mult}
          </text>
        </Spot>
        <Tag x={345} y={262} size={11} fill={mult > 1 ? '#FFE0D2' : '#fff'}>{mult > 1 ? 'Two servings: double everything' : 'Numbers are for one serving'}</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="lines" label="Nutrient lines" pick={pick} picked={picked}>
          <Label x={150} y={30} w={190} rows={CEREAL} hl={scan} />
        </Spot>
        {CEREAL.map((r, i) =>
          r.mark ? (
            <Spot key={r.name} id={r.mark} label={r.mark === 'more' ? 'Want more' : 'Keep low'} pick={pick} picked={picked}>
              <Arrow x={360} y={110 + i * 20} up={r.mark === 'more'} t={t + i} />
            </Spot>
          ) : null,
        )}
        <Tag x={70} y={120} size={11} fill="#D6F5DC">Want more: fiber</Tag>
        <Tag x={70} y={180} size={11} fill="#FFE0D2">Keep low: added</Tag>
        <Tag x={70} y={202} size={11} fill="#FFE0D2">sugars, sodium</Tag>
      </Layer>
      <Layer k={k[3]!}>
        {[
          { id: 'cereal-a', rows: A, x: 30, box: '#3FB950' },
          { id: 'cereal-b', rows: B, x: 260, box: '#B47CFF' },
        ].map((c) => (
          <Spot key={c.id} id={c.id} label={c.id} pick={pick} picked={picked}>
            <CerealBox x={c.x + 20} y={240} s={0.45} color={c.box} />
            <Label x={c.x + 40} y={40} w={150} rows={c.rows} hl={cmp} />
          </Spot>
        ))}
        {(() => {
          const a = A[cmp]!;
          const b = B[cmp]!;
          const na = parseFloat(a.val);
          const nb = parseFloat(b.val);
          const aWins = a.mark === 'less' ? na < nb : na > nb;
          return (
            <g>
                            <circle cx={aWins ? 244 : 466} cy={120 + cmp * 20} r={11} fill="#3FB950" />
              <path d={`M${(aWins ? 244 : 466) - 5} ${120 + cmp * 20} l4 4 l7 -8`} stroke="#fff" strokeWidth={2.5} fill="none" />
            </g>
          );
        })()}
        <Tag x={240} y={286} size={11} fill="#D6F5DC">Same serving size? Then compare!</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Serving sizes */
function Serving({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const pour = loop(t, 5);
  const bowls = Math.min(3, Math.floor(pour * 4) + 1);
  const fill = ease(clamp(loop(t, 4) * 2));
  return (
    <g>
      <Layer k={k[0]!}>
        {[
          { id: 'cup', food: 'milk', label: '1 cup', x: 90 },
          { id: 'slice', food: 'bread', label: '1 slice', x: 240 },
          { id: 'handful', food: 'pretzels', label: '1 handful', x: 390 },
        ].map((s, i) => (
          <Spot key={s.id} id={s.id} label={s.label} pick={pick} picked={picked} at={[s.x, 150, 50]}>
            <circle cx={s.x} cy={150} r={56} fill="#fff" opacity={0.7} />
            <Food id={s.food} x={s.x} y={150 - wave(t, 1.6, i / 3) * 8} s={80} />
            <Tag x={s.x} y={230} size={13} fill="#FFE066">{s.label}</Tag>
            <text x={s.x} y={256} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK} opacity={0.7}>
              = 1 serving
            </text>
          </Spot>
        ))}
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="bag" label="Big bag" pick={pick} picked={picked} at={[100, 150, 60]}>
          <g transform={`rotate(${lerp(0, 40, wave(t, 5 / 4))} 100 150)`}>
            <path d="M60 80 l80 0 l-6 140 h-68 z" fill="#FFC83D" stroke={INK} strokeWidth={2.5} />
            <path d="M60 80 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10" fill="none" stroke={INK} strokeWidth={2.5} />
            <circle cx={100} cy={150} r={24} fill="#fff" opacity={0.8} />
            <text x={100} y={156} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK}>×3</text>
          </g>
        </Spot>
        {[0, 1, 2].map((i) => {
          const on = i < bowls;
          const x = 230 + i * 80;
          return (
            <Spot key={i} id="bowl" label="One serving" pick={pick} picked={picked}>
              <g opacity={on ? 1 : 0.25}>
                <path d={`M${x - 32} 200 h64 a32 26 0 0 1 -64 0 z`} fill="#58A6FF" stroke={INK} strokeWidth={2} />
                {on && <Food id="potato-chips" x={x} y={186} s={40} />}
              </g>
            </Spot>
          );
        })}
        <Spot id="numbers" label="Doubling numbers" pick={pick} picked={picked}>
          {[
            ['Fat', 10],
            ['Sodium', 170],
            ['Sugar', 1],
          ].map(([n, v], i) => (
            <g key={n as string}>
              <rect x={180 + i * 100} y={60} width={90} height={44} rx={10} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
              <text x={225 + i * 100} y={78} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{n as string}</text>
              <text x={225 + i * 100} y={97} textAnchor="middle" fontSize={15} fontWeight={900} fill={bowls > 1 ? '#E5484D' : INK}>
                {(v as number) * bowls}
                {n === 'Sodium' ? 'mg' : 'g'}
              </text>
            </g>
          ))}
        </Spot>
        <Tag x={310} y={268} size={11} fill="#FFE0D2">{`${bowls} serving${bowls > 1 ? 's' : ''}: everything ×${bowls}`}</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="tool" label="Measuring cup" pick={pick} picked={picked} at={[150, 160, 70]}>
          <path d="M90 80 h120 l-10 160 h-100 z" fill="#fff" stroke={INK} strokeWidth={3} opacity={0.9} />
          <path d={`M${lerp(100, 92, fill)} ${lerp(238, 100, fill)} h${lerp(100, 116, fill)} l${lerp(0, -8, fill)} ${lerp(0, 138, fill)} h-${lerp(100, 100, fill)} z`} fill="#BDE3FF" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <line x1={180} y1={220 - i * 36} x2={204} y2={220 - i * 36} stroke={INK} strokeWidth={2} />
              <text x={174} y={224 - i * 36} textAnchor="end" fontSize={10} fontWeight={700} fill={INK}>
                {['¼', '½', '¾', '1'][i]}
              </text>
            </g>
          ))}
          <path d="M210 110 q 30 10 22 50 q -6 20 -24 22" stroke={INK} strokeWidth={6} fill="none" />
        </Spot>
        <Spot id="compare" label="Compare" pick={pick} picked={picked}>
          {['rice', 'pasta'].map((f, i) => (
            <g key={f}>
              <Food id={f} x={320 + i * 100} y={130} s={60} />
              <text x={320 + i * 100} y={180} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>1 cup</text>
            </g>
          ))}
          <text x={370} y={136} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK}>=</text>
        </Spot>
        <Tag x={370} y={234} size={12} fill="#DDEBFF">A measuring tool,</Tag>
        <Tag x={370} y={258} size={12} fill="#DDEBFF">not a rule</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Percent Daily Value */
const pie = (cx: number, cy: number, r: number, k: number) => {
  if (k >= 0.999) return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const a = k * Math.PI * 2 - Math.PI / 2;
  return `M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 ${k > 0.5 ? 1 : 0} 1 ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} Z`;
};
const PICKS = [
  { food: 'oatmeal', nut: 'Fiber', pct: 20 },
  { food: 'pretzels', nut: 'Sodium', pct: 18 },
  { food: 'apple', nut: 'Sodium', pct: 0 },
  { food: 'milk', nut: 'Calcium', pct: 25 },
  { food: 'popcorn', nut: 'Sodium', pct: 4 },
];
function DV({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const slice = ease(clamp(loop(t, 4) * 2)) * 0.2;
  const pi = Math.floor(t / 2.2) % PICKS.length;
  const p = PICKS[pi]!;
  const needle = ease(clamp(((t % 2.2) / 2.2) * 3)) * p.pct;
  const gx = (v: number) => 60 + (v / 30) * 360;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="day" label="A whole day" pick={pick} picked={picked} at={[150, 160, 80]}>
          <circle cx={150} cy={160} r={90} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1={150} y1={160} x2={150 + Math.cos((i / 10) * Math.PI * 2 - Math.PI / 2) * 90} y2={160 + Math.sin((i / 10) * Math.PI * 2 - Math.PI / 2) * 90} stroke={INK} strokeOpacity={0.08} strokeWidth={2} />
          ))}
          <path d={pie(150, 160, 90, slice)} fill="#3FB950" />
          <text x={150} y={170} textAnchor="middle" fontSize={30} fontWeight={900} fill={INK}>
            {Math.round(slice * 100)}%
          </text>
        </Spot>
        <Spot id="cereal" label="One serving" pick={pick} picked={picked} at={[370, 140, 50]}>
          <Food id="oatmeal" x={370} y={130} s={90} />
          <Tag x={370} y={196} size={12} fill="#D6F5DC">Fiber: 20% DV</Tag>
        </Spot>
        <Tag x={300} y={264} size={11}>One serving gives 20% of a day’s fiber</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="gauge" label="The 5 and 20 trick" pick={pick} picked={picked}>
          <rect x={60} y={190} width={360} height={26} rx={13} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
          <rect x={gx(0)} y={190} width={gx(5) - gx(0)} height={26} rx={13} fill="#BDE3FF" />
          <rect x={gx(20)} y={190} width={gx(30) - gx(20)} height={26} rx={13} fill="#FFC9A8" />
          {[0, 5, 10, 15, 20, 25, 30].map((v) => (
            <text key={v} x={gx(v)} y={234} textAnchor="middle" fontSize={10} fontWeight={700} fill={INK}>
              {v}%
            </text>
          ))}
          <Tag x={gx(2.5)} y={262} size={11} fill="#BDE3FF">5% or less: low</Tag>
          <Tag x={gx(25)} y={262} size={11} fill="#FFC9A8">20% or more: high</Tag>
          <g transform={`translate(${gx(needle)} 0)`}>
            <path d="M0 186 l-8 -12 h16 z" fill={INK} />
            <line x1={0} y1={186} x2={0} y2={220} stroke={INK} strokeWidth={3} />
          </g>
        </Spot>
        <g transform={`translate(${gx(p.pct)} 100)`}>
          <circle r={40} fill="#fff" opacity={0.85} />
          <Food id={p.food} x={0} y={-2} s={56} />
          <Tag x={0} y={48} size={11} fill={p.pct <= 5 ? '#BDE3FF' : p.pct >= 20 ? '#FFC9A8' : '#fff'}>{`${p.nut} ${p.pct}%`}</Tag>
        </g>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="grownup" label="Set for grown-ups" pick={pick} picked={picked} at={[110, 180, 60]}>
          <Kid x={80} y={260} s={1.5} shirt="#5E6A8C" hair="#3A2A20" />
          <Kid x={150} y={260} s={1} shirt="#FF8A5B" bounce={wave(t, 1.2) * 4} />
          <Tag x={115} y={70} size={11} fill="#fff">Daily Values: grown-up sizes</Tag>
        </Spot>
        <Spot id="guide" label="A guide" pick={pick} picked={picked} at={[350, 160, 80]}>
          <circle cx={350} cy={160} r={70} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
          <g transform={`rotate(${Math.sin(t * 1.4) * 30 + 20} 350 160)`}>
            <path d="M350 104 l10 56 l-10 6 l-10 -6 z" fill="#E5484D" />
            <path d="M350 216 l10 -56 l-10 -6 l-10 6 z" fill="#94A0C2" />
          </g>
          <circle cx={350} cy={160} r={6} fill={INK} />
          {['N', 'E', 'S', 'W'].map((d, i) => (
            <text key={d} x={350 + Math.sin((i * Math.PI) / 2) * 56} y={165 - Math.cos((i * Math.PI) / 2) * 56} textAnchor="middle" fontSize={12} fontWeight={800} fill={INK}>
              {d}
            </text>
          ))}
          <Tag x={350} y={254} size={12} fill="#D6F5DC">A guide, not a goal</Tag>
        </Spot>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Balanced plate */
const VEG = ['broccoli', 'carrot', 'tomato', 'yellow-pepper', 'spinach'];
const FRUIT = ['strawberries', 'blueberries', 'orange', 'kiwi'];
function Plate({ x, y, r, k }: { x: number; y: number; r: number; k: number[] }) {
  // k: [veg, fruit, grains, protein] fill amounts
  const seg = (a0: number, a1: number, fill: string, kk: number) => {
    const r2 = r * (0.4 + 0.6 * kk);
    const p0 = [x + Math.cos(a0) * r2, y + Math.sin(a0) * r2];
    const p1 = [x + Math.cos(a1) * r2, y + Math.sin(a1) * r2];
    return <path d={`M${x} ${y} L${p0[0]} ${p0[1]} A${r2} ${r2} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1[0]} ${p1[1]} Z`} fill={fill} opacity={0.25 + kk * 0.75} />;
  };
  const P = Math.PI;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 12} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
      {seg(P / 2, P * 1.15, '#3FB950', k[0]!)}
      {seg(P * 1.15, P * 1.5, '#F0566A', k[1]!)}
      {seg(-P / 2, 0, '#E8A33D', k[2]!)}
      {seg(0, P / 2, '#B47CFF', k[3]!)}
    </g>
  );
}
function PlateScene({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const fillHalf = ease(clamp(loop(t, 5) * 2.5));
  const v = Math.floor(t / 1.2);
  const mixed = Math.floor(t / 2.4) % 3;
  const plateK = [
    [fillHalf, fillHalf, 0.2, 0.2],
    [1, 1, fillHalf, fillHalf],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
  ][Math.min(3, step)]!;
  const px = useTween(step === 3 ? 110 : 190, t);
  const pr = useTween(step === 3 ? 66 : 100, t);
  return (
    <g>
      <Spot id="plate" label="Plate" pick={pick} picked={picked}>
        <Plate x={px} y={160} r={pr} k={plateK} />
        {step < 3 && (
          <g>
            {k[0]! > 0.01 &&
              [0, 1, 2].map((i) => {
                const a = Math.PI * (0.6 + i * 0.2);
                return <Food key={`v${i}`} id={VEG[(v + i) % VEG.length]!} x={px + Math.cos(a) * pr * 0.62} y={160 + Math.sin(a) * pr * 0.62} s={40} opacity={k[0]! + k[1]! + k[2]! + k[3]!} />;
              })}
            <Food id={VEG[(v + 3) % VEG.length]!} x={px - pr * 0.55} y={160 + pr * 0.05} s={38} />
            <Food id={FRUIT[v % FRUIT.length]!} x={px - pr * 0.4} y={160 - pr * 0.55} s={38} />
            <Food id={['bread', 'rice', 'pasta'][v % 3]!} x={px + pr * 0.45} y={160 - pr * 0.45} s={44} opacity={step >= 1 ? 1 : 0.35} />
            <Food id={['black-beans', 'salmon', 'egg', 'chicken'][v % 4]!} x={px + pr * 0.45} y={160 + pr * 0.45} s={44} opacity={step >= 1 ? 1 : 0.35} />
          </g>
        )}
      </Spot>
      <Layer k={k[0]!}>
        <Tag x={390} y={120} size={13} fill="#D6F5DC">½ vegetables</Tag>
        <Tag x={390} y={146} size={13} fill="#FFD6DA">and fruits</Tag>
        <Tag x={390} y={180} size={11}>Lots of colors!</Tag>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={350 + i * 20} cy={210} r={7} fill={['#3FB950', '#F0566A', '#FFC83D', '#FF8A2B', '#B47CFF'][i]} opacity={wave(t, 1.5, i / 5) * 0.6 + 0.4} />
        ))}
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="grains" label="Grains" pick={pick} picked={picked}>
          <Tag x={390} y={110} size={13} fill="#FBE0B5">¼ grains</Tag>
          <text x={390} y={138} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>whole grains are best</text>
        </Spot>
        <Spot id="protein" label="Protein" pick={pick} picked={picked}>
          <Tag x={390} y={190} size={13} fill="#E8D7FF">¼ protein</Tag>
          <text x={390} y={218} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>beans, fish, eggs, chicken</text>
        </Spot>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="water" label="Water" pick={pick} picked={picked} at={[350, 110, 34]}>
          <path d="M325 70 h50 l-6 80 h-38 z" fill="#fff" stroke="#9AA6C4" strokeWidth={3} />
          <path d={`M${lerp(331, 328, fillHalf)} ${lerp(148, 82, fillHalf)} h${lerp(38, 44, fillHalf)} l${lerp(0, -5, fillHalf)} ${lerp(0, 66, fillHalf)} h-${lerp(38, 38, fillHalf)} z`} fill="#7CC4FF" />
        </Spot>
        <Spot id="dairy" label="Dairy" pick={pick} picked={picked} at={[430, 110, 30]}>
          <Food id={v % 2 ? 'milk' : 'yogurt'} x={430} y={110} s={56} />
        </Spot>
        <Spot id="active" label="Stay active" pick={pick} picked={picked} at={[390, 230, 40]}>
          <Kid x={390} y={280} s={0.85} shirt="#FF8A5B" bounce={Math.abs(Math.sin(t * 4)) * 18} />
          <Sparkle x={420} y={200} t={t} />
        </Spot>
      </Layer>
      <Layer k={k[3]!}>
        {[
          { id: 'soup', label: 'Soup', mix: ['carrot', 'chickpeas', 'pasta'] },
          { id: 'stirfry', label: 'Stir-fry', mix: ['broccoli', 'tofu', 'rice'] },
          { id: 'sandwich', label: 'Sandwich', mix: ['tomato', 'egg', 'bread'] },
        ].map((d, i) => {
          const on = i === mixed;
          const x = i === 2 ? 340 : 280 + i * 110;
          const y = i < 2 ? 100 : 220;
          return (
            <Spot key={d.id} id={d.id} label={d.label} pick={pick} picked={picked}>
              <circle cx={x} cy={y} r={on ? 50 : 44} fill={on ? '#FFE066' : '#fff'} opacity={0.9} />
              <path d={`M${x - 34} ${y} h68 a34 30 0 0 1 -68 0 z`} fill="#fff" stroke={INK} strokeWidth={2} />
              {d.mix.map((f, j) => {
                const a = t * (on ? 2 : 0.5) + (j * Math.PI * 2) / 3;
                return <Food key={f} id={f} x={x + Math.cos(a) * 16} y={y - 6 + Math.sin(a) * 6} s={28} />;
              })}
              <text x={x} y={y + 46} textAnchor="middle" fontSize={12} fontWeight={800} fill={INK}>{d.label}</text>
            </Spot>
          );
        })}
        <Tag x={110} y={272} size={12} fill="#D6F5DC">A guide, not a rule</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Cooking together */
const JOBS = [
  { id: 'wash', label: 'Wash' },
  { id: 'measure', label: 'Measure' },
  { id: 'stir', label: 'Stir' },
  { id: 'set', label: 'Set the table' },
];
function Recipe({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const job = Math.floor(t / 2) % 4;
  const secs = Math.floor(loop(t, 8) * 24);
  const ticks = Math.min(4, Math.floor(loop(t, 8) * 5));
  return (
    <g>
      <Layer k={k[0]!}>
        {JOBS.map((j, i) => {
          const x = 70 + i * 113;
          const on = i === job;
          return (
            <Spot key={j.id} id={j.id} label={j.label} pick={pick} picked={picked}>
              <circle cx={x} cy={150} r={on ? 50 : 42} fill={on ? '#FFE066' : '#fff'} opacity={0.9} />
              {j.id === 'wash' && (
                <g>
                  <Food id="apple" x={x} y={160} s={50} />
                  {[0, 1, 2, 3].map((d) => (
                    <path key={d} d={`M${x - 15 + d * 10} ${lerp(110, 150, loop(t, 0.8, d / 4))} q -3 5 0 7 q 3 -2 0 -7`} fill="#58A6FF" />
                  ))}
                </g>
              )}
              {j.id === 'measure' && (
                <g transform={`rotate(${on ? -wave(t, 1) * 30 : 0} ${x} 150)`}>
                  <rect x={x - 18} y={130} width={36} height={40} rx={6} fill="#fff" stroke={INK} strokeWidth={2.5} />
                  <rect x={x - 15} y={146} width={30} height={22} rx={3} fill="#F6E2B8" />
                  <rect x={x + 18} y={140} width={20} height={8} rx={4} fill={INK} />
                </g>
              )}
              {j.id === 'stir' && (
                <g>
                  <path d={`M${x - 30} 150 h60 a30 24 0 0 1 -60 0 z`} fill="#58A6FF" stroke={INK} strokeWidth={2} />
                  <ellipse cx={x} cy={150} rx={28} ry={6} fill="#F6E2B8" />
                  <line x1={x + Math.cos(t * 4) * 14} y1={150 + Math.sin(t * 4) * 3} x2={x + 20} y2={108} stroke="#B5762F" strokeWidth={5} strokeLinecap="round" />
                </g>
              )}
              {j.id === 'set' && (
                <g>
                  <circle cx={x} cy={152} r={22} fill="#fff" stroke={INK} strokeWidth={2} />
                  <line x1={x - 32} y1={136} x2={x - 32} y2={170} stroke="#94A0C2" strokeWidth={4} strokeLinecap="round" />
                  <line x1={x + 32} y1={136} x2={x + 32} y2={170} stroke="#94A0C2" strokeWidth={4} strokeLinecap="round" />
                  {on && <Sparkle x={x + 14} y={134} t={t} />}
                </g>
              )}
              <Tag x={x} y={214} size={11} fill={on ? '#FFE066' : '#fff'}>{j.label}</Tag>
            </Spot>
          );
        })}
        <Kid x={70 + job * 113} y={292} s={0.55} shirt="#3FB950" bounce={wave(t, 0.6) * 5} />
        <Tag x={240} y={60} size={12} fill="#fff">Jobs kids can do</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="hands" label="Wash hands" pick={pick} picked={picked} at={[160, 170, 70]}>
          <path d="M120 60 h40 v20 h-10 v14" stroke="#94A0C2" strokeWidth={10} fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((d) => (
            <line key={d} x1={150 + d * 3 - 3} y1={lerp(100, 140, loop(t, 0.5, d / 3))} x2={150 + d * 3 - 3} y2={lerp(108, 148, loop(t, 0.5, d / 3))} stroke="#58A6FF" strokeWidth={3} />
          ))}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${150 + sd * (18 + Math.sin(t * 8) * 4)} 190) scale(${sd} 1)`}>
              <path d="M-20 30 v-40 a6 6 0 0 1 12 0 v-14 a6 6 0 0 1 12 0 v14 v-10 a6 6 0 0 1 12 0 v40 q0 16 -18 16 h-4 q-14 0 -14 -16 z" fill="#F2C29B" stroke="#C98A62" strokeWidth={2} />
            </g>
          ))}
          {Array.from({ length: 10 }, (_, i) => {
            const a = i * 0.63 + t;
            const r = 40 + ((i * 13) % 20);
            return <circle key={i} cx={150 + Math.cos(a) * r} cy={185 + Math.sin(a) * r * 0.7} r={6 + (i % 3) * 3} fill="#fff" stroke="#BDE3FF" strokeWidth={2} opacity={0.9} />;
          })}
        </Spot>
        <Spot id="timer" label="20 seconds" pick={pick} picked={picked} at={[360, 150, 60]}>
          <circle cx={360} cy={150} r={60} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={10} />
          <circle cx={360} cy={150} r={60} fill="none" stroke="#3FB950" strokeWidth={10} strokeDasharray={`${(Math.min(secs, 20) / 20) * 377} 377`} transform="rotate(-90 360 150)" strokeLinecap="round" />
          <text x={360} y={160} textAnchor="middle" fontSize={34} fontWeight={900} fill={INK}>
            {Math.min(secs, 20)}
          </text>
          <text x={360} y={180} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>seconds</text>
          {secs >= 20 && <Sparkle x={410} y={96} t={t} r={10} />}
        </Spot>
        <Tag x={360} y={250} size={11} fill="#FFE0D2">Grown-ups: knives, stove, oven</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="card" label="Recipe card" pick={pick} picked={picked}>
          <rect x={40} y={50} width={200} height={220} rx={14} fill="#FFFBEF" stroke={INK} strokeWidth={2.5} />
          <text x={140} y={78} textAnchor="middle" fontSize={15} fontWeight={900} fill={INK}>Safe steps</text>
          {['Wash hands', 'Rinse veggies', 'Grown-up cooks', 'Check the temp', 'Enjoy!'].map((s, i) => (
            <g key={s}>
              <rect x={56} y={96 + i * 34} width={22} height={22} rx={6} fill={i < ticks ? '#3FB950' : '#fff'} stroke={INK} strokeWidth={2} />
              {i < ticks && <path d={`M61 ${107 + i * 34} l5 5 l8 -10`} stroke="#fff" strokeWidth={3} fill="none" />}
              <text x={88} y={112 + i * 34} fontSize={13} fontWeight={700} fill={INK}>{s}</text>
            </g>
          ))}
        </Spot>
        <Spot id="burger" label="Burger" pick={pick} picked={picked} at={[350, 180, 60]}>
          <ellipse cx={350} cy={210} rx={70} ry={18} fill="#5B3A29" />
          <ellipse cx={350} cy={202} rx={66} ry={14} fill="#7A4A30" />
          <rect x={344} y={90} width={12} height={110} rx={6} fill="#fff" stroke={INK} strokeWidth={2.5} />
          <rect x={330} y={70} width={40} height={28} rx={6} fill="#5E6A8C" />
          <text x={350} y={89} textAnchor="middle" fontSize={12} fontWeight={800} fill="#fff">
            {Math.round(lerp(70, 160, ease(clamp(loop(t, 8) * 1.6))))}°F
          </text>
          <Tag x={350} y={256} size={11} fill="#FFE9B0">Burgers: 160°F all the way through</Tag>
        </Spot>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Different needs */
function Shield({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + wave(t, 1.6) * 0.05)})`}>
      <path d="M0 -30 L26 -20 V4 C 26 20, 12 30, 0 36 C -12 30, -26 20, -26 4 V-20 Z" fill="#58A6FF" stroke="#fff" strokeWidth={3} />
      <path d="M-10 2 l7 8 l14 -16" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
}
const ALLERGENS = ['peanut-butter', 'almonds', 'milk', 'egg', 'bread', 'soy-drink', 'salmon', 'shrimp'];
const Shrimp = ({ x, y, s = 40 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 40})`}>
    <path d="M12 -12 C -10 -16, -18 6, -4 14 C 4 18, 12 12, 8 6 C 0 10, -8 4, -2 -4 C 4 -8, 10 -6, 12 -12 Z" fill="#FF9A7A" stroke="#D9603F" strokeWidth={2} />
    <path d="M-4 14 l-8 6 l2 -10 z" fill="#FF9A7A" />
  </g>
);
function Needs({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const crumb = loop(t, 4);
  const al = Math.floor(t / 1) % ALLERGENS.length;
  const friend = Math.floor(t / 2) % 3;
  return (
    <g>
      <Layer k={k[0]!}>
        {[
          { id: 'belief', x: 90, shirt: '#B47CFF', food: 'beef', label: 'Beliefs' },
          { id: 'taste', x: 240, shirt: '#FF8A5B', food: 'mushrooms', label: 'Likes' },
          { id: 'allergy', x: 390, shirt: '#3FB950', food: 'peanut-butter', label: 'Allergy' },
        ].map((p, i) => (
          <Spot key={p.id} id={p.id} label={p.label} pick={pick} picked={picked}>
            <Kid x={p.x} y={270} s={1.1} shirt={p.shirt} bounce={wave(t, 1.6, i / 3) * 4} />
            <g transform={`translate(${p.x} ${88 - wave(t, 2, i / 3) * 6})`}>
              <circle r={36} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
              <path d="M-8 34 l8 12 l8 -12" fill="#fff" />
              <Food id={p.food} x={0} y={0} s={46} />
              <line x1={-24} y1={-24} x2={24} y2={24} stroke="#E5484D" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            </g>
            <Tag x={p.x} y={146} size={11}>{p.label}</Tag>
          </Spot>
        ))}
        <Tag x={240} y={292} size={11} fill="#D6F5DC">Different is okay</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="crumbs" label="Cross-contact" pick={pick} picked={picked} at={[150, 150, 70]}>
          <Food id="peanut-butter" x={70} y={110} s={60} />
          <g transform={`translate(${lerp(100, 180, ease(clamp(crumb * 2)))} ${lerp(110, 170, ease(clamp(crumb * 2)))}) rotate(30)`}>
            <rect x={-40} y={-4} width={56} height={8} rx={4} fill="#C9D3E6" stroke={INK} strokeWidth={1.5} />
            <rect x={16} y={-5} width={30} height={10} rx={5} fill="#5E6A8C" />
            <circle cx={-34} cy={0} r={4} fill="#C98A4B" />
          </g>
          <ellipse cx={200} cy={210} rx={60} ry={18} fill="#fff" stroke={INK} strokeOpacity={0.3} strokeWidth={2} />
          <Food id="bread" x={200} y={196} s={50} />
          {crumb > 0.5 && <circle cx={192} cy={194} r={4} fill="#C98A4B" />}
          {crumb > 0.55 && (
            <g opacity={wave(t, 0.5)}>
              <circle cx={192} cy={194} r={14} fill="none" stroke="#E5484D" strokeWidth={3} />
            </g>
          )}
          <Tag x={150} y={262} size={11} fill="#FFE0D2">Even a tiny crumb matters</Tag>
        </Spot>
        <Spot id="common" label="Common allergies" pick={pick} picked={picked}>
          {ALLERGENS.map((a, i) => {
            const x = 320 + (i % 2) * 70;
            const y = 60 + Math.floor(i / 2) * 58;
            const on = i === al;
            return (
              <g key={a}>
                <circle cx={x} cy={y} r={on ? 26 : 22} fill={on ? '#FFE066' : '#fff'} opacity={0.9} />
                {a === 'shrimp' ? <Shrimp x={x} y={y} s={on ? 34 : 28} /> : <Food id={a} x={x} y={y} s={on ? 40 : 34} />}
              </g>
            );
          })}
        </Spot>
        <Shield x={440} y={240} s={0.8} t={t} />
      </Layer>
      <Layer k={k[2]!}>
        {[
          { id: 'ask', label: 'Ask', x: 90 },
          { id: 'respect', label: 'Respect', x: 240 },
          { id: 'kind', label: 'Never tease', x: 390 },
        ].map((f, i) => (
          <Spot key={f.id} id={f.id} label={f.label} pick={pick} picked={picked}>
            <circle cx={f.x} cy={110} r={i === friend ? 40 : 34} fill={['#58A6FF', '#3FB950', '#FF6FA8'][i]} opacity={i === friend ? 1 : 0.55} />
            {i === 0 && <text x={f.x} y={124} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">?</text>}
            {i === 1 && <path d={`M${f.x} 128 C ${f.x - 30} 108, ${f.x - 24} 86, ${f.x - 10} 88 C ${f.x - 4} 88, ${f.x} 94, ${f.x} 98 C ${f.x} 94, ${f.x + 4} 88, ${f.x + 10} 88 C ${f.x + 24} 86, ${f.x + 30} 108, ${f.x} 128 Z`} fill="#fff" />}
            {i === 2 && <path d={`M${f.x - 14} 102 q14 18 28 0 M${f.x - 10} 92 v2 M${f.x + 10} 92 v2`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(0 10)`} />}
            <Tag x={f.x} y={168} size={12} fill={i === friend ? '#FFE066' : '#fff'}>{f.label}</Tag>
          </Spot>
        ))}
        <Spot id="grownup" label="Grown-up checks" pick={pick} picked={picked} at={[240, 250, 40]}>
          <Kid x={170} y={290} s={0.7} shirt="#FF8A5B" />
          <Kid x={240} y={290} s={0.9} shirt="#5E6A8C" hair="#3A2A20" />
          <Kid x={310} y={290} s={0.7} shirt="#3FB950" hair="#1F1A17" skin="#8D5B3E" />
          <Shield x={270} y={206} s={0.5} t={t} />
        </Spot>
      </Layer>
    </g>
  );
}

export const U6: Record<string, LiveScene> = {
  'meal-label': {
    Scene: LabelScene,
    tips: {
      box: { name: 'Package', text: 'Most packaged foods have a Nutrition Facts label on the side or back.' },
      label: { name: 'Nutrition Facts', text: 'Like a report card: it shows how much of each nutrient one serving has.' },
      serving: { name: 'Serving size', text: 'Start at the top. Every number on the label is for one serving.' },
      bowls: { name: 'Servings', text: 'Eat two servings, and you get double of everything.' },
      lines: { name: 'Nutrient lines', text: 'Each nutrient has an amount in grams or milligrams.' },
      more: { name: 'Want more', text: 'Look for things you want more of, like fiber.' },
      less: { name: 'Keep low', text: 'Look for things to keep low, like added sugars and sodium.' },
      'cereal-a': { name: 'Cereal A', text: 'More fiber, less added sugar and sodium.' },
      'cereal-b': { name: 'Cereal B', text: 'Less fiber, more added sugar and sodium.' },
    },
  },
  'meal-serving': {
    Scene: Serving,
    tips: {
      cup: { name: 'Milk', text: 'One serving of milk is one cup.' },
      slice: { name: 'Bread', text: 'One serving of bread is one slice.' },
      handful: { name: 'Crackers', text: 'One serving of crackers might be a handful.' },
      bag: { name: 'Big bag', text: 'A big bag can hold more than one serving.' },
      bowl: { name: 'One serving', text: 'Each bowl is one serving.' },
      numbers: { name: 'The numbers', text: 'Two servings means double the fat, sodium and sugar.' },
      tool: { name: 'Measuring cup', text: 'Serving sizes are a measuring tool, not a rule.' },
      compare: { name: 'Compare', text: 'Using the same amount makes foods easy to compare.' },
    },
  },
  'meal-dv': {
    Scene: DV,
    tips: {
      day: { name: 'A whole day', text: 'The circle is a whole day’s amount of fiber.' },
      cereal: { name: 'One serving', text: 'One serving gives 20 percent of the day’s fiber.' },
      gauge: { name: 'The 5 and 20 trick', text: '5 percent or less is low. 20 percent or more is high.' },
      grownup: { name: 'Grown-up sizes', text: 'Daily Values are set for grown-ups.' },
      guide: { name: 'A guide', text: 'They point the way, like a compass. A guide, not a goal.' },
    },
  },
  'meal-plate': {
    Scene: PlateScene,
    tips: {
      plate: { name: 'Plate', text: 'Half fruits and vegetables, a quarter grains, a quarter protein.' },
      grains: { name: 'Grains', text: 'Whole grains, like brown rice or whole wheat bread, are best.' },
      protein: { name: 'Protein', text: 'Beans, fish, eggs or chicken.' },
      water: { name: 'Water', text: 'Water is the best everyday drink.' },
      dairy: { name: 'Dairy', text: 'Some milk or yogurt.' },
      active: { name: 'Stay active', text: 'The plate reminds you to move and play.' },
      soup: { name: 'Soup', text: 'Soup mixes groups together, and that works too.' },
      stirfry: { name: 'Stir-fry', text: 'A stir-fry mixes vegetables, protein and grains.' },
      sandwich: { name: 'Sandwich', text: 'A sandwich mixes groups between two slices.' },
    },
  },
  'meal-recipe': {
    Scene: Recipe,
    tips: {
      wash: { name: 'Wash', text: 'Kids can wash fruit and vegetables.' },
      measure: { name: 'Measure', text: 'Kids can measure ingredients.' },
      stir: { name: 'Stir', text: 'Kids can stir and mix.' },
      set: { name: 'Set the table', text: 'Kids can set the table.' },
      hands: { name: 'Wash hands', text: 'Wash with soap before you start, and after touching raw eggs or meat.' },
      timer: { name: '20 seconds', text: 'Scrub for about 20 seconds.' },
      card: { name: 'Recipe card', text: 'Plan the safe steps before you cook.' },
      burger: { name: 'Burger', text: 'Grown-ups check burgers reach 160 degrees Fahrenheit, because color can trick you.' },
    },
  },
  'meal-needs': {
    Scene: Needs,
    tips: {
      belief: { name: 'Beliefs', text: 'Some people don’t eat certain foods because of their religion or beliefs.' },
      taste: { name: 'Likes', text: 'Some people just don’t like certain foods.' },
      allergy: { name: 'Allergy', text: 'Some people have to avoid a food because of an allergy.' },
      crumbs: { name: 'Cross-contact', text: 'Even a tiny crumb left on a knife can make someone with an allergy very sick.' },
      common: { name: 'Common allergies', text: 'Peanuts, tree nuts, milk, eggs, wheat, soy, fish and shellfish.' },
      ask: { name: 'Ask', text: 'Ask before sharing food.' },
      respect: { name: 'Respect', text: 'Respect how other people eat.' },
      kind: { name: 'Never tease', text: 'Never tease anyone about their food.' },
      grownup: { name: 'Grown-up checks', text: 'If you’re sharing food, let a grown-up check first.' },
    },
  },
};
