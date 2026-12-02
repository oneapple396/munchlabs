import { useId } from 'react';
import type { BodySpot } from './types';

/**
 * The body map's figure, drawn like a medical illustration: a smooth, faceless figure with the body's systems
 * inside it. Every system is shown faintly at rest; picking a spot brings that one system into full colour and
 * detail while the others fade back. All in the shared 200 × 300 space the lesson data's spot positions use.
 */
export type BodyPart = BodySpot['part'];

const SKIN_EDGE = '#9FB0CF';
const BONE_EDGE = '#B49C6C';

/** The left half of the body's outline, top to bottom (outside of the arm, around the hand, inside of the arm, then down the side and leg); the right half mirrors it. */
const LEFT: [number, number][] = [
  [91, 63],
  [90, 77],
  [80, 84],
  [68, 88],
  [59, 93],
  [55, 102],
  [51, 118],
  [46, 138],
  [42, 154],
  [39, 170],
  [36, 186],
  [34, 196],
  [35, 207],
  [39, 213],
  [43, 209],
  [44, 199],
  [45, 190],
  [48, 172],
  [52, 154],
  [56, 136],
  [61, 119],
  [64, 111],
  [66, 124],
  [68, 144],
  [70, 162],
  [69, 178],
  [67, 193],
  [69, 210],
  [72, 228],
  [74, 244],
  [73, 258],
  [75, 271],
  [77, 280],
  [73, 286],
  [75, 291],
  [86, 292],
  [93, 290],
  [93, 283],
  [94, 274],
  [96, 260],
  [97, 245],
  [98, 228],
  [99, 212],
  [100, 205],
];

