import { useId, type CSSProperties, type ReactNode } from 'react';

/**
 * Pip identity study: six food-based Pip concepts on ONE shared rig, so they can be compared fairly.
 *
 * Every concept shares the same face (eyes with whites, pupils that look around, lids, brows, mouths), the same
 * stubby arms and legs, and the same ten expressions. Only the body, its colours and where the face and limbs
 * attach differ. Bodies are filled and cel-shaded (a crisp light edge on the upper left, a crisp shade on the lower
 * right, one glossy highlight); there are no outlines. Every concept wears the same lab goggles on its forehead.
 *
 * The Project Director chose the green apple (src/art/Pip.tsx draws it everywhere). The other five stay here for the
 * identity board in docs/pip.
 */
export type PipFood = 'apple' | 'carrot' | 'strawberry' | 'pea' | 'orange' | 'broccoli';
export type PipFace = 'neutral' | 'happy' | 'excited' | 'curious' | 'think' | 'encourage' | 'surprise' | 'concern' | 'celebrate' | 'wave';
/** How much detail Pip is drawn with. 'clean' and 'minimal' use fewer, flatter shapes; 'minimal' also drops the goggles. */
export type PipLook = 'detailed' | 'clean' | 'minimal';
export const PIP_FOODS: PipFood[] = ['apple', 'carrot', 'strawberry', 'pea', 'orange', 'broccoli'];
export const PIP_FACES: PipFace[] = ['neutral', 'happy', 'excited', 'curious', 'think', 'encourage', 'surprise', 'concern', 'celebrate', 'wave'];
export const FACE_LABEL: Record<PipFace, string> = {
  neutral: 'Neutral',
  happy: 'Happy',
  excited: 'Excited',
  curious: 'Curious',
  think: 'Thinking',
  encourage: 'Encouraging',
  surprise: 'Surprised',
  concern: 'Gentle concern',
  celebrate: 'Celebrating',
  wave: 'Waving',
};

const INK = '#22283A';
const TONGUE = '#FF7A8A';
type Pt = readonly [number, number];

interface Spec {
  name: string;
  /** light, base, shade of the body */
  tone: readonly [string, string, string];
  /** colour for eyelids (the body's midtone around the eyes) */
  lid: string;
  /** arms, legs and feet */
  limb: string;
  blush: string;
  face: { x: number; y: number; gap: number; s: number };
  /** height of the lab goggles pushed up on the forehead */
  goggles: number;
  shoulders: readonly [Pt, Pt];
  hips: readonly [Pt, Pt];
  /** the body silhouette (filled with the shaded gradient) */
  body: string;
  /** drawn behind the body (leaves that sit behind, a crown...) */
  back?: (id: string) => ReactNode;
  /** drawn on top of the body, before the face (texture, highlights, leaves in front) */
  front?: (id: string) => ReactNode;
  /** where the glossy highlight sits */
  gloss: { x: number; y: number; rx: number; ry: number; r: number };
}

