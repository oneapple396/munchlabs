import type { ReactNode } from 'react';
import { clamp, ease, Food, INK, Layer, lerp, loop, Name, Sparkle, Spot, Tag, wave, type LiveScene, type SceneProps } from './kit';
import { Bar, Kid, useSteps, type P } from './u1b';
import { Brain } from './whyEat';

/** Unit 5's live diagrams: Food Explorers. */

/* ---------------------------------------------------------------- How flavor works */
const TASTES = [
  { id: 'sweet', label: 'Sweet', color: '#FF6FA8', food: 'strawberries' },
  { id: 'salty', label: 'Salty', color: '#58A6FF', food: 'pretzels' },
  { id: 'sour', label: 'Sour', color: '#B6D63A', food: 'kiwi' },
  { id: 'bitter', label: 'Bitter', color: '#2BA38C', food: 'kale' },
  { id: 'umami', label: 'Umami', color: '#FF8A2B', food: 'mushrooms' },
] as const;
/** Taste-bud bumps on the tongue, spread evenly (every part of the tongue senses every taste). */
const BUMPS = Array.from({ length: 34 }, (_, i) => {
  const row = Math.floor(i / 7);
  const col = i % 7;
  return [-72 + col * 24 + (row % 2) * 12, -36 + row * 18] as const;
}).filter(([x, y]) => (x / 92) ** 2 + ((y + 6) / 56) ** 2 < 1);
function Tongue({ x, y, s = 1, lit, color }: { x: number; y: number; s?: number; lit: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-100 -30 C -100 -60, 100 -60, 100 -30 C 100 30, 50 66, 0 66 C -50 66, -100 30, -100 -30 Z" fill="#F7909A" stroke="#D2566A" strokeWidth={4} />
      <path d="M0 -44 V 40" stroke="#D2566A" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      {BUMPS.map(([bx, by], i) => {
        const on = ((i * 7) % 5) / 5 < lit;
        return <circle key={i} cx={bx} cy={by} r={on ? 6 : 4.5} fill={on ? color : '#FBB6BE'} opacity={on ? 0.95 : 1} />;
      })}
    </g>
  );
}
function TasteBud({ x, y, t, color }: { x: number; y: number; t: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-46 40 C -60 0, -40 -44, 0 -44 C 40 -44, 60 0, 46 40 Z" fill="#FFD3D8" stroke="#D2566A" strokeWidth={3} />
      {[-24, -8, 8, 24].map((dx, i) => (
        <path key={dx} d={`M${dx} 36 C ${dx - 8} 10, ${dx * 0.4 - 4} -20, ${dx * 0.2} -36 C ${dx * 0.4 + 4} -20, ${dx + 8} 10, ${dx} 36 Z`} fill={wave(t, 1.2, i / 4) > 0.5 ? color : '#FFB0BA'} stroke="#D2566A" strokeWidth={1.5} />
      ))}
      <circle cx={0} cy={-46} r={5} fill="#fff" stroke="#D2566A" strokeWidth={2} />
    </g>
  );
}
function Senses({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const ti = Math.floor(t / 2.4) % 5;
  const taste = TASTES[ti]!;
  const q = (t % 2.4) / 2.4;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="tongue" label="Tongue" pick={pick} picked={picked} at={[150, 180, 70]}>
          <Tongue x={150} y={180} s={0.95} lit={ease(clamp(q * 3 - 0.9))} color={taste.color} />
        </Spot>
        <Food id={taste.food} x={lerp(150, 150, q)} y={lerp(60, 150, ease(clamp(q * 2)))} s={lerp(58, 30, clamp(q * 2))} opacity={1 - clamp(q * 3 - 1.6)} />
        <Spot id="bud" label="Taste bud" pick={pick} picked={picked} at={[370, 150, 56]}>
          <circle cx={370} cy={150} r={74} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
          <TasteBud x={370} y={160} t={t} color={taste.color} />
          <path d="M250 196 L300 160" stroke={INK} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="4 6" />
        </Spot>
        <Name x={40} y={110} anchor="start" to={[100, 160]}>Tongue</Name>
        <Name x={370} y={60} to={[370, 76]}>Taste bud</Name>
        {TASTES.map((x, i) => (
          <Spot key={x.id} id={x.id} label={x.label} pick={pick} picked={picked}>
            <Tag x={48 + i * 96} y={284} size={12} fill={i === ti ? x.color : '#fff'} color={i === ti ? '#fff' : INK}>
              {x.label}
            </Tag>
          </Spot>
        ))}
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="tongue2" label="Tongue" pick={pick} picked={picked} at={[100, 210, 50]}>
          <Tongue x={100} y={210} s={0.62} lit={1} color={taste.color} />
        </Spot>
        <Spot id="nerve" label="Nerve" pick={pick} picked={picked} at={[230, 150, 40]}>
          <path d="M120 180 C 170 120, 220 200, 270 130 S 330 100, 340 110" stroke="#FFC83D" strokeWidth={7} fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const p = loop(t, 0.9, i / 3);
            const xx = lerp(120, 340, p);
            const yy = 150 + Math.sin(p * Math.PI * 2.4 + 0.6) * 30 - p * 20;
            return <circle key={i} cx={xx} cy={yy} r={7} fill={taste.color} stroke="#fff" strokeWidth={2.5} />;
          })}
        </Spot>
        <Spot id="brain" label="Brain" pick={pick} picked={picked} at={[390, 110, 56]}>
          <Brain x={390} y={110} s={1.3} glow={wave(t, 0.9)} />
        </Spot>
        <g transform={`translate(390 ${200 + wave(t, 2.4) * -4})`}>
          <path d="M-60 -22 h120 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-50 l-10 12 l-10 -12 h-50 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10 z" transform="rotate(180)" fill="#fff" stroke={INK} strokeWidth={2} />
          <text y={7} textAnchor="middle" fontSize={20} fontWeight={800} fill={taste.color} stroke={INK} strokeWidth={3} paintOrder="stroke">
            {taste.label}!
          </text>
        </g>
        <Food id={taste.food} x={60} y={100} s={56} />
        <Name x={100} y={268}>Tongue</Name>
        <Name x={240} y={208} to={[236, 152]}>Nerve</Name>
        <Name x={300} y={50} anchor="end" to={[334, 80]}>Brain</Name>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="head" label="Mouth and nose" pick={pick} picked={picked} at={[150, 150, 80]}>
          {/* a side view: mouth below, nose space above, joined at the back */}
          <path d="M60 60 C 140 30, 240 50, 250 120 L 250 250 L 90 250 C 70 220, 50 200, 60 170 L 40 140 L 62 128 C 50 100, 50 80, 60 60 Z" fill="#FCE3D4" stroke="#E0A98C" strokeWidth={4} />
          <path d="M70 120 C 120 110, 180 112, 214 130 C 220 150, 214 170, 200 178" stroke="#B9D7FF" strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d="M84 186 C 130 170, 180 172, 200 186 C 210 200, 196 214, 150 214 C 110 214, 84 204, 84 186 Z" fill="#E8707F" />
          <Food id="strawberries" x={120} y={194} s={30} />
          {Array.from({ length: 6 }, (_, i) => {
            const p = loop(t, 2.2, i / 6);
            const pts = [[150, 190], [205, 178], [214, 140], [170, 116], [90, 120]];
            const seg = Math.min(3, Math.floor(p * 4));
            const f = p * 4 - seg;
            const a = pts[seg]!;
            const b = pts[seg + 1]!;
            return <circle key={i} cx={lerp(a[0]!, b[0]!, f)} cy={lerp(a[1]!, b[1]!, f) + Math.sin(t * 6 + i) * 3} r={5} fill="#FF6FA8" opacity={0.9 - p * 0.4} />;
          })}
          <Name x={140} y={96} to={[140, 114]}>Nose</Name>
          <Name x={150} y={238} to={[150, 214]}>Mouth</Name>
          <Tag x={150} y={276} size={11} fill="#DDEBFF">Smells float up to your nose</Tag>
        </Spot>
        <Spot id="mix" label="Flavor" pick={pick} picked={picked} at={[370, 160, 70]}>
          {[
            ['Taste', '#FF6FA8'],
            ['Smell', '#B47CFF'],
            ['Texture', '#FFC83D'],
            ['Temp', '#58A6FF'],
          ].map(([label, c], i) => {
            const a = t * 0.8 + (i * Math.PI) / 2;
            const r = 70 - wave(t, 3) * 30;
            return (
              <g key={label}>
                <circle cx={370 + Math.cos(a) * r} cy={160 + Math.sin(a) * r * 0.8} r={22} fill={c} opacity={0.9} />
                <text x={370 + Math.cos(a) * r} y={164 + Math.sin(a) * r * 0.8} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff">
                  {label}
                </text>
              </g>
            );
          })}
          <circle cx={370} cy={160} r={18 + wave(t, 3) * 10} fill="#fff" stroke={INK} strokeWidth={2} />
          <text x={370} y={164} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>Flavor</text>
        </Spot>
      </Layer>
      <Layer k={k[3]!}>
        <Spot id="newfood" label="A new food" pick={pick} picked={picked} at={[240, 160, 50]}>
          <circle cx={240} cy={160} r={56} fill="#fff" opacity={0.7} />
          <Food id="kiwi" x={240} y={160} s={80} rot={Math.sin(t) * 6} />
        </Spot>
        {[
          { id: 'look', label: 'Look', icon: 'M-14 0 Q 0 -14 14 0 Q 0 14 -14 0 Z', c: '#58A6FF' },
          { id: 'smell', label: 'Smell', icon: 'M-4 -12 q -8 10 0 14 q 8 4 0 14 M6 -12 q -8 10 0 14 q 8 4 0 14', c: '#B47CFF' },
          { id: 'touch', label: 'Touch', icon: 'M-8 12 v-16 a3 3 0 0 1 6 0 v8 v-14 a3 3 0 0 1 6 0 v14 v-10 a3 3 0 0 1 6 0 v18 q0 8 -9 8 h-4 q-5 0 -5 -8 z', c: '#FFC83D' },
        ].map((s, i) => {
          const a = t * 0.6 + (i * Math.PI * 2) / 3;
          const x = 240 + Math.cos(a) * 110;
          const y = 160 + Math.sin(a) * 80;
          const near = wave(t, 2, i / 3);
          return (
            <Spot key={s.id} id={s.id} label={s.label} pick={pick} picked={picked}>
              <line x1={240} y1={160} x2={x} y2={y} stroke={s.c} strokeWidth={3} strokeDasharray="4 6" opacity={near} />
              <circle cx={x} cy={y} r={26} fill={s.c} stroke="#fff" strokeWidth={3} />
              <path d={s.icon} transform={`translate(${x} ${y})`} fill={s.id === 'smell' ? 'none' : '#fff'} stroke="#fff" strokeWidth={s.id === 'smell' ? 3 : 0} />
              <Tag x={x} y={y + 40} size={10}>{s.label}</Tag>
            </Spot>
          );
        })}
        <Kid x={60} y={270} s={0.9} shirt="#FF8A5B" bounce={wave(t, 1.4) * 4} />
        <Kid x={420} y={270} s={0.9} shirt="#3FB950" hair="#E0B04A" bounce={wave(t, 1.4, 0.5) * 4} />
        <Tag x={240} y={286} size={12} fill="#D6F5DC">Exploring doesn’t mean eating</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Texture */