/** A smooth closed curve through the points (Catmull-Rom, as cubic Béziers). */
function smooth(pts: [number, number][]) {
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n]!;
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${at(0)[0]} ${at(0)[1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0]!)} ${f(c1[1]!)} ${f(c2[0]!)} ${f(c2[1]!)} ${p2[0]} ${p2[1]}`;
  }
  return d + 'Z';
}
const RIGHT = LEFT.slice(0, -1)
  .reverse()
  .map(([x, y]) => [200 - x, y] as [number, number]);
const BODY = smooth([...LEFT, ...RIGHT]);
const HEAD = 'M100 14C114 14 123 25 123 40C123 53 117 62 108 67C104 69 96 69 92 67C83 62 77 53 77 40C77 25 86 14 100 14Z';

function Silhouette({ fill, edge }: { fill: string; edge?: number }) {
  return (
    <g fill={fill} stroke={edge ? fill : undefined} strokeWidth={edge} strokeLinejoin="round">
      <path d={BODY} />
      <path d={HEAD} />
      <ellipse cx={77.5} cy={44} rx={3} ry={5.5} />
      <ellipse cx={122.5} cy={44} rx={3} ry={5.5} />
    </g>
  );
}

/** Faint surface landmarks (collarbones, chest, navel, knees, elbows) that make the figure read as a real body. */
function Landmarks() {
  return (
    <g fill="none" stroke="#9FB0CF" strokeLinecap="round" opacity={0.55}>
      <path d="M78 91C86 94 92 94 97 92M122 91C114 94 108 94 103 92" strokeWidth={1.1} />
      <path d="M80 114C88 118 95 118 99 115M120 114C112 118 105 118 101 115" strokeWidth={0.9} />
      <path d="M100 100V150" strokeWidth={0.7} />
      <path d="M99 176C99.5 177.5 100.5 177.5 101 176" strokeWidth={1.1} />
      <path d="M80 240C83 243 88 243 91 240M120 240C117 243 112 243 109 240" strokeWidth={0.9} />
      <path d="M47 146C49 148 51 148 53 147M153 146C151 148 149 148 147 147" strokeWidth={0.9} />
      <path d="M93 63C96 65 104 65 107 63" strokeWidth={0.8} />
    </g>
  );
}

/* ---------------------------------------------------------------- The systems */

function Brain({ k }: { k: string }) {
  return (
    <g transform="matrix(1 0 0 0.78 0 5.3)">
      <path d="M78 38C76 24 87 15 100 15C113 15 124 24 122 38C121 47 113 51 100 51C87 51 79 47 78 38Z" fill={`url(#${k}-brain)`} />
      <path d="M100 16V50" stroke="#B85C78" strokeWidth={1.1} opacity={0.7} />
      <g fill="none" stroke="#C46C86" strokeWidth={1} strokeLinecap="round" opacity={0.85}>
        <path d="M84 24C88 22 92 26 90 30C88 34 92 37 95 35" />
        <path d="M81 35C85 33 87 38 85 42C83 45 87 47 91 45" />
        <path d="M90 41C93 38 97 41 96 45" />
        <path d="M116 24C112 22 108 26 110 30C112 34 108 37 105 35" />
        <path d="M119 35C115 33 113 38 115 42C117 45 113 47 109 45" />
        <path d="M110 41C107 38 103 41 104 45" />
        <path d="M88 19C92 18 95 21 94 24M112 19C108 18 105 21 106 24" />
      </g>
      <path d="M85 21C90 17 96 16 99 17" stroke="#fff" strokeOpacity={0.55} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Eyes() {
  const eye = (x: number) => (
    <g key={x}>
      <path d={`M${x - 7} 48C${x - 4} 43.5 ${x + 4} 43.5 ${x + 7} 48C${x + 4} 52.5 ${x - 4} 52.5 ${x - 7} 48Z`} fill="#FBFCFF" stroke="#8193B8" strokeWidth={0.8} />
      <circle cx={x} cy={48} r={3.3} fill="#5D86C4" />
      <circle cx={x} cy={48} r={1.6} fill="#1D2742" />
      <circle cx={x + 1.1} cy={46.9} r={0.8} fill="#fff" />
    </g>
  );
  return (
    <g>
      {eye(89)}
      {eye(111)}
    </g>
  );
}

/** The optic nerves: shown only when the eyes are in focus, carrying what the eyes see back to the brain. */
function OpticNerves() {
  return <path className="anat-signal" d="M89 48C90 42 95 40 100 41M111 48C110 42 105 40 100 41M100 41V34" stroke="#F2B544" strokeWidth={1.6} fill="none" strokeLinecap="round" />;
}

function Heart({ k }: { k: string }) {
  return (
    <g className="anat-heart-shape">
      <path d="M97 106C97 100 101 98 104 100C106 97 111 97 112 102" stroke="#C4364B" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M95 104V98" stroke="#5B79C8" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M90 113C90 106 96 104 101 107C106 104 114 106 113 114C112 124 104 131 99 134C94 129 90 121 90 113Z" fill={`url(#${k}-heart)`} />
      <path d="M100 108C99 116 100 124 102 131" stroke="#9E2639" strokeWidth={0.9} fill="none" opacity={0.6} />
      <path d="M93 111C94 108 97 107 99 108" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Muscles({ k }: { k: string }) {
  const fill = `url(#${k}-muscle)`;
  const fibre = {
    stroke: '#A9362F',
    strokeWidth: 0.6,
    opacity: 0.55,
    fill: 'none',
  };
  const side = (m: 1 | -1) => {
    const X = (x: number) => (m === 1 ? x : 200 - x);
    return (
      <g key={m}>
        {/* shoulder, upper arm and forearm */}
        <path d={`M${X(64)} 92C${X(56)} 94 ${X(54)} 104 ${X(58)} 114C${X(62)} 108 ${X(68)} 102 ${X(72)} 96Z`} fill={fill} />
        <path d={`M${X(58)} 112C${X(53)} 122 ${X(48)} 134 ${X(47)} 144C${X(51)} 146 ${X(55)} 144 ${X(57)} 140C${X(60)} 130 ${X(62)} 120 ${X(62)} 112Z`} fill={fill} />
        <path d={`M${X(47)} 150C${X(44)} 164 ${X(41)} 178 ${X(41)} 188C${X(44)} 189 ${X(46)} 188 ${X(47)} 184C${X(49)} 172 ${X(52)} 160 ${X(53)} 150Z`} fill={fill} />
        <path d={`M${X(56)} 116C${X(52)} 126 ${X(50)} 134 ${X(49)} 142M${X(48)} 156C${X(46)} 166 ${X(44)} 174 ${X(43)} 182`} {...fibre} />
        {/* thigh and calf */}
        <path d={`M${X(76)} 204C${X(74)} 220 ${X(76)} 234 ${X(80)} 240C${X(86)} 242 ${X(92)} 240 ${X(95)} 234C${X(97)} 222 ${X(96)} 210 ${X(94)} 202Z`} fill={fill} />
        <path d={`M${X(78)} 252C${X(76)} 260 ${X(78)} 270 ${X(82)} 274C${X(88)} 274 ${X(92)} 266 ${X(92)} 256Z`} fill={fill} />
        <path d={`M${X(80)} 208C${X(80)} 220 ${X(82)} 230 ${X(84)} 238M${X(86)} 206C${X(87)} 218 ${X(88)} 228 ${X(89)} 236M${X(82)} 256C${X(82)} 262 ${X(84)} 268 ${X(86)} 271`} {...fibre} />
      </g>
    );
  };
  return (
    <g>
      {side(1)}
      {side(-1)}
      {/* chest */}
      <path d="M72 96C82 92 94 94 98 100L98 114C88 116 78 114 70 108Z" fill={fill} opacity={0.9} />
      <path d="M128 96C118 92 106 94 102 100L102 114C112 116 122 114 130 108Z" fill={fill} opacity={0.9} />
      <path d="M76 100C84 98 92 100 96 104M124 100C116 98 108 100 104 104" {...fibre} />
    </g>
  );
}

function Bones({ k }: { k: string }) {
  const bone = `url(#${k}-bone)`;
  const leg = (m: 1 | -1) => {
    const X = (x: number) => (m === 1 ? x : 200 - x);
    return (
      <g key={m}>
        {/* thigh bone, with its rounded ends */}
        <path d={`M${X(84.5)} 206L${X(85.5)} 236`} stroke={bone} strokeWidth={6} strokeLinecap="round" />
        <circle cx={X(86)} cy={238} r={3.6} fill={bone} />
        {/* knee cap */}
        <ellipse cx={X(86)} cy={243.5} rx={2.7} ry={2.3} fill="#FFF8E8" stroke="#C9B48B" strokeWidth={0.7} />
        {/* shin bones */}
        <circle cx={X(86)} cy={248.5} r={3.4} fill={bone} />
        <path d={`M${X(85)} 250L${X(84.5)} 278`} stroke={bone} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${X(90)} 252L${X(89)} 276`} stroke={bone} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  };
  const arm = (m: 1 | -1) => {
    const X = (x: number) => (m === 1 ? x : 200 - x);
    return (
      <g key={'a' + m}>
        <path d={`M${X(61)} 100L${X(49)} 145`} stroke={bone} strokeWidth={4.4} strokeLinecap="round" />
        <path d={`M${X(48)} 150L${X(41)} 188M${X(51)} 150L${X(44)} 189`} stroke={bone} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g stroke={BONE_EDGE} strokeWidth={0.6}>
      {/* collarbones, ribs and spine */}
      <path d="M97 90C88 92 76 90 66 93M103 90C112 92 124 90 134 93" stroke={bone} strokeWidth={3} strokeLinecap="round" fill="none" />
      <g fill="none" stroke={bone} strokeWidth={2.2} strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M98 ${100 + i * 8}C${86 - i} ${98 + i * 8} ${74 - i} ${104 + i * 9} ${72 - i * 0.5} ${112 + i * 9}M102 ${100 + i * 8}C${114 + i} ${98 + i * 8} ${126 + i} ${104 + i * 9} ${128 + i * 0.5} ${112 + i * 9}`}
          />
        ))}
      </g>
      <path d="M100 66V196" stroke={bone} strokeWidth={4} strokeDasharray="5 1.4" />
      {arm(1)}
      {arm(-1)}
      {/* hips */}
      <path d="M72 196C76 188 90 190 100 198C110 190 124 188 128 196C130 202 124 206 116 204C108 202 104 206 100 208C96 206 92 202 84 204C76 206 70 202 72 196Z" fill={bone} />
      {leg(1)}
      {leg(-1)}
    </g>
  );
}

