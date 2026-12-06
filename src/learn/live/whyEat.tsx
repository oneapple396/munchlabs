import { along, Food, Layer, INK, lerp, loop, Name, pathD, spline, Spot, Sparkle, Tag, useOn, wave, type LiveScene, type SceneProps } from './kit';

/**
 * Why do we eat? Four little worlds that crossfade with the reading: food powering the hidden jobs (heart, lungs,
 * brain), food becoming building blocks (a growing bone, new skin, stronger muscle), three foods doing three jobs,
 * and the hunger and fullness signals between tummy and brain.
 */

export function Brain({ x, y, s = 1, glow = 0 }: { x: number; y: number; s?: number; glow?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <ellipse cx={0} cy={0} rx={52} ry={40} fill="#FFE066" opacity={glow * 0.6} />}
      <path d="M-40 6 C -48 -20, -24 -38, -4 -32 C 10 -42, 38 -34, 40 -12 C 50 4, 40 26, 20 26 C 10 34, -12 34, -20 26 C -38 28, -44 18, -40 6 Z" fill="#F4A6C6" stroke="#C25E8C" strokeWidth={3} />
      <path d="M-28 -4 q8 -10 16 0 q8 10 16 0 M-20 12 q10 -8 20 0 q10 8 18 -2 M2 -26 q-4 10 4 18 M20 -20 q8 6 4 16" stroke="#C25E8C" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </g>
  );
}
function Heart({ x, y, beat }: { x: number; y: number; beat: number }) {
  const s = 1 + beat * 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 26 C -30 6, -36 -14, -22 -24 C -12 -30, -2 -24, 0 -16 C 2 -24, 12 -30, 22 -24 C 36 -14, 30 6, 0 26 Z" fill="#F0566A" stroke="#B02840" strokeWidth={3} />
      <path d="M-18 -14 q4 -6 10 -4" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
}
function Lungs({ x, y, breath }: { x: number; y: number; breath: number }) {
  const s = 0.92 + breath * 0.14;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -34 V -6 M0 -6 L-12 4 M0 -6 L12 4" stroke="#E79AA9" strokeWidth={6} strokeLinecap="round" fill="none" />
      {[-1, 1].map((side) => (
        <path
          key={side}
          transform={`translate(${side * 22} 14) scale(${side * s} ${s})`}
          d="M-6 -30 C -22 -26, -26 0, -22 22 C -18 34, -2 32, 4 22 C 8 6, 6 -18, -6 -30 Z"
          fill="#F7A9B8"
          stroke="#C76B82"
          strokeWidth={3}
        />
      ))}
    </g>
  );
}

const ROAD_BRAIN = spline([[240, 250], [236, 200], [244, 150], [240, 112]], 10);
const ROAD_HEART = spline([[232, 252], [200, 226], [168, 200], [150, 172]], 10);
const ROAD_LUNGS = spline([[248, 252], [286, 226], [318, 200], [332, 176]], 10);