const FEELS = [
  { id: 'crunchy', food: 'carrot', c: '#FF8A2B' },
  { id: 'creamy', food: 'yogurt', c: '#B47CFF' },
  { id: 'chewy', food: 'bread', c: '#C98A4B' },
  { id: 'crispy', food: 'potato-chips', c: '#FFC83D' },
  { id: 'soft', food: 'banana', c: '#FF6FA8' },
  { id: 'juicy', food: 'watermelon', c: '#3FB950' },
];
const WATER = [
  { food: 'cucumber', pct: 95 },
  { food: 'watermelon', pct: 91 },
  { food: 'apple', pct: 86 },
  { food: 'almonds', pct: 4 },
  { food: 'popcorn', pct: 4 },
];
function Texture({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const on = Math.floor(t / 1.5) % FEELS.length;
  const bite = loop(t, 2.6);
  const grow = ease(clamp(loop(t, 6) * 3));
  return (
    <g>
      <Layer k={k[0]!}>
        {FEELS.map((f, i) => {
          const a = (i / FEELS.length) * Math.PI * 2 - Math.PI / 2;
          const x = 240 + Math.cos(a) * 150;
          const y = 160 + Math.sin(a) * 100;
          const hot = i === on;
          const s = hot ? 1 + wave(t, 0.5) * 0.08 : 1;
          return (
            <Spot key={f.id} id={f.id} label={f.id} pick={pick} picked={picked}>
              <circle cx={x} cy={y} r={hot ? 40 : 32} fill={hot ? f.c : '#fff'} opacity={hot ? 0.35 : 0.7} />
              <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
                <Food id={f.food} x={x} y={y} s={hot ? 62 : 48} />
              </g>
              {hot && f.id === 'crunchy' && [0, 1, 2].map((j) => <path key={j} d={`M${x + 30} ${y - 16 + j * 14} l12 ${-4 + j * 4}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
              {hot && f.id === 'juicy' && [0, 1, 2].map((j) => <circle key={j} cx={x - 20 + j * 20} cy={y + 30 + loop(t, 0.7, j / 3) * 20} r={4} fill="#58A6FF" />)}
            </Spot>
          );
        })}
        <text x={240} y={168} textAnchor="middle" fontSize={30} fontWeight={800} fill={FEELS[on]!.c} stroke="#fff" strokeWidth={6} paintOrder="stroke">
          {FEELS[on]!.id}
        </text>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="melon" label="Watermelon" pick={pick} picked={picked} at={[150, 160, 70]}>
          <path d="M60 120 A 100 100 0 0 0 260 120 Z" fill="#3FB950" />
          <path d="M70 120 A 90 90 0 0 0 250 120 Z" fill="#C9F0A8" />
          <path d="M78 120 A 82 82 0 0 0 242 120 Z" fill="#FF5E6E" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={110 + i * 25} cy={150 + (i % 2) * 18} rx={3} ry={5} fill={INK} />
          ))}
          {/* a bite out of the corner */}
          {Array.from({ length: 7 }, (_, j) => {
            const d = clamp(bite * 3 - 0.3);
            return <circle key={j} cx={150 + Math.cos(-0.4 - j * 0.38) * (40 + d * 60)} cy={120 + Math.sin(-0.4 - j * 0.38) * (20 + d * 50)} r={5 - d * 2} fill="#58A6FF" opacity={d > 0 ? 1 - d : 0} />;
          })}
          <g transform={`translate(150 ${lerp(60, 112, wave(t, 2.6))})`}>
            {[-20, -7, 7, 20].map((dx) => (
              <path key={dx} d={`M${dx - 6} 0 l6 10 l6 -10 z`} fill="#fff" stroke={INK} strokeWidth={1.5} />
            ))}
          </g>
        </Spot>
        <Spot id="cells" label="Plant cells" pick={pick} picked={picked} at={[350, 160, 70]}>
          <circle cx={350} cy={160} r={86} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => {
            const cx = 300 + (i % 3) * 50;
            const cy = 110 + Math.floor(i / 3) * 50;
            const pop = i % 3 === 0 ? ease(clamp(bite * 3 - 0.5)) : 0;
            return (
              <g key={i}>
                <rect x={cx - 22 - (1 - pop) * 0} y={cy - 22} width={44} height={44} rx={14} fill="#FF8A95" opacity={1 - pop} stroke="#D2566A" strokeWidth={2} />
                <circle cx={cx} cy={cy} r={12 * (1 - pop)} fill="#9FD3FF" />
                {pop > 0 && [0, 1, 2, 3].map((j) => <circle key={j} cx={cx + Math.cos(j * 1.6) * 30 * pop} cy={cy + Math.sin(j * 1.6) * 30 * pop} r={4} fill="#58A6FF" opacity={1 - pop * 0.6} />)}
              </g>
            );
          })}
        </Spot>
        <path d="M232 140 L 268 150" stroke={INK} strokeOpacity={0.3} strokeWidth={3} strokeDasharray="4 6" />
        <Tag x={150} y={246} size={12} fill="#DDEBFF">About 91% water</Tag>
        <Name x={350} y={60} to={[350, 74]}>Plant cells</Name>
        <Tag x={350} y={268} size={11}>Cells burst like water balloons</Tag>
      </Layer>
      <Layer k={k[2]!}>
        {WATER.map((w, i) => {
          const x = 70 + i * 86;
          return (
            <Spot key={w.food} id={`w-${w.food}`} label={w.food} pick={pick} picked={picked}>
              <Bar x={x - 18} y={70} w={36} h={150} k={(w.pct / 100) * grow} fill="#58A6FF" />
              <text x={x} y={62} textAnchor="middle" fontSize={14} fontWeight={800} fill={INK}>
                {Math.round(w.pct * grow)}%
              </text>
              <Food id={w.food} x={x} y={252} s={56} rot={w.pct < 10 ? Math.sin(t * 20) * wave(t, 1.2) * 4 : 0} />
            </Spot>
          );
        })}
        {[0, 1].map((j) => (
          <text key={j} x={328 + j * 86} y={210} textAnchor="middle" fontSize={13} fontWeight={800} fill="#FF8A2B" opacity={wave(t, 1.2)}>
            CRUNCH
          </text>
        ))}
        <Tag x={240} y={292} size={11} fill="#DDEBFF">How much is water?</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Cooking */
function Flame({ x, y, t, h = 1 }: { x: number; y: number; t: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${h})`}>
      {[-24, 0, 24].map((dx, i) => {
        const f = 1 + Math.sin(t * 12 + i * 2) * 0.15;
        return (
          <g key={dx} transform={`translate(${dx} 0) scale(1 ${f})`}>
            <path d="M0 0 C -12 -8, -10 -24, 0 -34 C 10 -24, 12 -8, 0 0 Z" fill="#FF8A2B" />
            <path d="M0 0 C -6 -5, -5 -14, 0 -20 C 5 -14, 6 -5, 0 0 Z" fill="#FFE066" />
          </g>
        );
      })}
    </g>
  );
}
const Germ = ({ x, y, r = 10, t, gone = 0 }: { x: number; y: number; r?: number; t: number; gone?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - gone * 0.7}) rotate(${t * 40})`} opacity={1 - gone}>
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * r * 1.5} y2={Math.sin(i * 0.785) * r * 1.5} stroke="#2BA38C" strokeWidth={2.5} strokeLinecap="round" />
    ))}
    <circle r={r} fill="#7FD4A1" stroke="#2BA38C" strokeWidth={2} />
    <circle cx={-3} cy={-2} r={1.8} fill={INK} />
    <circle cx={3} cy={-2} r={1.8} fill={INK} />
  </g>
);
function Thermo({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-10} y={-110} width={20} height={120} rx={10} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={18} r={16} fill="#F0566A" stroke={INK} strokeWidth={3} />
      <rect x={-5} y={10 - 112 * k} width={10} height={112 * k} rx={5} fill="#F0566A" />
    </g>
  );
}
function Cooking({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const heat = wave(t, 5);
  const cook = loop(t, 6);
  const hot = ease(clamp(cook * 1.6));
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="pan" label="Hot pan" pick={pick} picked={picked} at={[150, 190, 70]}>
          <Flame x={150} y={262} t={t} h={0.6 + heat * 0.6} />
          <rect x={70} y={210} width={160} height={22} rx={10} fill="#3C4566" />
          <rect x={226} y={214} width={80} height={12} rx={6} fill="#3C4566" />
          {/* egg: clear → white, runny → firm */}
          <path d={`M95 210 C 95 ${190 - hot * 8}, 130 ${184 - hot * 6}, 160 ${190 - hot * 4} C 200 ${188 - hot * 6}, 210 200, 205 210 Z`} fill={`rgba(255,255,255,${0.35 + hot * 0.65})`} stroke="#E0E6F2" strokeWidth={2} />
          <circle cx={150} cy={200 - hot * 4} r={13} fill="#FFC83D" />
        </Spot>
        <Spot id="molecules" label="Moving parts" pick={pick} picked={picked} at={[360, 130, 70]}>
          <circle cx={360} cy={130} r={80} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => {
            const sp = 1 + heat * 7;
            const jx = Math.sin(t * sp * 2 + i * 3) * (3 + heat * 10);
            const jy = Math.cos(t * sp * 2.3 + i * 5) * (3 + heat * 10);
            return <circle key={i} cx={320 + (i % 4) * 27 + jx} cy={100 + Math.floor(i / 4) * 30 + jy} r={8} fill={`rgb(${Math.round(lerp(88, 255, heat))},${Math.round(lerp(166, 138, heat))},${Math.round(lerp(255, 43, heat))})`} />;
          })}
        </Spot>
        <Tag x={360} y={232} size={12} fill={heat > 0.5 ? '#FFE0D2' : '#DDEBFF'}>{heat > 0.5 ? 'Hot: parts move fast' : 'Cool: parts move slowly'}</Tag>
        {[
          ['bread', 0],
          ['broccoli', 1],
        ].map(([f, i]) => (
          <g key={f as string} transform={`translate(${310 + (i as number) * 90} 276)`}>
            <Food id={f as string} x={0} y={0} s={40} />
            <circle r={18} fill={i ? '#3FB950' : '#B5762F'} opacity={hot * 0.25} />
          </g>
        ))}
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="pot" label="Boiling pot" pick={pick} picked={picked} at={[150, 170, 70]}>
          <Flame x={150} y={272} t={t} h={1} />
          <path d="M70 120 h160 v110 a20 20 0 0 1 -20 20 h-120 a20 20 0 0 1 -20 -20 z" fill="#94A0C2" />
          <rect x={78} y={130} width={144} height={100} rx={10} fill="#9FD3FF" />
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={95 + i * 22} cy={lerp(226, 136, loop(t, 1.2, i / 6))} r={4} fill="#fff" opacity={0.8} />
          ))}
          <Food id="broccoli" x={150} y={180} s={62} />
          {Array.from({ length: 6 }, (_, i) => {
            const p = loop(t, 3, i / 6);
            return (
              <text key={`c${i}`} x={150 + Math.cos(i * 1.1) * 40 * p} y={180 + Math.sin(i * 1.1) * 36 * p} textAnchor="middle" fontSize={11} fontWeight={800} fill="#FF8A2B" opacity={1 - p}>
                C
              </text>
            );
          })}
        </Spot>
        <Spot id="vitc" label="Vitamin C" pick={pick} picked={picked}>
          <Bar x={270} y={70} w={40} h={170} k={1 - cook * 0.45} fill="#FFC83D" />
          <Tag x={290} y={262} size={11}>Vitamin C</Tag>
        </Spot>
        <Spot id="carrot" label="Softer to chew" pick={pick} picked={picked} at={[400, 160, 50]}>
          <Food id="carrot" x={400} y={120} s={60} rot={-20} />
          <path d={`M370 200 q 30 ${-10 + hot * 22} 60 0`} stroke="#FF8A2B" strokeWidth={14} fill="none" strokeLinecap="round" />
          <Tag x={400} y={240} size={11}>{hot > 0.5 ? 'Softer to chew' : 'Crunchy and raw'}</Tag>
        </Spot>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="chicken" label="Chicken" pick={pick} picked={picked} at={[150, 170, 70]}>
          <circle cx={150} cy={170} r={88} fill="#fff" opacity={0.6} />
          <Food id="chicken" x={150} y={170} s={110} />
          {Array.from({ length: 7 }, (_, i) => {
            const a = i * 0.9 + t * 0.5;
            const gone = ease(clamp(hot * 1.4 - i * 0.06));
            return <Germ key={i} x={150 + Math.cos(a) * 66} y={170 + Math.sin(a) * 60} t={t + i} gone={gone} />;
          })}
        </Spot>
        <Spot id="thermo" label="Food thermometer" pick={pick} picked={picked} at={[320, 150, 50]}>
          <Thermo x={320} y={210} k={0.15 + hot * 0.75} />
          <line x1={332} y1={210 - 112 * 0.9 + 12} x2={352} y2={210 - 112 * 0.9 + 12} stroke={INK} strokeWidth={3} />
          <text x={358} y={124} fontSize={14} fontWeight={800} fill={INK}>
            {Math.round(lerp(40, 165, hot))}°F
          </text>
          {hot > 0.98 && <Sparkle x={345} y={100} t={t} r={10} />}
        </Spot>
        <Tag x={400} y={250} size={11} fill="#FFE9B0">Color can trick you:</Tag>
        <Tag x={400} y={274} size={11} fill="#FFE9B0">check the number!</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Where food comes from */
const Wheat = ({ x, y, s = 1, sway = 0 }: { x: number; y: number; s?: number; sway?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
    <path d="M0 0 V -60" stroke="#B5892F" strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <ellipse cx={-5} cy={-58 + i * 8} rx={4} ry={7} transform={`rotate(-30 -5 ${-58 + i * 8})`} fill="#E8B84A" />
        <ellipse cx={5} cy={-58 + i * 8} rx={4} ry={7} transform={`rotate(30 5 ${-58 + i * 8})`} fill="#E8B84A" />
      </g>
    ))}
    <ellipse cx={0} cy={-66} rx={3.5} ry={7} fill="#E8B84A" />
  </g>
);
const FIELD_TO_BREAD = [
  { id: 'field', x: 50, label: 'Grow' },
  { id: 'mill', x: 145, label: 'Grind' },
  { id: 'dough', x: 240, label: 'Mix' },
  { id: 'oven', x: 335, label: 'Bake' },
  { id: 'bread', x: 430, label: 'Eat!' },
];
function Origin({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const p = loop(t, 7);
  const stage = Math.min(4, Math.floor(p * 5));
  const pass = loop(t, 6);
  return (
    <g>
      <Layer k={k[0]!}>
        <path d="M50 230 H430" stroke={INK} strokeOpacity={0.2} strokeWidth={6} strokeDasharray="2 12" strokeLinecap="round" />
        {FIELD_TO_BREAD.map((s, i) => (
          <Spot key={s.id} id={s.id} label={s.label} pick={pick} picked={picked}>
            <circle cx={s.x} cy={150} r={i === stage ? 44 : 38} fill={i === stage ? '#FFE066' : '#fff'} opacity={0.85} />
            {s.id === 'field' && [-16, 0, 16].map((dx) => <Wheat key={dx} x={s.x + dx} y={182} s={0.8} sway={Math.sin(t * 2 + dx) * 6} />)}
            {s.id === 'mill' && (
              <g>
                <circle cx={s.x} cy={150} r={26} fill="#B7BCCB" stroke="#7D8499" strokeWidth={3} />
                <g transform={`rotate(${t * 120} ${s.x} 150)`}>
                  {[0, 1, 2, 3].map((j) => (
                    <line key={j} x1={s.x} y1={150} x2={s.x + Math.cos(j * 1.57) * 24} y2={150 + Math.sin(j * 1.57) * 24} stroke="#7D8499" strokeWidth={3} />
                  ))}
                </g>
                {[0, 1, 2].map((j) => (
                  <circle key={j} cx={s.x - 10 + j * 10} cy={lerp(178, 196, loop(t, 0.8, j / 3))} r={2.5} fill="#fff" stroke="#C9D3E6" />
                ))}
              </g>
            )}
            {s.id === 'dough' && <ellipse cx={s.x} cy={156} rx={30 + wave(t, 0.8) * 4} ry={20 - wave(t, 0.8) * 3} fill="#F6E2B8" stroke="#D9B77A" strokeWidth={3} />}
            {s.id === 'oven' && (
              <g>
                <rect x={s.x - 30} y={120} width={60} height={56} rx={8} fill="#5E6A8C" />
                <rect x={s.x - 22} y={130} width={44} height={30} rx={4} fill={`rgb(255,${Math.round(150 + wave(t, 1) * 60)},60)`} />
              </g>
            )}
            {s.id === 'bread' && <Food id="bread" x={s.x} y={150} s={64} />}
            <Tag x={s.x} y={206} size={11} fill={i === stage ? '#FFE066' : '#fff'}>{s.label}</Tag>
          </Spot>
        ))}
        {/* the grain traveling along */}
        <g transform={`translate(${lerp(50, 430, p)} ${230 - Math.abs(Math.sin(p * Math.PI * 5)) * 16})`}>
          {stage === 0 && <ellipse rx={5} ry={8} fill="#E8B84A" />}
          {stage === 1 && <circle r={8} fill="#fff" stroke="#C9D3E6" strokeWidth={2} />}
          {stage === 2 && <ellipse rx={12} ry={8} fill="#F6E2B8" stroke="#D9B77A" strokeWidth={2} />}
          {stage >= 3 && <ellipse rx={14} ry={9} fill="#D99A4E" stroke="#A8692A" strokeWidth={2} />}
        </g>
        <Tag x={240} y={60} size={12} fill="#fff">Bread starts as a grass!</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {[
          { id: 'apple-trip', y: 80, src: (
              <g>
                <rect x={-4} y={0} width={8} height={22} fill="#8B5A2B" />
                <circle cx={0} cy={-10} r={22} fill="#3FB950" />
                <circle cx={-8} cy={-14} r={4} fill="#F0566A" />
                <circle cx={8} cy={-4} r={4} fill="#F0566A" />
              </g>
            ), food: 'apple', mid: 'Pick', len: 0.5 },
          { id: 'milk-trip', y: 140, src: (
              <g>
                <path d="M-20 -14 l-10 -6 M20 -14 l10 -6" stroke="#E0C097" strokeWidth={5} strokeLinecap="round" />
                <rect x={-18} y={-20} width={36} height={38} rx={14} fill="#fff" stroke={INK} strokeWidth={2} />
                <path d="M-18 -10 q8 -2 10 -10 h-4 q-6 0 -6 6 z" fill={INK} />
                <circle cx={-7} cy={-6} r={2.5} fill={INK} />
                <circle cx={7} cy={-6} r={2.5} fill={INK} />
                <ellipse cx={0} cy={10} rx={14} ry={8} fill="#F7A8B8" />
              </g>
            ), food: 'milk', mid: 'Heat to make safe', len: 1 },
          { id: 'egg-trip', y: 200, src: (
              <g>
                <ellipse cx={0} cy={4} rx={18} ry={15} fill="#fff" stroke="#E0A98C" strokeWidth={2} />
                <circle cx={10} cy={-10} r={9} fill="#fff" stroke="#E0A98C" strokeWidth={2} />
                <path d="M6 -20 q2 -6 5 -1 q3 -5 5 1 z" fill="#F0566A" />
                <path d="M18 -10 l7 2 l-7 2 z" fill="#FFA726" />
                <circle cx={11} cy={-11} r={1.6} fill={INK} />
              </g>
            ), food: 'egg', mid: 'Collect', len: 0.5 },
          { id: 'tofu-trip', y: 260, src: <Food id="edamame" x={0} y={0} s={40} />, food: 'tofu', mid: 'Soak, grind, press', len: 1 },
        ].map((r, i) => {
          const q = loop(t, 3 + r.len * 2, i / 4);
          const end = 110 + r.len * 290;
          return (
            <Spot key={r.id} id={r.id} label={r.food} pick={pick} picked={picked}>
              <g transform={`translate(70 ${r.y})`}>{r.src}</g>
              <path d={`M100 ${r.y} H${end}`} stroke={INK} strokeOpacity={0.2} strokeWidth={4} strokeDasharray="6 8" />
              <Food id={r.food} x={lerp(100, end, ease(q))} y={r.y - Math.sin(q * Math.PI) * 6} s={36} />
              <Food id={r.food} x={end + 34} y={r.y} s={44} />
              <text x={(100 + end) / 2} y={r.y - 14} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK} opacity={0.7}>
                {r.mid}
              </text>
            </Spot>
          );
        })}
      </Layer>
      <Layer k={k[2]!}>
        {[
          { id: 'farmer', x: 50, shirt: '#3FB950', label: 'Farmer' },
          { id: 'baker', x: 145, shirt: '#fff', label: 'Baker' },
          { id: 'driver', x: 240, shirt: '#58A6FF', label: 'Driver' },
          { id: 'shop', x: 335, shirt: '#FF8A5B', label: 'Shopkeeper' },
        ].map((h, i) => {
          const mine = Math.floor(pass * 4) === i;
          return (
            <Spot key={h.id} id={h.id} label={h.label} pick={pick} picked={picked}>
              <Kid x={h.x} y={240} s={1.05} shirt={h.shirt} bounce={mine ? wave(t, 0.5) * 6 : 0} />
              <Tag x={h.x} y={272} size={11} fill={mine ? '#FFE066' : '#fff'}>{h.label}</Tag>
            </Spot>
          );
        })}
        {(() => {
          const x = lerp(50, 410, pass);
          const item = pass < 0.25 ? 'wheat' : 'bread';
          return item === 'wheat' ? <Wheat x={x + 20} y={170} s={0.8} /> : <Food id="bread" x={x + 20} y={150} s={40} />;
        })()}
        <ellipse cx={430} cy={200} rx={36} ry={14} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
        <Tag x={430} y={240} size={11} fill="#D6F5DC">Your plate</Tag>
        <Tag x={240} y={60} size={12} fill="#fff">Many hands bring food to your plate</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- One food, many dishes */
function Hub({ x, y, center, around, t, r = 70, label, pick, picked, id }: P & { x: number; y: number; center: ReactNode; around: string[]; r?: number; label: string; id: string }) {
  return (
    <Spot id={id} label={label} pick={pick} picked={picked}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeOpacity={0.15} strokeWidth={3} strokeDasharray="4 8" />
      {around.map((f, i) => {
        const a = t * 0.5 + (i / around.length) * Math.PI * 2;
        const fx = x + Math.cos(a) * r;
        const fy = y + Math.sin(a) * r * 0.8;
        return (
          <g key={f}>
            <line x1={x} y1={y} x2={fx} y2={fy} stroke="#FFC83D" strokeWidth={3} opacity={0.6} />
            <circle cx={fx} cy={fy} r={24} fill="#fff" />
            <Food id={f} x={fx} y={fy} s={40} />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={30} fill="#FFE066" />
      {center}
    </Spot>
  );
}
const SHIFTERS = [
  { id: 'soy', center: 'edamame', label: 'Soybeans', around: ['tofu', 'soy-drink', 'edamame'] },
  { id: 'milky', center: 'milk', label: 'Milk', around: ['cheese', 'yogurt', 'mozzarella'] },
  { id: 'spud', center: 'potato', label: 'Potato', around: ['french-fries', 'potato-chips', 'potato'] },
];
const MATCHES = [
  ['rice', 'sushi'],
  ['corn', 'taco'],
  ['tomato', 'pizza'],
  ['chickpeas', 'hummus'],
] as const;
function Many({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const sh = Math.floor(t / 3) % 3;
  const sq = (t % 3) / 3;
  const mi = Math.floor(t / 1.6) % MATCHES.length;
  return (
    <g>
      <Layer k={k[0]!}>
        <Hub id="wheat" label="Wheat" x={140} y={160} t={t} pick={pick} picked={picked} r={86} around={['bread', 'pasta', 'pita']} center={<Wheat x={140} y={184} s={0.7} sway={Math.sin(t * 2) * 5} />} />
        <Hub id="corn" label="Corn" x={350} y={160} t={-t} pick={pick} picked={picked} r={86} around={['tortilla', 'popcorn', 'taco']} center={<Food id="corn" x={350} y={160} s={52} />} />
        <Tag x={140} y={276} size={12} fill="#FFE9B0">Wheat</Tag>
        <Tag x={350} y={276} size={12} fill="#FFE9B0">Corn</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {SHIFTERS.map((s, i) => {
          const x = 80 + i * 160;
          const on = i === sh;
          return (
            <Spot key={s.id} id={s.id} label={s.label} pick={pick} picked={picked}>
              <circle cx={x} cy={110} r={on ? 40 : 32} fill={on ? '#FFE066' : '#fff'} />
              <Food id={s.center} x={x} y={110} s={on ? 58 : 46} />
              {s.around.map((f, j) => {
                const fx = x + (j - 1) * 48;
                const kk = on ? ease(clamp(sq * 3 - j * 0.4)) : 1;
                return (
                  <g key={f}>
                    <path d={`M${x} 140 Q ${x} 180 ${fx} 210`} stroke={on ? '#FFC83D' : INK} strokeOpacity={on ? 1 : 0.15} strokeWidth={3} fill="none" strokeDasharray={on ? '0' : '4 6'} />
                    <Food id={f} x={lerp(x, fx, kk)} y={lerp(130, 228, kk)} s={lerp(16, 40, kk)} />
                  </g>
                );
              })}
              <Tag x={x} y={270} size={11} fill={on ? '#FFE066' : '#fff'}>{s.label}</Tag>
            </Spot>
          );
        })}
      </Layer>
      <Layer k={k[2]!}>
        {MATCHES.map(([a, b], i) => {
          const y = 70 + i * 58;
          const on = i === mi;
          const q = on ? ease(clamp(((t % 1.6) / 1.6) * 2)) : 1;
          return (
            <Spot key={a} id={`m-${b}`} label={b} pick={pick} picked={picked}>
              <circle cx={90} cy={y} r={24} fill={on ? '#FFE066' : '#fff'} />
              <Food id={a} x={90} y={y} s={40} />
              <circle cx={390} cy={y} r={24} fill={on ? '#FFE066' : '#fff'} />
              <Food id={b} x={390} y={y} s={40} />
              <line x1={118} y1={y} x2={lerp(118, 362, q)} y2={y} stroke={on ? '#FF8A2B' : INK} strokeOpacity={on ? 1 : 0.2} strokeWidth={on ? 4 : 3} strokeLinecap="round" />
              {on && <circle cx={lerp(118, 362, q)} cy={y} r={6} fill="#FF8A2B" />}
            </Spot>
          );
        })}
        <Tag x={240} y={290} size={12} fill="#fff">Cooks everywhere turn one ingredient into many dishes</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Meals around the world */
const LAND = [
  'M40 70 C 70 50, 150 50, 170 80 C 180 100, 150 120, 130 140 C 115 150, 100 140, 90 120 C 70 110, 40 100, 40 70 Z',
  'M125 160 C 150 155, 175 175, 168 200 C 160 230, 145 260, 135 255 C 125 230, 115 200, 125 160 Z',
  'M222 70 C 240 58, 270 60, 275 80 C 270 96, 250 104, 232 100 C 222 94, 216 80, 222 70 Z',
  'M228 116 C 255 106, 290 116, 292 150 C 290 190, 270 220, 255 222 C 240 200, 225 160, 228 116 Z',
  'M285 60 C 330 45, 410 50, 430 80 C 440 110, 410 140, 370 150 C 340 160, 320 150, 300 130 C 285 110, 276 80, 285 60 Z',
  'M380 200 C 400 190, 430 196, 432 212 C 430 228, 400 234, 386 226 C 376 218, 374 208, 380 200 Z',
];
const PLACES = [
  { id: 'mexico', food: 'taco', x: 110, y: 128, label: 'Mexico' },
  { id: 'italy', food: 'pizza', x: 252, y: 92, label: 'Italy' },
  { id: 'india', food: 'curry', x: 340, y: 132, label: 'India' },
  { id: 'japan', food: 'sushi', x: 418, y: 96, label: 'Japan' },
];
const Curry = ({ x, y, s = 40 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 40})`}>
    <path d="M-18 0 h36 a18 14 0 0 1 -36 0 z" fill="#fff" stroke="#C9D3E6" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={18} ry={5} fill="#F2A23A" />
    <circle cx={-6} cy={-1} r={2.5} fill="#3FB950" />
    <circle cx={5} cy={1} r={2.5} fill="#F0566A" />
  </g>
);
const Dish = ({ id, x, y, s }: { id: string; x: number; y: number; s: number }) => (id === 'curry' ? <Curry x={x} y={y} s={s * 1.05} /> : <Food id={id} x={x} y={y} s={s} />);
function World({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const pi = Math.floor(t / 1.8) % PLACES.length;
  const fly = loop(t, 2.4);
  const leg = Math.floor(t / 2.4) % PLACES.length;
  const from = PLACES[leg]!;
  const to = PLACES[(leg + 2) % PLACES.length]!;
  const days = ['taco', 'pasta', 'sushi', 'curry', 'hummus'];
  const today = Math.floor(t / 1.2) % days.length;
  return (
    <g>
      <Layer k={k[0]!}>
        {LAND.map((d, i) => (
          <path key={i} d={d} fill="#9BD67B" stroke="#6FB24E" strokeWidth={2} />
        ))}
        {PLACES.map((p, i) => {
          const on = i === pi;
          const b = on ? wave(t, 0.9) * 8 : 0;
          return (
            <Spot key={p.id} id={p.id} label={p.label} pick={pick} picked={picked}>
              <circle cx={p.x} cy={p.y} r={5} fill={INK} />
              <g transform={`translate(0 ${-b})`}>
                <circle cx={p.x} cy={p.y - 40} r={on ? 28 : 22} fill="#fff" stroke={on ? '#FF8A2B' : INK} strokeOpacity={on ? 1 : 0.2} strokeWidth={3} />
                <path d={`M${p.x - 6} ${p.y - 16} L${p.x} ${p.y - 6} L${p.x + 6} ${p.y - 16}`} fill="#fff" />
                <Dish id={p.food} x={p.x} y={p.y - 40} s={on ? 44 : 34} />
              </g>
              <Tag x={p.x} y={p.y + 22} size={10} fill={on ? '#FFE066' : '#fff'}>{p.label}</Tag>
            </Spot>
          );
        })}
      </Layer>
      <Layer k={k[1]!}>
        {LAND.map((d, i) => (
          <path key={i} d={d} fill="#9BD67B" stroke="#6FB24E" strokeWidth={2} opacity={0.6} />
        ))}
        <Spot id="travel" label="Foods travel" pick={pick} picked={picked}>
          {(() => {
            const mx = (from.x + to.x) / 2;
            const my = Math.min(from.y, to.y) - 70;
            const x = (1 - fly) ** 2 * from.x + 2 * (1 - fly) * fly * mx + fly ** 2 * to.x;
            const y = (1 - fly) ** 2 * from.y + 2 * (1 - fly) * fly * my + fly ** 2 * to.y;
            return (
              <g>
                <path d={`M${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`} stroke="#FF8A2B" strokeWidth={3} strokeDasharray="6 6" fill="none" />
                <circle cx={x} cy={y} r={22} fill="#fff" stroke="#FF8A2B" strokeWidth={3} />
                <Dish id={from.food} x={x} y={y} s={32} />
              </g>
            );
          })()}
          {PLACES.map((p) => (
            <circle key={p.id} cx={p.x} cy={p.y} r={6} fill={INK} />
          ))}
        </Spot>
        <Spot id="week" label="A week of meals" pick={pick} picked={picked}>
          {days.map((d, i) => {
            const x = 80 + i * 80;
            const on = i === today;
            return (
              <g key={d}>
                <rect x={x - 34} y={226} width={68} height={60} rx={12} fill={on ? '#FFE066' : '#fff'} stroke={INK} strokeOpacity={0.15} strokeWidth={2} />
                <text x={x} y={242} textAnchor="middle" fontSize={10} fontWeight={800} fill={INK}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}
                </text>
                <Dish id={d} x={x} y={266} s={on ? 40 : 32} />
              </g>
            );
          })}
        </Spot>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="table" label="Shared table" pick={pick} picked={picked} at={[240, 170, 90]}>
          <ellipse cx={240} cy={180} rx={150} ry={70} fill="#E6B98A" stroke="#B5844F" strokeWidth={4} />
          <ellipse cx={240} cy={176} rx={140} ry={62} fill="#F4D3A8" />
          {['taco', 'sushi', 'pizza', 'curry', 'hummus', 'rice'].map((d, i) => {
            const a = t * 0.4 + (i / 6) * Math.PI * 2;
            return (
              <g key={d}>
                <ellipse cx={240 + Math.cos(a) * 100} cy={176 + Math.sin(a) * 38} rx={24} ry={14} fill="#fff" />
                <Dish id={d} x={240 + Math.cos(a) * 100} y={170 + Math.sin(a) * 38} s={34} />
              </g>
            );
          })}
        </Spot>
        {[
          [80, '#FF8A5B', '#5B3A29', '#F2C29B'],
          [400, '#3FB950', '#1F1A17', '#8D5B3E'],
          [170, '#B47CFF', '#E0B04A', '#F7D7C4'],
          [310, '#58A6FF', '#2D2017', '#C68C5D'],
        ].map(([x, shirt, hair, skin], i) => (
          <Kid key={i} x={x as number} y={i < 2 ? 210 : 290} s={i < 2 ? 0.9 : 0.8} shirt={shirt as string} hair={hair as string} skin={skin as string} bounce={wave(t, 1.6, i / 4) * 4} />
        ))}
        <Tag x={240} y={54} size={12} fill="#fff">No right or wrong way to eat</Tag>
      </Layer>
    </g>
  );
}

export const U5: Record<string, LiveScene> = {
  'explore-senses': {
    Scene: Senses,
    tips: {
      tongue: { name: 'Tongue', text: 'Your tongue is covered in tiny bumps that hold taste buds. Every part of it can sense every taste.' },
      bud: { name: 'Taste bud', text: 'Inside each taste bud are taste cells that sense what you eat.' },
      sweet: { name: 'Sweet', text: 'Sweet, like strawberries.' },
      salty: { name: 'Salty', text: 'Salty, like pretzels.' },
      sour: { name: 'Sour', text: 'Sour, like kiwi or lemon.' },
      bitter: { name: 'Bitter', text: 'Bitter, like kale.' },
      umami: { name: 'Umami', text: 'Umami is a savory taste, like mushrooms, tomatoes and cheese.' },
      tongue2: { name: 'Taste cells', text: 'Taste cells send a signal when they sense something.' },
      nerve: { name: 'Nerve', text: 'Signals zoom along nerves to your brain, super fast.' },
      brain: { name: 'Brain', text: 'Your brain reads the signals and decides what you’re tasting.' },
      head: { name: 'Mouth and nose', text: 'When you chew, smells float from the back of your mouth up into your nose.' },
      mix: { name: 'Flavor', text: 'Your brain mixes taste, smell, texture and temperature into flavor.' },
      newfood: { name: 'A new food', text: 'Explore a new food with your eyes, nose and fingers first.' },
      look: { name: 'Look', text: 'What color and shape is it?' },
      smell: { name: 'Smell', text: 'What does it smell like?' },
      touch: { name: 'Touch', text: 'Is it smooth, fuzzy, soft or hard?' },
    },
  },
  'explore-texture': {
    Scene: Texture,
    tips: {
      crunchy: { name: 'Crunchy', text: 'Raw carrots are crunchy.' },
      creamy: { name: 'Creamy', text: 'Yogurt is smooth and creamy.' },
      chewy: { name: 'Chewy', text: 'Bread can be soft and chewy.' },
      crispy: { name: 'Crispy', text: 'Chips are thin and crispy.' },
      soft: { name: 'Soft', text: 'Bananas are soft.' },
      juicy: { name: 'Juicy', text: 'Watermelon is juicy.' },
      melon: { name: 'Watermelon', text: 'Watermelon is about 91 percent water.' },
      cells: { name: 'Plant cells', text: 'Juicy fruit cells are like tiny water balloons that burst when you bite.' },
      'w-cucumber': { name: 'Cucumber', text: 'About 95 percent water.' },
      'w-watermelon': { name: 'Watermelon', text: 'About 91 percent water.' },
      'w-apple': { name: 'Apple', text: 'About 86 percent water.' },
      'w-almonds': { name: 'Almonds', text: 'Only about 4 percent water, so they’re crunchy.' },
      'w-popcorn': { name: 'Popcorn', text: 'Only about 4 percent water, so it’s crunchy.' },
    },
  },
  'explore-cooking': {
    Scene: Cooking,
    tips: {
      pan: { name: 'Hot pan', text: 'Heat turns a runny egg firm and white.' },
      molecules: { name: 'Moving parts', text: 'Heat makes the tiny parts of food move faster and change shape.' },
      pot: { name: 'Boiling pot', text: 'Some vitamin C escapes into hot cooking water.' },
      vitc: { name: 'Vitamin C', text: 'Vitamin C is delicate, and heat lowers it.' },
      carrot: { name: 'Softer to chew', text: 'Cooking makes some foods softer and easier to chew.' },
      chicken: { name: 'Chicken', text: 'Heat kills many germs and makes food safe to eat.' },
      thermo: { name: 'Food thermometer', text: 'Grown-ups check that chicken reaches 165 degrees Fahrenheit.' },
    },
  },
  'explore-origin': {
    Scene: Origin,
    tips: {
      field: { name: 'Field', text: 'Wheat is a grass that farmers grow in fields.' },
      mill: { name: 'Mill', text: 'Wheat seeds are ground into flour.' },
      dough: { name: 'Dough', text: 'Flour is mixed with water and more to make dough.' },
      oven: { name: 'Oven', text: 'The dough is baked.' },
      bread: { name: 'Bread', text: 'And that makes bread!' },
      'apple-trip': { name: 'Apple', text: 'A short trip: picked from the tree, then to the store.' },
      'milk-trip': { name: 'Milk', text: 'Milk comes from cows and is heated to make it safe.' },
      'egg-trip': { name: 'Egg', text: 'Eggs come from hens.' },
      'tofu-trip': { name: 'Tofu', text: 'Soybeans are soaked, ground and pressed into tofu.' },
      farmer: { name: 'Farmer', text: 'Farmers grow the wheat.' },
      baker: { name: 'Baker', text: 'Bakers turn flour into bread.' },
      driver: { name: 'Driver', text: 'Drivers carry food to stores.' },
      shop: { name: 'Shopkeeper', text: 'Shopkeepers get food ready for you to buy.' },
    },
  },
  'explore-many': {
    Scene: Many,
    tips: {
      wheat: { name: 'Wheat', text: 'Wheat becomes bread, pasta and pita.' },
      corn: { name: 'Corn', text: 'Corn becomes tortillas, popcorn and taco shells.' },
      soy: { name: 'Soybeans', text: 'Soybeans become tofu, soy drink and edamame.' },
      milky: { name: 'Milk', text: 'Milk becomes cheese and yogurt.' },
      spud: { name: 'Potato', text: 'Potatoes become fries, chips and baked potatoes.' },
      'm-sushi': { name: 'Rice', text: 'Rice becomes sushi.' },
      'm-taco': { name: 'Corn', text: 'Corn becomes taco shells.' },
      'm-pizza': { name: 'Tomato', text: 'Tomatoes become pizza sauce.' },
      'm-hummus': { name: 'Chickpeas', text: 'Chickpeas become hummus.' },
    },
  },
  'explore-world': {
    Scene: World,
    tips: {
      mexico: { name: 'Mexico', text: 'Tacos come from Mexico.' },
      italy: { name: 'Italy', text: 'Pizza comes from Italy.' },
      india: { name: 'India', text: 'Curry comes from India.' },
      japan: { name: 'Japan', text: 'Sushi comes from Japan.' },
      travel: { name: 'Foods travel', text: 'Today dishes travel all around the world, and people mix recipes to make new ones.' },
      week: { name: 'A week of meals', text: 'You might eat tacos on Monday and noodles on Tuesday.' },
      table: { name: 'Shared table', text: 'Every food culture is worth exploring.' },
    },
  },
};
