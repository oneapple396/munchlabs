import { along, clamp, ease, INK, lerp, loop, Name, pathD, spline, Spot, Tag, Tube, useOn, useTween, wave, type LiveScene, type SceneProps } from './kit';

/**
 * The food journey: the digestive organs floating on their own (no body), roughly to scale, with a bite of food
 * travelling the whole way on a loop. The organ being read about glows and wears a "you are here" pin, and the lens
 * on the left zooms in on what happens inside it.
 */

// The route, from the mouth to the exit. The tubes are drawn along these same curves, so the food stays inside them.
const ESO = spline([[300, 50], [300, 74], [302, 96], [314, 110]], 8);
const STOM = spline([[314, 110], [340, 108], [358, 124], [354, 150], [332, 164], [308, 160], [296, 156]], 10);
const SMALL = spline(
  [[296, 156], [292, 172], [300, 196], [352, 200], [354, 214], [258, 214], [252, 228], [352, 230], [354, 244], [258, 246], [252, 260], [330, 262], [300, 270], [240, 268]],
  8,
);
const LARGE = spline([[240, 268], [222, 262], [218, 230], [222, 192], [260, 182], [340, 182], [380, 190], [384, 230], [380, 262], [344, 280], [310, 284], [302, 294]], 8);

// How long the bite spends in each part (seconds), in order.
const LEGS = [2.4, 1.6, 3.2, 5.2, 3.6] as const;
const TOTAL = LEGS.reduce((a, b) => a + b, 0);

function bite(t: number) {
  let s = loop(t, TOTAL) * TOTAL;
  let leg = 0;
  while (leg < LEGS.length - 1 && s > LEGS[leg]!) s -= LEGS[leg++]!;
  const k = s / LEGS[leg]!;
  let p: [number, number];
  if (leg === 0) p = [300 + Math.sin(t * 9) * 5, 40 + Math.cos(t * 7) * 2];
  else if (leg === 1) p = along(ESO, ease(k));
  else if (leg === 2) {
    // Churning: twice around inside the stomach before it leaves.
    const a = k * Math.PI * 4;
    p = k < 0.85 ? [330 + Math.cos(a) * 18, 136 + Math.sin(a) * 14] : along(STOM, lerp(0.6, 1, (k - 0.85) / 0.15));
  } else if (leg === 3) p = along(SMALL, k);
  else p = along(LARGE, k);
  return { leg, k, p };
}

/** The stomach: a J-shaped bag, wobbling as it churns. */
const STOMACH = (c: number) =>
  `M312 106 C 330 ${92 - c}, ${368 + c} 98, 376 126 C 384 158, ${360 - c} 182, 326 180 C 306 179, 294 170, 290 158 C 296 152, 304 152, 310 148 C 322 140, 324 124, 312 106 Z`;

const ORGAN_FILL = ['#F7899E', '#F6A77C', '#F27B86', '#FFB26B', '#C99BE0'];
const ORGAN_RIM = ['#C44F6D', '#C8714B', '#B84459', '#D98436', '#9466B3'];
/** Where the lens looks for each section: x, y and the size of the spot it circles. */
const LOOK: [number, number, number][] = [[300, 36, 30], [302, 82, 14], [334, 138, 34], [304, 234, 26], [222, 226, 18]];
const LENS = { x: 104, y: 170, r: 82 };