const SPECS: Record<PipFood, Spec> = {
  apple: {
    name: 'Green apple',
    tone: ['#E9FA8C', '#AEDD24', '#5E9A0C'],
    lid: '#A8D923',
    limb: '#4E8A0A',
    blush: '#FF4F86',
    face: { x: 60, y: 61, gap: 0, s: 1.05 },
    goggles: 37,
    shoulders: [
      [27, 76],
      [93, 76],
    ],
    hips: [
      [50, 101],
      [70, 101],
    ],
    body: 'M60 35C52 26 30 24 23 47 17 71 31 100 49 103 54 104 57 102 60 102 63 102 66 104 71 103 89 100 103 71 97 47 90 24 68 26 60 35Z',
    back: () => (
      <g>
        <path d="M61 34C61 26 63 19 67 14" stroke="#7A4A22" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <path d="M65 22C70 11 84 8 93 13 88 24 75 28 65 22Z" fill="#23A455" />
        <path d="M66 22C74 18 82 15 90 14" stroke="#7EE39A" strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </g>
    ),
    front: () => (
      <g>
        <path d="M52 36C56 39 64 39 68 36" stroke="#5E9A0C" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.45} />
        <path d="M56 100.5Q60 98 64 100.5" stroke="#5E9A0C" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.6} />
      </g>
    ),
    gloss: { x: 36, y: 48, rx: 6, ry: 10, r: 28 },
  },
  carrot: {
    name: 'Carrot',
    tone: ['#FFC278', '#FF8A1C', '#C8510A'],
    lid: '#FF8D22',
    limb: '#B8480A',
    blush: '#FF5A4E',
    face: { x: 60, y: 56, gap: 0, s: 0.98 },
    goggles: 37,
    shoulders: [
      [36, 64],
      [84, 64],
    ],
    hips: [
      [54, 104],
      [66, 104],
    ],
    body: 'M33 46C33 28 87 28 87 46 87 70 73 94 64 110 62 113.5 58 113.5 56 110 47 94 33 70 33 46Z',
    back: () => (
      <g>
        <path d="M58 32C50 22 44 12 46 4 56 8 61 20 61 31Z" fill="#2E9E45" />
        <path d="M62 32C62 18 68 8 76 4 79 14 72 25 64 33Z" fill="#3FBF57" />
        <path d="M56 33C46 28 36 26 30 30 36 37 48 38 57 35Z" fill="#279140" />
        <path d="M64 33C74 26 86 24 92 28 86 36 74 37 65 35Z" fill="#34AE4E" />
      </g>
    ),
    front: () => (
      <g stroke="#C8510A" strokeLinecap="round" fill="none" opacity={0.5} strokeWidth={2.2}>
        <path d="M36 50Q40 51 43 49" />
        <path d="M80 76Q76 78 73 76" />
        <path d="M42 84Q46 85 49 83" />
        <path d="M71 94Q68 96 66 95" />
        <path d="M84 52Q80 53 78 52" />
      </g>
    ),
    gloss: { x: 43, y: 44, rx: 4.5, ry: 9, r: 18 },
  },
  strawberry: {
    name: 'Strawberry',
    tone: ['#FF8F98', '#F2273F', '#A80F24'],
    lid: '#F02A42',
    limb: '#8E0C1F',
    blush: '#FFB0BA',
    face: { x: 60, y: 66, gap: 0, s: 1.05 },
    goggles: 44,
    shoulders: [
      [25, 66],
      [95, 66],
    ],
    hips: [
      [53, 106],
      [67, 106],
    ],
    body: 'M60 37C74 29 100 32 99 57 98 81 76 102 60 110 44 102 22 81 21 57 20 32 46 29 60 37Z',
    front: () => {
      const seeds: Pt[] = [
        [30, 52],
        [27, 66],
        [34, 80],
        [44, 92],
        [58, 98],
        [72, 92],
        [84, 80],
        [92, 66],
        [89, 52],
        [48, 82],
        [72, 82],
        [60, 88],
        [40, 44],
        [80, 44],
      ];
      return (
        <g>
          {seeds.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <ellipse cx={x} cy={y + 0.8} rx={1.9} ry={2.7} fill="#B3122A" opacity={0.6} />
              <ellipse cx={x} cy={y} rx={1.5} ry={2.4} fill="#FFD45E" />
            </g>
          ))}
          {/* Leafy cap: five pointed leaves and a little stalk */}
          <path d="M60 39C52 41 40 40 33 34 42 31 51 32 57 35 52 29 50 22 52 17 58 21 61 28 61 34 64 27 69 22 75 20 74 27 69 33 64 36 70 32 80 31 88 34 81 40 69 41 62 40Z" fill="#2FA84A" />
          <path d="M58 39C60 43 64 44 66 41" stroke="#1E8237" strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M60 33C60 26 62 19 66 14" stroke="#2FA84A" strokeWidth={4} strokeLinecap="round" fill="none" />
        </g>
      );
    },
    gloss: { x: 36, y: 50, rx: 5, ry: 9, r: 30 },
  },
  pea: {
    name: 'Pea',
    tone: ['#D2F79E', '#7FD43C', '#3A8F1A'],
    lid: '#7CD13A',
    limb: '#347F17',
    blush: '#FF4F86',
    face: { x: 60, y: 65, gap: 0, s: 1.05 },
    goggles: 41,
    shoulders: [
      [28, 74],
      [92, 74],
    ],
    hips: [
      [51, 100],
      [69, 100],
    ],
    body: 'M60 32C80 32 95 47 95 67 95 87 80 102 60 102 40 102 25 87 25 67 25 47 40 32 60 32Z',
    back: () => (
      <g>
        {/* A curly tendril and a leaf, the way pea plants climb */}
        <path d="M60 34C58 25 62 18 69 17 75 16 78 22 74 25 71 27 68 24 70 22" stroke="#2E8A3E" strokeWidth={3.2} strokeLinecap="round" fill="none" />
        <path d="M58 33C50 24 38 22 31 27 37 36 50 37 58 34Z" fill="#2FA84A" />
        <path d="M57 33C50 29 42 27 35 28" stroke="#7EE39A" strokeWidth={1.5} strokeLinecap="round" fill="none" />
      </g>
    ),
    gloss: { x: 41, y: 47, rx: 6, ry: 10, r: 40 },
  },
  orange: {
    name: 'Orange',
    tone: ['#FFD27A', '#FF9F1A', '#D96500'],
    lid: '#FFA020',
    limb: '#C25A00',
    blush: '#FF6B4A',
    face: { x: 60, y: 66, gap: 0, s: 1.05 },
    goggles: 42,
    shoulders: [
      [25, 75],
      [95, 75],
    ],
    hips: [
      [51, 102],
      [69, 102],
    ],
    body: 'M60 31C81 31 97 47 97 68 97 89 81 104 60 104 39 104 23 89 23 68 23 47 39 31 60 31Z',
    back: () => (
      <g>
        <path d="M60 33C60 28 61 25 63 22" stroke="#6B5A1E" strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <path d="M63 25C67 15 80 12 88 17 83 27 71 30 63 25Z" fill="#23A455" />
        <path d="M64 25C70 21 78 18 85 17" stroke="#7EE39A" strokeWidth={1.5} strokeLinecap="round" fill="none" />
      </g>
    ),
    front: () => {
      const pores: Pt[] = [
        [33, 58],
        [30, 72],
        [36, 86],
        [46, 96],
        [62, 99],
        [77, 94],
        [87, 83],
        [91, 68],
        [86, 52],
        [74, 41],
        [45, 40],
        [40, 76],
        [80, 72],
      ];
      return (
        <g>
          {pores.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} fill="#D96500" opacity={0.35} />
          ))}
          <circle cx={60} cy={34.5} r={2.6} fill="#B85A00" opacity={0.45} />
        </g>
      );
    },
    gloss: { x: 39, y: 48, rx: 6, ry: 10, r: 38 },
  },
  broccoli: {
    name: 'Broccoli',
    tone: ['#E3F7B4', '#A7DF6A', '#5E9E2A'],
    lid: '#A3DC66',
    limb: '#3E7E1C',
    blush: '#FF4F86',
    face: { x: 60, y: 82, gap: 0, s: 0.98 },
    goggles: 52,
    shoulders: [
      [34, 86],
      [86, 86],
    ],
    hips: [
      [52, 105],
      [68, 105],
    ],
    body: 'M34 60C36 76 33 92 35 103 46 109 74 109 85 103 87 92 84 76 86 60Z',
    back: (id) => {
      const florets: [number, number, number][] = [
        [27, 58, 13],
        [93, 58, 13],
        [38, 42, 16],
        [82, 42, 16],
        [60, 34, 19],
        [48, 24, 12],
        [72, 24, 12],
        [60, 52, 15],
      ];
      return (
        <g>
          <defs>
            <radialGradient id={`${id}-fl`} cx="38%" cy="32%" r="75%">
              <stop offset="0" stopColor="#6CD15E" />
              <stop offset="0.6" stopColor="#2FA445" />
              <stop offset="1" stopColor="#1C7A33" />
            </radialGradient>
          </defs>
          {florets.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={`url(#${id}-fl)`} />
          ))}
          {florets.map(([x, y, r]) => (
            <g key={`b${x}-${y}`} fill="#8BE07A" opacity={0.75}>
              <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.18} />
              <circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.13} />
              <circle cx={x - r * 0.55} cy={y + r * 0.05} r={r * 0.12} />
            </g>
          ))}
        </g>
      );
    },
    front: () => (
      <g>
        <path d="M44 66C42 74 44 90 43 100" stroke="#E9FAC4" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
        <path d="M60 60C58 64 56 66 52 67" stroke="#5E9E2A" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.4} />
      </g>
    ),
    gloss: { x: 0, y: 0, rx: 0, ry: 0, r: 0 },
  },
};


