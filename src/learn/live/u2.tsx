import { clamp, ease, Food, INK, Layer, lerp, loop, Name, spline, along, Sparkle, Spot, Tag, wave, type LiveScene, type SceneProps } from './kit';
import { Bar, Bead, Kid, useSteps, type P } from './u1b';

/** Unit 2's live diagrams: Build and Move. */

/* ---------------------------------------------------------------- Muscles on the move */
type Pt = [number, number];
/** A muscle between two points: a lens shape that gets fatter as it contracts. */
function MusclePath({ a, b, bulge, side, fill, rim, glow = 0 }: { a: Pt; b: Pt; bulge: number; side: 1 | -1; fill: string; rim: string; glow?: number }) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * side;
  const ny = (dx / len) * side;
  const d = `M${a[0]} ${a[1]} Q ${mx + nx * bulge * 2} ${my + ny * bulge * 2} ${b[0]} ${b[1]} Q ${mx + nx * bulge * 0.4} ${my + ny * bulge * 0.4} ${a[0]} ${a[1]} Z`;
  return (
    <g>
      {glow > 0.01 && <path d={d} fill="none" stroke="#FFE066" strokeWidth={12} opacity={glow} strokeLinejoin="round" />}
      <path d={d} fill={fill} stroke={rim} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${lerp(a[0], b[0], 0.25) + nx * bulge * 0.9} ${lerp(a[1], b[1], 0.25) + ny * bulge * 0.9} Q ${mx + nx * bulge * 1.4} ${my + ny * bulge * 1.4} ${lerp(a[0], b[0], 0.75) + nx * bulge * 0.9} ${lerp(a[1], b[1], 0.75) + ny * bulge * 0.9}`} stroke="#fff" strokeOpacity={0.45} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Arm({ t, pairs, pick, picked }: P & { pairs: boolean }) {
  // The elbow bends and straightens on a loop: 0 is straight, 1 is fully bent.
  const c = ease(wave(t, 3.2));
  const theta = ((12 + c * 118) * Math.PI) / 180;
  const shoulder: Pt = [170, 66];
  const elbow: Pt = [170, 176];
  const hand: Pt = [elbow[0] + Math.sin(theta) * 104, elbow[1] + Math.cos(theta) * 104];
  const onForearm = (k: number): Pt => [elbow[0] + Math.sin(theta) * k, elbow[1] + Math.cos(theta) * k];
  const bending = Math.cos(t * ((2 * Math.PI) / 3.2) - Math.PI) < 0 ? 0 : 1; // first half of the loop: bending up
  const bicepsGlow = pairs ? (bending ? 0 : 1) : c;
  const tricepsGlow = pairs ? (bending ? 1 : 0) : 0;
  const bTop: Pt = [184, 84];
  const bBot = onForearm(24);
  const tTop: Pt = [156, 84];
  const tBot: Pt = [160, 186];
  return (
    <g transform="translate(-14 -4) scale(1.1)">
      {/* bones */}
      <Spot id="bone" label="Bones" pick={pick} picked={picked} at={[170, 124, 20]}>
        <line x1={shoulder[0]} y1={shoulder[1]} x2={elbow[0]} y2={elbow[1]} stroke="#C9A86A" strokeWidth={18} strokeLinecap="round" />
        <line x1={shoulder[0]} y1={shoulder[1]} x2={elbow[0]} y2={elbow[1]} stroke="#FFF6E0" strokeWidth={12} strokeLinecap="round" />
        <line x1={elbow[0]} y1={elbow[1]} x2={hand[0]} y2={hand[1]} stroke="#C9A86A" strokeWidth={16} strokeLinecap="round" />
        <line x1={elbow[0]} y1={elbow[1]} x2={hand[0]} y2={hand[1]} stroke="#FFF6E0" strokeWidth={10} strokeLinecap="round" />
        <circle cx={elbow[0]} cy={elbow[1]} r={11} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={3} />
        <circle cx={shoulder[0]} cy={shoulder[1]} r={16} fill="#FFF6E0" stroke="#C9A86A" strokeWidth={3} />
      </Spot>
      {/* triceps on the back */}
      <Spot id="triceps" label="Triceps" pick={pick} picked={picked}>
        <MusclePath a={tTop} b={tBot} bulge={lerp(14, 8, c)} side={-1} fill={pairs ? '#E76F7E' : '#E9A0A9'} rim="#B84459" glow={tricepsGlow} />
      </Spot>
      {/* biceps on the front: shorter and fatter as it contracts */}
      <Spot id="biceps" label="Biceps" pick={pick} picked={picked}>
        <MusclePath a={bTop} b={bBot} bulge={lerp(10, 24, c)} side={1} fill="#F0566A" rim="#B02840" glow={bicepsGlow} />
      </Spot>
      {/* tendons: white cords joining muscle to bone */}
      <Spot id="tendon" label="Tendon" pick={pick} picked={picked} at={[bBot[0], bBot[1], 12]}>
        <line x1={bTop[0]} y1={bTop[1]} x2={178} y2={70} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        <line x1={bBot[0]} y1={bBot[1]} x2={onForearm(34)[0]} y2={onForearm(34)[1]} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        <line x1={tBot[0]} y1={tBot[1]} x2={164} y2={190} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </Spot>
      <Food id="apple" x={hand[0] + 6} y={hand[1] - 6} s={36} />
      {/* a pull arrow on the working muscle */}
      {!pairs && c > 0.2 && <Tag x={280} y={70} size={10} fill="#FFE066">Contract: shorter and fatter!</Tag>}
      <Name x={196} y={40} anchor="start" to={[180, 56]} size={10}>Bone</Name>
      <Name x={128} y={214} anchor="end" to={[162, 190]} size={10}>Tendon</Name>
      <Tag x={110} y={130} size={10} fill={tricepsGlow ? '#FFE066' : '#fff'}>Triceps</Tag>
      <Tag x={250} y={90} size={10} fill={bicepsGlow > 0.5 ? '#FFE066' : '#fff'}>Biceps</Tag>
      {pairs && (
        <>
          <Tag x={300} y={220} size={10} fill="#fff">{bending ? 'Triceps pulls it straight' : 'Biceps pulls it up'}</Tag>
        </>
      )}
    </g>
  );
}

function HeartPump({ t, pick, picked }: P) {
  const beat = Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)) ** 4;
  const s = 1 + beat * 0.1;
  const ecg = (x: number) => {
    const k = ((x / 60 - t * 1.1) % 1 + 1) % 1;
    return k < 0.05 ? -k * 120 : k < 0.1 ? -6 + (k - 0.05) * 600 : k < 0.15 ? 24 - (k - 0.1) * 480 : 0;
  };
  return (
    <g>
      <Spot id="heart" label="Heart" pick={pick} picked={picked} at={[240, 140, 70]}>
        {/* blood vessels on top */}
        <path d="M222 82 C 222 40, 290 40, 290 76" stroke="#E5484D" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M206 88 V 50" stroke="#58A6FF" strokeWidth={14} strokeLinecap="round" />
        <g transform={`translate(240 150) scale(${s}) translate(-240 -150)`}>
          <path d="M240 228 C 170 190, 160 130, 186 104 C 206 84, 232 92, 240 112 C 248 92, 278 82, 298 104 C 322 132, 308 192, 240 228 Z" fill="#F0566A" stroke="#B02840" strokeWidth={4} />
          <path d="M240 112 C 236 150, 250 190, 262 210" stroke="#B02840" strokeWidth={3} fill="none" opacity={0.5} />
          <path d="M196 120 q10 -16 26 -12" stroke="#fff" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Spot>
      {/* blood cells pushed out with each beat */}
      {[0, 1, 2, 3].map((i) => {
        const q = loop(t, 0.91, i / 4);
        const [x, y] = along(spline([[290, 80], [330, 70], [400, 90], [440, 140]], 8), q);
        return <ellipse key={i} cx={x} cy={y} rx={7} ry={5} fill="#C81E3A" />;
      })}
      {[0, 1, 2].map((i) => {
        const q = loop(t, 0.91, i / 3);
        const [x, y] = along(spline([[40, 140], [100, 80], [180, 50], [206, 70]], 8), q);
        return <ellipse key={i} cx={x} cy={y} rx={7} ry={5} fill="#3D6FD6" />;
      })}
      {/* heartbeat trace */}
      <path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${90 + i * 5} ${262 - ecg(i * 5)}`).join(' ')} stroke="#3FB950" strokeWidth={3} fill="none" strokeLinejoin="round" />
      <Name x={330} y={156} anchor="start" to={[304, 150]}>Heart</Name>
      <Tag x={410} y={262} size={12} fill="#FFE066">About once a second</Tag>
    </g>
  );
}

