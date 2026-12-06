import type { CSSProperties, ReactNode } from 'react';
import { Buddy, type BuddyId, type Mood, type Pose } from '../../art/Buddy';
import { Pip, type PipExpression } from '../../art/Pip';
import { Picture } from '../../art/propArt';
import { Person } from './Person';
import type { Actor, Beat, Fx, Setting } from './types';

/**
 * The story stage: a backdrop for the place, the people and things in this part of the story, and simple animated
 * effects (arrows, bubbles, sparkles, a bar chart). Each part remounts, so its animations play again from the start.
 */
export function StoryStage({ beat, n, label }: { beat: Beat; n: number; label: string }) {
  return (
    <div className={`story-stage set-${beat.setting}`} role="img" aria-label={label}>
      <Backdrop setting={beat.setting} />
      <div className="story-layer" key={n}>
        {beat.fx?.filter((f) => f.kind === 'arrow' || f.kind === 'flow').map((f, i) => <Line key={`l${i}`} fx={f as Extract<Fx, { kind: 'arrow' | 'flow' }>} />)}
        {beat.actors.map((a, i) => (
          <ActorView key={i} a={a} i={i} />
        ))}
        {beat.fx?.filter((f) => f.kind !== 'arrow' && f.kind !== 'flow').map((f, i) => <Effect key={`f${i}`} fx={f} />)}
      </div>
    </div>
  );
}

function ActorView({ a, i }: { a: Actor; i: number }) {
  const size = a.size ?? 18;
  const tall = a.art.startsWith('person:');
  const name = actorName(a);
  const style = {
    left: `${a.x}%`,
    top: `${a.y}%`,
    width: `${size}%`,
    aspectRatio: tall ? '100 / 130' : '1',
    animationDelay: `${(a.delay ?? i * 0.12).toFixed(2)}s`,
  } as CSSProperties;
  return (
    <div className={`story-actor mv-${a.move ?? 'pop'}`} style={style}>
      <div className="story-actor-in" style={a.flip ? { transform: 'scaleX(-1)' } : undefined}>
        {art(a.art)}
      </div>
      {name && <span className="story-name">{name}</span>}
    </div>
  );
}

/** Body parts children may not know by sight: a story always writes their name under them. */
export const BODY_PART_NAMES: Record<string, string> = {
  lungs: 'Lungs',
  heart: 'Heart',
  brain: 'Brain',
  stomach: 'Stomach',
  intestine: 'Intestines',
  blood: 'Blood',
  muscle: 'Muscle',
  bone: 'Bone',
  cell: 'Cell',
  eye: 'Eye',
  mouth: 'Mouth',
  nose: 'Nose',
  tongue: 'Tongue',
  skin: 'Skin',
  liver: 'Liver',
  teeth: 'Teeth',
};
/** The name written under an actor: its own label, or the body part's name. */
export const actorName = (a: Actor) => a.label ?? BODY_PART_NAMES[a.art];

function art(id: string): ReactNode {
  if (id.startsWith('person:')) return <Person look={id.slice(7)} />;
  if (id.startsWith('pip:')) return <Pip expression={id.slice(4) as PipExpression} motion="idle" size="100%" />;
  if (id.startsWith('buddy:')) {
    const [, who, mood, pose] = id.split(':');
    return <Buddy who={who as BuddyId} mood={(mood as Mood) || 'happy'} pose={(pose as Pose) || 'rest'} size="100%" />;
  }
  return <Picture id={id} size="100%" />;
}

function Line({ fx }: { fx: Extract<Fx, { kind: 'arrow' | 'flow' }> }) {
  const [x1, y1] = fx.from;
  const [x2, y2] = fx.to;
  const color = fx.color ?? '#23204a';
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.12;
  const d = `M${x1} ${y1 * 0.625} Q${mx} ${my * 0.625} ${x2} ${y2 * 0.625}`;
  return (
    <svg className={`story-line is-${fx.kind}`} viewBox="0 0 100 62.5" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth={0.9} strokeLinecap="round" strokeDasharray={fx.kind === 'flow' ? '0.1 3' : '2.4 1.6'} vectorEffect="non-scaling-stroke" className="story-dash" />
      {fx.kind === 'arrow' && <circle cx={x2} cy={y2 * 0.625} r={1.4} fill={color} />}
      {fx.kind === 'flow' &&
        [0, 1, 2].map((k) => (
          <circle key={k} r={1.3} fill={color} className="story-dot">
            <animateMotion dur="2.4s" begin={`${k * 0.8}s`} repeatCount="indefinite" path={d} />
          </circle>
        ))}
      {fx.kind === 'arrow' && fx.label && (
        <text x={mx} y={my * 0.625 - 1.5} textAnchor="middle" className="story-line-label">
          {fx.label}
        </text>
      )}
    </svg>
  );
}