/* ------------------------------------------------------------------ pose per expression */

interface Pose {
  /** gaze offset for the pupils, in face units */
  gaze: Pt;
  eye: 'open' | 'smile' | 'closed' | 'wide' | 'soft';
  brows: 'none' | 'up' | 'raise' | 'worry' | 'high';
  mouth: 'smile' | 'grin' | 'open' | 'o' | 'flat' | 'wobble' | 'cheer' | 'side';
  /** hand positions relative to each shoulder (left, right) */
  hands: readonly [Pt, Pt];
  tilt: number;
  /** squash (<1) or stretch (>1) of the whole body */
  stretch: number;
  extra?: 'confetti' | 'dots' | 'sparkle' | 'wave' | 'heart';
}

const POSES: Record<PipFace, Pose> = {
  neutral: { gaze: [0, 0.6], eye: 'open', brows: 'none', mouth: 'smile', hands: [[-6, 12], [6, 12]], tilt: 0, stretch: 1 },
  happy: { gaze: [0, 0.3], eye: 'smile', brows: 'none', mouth: 'grin', hands: [[-10, 9], [10, 9]], tilt: 0, stretch: 1 },
  excited: { gaze: [0, -0.8], eye: 'wide', brows: 'high', mouth: 'open', hands: [[-13, -7], [13, -7]], tilt: 0, stretch: 1.04, extra: 'sparkle' },
  curious: { gaze: [2.2, -0.8], eye: 'open', brows: 'raise', mouth: 'o', hands: [[-3, 13], [8, 11]], tilt: -7, stretch: 1 },
  think: { gaze: [2.3, -2.6], eye: 'open', brows: 'raise', mouth: 'side', hands: [[-6, 12], [5, -13]], tilt: 5, stretch: 1, extra: 'dots' },
  encourage: { gaze: [0, 0.2], eye: 'soft', brows: 'up', mouth: 'grin', hands: [[-7, 11], [10, -11]], tilt: -3, stretch: 1, extra: 'heart' },
  surprise: { gaze: [0, 0], eye: 'wide', brows: 'high', mouth: 'o', hands: [[-14, -1], [14, -1]], tilt: 0, stretch: 1.06 },
  concern: { gaze: [-1, 1.6], eye: 'soft', brows: 'worry', mouth: 'wobble', hands: [[8, 7], [-8, 7]], tilt: 4, stretch: 0.98 },
  celebrate: { gaze: [0, 0], eye: 'closed', brows: 'none', mouth: 'cheer', hands: [[-11, -18], [11, -18]], tilt: 0, stretch: 1.05, extra: 'confetti' },
  wave: { gaze: [0.8, 0], eye: 'smile', brows: 'none', mouth: 'grin', hands: [[-6, 12], [11, -16]], tilt: -4, stretch: 1, extra: 'wave' },
};