function FuelRepair({ t, pick, picked }: P) {
  const q = loop(t, 6);
  const fixed = clamp((q - 0.3) * 2);
  const grow = 1 + 0.06 * ease(clamp((q - 0.7) * 3));
  return (
    <g>
      <g transform={`translate(240 150) scale(${grow}) translate(-240 -150)`}>
        <Spot id="fiber" label="Muscle fibers" pick={pick} picked={picked} at={[240, 150, 70]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={130} y={104 + i * 20} width={220} height={16} rx={8} fill="#F27B86" stroke="#B84459" strokeWidth={2} />
          ))}
          {/* tiny tears from hard work, patched with protein blocks */}
          {[
            [190, 118],
            [270, 158],
            [220, 178],
          ].map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x! - 6} ${y! - 6} l6 6 -6 6`} stroke="#7A1E2E" strokeWidth={3} fill="none" opacity={1 - fixed} />
              <rect x={x! - 7} y={y! - 7} width={14} height={14} rx={3} fill="#B47CFF" stroke="#fff" strokeWidth={1.5} opacity={fixed} />
            </g>
          ))}
        </Spot>
      </g>
      {/* energy in from carbs and fats */}
      {[0, 1, 2].map((i) => {
        const k = loop(t, 1.4, i / 3);
        return <path key={i} d={`M${lerp(40, 130, k)} ${120 + i * 30} l6 -12 h-4 l2 -8 -8 12 h4 z`} fill="#FFC83D" stroke="#C98A00" strokeWidth={1} opacity={1 - k * 0.5} />;
      })}
      <Name x={240} y={80} to={[240, 102]}>Muscle fibers</Name>
      <Food id="pasta" x={50} y={240} s={44} />
      <Tag x={60} y={286} size={11} fill="#FFE9B0">Energy</Tag>
      {/* protein blocks in for repair */}
      {[0, 1, 2].map((i) => {
        const k = loop(t, 1.6, i / 3);
        return <rect key={i} x={lerp(440, 350, k) - 6} y={130 + i * 26} width={12} height={12} rx={3} fill="#B47CFF" opacity={1 - k * 0.5} />;
      })}
      <Food id="egg" x={430} y={240} s={44} />
      <Tag x={420} y={286} size={11} fill="#E9D7FF">Repair</Tag>
      {fixed > 0.95 && <Tag x={240} y={262} size={13} fill="#D6F5DC">Repaired and a bit stronger!</Tag>}
    </g>
  );
}

function Muscles({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <Arm t={t} pairs={false} pick={pick} picked={picked} />
        <Tag x={380} y={250} size={12} fill="#fff">600+ muscles in your body</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Arm t={t} pairs pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[2]!}>
        <HeartPump t={t} pick={pick} picked={picked} />
      </Layer>
      <Layer k={k[3]!}>
        <FuelRepair t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Protein all around */
function ProteinAround({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const plant = ['lentils', 'tofu', 'almonds', 'chickpeas'];
  const animal = ['egg', 'milk', 'salmon', 'chicken'];
  const grow = ease(clamp(loop(t, 4) * 1.5));
  const bars: [string, number][] = [['lentils', 0.95], ['tofu', 0.7], ['egg', 0.4], ['bread', 0.22], ['apple', 0.03]];
  const big = wave(t, 3);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="plants" label="Plant protein" pick={pick} picked={picked}>
          <rect x={20} y={60} width={214} height={220} rx={20} fill="#D6F5DC" />
          {plant.map((f, i) => (
            <Food key={f} id={f} x={70 + (i % 2) * 110} y={130 + Math.floor(i / 2) * 90 + Math.sin(t * 2 + i) * 3} s={60} />
          ))}
          <Tag x={127} y={270} size={12} fill="#3FB950" color="#fff">Plants</Tag>
        </Spot>
        <Spot id="animals" label="Animal protein" pick={pick} picked={picked}>
          <rect x={246} y={60} width={214} height={220} rx={20} fill="#FFE9D6" />
          {animal.map((f, i) => (
            <Food key={f} id={f} x={296 + (i % 2) * 110} y={130 + Math.floor(i / 2) * 90 + Math.sin(t * 2 + i + 1) * 3} s={60} />
          ))}
          <Tag x={353} y={270} size={12} fill="#FF8A5B" color="#fff">Animals</Tag>
        </Spot>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const q = loop(t, 2, i / 6);
          return <rect key={i} x={60 + i * 70} y={lerp(240, 70, q)} width={12} height={12} rx={3} fill="#B47CFF" stroke="#fff" opacity={1 - q} />;
        })}
      </Layer>
      <Layer k={k[1]!}>
        {bars.map(([f, v], i) => (
          <Spot key={f} id={`m-${f}`} label={f} pick={pick} picked={picked}>
            <Food id={f} x={70 + i * 85} y={250} s={50} />
            <Bar x={52 + i * 85} y={70} w={36} h={150} k={v * grow} fill="#B47CFF" />
          </Spot>
        ))}
        <Tag x={240} y={56} size={12} fill="#E9D7FF">Measured protein per serving</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="small" label="Small serving" pick={pick} picked={picked} at={[130, 180, 60]}>
          <ellipse cx={130} cy={210} rx={60} ry={18} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
          <Food id="lentils" x={130} y={190} s={60} />
          {[0, 1].map((i) => (
            <rect key={i} x={110 + i * 26} y={106} width={16} height={16} rx={4} fill="#B47CFF" />
          ))}
          <Tag x={130} y={256} size={12}>1 serving</Tag>
        </Spot>
        <Spot id="big" label="Big serving" pick={pick} picked={picked} at={[350, 180, 70]}>
          <ellipse cx={350} cy={210} rx={80} ry={22} fill="#fff" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
          <Food id="lentils" x={322} y={188} s={60 + big * 6} />
          <Food id="lentils" x={378} y={188} s={60 + big * 6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={306 + i * 26} y={106} width={16} height={16} rx={4} fill="#B47CFF" opacity={i < 2 ? 1 : big} />
          ))}
          <Tag x={350} y={256} size={12}>2 servings = double</Tag>
        </Spot>
        <Tag x={240} y={70} size={12} fill="#FFE9B0">Compare the same amounts!</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Carbs for go */
function CarbsGo({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const run = t * 6;
  const sprint = loop(t, 5);
  const draining = sprint > 0.6;
  const tank = draining ? 1 - (sprint - 0.6) * 1.6 : Math.min(1, sprint * 1.8);
  const items: [string, number][] = [['pasta', 0.95], ['rice', 0.9], ['bread', 0.8], ['potato', 0.7], ['banana', 0.6], ['chicken', 0.02], ['egg', 0.02], ['cheese', 0.03]];
  return (
    <g>
      <Layer k={k[0]!}>
        <rect x={0} y={236} width={480} height={30} fill="#FF8A5B" opacity={0.6} />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={((i * 60 - run * 20) % 600 + 600) % 600 - 60} y={248} width={30} height={5} rx={2} fill="#fff" />
        ))}
        <Spot id="runner" label="Runner" pick={pick} picked={picked} at={[240, 180, 50]}>
          <Kid x={240} y={240} s={1.5} shirt="#58A6FF" bounce={Math.abs(Math.sin(run)) * 10} />
        </Spot>
        {[0, 1, 2, 3, 4].map((i) => {
          const q = loop(t, 1.2, i / 5);
          return <Bead key={i} x={lerp(60, 230, q)} y={150 + Math.sin(q * 8 + i) * 18} r={7} rot={q * 200} />;
        })}
        <Food id="pasta" x={50} y={150} s={50} />
        <Tag x={120} y={90} size={12} fill="#FFE9B0">Glucose to the muscles!</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {[
          { id: 'muscle-tank', label: 'Muscles', x: 140, color: '#F27B86' },
          { id: 'liver-tank', label: 'Liver', x: 340, color: '#B5654A' },
        ].map((s) => (
          <Spot key={s.id} id={s.id} label={s.label} pick={pick} picked={picked} at={[s.x, 160, 60]}>
            <rect x={s.x - 50} y={80} width={100} height={150} rx={24} fill="#fff" stroke={s.color} strokeWidth={5} />
            {Array.from({ length: 12 }, (_, i) => {
              const shown = i / 12 < tank;
              return <Bead key={i} x={s.x - 30 + (i % 4) * 20} y={210 - Math.floor(i / 4) * 24 - (i % 2) * 6} r={8} fill={shown ? '#FFC83D' : '#EEE'} />;
            })}
            <Tag x={s.x} y={252} size={12} fill={s.color} color="#fff">{s.label}</Tag>
          </Spot>
        ))}
        <Tag x={240} y={60} size={12} fill={draining ? '#FFE066' : '#fff'}>{draining ? 'Sprint! Opening the tank' : 'Filling the tank'}</Tag>
      </Layer>
      <Layer k={k[2]!}>
        {items.map(([f, v], i) => (
          <Spot key={f} id={`c-${f}`} label={f} pick={pick} picked={picked}>
            <Food id={f} x={44 + i * 56} y={250} s={42} />
            <Bar x={30 + i * 56} y={80} w={28} h={140} k={v * ease(clamp(loop(t, 4) * 1.5))} fill={v > 0.3 ? '#FFC83D' : '#C9D3E6'} />
          </Spot>
        ))}
        <Tag x={120} y={60} size={11} fill="#FFE9B0">Lots of carbs</Tag>
        <Tag x={380} y={60} size={11} fill="#fff">Almost none</Tag>
      </Layer>
      <Layer k={k[3]!}>
        <Spot id="grain" label="Whole grain bread" pick={pick} picked={picked} at={[110, 160, 50]}>
          <Food id="bread" x={110} y={160} s={90} />
        </Spot>
        {Array.from({ length: 6 }, (_, i) => {
          const q = loop(t, 2.2, i / 6);
          const fiber = i % 3 === 0;
          const x = lerp(150, fiber ? 360 : 300, q);
          const y = lerp(160, fiber ? 220 : 90, q);
          return fiber ? <path key={i} d={`M${x - 10} ${y} q5 -8 10 0 t10 0`} stroke="#3FB950" strokeWidth={4} fill="none" strokeLinecap="round" /> : <Bead key={i} x={x} y={y} r={6} />;
        })}
        <Tag x={320} y={74} size={12} fill="#FFE9B0">Starch: energy</Tag>
        <Spot id="gut" label="Gut" pick={pick} picked={picked} at={[390, 226, 36]}>
          <path d="M350 210 q20 -20 40 0 t40 0 q0 30 -40 30 t-40 -30" fill="#FFD9C2" stroke="#E39B6E" strokeWidth={3} />
          <circle cx={380} cy={222} r={2.5} fill={INK} />
          <circle cx={398} cy={222} r={2.5} fill={INK} />
          <path d="M382 230 q7 5 14 0" stroke={INK} strokeWidth={2} fill="none" />
        </Spot>
        <Name x={470} y={192} anchor="end" to={[428, 208]}>Gut</Name>
        <Tag x={390} y={276} size={12} fill="#D6F5DC">Fiber: helps your gut</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Fiber's journey */
function Fiber({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const peel = wave(t, 3);
  return (
    <g>
      <Layer k={k[0]!}>
        {[
          ['apple', 'Apple skin', 110],
          ['kidney-beans', 'Bean skins', 240],
          ['kale', 'Stringy leaves', 370],
        ].map(([f, label, x], i) => (
          <Spot key={f} id={`tough${i}`} label={label as string} pick={pick} picked={picked} at={[x as number, 150, 46]}>
            <Food id={f as string} x={x as number} y={150} s={84} />
            {/* fiber strands pulled out to look at */}
            {[0, 1, 2].map((j) => (
              <path key={j} d={`M${(x as number) - 20 + j * 20} 196 q ${6 + peel * 8} ${20 + peel * 16} 0 ${36 + peel * 20}`} stroke="#3FB950" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.4 + peel * 0.6} />
            ))}
            <Tag x={x as number} y={92} size={11}>{label as string}</Tag>
          </Spot>
        ))}
      </Layer>
      <Layer k={k[1]!}>
        <rect x={20} y={100} width={440} height={110} rx={55} fill="#FFB26B" stroke="#D98436" strokeWidth={4} />
        <rect x={32} y={112} width={416} height={86} rx={43} fill="#FFE8CC" />
        <Spot id="sponge" label="Sponge fiber" pick={pick} picked={picked} at={[lerp(70, 400, loop(t, 6)), 132, 24]}>
          {[0, 1, 2].map((i) => {
            const x = lerp(70, 400, loop(t, 6, i / 3));
            const swell = 10 + wave(t, 2, i / 3) * 8;
            return <circle key={i} cx={x} cy={134} r={swell} fill="#8EE0A0" opacity={0.85} stroke="#3FB950" strokeWidth={2} />;
          })}
        </Spot>
        {[0, 1, 2, 3].map((i) => {
          const x = lerp(40, 440, loop(t, 2, i / 4));
          return <path key={i} d={`M${x} 118 q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" />;
        })}
        <Spot id="broom" label="Broom fiber" pick={pick} picked={picked} at={[lerp(60, 420, loop(t, 5)), 176, 24]}>
          {[0, 1].map((i) => {
            const x = lerp(60, 420, loop(t, 5, i / 2));
            return (
              <g key={i} transform={`translate(${x} 176) rotate(${Math.sin(t * 6) * 15})`}>
                <line x1={-14} y1={0} x2={14} y2={0} stroke="#8B5E34" strokeWidth={4} strokeLinecap="round" />
                {[-12, -6, 0, 6, 12].map((dx) => (
                  <line key={dx} x1={dx} y1={0} x2={dx - 4} y2={14} stroke="#3FB950" strokeWidth={3} strokeLinecap="round" />
                ))}
              </g>
            );
          })}
        </Spot>
        <Tag x={130} y={240} size={12} fill="#D6F5DC">Sponges soak up water</Tag>
        <Tag x={350} y={240} size={12} fill="#FFE9B0">Brooms add bulk</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <rect x={20} y={80} width={440} height={170} rx={30} fill="#E8D5F2" stroke="#9466B3" strokeWidth={4} />
        <Spot id="lining" label="Gut lining" pick={pick} picked={picked} at={[240, 238, 26]}>
          <rect x={20} y={226} width={440} height={24} fill="#C99BE0" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={28 + i * 40} y={230} width={34} height={16} rx={5} fill="#B07FD0" stroke={i === Math.floor(t * 2) % 11 ? '#FFE066' : 'none'} strokeWidth={3} />
          ))}
        </Spot>
        <Spot id="bacteria" label="Gut bacteria" pick={pick} picked={picked} at={[240, 150, 60]}>
          {Array.from({ length: 6 }, (_, i) => {
            const x = 80 + i * 64 + Math.sin(t + i) * 10;
            const y = 150 + Math.cos(t * 1.3 + i) * 24;
            const chomp = wave(t, 0.6, i / 6);
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <ellipse rx={18} ry={12} fill={['#7FD4C1', '#FFB4A2', '#B5D99C'][i % 3]} stroke={INK} strokeOpacity={0.3} strokeWidth={2} />
                <circle cx={-5} cy={-2} r={2} fill={INK} />
                <circle cx={5} cy={-2} r={2} fill={INK} />
                <ellipse cx={0} cy={5} rx={4} ry={1 + chomp * 3} fill={INK} />
                <path d={`M${22} ${0} q5 -6 10 0`} stroke="#3FB950" strokeWidth={3} fill="none" opacity={1 - chomp} />
              </g>
            );
          })}
        </Spot>
        {[0, 1, 2].map((i) => (
          <Sparkle key={i} x={120 + i * 120} y={lerp(200, 222, loop(t, 1.5, i / 3))} t={t} phase={i / 3} fill="#FFE066" />
        ))}
        <Name x={456} y={266} anchor="end" to={[440, 246]}>Gut lining</Name>
        <Name x={240} y={98}>Gut bacteria</Name>
        <Tag x={240} y={64} size={12} fill="#E9D7FF">Trillions of tiny helpers love fiber</Tag>
      </Layer>
      <Layer k={k[3]!}>
        {['apple', 'oatmeal', 'lentils', 'broccoli', 'almonds', 'egg', 'milk', 'chicken'].map((f, i) => {
          const plant = i < 5;
          const x = 50 + (i % 4) * 126;
          const y = 120 + Math.floor(i / 4) * 110;
          const scan = Math.floor(t * 1.5) % 8 === i;
          return (
            <Spot key={f} id={plant ? 'plantfood' : 'animalfood'} label={f} pick={pick} picked={picked}>
              <circle cx={x} cy={y} r={42} fill={plant ? '#D6F5DC' : '#EEF1F8'} stroke={scan ? '#FFE066' : 'transparent'} strokeWidth={5} />
              <Food id={f} x={x} y={y} s={60} />
              <circle cx={x + 30} cy={y - 30} r={13} fill={plant ? '#3FB950' : '#B6BFD6'} />
              <text x={x + 30} y={y - 25} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">
                {plant ? '✓' : '0'}
              </text>
            </Spot>
          );
        })}
        <Tag x={240} y={286} size={12} fill="#D6F5DC">Fiber is only in plant foods</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Fats with jobs */