function Effect({ fx }: { fx: Fx }) {
  if (fx.kind === 'bars') {
    const max = Math.max(...fx.bars.map((b) => b.value)) || 1;
    return (
      <div className="story-bars" style={{ left: `${fx.x}%`, top: `${fx.y}%`, width: `${fx.w ?? 40}%`, height: `${fx.h ?? 50}%` }}>
        {fx.bars.map((b, i) => (
          <div key={i} className="story-bar">
            <i style={{ height: `${(b.value / max) * 100}%`, background: b.color, animationDelay: `${0.3 + i * 0.25}s` }} />
            <span>{b.label}</span>
          </div>
        ))}
      </div>
    );
  }
  if (fx.kind === 'say')
    return (
      <span className="story-say" style={{ left: `${fx.x}%`, top: `${fx.y}%` }}>
        {fx.text}
      </span>
    );
  if (fx.kind === 'tag')
    return (
      <span className="story-tag-label" style={{ left: `${fx.x}%`, top: `${fx.y}%`, background: fx.color }}>
        {fx.text}
      </span>
    );
  if (fx.kind === 'arrow' || fx.kind === 'flow') return null;
  const n = fx.kind === 'ring' ? 1 : fx.kind === 'heat' ? 3 : 5;
  return (
    <span className={`story-fx fx-${fx.kind}`} style={{ left: `${fx.x}%`, top: `${fx.y}%`, ['--c' as string]: fx.color }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ animationDelay: `${i * 0.35}s`, left: `${(i - (n - 1) / 2) * 14}px` }}>
          {fx.kind === 'zzz' ? 'z' : fx.kind === 'hearts' ? '♥' : null}
        </i>
      ))}
    </span>
  );
}

