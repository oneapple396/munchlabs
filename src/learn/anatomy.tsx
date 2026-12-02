import { useId } from 'react';
import type { BodySpot } from './types';

/**
 * The body map's figure: a friendly, rounded cartoon kid with the body's systems inside, drawn with bold outlines
 * and flat cel shading to match the app's characters. Every system is shown faintly at rest; picking a spot brings
 * that one system into full colour while the others fade back. All in the shared 200 × 300 space the lesson data's
 * spot positions use.
 */
export type BodyPart = BodySpot['part'];

const INK = '#3B4A7A';
const SKIN_EDGE = '#7E97CB';
const SKIN = '#DCE7FF';
const SKIN_SHADE = '#BBCDF4';

/** The left half of the body's outline, top to bottom (outside of the arm, around the hand, inside of the arm, then down the side and leg); the right half mirrors it. */
const LEFT: [number, number][] = [
  [93, 66],
  [92, 77],
  [80, 82],
  [66, 86],
  [57, 92],
  [52, 102],
  [48, 118],
  [44, 136],
  [41, 154],
  [38, 170],
  [35, 184],
  [32, 194],
  [33, 206],
  [40, 213],
  [48, 209],
  [50, 198],
  [51, 188],
  [53, 170],
  [56, 152],
  [59, 136],
  [63, 120],
  [66, 112],
  [67, 126],
  [67, 146],
  [68, 164],
  [67, 180],
  [66, 194],
  [68, 212],
  [71, 230],
  [72, 246],
  [72, 262],
  [73, 274],
  [69, 282],
  [70, 292],
  [84, 295],
  [96, 292],
  [97, 282],
  [97, 272],
  [98, 258],
  [98, 244],
  [99, 226],
  [100, 212],
  [100, 206],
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
const HEAD = 'M100 11C117 11 128 24 128 41C128 57 118 69 104 72C101 73 99 73 96 72C82 69 72 57 72 41C72 24 83 11 100 11Z';

function Silhouette({ fill, edge }: { fill: string; edge?: number }) {
  return (
    <g fill={fill} stroke={edge ? fill : undefined} strokeWidth={edge} strokeLinejoin="round">
      <path d={BODY} />
      <path d={HEAD} />
      <ellipse cx={72} cy={45} rx={4.5} ry={6.5} />
      <ellipse cx={128} cy={45} rx={4.5} ry={6.5} />
    </g>
  );
}

/** A friendly face: a smile and rosy cheeks (the eyes are their own system). */
function Face() {
  return (
    <g>
      <g fill="#FF8FA3" opacity={0.4}>
        <ellipse cx={81} cy={58} rx={5.5} ry={3.4} />
        <ellipse cx={119} cy={58} rx={5.5} ry={3.4} />
      </g>
      <path d="M93 59Q100 65.5 107 59" stroke={INK} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path d="M99 176.5Q100 178.5 101 176.5" stroke={SKIN_EDGE} strokeWidth={1.4} strokeLinecap="round" fill="none" />
    </g>
  );
}

/* ---------------------------------------------------------------- The systems */

function Brain({ k }: { k: string }) {
  return (
    <g transform="matrix(1 0 0 0.74 0 6)">
      <path d="M77 37C75 22 86 13 100 13C114 13 125 22 123 37C122 46 113 50 100 50C87 50 78 46 77 37Z" fill={`url(#${k}-brain)`} stroke="#C25C7B" strokeWidth={1.6} />
      <path d="M100 15V48" stroke="#C25C7B" strokeWidth={1.6} />
      <g fill="none" stroke="#C25C7B" strokeWidth={1.6} strokeLinecap="round">
        <path d="M84 23C89 21 93 26 90 31C88 35 92 38 95 36" />
        <path d="M81 37C86 35 87 41 85 44" />
        <path d="M116 23C111 21 107 26 110 31C112 35 108 38 105 36" />
        <path d="M119 37C114 35 113 41 115 44" />
      </g>
      <path d="M85 20C90 16 95 15 98 16" stroke="#fff" strokeOpacity={0.7} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Eyes() {
  const eye = (x: number) => (
    <g key={x}>
      <ellipse cx={x} cy={46} rx={6} ry={7} fill="#fff" stroke={INK} strokeWidth={1.4} />
      <circle cx={x + 0.6} cy={47.2} r={3.8} fill={INK} />
      <circle cx={x + 1.9} cy={45.4} r={1.4} fill="#fff" />
    </g>
  );
  return (
    <g>
      {eye(87)}
      {eye(113)}
    </g>
  );
}

/** The optic nerves: shown only when the eyes are in focus, carrying what the eyes see back to the brain. */
function OpticNerves() {
  return <path className="anat-signal" d="M87 39C89 34 95 33 100 34M113 39C111 34 105 33 100 34M100 34V27" stroke="#F2B544" strokeWidth={2.2} fill="none" strokeLinecap="round" />;
}

function Heart({ k }: { k: string }) {
  return (
    <g className="anat-heart-shape">
      <path d="M97 106C97 100 101 98 104 100C106 97 111 97 112 102" stroke="#C4364B" strokeWidth={4.4} fill="none" strokeLinecap="round" />
      <path d="M94.5 104V98" stroke="#5B79C8" strokeWidth={3.8} strokeLinecap="round" />
      <path d="M89 113C89 105 96 103 101 107C106 103 115 105 114 114C113 124 105 131 99.5 135C94 130 89 122 89 113Z" fill={`url(#${k}-heart)`} stroke="#8E2236" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M93 111C94 108 97 107 99 108" stroke="#fff" strokeOpacity={0.75} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Muscles({ k }: { k: string }) {
  const m0 = { fill: `url(#${k}-muscle)`, stroke: '#A8382F', strokeWidth: 1.2, strokeLinejoin: 'round' as const };
  const side = (m: 1 | -1) => {
    const X = (x: number) => (m === 1 ? x : 200 - x);
    return (
      <g key={m}>
        {/* shoulder, upper arm and forearm */}
        <path d={`M${X(64)} 90C${X(55)} 92 ${X(51)} 103 ${X(55)} 114C${X(60)} 108 ${X(66)} 101 ${X(72)} 95Z`} {...m0} />
        <path d={`M${X(55)} 112C${X(50)} 122 ${X(45)} 134 ${X(44)} 145C${X(49)} 147 ${X(54)} 145 ${X(56)} 140C${X(59)} 130 ${X(62)} 120 ${X(61)} 112Z`} {...m0} />
        <path d={`M${X(44)} 152C${X(41)} 165 ${X(38)} 178 ${X(38)} 188C${X(42)} 190 ${X(45)} 188 ${X(46)} 184C${X(48)} 172 ${X(52)} 160 ${X(53)} 152Z`} {...m0} />
        {/* thigh and calf */}
        <path d={`M${X(74)} 206C${X(72)} 222 ${X(74)} 234 ${X(78)} 240C${X(85)} 243 ${X(92)} 240 ${X(95)} 234C${X(97)} 222 ${X(97)} 210 ${X(95)} 204Z`} {...m0} />
        <path d={`M${X(76)} 252C${X(74)} 260 ${X(76)} 270 ${X(81)} 274C${X(88)} 274 ${X(93)} 266 ${X(93)} 256Z`} {...m0} />
      </g>
    );
  };
  return (
    <g>
      {side(1)}
      {side(-1)}
      {/* chest */}
      <path d="M71 96C82 91 94 93 98 100L98 114C88 117 77 114 69 108Z" {...m0} />
      <path d="M129 96C118 91 106 93 102 100L102 114C112 117 123 114 131 108Z" {...m0} />
      <path d="M60 99C58 103 58 107 60 109M140 99C142 103 142 107 140 109" stroke="#fff" strokeOpacity={0.55} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A cartoon bone: a shaft with two rounded knobs at each end. */
function Bone({ x1, y1, x2, y2, w, fill }: { x1: number; y1: number; x2: number; y2: number; w: number; fill: string }) {
  const nx = ((y2 - y1) / Math.hypot(x2 - x1, y2 - y1)) * w * 0.42;
  const ny = (-(x2 - x1) / Math.hypot(x2 - x1, y2 - y1)) * w * 0.42;
  const r = w * 0.58;
  return (
    <g fill={fill} stroke={BONE_EDGE} strokeWidth={1.1}>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={BONE_EDGE} strokeWidth={w + 2.2} strokeLinecap="round" />
      {[
        [x1, y1],
        [x2, y2],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x! + nx} cy={y! + ny} r={r} />
          <circle cx={x! - nx} cy={y! - ny} r={r} />
        </g>
      ))}
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
}
const BONE_EDGE = '#B39A66';

function Bones({ k }: { k: string }) {
  const bone = `url(#${k}-bone)`;
  const side = (m: 1 | -1) => {
    const X = (x: number) => (m === 1 ? x : 200 - x);
    return (
      <g key={m}>
        <Bone x1={X(60)} y1={102} x2={X(48)} y2={144} w={4} fill={bone} />
        <Bone x1={X(47)} y1={153} x2={X(41)} y2={186} w={3.2} fill={bone} />
        <Bone x1={X(84)} y1={207} x2={X(85)} y2={236} w={5} fill={bone} />
        <Bone x1={X(85)} y1={251} x2={X(84.5)} y2={277} w={4.2} fill={bone} />
        <ellipse cx={X(85)} cy={243.5} rx={3.2} ry={2.8} fill="#FFFBF0" stroke={BONE_EDGE} strokeWidth={1.1} />
      </g>
    );
  };
  return (
    <g>
      {/* spine and ribs */}
      <path d="M100 70V194" stroke={BONE_EDGE} strokeWidth={6} strokeDasharray="6 1.6" />
      <path d="M100 70V194" stroke="#FFFBF0" strokeWidth={3.8} strokeDasharray="6 1.6" />
      <g fill="none" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => {
          const d = `M98 ${101 + i * 9}C${86 - i} ${99 + i * 9} ${74 - i} ${105 + i * 10} ${73 - i * 0.5} ${113 + i * 10}M102 ${101 + i * 9}C${114 + i} ${99 + i * 9} ${126 + i} ${105 + i * 10} ${127 + i * 0.5} ${113 + i * 10}`;
          return (
            <g key={i}>
              <path d={d} stroke={BONE_EDGE} strokeWidth={4.2} />
              <path d={d} stroke="#FFFBF0" strokeWidth={2.4} />
            </g>
          );
        })}
      </g>
      {/* hips */}
      <path d="M71 196C75 187 90 189 100 197C110 189 125 187 129 196C131 203 124 207 116 205C108 203 104 207 100 209C96 207 92 203 84 205C76 207 69 203 71 196Z" fill={bone} stroke={BONE_EDGE} strokeWidth={1.2} />
      {side(1)}
      {side(-1)}
    </g>
  );
}

/** A healing scrape on the knee: new tissue growing across it. */
function Healing() {
  return (
    <g>
      <ellipse cx={118} cy={244} rx={9} ry={6.5} fill="#F6B6A8" stroke="#D9786B" strokeWidth={1.2} />
      <ellipse cx={118} cy={244} rx={5.8} ry={3.8} fill="#E5776A" />
      <g stroke="#FFE7DF" strokeWidth={1.2} strokeLinecap="round" className="anat-mend">
        <path d="M113 242L123 246" />
        <path d="M113.5 245.5L122.5 242" />
        <path d="M116 248L120.5 240.5" />
      </g>
    </g>
  );
}

function Gut({ k }: { k: string }) {
  return (
    <g strokeLinecap="round" fill="none">
      {/* the large intestine frames the small one */}
      <path d="M78 194V164C78 154 84 150 90 150H112C118 150 124 154 124 164V188C124 194 120 196 116 196" stroke="#A85E50" strokeWidth={9} />
      <path d="M78 194V164C78 154 84 150 90 150H112C118 150 124 154 124 164V188C124 194 120 196 116 196" stroke="#D88A7A" strokeWidth={6.4} />
      {/* stomach */}
      <path d="M104 131C113 127 123 132 123 140C123 149 114 151 106 149C99 147 97 140 104 131Z" fill={`url(#${k}-gut)`} stroke="#B0624F" strokeWidth={1.4} />
      {/* the small intestine's coils */}
      <path d="M86 160C94 156 108 156 116 160C120 164 114 168 106 167C96 166 86 166 85 172C84 178 96 178 106 177C114 176 120 178 118 184C116 188 104 188 94 187C88 186 84 188 86 192" stroke="#B9705F" strokeWidth={7.4} />
      <path className="anat-coil" d="M86 160C94 156 108 156 116 160C120 164 114 168 106 167C96 166 86 166 85 172C84 178 96 178 106 177C114 176 120 178 118 184C116 188 104 188 94 187C88 186 84 188 86 192" stroke="#F0AE9F" strokeWidth={5} />
    </g>
  );
}

const ARTERIES = [
  'M101 112V196',
  'M101 196C96 204 88 210 86 224V280',
  'M101 196C106 204 112 210 114 224V280',
  'M100 100C90 94 76 96 67 100C59 116 52 130 48 146C44 162 42 178 40 192',
  'M102 100C110 94 124 96 133 100C141 116 148 130 152 146C156 162 158 178 160 192',
  'M100 100V74M96 76C94 66 92 60 92 54M104 76C106 66 108 60 108 54',
];
const VEINS = [
  'M96 112V196C92 204 84 210 82 224V280M104 196C108 204 116 210 118 224V280',
  'M96 104C88 98 78 100 71 104C63 118 57 132 53 148C49 164 47 178 45 192',
  'M104 104C112 98 122 100 129 104C137 118 143 132 147 148C151 164 153 178 155 192',
];

function Blood() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {VEINS.map((d) => (
        <path key={d} d={d} stroke="#5878C8" strokeWidth={2.4} />
      ))}
      {ARTERIES.map((d) => (
        <path key={d} d={d} stroke="#D2343F" strokeWidth={3} />
      ))}
      <g className="anat-pulse">
        {ARTERIES.map((d) => (
          <path key={d} d={d} stroke="#FFC2C6" strokeWidth={1.4} />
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
        <radialGradient id={`${k}-brain`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#FFD3DE" />
          <stop offset="1" stopColor="#F29BB3" />
        </radialGradient>
        <radialGradient id={`${k}-heart`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#FF7183" />
          <stop offset="1" stopColor="#D23149" />
        </radialGradient>
        <linearGradient id={`${k}-muscle`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A75" />
          <stop offset="1" stopColor="#E05A4A" />
        </linearGradient>
        <linearGradient id={`${k}-bone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFDF5" />
          <stop offset="1" stopColor="#F0E2C2" />
        </linearGradient>
        <radialGradient id={`${k}-gut`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#FFC3B5" />
          <stop offset="1" stopColor="#E9907F" />
        </radialGradient>
        <mask id={`${k}-inside`} maskUnits="userSpaceOnUse" x={0} y={0} width={200} height={300}>
          <Silhouette fill="#fff" />
        </mask>
      </defs>
      <ellipse cx={100} cy={295} rx={46} ry={5.5} fill="#1F2A55" opacity={0.1} />
      {/* bold outline, then the body with a flat cel shade along its right and lower edges */}
      <Silhouette fill={SKIN_EDGE} edge={3.6} />
      <g mask={`url(#${k}-inside)`}>
        <rect x={0} y={0} width={200} height={300} fill={SKIN_SHADE} />
        <g transform="translate(-5 -3)">
          <Silhouette fill={SKIN} />
        </g>
      </g>
      <Face />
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
      {/* shine on the head and shoulders */}
      <ellipse cx={86} cy={22} rx={9} ry={5} fill="#fff" opacity={0.75} transform="rotate(-30 86 22)" />
      <path d="M58 98C56 102 55 106 55 110" stroke="#fff" strokeOpacity={0.7} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </g>
  );
}