function WhyEat({ step, t, pick, picked }: SceneProps) {
  const k = [useOn(step === 0, t), useOn(step === 1, t), useOn(step === 2, t), useOn(step === 3, t)];
  const beat = Math.max(0, Math.sin(t * 7.5)) ** 3;
  const breath = wave(t, 3.2);
  return (
    <g>
      {/* 1. Energy for the hidden jobs */}
      <Layer k={k[0]!}>
        {[ROAD_BRAIN, ROAD_HEART, ROAD_LUNGS].map((r, i) => (
          <path key={i} d={pathD(r)} stroke="#FFD34D" strokeWidth={6} strokeDasharray="2 10" strokeLinecap="round" fill="none" opacity={0.8} />
        ))}
        {[ROAD_BRAIN, ROAD_HEART, ROAD_LUNGS].flatMap((r, i) =>
          [0, 1, 2].map((j) => {
            const [x, y] = along(r, loop(t, 2.2, j / 3 + i * 0.11));
            return <path key={`${i}${j}`} d={`M${x - 3} ${y - 9} l7 0 -4 7 6 0 -10 12 3 -9 -6 0 z`} fill="#FFC83D" stroke="#C98A00" strokeWidth={1} />;
          }),
        )}
        <Spot id="brain" label="Brain" pick={pick} picked={picked} at={[240, 92, 46]}>
          <Brain x={240} y={92} glow={wave(t, 1.4)} />
        </Spot>
        <Spot id="heart" label="Heart" pick={pick} picked={picked} at={[146, 164, 36]}>
          <Heart x={146} y={164} beat={beat} />
        </Spot>
        <Spot id="lungs" label="Lungs" pick={pick} picked={picked} at={[334, 168, 44]}>
          <Lungs x={334} y={168} breath={breath} />
        </Spot>
        {/* most energy goes to the hidden jobs */}
        <g transform="translate(400 128)">
          <rect x={0} y={0} width={28} height={110} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
          <rect x={4} y={110 - 4 - 70 * (0.85 + 0.15 * wave(t, 2))} width={20} height={70 * (0.85 + 0.15 * wave(t, 2))} rx={5} fill="#F0566A" />
          <rect x={36} y={66} width={28} height={44} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
          <rect x={40} y={110 - 4 - 30 * (0.85 + 0.15 * wave(t, 2, 0.5))} width={20} height={30 * (0.85 + 0.15 * wave(t, 2, 0.5))} rx={5} fill="#58A6FF" />
          <Tag x={14} y={128} size={10}>
            Body
          </Tag>
          <Tag x={50} y={128} size={10}>
            Play
          </Tag>
        </g>
        <Plate t={t} />
        <Name x={300} y={56} anchor="start" to={[282, 70]}>Brain</Name>
        <Name x={146} y={112}>Heart</Name>
        <Name x={334} y={112}>Lungs</Name>
      </Layer>

      {/* 2. Building blocks */}
      <Layer k={k[1]!}>
        <Grow t={t} pick={pick} picked={picked} />
        <Plate t={t} />
      </Layer>

      {/* 3. Different foods, different jobs */}
      <Layer k={k[2]!}>
        <Jobs t={t} pick={pick} picked={picked} />
      </Layer>

      {/* 4. Hungry and full */}
      <Layer k={k[3]!}>
        <Signals t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Plate({ t }: { t: number }) {
  return (
    <g>
      <ellipse cx={240} cy={272} rx={70} ry={18} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
      <ellipse cx={240} cy={270} rx={52} ry={11} fill="#F3F6FF" />
      <Food id="apple" x={208} y={256 + Math.sin(t * 2) * 1.5} s={40} />
      <Food id="bread" x={242} y={252 + Math.sin(t * 2 + 1) * 1.5} s={42} />
      <Food id="egg" x={276} y={258 + Math.sin(t * 2 + 2) * 1.5} s={36} />
    </g>
  );
}

function Grow({ t, pick, picked }: { t: number; pick: (id: string) => void; picked: string | null }) {
  const g = loop(t, 6);
  const len = lerp(80, 128, Math.min(1, g * 1.2));
  const top = 196 - len;
  const colors = ['#FF8A5B', '#58A6FF', '#3FB950', '#B47CFF', '#FFC83D'];
  const heal = Math.min(1, loop(t, 5) * 1.3);
  return (
    <g>
      {/* a bone grows longer */}
      <Spot id="bone" label="Growing bone" pick={pick} picked={picked} at={[240, 150, 50]}>
        <g>
          <rect x={232} y={top + 8} width={16} height={len - 16} rx={8} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={3} />
          <path d={`M224 ${top + 4} a10 10 0 1 1 16 -6 a10 10 0 1 1 16 6 q-8 10 -16 10 q-8 0 -16 -10 z`} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={3} />
          <path d={`M224 192 a10 10 0 1 0 16 6 a10 10 0 1 0 16 -6 q-8 -10 -16 -10 q-8 0 -16 10 z`} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={3} />
          <line x1={228} y1={top + 14} x2={252} y2={top + 14} stroke="#FFB74D" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>
      </Spot>
      {/* blocks fly up from the food and click into place */}
      {[0, 1, 2, 3, 4].map((i) => {
        const q = loop(t, 2, i / 5);
        const x = lerp(220 + i * 10, 240, q);
        const y = lerp(250, top + 16, q);
        return <rect key={i} x={x - 6} y={y - 6} width={12} height={12} rx={3} fill={colors[i]} stroke="#fff" strokeWidth={1.5} transform={`rotate(${q * 180} ${x} ${y})`} opacity={q < 0.92 ? 1 : (1 - q) / 0.08} />;
      })}
      <Tag x={300} y={top + 12} size={11} fill="#FFE9B0">
        Growing!
      </Tag>
      {/* new skin on a scraped knee */}
      <Spot id="skin" label="New skin" pick={pick} picked={picked} at={[112, 140, 44]}>
        <circle cx={112} cy={140} r={40} fill="#F5C6A5" stroke="#C98D66" strokeWidth={3} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${92 + i * 12} ${126 + i * 2} l14 22`} stroke="#E0505F" strokeWidth={4} strokeLinecap="round" opacity={1 - heal} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={92 + (i % 3) * 14} y={124 + Math.floor(i / 3) * 12} width={12} height={10} rx={3} fill="#FAD9C1" stroke="#E4B08C" strokeWidth={1} opacity={Math.min(1, Math.max(0, heal * 9 - i))} />
        ))}
        <Sparkle x={150} y={108} t={t} />
        <Tag x={112} y={198} size={12} fill="#FFE0D2">New skin</Tag>
      </Spot>
      {/* a muscle gets stronger */}
      <Spot id="muscle" label="Stronger muscle" pick={pick} picked={picked} at={[372, 140, 46]}>
        <path d={`M330 170 C 330 ${120 - wave(t, 2.4) * 14}, 410 ${120 - wave(t, 2.4) * 14}, 414 170 Z`} fill="#F27B86" stroke="#B84459" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${344 + i * 18} 166 q 4 ${-30 - wave(t, 2.4) * 8} 10 -36`} stroke="#B84459" strokeOpacity={0.5} strokeWidth={2} fill="none" />
        ))}
        <rect x={326} y={168} width={92} height={10} rx={5} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
        <Tag x={372} y={198} size={12} fill="#FFE0E4">Muscle</Tag>
      </Spot>
    </g>
  );
}