function Fats({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const q = loop(t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="store" label="Stored fat" pick={pick} picked={picked} at={[150, 160, 60]}>
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return <circle key={i} cx={150 + Math.cos(a) * 40} cy={160 + Math.sin(a) * 40} r={24 + wave(t, 2.5, i / 7) * 3} fill="#FFE08A" stroke="#E0A800" strokeWidth={3} />;
          })}
          <circle cx={150} cy={160} r={26} fill="#FFE08A" stroke="#E0A800" strokeWidth={3} />
          <path d="M150 146 l-8 14 h8 l-4 12 12 -16 h-8 l4 -10 z" fill="#C98A00" />
          <Tag x={150} y={248} size={12} fill="#FFE9B0">Backup energy</Tag>
          <Name x={150} y={80}>Stored fat</Name>
        </Spot>
        <Spot id="warm" label="Warmth" pick={pick} picked={picked} at={[350, 170, 60]}>
          <Kid x={350} y={238} s={1.4} shirt="#FF8A5B" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={350} cy={160} r={50 + i * 14 + wave(t, 2, i / 3) * 6} fill="none" stroke="#FF8A5B" strokeWidth={3} opacity={0.5 - i * 0.14} />
          ))}
          <Tag x={350} y={270} size={12} fill="#FFE0D2">Keeps you warm</Tag>
        </Spot>
      </Layer>
      <Layer k={k[1]!}>
        <rect x={0} y={190} width={480} height={30} fill="#FFB26B" />
        <Tag x={240} y={276} size={12} fill="#F26B6B" color="#fff">Into your body</Tag>
        <Spot id="boat" label="Fat droplet" pick={pick} picked={picked} at={[lerp(40, 440, q), lerp(120, 250, ease(clamp((q - 0.4) * 2.5))), 40]}>
          <g transform={`translate(${lerp(40, 440, q)} ${lerp(120, 250, ease(clamp((q - 0.4) * 2.5)))})`}>
            <circle r={36} fill="#FFE08A" stroke="#E0A800" strokeWidth={3} opacity={0.9} />
            {['A', 'D', 'E', 'K'].map((v, i) => (
              <g key={v} transform={`translate(${Math.cos(i * 1.57 + t) * 16} ${Math.sin(i * 1.57 + t) * 16})`}>
                <circle r={11} fill={['#FF8A2B', '#FFC83D', '#3FB950', '#58A6FF'][i]} stroke="#fff" strokeWidth={2} />
                <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">
                  {v}
                </text>
              </g>
            ))}
          </g>
        </Spot>
        <Spot id="water" label="Water" pick={pick} picked={picked} at={[420, 90, 26]}>
          <circle cx={420} cy={90} r={22} fill="#9BD3FF" />
          <text x={420} y={96} textAnchor="middle" fontSize={16} fontWeight={800} fill="#fff">✕</text>
        </Spot>
        <Tag x={240} y={66} size={12} fill="#FFE9B0">Vitamins A, D, E and K ride in fat</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="membrane" label="Cell wall" pick={pick} picked={picked} at={[240, 160, 90]}>
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2 + t * 0.15;
            const r1 = 104 + Math.sin(t * 2 + i) * 2;
            const r2 = 72;
            const x1 = 240 + Math.cos(a) * r1;
            const y1 = 160 + Math.sin(a) * r1 * 0.62;
            const x2 = 240 + Math.cos(a) * r2;
            const y2 = 160 + Math.sin(a) * r2 * 0.62;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={lerp(x1, x2, 0.45)} y2={lerp(y1, y2, 0.45)} stroke="#E0A800" strokeWidth={2.5} />
                <line x1={x2} y1={y2} x2={lerp(x2, x1, 0.45)} y2={lerp(y2, y1, 0.45)} stroke="#E0A800" strokeWidth={2.5} />
                <circle cx={x1} cy={y1} r={6} fill="#58A6FF" />
                <circle cx={x2} cy={y2} r={6} fill="#58A6FF" />
              </g>
            );
          })}
          <circle cx={240} cy={160} r={22} fill="#E9D7FF" stroke="#B47CFF" strokeWidth={3} />
        </Spot>
        <Name x={386} y={70} anchor="start" to={[326, 104]}>Cell wall</Name>
        <Tag x={240} y={270} size={12} fill="#FFE9B0">Every cell’s wall is made partly of fat</Tag>
      </Layer>
      <Layer k={k[3]!}>
        {['avocado', 'almonds', 'salmon', 'cheese', 'milk', 'chia-seeds'].map((f, i) => {
          const a = (i / 6) * Math.PI * 2 + t * 0.4;
          return (
            <Spot key={f} id="fatfood" label={f} pick={pick} picked={picked}>
              <Food id={f} x={240 + Math.cos(a) * 150} y={165 + Math.sin(a) * 82} s={58} />
            </Spot>
          );
        })}
        <Spot id="oil" label="Olive oil" pick={pick} picked={picked} at={[240, 165, 40]}>
          <path d="M226 120 h28 v12 q16 10 16 30 v50 a10 10 0 0 1 -10 10 h-40 a10 10 0 0 1 -10 -10 v-50 q0 -20 16 -30 z" fill="#C5D86D" stroke="#7E9A2F" strokeWidth={3} />
          <rect x={232} y={110} width={16} height={12} rx={3} fill="#7E9A2F" />
          <circle cx={240} cy={lerp(226, 250, loop(t, 1.2))} r={5} fill="#E8D44D" opacity={1 - loop(t, 1.2)} />
        </Spot>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Game-day snack */
