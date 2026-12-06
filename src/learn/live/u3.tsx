import { along, clamp, ease, Food, INK, Layer, lerp, loop, Name, pathD, spline, Sparkle, Spot, Tag, wave, type LiveScene, type SceneProps } from './kit';
import { Bar, Kid, useSteps, type P } from './u1b';

/** Unit 3's live diagrams: Colorful Helpers. */

const Coin = ({ x, y, r = 9, label = 'Ca', fill = '#58A6FF' }: { x: number; y: number; r?: number; label?: string; fill?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth={2} />
    <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * 0.95} fontWeight={800} fill="#fff">
      {label}
    </text>
  </g>
);
const Gear = ({ x, y, r, rot, fill }: { x: number; y: number; r: number; rot: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={-r * 0.16} y={-r - r * 0.2} width={r * 0.32} height={r * 0.4} rx={3} fill={fill} transform={`rotate(${i * 36})`} />
    ))}
    <circle r={r} fill={fill} />
    <circle r={r * 0.38} fill="#fff" opacity={0.8} />
  </g>
);
const Eye = ({ x, y, s = 1, iris = '#3FB950' }: { x: number; y: number; s?: number; iris?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 0 q30 -26 60 0 q-30 26 -60 0 z" fill="#fff" stroke={INK} strokeWidth={3} />
    <circle r={11} fill={iris} />
    <circle r={5} fill={INK} />
    <circle cx={4} cy={-4} r={2.5} fill="#fff" />
  </g>
);
const RBC = ({ x, y, r = 12, o2 = false }: { x: number; y: number; r?: number; o2?: boolean }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#E5484D" stroke="#A3122A" strokeWidth={2} />
    <circle cx={x} cy={y} r={r * 0.45} fill="#C81E3A" />
    {o2 && (
      <g>
        <circle cx={x + r * 0.7} cy={y - r * 0.8} r={r * 0.35} fill="#7CC4FF" stroke="#fff" strokeWidth={1.5} />
        <circle cx={x + r * 1.1} cy={y - r * 0.5} r={r * 0.35} fill="#7CC4FF" stroke="#fff" strokeWidth={1.5} />
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- Vitamins and minerals */
function Team({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        {[
          { x: 120, y: 130, r: 40, fill: '#FF8A2B', label: 'See', id: 'g-see' },
          { x: 240, y: 170, r: 52, fill: '#58A6FF', label: 'Bones', id: 'g-bones' },
          { x: 360, y: 128, r: 40, fill: '#E5484D', label: 'Blood', id: 'g-blood' },
        ].map((g, i) => (
          <Spot key={g.id} id={g.id} label={g.label} pick={pick} picked={picked}>
            <Gear x={g.x} y={g.y} r={g.r} rot={t * 40 * (i % 2 ? -1 : 1)} fill={g.fill} />
            <text x={g.x} y={g.y + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
              {g.label}
            </text>
          </Spot>
        ))}
        {/* tiny drops power giant jobs */}
        {Array.from({ length: 8 }, (_, i) => {
          const q = loop(t, 2, i / 8);
          const tx = [120, 240, 360][i % 3]!;
          return <circle key={i} cx={lerp(240, tx, q)} cy={lerp(286, [130, 170, 128][i % 3]!, q)} r={3.5} fill={['#FF8A2B', '#58A6FF', '#E5484D'][i % 3]} opacity={1 - q * 0.6} />;
        })}
        <Tag x={240} y={258} size={12} fill="#FFE9B0">Tiny amounts, giant jobs</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <RockToYou t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[2]!}>
        <Letters t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[3]!}>
        <ColorWheel t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function RockToYou({ t, pick, picked }: P) {
  const roots = spline([[150, 250], [160, 210], [176, 170], [180, 130], [190, 100]], 8);
  return (
    <g>
      <Spot id="rock" label="Rock" pick={pick} picked={picked} at={[90, 266, 30]}>
        <rect x={0} y={236} width={480} height={64} fill="#A47551" />
        <path d="M40 300 l30 -44 40 6 30 38 z M300 300 l26 -40 44 10 20 30 z" fill="#8A8F9C" stroke="#5E6472" strokeWidth={3} />
      </Spot>
      <rect x={0} y={222} width={480} height={18} fill="#7A5236" />
      {/* rain */}
      {Array.from({ length: 6 }, (_, i) => {
        const q = loop(t, 1.1, i / 6);
        return <path key={i} d={`M${40 + i * 70} ${50 + q * 160} q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" opacity={1 - q} />;
      })}
      {/* a plant drinks up minerals */}
      <Spot id="plant" label="Plant" pick={pick} picked={picked} at={[190, 110, 40]}>
        <path d={pathD(roots)} stroke="#3FB950" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M150 250 q-20 10 -30 -4 M150 250 q20 14 34 -2" stroke="#C9A86A" strokeWidth={3} fill="none" />
        <Food id="spinach" x={194} y={96} s={80} />
      </Spot>
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = along(roots, loop(t, 2.4, i / 4));
        return <Coin key={i} x={x} y={y} r={7} label={i % 2 ? 'Fe' : 'Ca'} fill={i % 2 ? '#E5484D' : '#58A6FF'} />;
      })}
      <path d="M250 120 h70" stroke={INK} strokeWidth={4} markerEnd="" strokeLinecap="round" strokeDasharray="6 8" strokeDashoffset={-t * 20} />
      <path d="M318 110 l12 10 -12 10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Spot id="you" label="You" pick={pick} picked={picked} at={[390, 150, 50]}>
        <Kid x={390} y={214} s={1.4} shirt="#3FB950" />
      </Spot>
      <Tag x={240} y={276} size={12} fill="#fff">Rock → soil → plant → you</Tag>
    </g>
  );
}

function Letters({ t, pick, picked }: P) {
  const on = Math.floor(t / 1.5) % 5;
  const items = [
    { id: 'vA', label: 'A', color: '#FF8A2B', job: 'Seeing' },
    { id: 'vC', label: 'C', color: '#FFC83D', job: 'Healing' },
    { id: 'vD', label: 'D', color: '#58A6FF', job: 'Bones' },
    { id: 'mCa', label: 'Ca', color: '#4C8DFF', job: 'Bones & teeth' },
    { id: 'mFe', label: 'Fe', color: '#E5484D', job: 'Oxygen' },
  ];
  return (
    <g>
      {items.map((it, i) => {
        const x = 60 + i * 90;
        const lit = on === i;
        const y = lit ? 110 - wave(t, 0.75) * 10 : 116;
        return (
          <Spot key={it.id} id={it.id} label={it.job} pick={pick} picked={picked}>
            <circle cx={x} cy={y} r={lit ? 32 : 26} fill={it.color} stroke="#fff" strokeWidth={4} />
            <text x={x} y={y + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff">
              {it.label}
            </text>
            <line x1={x} y1={y + 34} x2={x} y2={180} stroke={it.color} strokeWidth={3} strokeDasharray="4 6" opacity={lit ? 1 : 0.3} />
            <g opacity={lit ? 1 : 0.5}>
              {i === 0 && <Eye x={x} y={214} s={0.9} iris="#FF8A2B" />}
              {i === 1 && (
                <g transform={`translate(${x} 214) rotate(-30)`}>
                  <rect x={-28} y={-10} width={56} height={20} rx={10} fill="#F5C6A5" stroke="#C98D66" strokeWidth={2} />
                  <rect x={-8} y={-10} width={16} height={20} fill="#FFE0C2" />
                </g>
              )}
              {(i === 2 || i === 3) && (
                <g transform={`translate(${x} 214)`}>
                  <rect x={-22} y={-6} width={44} height={12} rx={6} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
                  <circle cx={-24} cy={-6} r={8} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
                  <circle cx={-24} cy={6} r={8} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
                  <circle cx={24} cy={-6} r={8} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
                  <circle cx={24} cy={6} r={8} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={2} />
                </g>
              )}
              {i === 4 && <path d={`M${x} 192 q22 26 0 44 q-22 -18 0 -44 z`} fill="#E5484D" />}
            </g>
            <Tag x={x} y={262} size={10} fill={lit ? '#FFE066' : '#fff'}>{it.job}</Tag>
          </Spot>
        );
      })}
    </g>
  );
}

const WHEEL = [
  { color: '#FF8A2B', foods: ['carrot', 'sweet-potato', 'cantaloupe'], clue: 'Often vitamin A' },
  { color: '#3FB950', foods: ['spinach', 'kale', 'broccoli'], clue: 'Often iron and calcium' },
  { color: '#E5484D', foods: ['strawberries', 'tomato', 'yellow-pepper'], clue: 'Often vitamin C' },
  { color: '#C9D3E6', foods: ['milk', 'tofu', 'cheese'], clue: 'Not colorful, still calcium!' },
];
function ColorWheel({ t, pick, picked }: P) {
  const rot = t * 18;
  const pointing = Math.floor((((-rot % 360) + 360 + 45) % 360) / 90) % 4;
  return (
    <g>
      <g transform="translate(20 22) scale(0.88)">
      <Spot id="wheel" label="Color wheel" pick={pick} picked={picked} at={[180, 160, 110]}>
        <g transform={`rotate(${rot} 180 160)`}>
          {WHEEL.map((w, i) => {
            const a0 = (i * Math.PI) / 2 - Math.PI / 4;
            const a1 = a0 + Math.PI / 2;
            return (
              <g key={i}>
                <path d={`M180 160 L${180 + Math.cos(a0) * 110} ${160 + Math.sin(a0) * 110} A110 110 0 0 1 ${180 + Math.cos(a1) * 110} ${160 + Math.sin(a1) * 110} Z`} fill={w.color} opacity={0.85} stroke="#fff" strokeWidth={4} />
                {w.foods.map((f, j) => {
                  const a = a0 + (j + 0.5) * (Math.PI / 6);
                  return <Food key={f} id={f} x={180 + Math.cos(a) * 74} y={160 + Math.sin(a) * 74} s={34} rot={-rot} />;
                })}
              </g>
            );
          })}
        </g>
        <circle cx={180} cy={160} r={18} fill="#fff" stroke={INK} strokeWidth={3} />
      </Spot>
      </g>
      <path d="M296 163 l-16 -10 v20 z" fill={INK} />
      <rect x={306} y={120} width={160} height={80} rx={16} fill="#fff" stroke={WHEEL[(4 - pointing) % 4]!.color} strokeWidth={4} />
      <text x={386} y={156} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
        {WHEEL[(4 - pointing) % 4]!.clue.split(' ').slice(0, 2).join(' ')}
      </text>
      <text x={386} y={176} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
        {WHEEL[(4 - pointing) % 4]!.clue.split(' ').slice(2).join(' ')}
      </text>
      <Tag x={240} y={286} size={11} fill="#FFE9B0">Color is a clue, not the whole story</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Calcium and bones */
function Calcium({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const q = loop(t, 5);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="bone" label="Living bone" pick={pick} picked={picked} at={[240, 160, 90]}>
          <rect x={100} y={120} width={280} height={80} rx={40} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={4} />
          {/* spongy inside */}
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={130 + i * 18} cy={160 + Math.sin(i * 1.7) * 18} r={6 + (i % 3) * 2} fill="#F3DFB8" />
          ))}
          {/* a crack that mends */}
          <path d="M240 122 l-10 20 14 14 -10 20 8 22" stroke="#C0392B" strokeWidth={4} fill="none" opacity={1 - ease(clamp(q * 1.6))} />
        </Spot>
        {/* builder cells add bricks */}
        {[0, 1, 2].map((i) => {
          const b = loop(t, 1.6, i / 3);
          return (
            <g key={i}>
              <rect x={lerp(240 + (i - 1) * 40, 236 + (i - 1) * 6, b) - 6} y={lerp(70, 140 + i * 16, b)} width={12} height={10} rx={2} fill="#E8D5A8" stroke="#C9A86A" />
            </g>
          );
        })}
        <Spot id="builder" label="Builder cells" pick={pick} picked={picked} at={[240, 74, 24]}>
          <circle cx={240} cy={74} r={18} fill="#7FD4C1" stroke={INK} strokeOpacity={0.3} strokeWidth={2} />
          <circle cx={234} cy={70} r={2.5} fill={INK} />
          <circle cx={246} cy={70} r={2.5} fill={INK} />
          <path d="M234 80 q6 5 12 0" stroke={INK} strokeWidth={2} fill="none" />
        </Spot>
        <Name x={392} y={108} anchor="start" to={[372, 128]}>Bone</Name>
        <Name x={272} y={50} anchor="start" to={[256, 66]}>Builder cells</Name>
        <Tag x={240} y={250} size={12} fill="#fff">{q < 0.6 ? 'Mending a crack' : 'Good as new!'}</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="vault" label="Calcium bank" pick={pick} picked={picked} at={[130, 170, 70]}>
          <rect x={60} y={110} width={140} height={130} rx={20} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={5} />
          <circle cx={130} cy={175} r={28} fill="#fff" stroke="#C9A86A" strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={130} y1={175} x2={130 + Math.cos(t + i * 1.57) * 24} y2={175 + Math.sin(t + i * 1.57) * 24} stroke="#C9A86A" strokeWidth={3} />
          ))}
          <Tag x={130} y={96} size={12} fill="#FFE9B0">Bone bank</Tag>
        </Spot>
        {[0, 1, 2, 3, 4].map((i) => {
          const b = loop(t, 2.4, i / 5);
          const out = i % 2 === 0;
          const tx = [320, 380, 440][i % 3]!;
          return <Coin key={i} x={out ? lerp(200, tx, b) : lerp(tx - 40, 200, b)} y={out ? lerp(160, [110, 170, 230][i % 3]!, b) : 200} r={9} />;
        })}
        {[
          ['Heart', '#F0566A', 320, 110],
          ['Nerves', '#B47CFF', 380, 170],
          ['Muscles', '#F27B86', 440, 230],
        ].map(([label, c, x, y]) => (
          <Tag key={label as string} x={x as number} y={y as number} size={11} fill={c as string} color="#fff">
            {label as string}
          </Tag>
        ))}
        <Tag x={240} y={276} size={11} fill="#D6F5DC">Kids and teens fill the bank fastest</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="sun" label="Sunlight" pick={pick} picked={picked} at={[70, 70, 34]}>
          <circle cx={70} cy={70} r={28} fill="#FFC83D" />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={70 + Math.cos(i * 0.785 + t * 0.5) * 34} y1={70 + Math.sin(i * 0.785 + t * 0.5) * 34} x2={70 + Math.cos(i * 0.785 + t * 0.5) * 44} y2={70 + Math.sin(i * 0.785 + t * 0.5) * 44} stroke="#FFC83D" strokeWidth={4} strokeLinecap="round" />
          ))}
        </Spot>
        <rect x={0} y={150} width={480} height={36} fill="#FFB26B" />
        <Spot id="door" label="Vitamin D door" pick={pick} picked={picked} at={[240, 168, 30]}>
          <rect x={222} y={150} width={36} height={36} fill="#8B5E34" transform={`translate(${wave(t, 2.4) > 0.5 ? 0 : 0} 0)`} />
          <rect x={222} y={150} width={36 * (1 - wave(t, 2.4))} height={36} fill="#C89B6D" stroke="#8B5E34" strokeWidth={2} />
          <g transform={`translate(${lerp(140, 216, ease(clamp(loop(t, 2.4) * 2)))} 140)`}>
            <circle r={13} fill="#FFC83D" stroke="#fff" strokeWidth={2} />
            <text y={5} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>D</text>
          </g>
        </Spot>
        {[0, 1, 2].map((i) => {
          const b = loop(t, 2.4, i / 3);
          const open = wave(t, 2.4) > 0.5;
          return <Coin key={i} x={240 + (i - 1) * 8} y={open ? lerp(110, 250, b) : 120 - i * 4} r={9} />;
        })}
        <Tag x={120} y={124} size={11} fill="#FFE9B0">Food side</Tag>
        <Tag x={120} y={220} size={11} fill="#FFD9D9">Blood side</Tag>
        <rect x={0} y={236} width={480} height={40} fill="#F26B6B" opacity={0.6} />
      </Layer>
      <Layer k={k[3]!}>
        {['milk', 'cheese', 'yogurt', 'soy-drink', 'tofu', 'kale'].map((f, i) => {
          const x = 60 + i * 72;
          return (
            <Spot key={f} id="source" label={f} pick={pick} picked={picked}>
              <Food id={f} x={x} y={90 + Math.sin(t * 2 + i) * 4} s={56} />
              <Coin x={x} y={lerp(130, 210, loop(t, 1.6, i / 6))} r={8} />
            </Spot>
          );
        })}
        <Spot id="bigbone" label="Strong bone" pick={pick} picked={picked} at={[240, 240, 40]}>
          <rect x={90} y={212} width={300} height={36} rx={18} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={4} />
          <rect x={96} y={218} width={288 * (0.3 + 0.7 * ease(loop(t, 6)))} height={24} rx={12} fill="#9CC8FF" />
        </Spot>
        <Tag x={240} y={286} size={11} fill="#fff">Fortified soy drink and calcium tofu count too</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Iron and oxygen */
const LOOP = spline([[90, 150], [180, 70], [300, 70], [400, 150], [300, 230], [180, 230], [90, 150]], 10);
function Iron({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <path d={pathD(LOOP)} stroke="#F7B4B4" strokeWidth={26} fill="none" />
        <Spot id="lungs" label="Lungs" pick={pick} picked={picked} at={[80, 150, 40]}>
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={80 + s * 16} cy={150} rx={16 + wave(t, 3) * 3} ry={34 + wave(t, 3) * 4} fill="#F7A9B8" stroke="#C76B82" strokeWidth={3} />
          ))}
        </Spot>
        <Spot id="cells" label="Body cells" pick={pick} picked={picked} at={[410, 150, 40]}>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={398 + (i % 2) * 26} cy={136 + Math.floor(i / 2) * 26} r={12} fill="#FFD9C2" stroke="#E39B6E" strokeWidth={2} />
          ))}
        </Spot>
        {Array.from({ length: 8 }, (_, i) => {
          const q = loop(t, 6, i / 8);
          const [x, y] = along(LOOP, q);
          return <RBC key={i} x={x} y={y} r={11} o2={q < 0.5} />;
        })}
        <Name x={30} y={94} anchor="start" to={[70, 118]}>Lungs</Name>
        <Name x={470} y={206} anchor="end" to={[422, 176]}>Body cells</Name>
        <Name x={240} y={130}>Red blood cells</Name>
        <Tag x={330} y={36} size={12} fill="#DDEBFF">Picks up oxygen in the lungs…</Tag>
        <Tag x={240} y={272} size={12} fill="#FFE0E4">…drops it off at every cell</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="hemo" label="Hemoglobin" pick={pick} picked={picked} at={[240, 160, 100]}>
          <circle cx={240} cy={160} r={110} fill="#E5484D" stroke="#A3122A" strokeWidth={5} />
          <circle cx={240} cy={160} r={50} fill="#C81E3A" />
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2 + t * 0.3;
            const x = 240 + Math.cos(a) * 62;
            const y = 160 + Math.sin(a) * 62;
            const grab = wave(t, 2, i / 4);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={26} fill="#F28B8B" stroke="#fff" strokeWidth={2} />
                <Coin x={x} y={y} r={10} label="Fe" fill="#8B2B2B" />
                <circle cx={x + Math.cos(a) * lerp(60, 30, grab)} cy={y + Math.sin(a) * lerp(60, 30, grab)} r={7} fill="#7CC4FF" stroke="#fff" strokeWidth={2} />
                <circle cx={x + Math.cos(a) * lerp(60, 30, grab) + 9} cy={y + Math.sin(a) * lerp(60, 30, grab)} r={7} fill="#7CC4FF" stroke="#fff" strokeWidth={2} />
              </g>
            );
          })}
        </Spot>
        <Name x={358} y={38} anchor="start" to={[318, 82]}>Red blood cell</Name>
        <Name x={20} y={262} anchor="start" to={[196, 204]}>Hemoglobin</Name>
        <Tag x={400} y={276} size={11} fill="#FFE9B0">Iron holds the oxygen</Tag>
      </Layer>
      <Layer k={k[2]!}>
        {[
          { y: 100, n: 6, label: 'Plenty of iron', kidY: 0 },
          { y: 220, n: 2, label: 'Low on iron', kidY: 1 },
        ].map((row, r) => (
          <g key={r}>
            <rect x={20} y={row.y - 30} width={340} height={60} rx={30} fill="#FFE1E4" />
            {Array.from({ length: row.n }, (_, i) => (
              <RBC key={i} x={20 + ((loop(t, 4, i / row.n) * 340) % 340)} y={row.y} r={12} o2 />
            ))}
            <Tag x={190} y={row.y - 38} size={11} fill="#fff">{row.label}</Tag>
            <Spot id={r ? 'tired' : 'lively'} label={row.label} pick={pick} picked={picked} at={[420, row.y - 10, 34]}>
              <Kid x={420} y={row.y + 30} s={0.9} shirt={r ? '#94A0C2' : '#3FB950'} bounce={r ? 0 : Math.abs(Math.sin(t * 5)) * 8} />
              {r === 1 && (
                <text x={446} y={row.y - 56 - wave(t, 2) * 6} fontSize={14} fontWeight={800} fill="#94A0C2">
                  Zzz
                </text>
              )}
            </Spot>
          </g>
        ))}
      </Layer>
      <Layer k={k[3]!}>
        <rect x={0} y={170} width={480} height={30} fill="#FFB26B" />
        <rect x={0} y={200} width={480} height={60} fill="#F26B6B" opacity={0.55} />
        <Spot id="beans" label="Beans" pick={pick} picked={picked} at={[140, 90, 40]}>
          <Food id="black-beans" x={140} y={90} s={70} />
        </Spot>
        <Spot id="pepper" label="Pepper" pick={pick} picked={picked} at={[340, 90, 40]}>
          <Food id="yellow-pepper" x={340} y={90} s={70} />
        </Spot>
        {/* vitamin C pulls the iron through, like a magnet */}
        <g transform={`translate(240 ${lerp(120, 160, wave(t, 2))})`}>
          <path d="M-16 -18 v18 a16 16 0 0 0 32 0 v-18 h-9 v18 a7 7 0 0 1 -14 0 v-18 z" fill="#FFC83D" stroke="#C98A00" strokeWidth={2} />
          <text y={-26} textAnchor="middle" fontSize={12} fontWeight={800} fill={INK}>C</text>
        </g>
        {[0, 1, 2, 3].map((i) => {
          const b = loop(t, 2, i / 4);
          return <Coin key={i} x={lerp(160, 228 + i * 8, Math.min(1, b * 2))} y={b < 0.5 ? lerp(110, 150, b * 2) : lerp(150, 236, (b - 0.5) * 2)} r={8} label="Fe" fill="#8B2B2B" />;
        })}
        <Tag x={240} y={282} size={12} fill="#FFE9B0">Vitamin C helps iron into your blood</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Vitamin C */
function VitC({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const q = loop(t, 5);
  const close = ease(clamp(q * 1.5));
  const champs: [string, number][] = [['yellow-pepper', 1], ['kiwi', 0.5], ['broccoli', 0.48], ['strawberries', 0.32], ['orange', 0.29]];
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="skin" label="Skin" pick={pick} picked={picked} at={[240, 160, 90]}>
          <rect x={60} y={110} width={360} height={110} rx={24} fill="#F5C6A5" stroke="#C98D66" strokeWidth={4} />
          <path d={`M240 ${120 + close * 40} L240 ${210 - close * 40}`} stroke="#C0392B" strokeWidth={lerp(26, 2, close)} strokeLinecap="round" opacity={1 - close * 0.8} />
        </Spot>
        <Spot id="collagen" label="Collagen" pick={pick} picked={picked} at={[240, 165, 40]}>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${200} ${128 + i * 12} q 20 ${i % 2 ? 8 : -8} 40 0 t 40 0`} stroke="#FFF0E0" strokeWidth={3} fill="none" opacity={clamp(close * 8 - i)} />
          ))}
        </Spot>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${lerp(90 + i * 40, 230, loop(t, 2, i / 3))} ${80 + i * 8})`}>
            <circle r={10} fill="#FFC83D" stroke="#fff" strokeWidth={2} />
            <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>C</text>
          </g>
        ))}
        <Name x={420} y={94} anchor="end" to={[404, 114]}>Skin</Name>
        <Tag x={240} y={262} size={12} fill="#fff">{close > 0.95 ? 'Healed!' : 'Collagen knits the skin back together'}</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {champs.map(([f, v], i) => {
          const grow = ease(clamp(loop(t, 4) * 1.4));
          return (
            <Spot key={f} id={`v-${f}`} label={f} pick={pick} picked={picked}>
              <Food id={f} x={50} y={78 + i * 48} s={44} />
              <rect x={86} y={66 + i * 48} width={360 * v * grow} height={24} rx={12} fill={i === 0 ? '#FFC83D' : '#FFE08A'} />
              {i === 0 && grow > 0.9 && <Sparkle x={86 + 360 * v + 12} y={78} t={t} r={10} />}
            </Spot>
          );
        })}
        <Tag x={300} y={292} size={11} fill="#fff">Vitamin C in 100 grams</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="pot" label="Hot pot" pick={pick} picked={picked} at={[150, 190, 60]}>
          <path d="M80 160 h140 v70 a20 20 0 0 1 -20 20 h-100 a20 20 0 0 1 -20 -20 z" fill="#5E6A8C" />
          <rect x={86} y={166} width={128} height={20} fill="#9BD3FF" />
          <Food id="broccoli" x={150} y={170} s={50} />
          {[0, 1, 2].map((i) => {
            const b = loop(t, 2, i / 3);
            return (
              <g key={i} transform={`translate(${120 + i * 30} ${lerp(150, 60, b)})`} opacity={1 - b}>
                <circle r={10} fill="#FFC83D" />
                <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>C</text>
              </g>
            );
          })}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${100 + i * 30} 256 q -6 10 0 18 q 6 8 0 16`} stroke="#FF8A2B" strokeWidth={4} fill="none" opacity={0.5 + wave(t, 0.6, i / 4) * 0.5} />
          ))}
        </Spot>
        <Spot id="raw" label="Raw" pick={pick} picked={picked} at={[350, 160, 60]}>
          <Food id="strawberries" x={330} y={150} s={64} />
          <Food id="kiwi" x={380} y={170} s={56} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={320 + i * 30} cy={230} r={11} fill="#FFC83D" stroke="#fff" strokeWidth={2} />
          ))}
          <Tag x={350} y={262} size={12} fill="#D6F5DC">Raw keeps the most</Tag>
        </Spot>
      </Layer>
      <Layer k={k[3]!}>
        <Sailors t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Sailors({ t, pick, picked }: P) {
  const q = loop(t, 8);
  const rescued = q > 0.55;
  const rock = Math.sin(t * 1.6) * 5;
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${-40 + i * 100 + ((t * 30) % 100)} 250 q 25 -14 50 0 t 50 0`} stroke="#58A6FF" strokeWidth={6} fill="none" />
      ))}
      <rect x={0} y={252} width={480} height={48} fill="#58A6FF" />
      <Spot id="ship" label="Sailing ship" pick={pick} picked={picked} at={[220, 180, 70]}>
        <g transform={`rotate(${rock} 220 230)`}>
          <path d="M120 220 h200 l-30 40 h-140 z" fill="#8B5E34" stroke="#5C3A1E" strokeWidth={3} />
          <line x1={220} y1={220} x2={220} y2={90} stroke="#5C3A1E" strokeWidth={6} />
          <path d="M224 96 q60 40 0 110 z" fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
          <g transform="translate(180 210)">
            <circle cx={0} cy={-28} r={12} fill="#F2C29B" />
            <rect x={-10} y={-18} width={20} height={20} rx={6} fill="#2F6FC2" />
            <path d={rescued ? 'M-5 -24 q5 4 10 0' : 'M-5 -21 q5 -4 10 0'} stroke={INK} strokeWidth={2} fill="none" />
          </g>
          {rescued && (
            <g>
              <rect x={240} y={196} width={46} height={24} rx={4} fill="#C89B6D" />
              {[0, 1, 2].map((i) => (
                <ellipse key={i} cx={250 + i * 13} cy={196} rx={7} ry={6} fill={i === 1 ? '#8BC34A' : '#FFE14D'} />
              ))}
            </g>
          )}
        </g>
      </Spot>
      <Spot id="calendar" label="Months at sea" pick={pick} picked={picked} at={[400, 80, 34]}>
        <rect x={370} y={54} width={60} height={56} rx={8} fill="#fff" stroke={INK} strokeWidth={3} />
        <rect x={370} y={54} width={60} height={16} rx={6} fill="#E5484D" />
        <text x={400} y={98} textAnchor="middle" fontSize={20} fontWeight={800} fill={INK}>
          {Math.min(6, Math.floor(q * 12) + 1)}
        </text>
        <Tag x={400} y={128} size={10}>months</Tag>
      </Spot>
      <Tag x={110} y={60} size={12} fill={rescued ? '#D6F5DC' : '#FFE0D2'}>{rescued ? 'Lemons and limes: better!' : 'No fresh fruit: scurvy'}</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Vitamin A and your eyes */
function VitA({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const dusk = wave(t, 6);
  return (
    <g>
      <Layer k={k[0]!}>
        <BigEye t={t} pick={pick} picked={picked} dim={0} />
      </Layer>
      <Layer k={k[1]!}>
        <rect x={0} y={0} width={480} height={300} fill="#1B2350" opacity={dusk * 0.75} />
        <BigEye t={t} pick={pick} picked={picked} dim={dusk} />
        <Tag x={400} y={276} size={11} fill={dusk > 0.5 ? '#FFE066' : '#fff'}>{dusk > 0.5 ? 'Dim light: vitamin A at work' : 'Bright light'}</Tag>
      </Layer>
      <Layer k={k[2]!}>
        {['sweet-potato', 'carrot', 'pumpkin', 'cantaloupe', 'spinach', 'kale', 'milk', 'cheese'].map((f, i) => {
          const a = (i / 8) * Math.PI * 2 + t * 0.25;
          const x = 240 + Math.cos(a) * 170;
          const y = 160 + Math.sin(a) * 100;
          return (
            <Spot key={f} id="afood" label={f} pick={pick} picked={picked}>
              <Food id={f} x={x} y={y} s={52} />
              {[0, 1].map((j) => {
                const b = loop(t, 1.8, j / 2 + i / 8);
                return <circle key={j} cx={lerp(x, 240, b)} cy={lerp(y, 160, b)} r={4} fill="#FF8A2B" opacity={1 - b * 0.7} />;
              })}
            </Spot>
          );
        })}
        <g transform={`translate(240 160) scale(${1 + wave(t, 1.5) * 0.08})`}>
          <circle r={34} fill="#FF8A2B" stroke="#fff" strokeWidth={5} />
          <text y={11} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff">A</text>
        </g>
      </Layer>
      <Layer k={k[3]!}>
        <Spot id="liver" label="Liver" pick={pick} picked={picked} at={[150, 160, 70]}>
          <path d="M70 140 C 90 90, 240 90, 240 140 C 240 200, 150 220, 100 200 C 70 190, 60 170, 70 140 Z" fill="#B5654A" stroke="#7E3F2C" strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => {
            const shown = (i / 8) < 0.45 + 0.4 * wave(t, 5);
            return (
              <g key={i} opacity={shown ? 1 : 0.15}>
                <circle cx={100 + (i % 4) * 30} cy={140 + Math.floor(i / 4) * 30} r={11} fill="#FF8A2B" stroke="#fff" strokeWidth={2} />
                <text x={100 + (i % 4) * 30} y={144 + Math.floor(i / 4) * 30} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">A</text>
              </g>
            );
          })}
          <Tag x={150} y={240} size={12} fill="#FFE0D2">Stored in your liver</Tag>
          <Name x={150} y={80} to={[150, 100]}>Liver</Name>
        </Spot>
        <Spot id="week" label="The week" pick={pick} picked={picked} at={[360, 160, 70]}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
            const ate = i % 3 === 0;
            return (
              <g key={i}>
                <rect x={290 + (i % 4) * 38} y={100 + Math.floor(i / 4) * 64} width={32} height={52} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
                <text x={306 + (i % 4) * 38} y={118 + Math.floor(i / 4) * 64} textAnchor="middle" fontSize={11} fontWeight={800} fill={INK}>{d}</text>
                {ate && <Food id="carrot" x={306 + (i % 4) * 38} y={136 + Math.floor(i / 4) * 64} s={26} />}
              </g>
            );
          })}
        </Spot>
        <Tag x={360} y={246} size={11} fill="#fff">No need for carrots every day</Tag>
      </Layer>
    </g>
  );
}

function BigEye({ t, pick, picked, dim }: P & { dim: number }) {
  const pupil = lerp(16, 30, dim);
  return (
    <g>
      <Spot id="light" label="Light" pick={pick} picked={picked} at={[50, 150, 30]}>
        <circle cx={50} cy={150} r={22} fill={dim > 0.5 ? '#E8E3FF' : '#FFC83D'} />
        {Array.from({ length: 3 }, (_, i) => {
          const b = loop(t, 1.4, i / 3);
          return <circle key={i} cx={lerp(80, 330, b)} cy={150 + (i - 1) * lerp(24, 0, Math.min(1, b * 1.3)) + (b > 0.75 ? (i - 1) * (b - 0.75) * 40 : 0)} r={5} fill="#FFE066" opacity={1 - b * 0.4 - dim * 0.4} />;
        })}
      </Spot>
      <Spot id="eyeball" label="Eye" pick={pick} picked={picked} at={[230, 150, 40]}>
        <circle cx={260} cy={150} r={92} fill="#fff" stroke={INK} strokeWidth={4} />
        <ellipse cx={170} cy={150} rx={10} ry={42} fill="#58A6FF" />
        <ellipse cx={176} cy={150} rx={8} ry={pupil} fill={INK} />
        <ellipse cx={196} cy={150} rx={14} ry={30} fill="#CDEFFF" stroke="#7CC4FF" strokeWidth={2} />
      </Spot>
      <Spot id="retina" label="Retina" pick={pick} picked={picked} at={[340, 150, 30]}>
        <path d="M330 80 a92 92 0 0 1 0 140" stroke="#F49AA8" strokeWidth={12} fill="none" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = -0.65 + i * 0.185;
          return <rect key={i} x={260 + Math.cos(a) * 84 - 3} y={150 + Math.sin(a) * 84 - 7} width={6} height={14} rx={3} fill={dim > 0.4 ? '#FF8A2B' : '#B47CFF'} opacity={0.5 + 0.5 * wave(t, 0.7, i / 8)} transform={`rotate(${(a * 180) / Math.PI} ${260 + Math.cos(a) * 84} ${150 + Math.sin(a) * 84})`} />;
        })}
      </Spot>
      <Spot id="nerve" label="Nerve to the brain" pick={pick} picked={picked} at={[420, 120, 26]}>
        <path d="M350 160 C 390 170, 410 120, 450 100" stroke="#FFC83D" strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={lerp(350, 450, loop(t, 0.9))} cy={lerp(162, 100, loop(t, 0.9))} r={6} fill="#fff" />
      </Spot>
      <Name x={50} y={110}>Light</Name>
      <Name x={260} y={44} to={[260, 58]}>Eye</Name>
      <Name x={152} y={88} anchor="end" to={[174, 112]}>Pupil</Name>
      <Name x={352} y={62} anchor="start" to={[334, 82]}>Retina</Name>
      <Name x={470} y={204} anchor="end" to={[418, 130]}>{'Nerve to\nthe brain'}</Name>
      <Tag x={200} y={272} size={12} fill="#fff">Light → pupil → retina → brain</Tag>
    </g>
  );
}

/* ---------------------------------------------------------------- Water inside you */
function Water({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const q = loop(t, 6);
  const level = q < 0.6 ? 0.62 - q * 0.25 : 0.47 + (q - 0.6) * 0.375;
  const foods: [string, number][] = [['cucumber', 0.96], ['watermelon', 0.91], ['tomato', 0.94], ['strawberries', 0.91], ['bread', 0.36], ['almonds', 0.04]];
  return (
    <g>
      <Layer k={k[0]!}>
        <defs>
          <clipPath id="w-body">
            <path d="M240 40 a26 26 0 1 1 -0.1 0 z M206 96 h68 a16 16 0 0 1 16 16 v80 h-20 v90 h-24 v-80 h-12 v80 h-24 v-90 h-20 v-80 a16 16 0 0 1 16 -16 z" />
          </clipPath>
        </defs>
        <Spot id="body" label="Your body" pick={pick} picked={picked} at={[240, 170, 80]}>
          <path d="M240 40 a26 26 0 1 1 -0.1 0 z M206 96 h68 a16 16 0 0 1 16 16 v80 h-20 v90 h-24 v-80 h-12 v80 h-24 v-90 h-20 v-80 a16 16 0 0 1 16 -16 z" fill="#fff" stroke={INK} strokeOpacity={0.3} strokeWidth={4} />
          <g clipPath="url(#w-body)">
            <path d={`M150 ${282 - 242 * 0.62} q 25 ${-8 + Math.sin(t * 3) * 4} 50 0 t 50 0 t 50 0 t 50 0 V300 H150 z`} fill="#58A6FF" />
          </g>
        </Spot>
        <Name x={150} y={120} anchor="end" to={[200, 130]}>Your body</Name>
        <line x1={300} y1={282 - 242 * 0.62} x2={360} y2={282 - 242 * 0.62} stroke={INK} strokeWidth={3} strokeDasharray="5 5" />
        <Tag x={404} y={282 - 242 * 0.62} size={12} fill="#DDEBFF">More than half!</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {[
          { id: 'carry', x: 120, y: 110, label: 'Carries nutrients' },
          { id: 'cushion', x: 360, y: 110, label: 'Cushions your brain' },
          { id: 'cool', x: 240, y: 220, label: 'Sweat cools you' },
        ].map((j) => (
          <Spot key={j.id} id={j.id} label={j.label} pick={pick} picked={picked} at={[j.x, j.y, 50]}>
            <circle cx={j.x} cy={j.y} r={56} fill="#DDEBFF" />
            {j.id === 'carry' &&
              [0, 1, 2].map((i) => {
                const b = loop(t, 2, i / 3);
                return <circle key={i} cx={j.x - 40 + b * 80} cy={j.y + Math.sin(b * 6 + i) * 10} r={7} fill={['#3FB950', '#FFC83D', '#B47CFF'][i]} />;
              })}
            {j.id === 'cushion' && (
              <g>
                <ellipse cx={j.x} cy={j.y} rx={46} ry={38} fill="#9BD3FF" />
                <ellipse cx={j.x} cy={j.y + Math.sin(t * 2) * 3} rx={30} ry={22} fill="#F4A6C6" stroke="#C25E8C" strokeWidth={2.5} />
              </g>
            )}
            {j.id === 'cool' &&
              [0, 1, 2].map((i) => {
                const b = loop(t, 1.6, i / 3);
                return <path key={i} d={`M${j.x - 20 + i * 20} ${j.y + 10 - b * 50} q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" opacity={1 - b} />;
              })}
            <Tag x={j.x} y={j.y + 68} size={11}>{j.label}</Tag>
          </Spot>
        ))}
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="gauge" label="Water level" pick={pick} picked={picked} at={[240, 160, 60]}>
          <Bar x={210} y={70} w={60} h={180} k={level} fill="#58A6FF" />
        </Spot>
        {q < 0.6 ? (
          [0, 1, 2].map((i) => {
            const b = loop(t, 1.4, i / 3);
            return <path key={i} d={`M${290 + b * 120} ${110 + i * 50} q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" opacity={1 - b} />;
          })
        ) : (
          <Food id="water" x={lerp(110, 170, wave(t, 1))} y={150} s={70} />
        )}
        <Tag x={380} y={80} size={11} fill="#fff">Breathing</Tag>
        <Tag x={380} y={130} size={11} fill="#fff">Sweating</Tag>
        <Tag x={380} y={180} size={11} fill="#fff">Bathroom</Tag>
        <Tag x={110} y={230} size={12} fill={q < 0.6 ? '#FFE0D2' : '#D6F5DC'}>{q < 0.6 ? 'Thirsty…' : 'Refilling!'}</Tag>
      </Layer>
      <Layer k={k[3]!}>
        {foods.map(([f, v], i) => (
          <Spot key={f} id="wfood" label={f} pick={pick} picked={picked}>
            <Food id={f} x={50 + i * 76} y={250} s={50} />
            <Bar x={32 + i * 76} y={70} w={36} h={150} k={v * ease(clamp(loop(t, 4) * 1.4))} fill="#58A6FF" />
          </Spot>
        ))}
        <Tag x={160} y={54} size={11} fill="#DDEBFF">Over 90 percent water!</Tag>
      </Layer>
    </g>
  );
}

export const U3: Record<string, LiveScene> = {
  'color-team': {
    Scene: Team,
    tips: {
      'g-see': { name: 'Seeing', text: 'A tiny amount of vitamin A keeps your eyes working.' },
      'g-bones': { name: 'Bones', text: 'Calcium and vitamin D build strong bones.' },
      'g-blood': { name: 'Blood', text: 'Iron helps your blood carry oxygen.' },
      rock: { name: 'Rock', text: 'Minerals like calcium and iron start out in rocks.' },
      plant: { name: 'Plant', text: 'Roots drink up minerals from the soil with water.' },
      you: { name: 'You', text: 'You get minerals from plants, or from animals that ate the plants.' },
      vA: { name: 'Vitamin A', text: 'Helps you see.' },
      vC: { name: 'Vitamin C', text: 'Helps cuts heal.' },
      vD: { name: 'Vitamin D', text: 'Helps your bones take in calcium.' },
      mCa: { name: 'Calcium', text: 'Builds bones and teeth.' },
      mFe: { name: 'Iron', text: 'Helps your blood carry oxygen.' },
      wheel: { name: 'Color wheel', text: 'A food’s color can hint at its vitamins, but white milk has lots of calcium too!' },
    },
  },
  'color-calcium': {
    Scene: Calcium,
    tips: {
      bone: { name: 'Living bone', text: 'Bones are alive: they grow, mend and rebuild themselves.' },
      builder: { name: 'Builder cells', text: 'Special cells add new bone, a little at a time.' },
      vault: { name: 'Calcium bank', text: 'Bones store calcium and lend it to your heart, nerves and muscles.' },
      sun: { name: 'Sunlight', text: 'Your skin makes some vitamin D in sunlight.' },
      door: { name: 'Vitamin D', text: 'Vitamin D helps calcium pass from food into your blood.' },
      source: { name: 'Calcium foods', text: 'Milk, cheese, yogurt, fortified soy drink, tofu and kale bring calcium.' },
      bigbone: { name: 'Strong bone', text: 'Calcium from food fills up your bones.' },
    },
  },
  'color-iron': {
    Scene: Iron,
    tips: {
      lungs: { name: 'Lungs', text: 'Red blood cells pick up oxygen in your lungs.' },
      cells: { name: 'Body cells', text: 'Every cell needs oxygen to work.' },
      hemo: { name: 'Hemoglobin', text: 'Each red blood cell is packed with hemoglobin, and each hemoglobin has iron that holds oxygen.' },
      lively: { name: 'Plenty of iron', text: 'Lots of hemoglobin means lots of oxygen delivered.' },
      tired: { name: 'Low on iron', text: 'Without enough iron for a long time, a person can feel very tired.' },
      beans: { name: 'Beans', text: 'Beans bring iron.' },
      pepper: { name: 'Pepper', text: 'Peppers bring vitamin C, which helps your body take in iron from plants.' },
    },
  },
  'color-c': {
    Scene: VitC,
    tips: {
      skin: { name: 'Skin', text: 'A cut heals as new skin grows across it.' },
      collagen: { name: 'Collagen', text: 'Vitamin C helps make collagen, the protein that holds skin together.' },
      'v-yellow-pepper': { name: 'Yellow pepper', text: 'The champion! More than twice the vitamin C of an orange.' },
      'v-kiwi': { name: 'Kiwi', text: 'Kiwi is packed with vitamin C.' },
      'v-broccoli': { name: 'Broccoli', text: 'Broccoli has lots of vitamin C.' },
      'v-strawberries': { name: 'Strawberries', text: 'Strawberries are full of vitamin C.' },
      'v-orange': { name: 'Orange', text: 'Oranges have plenty of vitamin C, but not the most.' },
      pot: { name: 'Hot pot', text: 'Heat lowers vitamin C, and some escapes into the water.' },
      raw: { name: 'Raw fruit', text: 'Raw fruits and vegetables keep the most vitamin C.' },
      ship: { name: 'Sailing ship', text: 'Long ago, sailors at sea for months got scurvy until they brought citrus fruit.' },
      calendar: { name: 'Months at sea', text: 'Months without fresh fruit meant no vitamin C.' },
    },
  },
  'color-a': {
    Scene: VitA,
    tips: {
      light: { name: 'Light', text: 'Light travels into your eye.' },
      eyeball: { name: 'Pupil and lens', text: 'Light goes through the pupil, and the lens focuses it.' },
      retina: { name: 'Retina', text: 'Cells at the back of your eye catch light. Some use vitamin A to see in dim light.' },
      nerve: { name: 'Nerve', text: 'A nerve carries the signal to your brain.' },
      afood: { name: 'Vitamin A foods', text: 'Orange foods, dark green leaves, milk and cheese all help.' },
      liver: { name: 'Liver', text: 'Your liver stores vitamin A for later.' },
      week: { name: 'The week', text: 'Because your body stores it, colorful foods across the week are plenty.' },
    },
  },
  'color-water': {
    Scene: Water,
    tips: {
      body: { name: 'Your body', text: 'More than half of you is water.' },
      carry: { name: 'Carries nutrients', text: 'Water in your blood carries nutrients everywhere.' },
      cushion: { name: 'Cushions your brain', text: 'Your brain floats in a cushion of fluid.' },
      cool: { name: 'Sweat', text: 'As sweat dries, it carries heat away.' },
      gauge: { name: 'Water level', text: 'You lose water all day, so keep refilling when you’re thirsty.' },
      wfood: { name: 'Watery foods', text: 'Cucumber, watermelon and tomatoes are more than 90 percent water.' },
    },
  },
};