function Journey({ step, t, pick, picked }: SceneProps) {
  const on = [0, 1, 2, 3, 4].map((i) => useOn(step === i, t));
  const dim = (i: number) => 0.5 + 0.5 * Math.max(on[i]!, 0.3);
  const b = bite(t);
  // The bite gets smaller and softer as it goes.
  const size = [11, 8, 7, 4.5, 6][b.leg]! - (b.leg === 0 ? b.k * 3 : 0);
  const color = ['#E9A14A', '#E3A04F', '#D9B061', '#E6C56A', '#9A6A3E'][b.leg]!;
  const churn = Math.sin(t * 3) * 2.5;
  const squeeze = loop(t, 1.6);
  const lx = useTween(LOOK[step]![0], t);
  const ly = useTween(LOOK[step]![1], t);
  const lr = useTween(LOOK[step]![2], t);

  return (
    <g>
      {/* Blood vessels behind the small intestine, where nutrients go */}
      <g opacity={0.25 + 0.6 * on[3]!}>
        <path d="M232 222 C 260 206, 330 206, 372 222" stroke="#E5484D" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => {
          const q = along(spline([[232, 222], [300, 208], [372, 222]], 10), loop(t, 2.4, i / 5));
          return <circle key={i} cx={q[0]} cy={q[1]} r={3} fill="#C81E3A" />;
        })}
      </g>

      {/* Large intestine: a wide frame around the small intestine */}
      <Spot id="large" label="Large intestine" pick={pick} picked={picked} at={[222, 226, 16]}>
        <Tube d={pathD(LARGE)} glow={on[4]} width={20} fill={ORGAN_FILL[4]!} rim={ORGAN_RIM[4]!} opacity={dim(4)} />
        {/* the pouchy bumps of the large intestine */}
        {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((k) => {
          const q = along(LARGE, k);
          return <circle key={k} cx={q[0]} cy={q[1]} r={4} fill={ORGAN_RIM[4]} opacity={0.35 * dim(4)} />;
        })}
      </Spot>

      {/* Small intestine: long and coiled */}
      <Spot id="small" label="Small intestine" pick={pick} picked={picked} at={[304, 236, 30]}>
        <Tube d={pathD(SMALL)} glow={on[3]} width={10} fill={ORGAN_FILL[3]!} rim={ORGAN_RIM[3]!} opacity={dim(3)} />
      </Spot>

      {/* Stomach: a stretchy bag that churns */}
      <Spot id="stomach" label="Stomach" pick={pick} picked={picked} at={[332, 136, 34]}>
        <g opacity={dim(2)} transform={`rotate(${churn * (0.3 + on[2]!)} 332 136)`}>
          <path
            d={STOMACH(churn)}
            fill="none"
            stroke="#FFE066"
            strokeWidth={12}
            opacity={on[2]}
            strokeLinejoin="round"
          />
          <path
            d={STOMACH(churn)}
            fill={ORGAN_FILL[2]}
            stroke={ORGAN_RIM[2]}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <path d="M330 108 C 356 104, 370 124, 364 148" stroke="#fff" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* folds inside */}
          <path d="M322 150 q8 6 16 0 q8 -6 16 0 M326 132 q8 6 16 0 q8 -6 16 0" stroke={ORGAN_RIM[2]} strokeOpacity={0.35} strokeWidth={2} fill="none" />
        </g>
      </Spot>

      {/* Esophagus: a squeezing tube */}
      <Spot id="esophagus" label="Esophagus" pick={pick} picked={picked} at={[302, 84, 16]}>
        <Tube d={pathD(ESO)} glow={on[1]} width={9} fill={ORGAN_FILL[1]!} rim={ORGAN_RIM[1]!} opacity={dim(1)} />
        {[0, 1, 2].map((i) => {
          const q = along(ESO, loop(t, 1.6, i / 3));
          return <ellipse key={i} cx={q[0]} cy={q[1]} rx={7.5} ry={2.2} fill={ORGAN_RIM[1]} opacity={0.6 * dim(1) * (1 - Math.abs(squeeze - 0.5))} />;
        })}
      </Spot>

      {/* Mouth: lips, teeth and tongue */}
      <Spot id="mouth" label="Mouth" pick={pick} picked={picked} at={[300, 36, 30]}>
        <g opacity={dim(0)}>
          <ellipse cx={300} cy={36} rx={40} ry={27} fill="none" stroke="#FFE066" strokeWidth={8} opacity={on[0]} />
          <ellipse cx={300} cy={36} rx={34} ry={20 + wave(t, 0.7) * 4 * (0.4 + on[0]!)} fill="#7A2238" stroke={ORGAN_RIM[0]} strokeWidth={6} />
          <ellipse cx={300} cy={46} rx={20} ry={8} fill="#F28AA0" />
          {[-18, -9, 0, 9, 18].map((x) => (
            <rect key={`u${x}`} x={296 + x} y={18 + wave(t, 0.7) * 2} width={8} height={8} rx={2} fill="#fff" />
          ))}
          {[-14, -5, 4, 13].map((x) => (
            <rect key={`l${x}`} x={296 + x} y={47 - wave(t, 0.7) * 3} width={8} height={7} rx={2} fill="#fff" />
          ))}
        </g>
      </Spot>

      {/* The bite of food, travelling the whole way */}
      <g opacity={b.leg === 4 && b.k > 0.94 ? (1 - b.k) / 0.06 : 1} pointerEvents="none">
        <circle cx={b.p[0]} cy={b.p[1]} r={size + 2} fill="#fff" opacity={0.5} />
        <circle cx={b.p[0]} cy={b.p[1]} r={size} fill={color} stroke="#7a4b1d" strokeWidth={1.5} />
        {b.leg === 3 &&
          [0, 1, 2].map((i) => {
            // Nutrients slip out through the wall toward the blood.
            const k = loop(t, 0.9, i / 3);
            return <circle key={i} cx={b.p[0] + (i - 1) * 6} cy={b.p[1] - k * 22} r={2.2} fill={['#3FB950', '#FFC83D', '#58A6FF'][i]} opacity={1 - k} />;
          })}
        {b.leg === 4 &&
          [0, 1].map((i) => {
            const k = loop(t, 1.1, i / 2);
            return <path key={i} d={`M${b.p[0] + 10 + k * 14} ${b.p[1] - 4 - i * 6} q 3 5 0 7 q -3 -2 0 -7`} fill="#58A6FF" opacity={1 - k} />;
          })}
      </g>

      {/* The zoom cone: from the part being read about to the lens */}
      <Cone x={lx} y={ly} r={lr} t={t} />
      {/* Every organ's name, written on the diagram; the one being read about lights up. */}
      <Name x={250} y={30} anchor="end" to={[264, 34]} hot={step === 0}>Mouth</Name>
      <Name x={284} y={74} anchor="end" to={[298, 76]} hot={step === 1}>{'Food pipe\n(esophagus)'}</Name>
      <Name x={394} y={122} anchor="start" to={[374, 126]} hot={step === 2}>Stomach</Name>
      <Name x={238} y={288} anchor="end" to={[262, 262]} hot={step === 3}>Small intestine</Name>
      <Name x={394} y={226} anchor="start" to={[384, 226]} hot={step === 4}>{'Large\nintestine'}</Name>

      <Lens step={step} t={t} on={on} pick={pick} picked={picked} />
    </g>
  );
}