function Snack({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const q = loop(t, 4);
  const sweat = loop(t, 5);
  const level = sweat < 0.55 ? 1 - sweat * 0.6 : 0.67 + (sweat - 0.55) * 0.73;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="before" label="Before the game" pick={pick} picked={picked} at={[150, 170, 60]}>
          <Kid x={150} y={250} s={1.5} shirt="#3FB950" />
          <Food id="banana" x={196} y={lerp(150, 132, wave(t, 1))} s={50} />
        </Spot>
        {[0, 1, 2, 3].map((i) => (
          <Bead key={i} x={lerp(200, 330, loop(t, 1.4, i / 4))} y={150 + Math.sin(t * 3 + i) * 10} r={7} />
        ))}
        <Bar x={340} y={80} w={44} h={160} k={0.2 + 0.8 * ease(q)} fill="#FFC83D" />
        <Tag x={362} y={262} size={12} fill="#FFE9B0">Fuel tank</Tag>
        <Tag x={240} y={66} size={12} fill="#fff">Carbs: quick energy</Tag>
      </Layer>
      <Layer k={k[1]!}>
        {[
          ['yogurt', 'strawberries'],
          ['peanut-butter', 'bread'],
          ['cheese', 'pita'],
          ['hummus', 'pita'],
        ].map(([a, b], i) => (
          <Spot key={i} id={`snack${i}`} label="Snack pair" pick={pick} picked={picked}>
            <g transform={`translate(${70 + i * 113} ${150 + Math.sin(t * 2 + i) * 6})`}>
              <circle r={48} fill="#fff" opacity={0.85} />
              <Food id={a!} x={-14} y={-6} s={50} />
              <Food id={b!} x={16} y={12} s={42} />
              <rect x={-30} y={52} width={26} height={10} rx={5} fill="#FFC83D" />
              <rect x={4} y={52} width={26} height={10} rx={5} fill="#B47CFF" />
            </g>
          </Spot>
        ))}
        <Tag x={150} y={264} size={12} fill="#FFE9B0">Carbs for energy</Tag>
        <Tag x={330} y={264} size={12} fill="#E9D7FF">Protein for repair</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="player" label="Player" pick={pick} picked={picked} at={[150, 170, 60]}>
          <Kid x={150} y={250} s={1.5} shirt="#58A6FF" bounce={sweat < 0.55 ? Math.abs(Math.sin(t * 8)) * 8 : 0} />
          {sweat < 0.55 &&
            [0, 1, 2].map((i) => {
              const d = loop(t, 0.8, i / 3);
              return <path key={i} d={`M${130 + i * 20} ${120 + d * 30} q4 6 0 9 q-4 -3 0 -9`} fill="#58A6FF" opacity={1 - d} />;
            })}
        </Spot>
        <Spot id="bottle" label="Water bottle" pick={pick} picked={picked} at={[330, 160, 50]}>
          <rect x={300} y={90} width={60} height={150} rx={18} fill="#fff" stroke="#58A6FF" strokeWidth={4} />
          <rect x={314} y={76} width={32} height={16} rx={5} fill="#58A6FF" />
          <rect x={304} y={94 + (1 - level) * 142} width={52} height={level * 142} rx={14} fill="#9BD3FF" />
        </Spot>
        <Tag x={330} y={264} size={12} fill="#DDEBFF">{sweat < 0.55 ? 'Sweating out water' : 'Sip, sip: refilled!'}</Tag>
      </Layer>
    </g>
  );
}

