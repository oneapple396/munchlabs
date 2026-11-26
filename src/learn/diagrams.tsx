import { useEffect, useRef, useState, type ReactNode } from 'react';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { getFood, GROUP_INFO } from '../foods/foods';
import type { FoodGroup } from '../foods/types';
import { prefersReducedMotion } from '../ui/ui';
import type { Controller } from './screens';
import type { Screen } from './types';

/**
 * Interactive diagrams: the picture itself teaches. Each one is driven by lesson data and reports to the lesson
 * through the same Controller as every other screen.
 */
type Props<K extends Screen['kind']> = { screen: Extract<Screen, { kind: K }>; ctl: Controller };

const wait = (ms: number) => (prefersReducedMotion() ? Math.min(ms, 120) : ms);

function useTimeline() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (steps: [number, () => void][]) => {
    timers.current.forEach(clearTimeout);
    let t = 0;
    timers.current = steps.map(([ms, fn]) => {
      t += wait(ms);
      return window.setTimeout(fn, t);
    });
  };
}

const Head = ({ title, sub }: { title: string; sub?: string }) => (
  <header className="screen-head">
    <h1 tabIndex={-1} className="screen-title">
      {title}
    </h1>
    {sub && <p className="screen-sub">{sub}</p>}
  </header>
);

/** A callout that slides in when its content changes. */
function Callout({ id, children, tone }: { id: string | number; children: ReactNode; tone?: string }) {
  return (
    <div className="callout" key={id} style={tone ? { ['--tone' as string]: tone } : undefined} aria-live="polite">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ The food group plate */

const polar = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos(((deg - 90) * Math.PI) / 180), cy + r * Math.sin(((deg - 90) * Math.PI) / 180)] as const;
function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
}

const PLATE: { group: Exclude<FoodGroup, 'dairy'>; from: number; to: number }[] = [
  { group: 'grain', from: 0, to: 95 },
  { group: 'protein', from: 95, to: 180 },
  { group: 'vegetable', from: 180, to: 285 },
  { group: 'fruit', from: 285, to: 360 },
];