/** A healing scrape on the knee: new tissue (collagen fibres) growing across it. */
function Healing() {
  return (
    <g>
      <ellipse cx={118} cy={244} rx={8.5} ry={6} fill="#F2B3A6" />
      <ellipse cx={118} cy={244} rx={6} ry={4} fill="#E2786A" />
      <g stroke="#FFE7DF" strokeWidth={0.8} strokeLinecap="round" className="anat-mend">
        <path d="M113 242L123 246" />
        <path d="M113.5 245.5L122.5 242" />
        <path d="M115 240.5L121 247.5" />
        <path d="M116 248L120.5 240.5" />
      </g>
    </g>
  );
}

function Gut({ k }: { k: string }) {
  return (
    <g>
      {/* the large intestine frames the small one */}
      <path d="M78 194V164C78 154 84 150 90 150H112C118 150 124 154 124 164V188C124 194 120 196 116 196" stroke="#C97A6A" strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d="M78 194V164C78 154 84 150 90 150H112C118 150 124 154 124 164V188" stroke="#E5A193" strokeWidth={2} fill="none" strokeDasharray="1 4" strokeLinecap="round" />
      {/* stomach */}
      <path d="M104 132C112 128 122 132 122 140C122 148 114 150 106 148C100 146 98 140 104 132Z" fill={`url(#${k}-gut)`} />
      {/* the small intestine's coils */}
      <path
        className="anat-coil"
        d="M86 160C94 156 108 156 116 160C120 164 114 168 106 167C96 166 86 166 85 172C84 178 96 178 106 177C114 176 120 178 118 184C116 188 104 188 94 187C88 186 84 188 86 192"
        stroke="#EAA89A"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M86 160C94 156 108 156 116 160M85 172C84 178 96 178 106 177M118 184C116 188 104 188 94 187" stroke="#F8D0C6" strokeWidth={1.2} fill="none" strokeLinecap="round" />
    </g>
  );
}