/** Two lines from the lens to a dashed circle around the part it shows, like a magnifying glass. */
function Cone({ x, y, r, t }: { x: number; y: number; r: number; t: number }) {
  const { x: cx, y: cy, r: R } = LENS;
  const d = Math.hypot(x - cx, y - cy);
  const a = Math.atan2(y - cy, x - cx);
  const s = Math.asin(Math.min(0.99, (R - r) / d));
  const p = (ang: number, rad: number, ox: number, oy: number) => [ox + Math.cos(ang) * rad, oy + Math.sin(ang) * rad] as const;
  const a1 = a + Math.PI / 2 + s;
  const a2 = a - Math.PI / 2 - s;
  const [x1, y1] = p(a1, R + 4, cx, cy);
  const [x2, y2] = p(a1, r, x, y);
  const [x3, y3] = p(a2, r, x, y);
  const [x4, y4] = p(a2, R + 4, cx, cy);
  return (
    <g pointerEvents="none">
      <path d={`M${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 0 0 ${x3} ${y3} L${x4} ${y4} Z`} fill="#FFE066" opacity={0.28} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={2.5} strokeDasharray="6 5" strokeDashoffset={-t * 12} />
    </g>
  );
}

/** The zoom lens: a close-up of what is happening in the part being read about. */
function Lens({ step, t, on, pick, picked }: { step: number; t: number; on: number[]; pick: (id: string) => void; picked: string | null }) {
  const { x: cx, y: cy, r } = LENS;
  return (
    <g>
      <defs>
        <clipPath id="j-lens">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy + 5} r={r + 6} fill={INK} opacity={0.12} />
      <circle cx={cx} cy={cy} r={r + 5} fill="#fff" />
      <g clipPath="url(#j-lens)">
        <g transform="translate(0 -8)">
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="#FFF4F0" />
        <g opacity={on[0]}>
          <MouthZoom t={t} />
        </g>
        <g opacity={on[1]}>
          <EsoZoom t={t} />
        </g>
        <g opacity={on[2]}>
          <StomachZoom t={t} />
        </g>
        <g opacity={on[3]}>
          <VilliZoom t={t} pick={pick} picked={picked} active={step === 3} />
        </g>
        <g opacity={on[4]}>
          <LargeZoom t={t} />
        </g>
        </g>
      </g>
      <circle cx={cx} cy={cy} r={r + 2} fill="none" stroke={INK} strokeOpacity={0.85} strokeWidth={4} />
      <Tag x={cx} y={cy + r + 2} fill="#FFC83D">
        {['Chomp!', 'Squeeze!', 'Churn!', 'Absorb!', 'Soak up water!'][step]}
      </Tag>
    </g>
  );
}