export const U2: Record<string, LiveScene> = {
  'move-muscles': {
    Scene: Muscles,
    tips: {
      bone: { name: 'Bones', text: 'Bones are the levers that muscles pull on.' },
      biceps: { name: 'Biceps', text: 'The muscle on the front of your arm. It bends your elbow.' },
      triceps: { name: 'Triceps', text: 'The muscle on the back of your arm. It straightens your elbow.' },
      tendon: { name: 'Tendon', text: 'A strong cord that joins a muscle to a bone.' },
      heart: { name: 'Heart', text: 'Your heart muscle squeezes about once every second, all day and night.' },
      fiber: { name: 'Muscle fibers', text: 'Muscles are bundles of long fibers. Hard work makes tiny tears that protein helps repair.' },
    },
  },
  'move-protein': {
    Scene: ProteinAround,
    tips: {
      plants: { name: 'Plant protein', text: 'Lentils, tofu, nuts and chickpeas all bring protein.' },
      animals: { name: 'Animal protein', text: 'Eggs, milk, fish and chicken bring protein too.' },
      'm-lentils': { name: 'Lentils', text: 'A serving of lentils has a lot of protein.' },
      'm-tofu': { name: 'Tofu', text: 'Tofu is made from soybeans and is full of protein.' },
      'm-egg': { name: 'Egg', text: 'One egg brings a good amount of protein.' },
      'm-bread': { name: 'Bread', text: 'Bread has a little protein.' },
      'm-apple': { name: 'Apple', text: 'An apple has almost no protein, and that’s okay: it brings other things.' },
      small: { name: 'One serving', text: 'One serving has one helping of protein.' },
      big: { name: 'Two servings', text: 'Twice the food means twice the protein, so compare the same amounts.' },
    },
  },
  'move-carbs': {
    Scene: CarbsGo,
    tips: {
      runner: { name: 'Runner', text: 'Running muscles burn glucose fast.' },
      'muscle-tank': { name: 'Muscle store', text: 'Muscles keep some glucose packed away for quick bursts.' },
      'liver-tank': { name: 'Liver store', text: 'Your liver stores glucose too and shares it through your blood.' },
      'c-pasta': { name: 'Pasta', text: 'Pasta is packed with starch.' },
      'c-rice': { name: 'Rice', text: 'Rice is packed with starch.' },
      'c-bread': { name: 'Bread', text: 'Bread is mostly starch.' },
      'c-potato': { name: 'Potato', text: 'Potatoes are full of starch.' },
      'c-banana': { name: 'Banana', text: 'Bananas bring natural sugars and some starch.' },
      'c-chicken': { name: 'Chicken', text: 'Chicken has almost no carbs: it brings protein.' },
      'c-egg': { name: 'Egg', text: 'Eggs have almost no carbs.' },
      'c-cheese': { name: 'Cheese', text: 'Cheese has almost no carbs: it brings protein and fat.' },
      grain: { name: 'Whole grain bread', text: 'Whole grain bread brings starch for energy and fiber for your gut.' },
      gut: { name: 'Gut', text: 'Fiber doesn’t give much energy, but your gut loves it.' },
    },
  },
  'move-fiber': {
    Scene: Fiber,
    tips: {
      tough0: { name: 'Apple skin', text: 'The skin of an apple is full of fiber.' },
      tough1: { name: 'Bean skins', text: 'The outside of a bean is tough fiber.' },
      tough2: { name: 'Leafy greens', text: 'Leaves and stalks have stringy fiber.' },
      sponge: { name: 'Sponge fiber', text: 'Some fiber soaks up water and turns soft and gooey.' },
      broom: { name: 'Broom fiber', text: 'Some fiber adds bulk and sweeps food along.' },
      bacteria: { name: 'Gut bacteria', text: 'Trillions of helpful bacteria live in your large intestine and eat fiber.' },
      lining: { name: 'Gut lining', text: 'What the bacteria make helps keep your gut lining strong.' },
      plantfood: { name: 'Plant food', text: 'Plant foods have fiber.' },
      animalfood: { name: 'Animal food', text: 'Meat, eggs and milk have no fiber.' },
    },
  },
  'move-fats': {
    Scene: Fats,
    tips: {
      store: { name: 'Stored fat', text: 'Your body keeps some fat as backup energy.' },
      warm: { name: 'Warmth', text: 'A layer of fat helps keep your body warm.' },
      boat: { name: 'Fat droplet', text: 'Vitamins A, D, E and K mix into fat and ride along into your body.' },
      water: { name: 'Not water', text: 'These vitamins don’t mix into water, so they need fat.' },
      membrane: { name: 'Cell wall', text: 'Every cell’s wall is made of tiny fat pieces lined up in two layers.' },
      fatfood: { name: 'Foods with fat', text: 'Avocados, nuts, seeds, fish, milk and cheese all bring fat.' },
      oil: { name: 'Olive oil', text: 'Plant oils like olive oil are almost all fat.' },
    },
  },
  'move-snack': {
    Scene: Snack,
    tips: {
      before: { name: 'Before the game', text: 'A banana or some crackers give quick fuel.' },
      snack0: { name: 'Yogurt and fruit', text: 'Protein from yogurt, carbs from fruit.' },
      snack1: { name: 'Peanut butter sandwich', text: 'Protein from peanut butter, carbs from bread.' },
      snack2: { name: 'Cheese and pita', text: 'Protein from cheese, carbs from pita.' },
      snack3: { name: 'Hummus and pita', text: 'Protein from chickpeas, carbs from pita.' },
      player: { name: 'Player', text: 'Playing hard makes you sweat out water.' },
      bottle: { name: 'Water bottle', text: 'Sip water before, during and after the game.' },
    },
  },
};