/** A simple drawn place for each setting, behind everything else. */
function Backdrop({ setting }: { setting: Setting }) {
  const shapes: Record<Setting, ReactNode> = {
    lab: (
      <>
        <rect x="0" y="0" width="160" height="70" fill="#EAF2FF" />
        <rect x="0" y="70" width="160" height="30" fill="#C9D9F2" />
        <rect x="8" y="20" width="44" height="4" rx="2" fill="#9DB4DA" />
        <path d="M14 20 v-8 h6 v8 M28 20 l-3 -10 h8 l-3 10 M40 20 v-10 a3 3 0 0 1 6 0 v10" fill="#BFE6FF" stroke="#7A93C4" strokeWidth="1" />
        <rect x="112" y="10" width="36" height="26" rx="3" fill="#FFFFFF" stroke="#9DB4DA" strokeWidth="1.5" />
        <path d="M118 30 l6 -8 5 4 7 -10 6 6" fill="none" stroke="#58CC02" strokeWidth="1.5" />
      </>
    ),
    ship: (
      <>
        <rect x="0" y="0" width="160" height="60" fill="#CFEFFF" />
        <circle cx="134" cy="16" r="9" fill="#FFE27A" />
        <path d="M0 60 Q20 54 40 60 T80 60 T120 60 T160 60 V100 H0Z" fill="#4FA3D8" />
        <path d="M0 74 Q20 68 40 74 T80 74 T120 74 T160 74 V100 H0Z" fill="#2F7FBF" />
        <path d="M10 84 H150 L140 98 H20Z" fill="#B7834C" stroke="#7A5530" strokeWidth="1.5" />
      </>
    ),
    kitchen: (
      <>
        <rect x="0" y="0" width="160" height="66" fill="#FFF4DA" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={i * 20 + 1} y="40" width="18" height="12" fill="#FFFFFF" stroke="#F2D9A6" strokeWidth="1" />
        ))}
        <rect x="0" y="66" width="160" height="34" fill="#E9B97A" />
        <rect x="0" y="64" width="160" height="5" fill="#C98E4A" />
        <rect x="112" y="8" width="34" height="24" rx="3" fill="#BFE6FF" stroke="#C98E4A" strokeWidth="2" />
      </>
    ),
    farm: (
      <>
        <rect x="0" y="0" width="160" height="60" fill="#D6F0FF" />
        <circle cx="26" cy="16" r="9" fill="#FFE27A" />
        <path d="M0 58 Q40 40 80 56 T160 50 V100 H0Z" fill="#8FD46A" />
        <path d="M0 72 Q50 62 100 72 T160 70 V100 H0Z" fill="#6BBF4A" />
        <path d="M120 52 v-14 l10 -8 10 8 v14Z" fill="#E0614A" stroke="#9A3A2A" strokeWidth="1.5" />
      </>
    ),
    field: (
      <>
        <rect x="0" y="0" width="160" height="62" fill="#D6F0FF" />
        <path d="M0 62 H160 V100 H0Z" fill="#7BC95A" />
        <ellipse cx="80" cy="80" rx="60" ry="10" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="138" cy="14" r="8" fill="#FFE27A" />
      </>
    ),
    school: (
      <>
        <rect x="0" y="0" width="160" height="70" fill="#FFF7E8" />
        <rect x="40" y="8" width="80" height="34" rx="3" fill="#2F6B4A" stroke="#8A6A3A" strokeWidth="2.5" />
        <rect x="0" y="70" width="160" height="30" fill="#DDBB8E" />
      </>
    ),
    body: (
      <>
        <rect x="0" y="0" width="160" height="100" fill="#FFE3E3" />
        {[
          [20, 20, 8],
          [140, 26, 10],
          [30, 80, 9],
          [128, 82, 7],
          [80, 12, 5],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#FFC9C9" stroke="#F59A9A" strokeWidth="1" />
        ))}
      </>
    ),
    world: (
      <>
        <rect x="0" y="0" width="160" height="100" fill="#BFE6FF" />
        <path d="M14 30 q14 -14 30 -4 t18 16 q-6 14 -22 10 t-26 -22Z M70 22 q16 -8 28 2 q10 10 2 22 q-16 6 -26 -6Z M100 54 q18 -6 34 4 q8 16 -10 22 q-20 2 -24 -26Z M30 64 q10 -4 16 6 q2 14 -10 18 q-10 -10 -6 -24Z" fill="#8FD46A" stroke="#5A9A3A" strokeWidth="1" />
      </>
    ),
    night: (
      <>
        <rect x="0" y="0" width="160" height="100" fill="#2B2F6A" />
        <circle cx="128" cy="20" r="10" fill="#FFF0B3" />
        <circle cx="132" cy="17" r="10" fill="#2B2F6A" />
        {[
          [20, 14],
          [44, 30],
          [80, 10],
          [100, 34],
          [60, 50],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.3" fill="#FFF0B3" />
        ))}
        <rect x="0" y="78" width="160" height="22" fill="#3B3F7E" />
      </>
    ),
    party: (
      <>
        <rect x="0" y="0" width="160" height="70" fill="#FFF0F6" />
        <path d="M0 10 Q40 24 80 10 T160 10" fill="none" stroke="#A560F2" strokeWidth="1" />
        {[10, 30, 50, 70, 90, 110, 130, 150].map((x, i) => (
          <path key={x} d={`M${x - 4} ${12 + (i % 2) * 3} l4 8 l4 -8Z`} fill={['#FF9600', '#58CC02', '#4B6BFB', '#FF5A5F'][i % 4]} />
        ))}
        <rect x="0" y="70" width="160" height="30" fill="#FFD6E6" />
      </>
    ),
    store: (
      <>
        <rect x="0" y="0" width="160" height="100" fill="#FFF7E8" />
        {[14, 38, 62].map((y) => (
          <rect key={y} x="6" y={y} width="148" height="4" fill="#C98E4A" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={10 + (i % 6) * 24} y={i < 6 ? 4 : 28} width="14" height="10" rx="2" fill={['#FFB4B4', '#B4E2FF', '#C9F2B4', '#FFE08A'][i % 4]} />
        ))}
        <rect x="0" y="74" width="160" height="26" fill="#E7DEFA" />
      </>
    ),
    hospital: (
      <>
        <rect x="0" y="0" width="160" height="72" fill="#EEF8F6" />
        <rect x="0" y="72" width="160" height="28" fill="#CFE8E2" />
        <rect x="120" y="10" width="26" height="26" rx="4" fill="#FFFFFF" stroke="#9AC8BE" strokeWidth="1.5" />
        <path d="M133 15 v16 M125 23 h16" stroke="#FF5A5F" strokeWidth="4" />
      </>
    ),
  };
  return (
    <svg className="story-back" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {shapes[setting]}
    </svg>
  );
}