export function PlateGroups({ screen, ctl }: Props<'plate-groups'>) {
  const [on, setOn] = useState<FoodGroup | null>(null);
  const [seen, setSeen] = useState<FoodGroup[]>([]);
  const all = seen.length === 5;
  useEffect(() => {
    ctl.setAction({ label: all ? 'Continue' : `Tap ${5 - seen.length} more`, enabled: all, run: () => ctl.next() });
  }, [ctl, all, seen.length]);
  const pick = (g: FoodGroup) => {
    play('pop');
    setOn(g);
    setSeen((x) => (x.includes(g) ? x : [...x, g]));
    const info = screen.groups[g];
    ctl.say(`${GROUP_INFO[g].name}. ${info.text}`);
  };
  const cx = 160;
  const cy = 170;
  const info = on ? screen.groups[on] : null;
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="plate-diagram">
        <svg viewBox="0 0 400 340" className="plate-svg" role="group" aria-label="Food group plate">
          <ellipse cx={cx + 6} cy={cy + 10} rx={150} ry={146} fill="#1F2A55" opacity={0.1} />
          <circle cx={cx} cy={cy} r={150} fill="#fff" />
          <circle cx={cx} cy={cy} r={150} fill="none" stroke="#DCE6F5" strokeWidth={6} />
          <circle cx={cx} cy={cy} r={136} fill="#F4F8FF" />
          {PLATE.map((s) => {
            const mid = (s.from + s.to) / 2;
            const [dx, dy] = polar(0, 0, on === s.group ? 14 : 0, mid);
            const [lx, ly] = polar(cx, cy, on === s.group ? 48 : 74, mid);
            const active = on === s.group;
            const g = GROUP_INFO[s.group];
            return (
              <g
                key={s.group}
                className={`plate-part ${active ? 'is-on' : ''} ${on && !active ? 'is-dim' : ''} ${seen.includes(s.group) ? 'is-seen' : ''}`}
                style={{ transform: `translate(${dx}px, ${dy}px)`, transformOrigin: `${cx}px ${cy}px` }}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={g.name}
                onClick={() => pick(s.group)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(s.group))}
              >
                <path d={wedge(cx, cy, 128, s.from + 1.5, s.to - 1.5)} fill={g.color} />
                <path d={wedge(cx, cy, 128, s.from + 1.5, s.to - 1.5)} fill="#fff" opacity={active ? 0 : 0.18} />
                <text x={lx} y={ly + 5} textAnchor="middle" className="plate-label">
                  {g.name.replace(' foods', '')}
                </text>
                {active &&
                  screen.groups[s.group].foods.slice(0, 3).map((f, i) => {
                    const [fx, fy] = polar(cx, cy, 104, s.from + ((s.to - s.from) * (i + 1)) / 4);
                    return (
                      <g key={f} className="plate-food" style={{ animationDelay: `${i * 90}ms` }} transform={`translate(${fx - 20} ${fy - 20})`}>
                        <FoodArt id={f} size={40} shadow={false} />
                      </g>
                    );
                  })}
              </g>
            );
          })}
          {(() => {
            const active = on === 'dairy';
            const g = GROUP_INFO.dairy;
            return (
              <g
                className={`plate-part cup ${active ? 'is-on' : ''} ${on && !active ? 'is-dim' : ''}`}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={g.name}
                onClick={() => pick('dairy')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick('dairy'))}
                style={{ transform: active ? 'translateY(-8px)' : undefined }}
              >
                <ellipse cx={346} cy={112} rx={40} ry={10} fill="#1F2A55" opacity={0.1} />
                <path d="M312 30h68l-7 78a6 6 0 0 1-6 5h-42a6 6 0 0 1-6-5Z" fill="#fff" stroke="#DCE6F5" strokeWidth={4} />
                <path d="M315.500 50h61l-5.400 56a5 5 0 0 1-5 4H325.900a5 5 0 0 1-5-4Z" fill={g.color} />
                <text x={346} y={84} textAnchor="middle" className="plate-label small">
                  Dairy
                </text>
                <text x={346} y={98} textAnchor="middle" className="plate-label small">
                  and soy
                </text>
              </g>
            );
          })()}
        </svg>
        <div className="plate-side">
          {info && on ? (
            <Callout id={on} tone={GROUP_INFO[on].color}>
              <b className="callout-title">{GROUP_INFO[on].name}</b>
              <span className="callout-foods">
                {info.foods.map((f) => (
                  <span key={f} className="callout-food">
                    <FoodArt id={f} size={52} />
                    <small>{getFood(f).name}</small>
                  </span>
                ))}
              </span>
              <span>{info.text}</span>
            </Callout>
          ) : (
            <div className="callout is-empty">
              <Icon id="star" size={22} /> Tap a part of the plate, or the cup.
            </div>
          )}
          <p className="plate-note">
            <Icon id="info" size={18} /> {screen.note}
          </p>
          <span className="seen-dots" aria-label={`${seen.length} of 5 groups explored`}>
            {(['fruit', 'vegetable', 'grain', 'protein', 'dairy'] as FoodGroup[]).map((g) => (
              <i key={g} className={seen.includes(g) ? 'is-on' : ''} style={{ ['--c' as string]: GROUP_INFO[g].color }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ The body (shared figure) */

const BODY_FILL = '#DCE6FF';
const BODY_LINE = '#9FB2E6';

function Figure({ highlight, children }: { highlight: string | null; children?: ReactNode }) {
  const part = (id: string, base: string) => (highlight === id ? 'var(--hi)' : base);
  return (
    <g className="figure">
      {/* legs and shoes */}
      <rect x={74} y={190} width={23} height={88} rx={11} fill={BODY_FILL} stroke={BODY_LINE} strokeWidth={3} />
      <rect x={103} y={190} width={23} height={88} rx={11} fill={BODY_FILL} stroke={BODY_LINE} strokeWidth={3} />
      <path d="M70 280c0-8 8-10 16-10s14 4 14 10Z" fill="#5B6A9E" />
      <path d="M100 280c0-6 6-10 14-10s16 2 16 10Z" fill="#5B6A9E" />
      <path d="M86 206v58M114 206v58" stroke={part('bones', 'transparent')} strokeWidth={8} strokeLinecap="round" />
      {/* arms */}
      <path d="M58 104c-18 6-26 40-24 72a10 10 0 0 0 20 0c0-20 4-36 10-46" fill={part('muscles', BODY_FILL)} stroke={BODY_LINE} strokeWidth={3} />
      <path d="M142 104c18 6 26 40 24 72a10 10 0 0 1-20 0c0-20-4-36-10-46" fill={BODY_FILL} stroke={BODY_LINE} strokeWidth={3} />
      {/* body */}
      <path d="M62 100c0-10 10-16 38-16s38 6 38 16v94c0 12-12 18-38 18s-38-6-38-18Z" fill={BODY_FILL} stroke={BODY_LINE} strokeWidth={3} />
      {/* head */}
      <circle cx={100} cy={46} r={32} fill={BODY_FILL} stroke={BODY_LINE} strokeWidth={3} />
      <path d="M82 30c4-14 32-16 38-2" stroke={part('brain', 'transparent')} strokeWidth={0} fill="none" />
      {highlight === 'brain' && <ellipse cx={100} cy={36} rx={22} ry={15} fill="var(--hi)" opacity={0.85} />}
      <path d="M74 30c6-16 30-22 46-10 6 4 10 10 12 16-10-8-24-12-38-10-8 1-14 2-20 4Z" fill="#8C7BD9" />
      <ellipse cx={81} cy={58} rx={6} ry={4} fill="#FF8066" opacity={0.35} />
      <ellipse cx={119} cy={58} rx={6} ry={4} fill="#FF8066" opacity={0.35} />
      <circle cx={89} cy={48} r={4} fill="#1F2A55" />
      <circle cx={111} cy={48} r={4} fill="#1F2A55" />
      {highlight === 'eyes' && (
        <g fill="none" stroke="var(--hi)" strokeWidth={3}>
          <circle cx={89} cy={48} r={9} />
          <circle cx={111} cy={48} r={9} />
        </g>
      )}
      <path d="M92 62q8 6 16 0" stroke="#1F2A55" strokeWidth={3} strokeLinecap="round" fill="none" />
      {highlight === 'heart' && <path className="beat" d="M100 128c-12-8-16-14-14-20 2-6 10-7 14 0 4-7 12-6 14 0 2 6-2 12-14 20Z" fill="var(--hi)" />}
      {highlight === 'tummy' && <ellipse cx={100} cy={168} rx={22} ry={16} fill="var(--hi)" opacity={0.8} />}
      {highlight === 'knee' && <circle cx={118} cy={244} r={9} fill="var(--hi)" />}
      {highlight === 'blood' && <path d="M100 112v60M100 140c-20 0-34 10-44 22M100 140c20 0 34 10 44 22" stroke="var(--hi)" strokeWidth={4} fill="none" strokeLinecap="round" className="flow" />}
      {children}
    </g>
  );
}

export function BodyMap({ screen, ctl }: Props<'body'>) {
  const [on, setOn] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const enough = seen.length >= screen.need;
  useEffect(() => {
    ctl.setAction({ label: enough ? 'Continue' : `Explore ${screen.need - seen.length} more`, enabled: enough, run: () => ctl.next() });
  }, [ctl, enough, seen.length, screen.need]);
  const spot = on === null ? null : screen.spots[on]!;
  const pick = (i: number) => {
    play('pop');
    setOn(i);
    setSeen((x) => (x.includes(i) ? x : [...x, i]));
    ctl.say(`${screen.spots[i]!.label}. ${screen.spots[i]!.text}`);
  };
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="body-diagram" style={{ ['--hi' as string]: spot?.color ?? '#FFD166' }}>
        <svg viewBox="0 0 200 300" className={`body-svg ${spot ? 'is-zoomed' : ''}`} style={spot ? { transformOrigin: `${spot.x / 2}% ${spot.y / 3}%` } : undefined} role="group" aria-label="Body map">
          <Figure highlight={spot?.part ?? null} />
          {screen.spots.map((s, i) => (
            <g key={s.label} className={`body-spot ${on === i ? 'is-on' : ''} ${seen.includes(i) ? 'is-seen' : ''}`} role="button" tabIndex={0} aria-label={s.label} aria-pressed={on === i} onClick={() => pick(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i))}>
              <circle cx={s.x} cy={s.y} r={15} className="spot-hit" />
              <circle cx={s.x} cy={s.y} r={9} className="spot-ring" style={{ ['--c' as string]: s.color }} />
              <circle cx={s.x} cy={s.y} r={4.5} className="spot-dot" style={{ ['--c' as string]: s.color }} />
            </g>
          ))}
        </svg>
        <div className="body-side">
          {spot && on !== null ? (
            <Callout id={on} tone={spot.color}>
              <b className="callout-title">
                <Icon id={spot.icon} size={22} /> {spot.label}
              </b>
              <span>{spot.text}</span>
              {spot.foods && (
                <span className="callout-foods">
                  {spot.foods.map((f) => (
                    <span key={f} className="callout-food">
                      <FoodArt id={f} size={46} />
                      <small>{getFood(f).name}</small>
                    </span>
                  ))}
                </span>
              )}
            </Callout>
          ) : (
            <div className="callout is-empty">
              <Icon id="star" size={22} /> Tap a glowing spot.
            </div>
          )}
          <span className="seen-count">
            {seen.length} of {screen.spots.length} explored
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ The digestive system */

const GUT = {
  mouth: [100, 62],
  esophagus: [100, 100],
  stomach: [118, 134],
  intestine: [98, 172],
  blood: [70, 150],
} as const;

export function Digestion({ screen, ctl }: Props<'digestion'>) {
  const [at, setAt] = useState(-1);
  const done = at >= screen.stops.length - 1;
  const run = useTimeline();
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    ctl.setAction(done ? { label: 'Continue', enabled: true, run: () => ctl.next() } : { label: at < 0 ? 'Take a bite' : 'Next stop', enabled: !moving, run: () => advance() });
  });
  const advance = () => {
    const next = at + 1;
    const stop = screen.stops[next];
    if (!stop) return;
    play(next === 0 ? 'chop' : 'whoosh');
    setMoving(true);
    setAt(next);
    run([[650, () => (setMoving(false), ctl.say(`${stop.label}. ${stop.text}`))]]);
  };
  const stop = at >= 0 ? screen.stops[at]! : null;
  const pos = stop ? GUT[stop.place] : ([100, 18] as const);
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="gut-diagram">
        <svg viewBox="0 0 200 300" className="gut-svg" role="img" aria-label={stop ? `The bite is at the ${stop.label.toLowerCase()}` : 'A body, ready for a bite of food'}>
          <Figure highlight={null}>
            <g className="organs">
              <path d="M100 66V112" stroke="#F2A391" strokeWidth={8} strokeLinecap="round" className={stop?.place === 'esophagus' ? 'is-on' : ''} />
              <path d="M100 110c18-8 40 4 38 26-2 20-22 24-34 20-10-4-6-14-2-18" fill="#FF8C9B" className={`organ ${stop?.place === 'stomach' ? 'is-on' : ''}`} />
              <path d="M76 160c10-8 34-8 48 0 8 6 0 14-12 12-14-2-30-2-38 4-8 6 2 14 14 12 14-2 28-2 36 4" fill="none" stroke="#F2B0A0" strokeWidth={9} strokeLinecap="round" className={`organ ${stop?.place === 'intestine' ? 'is-on' : ''}`} />
              <path d="M64 120c-6 30-6 54 4 74M136 120c6 30 6 54-4 74" stroke="#E5484D" strokeWidth={3} fill="none" strokeDasharray="5 6" className={`vessel ${stop?.place === 'blood' ? 'is-on' : ''}`} />
              <path d="M92 62q8 6 16 0" stroke={stop?.place === 'mouth' ? '#E5484D' : 'transparent'} strokeWidth={5} strokeLinecap="round" fill="none" />
            </g>
          </Figure>
          {stop?.place === 'blood' ? (
            [0, 1, 2, 3, 4].map((i) => <circle key={i} className="nutrient-dot" r={3.5} cx={64 + (i % 2) * 72} cy={130 + i * 12} style={{ animationDelay: `${i * 120}ms` }} />)
          ) : (
            <g className={`bite ${at >= 2 ? 'is-small' : ''}`} style={{ transform: `translate(${pos[0]}px, ${pos[1]}px)` }}>
              <circle r={at >= 1 ? 7 : 10} fill="#D9A46A" stroke="#A9744A" strokeWidth={2} />
            </g>
          )}
        </svg>
        <div className="gut-side">
          <ol className="gut-steps">
            {screen.stops.map((s, i) => (
              <li key={s.label} className={i < at ? 'is-past' : i === at ? 'is-on' : ''}>
                <span className="gut-num">{i + 1}</span>
                <span>
                  <b>{s.label}</b>
                  {i <= at && <span className="gut-text"> {s.text}</span>}
                </span>
              </li>
            ))}
          </ol>
          {done && (
            <p className="gut-time">
              <Picture id="clock" size={34} /> {screen.time}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Carbs to glucose to energy */

export function GlucoseFlow({ screen, ctl }: Props<'glucose'>) {
  const [food, setFood] = useState<string | null>(null);
  const [stage, setStage] = useState(0);
  const [runs, setRuns] = useState(0);
  const run = useTimeline();
  useEffect(() => {
    ctl.setAction({ label: 'Continue', enabled: runs > 0 && stage === 4, run: () => ctl.next() });
  }, [ctl, runs, stage]);
  const go = (f: string) => {
    if (food && stage > 0 && stage < 4) return;
    setFood(f);
    setStage(1);
    play('chop');
    run([
      [900, () => (setStage(2), play('pop'), ctl.say(screen.steps[0]!))],
      [1500, () => (setStage(3), play('whoosh'), ctl.say(screen.steps[1]!))],
      [1600, () => (setStage(4), play('right'), setRuns((r) => r + 1), ctl.say(screen.steps[2]!))],
    ]);
  };
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className={`glucose stage-${stage}`}>
        <svg viewBox="0 0 420 180" className="glucose-svg" role="img" aria-label={stage === 4 ? 'Glucose reached the cells, which glow with energy' : 'Food, then glucose, then blood, then cells'}>
          <rect x={150} y={70} width={170} height={40} rx={20} fill="#FFE1E2" stroke="#E5484D" strokeWidth={3} />
          <text x={235} y={130} textAnchor="middle" className="diagram-label">
            blood
          </text>
          {[0, 1, 2].map((i) => (
            <g key={i} className={`cell ${stage === 4 ? 'is-lit' : ''}`} style={{ transitionDelay: `${i * 150}ms` }}>
              <circle cx={362 + (i % 2) * 30} cy={50 + i * 40} r={18} />
              <circle cx={362 + (i % 2) * 30} cy={50 + i * 40} r={6} className="cell-core" />
            </g>
          ))}
          <text x={376} y={176} textAnchor="middle" className="diagram-label">
            cells
          </text>
          {food && (
            <g className="glucose-food" transform="translate(18 55)">
              <FoodArt id={food} size={70} />
            </g>
          )}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} className="hex" style={{ ['--i' as string]: i }} d="M0-8L7-4V4L0 8-7 4V-4Z" />
          ))}
          <text x={60} y={150} textAnchor="middle" className="diagram-label">
            {food ? getFood(food).name.toLowerCase() : 'food'}
          </text>
        </svg>
        <ol className="glucose-steps" aria-live="polite">
          {screen.steps.map((s, i) => (
            <li key={s} className={stage >= i + 2 ? 'is-on' : ''}>
              <span className="gut-num">{i + 1}</span> {s}
            </li>
          ))}
        </ol>
      </div>
      <div className="food-pick" role="group" aria-label="Pick a food">
        {screen.foods.map((f) => (
          <button key={f} type="button" className={`food-pick-btn ${food === f ? 'is-on' : ''}`} disabled={stage > 0 && stage < 4} onClick={() => go(f)}>
            <FoodArt id={f} size={56} />
            <span>{getFood(f).name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Amino acids to protein to body parts */

const BEADS = ['#FF8066', '#FFD166', '#48C78E', '#5B9BF8', '#9B7BF5', '#FF8066', '#48C78E'];
const LINE = BEADS.map((_, i) => [40 + i * 46, 60] as const);
const FOLD = [
  [150, 40],
  [186, 50],
  [196, 84],
  [168, 104],
  [134, 94],
  [128, 62],
  [162, 72],
] as const;

export function ProteinBuild({ screen, ctl }: Props<'protein'>) {
  const [linked, setLinked] = useState(0);
  const [folded, setFolded] = useState(false);
  const [used, setUsed] = useState<number[]>([]);
  const run = useTimeline();
  const ready = folded && used.length > 0;
  useEffect(() => {
    ctl.setAction({ label: 'Continue', enabled: ready, run: () => ctl.next() });
  }, [ctl, ready]);
  const add = () => {
    if (linked >= BEADS.length) return;
    play('pop');
    const n = linked + 1;
    setLinked(n);
    if (n === BEADS.length) {
      ctl.say(screen.chain);
      run([[700, () => (setFolded(true), play('complete'), ctl.say(screen.folded))]]);
    }
  };
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={folded ? screen.folded : screen.prompt} />
      <div className="protein">
        <svg viewBox="0 0 360 130" className="protein-svg" role="img" aria-label={folded ? 'The chain has folded into a protein' : `${linked} of ${BEADS.length} amino acids linked`}>
          {BEADS.map((c, i) => {
            const [x, y] = folded ? FOLD[i]! : LINE[i]!;
            const next = folded ? FOLD[i + 1] : LINE[i + 1];
            return (
              <g key={i}>
                {next && i + 1 < linked && <line className="link" x1={x} y1={y} x2={next[0]} y2={next[1]} />}
                {i < linked ? <circle className="bead" cx={x} cy={y} r={15} fill={c} /> : <circle cx={LINE[i]![0]} cy={LINE[i]![1]} r={15} className="bead-slot" />}
              </g>
            );
          })}
          {folded && (
            <text x={162} y={126} textAnchor="middle" className="diagram-label">
              a protein
            </text>
          )}
        </svg>
        {!folded ? (
          <button type="button" className="bead-add" disabled={linked >= BEADS.length} onClick={add}>
            <span className="bead-add-dot" style={{ background: BEADS[linked] ?? BEADS[0] }} />
            Add an amino acid ({linked} of {BEADS.length})
          </button>
        ) : (
          <div className="protein-uses" role="group" aria-label="Where proteins go">
            {screen.uses.map((u, i) => (
              <button
                key={u.label}
                type="button"
                className={`use-card ${used.includes(i) ? 'is-on' : ''}`}
                onClick={() => {
                  play('right');
                  setUsed((x) => (x.includes(i) ? x : [...x, i]));
                  ctl.say(u.text);
                }}
              >
                <Picture id={u.art} size={56} />
                <b>{u.label}</b>
                {used.includes(i) && <span>{u.text}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="metaphor">
        <Icon id="info" size={18} /> {screen.note}
      </p>
    </div>
  );
}