const LANES = [
  { food: 'bread', x: 110, color: '#FFC83D', label: 'Energy' },
  { food: 'black-beans', x: 240, color: '#FF8A5B', label: 'Building' },
  { food: 'orange', x: 370, color: '#3FB950', label: 'Vitamins' },
];
function Jobs({ t, pick, picked }: { t: number; pick: (id: string) => void; picked: string | null }) {
  const charge = loop(t, 3);
  return (
    <g>
      {LANES.map((l, i) => (
        <g key={l.food}>
          <rect x={l.x - 44} y={60} width={88} height={226} rx={22} fill="#fff" opacity={0.55} />
          <Food id={l.food} x={l.x} y={244 + Math.sin(t * 2 + i) * 2} s={58} />
          {[0, 1, 2, 3].map((j) => {
            const q = loop(t, 1.8, j / 4 + i * 0.2);
            return <circle key={j} cx={l.x + Math.sin(q * 9 + j) * 8} cy={lerp(212, 140, q)} r={5} fill={l.color} stroke="#fff" strokeWidth={1.5} opacity={1 - q * 0.6} />;
          })}
          <Tag x={l.x} y={280} size={11} fill={l.color} color={INK}>
            {l.label}
          </Tag>
        </g>
      ))}
      {/* energy: a battery charging */}
      <Spot id="energy" label="Energy" pick={pick} picked={picked} at={[110, 106, 34]}>
        <rect x={86} y={80} width={48} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={3} />
        <rect x={102} y={72} width={16} height={8} rx={3} fill={INK} />
        <rect x={92} y={134 - 48 * charge} width={36} height={48 * charge} rx={6} fill="#FFC83D" />
        <path d="M112 94 l-8 14 h8 l-4 12 12 -16 h-8 l4 -10 z" fill={INK} opacity={0.75} />
      </Spot>
      {/* building: blocks stack into a wall */}
      <Spot id="build" label="Building materials" pick={pick} picked={picked} at={[240, 106, 36]}>
        {Array.from({ length: 6 }, (_, i) => {
          const shown = Math.floor(loop(t, 4) * 8) > i;
          return <rect key={i} x={214 + (i % 3) * 18} y={128 - Math.floor(i / 3) * 18} width={16} height={16} rx={4} fill={['#FF8A5B', '#F27B86', '#FFB26B'][i % 3]} stroke="#fff" strokeWidth={1.5} opacity={shown ? 1 : 0.15} />;
        })}
      </Spot>
      {/* vitamins: an eye and a shield */}
      <Spot id="vitamins" label="Vitamins" pick={pick} picked={picked} at={[370, 106, 36]}>
        <path d="M340 106 q30 -28 60 0 q-30 28 -60 0 z" fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx={370} cy={106} r={11} fill="#3FB950" />
        <circle cx={370} cy={106} r={5} fill={INK} />
        <circle cx={374} cy={102} r={2.5} fill="#fff" />
        <Sparkle x={398} y={84} t={t} fill="#3FB950" />
      </Spot>
    </g>
  );
}

