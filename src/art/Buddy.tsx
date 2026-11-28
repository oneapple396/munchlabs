import type { CSSProperties } from 'react';
import { Lit } from './Lit';
import { Pip, type PipExpression } from './Pip';

/**
 * Pip and friends: one character rig with different colours, ears and faces.
 * They are all the same shape on purpose, so no character's body is compared with another's.
 */
export const BUDDIES = {
  pip: { name: 'Pip', base: '#9B7BF5', shade: '#7352D6', belly: '#D9CBFF', ears: 'antenna' },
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

function Face({ mood }: { mood: Mood }) {
  const eye = (x: number) =>
    mood === 'sleep' || mood === 'cheer' ? (
      <path key={x} d={mood === 'sleep' ? `M${x - 13} 106q13 11 26 0` : `M${x - 13} 110q13-16 26 0`} stroke="#1F2A55" strokeWidth={6} strokeLinecap="round" fill="none" />
    ) : (
      <g key={x} className="buddy-eye">
        <ellipse cx={x} cy={106} rx={16} ry={18} fill="#fff" />
        <circle cx={x + (mood === 'think' ? 4 : 2)} cy={mood === 'think' ? 100 : 108} r={mood === 'wow' ? 10.500 : 9} fill="#1F2A55" />
        <circle cx={x + 5} cy={mood === 'think' ? 96 : 104} r={3.500} fill="#fff" />
      </g>
    );
  return (
    <g>
      {[74, 126].map(eye)}
      <ellipse cx={50} cy={130} rx={9} ry={6} fill="#FF8066" opacity={0.4} />
      <ellipse cx={150} cy={130} rx={9} ry={6} fill="#FF8066" opacity={0.4} />
      {(mood === 'happy' || mood === 'think') && <path d={mood === 'happy' ? 'M84 132q16 16 32 0' : 'M88 136q10 4 22-2'} stroke="#1F2A55" strokeWidth={6} strokeLinecap="round" fill="none" />}
      {mood === 'wow' && <ellipse cx={100} cy={139} rx={9} ry={11} fill="#1F2A55" />}
      {mood === 'cheer' && (
        <g>
          <path d="M78 128h44c0 18-10 27-22 27s-22-9-22-27Z" fill="#1F2A55" />
          <path d="M86 147c8-7 20-7 28 0-4 5-9 8-14 8s-10-3-14-8Z" fill="#FF8066" />
        </g>
      )}
      {mood === 'chew' && <ellipse className="buddy-chew" cx={100} cy={137} rx={14} ry={7} fill="#1F2A55" />}
      {mood === 'sleep' && <ellipse cx={100} cy={136} rx={6} ry={5} fill="#1F2A55" />}
    </g>
  );
}

const ARMS: Record<Pose, [string, string]> = {
  rest: ['M36 138C26 150 24 162 30 172', 'M164 138C174 150 176 162 170 172'],
  wave: ['M36 138C26 150 24 162 30 172', 'M164 132C182 124 190 108 186 92'],
  up: ['M36 132C18 124 10 108 14 92', 'M164 132C182 124 190 108 186 92'],
  hold: ['M36 138C34 158 50 168 70 168', 'M164 138C166 158 150 168 130 168'],
};

export function Buddy({ who = 'pip', mood = 'happy', pose = 'rest', size = 120, scarf = false, label, className, style }: { who?: BuddyId; mood?: Mood; pose?: Pose; size?: number | string; scarf?: boolean; label?: string; className?: string; style?: CSSProperties }) {
  // Pip is the Flask (Milestone 2D); the other friends keep the shared rig.
  if (who === 'pip') {
    const map: Record<Mood, PipExpression> = { happy: 'calm', wow: 'wow', chew: 'encourage', sleep: 'think', think: 'think', cheer: 'celebrate' };
    return <Pip expression={map[mood]} motion={mood === 'cheer' ? 'cheer' : 'idle'} size={size} label={label} className={className} style={style} />;
  }
  const c = BUDDIES[who];
  const [left, right] = ARMS[pose];
  return (
    <svg viewBox="0 0 200 224" width={size} style={style} className={`buddy ${className ?? ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <ellipse cx={100} cy={212} rx={62} ry={9} fill="#1F2A55" opacity={0.14} />
      <g className="buddy-body">
        <ellipse cx={72} cy={204} rx={22} ry={12} fill={c.shade} />
        <ellipse cx={128} cy={204} rx={22} ry={12} fill={c.shade} />
        {EARS[c.ears]?.(c.base, c.shade)}
        <path className="buddy-arm" d={right} stroke={c.shade} strokeWidth={17} strokeLinecap="round" fill="none" />
        <Lit d="M100 40C148 40 170 82 170 130 170 178 142 204 100 204S30 178 30 130C30 82 52 40 100 40Z" fill={c.base} shade={c.shade} shift={9}>
          <ellipse cx={98} cy={176} rx={44} ry={36} fill={c.belly} />
        </Lit>
        <path d="M54 76C60 62 70 54 82 50" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.4} />
        <path className="buddy-arm" d={left} stroke={c.base} strokeWidth={17} strokeLinecap="round" fill="none" />
        {scarf && (
          <g>
            <path d="M38 152C70 170 130 170 162 152 164 160 163 166 160 170 130 186 70 186 40 170 37 166 36 160 38 152Z" fill="#FF8066" />
            <path d="M136 172c10 8 14 20 14 32-8 2-14 0-18-4 2-10 0-18-8-24Z" fill="#E0614A" />
          </g>
        )}
        <Face mood={mood} />
      </g>
    </svg>
  );
}