function MouthZoom({ t }: { t: number }) {
  const bite = wave(t, 0.8);
  const pieces = Math.floor(loop(t, 4.8) * 4);
  return (
    <g>
      {/* upper and lower teeth closing on the food */}
      <g transform={`translate(0 ${bite * 26})`}>
        <rect x={20} y={94} width={170} height={26} fill="#E07090" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${34 + i * 30} 118 h24 v14 q-12 10 -24 0 z`} fill="#fff" stroke="#E3D8D0" strokeWidth={1.5} />
        ))}
      </g>
      <g transform={`translate(0 ${-bite * 26})`}>
        <rect x={20} y={238} width={170} height={26} fill="#E07090" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${34 + i * 30} 240 h24 v-14 q-12 -10 -24 0 z`} fill="#fff" stroke="#E3D8D0" strokeWidth={1.5} />
        ))}
      </g>
      {/* the food breaks into smaller and smaller pieces */}
      {Array.from({ length: 2 ** pieces }, (_, i) => {
        const n = 2 ** pieces;
        const s = 30 / Math.sqrt(n);
        return <rect key={i} x={62 + ((i % 4) * 22) + (n === 1 ? 20 : 0)} y={164 + Math.floor(i / 4) * 20 + (n < 4 ? 6 : -6)} width={s} height={s} rx={s / 3} fill="#E9A14A" stroke="#B5762F" strokeWidth={1.5} />;
      })}
      {/* saliva drops */}
      {[0, 1, 2].map((i) => {
        const k = loop(t, 1.3, i / 3);
        return <path key={i} d={`M${60 + i * 46} ${130 + k * 60} q 5 7 0 11 q -5 -4 0 -11`} fill="#7CC4FF" opacity={1 - k} />;
      })}
    </g>
  );
}

function EsoZoom({ t }: { t: number }) {
  // A wave of muscle squeezes travels down, pushing the food ahead of it.
  const k = loop(t, 2.2);
  const y = lerp(100, 260, k);
  return (
    <g>
      <rect x={70} y={90} width={68} height={190} rx={30} fill="#F6A77C" stroke="#C8714B" strokeWidth={4} />
      {Array.from({ length: 8 }, (_, i) => {
        const ry = 104 + i * 22;
        const squeezed = clamp(1 - Math.abs(ry - (y - 30)) / 26);
        return <rect key={i} x={70 + squeezed * 14} y={ry} width={68 - squeezed * 28} height={8} rx={4} fill="#C8714B" opacity={0.35 + squeezed * 0.5} />;
      })}
      <ellipse cx={104} cy={y} rx={20} ry={16} fill="#E3A04F" stroke="#7a4b1d" strokeWidth={2} />
      <path d={`M150 ${y - 30} v40 m-8 -10 l8 10 8 -10`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function StomachZoom({ t }: { t: number }) {
  return (
    <g>
      <path d={`M40 130 C 60 ${96 + Math.sin(t * 3) * 6}, 160 ${100 - Math.sin(t * 3) * 6}, 178 150 C 190 200, 150 ${256 + Math.sin(t * 3) * 6}, 100 250 C 50 244, 26 190, 40 130 Z`} fill="#F27B86" stroke="#B84459" strokeWidth={4} />
      <path d="M54 150 C 80 140, 150 140, 166 170 C 170 210, 140 236, 100 234 C 60 230, 44 190, 54 150 Z" fill="#FBE3A0" />
      {/* food bits swirling and shrinking */}
      {Array.from({ length: 9 }, (_, i) => {
        const a = t * 1.6 + (i * Math.PI * 2) / 9;
        const rr = 22 + (i % 3) * 14;
        return <circle key={i} cx={108 + Math.cos(a) * rr} cy={190 + Math.sin(a) * rr * 0.7} r={6 - (i % 3) - wave(t, 3, i / 9) * 2} fill="#D9A24E" />;
      })}
      {/* acid bubbles */}
      {[0, 1, 2, 3].map((i) => {
        const k = loop(t, 1.8, i / 4);
        return <circle key={i} cx={70 + i * 26} cy={226 - k * 70} r={3 + k * 3} fill="none" stroke="#8BC34A" strokeWidth={2} opacity={1 - k} />;
      })}
      {/* an enzyme snipping */}
      <g transform={`translate(${108 + Math.cos(t) * 30} ${190 + Math.sin(t) * 20})`}>
        <path d={`M0 0 L14 ${-6 - wave(t, 0.5) * 6} A15 15 0 1 0 14 ${6 + wave(t, 0.5) * 6} Z`} fill="#58A6FF" stroke={INK} strokeWidth={1.5} />
        <circle cx={3} cy={-7} r={2} fill={INK} />
      </g>
    </g>
  );
}

function VilliZoom({ t, pick, picked, active }: { t: number; pick: (id: string) => void; picked: string | null; active: boolean }) {
  return (
    <g>
      {/* the blood vessel below the wall, carrying nutrients away */}
      <Spot id="blood" label="Blood vessel" pick={active ? pick : () => {}} picked={picked} at={active ? [104, 246, 24] : undefined}>
        <rect x={20} y={232} width={170} height={30} fill="#F26B6B" />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={20 + loop(t, 3, i / 5) * 170} cy={247} rx={9} ry={6} fill="#C81E3A" />
        ))}
      </Spot>
      {/* villi: tiny fingers that wave */}
      <Spot id="villi" label="Villi" pick={active ? pick : () => {}} picked={picked} at={active ? [104, 196, 26] : undefined}>
        <rect x={20} y={214} width={170} height={20} fill="#FFB26B" />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 30 + i * 24;
          const sway = Math.sin(t * 2 + i) * 4;
          return <path key={i} d={`M${x - 8} 216 C ${x - 8} 180, ${x - 6 + sway} 164, ${x + sway} 164 C ${x + 6 + sway} 164, ${x + 8} 180, ${x + 8} 216 Z`} fill="#FFB26B" stroke="#D98436" strokeWidth={2} />;
        })}
      </Spot>
      {/* nutrients: falling in from the food above, passing through into the blood */}
      {Array.from({ length: 8 }, (_, i) => {
        const k = loop(t, 2.6, i / 8);
        const x = 34 + ((i * 47) % 150);
        return <circle key={i} cx={x} cy={lerp(104, 250, k)} r={4} fill={['#3FB950', '#FFC83D', '#58A6FF', '#B47CFF'][i % 4]} stroke="#fff" strokeWidth={1} />;
      })}
      <Name x={150} y={146} to={[134, 168]} size={11}>Villi</Name>
      <Name x={104} y={237} size={11}>Blood vessel</Name>
    </g>
  );
}