function Signals({ t, pick, picked }: { t: number; pick: (id: string) => void; picked: string | null }) {
  const fill = loop(t, 7);
  const level = Math.min(1, fill * 1.25);
  const needle = lerp(-70, 70, level);
  const full = level > 0.85;
  return (
    <g>
      <defs>
        <clipPath id="we-tummy">
          <path d="M150 120 C 196 104, 240 130, 236 178 C 232 226, 180 246, 140 230 C 120 222, 108 200, 124 192 C 150 200, 170 180, 160 150 C 156 136, 150 128, 150 120 Z" />
        </clipPath>
      </defs>
      {/* the tummy fills as food goes in */}
      <Spot id="tummy" label="Stomach" pick={pick} picked={picked} at={[180, 178, 56]}>
        <path d="M150 120 C 196 104, 240 130, 236 178 C 232 226, 180 246, 140 230 C 120 222, 108 200, 124 192 C 150 200, 170 180, 160 150 C 156 136, 150 128, 150 120 Z" fill="#FFE1E4" stroke="#B84459" strokeWidth={3.5} />
        <g clipPath="url(#we-tummy)">
          <rect x={100} y={lerp(246, 110, level)} width={160} height={160} fill="#FFB26B" />
          <path d={`M100 ${lerp(246, 110, level)} q20 ${-6 + Math.sin(t * 4) * 3} 40 0 t40 0 t40 0 t40 0`} fill="#FFB26B" />
        </g>
        <path d="M150 122 v-42" stroke="#F6A77C" strokeWidth={12} strokeLinecap="round" />
      </Spot>
      {/* food drops in while hungry */}
      {!full &&
        [0, 1].map((i) => {
          const q = loop(t, 1.4, i / 2);
          return <Food key={i} id={['apple', 'bread'][i]!} x={148} y={lerp(40, 108, q)} s={24} opacity={1 - q * 0.5} />;
        })}
      {/* stretch signals travel up to the brain */}
      {[0, 1, 2].map((i) => {
        const q = loop(t, 1.6, i / 3);
        return <path key={i} d={pathD(spline([[214, 140], [270, 110], [320, 88]], 4))} stroke="#B47CFF" strokeWidth={4} strokeDasharray={`10 ${200}`} strokeDashoffset={-q * 120} fill="none" strokeLinecap="round" opacity={0.4 + level * 0.6} />;
      })}
      <Spot id="brain2" label="Brain" pick={pick} picked={picked} at={[350, 80, 44]}>
        <Brain x={350} y={80} s={0.85} glow={full ? wave(t, 0.8) : 0} />
      </Spot>
      <Name x={350} y={28}>Brain</Name>
      <Name x={106} y={206} anchor="end" to={[124, 204]}>Stomach</Name>
      {/* the hungry-to-full dial */}
      <Spot id="dial" label="Hunger dial" pick={pick} picked={picked} at={[372, 214, 52]}>
        <path d="M322 230 a50 50 0 0 1 100 0" fill="none" stroke="#FF8A5B" strokeWidth={14} strokeLinecap="round" />
        <path d="M372 180 a50 50 0 0 1 50 50" fill="none" stroke="#3FB950" strokeWidth={14} strokeLinecap="round" />
        <line x1={372} y1={230} x2={372 + Math.sin((needle * Math.PI) / 180) * 42} y2={230 - Math.cos((needle * Math.PI) / 180) * 42} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={372} cy={230} r={7} fill={INK} />
        <Tag x={324} y={256} size={11} fill="#FFE0D2">
          Hungry
        </Tag>
        <Tag x={420} y={256} size={11} fill="#D6F5DC">
          Full
        </Tag>
      </Spot>
      {full && <Tag x={350} y={130} size={13} fill="#D6F5DC">I’ve had enough!</Tag>}
    </g>
  );
}

export const WHY_EAT: LiveScene = {
  Scene: WhyEat,
  tips: {
    brain: { name: 'Brain', text: 'Your brain uses lots of energy, even while you sleep.' },
    heart: { name: 'Heart', text: 'Your heart beats all day and night, and every beat uses energy.' },
    lungs: { name: 'Lungs', text: 'Your breathing muscles work every moment to fill your lungs with air.' },
    bone: { name: 'Growing bone', text: 'Bones grow longer at their ends, built from the food you eat.' },
    skin: { name: 'New skin', text: 'A scrape heals as your body builds brand new skin cells.' },
    muscle: { name: 'Stronger muscle', text: 'Muscles use protein from food to repair and grow.' },
    energy: { name: 'Energy', text: 'Grains like bread and rice charge you up with energy.' },
    build: { name: 'Building materials', text: 'Beans, eggs and fish bring protein, the building material.' },
    vitamins: { name: 'Vitamins', text: 'Fruits and vegetables bring vitamins that help your eyes, skin and gut.' },
    tummy: { name: 'Stomach', text: 'As your stomach stretches, it sends a message to your brain.' },
    brain2: { name: 'Brain', text: 'Your brain reads the stomach’s messages and makes you feel full.' },
    dial: { name: 'Hunger dial', text: 'Hungry means eat. Full means you have had enough for now.' },
  },
};