/* ------------------------------------------------------------------ the face */

function Face({ spec, pose, id, look }: { spec: Spec; pose: Pose; id: string; look: PipLook }) {
  const rich = look === 'detailed';
  const { x: cx, y: cy, s } = spec.face;
  const big = pose.eye === 'wide' ? 1.1 : 1;
  const ex = 7.4 * s * big;
  const ey = 9 * s * big;
  // Big eyes set close together: Pip's look comes from the eyes, not from the food.
  const half = 7.4 * s + 0.9 * s;
  const lx = cx - half;
  const rx = cx + half;
  const [gx, gy] = pose.gaze;

  const eye = (x: number, side: -1 | 1) => {
    if (pose.eye === 'closed')
      return <path key={x} d={`M${x - ex * 0.85} ${cy + 2 * s}Q${x} ${cy - 7 * s} ${x + ex * 0.85} ${cy + 2 * s}`} stroke={INK} strokeWidth={3 * s} strokeLinecap="round" fill="none" />;
    const clip = `${id}-eye${side}`;
    const px = x + gx * s;
    const py = cy + gy * s + 0.8 * s;
    return (
      <g key={x} className="pipf-eye" style={{ transformOrigin: `${x}px ${cy}px` }}>
        <clipPath id={clip}>
          <ellipse cx={x} cy={cy} rx={ex} ry={ey} />
        </clipPath>
        {/* a soft socket shadow seats the eye in the body */}
        {rich && <ellipse cx={x} cy={cy + 1.2 * s} rx={ex + 1.1 * s} ry={ey + 1.1 * s} fill={spec.tone[2]} opacity={0.3} />}
        <ellipse cx={x} cy={cy} rx={ex} ry={ey} fill="#fff" />
        <g clipPath={`url(#${clip})`}>
          {rich && <ellipse cx={x} cy={cy - ey * 0.95} rx={ex * 1.2} ry={ey * 0.55} fill="#E6EAF4" />}
          {rich ? (
            <g className="pipf-pupil">
              <circle cx={px} cy={py} r={(pose.eye === 'wide' ? 4.6 : 5.3) * s} fill="#3B4FA0" />
              <circle cx={px} cy={py} r={(pose.eye === 'wide' ? 2.6 : 3.3) * s} fill={INK} />
              <circle cx={px + 1.9 * s} cy={py - 1.9 * s} r={1.9 * s} fill="#fff" />
              <circle cx={px - 1.6 * s} cy={py + 2.2 * s} r={0.8 * s} fill="#fff" opacity={0.85} />
            </g>
          ) : (
            <g className="pipf-pupil">
              <circle cx={px} cy={py} r={(pose.eye === 'wide' ? 3.8 : 4.5) * s} fill={INK} />
              <circle cx={px + 1.5 * s} cy={py - 1.6 * s} r={1.5 * s} fill="#fff" />
            </g>
          )}
          {pose.eye === 'smile' && <ellipse cx={x} cy={cy + ey * 1.3} rx={ex * 1.6} ry={ey * 0.78} fill={spec.lid} />}
          {pose.eye === 'soft' && (
            <path
              d={`M${x - ex * 1.3} ${cy - ey * 1.3}L${x + ex * 1.3} ${cy - ey * 1.3}L${x + ex * 1.3} ${cy - ey * (side === 1 ? 0.25 : 0.42)}Q${x} ${cy - ey * 0.1} ${x - ex * 1.3} ${cy - ey * (side === 1 ? 0.42 : 0.25)}Z`}
              fill={spec.lid}
            />
          )}
        </g>
        {/* a crisp upper lid line gives the eyes their shape */}
        {rich && pose.eye !== 'soft' && (
          <path d={`M${x - ex * 0.98} ${cy - ey * 0.18}Q${x - ex * 0.7} ${cy - ey * 1.08} ${x} ${cy - ey * 1.02}Q${x + ex * 0.7} ${cy - ey * 1.04} ${x + ex * 0.98} ${cy - ey * 0.18}`} stroke={INK} strokeWidth={1.9 * s} strokeLinecap="round" fill="none" />
        )}
      </g>
    );
  };

  const brow = (x: number, side: -1 | 1) => {
    const y = cy - ey - 2.8 * s;
    const w = 4.4 * s;
    const line = (x1: number, y1: number, x2: number, y2: number) => (
      <path key={`b${x}`} d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 1.4 * s} ${x2} ${y2}`} stroke={INK} strokeWidth={2.6 * s} strokeLinecap="round" fill="none" />
    );
    switch (pose.brows) {
      case 'up':
        return line(x - w, y + 0.6 * s, x + w, y + 0.6 * s);
      case 'high':
        return line(x - w, y - 1.6 * s, x + w, y - 1.6 * s);
      case 'raise':
        return side === 1 ? line(x - w, y - 1.6 * s, x + w, y - 2.6 * s) : line(x - w, y + 1.2 * s, x + w, y + 1.2 * s);
      case 'worry':
        return side === -1 ? line(x - w, y + 1.6 * s, x + w, y - 1.8 * s) : line(x - w, y - 1.8 * s, x + w, y + 1.6 * s);
      default:
        return null;
    }
  };

  const my = cy + ey + 4.6 * s;
  const mouthClip = `${id}-mouth`;
  const open = (d: string, teeth = false) => (
    <g>
      <clipPath id={mouthClip}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={INK} />
      <g clipPath={`url(#${mouthClip})`}>
        <ellipse cx={cx} cy={my + 9.5 * s} rx={6.5 * s} ry={4.6 * s} fill={TONGUE} />
        {teeth && <rect x={cx - 4.5 * s} y={my - 3 * s} width={9 * s} height={3 * s} rx={1.2 * s} fill="#fff" />}
      </g>
    </g>
  );
  const stroke = (d: string) => <path d={d} stroke={INK} strokeWidth={2.7 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  let mouth: ReactNode;
  switch (pose.mouth) {
    case 'smile':
      mouth = stroke(`M${cx - 5 * s} ${my}Q${cx} ${my + 4.6 * s} ${cx + 5 * s} ${my}`);
      break;
    case 'grin':
      mouth = open(`M${cx - 7 * s} ${my - 0.6 * s}Q${cx} ${my + 1.2 * s} ${cx + 7 * s} ${my - 0.6 * s}Q${cx + 6 * s} ${my + 8 * s} ${cx} ${my + 8.5 * s}Q${cx - 6 * s} ${my + 8 * s} ${cx - 7 * s} ${my - 0.6 * s}Z`);
      break;
    case 'open':
      mouth = open(`M${cx - 6.5 * s} ${my - 1 * s}Q${cx} ${my + 0.4 * s} ${cx + 6.5 * s} ${my - 1 * s}Q${cx + 6.5 * s} ${my + 11 * s} ${cx} ${my + 11 * s}Q${cx - 6.5 * s} ${my + 11 * s} ${cx - 6.5 * s} ${my - 1 * s}Z`);
      break;
    case 'cheer':
      mouth = open(`M${cx - 8.5 * s} ${my - 2 * s}Q${cx} ${my} ${cx + 8.5 * s} ${my - 2 * s}Q${cx + 8 * s} ${my + 11 * s} ${cx} ${my + 11.5 * s}Q${cx - 8 * s} ${my + 11 * s} ${cx - 8.5 * s} ${my - 2 * s}Z`, true);
      break;
    case 'o':
      mouth = <ellipse cx={cx + (pose.gaze[0] > 1 ? 1.5 * s : 0)} cy={my + 2.6 * s} rx={3.2 * s} ry={4 * s} fill={INK} />;
      break;
    case 'flat':
      mouth = stroke(`M${cx - 3.5 * s} ${my + 1 * s}H${cx + 3.5 * s}`);
      break;
    case 'side':
      mouth = stroke(`M${cx - 2 * s} ${my + 1.5 * s}Q${cx + 2 * s} ${my + 0.2 * s} ${cx + 5 * s} ${my - 0.8 * s}`);
      break;
    case 'wobble':
      mouth = stroke(`M${cx - 5 * s} ${my + 2 * s}Q${cx - 2.5 * s} ${my - 0.5 * s} ${cx} ${my + 1.2 * s}Q${cx + 2.5 * s} ${my + 2.8 * s} ${cx + 5 * s} ${my + 0.5 * s}`);
      break;
  }
  const blushOn = pose.eye !== 'wide' && pose.brows !== 'worry';
  return (
    <g className="pipf-face">
      {blushOn && (
        <g fill={spec.blush} opacity={rich ? 0.6 : 0.38}>
          <ellipse cx={lx - 5.5 * s} cy={cy + ey + 1.5 * s} rx={(rich ? 4.4 : 3.6) * s} ry={(rich ? 2.6 : 2.2) * s} />
          <ellipse cx={rx + 5.5 * s} cy={cy + ey + 1.5 * s} rx={(rich ? 4.4 : 3.6) * s} ry={(rich ? 2.6 : 2.2) * s} />
        </g>
      )}
      {eye(lx, -1)}
      {eye(rx, 1)}
      {brow(lx, -1)}
      {brow(rx, 1)}
      {mouth}
    </g>
  );
}

/* ------------------------------------------------------------------ limbs and goggles */

function Arm({ from, hand, color, light, className, origin, rich }: { from: Pt; hand: Pt; color: string; light: string; className: string; origin: string; rich: boolean }) {
  const [x0, y0] = from;
  const [x1, y1] = hand;
  const out = x1 < x0 || (x1 === x0 && x0 < 60) ? -1 : 1;
  const mx = (x0 + x1) / 2 + out * 2.5;
  const my = (y0 + y1) / 2 + 1.5;
  return (
    <g className={className} style={{ transformOrigin: origin }}>
      <path d={`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" />
      <circle cx={x1} cy={y1} r={5.6} fill={color} />
      {rich && <circle cx={x1 - 1.6} cy={y1 - 1.8} r={2} fill={light} opacity={0.5} />}
    </g>
  );
}

/** Lab goggles pushed up on the forehead: Pip's signature, the same on every concept. */
function Goggles({ y, band, id, rich }: { y: number; band: boolean; id: string; rich: boolean }) {
  return (
    <g className="pipf-goggles">
      {band && rich && (
        <g clipPath={`url(#${id}-clip)`}>
          <path d={`M10 ${y + 3}Q60 ${y - 4} 110 ${y + 3}`} stroke="#2B3452" strokeWidth={3.6} fill="none" />
        </g>
      )}
      <rect x={57} y={y - 1.6} width={6} height={3.2} rx={1.4} fill="#E3A92E" />
      {[52.5, 67.5].map((x) => (
        <g key={x}>
          {rich && <circle cx={x} cy={y + 0.8} r={7} fill="#C98A12" />}
          <circle cx={x} cy={y} r={rich ? 7 : 6.4} fill="#FFC800" />
          <circle cx={x} cy={y} r={rich ? 4.8 : 4.2} fill="#BDEBFF" />
          {rich ? (
            <path d={`M${x - 2.8} ${y + 1.2}A3.2 3.2 0 0 1 ${x + 0.4} ${y - 2.6}`} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" fill="none" />
          ) : (
            <circle cx={x - 1.4} cy={y - 1.4} r={1.3} fill="#fff" />
          )}
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ the character */

export function PipConcept({
  food,
  face = 'neutral',
  size = 120,
  animate = false,
  goggles = true,
  look = 'detailed',
  square = false,
  className,
  style,
  label,
}: {
  food: PipFood;
  face?: PipFace;
  size?: number | string;
  /** fit the character in a square box (width = height = size), the shape the app's layouts expect */
  square?: boolean;
  /** play this expression's loop (idle breathing, waving, cheering...) */
  animate?: boolean;
  goggles?: boolean;
  look?: PipLook;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const raw = useId().replace(/:/g, '');
  const id = `pf${raw}`;
  const spec = SPECS[food];
  const pose = POSES[face];
  const [[slx, sly], [srx, sry]] = spec.shoulders;
  const handL: Pt = [slx + pose.hands[0][0], sly + pose.hands[0][1]];
  const handR: Pt = [srx + pose.hands[1][0], sry + pose.hands[1][1]];
  const [[hlx, hly], [hrx, hry]] = spec.hips;
  // Short, sturdy legs: the body is moved down so the feet stand on the ground line.
  const LEG = 9;
  const drop = 119 - (Math.max(hly, hry) + LEG);
  const lift = face === 'celebrate' || face === 'excited' ? -3 : 0;
  const g = spec.gloss;
  const [light, base, shade] = spec.tone;
  const rich = look === 'detailed';
  const legs = [
    [hlx, hly, -1],
    [hrx, hry, 1],
  ] as const;
  return (
    <svg
      viewBox={square ? '-5 0 130 130' : '0 0 120 130'}
      width={size}
      height={square || typeof size === 'string' ? size : (size * 130) / 120}
      className={`pipf pipf-${food} pipf-${face} ${animate ? 'is-animated' : ''} ${className ?? ''}`}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={spec.body} />
        </clipPath>
        {/* Cel shading: a crisp shade on the lower right and a crisp light on the upper left */}
        <mask id={`${id}-shade`}>
          <rect x={-20} y={-20} width={160} height={170} fill="#fff" />
          <path d={spec.body} transform={rich ? 'translate(-6 -7)' : 'translate(-5 -6)'} fill="#000" />
        </mask>
        <mask id={`${id}-light`}>
          <rect x={-20} y={-20} width={160} height={170} fill="#fff" />
          <path d={spec.body} transform="translate(4.5 5.5)" fill="#000" />
        </mask>
      </defs>
      <ellipse className="pipf-shadow" cx={60} cy={124} rx={22} ry={3.4} fill="#3A2A10" opacity={rich ? 0.16 : 0.1} />
      <g className="pipf-rig" style={{ transformOrigin: '60px 122px' }}>
        <g transform={`translate(0 ${drop + lift}) rotate(${pose.tilt} 60 105) translate(60 112) scale(${2 - pose.stretch} ${pose.stretch}) translate(-60 -112)`}>
          <g className="pipf-legs">
            {legs.map(([x, y, side]) => {
              const sx = x + (face === 'celebrate' ? side * 3 : 0);
              const fy2 = y + LEG;
              const toe = sx + side * 1.5;
              return (
                <g key={side}>
                  <path d={`M${x} ${y - 4}L${sx} ${fy2}`} stroke={spec.limb} strokeWidth={8.5} strokeLinecap="round" />
                  <path d={`M${toe - 6.5} ${fy2 + 3.5}Q${toe - 6.5} ${fy2 - 3.5} ${toe} ${fy2 - 3.5}Q${toe + 6.5} ${fy2 - 3.5} ${toe + 6.5} ${fy2 + 3.5}Z`} fill={spec.limb} />
                  {rich && <path d={`M${toe - 3} ${fy2 - 1.2}Q${toe} ${fy2 - 2.6} ${toe + 3} ${fy2 - 1.2}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={1.6} strokeLinecap="round" fill="none" />}
                </g>
              );
            })}
          </g>
          {spec.back?.(id)}
          <path d={spec.body} fill={base} />
          <path d={spec.body} fill={shade} mask={`url(#${id}-shade)`} opacity={rich ? 0.75 : 0.5} />
          {rich && <path d={spec.body} fill={light} mask={`url(#${id}-light)`} opacity={0.75} />}
          {(rich || food !== 'apple') && spec.front?.(id)}
          {g.r > 0 && <ellipse cx={g.x} cy={g.y} rx={g.rx * (rich ? 0.8 : 0.6)} ry={g.ry * (rich ? 0.8 : 0.6)} fill="#fff" opacity={rich ? 0.7 : 0.55} transform={`rotate(${g.r} ${g.x} ${g.y})`} />}
          {goggles && look !== 'minimal' && <Goggles y={spec.goggles} band={food !== 'broccoli'} id={id} rich={rich} />}
          <Face spec={spec} pose={pose} id={id} look={look} />
          <Arm from={[slx + 3, sly]} hand={handL} color={spec.limb} light={light} className="pipf-arm-l" origin={`${slx + 3}px ${sly}px`} rich={rich} />
          <Arm from={[srx - 3, sry]} hand={handR} color={spec.limb} light={light} className="pipf-arm-r" origin={`${srx - 3}px ${sry}px`} rich={rich} />
        </g>
      </g>
      {pose.extra === 'confetti' && (
        <g className="pipf-fx">
          <rect x={14} y={20} width={5} height={8} rx={1.5} fill="#FFC800" transform="rotate(-20 16 24)" />
          <rect x={98} y={16} width={5} height={8} rx={1.5} fill="#1CB0F6" transform="rotate(25 100 20)" />
          <circle cx={22} cy={44} r={2.6} fill="#FF5FA2" />
          <circle cx={102} cy={40} r={2.6} fill="#58CC02" />
          <rect x={8} y={60} width={4} height={7} rx={1.5} fill="#B45CF0" transform="rotate(30 10 63)" />
          <rect x={108} y={58} width={4} height={7} rx={1.5} fill="#FF6B4A" transform="rotate(-30 110 61)" />
        </g>
      )}
      {pose.extra === 'sparkle' && (
        <g className="pipf-fx" fill="#FFC800">
          <path d="M14 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
          <path d="M106 30l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" />
        </g>
      )}
      {pose.extra === 'dots' && (
        <g className="pipf-fx" fill="#9AA6C4">
          <circle cx={94} cy={34} r={2.4} />
          <circle cx={101} cy={25} r={3.2} />
          <circle cx={109} cy={14} r={4.2} />
        </g>
      )}
      {pose.extra === 'heart' && <path className="pipf-fx" d="M102 30c-3-4-9-2-8 3 1 4 8 8 8 8s7-4 8-8c1-5-5-7-8-3Z" fill="#FF5FA2" />}
      {pose.extra === 'wave' && (
        <g className="pipf-fx" stroke="#9AA6C4" strokeWidth={2.2} strokeLinecap="round" fill="none">
          <path d={`M${srx + 18} ${sry + drop - 24}q4 4 2 9`} />
          <path d={`M${srx + 23} ${sry + drop - 28}q6 6 3 14`} />
        </g>
      )}
    </svg>
  );
}

export const pipFoodName = (f: PipFood) => SPECS[f].name;
