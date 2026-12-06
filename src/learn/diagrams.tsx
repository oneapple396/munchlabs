import { useEffect, useState, type ReactNode } from 'react';
import { foodsRichIn } from './richIn';
import { labelled } from './speech';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { getFood } from '../foods/foods';
import { AnatomyFigure } from './anatomy';
import type { Controller } from './screens';
import { useTimeline } from './timeline';
import type { Screen } from './types';

/**
 * Interactive diagrams: the picture itself teaches. Each one is driven by lesson data and reports to the lesson
 * through the same Controller as every other screen.
 */
type Props<K extends Screen['kind']> = { screen: Extract<Screen, { kind: K }>; ctl: Controller };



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

/**
 * Where the body map's view sits: it eases in toward the picked spot (up to 1.6×), but never so far that any other
 * marker leaves the frame, so every marker can always be tapped.
 */
export function bodyView(spots: { x: number; y: number }[], spot: { x: number; y: number } | null) {
  const M = 24; // keep each marker, and its whole tap area, this far inside the frame
  const clamp = (v: number, lo: number) => Math.min(0, Math.max(lo, v));
  if (!spot) return { zoom: 1, tx: 0, ty: 0 };
  for (let zoom = 1.6; zoom > 1; zoom -= 0.05) {
    const tx = clamp(100 - zoom * spot.x, 200 - 200 * zoom);
    const ty = clamp(150 - zoom * spot.y, 300 - 300 * zoom);
    if (spots.every((s) => tx + zoom * s.x >= M && tx + zoom * s.x <= 200 - M && ty + zoom * s.y >= M && ty + zoom * s.y <= 300 - M)) return { zoom, tx, ty };
  }
  return { zoom: 1, tx: 0, ty: 0 };
}

/** Each marker's tap area: large, but never overlapping a neighbour's. */
function hitRadius(spots: { x: number; y: number }[], i: number) {
  const me = spots[i]!;
  const near = Math.min(...spots.filter((_, j) => j !== i).map((s) => Math.hypot(s.x - me.x, s.y - me.y)));
  return Math.max(10, Math.min(22, near / 2 - 1));
}

export function BodyMap({ screen, ctl }: Props<'body'>) {
  const [on, setOn] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const enough = seen.length >= screen.need;
  useEffect(() => {
    ctl.setAction({ label: enough ? 'Continue' : `Explore ${screen.need - seen.length} more`, enabled: enough, run: () => ctl.next() });
  }, [ctl, enough, seen.length, screen.need]);
  const spot = on === null ? null : screen.spots[on]!;
  const { zoom, tx, ty } = bodyView(screen.spots, spot);
  const pick = (i: number) => {
    play('pop');
    setOn(i);
    setSeen((x) => (x.includes(i) ? x : [...x, i]));
    ctl.say(labelled(screen.spots[i]!.label, screen.spots[i]!.text));
  };
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="body-diagram" style={{ ['--hi' as string]: spot?.color ?? '#FFD166' }}>
        <div className="body-stage">
          <svg viewBox="0 0 200 300" className="body-svg" role="group" aria-label="Body map">
            <g className="body-view" style={{ transform: `translate(${tx}px, ${ty}px) scale(${zoom})`, ['--z' as string]: 1 / zoom }}>
            <AnatomyFigure active={spot?.part ?? null} />
            {screen.spots.map((s, i) => (
              <g key={s.label} className={`body-spot ${on === i ? 'is-on' : ''} ${seen.includes(i) ? 'is-seen' : ''}`} style={{ ['--c' as string]: s.color }} role="button" tabIndex={0} aria-label={s.label} aria-pressed={on === i} onClick={() => pick(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i))}>
                <circle cx={s.x} cy={s.y} r={hitRadius(screen.spots, i)} className="spot-hit" />
                <circle cx={s.x} cy={s.y} r={6.5} className="spot-halo" />
                <circle cx={s.x} cy={s.y} r={6} className="spot-pin" />
                <circle cx={s.x} cy={s.y} r={2.6} className="spot-dot" />
              </g>
            ))}
            {/* Every marker's name is written on the map, so children know each part before tapping it. */}
            {screen.spots.map((s, i) => (
              <g key={`name-${s.label}`} className={`body-spot-name ${on === i ? 'is-on' : ''}`} aria-hidden="true" style={{ ['--c' as string]: s.color }}>
                {/* A marker in the head gets its name above it, off the face. */}
                <text x={s.x} y={s.y < 45 ? s.y - 10 : s.y + 16} textAnchor="middle">
                  {s.label}
                </text>
              </g>
            ))}
            </g>
          </svg>
        </div>
        <div className="body-side">
          {spot && on !== null ? (
            <Callout id={on} tone={spot.color}>
              <b className="callout-title">
                <Icon id={spot.icon} size={22} /> {spot.label}
              </b>
              <span>{spot.text}</span>
              {(spot.nutrient || spot.foods) && (
                <span className="callout-foods" aria-label="Foods with lots of it">
                  {(spot.nutrient ? foodsRichIn(spot.nutrient) : spot.foods!).map((f) => (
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
              <Icon id="star" size={22} /> Tap a marker to look inside.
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
    run([[650, () => (setMoving(false), ctl.say(labelled(stop.label, stop.text)))]]);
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
              <g className="organ-labels" aria-hidden="true">
                <path d="M112 64H150M104 96H150M140 134H158M126 174H158M138 190H158" stroke="#9FB2D3" strokeWidth={1.5} />
                <text x={152} y={67}>mouth</text>
                <text x={152} y={99}>food tube</text>
                <text x={160} y={137}>stomach</text>
                <text x={160} y={177}>small intestine</text>
                <text x={160} y={193}>blood vessel</text>
              </g>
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
