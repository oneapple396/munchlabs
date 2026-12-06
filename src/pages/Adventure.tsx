import { LESSON_PROPS, PathProp } from '../adventure/PathProps';
import { unitVars } from '../brand/unitThemes';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { href } from '../app/router';
import { play } from '../audio/sound';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { Picture } from '../art/propArt';
import { takeJustFinished } from '../learn/pathState';
import type { Lesson, RewardStop, Unit } from '../learn/types';
import { lessonStates, rewardReady, unitOpen, UNITS, type StopState } from '../learn/units';
import { useProgress } from '../progress/store';
import { levelOf } from '../progress/xp';
import { misconceptionById, type MisconceptionId } from '../learn/concepts';
import { suspected, toCheck } from '../learn/learner';
import { practiceLesson } from '../learn/practice';
import { Burst, Button, Dialog } from '../ui/ui';
import { ChestOpening } from './ChestOpening';
import { Sticker } from '../ui/Sticker';
import { PipNudge } from '../ui/PipCard';
import { useFirstName } from '../profile/name';

const LAST_UNIT = UNITS[UNITS.length - 1]!;
const LAST_REWARD = LAST_UNIT.rewards[LAST_UNIT.rewards.length - 1]!.id;

export function StickerBook({ onClose }: { onClose: () => void }) {
  const { stickers } = useProgress();
  return (
    <Dialog title="Sticker book" onClose={onClose} className="sticker-book">
      <h2>Sticker book</h2>
      {UNITS.map((u) => {
        const all = [...u.lessons.map((l) => ({ id: `sticker-${l.id}`, art: l.icon, label: l.title })), ...u.rewards.map((r) => r.sticker)];
        return (
          <section key={u.id}>
            <h3>
              Unit {u.number}: {u.title} <span>{all.filter((s) => stickers.includes(s.id)).length} of {all.length}</span>
            </h3>
            <div className="sticker-grid">
              {all.map((s) => (
                <figure key={s.id}>
                  <Sticker id={s.id} art={s.art} label={s.label} empty={!stickers.includes(s.id)} size={84} />
                  <figcaption>{stickers.includes(s.id) ? s.label : '?'}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        );
      })}
    </Dialog>
  );
}

type Stop = { type: 'lesson'; lesson: Lesson; number: number } | { type: 'reward'; reward: RewardStop } | { type: 'practice'; id: MisconceptionId; check?: boolean };

/** Lessons and reward stops in order; optional practice stops join right after the last lesson finished in this unit. */
const stopsOf = (unit: Unit, done: ReadonlySet<string>, practice: { id: MisconceptionId; check?: boolean }[]): Stop[] => {
  const lastDone = [...unit.lessons].reverse().find((l) => done.has(l.id))?.id;
  return unit.lessons.flatMap((lesson, i) => [
    { type: 'lesson' as const, lesson, number: i + 1 },
    ...unit.rewards.filter((r) => r.after === lesson.id).map((reward) => ({ type: 'reward' as const, reward })),
    ...(lesson.id === lastDone ? practice.map((p) => ({ type: 'practice' as const, ...p })) : []),
  ]);
};

const minutes = (lesson: Lesson) => Math.max(2, Math.round(lesson.screens.length * 0.5));
const unitStyle = (u: Unit) => unitVars(u.id);

/* ------------------------------------------------------------------ the winding path */

const ROW = 168;

/**
 * Where stop i sits across the path, from −1 (left) to 1 (right). Two waves with different lengths, shifted per
 * unit, give long organic bends instead of a repeating left-right zigzag.
 */
export const swing = (i: number, unitNumber: number) => {
  const ph = unitNumber * 1.9;
  return Math.max(-1, Math.min(1, 0.72 * Math.sin(i * 0.78 + ph) + 0.28 * Math.sin(i * 1.93 + ph * 1.6)));
};

/** Decorations for each unit's world, placed in the open space beside the path. */
/** The panel's inner width, kept up to date, so the path always fits the space it has. */
function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [w, setW] = useState(640);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setW(Math.max(260, Math.round(el.clientWidth)));
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [ref]);
  return w;
}

function LessonCard({ lesson, number, total, state, onClose }: { lesson: Lesson; number: number; total: number; state: StopState; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('a, button:not(.pop-close)')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="pop" ref={ref} role="dialog" aria-label={lesson.title}>
      <button type="button" className="pop-close" aria-label="Close" onClick={onClose}>
        <Icon id="close" size={20} />
      </button>
      <span className="pop-count">
        Lesson {number} of {total}
      </span>
      <b className="pop-title">{lesson.title}</b>
      {state === 'locked' ? (
        <p className="pop-text">
          <Icon id="lock" size={16} /> Finish the lessons before this one to open it.
        </p>
      ) : (
        <>
          <p className="pop-text">{lesson.takeaway}</p>
          <Button tone="blue" href={href.lesson(lesson.id)} iconAfter={state === 'done' ? undefined : 'next'} icon={state === 'done' ? 'replay' : undefined}>
            {state === 'done' ? 'Play again' : 'Start'}
          </Button>
        </>
      )}
    </div>
  );
}

/** One open unit as a winding trail of stops: lessons, reward chests and Pip's optional challenges. */
function PathView({ unit, justFinished, practice }: { unit: Unit; justFinished: string | null; practice: { id: MisconceptionId; check?: boolean }[] }) {
  const progress = useProgress();
  const done = new Set(Object.keys(progress.lessons));
  const claimed = new Set(progress.rewards);
  const states = lessonStates(unit, done, claimed);
  const stops = stopsOf(unit, done, practice);
  const [openStop, setOpenStop] = useState<string | null>(null);
  const [claiming, setClaiming] = useState<{ reward: RewardStop; from: DOMRect | null } | null>(null);
  const count = unit.lessons.filter((l) => done.has(l.id)).length;
  const unlocking = justFinished ? unit.lessons[unit.lessons.findIndex((l) => l.id === justFinished) + 1]?.id : undefined;
  const box = useRef<HTMLDivElement>(null);
  const WIDTH = useWidth(box);
  // On wide panels the path wanders across a broad band; on phones it keeps a gentle bend.
  const reach = Math.max(40, Math.min(WIDTH / 2 - 90, WIDTH * 0.3));
  // The trail follows the same smooth wave the stops sit on, sampled finely and drawn as one flowing curve
  // (Catmull-Rom through the samples), so it glides through each stop instead of bending sharply at it.
  const at = (t: number) => [WIDTH / 2 + swing(t, unit.number) * reach, t * ROW + ROW / 2] as const;
  const points = stops.map((_, i) => at(i));
  const STEP = 1 / 8;
  const samples = Array.from({ length: Math.round((stops.length - 1) / STEP) + 1 }, (_, k) => at(k * STEP));
  const path = samples
    .map(([x, y], k) => {
      if (k === 0) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const p0 = samples[k - 2] ?? samples[k - 1]!;
      const p1 = samples[k - 1]!;
      const p3 = samples[k + 1] ?? samples[k]!;
      const c = (a: number, b: number, d: number) => (a + (b - d) / 6).toFixed(1);
      return `C${c(p1[0], x, p0[0])} ${c(p1[1], y, p0[1])} ${c(x, p1[0], p3[0])} ${c(y, p1[1], p3[1])} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  // Each lesson gets its own illustrated prop on the open side of its bend, only where there is real room for one:
  // clear of the node and its label, of the trail as it bends to the neighbouring stops, and of the panel edge.
  // Neighbouring props on the same side would crowd each other, so a prop needs the row before it to be clear.
  let last = { i: -9, right: false };
  const scenery =
    WIDTH < 520
      ? []
      : points.flatMap(([x, y], i) => {
          const stop = stops[i]!;
          if (stop.type !== 'lesson') return [];
          const prop = LESSON_PROPS[stop.lesson.id];
          if (!prop) return [];
          // Where the trail is, half a row above and below this stop.
          const bends = [i - 0.5, i + 0.5].filter((t) => t > 0 && t < stops.length - 1).map((t) => at(t)[0]);
          const span = (right: boolean) => {
            let lo = right ? x + 124 : 12;
            let hi = right ? WIDTH - 12 : x - 124;
            for (const b of bends) {
              if (right && b > x) lo = Math.max(lo, b + 50);
              if (!right && b < x) hi = Math.min(hi, b - 50);
            }
            return { right, lo, hi, room: hi - lo };
          };
          const options = [span(x < WIDTH / 2), span(x >= WIDTH / 2)].filter((o) => o.room >= 150 && !(o.right === last.right && i - last.i < 2));
          const best = options[0];
          if (!best) return [];
          last = { i, right: best.right };
          const size = Math.min(200, best.room);
          return [{ x: (best.lo + best.hi) / 2, y: y + 6, prop, size }];
        });

  return (
    <div className="path-box" ref={box}>
      <ol className="path" style={{ height: stops.length * ROW, width: WIDTH }}>
        {scenery.map((d, i) => (
          <li key={`s${i}`} className="path-prop" style={{ left: d.x, top: d.y, width: d.size, height: d.size * 0.9 }} aria-hidden="true">
            <PathProp id={d.prop} />
          </li>
        ))}
        <svg className="path-line" viewBox={`0 0 ${WIDTH} ${stops.length * ROW}`} aria-hidden="true">
          <path d={path} fill="none" stroke="color-mix(in srgb, var(--unit) 22%, #fff)" strokeWidth={20} strokeLinecap="round" />
          <path d={path} fill="none" stroke="var(--unit)" strokeWidth={7} strokeDasharray="1 18" strokeLinecap="round" opacity={0.85} />
        </svg>
        {stops.map((stop, i) => {
          const [x, y] = points[i]!;
          const style = { left: x, top: y };
          if (stop.type === 'practice') {
            const m = misconceptionById(stop.id)!;
            return (
              <li key={`p-${stop.id}`} className={`stop practice ${stop.check ? 'is-check' : ''}`} style={style}>
                <a className="node practice-node" href={href.practice(stop.check ? `${stop.id}~check` : stop.id)} aria-label={stop.check ? 'Optional quick check: one question' : `Optional practice: ${practiceLesson(stop.id).title}`}>
                  <span className="node-plate">
                    <Pip expression="curious" motion="none" size={50} />
                  </span>
                </a>
                <span className="node-name">{stop.check ? 'Quick check' : `Pip’s challenge: ${practiceLesson(stop.id).title}`}</span>
                <span className="practice-why" title={m.fix}>
                  {stop.check ? 'Optional · 1 question' : 'Optional · 1 minute'}
                </span>
              </li>
            );
          }
          if (stop.type === 'reward') {
            const r = stop.reward;
            const ready = rewardReady(r, done);
            const claimed = progress.rewards.includes(r.id);
            return (
              <li key={r.id} className={`stop reward ${claimed ? 'is-claimed' : ready ? 'is-ready' : 'is-locked'}`} style={style}>
                <button
                  type="button"
                  className="reward-btn"
                  disabled={!ready && !claimed}
                  aria-label={`${r.title}: ${claimed ? 'opened' : ready ? 'ready to open' : 'locked'}`}
                  onClick={(e) => {
                    if (claimed) return;
                    play('tap');
                    setClaiming({ reward: r, from: e.currentTarget.getBoundingClientRect() });
                  }}
                >
                  <Picture id={r.kind === 'trophy' ? 'trophy' : claimed ? 'chest-open' : 'chest'} size={86} />
                  {ready && !claimed && <span className="stop-flag">{r.kind === 'trophy' ? 'Open trophy' : 'Open chest'}</span>}
                </button>
              </li>
            );
          }
          const { lesson, number } = stop;
          const state = states[lesson.id]!;
          const isUnlocking = lesson.id === unlocking;
          return (
            <li key={lesson.id} className={`stop lesson is-${state} ${isUnlocking ? 'is-unlocking' : ''}`} style={{ ...style, zIndex: openStop === lesson.id ? 30 : undefined }} data-current={state === 'next' ? '' : undefined}>
              <button type="button" className="node" aria-label={`Lesson ${number}: ${lesson.title}. ${state === 'done' ? 'Finished.' : state === 'locked' ? 'Locked.' : 'Ready.'}`} aria-expanded={openStop === lesson.id} onClick={() => (play('tap'), setOpenStop(openStop === lesson.id ? null : lesson.id))}>
                <span className="node-plate">
                  <Picture id={state === 'locked' ? 'lock' : lesson.icon} size={state === 'next' ? 58 : 50} />
                </span>
                {state === 'done' && (
                  <span className="node-check" aria-hidden="true">
                    <Icon id="check" size={16} />
                  </span>
                )}
                {isUnlocking && <Burst show />}
              </button>
              <span className="node-name">{lesson.title}</span>
              {state === 'next' && openStop !== lesson.id && (
                <span className="stop-flag" aria-hidden="true">
                  {count === 0 ? 'Start here!' : 'Next!'}
                </span>
              )}
              {openStop === lesson.id && <LessonCard lesson={lesson} number={number} total={unit.lessons.length} state={state} onClose={() => setOpenStop(null)} />}
            </li>
          );
        })}
      </ol>
      {claiming && <ChestOpening reward={claiming.reward} from={claiming.from} finale={claiming.reward.id === LAST_REWARD} onClose={() => setClaiming(null)} />}
    </div>
  );
}

/** A chest or trophy that is ready and not opened yet, in an open unit: the path waits for it. */
function waitingChest(done: ReadonlySet<string>, claimed: ReadonlySet<string>): { unit: Unit; reward: RewardStop } | null {
  for (const unit of UNITS) {
    if (!unitOpen(unit, done, claimed)) continue;
    const reward = unit.rewards.find((r) => rewardReady(r, done) && !claimed.has(r.id));
    if (reward) return { unit, reward };
  }
  return null;
}

/** The chest waiting on the path, as the "up next" card: opening it is what unlocks the next lesson. */
function ChestCard({ unit, reward, onOpen }: { unit: Unit; reward: RewardStop; onOpen: (from: DOMRect | null) => void }) {
  const trophy = reward.kind === 'trophy';
  const art = useRef<HTMLDivElement>(null);
  return (
    <section className="upnext upnext-chest" style={unitStyle(unit)} aria-labelledby="upnext-title">
      <div className="upnext-text">
        <p className="eyebrow">Up next · Unit {unit.number}</p>
        <h2 id="upnext-title">{trophy ? 'Your trophy is waiting!' : 'A chest is waiting!'}</h2>
        <p className="upnext-about">{trophy ? 'Open it to finish the unit and unlock the next one.' : 'Open it to collect your sticker and unlock the next lesson.'}</p>
        <div className="upnext-actions">
          <Button big tone="blue" className="btn-unit" iconAfter="next" onClick={() => onOpen(art.current?.getBoundingClientRect() ?? null)}>
            {trophy ? 'Open trophy' : 'Open chest'}
          </Button>
        </div>
      </div>
      <div className="upnext-art" aria-hidden="true" ref={art}>
        <Shapes />
        <Picture id={trophy ? 'trophy' : 'chest'} size={150} />
      </div>
    </section>
  );
}

/** The lesson to do next: the first ready lesson in an open unit. */
function upNext(done: ReadonlySet<string>, claimed: ReadonlySet<string>): { unit: Unit; lesson: Lesson; number: number } | null {
  for (const unit of UNITS) {
    if (!unitOpen(unit, done, claimed)) continue;
    const states = lessonStates(unit, done, claimed);
    const i = unit.lessons.findIndex((l) => states[l.id] === 'next');
    if (i >= 0) return { unit, lesson: unit.lessons[i]!, number: i + 1 };
  }
  return null;
}

/** A gingham cloth in the unit's colour and a wooden tabletop, so the next lesson's food is served, not floating. */
const Shapes = () => (
  <svg className="art-shapes" viewBox="0 0 320 240" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
    <defs>
      <pattern id="upnext-gingham" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect className="cloth-band" x="0" y="0" width="14" height="28" />
        <rect className="cloth-band" x="0" y="0" width="28" height="14" />
      </pattern>
      <linearGradient id="upnext-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E6B47E" />
        <stop offset="1" stopColor="#C98A4F" />
      </linearGradient>
    </defs>
    <rect width="320" height="240" fill="url(#upnext-gingham)" />
    <rect y="178" width="320" height="62" fill="url(#upnext-wood)" />
    <rect y="178" width="320" height="3" fill="#F6D3A8" />
    <path d="M0 204h120M150 204h170M0 224h70M96 224h224" stroke="#B27640" strokeWidth="1.4" opacity="0.55" />
    <ellipse cx="160" cy="190" rx="78" ry="9" fill="#8A5A30" opacity="0.28" />
  </svg>
);

/** The next lesson, front and centre: one clear thing to do. */
function UpNextCard({ next, first }: { next: { unit: Unit; lesson: Lesson; number: number }; first: boolean }) {
  const { unit, lesson, number } = next;
  return (
    <section className="upnext" style={unitStyle(unit)} aria-labelledby="upnext-title">
      <div className="upnext-text">
        <p className="eyebrow">
          {first ? 'Start here!' : 'Up next'} · Unit {unit.number}, lesson {number} of {unit.lessons.length}
        </p>
        <h2 id="upnext-title">{lesson.title}</h2>
        <p className="upnext-about">{lesson.takeaway}</p>
        <div className="upnext-actions">
          <Button big tone="blue" className="btn-unit" href={href.lesson(lesson.id)} iconAfter="next">
            {first ? 'Start your first lesson' : 'Start lesson'}
          </Button>
          <span className="upnext-meta">
            {lesson.screens.length} steps · about {minutes(lesson)} minutes
          </span>
        </div>
      </div>
      <div className="upnext-art" aria-hidden="true">
        <Shapes />
        <Picture id={lesson.icon} size={150} />
      </div>
    </section>
  );
}

/** Units, with progress. Choosing one shows its lessons beside the list. */
function UnitList({ done, claimed, selected, onSelect }: { done: ReadonlySet<string>; claimed: ReadonlySet<string>; selected: string; onSelect: (id: string) => void }) {
  return (
    <nav className="unit-list" aria-label="Units">
      {UNITS.map((u) => {
        const open = unitOpen(u, done, claimed);
        const count = u.lessons.filter((l) => done.has(l.id)).length;
        return (
          <a
            key={u.id}
            href={href.adventure}
            className={`unit-row ${open ? '' : 'is-locked'}`}
            style={unitStyle(u)}
            aria-current={selected === u.id ? 'true' : undefined}
            aria-label={`Unit ${u.number}: ${u.title}. ${open ? `${count} of ${u.lessons.length} lessons finished` : 'Locked'}`}
            onClick={(e) => {
              e.preventDefault();
              play('tap');
              onSelect(u.id);
            }}
          >
            <span className="unit-tile">
              <Picture id={u.lessons[0]!.icon} size={28} />
              <i className="unit-tile-num">{open ? u.number : <Icon id="lock" size={11} />}</i>
            </span>
            <span className="unit-row-text">
              <b>{u.title}</b>
              <small>{open ? `${count} of ${u.lessons.length} lessons` : 'Locked'}</small>
            </span>
            <span className="unit-row-meter" aria-hidden="true">
              <span style={{ width: `${(count / u.lessons.length) * 100}%` }} />
            </span>
          </a>
        );
      })}
    </nav>
  );
}

/** Where the journey goes next: the next unit, in its own colour, at the end of this unit's path. */
function NextUnitGate({ unit, open, onGo }: { unit: Unit; open: boolean; onGo?: (id: string) => void }) {
  return (
    <div className="next-unit" style={unitStyle(unit)}>
      <span className="next-unit-art" aria-hidden="true">
        <Picture id={unit.lessons[0]!.icon} size={44} />
      </span>
      <span className="next-unit-text">
        <small>Next on the journey · Unit {unit.number}</small>
        <b>{unit.title}</b>
        <span>{open ? unit.about : 'Opens when you finish this unit and its trophy.'}</span>
      </span>
      {open ? (
        <button type="button" className="next-unit-go" onClick={() => (play('tap'), onGo?.(unit.id))}>
          Go to Unit {unit.number}
        </button>
      ) : (
        <span className="next-unit-lock">
          <Icon id="lock" size={18} /> Locked
        </span>
      )}
    </div>
  );
}

/** One unit's lessons as a path: a vertical rail of steps, with rewards and Pip's optional challenges in place. */
function UnitPanel({ unit, justFinished, practice, onNextUnit }: { unit: Unit; justFinished: string | null; practice: { id: MisconceptionId; check?: boolean }[]; onNextUnit?: (id: string) => void }) {
  const progress = useProgress();
  const done = new Set(Object.keys(progress.lessons));
  const claimed = new Set(progress.rewards);
  const open = unitOpen(unit, done, claimed);
  const states = lessonStates(unit, done, claimed);
  const stops = open ? stopsOf(unit, done, practice) : unit.lessons.map((lesson, i) => ({ type: 'lesson' as const, lesson, number: i + 1 }));
  const [claiming, setClaiming] = useState<{ reward: RewardStop; from: DOMRect | null } | null>(null);
  const count = unit.lessons.filter((l) => done.has(l.id)).length;
  const unlocking = justFinished ? unit.lessons[unit.lessons.findIndex((l) => l.id === justFinished) + 1]?.id : undefined;
  const before = UNITS[UNITS.indexOf(unit) - 1];

  return (
    <section
      id={`unit-${unit.id}`}
      className={`unit-panel ${open ? '' : 'is-locked'}`}
      style={unitStyle(unit)}
      aria-labelledby={open ? `unit-title-${unit.id}` : undefined}
      aria-label={open ? undefined : `Unit ${unit.number}, ${unit.title}, locked`}
    >
      <header className="unit-panel-head">
        <span className="unit-banner-art" aria-hidden="true">
          {unit.lessons.slice(0, 3).map((l, i) => (
            <span key={l.id} className={`unit-banner-pic p${i}`}>
              <Picture id={l.icon} size={i === 1 ? 64 : 48} />
            </span>
          ))}
        </span>
        <p className="eyebrow">
          <span className="unit-dot" aria-hidden="true" /> Unit {unit.number} of {UNITS.length}
        </p>
        <h2 id={`unit-title-${unit.id}`}>{unit.title}</h2>
        <p className="unit-about">{unit.about}</p>
        {open ? (
          <div className="unit-progress-row">
            <span className="meter" aria-label={`${count} of ${unit.lessons.length} lessons finished`}>
              <span style={{ width: `${(count / unit.lessons.length) * 100}%` }} />
            </span>
            <span className="unit-progress-text">
              {count} of {unit.lessons.length} lessons
            </span>
          </div>
        ) : (
          before && (
            <p className="unit-locked-note">
              <Icon id="lock" size={16} /> Finish Unit {before.number}, {before.title}, to open it.
            </p>
          )
        )}
      </header>

      {open ? (
        <>
          <PathView unit={unit} justFinished={justFinished} practice={practice} />
          {UNITS[UNITS.indexOf(unit) + 1] && <NextUnitGate unit={UNITS[UNITS.indexOf(unit) + 1]!} open={unitOpen(UNITS[UNITS.indexOf(unit) + 1]!, done, claimed)} onGo={onNextUnit} />}
        </>
      ) : (
      <ol className="steps-rail">
        {stops.map((stop) => {
          if (stop.type === 'practice') {
            const title = stop.check ? 'Quick check' : `Pip’s challenge: ${practiceLesson(stop.id).title}`;
            return (
              <li key={`p-${stop.id}`} className="step is-practice">
                <span className="step-marker" aria-hidden="true">
                  <Pip expression="curious" motion="none" size={30} />
                </span>
                <span className="step-text">
                  <b>{title}</b>
                  <small>{stop.check ? 'Optional · 1 question' : 'Optional · 1 minute'} · suggested by Pip</small>
                </span>
                <a className="step-action is-ai" href={href.practice(stop.check ? `${stop.id}~check` : stop.id)} aria-label={stop.check ? 'Optional quick check: one question' : `Optional practice: ${practiceLesson(stop.id).title}`}>
                  Try it
                </a>
              </li>
            );
          }
          if (stop.type === 'reward') {
            const r = stop.reward;
            const ready = rewardReady(r, done);
            const claimed = progress.rewards.includes(r.id);
            return (
              <li key={r.id} className={`step is-reward ${claimed ? 'is-done' : ready ? 'is-ready' : 'is-locked'}`}>
                <span className="step-marker" aria-hidden="true">
                  <Picture id={r.kind === 'trophy' ? 'trophy' : claimed ? 'chest-open' : 'chest'} size={30} />
                </span>
                <span className="step-text">
                  <b>{r.title}</b>
                  <small>{claimed ? `Opened: ${r.sticker.label} sticker` : ready ? 'Open it to unlock the next lesson!' : 'A sticker for finishing the lessons above'}</small>
                </span>
                <button
                  type="button"
                  className={`step-action ${ready && !claimed ? 'is-primary' : ''}`}
                  disabled={!ready && !claimed}
                  aria-label={`${r.title}: ${claimed ? 'opened' : ready ? 'ready to open' : 'locked'}`}
                  onClick={(e) => {
                    if (claimed) return;
                    play('tap');
                    setClaiming({ reward: r, from: e.currentTarget.getBoundingClientRect() });
                  }}
                >
                  {claimed ? 'Opened' : ready ? 'Open chest' : 'Locked'}
                </button>
              </li>
            );
          }
          const { lesson, number } = stop;
          const state = open ? states[lesson.id]! : 'locked';
          const label = `Lesson ${number}: ${lesson.title}. ${state === 'done' ? 'Finished.' : state === 'locked' ? 'Locked.' : 'Ready.'}`;
          return (
            <li key={lesson.id} className={`step is-${state} ${lesson.id === unlocking ? 'is-unlocking' : ''}`} data-current={state === 'next' ? '' : undefined}>
              <span className="step-marker" aria-hidden="true">
                {state === 'done' ? <Icon id="check" size={18} /> : state === 'locked' ? <Icon id="lock" size={15} /> : number}
              </span>
              <span className="step-art" aria-hidden="true">
                <Picture id={lesson.icon} size={36} />
              </span>
              <span className="step-text">
                <b>{lesson.title}</b>
                {state !== 'locked' && <small>{lesson.takeaway}</small>}
              </span>
              {state === 'locked' ? (
                <button type="button" className="step-action" disabled aria-label={label}>
                  Locked
                </button>
              ) : (
                <a className={`step-action ${state === 'next' ? 'is-primary' : ''}`} href={href.lesson(lesson.id)} aria-label={label}>
                  {state === 'done' ? 'Play again' : 'Start'}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      )}
      {claiming && <ChestOpening reward={claiming.reward} from={claiming.from} finale={claiming.reward.id === LAST_REWARD} onClose={() => setClaiming(null)} />}
    </section>
  );
}

export function Adventure() {
  const progress = useProgress();
  const [book, setBook] = useState(false);
  const [justFinished] = useState(takeJustFinished);
  const done = new Set(Object.keys(progress.lessons));
  const claimed = new Set(progress.rewards);
  const totalStickers = UNITS.reduce((n, u) => n + u.lessons.length + u.rewards.length, 0);
  // At most two practice offers at a time, never ones just finished, so practice never piles up.
  const practice = [
    ...suspected(progress.learner).filter((m) => !(progress.learner.practiced[m] ?? 0)).slice(0, 2).map((id) => ({ id })),
    ...toCheck(progress.learner).slice(0, 1).map((id) => ({ id, check: true })),
  ];
  const lv = levelOf(progress.xp);
  // Practice joins the path only in the unit the child is working in now.
  const currentUnit = [...UNITS].reverse().find((u) => u.lessons.some((l) => done.has(l.id)))?.id;
  const next = upNext(done, claimed);
  const waiting = waitingChest(done, claimed);
  const [opening, setOpening] = useState<{ reward: RewardStop; from: DOMRect | null } | null>(null);
  const totalLessons = UNITS.reduce((n, u) => n + u.lessons.length, 0);
  const [selected, setSelected] = useState(() => next?.unit.id ?? currentUnit ?? UNITS[0]!.id);
  const unit = UNITS.find((u) => u.id === selected) ?? UNITS[0]!;
  const panel = useRef<HTMLDivElement>(null);

  const name = useFirstName();
  useEffect(() => {
    if (justFinished) play('unlock');
  }, [justFinished]);

  return (
    <main className="page adventure-page">
      <header className="page-head home-head">
        <div className="home-hello">
          <span className="home-pip" aria-hidden="true">
            <Pip expression={done.size === 0 ? 'wow' : 'calm'} motion="idle" size={92} />
          </span>
          <div className="page-head-text">
            <p className="eyebrow">Adventure</p>
            <h1>{done.size === 0 ? (name ? `Hi ${name}! Start your food science adventure` : 'Start your food science adventure') : `Welcome back, ${name || 'explorer'}`}</h1>
            <p className="page-lead">Short, hands-on lessons about what food does inside your body. Finish a unit to open the next one.</p>
          </div>
        </div>
        <div className="page-head-side">
          <span className="journey" aria-label={`Adventure progress: ${done.size} of ${totalLessons} lessons finished`}>
            <span className="journey-ring" style={{ ['--p' as string]: done.size / totalLessons }} aria-hidden="true">
              <b>{Math.round((done.size / totalLessons) * 100)}%</b>
            </span>
            <span className="journey-text">
              <b>{done.size} of {totalLessons}</b>
              <small>lessons explored</small>
            </span>
          </span>
          <span className="level" aria-label={`Level ${lv.level}: ${lv.into} of ${lv.need} XP to the next level`}>
            <b>Level {lv.level}</b>
            <span className="meter" aria-hidden="true">
              <span style={{ width: `${(lv.into / lv.need) * 100}%` }} />
            </span>
            <small>
              {lv.into} / {lv.need} XP
            </small>
          </span>
          <button type="button" className="btn-secondary" onClick={() => setBook(true)}>
            <Icon id="star" size={18} /> Stickers <b>{progress.stickers.length}</b>
            <span className="sr-only"> of {totalStickers}</span>
          </button>
        </div>
      </header>

      {waiting ? (
        <ChestCard unit={waiting.unit} reward={waiting.reward} onOpen={(from) => setOpening({ reward: waiting.reward, from })} />
      ) : (
        next && <UpNextCard next={next} first={done.size === 0} />
      )}
      {progress.rewards.includes(LAST_REWARD) && (
        <section className="finale-card" aria-label="Every unit finished">
          <Pip expression="celebrate" motion="cheer" size={88} />
          <div>
            <h2>You finished every unit!</h2>
            <p>{progress.stickers.length} stickers collected. Every lesson and game stays open to play again.</p>
          </div>
          <Button tone="blue" href={href.arcade} iconAfter="next">
            Visit the Arcade
          </Button>
        </section>
      )}
      <div className="pip-inline">
        <PipNudge place="adventure" />
      </div>

      <div className="course">
        <div className="course-side">
          <h2 className="section-label">Units</h2>
          <UnitList
            done={done}
            claimed={claimed}
            selected={unit.id}
            onSelect={(id) => {
              setSelected(id);
              if (window.matchMedia?.('(max-width: 900px)').matches) panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
            }}
          />
        </div>
        <div className="course-main" ref={panel}>
          <UnitPanel
            key={unit.id}
            unit={unit}
            justFinished={justFinished}
            practice={unit.id === currentUnit ? practice : []}
            onNextUnit={(id) => {
              setSelected(id);
              panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
            }}
          />
        </div>
      </div>
      {book && <StickerBook onClose={() => setBook(false)} />}
      {opening && <ChestOpening reward={opening.reward} from={opening.from} finale={opening.reward.id === LAST_REWARD} onClose={() => setOpening(null)} />}
    </main>
  );
}