const ARTERIES = [
  'M101 112V196',
  'M101 196C96 204 88 210 86 224V280',
  'M101 196C106 204 112 210 114 224V280',
  'M100 100C90 94 76 96 68 100C60 116 54 130 50 146C46 162 44 178 42 192',
  'M102 100C110 94 124 96 132 100C140 116 146 130 150 146C154 162 156 178 158 192',
  'M100 100V72M96 74C94 64 92 56 92 50M104 74C106 64 108 56 108 50',
];
const VEINS = [
  'M96 112V196C92 204 84 210 82 224V280M104 196C108 204 116 210 118 224V280',
  'M96 104C88 98 78 100 72 104C64 118 58 132 54 148C50 164 48 178 46 192',
  'M104 104C112 98 122 100 128 104C136 118 142 132 146 148C150 164 152 178 154 192',
];

function Blood() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {VEINS.map((d) => (
        <path key={d} d={d} stroke="#5878C8" strokeWidth={1.6} />
      ))}
      {ARTERIES.map((d) => (
        <path key={d} d={d} stroke="#D2343F" strokeWidth={2.1} />
      ))}
      <g className="anat-pulse">
        {ARTERIES.map((d) => (
          <path key={d} d={d} stroke="#FFB3B8" strokeWidth={1.1} />
        ))}
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------- The figure */

/** Which drawn system each spot's part brings into focus. */
const SYSTEM: Record<BodyPart, string> = {
  brain: 'brain',
  eyes: 'eyes',
  heart: 'heart',
  muscles: 'muscles',
  bones: 'bones',
  knee: 'knee',
  tummy: 'gut',
  blood: 'blood',
};

export function AnatomyFigure({ active }: { active: BodyPart | null }) {
  const k = 'an' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const focus = active ? SYSTEM[active] : null;
  const sys = (id: string) => `anat-sys anat-${id} ${focus === id ? 'is-focus' : focus ? 'is-back' : ''}`;
  return (
    <g className={`anatomy ${focus ? 'has-focus' : ''}`}>
      <defs>
        <linearGradient id={`${k}-skin`} x1="30" y1="0" x2="170" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#C9D5EA" />
          <stop offset="0.3" stopColor="#E6ECF7" />
          <stop offset="0.5" stopColor="#EEF2FA" />
          <stop offset="0.7" stopColor="#E6ECF7" />
          <stop offset="1" stopColor="#C9D5EA" />
        </linearGradient>
        <radialGradient id={`${k}-brain`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#FAD2DC" />
          <stop offset="1" stopColor="#E59AAE" />
        </radialGradient>
        <radialGradient id={`${k}-heart`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#F06A78" />
          <stop offset="1" stopColor="#B32A3E" />
        </radialGradient>
        <linearGradient id={`${k}-muscle`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EE7F6C" />
          <stop offset="1" stopColor="#C9483D" />
        </linearGradient>
        <linearGradient id={`${k}-bone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFBF0" />
          <stop offset="1" stopColor="#E9D9B4" />
        </linearGradient>
        <radialGradient id={`${k}-gut`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#F7B9AB" />
          <stop offset="1" stopColor="#DD8B7C" />
        </radialGradient>
        <mask id={`${k}-inside`} maskUnits="userSpaceOnUse" x={0} y={0} width={200} height={300}>
          <Silhouette fill="#fff" />
        </mask>
        <filter id={`${k}-soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      <ellipse cx={100} cy={293} rx={44} ry={5} fill="#1F2A55" opacity={0.08} />
      <Silhouette fill={SKIN_EDGE} edge={2} />
      <Silhouette fill={`url(#${k}-skin)`} />
      {/* soft shading just inside the outline, for roundness */}
      <g mask={`url(#${k}-inside)`}>
        <path d={BODY} fill="none" stroke="#B7C5DE" strokeWidth={9} filter={`url(#${k}-soft)`} />
        <path d={HEAD} fill="none" stroke="#B7C5DE" strokeWidth={8} filter={`url(#${k}-soft)`} />
      </g>
      <Landmarks />
      <g mask={`url(#${k}-inside)`}>
        <g className={sys('muscles')}>
          <Muscles k={k} />
        </g>
        <g className={sys('bones')}>
          <Bones k={k} />
        </g>
        <g className={sys('gut')}>
          <Gut k={k} />
        </g>
        <g className={sys('blood')}>
          <Blood />
        </g>
        <g className={sys('heart')}>
          <Heart k={k} />
        </g>
        <g className={sys('brain')}>
          <Brain k={k} />
        </g>
        <g className={sys('knee')}>
          <Healing />
        </g>
      </g>
      <g className={sys('eyes')}>
        <Eyes />
        <g className="anat-optic">
          <OpticNerves />
        </g>
      </g>
      <ellipse cx={90} cy={26} rx={8} ry={4.5} fill="#fff" opacity={0.5} transform="rotate(-28 90 26)" />
    </g>
  );
}
