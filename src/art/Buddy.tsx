import { useId, type CSSProperties } from 'react';
import { Pip, type PipExpression } from './Pip';

/**
 * Pip and friends: one character rig with different colours, ears and faces.
 * They are all the same shape on purpose, so no character's body is compared with another's.
 */
export const BUDDIES = {
  pip: { name: 'Pip', base: '#AEDD24', shade: '#5E9A0C', belly: '#E9FA8C', ears: 'antenna' },
  momo: { name: 'Momo', base: '#FF8F78', shade: '#E0614A', belly: '#FFD9CF', ears: 'round' },
  tiko: { name: 'Tiko', base: '#4FCB94', shade: '#2B9E6A', belly: '#CDF4E0', ears: 'horn' },
  sunny: { name: 'Sunny', base: '#FFCB52', shade: '#E39F22', belly: '#FFF0C4', ears: 'flop' },
  bo: { name: 'Bo', base: '#5B9BF8', shade: '#2F6BD6', belly: '#D3E5FF', ears: 'fin' },
} as const;
export type BuddyId = keyof typeof BUDDIES;
export type Mood = 'happy' | 'wow' | 'chew' | 'sleep' | 'think' | 'cheer';
export type Pose = 'rest' | 'wave' | 'up' | 'hold';

const EARS: Record<string, (b: string, s: string) => JSX.Element> = {
  antenna: (b, s) => (
    <g>
      <path d="M78 50C72 36 64 28 54 24M122 50C128 36 136 28 146 24" stroke={s} strokeWidth={8} strokeLinecap="round" fill="none" />
      <circle cx={51} cy={22} r={14} fill="#E3A92E" />
      <circle cx={149} cy={22} r={14} fill="#E3A92E" />
      <circle cx={49} cy={20} r={12} fill="#FFD166" />
      <circle cx={147} cy={20} r={12} fill="#FFD166" />
      <path d="M78 50C75 43 72 38 68 34" stroke={b} strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  round: (b, s) => (
    <g>
      <circle cx={54} cy={48} r={22} fill={s} />
      <circle cx={146} cy={48} r={22} fill={s} />
      <circle cx={52} cy={46} r={20} fill={b} />
      <circle cx={143} cy={46} r={19} fill={b} />
      <circle cx={53} cy={47} r={10} fill="#FFD9CF" />
      <circle cx={145} cy={47} r={10} fill="#FFD9CF" />
    </g>
  ),
  horn: (_b, s) => (
    <g>
      <path d="M60 56C50 44 48 30 52 18 66 24 76 36 80 48Z" fill="#FFD166" />
      <path d="M140 56C150 44 152 30 148 18 134 24 124 36 120 48Z" fill="#E3A92E" />
      <path d="M100 42c-4-10-2-18 0-24 3 6 5 14 1 24Z" fill={s} />
    </g>
  ),
  flop: (b, s) => (
    <g>
      <path d="M58 52C36 40 18 54 16 82 15 96 28 100 34 90 40 78 48 70 62 66Z" fill={s} />
      <path d="M142 52C164 40 182 54 184 82 185 96 172 100 166 90 160 78 152 70 138 66Z" fill={s} />
      <path d="M60 50C40 40 24 52 22 76 24 84 30 86 33 80 40 70 48 64 62 62Z" fill={b} />
    </g>
  ),
  fin: (_b, s) => (
    <g>
      <path d="M78 46C80 26 94 14 112 12 108 22 110 34 124 46Z" fill={s} />
      <path d="M86 46C88 32 96 22 106 18" stroke="#A9CBFF" strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
  ),
};

const INK = '#232838';

/**
 * The face: glossy dark eyes with two catchlights (no big white cartoon eyeballs), soft blushed cheeks, and a
 * thin, gentle mouth. Friendly, but drawn with a lighter hand.
 */
function Face({ mood, k }: { mood: Mood; k: string }) {
  const think = mood === 'think';
  const eye = (x: number) =>
    mood === 'sleep' || mood === 'cheer' ? (
      <path key={x} d={mood === 'sleep' ? `M${x - 10} 108q10 8 20 0` : `M${x - 10} 111q10-12 20 0`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
    ) : (
      <g key={x} className="buddy-eye">
        <ellipse cx={x + (think ? 3 : 0)} cy={think ? 102 : 107} rx={mood === 'wow' ? 11 : 9.5} ry={mood === 'wow' ? 13.5 : 12} fill={`url(#${k}eye)`} />
        <circle cx={x + (think ? 6.5 : 3.5)} cy={think ? 97 : 102} r={3.4} fill="#fff" />
        <circle cx={x + (think ? 0 : -3)} cy={think ? 107 : 112} r={1.5} fill="#fff" opacity={0.65} />
      </g>
    );
  return (
    <g>
      {[78, 122].map(eye)}
      <ellipse cx={60} cy={130} rx={13} ry={8} fill={`url(#${k}blush)`} />
      <ellipse cx={140} cy={130} rx={13} ry={8} fill={`url(#${k}blush)`} />
      {(mood === 'happy' || think) && <path d={mood === 'happy' ? 'M89 131q11 10 22 0' : 'M91 135q8 3 18-1'} stroke={INK} strokeWidth={4.2} strokeLinecap="round" fill="none" />}
      {mood === 'wow' && <ellipse cx={100} cy={137} rx={6.5} ry={8} fill={INK} />}
      {mood === 'cheer' && (
        <g>
          <path d="M85 128h30c0 13-7 19-15 19s-15-6-15-19Z" fill={INK} />
          <path d="M91 142c5-4 13-4 18 0-3 3-6 5-9 5s-6-2-9-5Z" fill="#F2877A" />
        </g>
      )}
      {mood === 'chew' && <ellipse className="buddy-chew" cx={100} cy={135} rx={10} ry={5} fill={INK} />}
      {mood === 'sleep' && <ellipse cx={100} cy={134} rx={4.5} ry={4} fill={INK} />}
    </g>
  );
}

/** A colour mixed toward white (t > 0) or black (t < 0), for soft lighting. */
function tint(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
}

const ARMS: Record<Pose, [string, string]> = {
  rest: ['M36 138C26 150 24 162 30 172', 'M164 138C174 150 176 162 170 172'],
  wave: ['M36 138C26 150 24 162 30 172', 'M164 132C182 124 190 108 186 92'],
  up: ['M36 132C18 124 10 108 14 92', 'M164 132C182 124 190 108 186 92'],
  hold: ['M36 138C34 158 50 168 70 168', 'M164 138C166 158 150 168 130 168'],
};

export function Buddy({ who = 'pip', mood = 'happy', pose = 'rest', size = 120, scarf = false, label, className, style }: { who?: BuddyId; mood?: Mood; pose?: Pose; size?: number | string; scarf?: boolean; label?: string; className?: string; style?: CSSProperties }) {
  const uid = useId();
  // Pip is the green apple (src/art/Pip.tsx); the other friends keep the shared rig.
  if (who === 'pip') {
    const map: Record<Mood, PipExpression> = { happy: 'happy', wow: 'wow', chew: 'encourage', sleep: 'think', think: 'think', cheer: 'celebrate' };
    return <Pip expression={map[mood]} motion={mood === 'cheer' ? 'cheer' : 'idle'} size={size} label={label} className={className} style={style} />;
  }
  const c = BUDDIES[who];
  const [left, right] = ARMS[pose];
  const k = 'bd' + uid.replace(/[^a-zA-Z0-9]/g, '');
  const BODY = 'M100 40C148 40 170 82 170 130 170 178 142 204 100 204S30 178 30 130C30 82 52 40 100 40Z';
  return (
    <svg viewBox="0 0 200 224" width={size} style={style} className={`buddy ${className ?? ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <defs>
        {/* Soft, rounded light from the upper left, a darker core, and a faint bounce light along the lower right edge */}
        <radialGradient id={`${k}body`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor={tint(c.base, 0.32)} />
          <stop offset="0.5" stopColor={c.base} />
          <stop offset="0.88" stopColor={tint(c.shade, -0.05)} />
          <stop offset="1" stopColor={tint(c.shade, -0.12)} />
        </radialGradient>
        <radialGradient id={`${k}belly`} cx="0.5" cy="0.62" r="0.55">
          <stop offset="0" stopColor={c.belly} stopOpacity="0.95" />
          <stop offset="0.7" stopColor={c.belly} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.belly} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${k}spec`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${k}rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.45" />
        </linearGradient>
        <radialGradient id={`${k}eye`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#4A5470" />
          <stop offset="0.6" stopColor={INK} />
          <stop offset="1" stopColor="#12151F" />
        </radialGradient>
        <radialGradient id={`${k}blush`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF7A6E" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FF7A6E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${k}ground`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#1F2A55" stopOpacity="0.22" />
          <stop offset="1" stopColor="#1F2A55" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${k}limb`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.base} />
          <stop offset="1" stopColor={c.shade} />
        </linearGradient>
      </defs>
      <ellipse cx={100} cy={212} rx={70} ry={11} fill={`url(#${k}ground)`} />
      <g className="buddy-body">
        <ellipse cx={74} cy={204} rx={20} ry={11} fill={tint(c.shade, -0.08)} />
        <ellipse cx={126} cy={204} rx={20} ry={11} fill={tint(c.shade, -0.08)} />
        <ellipse cx={72} cy={201} rx={12} ry={4} fill={c.base} opacity={0.5} />
        <ellipse cx={124} cy={201} rx={12} ry={4} fill={c.base} opacity={0.5} />
        {EARS[c.ears]?.(`url(#${k}limb)`, tint(c.shade, -0.04))}
        <path className="buddy-arm" d={right} stroke={tint(c.shade, -0.04)} strokeWidth={15} strokeLinecap="round" fill="none" />
        <path d={BODY} fill={`url(#${k}body)`} />
        <ellipse cx={99} cy={170} rx={50} ry={40} fill={`url(#${k}belly)`} />
        <path d={BODY} fill="none" stroke={`url(#${k}rim)`} strokeWidth={5} />
        <ellipse cx={72} cy={72} rx={24} ry={15} fill={`url(#${k}spec)`} transform="rotate(-28 72 72)" />
        <path className="buddy-arm" d={left} stroke={`url(#${k}limb)`} strokeWidth={15} strokeLinecap="round" fill="none" />
        {scarf && (
          <g>
            <path d="M38 152C70 170 130 170 162 152 164 160 163 166 160 170 130 186 70 186 40 170 37 166 36 160 38 152Z" fill="#FF8066" />
            <path d="M136 172c10 8 14 20 14 32-8 2-14 0-18-4 2-10 0-18-8-24Z" fill="#E0614A" />
          </g>
        )}
        <Face mood={mood} k={k} />
      </g>
    </svg>
  );
}
