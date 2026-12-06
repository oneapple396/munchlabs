import { along, clamp, ease, Food, INK, Layer, lerp, loop, Name, pathD, spline, Sparkle, Spot, Tag, useOn, wave, type LiveScene, type SceneProps } from './kit';

/** The rest of Unit 1's live diagrams. Each is drawn for its own lesson. */

export const useSteps = (step: number, t: number, n: number) => Array.from({ length: n }, (_, i) => useOn(step === i, t));
export type P = { t: number; pick: (id: string) => void; picked: string | null };

/** A simple, friendly kid figure, for scenes about people. */
export function Kid({ x, y, s = 1, shirt = '#58A6FF', skin = '#F2C29B', hair = '#5B3A29', bounce = 0 }: { x: number; y: number; s?: number; shirt?: string; skin?: string; hair?: string; bounce?: number }) {
  return (
    <g transform={`translate(${x} ${y - bounce}) scale(${s})`}>
      <ellipse cx={0} cy={bounce + 2} rx={16} ry={4} fill={INK} opacity={0.12} />
      <rect x={-9} y={-30} width={7} height={30} rx={3.5} fill="#2F3B66" />
      <rect x={2} y={-30} width={7} height={30} rx={3.5} fill="#2F3B66" />
      <rect x={-14} y={-62} width={28} height={36} rx={12} fill={shirt} />
      <circle cx={0} cy={-76} r={15} fill={skin} />
      <path d="M-15 -78 a15 15 0 0 1 30 0 q-8 -6 -15 -4 q-8 -4 -15 4 z" fill={hair} />
      <circle cx={-5} cy={-76} r={1.8} fill={INK} />
      <circle cx={5} cy={-76} r={1.8} fill={INK} />
      <path d="M-5 -69 q5 4 10 0" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A glucose bead: a small hexagon. */
export const Bead = ({ x, y, r = 7, fill = '#FFC83D', rot = 0 }: { x: number; y: number; r?: number; fill?: string; rot?: number }) => (
  <polygon
    points={Array.from({ length: 6 }, (_, i) => `${x + r * Math.cos(((i * 60 + 30 + rot) * Math.PI) / 180)},${y + r * Math.sin(((i * 60 + 30 + rot) * Math.PI) / 180)}`).join(' ')}
    fill={fill}
    stroke="#fff"
    strokeWidth={1.5}
  />
);

/** A gauge bar that fills to `k`. */
export const Bar = ({ x, y, w, h, k, fill }: { x: number; y: number; w: number; h: number; k: number; fill: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={w / 2.6} fill="#fff" stroke={INK} strokeOpacity={0.18} strokeWidth={2} />
    <rect x={x + 4} y={y + h - 4 - (h - 8) * k} width={w - 8} height={(h - 8) * k} rx={(w - 8) / 2.6} fill={fill} />
  </g>
);

/* ---------------------------------------------------------------- What is a calorie? */
function Calories({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const grow = ease(clamp(loop(t, 3.5) * 1.4));
  return (
    <g>
      <Layer k={k[0]!}>
        {/* three units: length, time, energy */}
        <Spot id="ruler" label="Ruler" pick={pick} picked={picked} at={[100, 150, 50]}>
          <rect x={50} y={130} width={100} height={34} rx={6} fill="#FFD166" stroke="#C98A00" strokeWidth={3} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={56 + i * 9} y1={130} x2={56 + i * 9} y2={i % 5 === 0 ? 146 : 140} stroke={INK} strokeWidth={2} />
          ))}
          <rect x={56} y={170} width={88 * grow} height={8} rx={4} fill="#FF8A5B" />
          <Tag x={100} y={210} size={12}>Length: inches</Tag>
        </Spot>
        <Spot id="clock" label="Clock" pick={pick} picked={picked} at={[240, 148, 44]}>
          <circle cx={240} cy={148} r={38} fill="#fff" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={240 + Math.cos((i * Math.PI) / 6) * 30} cy={148 + Math.sin((i * Math.PI) / 6) * 30} r={2} fill={INK} />
          ))}
          <line x1={240} y1={148} x2={240 + Math.sin(t * 1.8) * 28} y2={148 - Math.cos(t * 1.8) * 28} stroke="#FF6B6B" strokeWidth={4} strokeLinecap="round" />
          <line x1={240} y1={148} x2={240 + Math.sin(t * 0.15) * 18} y2={148 - Math.cos(t * 0.15) * 18} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <Tag x={240} y={210} size={12}>Time: minutes</Tag>
        </Spot>
        <Spot id="meter" label="Energy" pick={pick} picked={picked} at={[380, 150, 48]}>
          <Food id="apple" x={340} y={128 + (1 - grow) * 10} s={40} opacity={1 - grow * 0.5} />
          <Bar x={378} y={100} w={34} h={96} k={grow * 0.8} fill="#FFC83D" />
          <path d="M398 132 l-10 16 h8 l-4 12 12 -18 h-8 l4 -10 z" fill={INK} opacity={0.6} />
          <Tag x={380} y={210} size={12} fill="#FFE9B0">Energy: calories</Tag>
        </Spot>
        <Tag x={240} y={262} size={13} fill="#fff">A unit measures how much</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="nuts" label="Nuts" pick={pick} picked={picked} at={[150, 230, 40]}>
          <Food id="almonds" x={150} y={232} s={74} />
          <Bar x={128} y={70} w={44} h={130} k={grow * 0.95} fill="#FF8A5B" />
          <Tag x={150} y={286} size={12}>Nuts: lots of energy</Tag>
        </Spot>
        <Spot id="cucumber" label="Cucumber" pick={pick} picked={picked} at={[330, 230, 40]}>
          <Food id="cucumber" x={330} y={232} s={74} />
          <Bar x={308} y={70} w={44} h={130} k={grow * 0.08} fill="#3FB950" />
          <Tag x={330} y={286} size={12}>Cucumber: a little</Tag>
        </Spot>
        {[0, 1, 2].map((i) => (
          <Sparkle key={i} x={150 + (i - 1) * 26} y={60 + Math.sin(t * 2 + i) * 4} t={t} phase={i / 3} />
        ))}
      </Layer>
      <Layer k={k[2]!}>
        {[
          { x: 110, s: 0.9, shirt: '#58A6FF', bar: 0.45, label: 'Younger' },
          { x: 240, s: 1.15, shirt: '#3FB950', bar: 0.7, label: 'Growing fast' },
          { x: 370, s: 1.05, shirt: '#FF6B6B', bar: 0.85, label: 'Very active' },
        ].map((p, i) => (
          <Spot key={i} id={`kid${i}`} label={p.label} pick={pick} picked={picked}>
            <Kid x={p.x - 26} y={250} s={p.s} shirt={p.shirt} bounce={i === 2 ? Math.abs(Math.sin(t * 6)) * 12 : i === 1 ? wave(t, 3) * 4 : 0} />
            <Bar x={p.x + 10} y={120} w={26} h={130} k={p.bar * (0.9 + 0.1 * wave(t, 2, i / 3))} fill={p.shirt} />
            <Tag x={p.x} y={276} size={11}>{p.label}</Tag>
          </Spot>
        ))}
        <Tag x={240} y={66} size={12} fill="#FFE9B0">Each body needs its own amount</Tag>
      </Layer>
      <Layer k={k[3]!}>
        <Listen t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Listen({ t, pick, picked }: P) {
  // Eating while hungry, stopping when full: a plate empties and a mood light changes.
  const q = loop(t, 6);
  const eaten = clamp(q * 1.4);
  const full = eaten > 0.85;
  return (
    <g>
      <Kid x={170} y={262} s={1.6} shirt="#B47CFF" />
      <g transform="translate(250 70)">
        <path d="M0 0 h150 a16 16 0 0 1 16 16 v44 a16 16 0 0 1 -16 16 h-110 l-20 18 v-18 h-20 a16 16 0 0 1 -16 -16 v-44 a16 16 0 0 1 16 -16 z" fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
        <text x={75} y={46} textAnchor="middle" fontSize={20} fontWeight={800} fill={full ? '#1F7A34' : '#C2410C'}>
          {full ? 'I’m full!' : 'I’m hungry!'}
        </text>
      </g>
      <Spot id="plate" label="Plate" pick={pick} picked={picked} at={[330, 228, 50]}>
        <ellipse cx={330} cy={240} rx={70} ry={20} fill="#fff" stroke={INK} strokeOpacity={0.18} strokeWidth={3} />
        {['rice', 'broccoli', 'egg'].map((f, i) => (
          <Food key={f} id={f} x={300 + i * 30} y={226} s={42 * (1 - clamp(eaten * 1.2 - i * 0.25))} />
        ))}
      </Spot>
      <circle cx={418} cy={160} r={14} fill={full ? '#ddd' : '#FF8A5B'} />
      <circle cx={418} cy={194} r={14} fill={full ? '#3FB950' : '#ddd'} />
      <Tag x={418} y={128} size={11}>Body signals</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- What does processed mean? */
function Processed({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const belt = loop(t, 6);
  return (
    <g>
      <Layer k={k[0]!}>
        {/* a short conveyor: pea pod → washed → frozen */}
        <rect x={30} y={200} width={420} height={18} rx={9} fill="#5E6A8C" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={40 + i * 30} cy={209} r={5} fill="#94A0C2" transform={`rotate(${t * 200} ${40 + i * 30} 209)`} />
        ))}
        <Spot id="wash" label="Washing" pick={pick} picked={picked} at={[160, 140, 40]}>
          <rect x={126} y={96} width={68} height={22} rx={8} fill="#58A6FF" />
          {[0, 1, 2, 3].map((i) => {
            const q = loop(t, 0.8, i / 4);
            return <path key={i} d={`M${138 + i * 14} ${122 + q * 50} q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" opacity={1 - q} />;
          })}
          <Tag x={160} y={84} size={11}>Wash</Tag>
        </Spot>
        <Spot id="freeze" label="Freezing" pick={pick} picked={picked} at={[320, 140, 40]}>
          <rect x={286} y={96} width={68} height={22} rx={8} fill="#9BE3FF" />
          {[0, 1, 2].map((i) => (
            <text key={i} x={300 + i * 20} y={150 + Math.sin(t * 2 + i) * 8} fontSize={18} fill="#58A6FF">
              ❄
            </text>
          ))}
          <Tag x={320} y={84} size={11}>Freeze</Tag>
        </Spot>
        {[0, 0.5].map((p) => {
          const q = loop(belt * 6, 6, p);
          const x = lerp(40, 440, q);
          return x < 240 ? <Food key={p} id="peas" x={x} y={182} s={40} /> : <FrozenBag key={p} x={x} y={180} />;
        })}
        <Tag x={240} y={262} size={13} fill="#D6F5DC">Lightly processed: still full of nutrients</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Factory t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[2]!}>
        <MostDays t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

const FrozenBag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-18} y={-22} width={36} height={40} rx={6} fill="#CDEFFF" stroke="#58A6FF" strokeWidth={2.5} />
    <circle cx={-6} cy={0} r={5} fill="#3FB950" />
    <circle cx={5} cy={-4} r={5} fill="#3FB950" />
    <circle cx={4} cy={8} r={5} fill="#3FB950" />
  </g>
);

const SNACK_PATH = spline([[40, 120], [100, 120], [110, 200], [180, 200], [190, 110], [260, 110], [270, 210], [340, 210], [350, 130], [430, 130]], 8);
function Factory({ t, pick, picked }: P) {
  const stations = [
    { at: 0.12, label: 'Refine', color: '#B0B7C9' },
    { at: 0.3, label: 'Sugar', color: '#FF8FB1' },
    { at: 0.48, label: 'Salt', color: '#C9D3E6' },
    { at: 0.66, label: 'Color', color: '#FF6B6B' },
    { at: 0.84, label: 'Flavor', color: '#B47CFF' },
  ];
  const q = loop(t, 5);
  const [x, y] = along(SNACK_PATH, q);
  const done = stations.filter((s) => q > s.at).length;
  return (
    <g>
      <Spot id="factory" label="Factory steps" pick={pick} picked={picked} at={[240, 160, 60]}>
        <path d={pathD(SNACK_PATH)} stroke="#5E6A8C" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={pathD(SNACK_PATH)} stroke="#94A0C2" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 8" strokeDashoffset={-t * 30} />
      </Spot>
      {stations.map((s, i) => {
        const [sx, sy] = along(SNACK_PATH, s.at);
        return (
          <g key={s.label}>
            <g transform={`translate(${sx} ${sy - 30}) rotate(${t * 90 * (i % 2 ? -1 : 1)})`}>
              {Array.from({ length: 8 }, (_, j) => (
                <rect key={j} x={-4} y={-16} width={8} height={8} rx={2} fill={s.color} transform={`rotate(${j * 45})`} />
              ))}
              <circle r={11} fill={s.color} stroke="#fff" strokeWidth={2} />
            </g>
            <Tag x={sx} y={sy + 26} size={10}>{s.label}</Tag>
          </g>
        );
      })}
      <circle cx={x} cy={y} r={9} fill={done < 2 ? '#F5D36B' : ['#F5D36B', '#FFB2C8', '#FFB2C8', '#FF8A8A', '#C9A2FF', '#C9A2FF'][done]} stroke="#fff" strokeWidth={2} />
      <Food id="corn" x={34} y={92} s={44} />
      <Food id="potato-chips" x={446} y={100} s={50} />
      <Tag x={240} y={276} size={12} fill="#FFE0D2">Highly processed: many factory steps</Tag>
    </g>
  );
}

function MostDays({ t, pick, picked }: P) {
  const spin = Math.sin(t * 0.8) * 4;
  return (
    <g>
      <g transform={`rotate(${spin} 240 165)`}>
        <Spot id="most" label="Most days" pick={pick} picked={picked}>
          <path d="M240 165 L240 63 A102 102 0 1 1 168 93 Z" fill="#D6F5DC" stroke="#3FB950" strokeWidth={4} />
          {['apple', 'peas', 'black-beans', 'oatmeal', 'carrot', 'rice', 'banana'].map((f, i) => {
            const a = -0.5 + i * 0.68;
            return <Food key={f} id={f} x={240 + Math.cos(a) * 62} y={165 + Math.sin(a) * 62} s={38} />;
          })}
        </Spot>
        <Spot id="some" label="Some of the time" pick={pick} picked={picked}>
          <path d="M240 165 L168 93 A102 102 0 0 1 240 63 Z" fill="#FFE0D2" stroke="#FF8A5B" strokeWidth={4} transform={`translate(${-6 - wave(t, 2) * 6} ${-6 - wave(t, 2) * 6})`} />
          <Food id="cookie" x={210 - wave(t, 2) * 6} y={100 - wave(t, 2) * 6} s={30} />
        </Spot>
      </g>
      <Tag x={100} y={256} size={12} fill="#D6F5DC">Most days: whole foods</Tag>
      <Tag x={380} y={66} size={12} fill="#FFE0D2">Some of the time</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Carbs */
function Carbs({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="sugar" label="Sugars" pick={pick} picked={picked} at={[90, 140, 44]}>
          <Food id="banana" x={90} y={216} s={60} />
          <Bead x={78} y={140 + Math.sin(t * 3) * 4} r={12} fill="#FFC83D" />
          <Bead x={102} y={140 - Math.sin(t * 3) * 4} r={12} fill="#FF8FB1" />
          <Tag x={90} y={262} size={12}>Sugars</Tag>
        </Spot>
        <Spot id="starch" label="Starches" pick={pick} picked={picked} at={[240, 140, 60]}>
          <Food id="bread" x={240} y={216} s={60} />
          {Array.from({ length: 8 }, (_, i) => (
            <Bead key={i} x={184 + i * 16} y={140 + Math.sin(t * 3 + i * 0.7) * 8} r={8} />
          ))}
          <Tag x={240} y={262} size={12}>Starches: long chains</Tag>
        </Spot>
        <Spot id="fiber" label="Fiber" pick={pick} picked={picked} at={[390, 140, 44]}>
          <Food id="broccoli" x={390} y={216} s={60} />
          {Array.from({ length: 4 }, (_, i) => (
            <path key={i} d={`M352 ${122 + i * 12} q 20 ${-12 + Math.sin(t * 2 + i) * 4} 38 0 t 38 0`} stroke="#3FB950" strokeWidth={4} fill="none" strokeLinecap="round" />
          ))}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={364 + i * 13} y1={116} x2={370 + i * 13} y2={164} stroke="#1F7A34" strokeWidth={3} strokeLinecap="round" />
          ))}
          <Tag x={390} y={262} size={12}>Fiber: tough mesh</Tag>
        </Spot>
      </Layer>
      <Layer k={k[1]!}>
        <Snip t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[2]!}>
        <ToCells t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[3]!}>
        <FiberTube t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Snip({ t, pick, picked }: P) {
  const q = loop(t, 4);
  const cut = Math.floor(q * 9);
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const loose = i < cut;
        const x = 120 + i * 30 + (loose ? (i - 3.5) * 8 : 0);
        const y = 150 + (loose ? Math.sin(t * 3 + i) * 16 + (i % 2 ? 22 : -22) : 0);
        return (
          <g key={i}>
            {!loose && i < 7 && i + 1 >= cut && <line x1={x} y1={y} x2={x + 30} y2={150} stroke="#C98A00" strokeWidth={4} />}
            <Bead x={x} y={y} r={11} />
          </g>
        );
      })}
      <Spot id="enzyme" label="Enzyme" pick={pick} picked={picked} at={[120 + Math.min(cut, 7) * 30 + 15, 108, 22]}>
        <g transform={`translate(${120 + Math.min(cut, 7) * 30 + 15} 110)`}>
          <path d={`M0 0 L18 ${-6 - wave(t, 0.4) * 8} A20 20 0 1 0 18 ${6 + wave(t, 0.4) * 8} Z`} fill="#58A6FF" stroke={INK} strokeWidth={2} transform="rotate(90)" />
        </g>
      </Spot>
      <Tag x={240} y={248} size={13} fill="#FFE9B0">Snip, snip: single glucose beads</Tag>
    </g>
  );
}

function ToCells({ t, pick, picked }: P) {
  const road = spline([[30, 160], [140, 130], [240, 170], [340, 130], [450, 160]], 10);
  return (
    <g>
      <path d={pathD(road)} stroke="#F26B6B" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={pathD(road)} stroke="#FF9A9A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
      {Array.from({ length: 7 }, (_, i) => {
        const [x, y] = along(road, loop(t, 4, i / 7));
        return <Bead key={i} x={x} y={y} r={7} rot={t * 90} />;
      })}
      {[110, 240, 370].map((cx, i) => (
        <Spot key={cx} id={i === 1 ? 'brain' : 'cell'} label={i === 1 ? 'Brain cell' : 'Cell'} pick={pick} picked={picked} at={[cx, 236, 30]}>
          <circle cx={cx} cy={236} r={28} fill={i === 1 ? '#F4A6C6' : '#FFD9C2'} stroke={i === 1 ? '#C25E8C' : '#E39B6E'} strokeWidth={3} />
          <path d={`M${cx} ${230 - wave(t, 0.6, i / 3) * 10} q 10 12 0 20 q -10 -8 0 -20`} fill="#FF8A2B" />
          <path d={`M${cx} ${236 - wave(t, 0.6, i / 3) * 6} q 5 7 0 12 q -5 -5 0 -12`} fill="#FFC83D" />
          <Bead x={cx} y={lerp(174, 210, loop(t, 1.4, i / 3))} r={5} />
        </Spot>
      ))}
      <Name x={110} y={281}>Body cell</Name>
      <Name x={240} y={281}>Brain cell</Name>
      <Name x={370} y={281}>Body cell</Name>
      <Name x={8} y={194} anchor="start" to={[40, 174]}>Blood vessel</Name>
      <Tag x={240} y={86} size={12} fill="#FFE9B0">Blood carries glucose; cells burn it for energy</Tag>
    </g>
  );
}

function FiberTube({ t, pick, picked }: P) {
  const q = loop(t, 4);
  return (
    <g>
      <rect x={30} y={110} width={420} height={70} rx={35} fill="#FFB26B" stroke="#D98436" strokeWidth={4} />
      <rect x={40} y={122} width={400} height={46} rx={23} fill="#FFE3C4" />
      <Spot id="fiber2" label="Fiber" pick={pick} picked={picked} at={[lerp(60, 420, q), 145, 26]}>
        <g transform={`translate(${lerp(60, 420, q)} 145) rotate(${q * 360})`}>
          {[0, 60, 120].map((a) => (
            <ellipse key={a} rx={20} ry={6} fill="none" stroke="#3FB950" strokeWidth={4} transform={`rotate(${a})`} />
          ))}
        </g>
      </Spot>
      {[0, 1, 2, 3].map((i) => {
        const b = loop(t, 1.6, i / 4);
        return <Bead key={i} x={100 + i * 80} y={lerp(140, 210, b)} r={6} />;
      })}
      <Name x={30} y={92} anchor="start" to={[56, 114]}>Intestine</Name>
      <Tag x={240} y={94} size={12} fill="#D6F5DC">Fiber rolls all the way through</Tag>
      {['potato', 'rice', 'pasta'].map((f, i) => (
        <Food key={f} id={f} x={150 + i * 90} y={246} s={46} />
      ))}
      <Tag x={240} y={286} size={11}>Not sweet, but full of starch</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Protein: the body's builder */
const AMINO = ['#FF6B6B', '#FFC83D', '#3FB950', '#58A6FF', '#B47CFF', '#FF8A5B', '#2BC4B4', '#F06BB8'];
function Building({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="chain" label="Protein chain" pick={pick} picked={picked} at={[240, 150, 80]}>
          {Array.from({ length: 16 }, (_, i) => {
            const x = 70 + i * 22;
            const y = 150 + Math.sin(t * 2 + i * 0.5) * 26;
            return <circle key={i} cx={x} cy={y} r={10} fill={AMINO[(i * 3) % 8]} stroke="#fff" strokeWidth={2} />;
          })}
        </Spot>
        <Tag x={240} y={238} size={13} fill="#fff">Beads = amino acids. 20 kinds!</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <BreakApart t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[2]!}>
        <Rebuild t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[3]!}>
        <ProteinJobs t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function BreakApart({ t, pick, picked }: P) {
  const q = loop(t, 4);
  const apart = ease(clamp((q - 0.25) * 2));
  return (
    <g>
      {['egg', 'black-beans', 'tofu'].map((f, i) => (
        <Food key={f} id={f} x={60} y={100 + i * 64} s={48} />
      ))}
      <Spot id="gut" label="Stomach and intestine" pick={pick} picked={picked} at={[210, 160, 50]}>
        <ellipse cx={210} cy={160} rx={70} ry={56} fill="#FFE1E4" stroke="#B84459" strokeWidth={3} />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={170 + i * 12 + apart * Math.cos(i * 2.1) * 26} cy={160 + Math.sin(t * 3 + i) * 4 + apart * Math.sin(i * 2.1) * 26} r={7} fill={AMINO[i]} stroke="#fff" strokeWidth={1.5} />
        ))}
      </Spot>
      <Spot id="bloodstream" label="Blood" pick={pick} picked={picked} at={[380, 160, 30]}>
        <path d="M300 160 H460" stroke="#F26B6B" strokeWidth={28} strokeLinecap="round" />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={300 + loop(t, 3, i / 6) * 160} cy={160 + Math.sin(t * 4 + i) * 6} r={6} fill={AMINO[i + 1]} stroke="#fff" strokeWidth={1.5} />
        ))}
      </Spot>
      <Name x={210} y={84} to={[210, 104]}>Stomach and intestine</Name>
      <Name x={380} y={122} to={[380, 146]}>Blood</Name>
      <Tag x={210} y={240} size={12} fill="#FFE9B0">Chains broken into single beads</Tag>
    </g>
  );
}

function Rebuild({ t, pick, picked }: P) {
  const q = loop(t, 5);
  const linked = Math.floor(clamp(q * 1.6) * 10);
  const fold = ease(clamp((q - 0.65) * 3));
  return (
    <g>
      <Spot id="cell" label="Cell" pick={pick} picked={picked} at={[240, 160, 110]}>
        <ellipse cx={240} cy={160} rx={190} ry={110} fill="#FFF0E0" stroke="#E39B6E" strokeWidth={4} />
        <circle cx={380} cy={120} r={28} fill="#E9D7FF" stroke="#B47CFF" strokeWidth={3} />
      </Spot>
      {Array.from({ length: 10 }, (_, i) => {
        const straightX = 120 + i * 24;
        const straightY = 170;
        const a = i * 0.62;
        const coilX = 240 + Math.cos(a) * (18 + i * 3.5);
        const coilY = 170 + Math.sin(a) * (18 + i * 3.5);
        const loose = i >= linked;
        const x = loose ? 110 + ((i * 53) % 260) + Math.sin(t * 2 + i) * 6 : lerp(straightX, coilX, fold);
        const y = loose ? 90 + ((i * 37) % 60) : lerp(straightY, coilY, fold);
        return <circle key={i} cx={x} cy={y} r={9} fill={AMINO[(i * 5) % 8]} stroke="#fff" strokeWidth={2} />;
      })}
      <Name x={40} y={64} anchor="start" to={[90, 90]}>Body cell</Name>
      <Tag x={240} y={252} size={12} fill="#FFE9B0">{fold > 0.5 ? 'Folded into its shape!' : 'Linked in a new order'}</Tag>
    </g>
  );
}

function ProteinJobs({ t, pick, picked }: P) {
  const squeeze = wave(t, 1.2);
  return (
    <g>
      <Spot id="muscle" label="Muscle" pick={pick} picked={picked} at={[130, 110, 44]}>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={86 + squeeze * 8} y={92 + i * 14} width={88 - squeeze * 16} height={10} rx={5} fill="#F27B86" stroke="#B84459" strokeWidth={2} />
        ))}
        <Tag x={130} y={160} size={11}>Muscle</Tag>
      </Spot>
      <Spot id="enzyme2" label="Enzyme" pick={pick} picked={picked} at={[350, 110, 44]}>
        <path d={`M330 110 L352 ${100 - wave(t, 0.5) * 10} A26 26 0 1 0 352 ${120 + wave(t, 0.5) * 10} Z`} fill="#58A6FF" stroke={INK} strokeWidth={2} />
        <rect x={380 - loop(t, 1) * 30} y={104} width={12} height={12} rx={3} fill="#FFC83D" />
        <Tag x={350} y={160} size={11}>Enzyme</Tag>
      </Spot>
      <Spot id="antibody" label="Antibody" pick={pick} picked={picked} at={[130, 230, 44]}>
        <path d="M130 260 V232 L110 208 M130 232 L150 208" stroke="#3FB950" strokeWidth={8} strokeLinecap="round" fill="none" />
        <g transform={`translate(${lerp(190, 152, wave(t, 2))} 204)`}>
          <circle r={12} fill="#9C7BD9" />
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={Math.cos(i) * 14} cy={Math.sin(i) * 14} r={3} fill="#9C7BD9" />
          ))}
        </g>
        <Tag x={130} y={286} size={11}>Antibody</Tag>
      </Spot>
      <Spot id="message" label="Messenger" pick={pick} picked={picked} at={[350, 230, 44]}>
        <path d={`M300 236 Q 350 ${200 - wave(t, 2) * 10} 400 236`} stroke={INK} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="4 6" fill="none" />
        <g transform={`translate(${lerp(300, 400, loop(t, 2.2))} ${226 - Math.sin(loop(t, 2.2) * Math.PI) * 26})`}>
          <rect x={-14} y={-10} width={28} height={20} rx={3} fill="#fff" stroke="#FF8A5B" strokeWidth={2.5} />
          <path d="M-14 -10 L0 2 L14 -10" stroke="#FF8A5B" strokeWidth={2.5} fill="none" />
        </g>
        <Tag x={350} y={286} size={11}>Messenger</Tag>
      </Spot>
    </g>
  );
}

/* ---------------------------------------------------------------- Different foods, different jobs */
const PLAYERS = [
  { id: 'p-protein', name: 'Protein', color: '#B47CFF', job: 'Builds' },
  { id: 'p-calcium', name: 'Calcium', color: '#58A6FF', job: 'Bones' },
  { id: 'p-iron', name: 'Iron', color: '#E5484D', job: 'Oxygen' },
  { id: 'p-a', name: 'Vit A', color: '#FF8A2B', job: 'Eyes' },
  { id: 'p-c', name: 'Vit C', color: '#FFC83D', job: 'Healing' },
  { id: 'p-fiber', name: 'Fiber', color: '#3FB950', job: 'Gut' },
];
function Jobs({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const spot = Math.floor(t / 1.2) % 6;
  const foods = [
    { id: 'milk', has: [0.3, 1, 0, 0.2, 0, 0] },
    { id: 'black-beans', has: [0.8, 0.2, 0.6, 0, 0, 1] },
    { id: 'orange', has: [0, 0.1, 0, 0.1, 1, 0.5] },
  ];
  return (
    <g>
      <Layer k={k[0]!}>
        {PLAYERS.map((p, i) => {
          const x = 70 + (i % 3) * 170;
          const y = 110 + Math.floor(i / 3) * 110;
          const on = spot === i;
          return (
            <Spot key={p.id} id={p.id} label={p.name} pick={pick} picked={picked}>
              <circle cx={x} cy={y + (on ? -6 * wave(t, 0.6) : 0)} r={on ? 36 : 30} fill={p.color} stroke="#fff" strokeWidth={4} />
              <text x={x} y={y + 5 + (on ? -6 * wave(t, 0.6) : 0)} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">
                {p.name}
              </text>
              <Tag x={x} y={y + 50} size={11} fill={on ? '#FFE066' : '#fff'}>{p.job}</Tag>
            </Spot>
          );
        })}
      </Layer>
      <Layer k={k[1]!}>
        {foods.map((f, i) => (
          <g key={f.id} transform={`translate(${30 + i * 150} 70)`}>
            <rect x={0} y={0} width={130} height={200} rx={18} fill="#fff" opacity={0.85} />
            <Food id={f.id} x={65} y={40} s={56} />
            {PLAYERS.map((p, j) => (
              <g key={p.id}>
                <rect x={10} y={78 + j * 19} width={110} height={13} rx={6.5} fill="#EEF1F8" />
                <rect x={10} y={78 + j * 19} width={110 * f.has[j]! * (0.8 + 0.2 * wave(t, 2, j / 6))} height={13} rx={6.5} fill={p.color} />
                <text x={14} y={88 + j * 19} fontSize={9} fontWeight={800} fill={INK}>
                  {p.name}
                </text>
              </g>
            ))}
          </g>
        ))}
      </Layer>
      <Layer k={k[2]!}>
        <Puzzle t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Puzzle({ t, pick, picked }: P) {
  const q = loop(t, 6);
  const filled = Math.floor(clamp(q * 1.3) * 7);
  const foods = ['tofu', 'milk', 'lentils', 'carrot', 'strawberries', 'oatmeal'];
  return (
    <g>
      <Spot id="team" label="The whole team" pick={pick} picked={picked} at={[240, 166, 110]}>
        {PLAYERS.map((p, i) => {
          const x = 130 + (i % 3) * 110;
          const y = 110 + Math.floor(i / 3) * 100;
          const on = i < filled;
          return (
            <g key={p.id}>
              <rect x={x - 46} y={y - 42} width={92} height={84} rx={16} fill={on ? p.color : '#fff'} stroke={p.color} strokeWidth={3} strokeDasharray={on ? undefined : '6 5'} />
              {on && <Food id={foods[i]!} x={x} y={y - 6} s={44} />}
              <text x={x} y={y + 32} textAnchor="middle" fontSize={11} fontWeight={800} fill={on ? '#fff' : p.color}>
                {p.job}
              </text>
            </g>
          );
        })}
      </Spot>
      {filled >= 6 && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={90 + i * 100} y={60} r={10} t={t} phase={i / 4} />)}
      <Tag x={240} y={282} size={12} fill="#D6F5DC">{filled >= 6 ? 'Every job covered!' : 'Each food covers some jobs'}</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Be a food detective */
function Detective({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const sweep = loop(t, 4);
  const mx = lerp(80, 400, wave(t, 4));
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="scale" label="Lab scale" pick={pick} picked={picked} at={[110, 200, 50]}>
          <rect x={60} y={214} width={100} height={30} rx={8} fill="#5E6A8C" />
          <rect x={70} y={204} width={80} height={10} rx={4} fill="#94A0C2" />
          <Food id="broccoli" x={110} y={176 - wave(t, 1.4) * 4} s={56} />
          <rect x={84} y={222} width={52} height={14} rx={3} fill="#C9F7D2" />
          <text x={110} y={233} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>{Math.round(98 + wave(t, 1.4) * 4)} g</text>
        </Spot>
        <Spot id="tube" label="Test tube" pick={pick} picked={picked} at={[240, 170, 40]}>
          <rect x={226} y={110} width={28} height={110} rx={14} fill="#fff" stroke={INK} strokeWidth={3} />
          <rect x={229} y={160} width={22} height={57} rx={11} fill="#3FB950" opacity={0.75} />
          {[0, 1, 2].map((i) => {
            const b = loop(t, 1.2, i / 3);
            return <circle key={i} cx={236 + i * 6} cy={210 - b * 50} r={3} fill="#fff" opacity={1 - b} />;
          })}
        </Spot>
        <Spot id="database" label="Database" pick={pick} picked={picked} at={[380, 170, 56]}>
          <rect x={320} y={100} width={120} height={140} rx={12} fill={INK} />
          {Array.from({ length: 7 }, (_, i) => {
            const y = 116 + ((i * 18 + t * 20) % 126);
            return <rect key={i} x={332} y={y} width={40 + ((i * 29) % 56)} height={8} rx={4} fill={['#3FB950', '#FFC83D', '#58A6FF'][i % 3]} opacity={0.9} />;
          })}
        </Spot>
        <Tag x={240} y={270} size={12} fill="#fff">Measured in the lab, shared for free</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {['broccoli', 'potato', 'kiwi', 'chia-seeds'].map((f, i) => {
          const x = 90 + i * 100;
          const seen = Math.abs(mx - x) < 46;
          const badge = ['Vitamin C', 'Potassium', 'Vitamin C', 'Fiber'][i];
          return (
            <g key={f}>
              <Food id={f} x={x} y={190} s={64} />
              <Tag x={x} y={122} size={11} fill={seen ? '#FFE066' : '#fff'} opacity={seen ? 1 : 0.15}>{badge}</Tag>
            </g>
          );
        })}
        <Spot id="magnifier" label="Magnifier" pick={pick} picked={picked} at={[mx, 186, 40]}>
          <circle cx={mx} cy={186} r={40} fill="#E8F4FF" fillOpacity={0.35} stroke={INK} strokeWidth={6} />
          <line x1={mx + 28} y1={214} x2={mx + 54} y2={246} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </Spot>
        <Tag x={240} y={276} size={12} fill="#FFE9B0">Surprise sources!</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <rect x={40} y={60} width={400} height={220} rx={14} fill="#C89B6D" stroke="#8B5E34" strokeWidth={5} />
        {[
          [100, 120, 'apple'],
          [220, 110, 'yogurt'],
          [340, 130, 'lentils'],
          [150, 220, 'salmon'],
          [300, 222, 'spinach'],
        ].map(([x, y, f], i) => (
          <g key={i} transform={`rotate(${(i - 2) * 3} ${x} ${y})`}>
            <rect x={(x as number) - 34} y={(y as number) - 34} width={68} height={68} rx={6} fill="#fff" />
            <Food id={f as string} x={x as number} y={(y as number) - 2} s={50} />
            <circle cx={x as number} cy={(y as number) - 30} r={5} fill="#E5484D" />
          </g>
        ))}
        <path d={`M100 90 L220 80 L340 100 M220 80 L150 190 L300 192`} stroke="#E5484D" strokeWidth={2.5} fill="none" strokeDasharray="300" strokeDashoffset={300 - sweep * 300} />
        <Spot id="clue" label="Clue board" pick={pick} picked={picked} at={[400, 250, 22]}>
          <circle cx={400} cy={250} r={18} fill="#FFE066" stroke={INK} strokeWidth={2} />
          <text x={400} y={256} textAnchor="middle" fontSize={18} fontWeight={800} fill={INK}>?</text>
        </Spot>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Make a meal */
function Meal({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const q = loop(t, 5);
  const meals = [
    ['pasta', 'tomato', 'kale'],
    ['tortilla', 'egg', 'yellow-pepper'],
    ['bread', 'lentils', 'carrot'],
  ];
  const turn = t * 0.5;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="bowl" label="Bowl" pick={pick} picked={picked} at={[240, 210, 70]}>
          <path d="M160 190 h160 a80 60 0 0 1 -160 0 z" fill="#58A6FF" stroke="#2F6FC2" strokeWidth={4} />
          <ellipse cx={240} cy={190} rx={80} ry={14} fill="#DDEBFF" />
        </Spot>
        {['rice', 'black-beans', 'broccoli', 'carrot'].map((f, i) => {
          const drop = ease(clamp(q * 2 - i * 0.3));
          return <Food key={f} id={f} x={192 + i * 32} y={lerp(40, 178, drop)} s={40} />;
        })}
        {[
          ['Energy', '#FFC83D', 120],
          ['Building', '#B47CFF', 240],
          ['Vitamins', '#3FB950', 360],
        ].map(([label, c, x], i) => (
          <Tag key={label as string} x={x as number} y={270 - Math.max(0, Math.sin(t * 2 + i)) * 6} size={12} fill={c as string}>
            {label as string}
          </Tag>
        ))}
      </Layer>
      <Layer k={k[1]!}>
        {meals.map((m, i) => {
          const a = turn + (i * Math.PI * 2) / 3;
          const x = 240 + Math.cos(a) * 150;
          const y = 160 + Math.sin(a) * 50;
          const s = 0.75 + 0.25 * ((Math.sin(a) + 1) / 2);
          return (
            <Spot key={i} id={`meal${i}`} label="A meal" pick={pick} picked={picked}>
              <g transform={`translate(${x} ${y}) scale(${s})`}>
                <ellipse cx={0} cy={14} rx={62} ry={22} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
                {m.map((f, j) => (
                  <Food key={f} id={f} x={-30 + j * 30} y={0} s={40} />
                ))}
              </g>
            </Spot>
          );
        })}
        <Tag x={240} y={272} size={13} fill="#FFE9B0">Many right answers!</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="table" label="Family table" pick={pick} picked={picked} at={[240, 170, 90]}>
          <ellipse cx={240} cy={176} rx={170} ry={78} fill="#C89B6D" stroke="#8B5E34" strokeWidth={5} />
          {['sushi', 'taco', 'pizza', 'hummus', 'rice', 'pita'].map((f, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const x = 240 + Math.cos(a) * 112;
            const y = 172 + Math.sin(a) * 46;
            return (
              <g key={f}>
                <ellipse cx={x} cy={y + 8} rx={28} ry={11} fill="#fff" />
                <Food id={f} x={x} y={y} s={40} />
                {[0, 1].map((j) => {
                  const st = loop(t, 2, j / 2 + i / 6);
                  return <path key={j} d={`M${x - 6 + j * 12} ${y - 22 - st * 20} q 4 -6 0 -12`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={(1 - st) * 0.8} />;
                })}
              </g>
            );
          })}
        </Spot>
        <Tag x={240} y={282} size={12} fill="#fff">Every family’s table is different</Tag>
      </Layer>
    </g>
  );
}

export const U1B: Record<string, LiveScene> = {
  'fuel-calories': {
    Scene: Calories,
    tips: {
      ruler: { name: 'Ruler', text: 'Inches measure how long something is.' },
      clock: { name: 'Clock', text: 'Minutes measure how much time passes.' },
      meter: { name: 'Energy meter', text: 'Calories measure how much energy is in food.' },
      nuts: { name: 'Nuts', text: 'Nuts are small but packed with energy.' },
      cucumber: { name: 'Cucumber', text: 'Cucumber is mostly water, so it has very little energy.' },
      kid0: { name: 'Younger kids', text: 'Smaller, younger bodies usually need less energy.' },
      kid1: { name: 'Growing fast', text: 'Growing takes energy too!' },
      kid2: { name: 'Very active', text: 'Running and playing a lot uses more energy.' },
      plate: { name: 'Plate', text: 'Eat when hungry, and stop when you feel full.' },
    },
  },
  'fuel-processed': {
    Scene: Processed,
    tips: {
      wash: { name: 'Washing', text: 'Washing is a simple kind of processing.' },
      freeze: { name: 'Freezing', text: 'Frozen peas keep their nutrients and last for months.' },
      factory: { name: 'Factory steps', text: 'Highly processed foods go through many steps and get many added ingredients.' },
      most: { name: 'Most days', text: 'Mostly whole and lightly processed foods, like fruit, beans and whole grains.' },
      some: { name: 'Some of the time', text: 'Highly processed foods can be enjoyed some of the time.' },
    },
  },
  'fuel-carbs': {
    Scene: Carbs,
    tips: {
      sugar: { name: 'Sugars', text: 'The smallest carbs: one or two beads. Fruit and milk have natural sugars.' },
      starch: { name: 'Starches', text: 'Long chains of glucose beads, found in bread, rice, pasta and potatoes.' },
      fiber: { name: 'Fiber', text: 'Tough, tangled chains your body can’t snip apart.' },
      enzyme: { name: 'Enzyme', text: 'Enzymes snip starch chains into single glucose beads.' },
      cell: { name: 'Cell', text: 'Cells burn glucose for energy, like a little fire.' },
      brain: { name: 'Brain cell', text: 'Your brain runs on glucose all day long.' },
      fiber2: { name: 'Fiber', text: 'Fiber stays in your gut and helps food keep moving.' },
    },
  },
  'fuel-building': {
    Scene: Building,
    tips: {
      chain: { name: 'Protein chain', text: 'A protein is a long chain of amino acid beads.' },
      gut: { name: 'Stomach and intestine', text: 'Digestion breaks protein chains into single amino acids.' },
      bloodstream: { name: 'Blood', text: 'Blood carries the loose amino acids to your cells.' },
      cell: { name: 'Cell', text: 'Inside your cells, amino acids are linked into new proteins.' },
      muscle: { name: 'Muscle', text: 'Muscles are made of proteins that slide and squeeze.' },
      enzyme2: { name: 'Enzyme', text: 'Enzymes are proteins that cut food into tiny pieces.' },
      antibody: { name: 'Antibody', text: 'Antibodies are proteins that grab germs.' },
      message: { name: 'Messenger', text: 'Some proteins carry messages around your body.' },
    },
  },
  'fuel-jobs': {
    Scene: Jobs,
    tips: {
      'p-protein': { name: 'Protein', text: 'Builds and repairs your body.' },
      'p-calcium': { name: 'Calcium', text: 'Makes bones and teeth strong.' },
      'p-iron': { name: 'Iron', text: 'Helps your blood carry oxygen.' },
      'p-a': { name: 'Vitamin A', text: 'Helps your eyes see in dim light.' },
      'p-c': { name: 'Vitamin C', text: 'Helps cuts and scrapes heal.' },
      'p-fiber': { name: 'Fiber', text: 'Keeps your gut moving.' },
      team: { name: 'The whole team', text: 'Different foods together cover every job.' },
    },
  },
  'fuel-detective': {
    Scene: Detective,
    tips: {
      scale: { name: 'Lab scale', text: 'Scientists weigh food carefully before they test it.' },
      tube: { name: 'Test tube', text: 'Lab tests find out how much of each nutrient is inside.' },
      database: { name: 'Database', text: 'The results go into a big free database anyone can search.' },
      magnifier: { name: 'Magnifier', text: 'Look closely: many foods bring a surprise nutrient.' },
      clue: { name: 'Clue board', text: 'Detectives connect clues from real data.' },
    },
  },
  'fuel-meal': {
    Scene: Meal,
    tips: {
      bowl: { name: 'A meal bowl', text: 'Rice, beans and vegetables together bring energy, building materials and vitamins.' },
      meal0: { name: 'A meal', text: 'There are lots of ways to put a meal together.' },
      meal1: { name: 'A meal', text: 'Mix and match foods you like from different groups.' },
      meal2: { name: 'A meal', text: 'Soup with bread can bring several food groups.' },
      table: { name: 'Family table', text: 'Families eat different foods, at different times, with different traditions.' },
    },
  },
};