function LargeZoom({ t }: { t: number }) {
  const k = loop(t, 3.4);
  return (
    <g>
      <rect x={20} y={130} width={170} height={96} fill="#C99BE0" stroke="#9466B3" strokeWidth={4} />
      {[40, 80, 120, 160].map((x) => (
        <line key={x} x1={x} y1={132} x2={x} y2={224} stroke="#9466B3" strokeOpacity={0.4} strokeWidth={3} />
      ))}
      {/* the leftovers move along and get firmer as water is soaked away */}
      <ellipse cx={lerp(40, 170, k)} cy={178} rx={lerp(26, 18, k)} ry={lerp(22, 14, k)} fill={`rgb(${Math.round(lerp(200, 140, k))},${Math.round(lerp(150, 95, k))},${Math.round(lerp(80, 55, k))})`} />
      {[0, 1, 2, 3, 4].map((i) => {
        const q = loop(t, 1.4, i / 5);
        const up = i % 2 === 0;
        return <path key={i} d={`M${46 + i * 28} ${up ? 150 - q * 40 : 206 + q * 40} q 5 7 0 11 q -5 -4 0 -11`} fill="#3D9BFF" opacity={1 - q} />;
      })}
    </g>
  );
}

export const JOURNEY: LiveScene = {
  Scene: Journey,
  tips: {
    mouth: { name: 'Mouth', text: 'Teeth chop and grind, and saliva starts breaking down starch.' },
    esophagus: { name: 'Esophagus', text: 'A muscly tube, about as long as a ruler in a grown-up, that squeezes food down to the stomach.' },
    stomach: { name: 'Stomach', text: 'A stretchy bag of muscle that churns food with acid and enzymes for a few hours.' },
    small: { name: 'Small intestine', text: 'The longest part: if you stretched it out, it would be longer than a car! Most nutrients go into your blood here.' },
    large: { name: 'Large intestine', text: 'A wider tube that soaks up water and gets the leftovers ready to leave.' },
    villi: { name: 'Villi', text: 'Millions of tiny fingers that give the wall a huge surface for nutrients to pass through.' },
    blood: { name: 'Blood vessel', text: 'Blood carries the nutrients away to every part of your body.' },
  },
};
