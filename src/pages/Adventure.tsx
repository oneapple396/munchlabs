import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { go, href } from '../app/router';
import { play } from '../audio/sound';
import { Buddy } from '../art/Buddy';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { CONTENT_UNLOCKS, GAMES } from '../games/games';
import { takeJustFinished } from '../learn/pathState';
import type { Lesson, RewardStop, Unit } from '../learn/types';
import { FUTURE_UNITS, lessonStates, rewardReady, unitOpen, UNITS, type StopState } from '../learn/units';
import { store, useProgress } from '../progress/store';
import { levelOf } from '../progress/xp';
import { misconceptionById, type MisconceptionId } from '../learn/concepts';
import { suspected, toCheck } from '../learn/learner';
import { practiceLesson } from '../learn/practice';
import { Burst, Button, Dialog } from '../ui/ui';
import { Sticker } from '../ui/Sticker';
import { PipNudge } from '../ui/PipCard';

const LAST_UNIT = UNITS[UNITS.length - 1]!;
const LAST_REWARD = LAST_UNIT.rewards[LAST_UNIT.rewards.length - 1]!.id;
const ROW = 168;
const MAX_WIDTH = 1040;
/** The path uses the width it has: narrow on phones, a wide world on desktops. Never wider than the page. */
const pathWidth = () => Math.max(260, Math.min(MAX_WIDTH, (typeof window === 'undefined' ? 800 : window.innerWidth) - 32));

/**
 * Where stop i sits across the path, from −1 (left) to 1 (right). Two waves with different lengths, shifted per
 * unit, give long organic bends instead of a repeating left-right zigzag.
 */
export const swing = (i: number, unitNumber: number) => {
  const ph = unitNumber * 1.9;
  return Math.max(-1, Math.min(1, 0.72 * Math.sin(i * 0.78 + ph) + 0.28 * Math.sin(i * 1.93 + ph * 1.6)));
};

/** Decorations for each unit's world, placed in the open space beside the path. */
const SCENERY: Record<string, string[]> = {
  fuel: ['tree', 'wheat', 'apple', 'bread', 'heart', 'banana', 'pot'],
  move: ['ball', 'muscle', 'egg', 'water', 'banana', 'star', 'lentils'],
  color: ['tree', 'plant', 'carrot', 'orange', 'strawberries', 'spinach', 'water'],
  detect: ['magnifier', 'label', 'pretzels', 'orange-juice', 'yogurt', 'potato', 'milk'],
  explore: ['cow', 'hen', 'wheat', 'mill', 'sushi', 'taco', 'tree'],
  meal: ['pot', 'thermometer', 'book', 'pita', 'broccoli', 'rice', 'label'],
};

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

function RewardDialog({ reward, onClose }: { reward: RewardStop; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const games = GAMES.filter((g) => reward.unlocks?.includes(g.id));
  const extras = (reward.unlocks ?? []).flatMap((id) => (CONTENT_UNLOCKS[id] ? [{ id, ...CONTENT_UNLOCKS[id]! }] : []));
  const finale = reward.id === LAST_REWARD;
  useEffect(() => {
    const t = window.setTimeout(() => {
      setOpen(true);
      play('sticker');
    }, 700);
    play('unlock');
    return () => clearTimeout(t);
  }, []);
  return (
    <Dialog title={reward.title} onClose={onClose} className="reward-dialog">
      <div className={`reward-stage ${open ? 'is-open' : ''}`}>
        <span className="reward-chest">
          <Picture id={reward.kind === 'chest' ? (open ? 'chest-open' : 'chest') : 'trophy'} size={150} />
        </span>
        {open && (
          <span className="reward-sticker">
            <Sticker id={reward.sticker.id} art={reward.sticker.art} label={reward.sticker.label} fresh size={120} />
          </span>
        )}
        <Burst show={open} />
      </div>
      <h2>{open ? `${reward.sticker.label} sticker!` : reward.title}</h2>
      {finale && open && <p className="reward-finale">You finished every unit. You’re a Meal Maker!</p>}
      {extras.map((x) => (
        <p key={x.id} className="reward-extra">
          <Icon id="star" size={18} /> {x.text}
        </p>
      ))}
      {games.map((g) => (
        <div key={g.id} className="reward-game">
          <p>
            <b>{g.name}</b> is open in the Arcade!
          </p>
          <Button big tone="coral" iconAfter="next" onClick={() => go(href.play(g.id))}>
            Play now
          </Button>
        </div>
      ))}
      <Button tone={games.length ? 'plain' : 'coral'} big={!games.length} onClick={onClose}>
        Back to the path
      </Button>
    </Dialog>
  );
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
          <Icon id="star" size={16} /> Finish the lessons before this one to open it.
        </p>
      ) : (
        <>
          <p className="pop-text">{lesson.takeaway}</p>
          <Button big tone={state === 'done' ? 'violet' : 'coral'} href={href.lesson(lesson.id)} iconAfter={state === 'done' ? undefined : 'next'} icon={state === 'done' ? 'replay' : undefined}>
            {state === 'done' ? 'Play again' : 'Start'}
          </Button>
        </>
      )}
    </div>
  );
}

function LockedUnit({ unit }: { unit: Unit }) {
  const before = UNITS[UNITS.indexOf(unit) - 1]!;
  return (
    <section id={`unit-${unit.id}`} className="unit is-locked" style={{ ['--unit' as string]: unit.color, ['--unit-deep' as string]: unit.deep }} aria-label={`Unit ${unit.number}, ${unit.title}, locked`}>
      <header className="unit-head">
        <span className="unit-num">
          <Icon id="lock" size={14} /> Unit {unit.number}
        </span>
        <h2>{unit.title}</h2>
        <p>{unit.about}</p>
        <span className="unit-count">Finish Unit {before.number}, {before.title}, to open it.</span>
      </header>
      <ol className="unit-preview" aria-label={`Lessons in Unit ${unit.number}`}>
        {unit.lessons.map((l) => (
          <li key={l.id}>
            <Picture id={l.icon} size={34} />
            <span>{l.title}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Jump between units. Shows each unit's color, progress and whether it is open. */
function UnitNav({ done }: { done: ReadonlySet<string> }) {
  return (
    <nav className="unit-nav" aria-label="Units">
      {UNITS.map((u) => {
        const open = unitOpen(u, done);
        const count = u.lessons.filter((l) => done.has(l.id)).length;
        return (
          <a key={u.id} href={href.adventure} className={`unit-chip ${open ? '' : 'is-locked'} ${count === u.lessons.length ? 'is-done' : ''}`} style={{ ['--unit' as string]: u.color, ['--unit-deep' as string]: u.deep }} aria-label={`Unit ${u.number}: ${u.title}. ${open ? `${count} of ${u.lessons.length} lessons finished` : 'Locked'}`} onClick={(e) => {
            e.preventDefault();
            play('tap');
            document.getElementById(`unit-${u.id}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
          }}>
            <b>{open ? u.number : <Icon id="lock" size={14} />}</b>
            <span className="unit-chip-name">{u.title}</span>
            <span className="unit-chip-meter" aria-hidden="true"><span style={{ width: `${(count / u.lessons.length) * 100}%` }} /></span>
          </a>
        );
      })}
    </nav>
  );
}

function UnitPath({ unit, justFinished, practice }: { unit: Unit; justFinished: string | null; practice: { id: MisconceptionId; check?: boolean }[] }) {
  const progress = useProgress();
  const done = new Set(Object.keys(progress.lessons));
  const states = lessonStates(unit, done);
  const stops = stopsOf(unit, done, practice);
  const [openStop, setOpenStop] = useState<string | null>(null);
  const [claiming, setClaiming] = useState<RewardStop | null>(null);
  const count = unit.lessons.filter((l) => done.has(l.id)).length;
  const unlocking = justFinished ? unit.lessons[unit.lessons.findIndex((l) => l.id === justFinished) + 1]?.id : undefined;
  const [WIDTH] = useState(pathWidth);
  // On wide screens the path wanders across a broad band; on phones it keeps a gentle bend.
  const reach = Math.max(40, Math.min(WIDTH / 2 - 90, WIDTH * 0.3));
  const points = stops.map((_, i) => [WIDTH / 2 + swing(i, unit.number) * reach, i * ROW + ROW / 2] as const);
  const path = points.map(([x, y], i) => (i === 0 ? `M${x} ${y}` : `C${points[i - 1]![0]} ${y - ROW / 2} ${x} ${points[i - 1]![1] + ROW / 2} ${x} ${y}`)).join(' ');
  // Scenery sits on the open side of each bend, only where there is real room for it.
  const scenery = WIDTH < 560 ? [] : points.flatMap(([x, y], i) => {
    const side = x > WIDTH / 2 ? -1 : 1;
    const sx = WIDTH / 2 + side * Math.min(WIDTH / 2 - 70, reach + 150);
    return Math.abs(sx - x) > 190 ? [{ x: sx + (i % 2 ? 40 : -20), y: y + 10, art: SCENERY[unit.id]![i % SCENERY[unit.id]!.length]!, big: i % 3 === 0 }] : [];
  });

  return (
    <section id={`unit-${unit.id}`} className="unit" style={{ ['--unit' as string]: unit.color, ['--unit-deep' as string]: unit.deep }} aria-labelledby={`unit-title-${unit.id}`}>
      <header className="unit-head">
        <span className="unit-num">Unit {unit.number}</span>
        <h2 id={`unit-title-${unit.id}`}>{unit.title}</h2>
        <p>{unit.about}</p>
        <span className="unit-meter" aria-label={`${count} of ${unit.lessons.length} lessons finished`}>
          <span style={{ width: `${(count / unit.lessons.length) * 100}%` }} />
        </span>
        <span className="unit-count">
          {count} of {unit.lessons.length} lessons
        </span>
      </header>
      <ol className="path" style={{ height: stops.length * ROW, width: WIDTH }}>
        {scenery.map((d, i) => (
          <li key={`s${i}`} className={`scenery ${d.big ? 'is-big' : ''}`} style={{ left: d.x, top: d.y }} aria-hidden="true">
            <span className="scenery-ground" />
            <Picture id={d.art} size={d.big ? 96 : 66} />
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
                    <Picture id="magnifier" size={44} />
                  </span>
                </a>
                <span className="node-name">{stop.check ? 'Quick check' : `Practice: ${practiceLesson(stop.id).title}`}</span>
                <span className="practice-why" title={m.fix}>{stop.check ? 'Optional · 1 question' : 'Optional · 1 minute'}</span>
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
                  onClick={() => {
                    if (claimed) {
                      setOpenStop(null);
                      return;
                    }
                    store.claimReward(r.id);
                    setClaiming(r);
                  }}
                >
                  <Picture id={r.kind === 'trophy' ? 'trophy' : claimed ? 'chest-open' : 'chest'} size={86} />
                  {ready && !claimed && <span className="stop-flag">Open!</span>}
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
      {claiming && <RewardDialog reward={claiming} onClose={() => setClaiming(null)} />}
    </section>
  );
}

export function Adventure() {
  const progress = useProgress();
  const [book, setBook] = useState(false);
  const [justFinished] = useState(takeJustFinished);
  const root = useRef<HTMLDivElement>(null);
  const done = new Set(Object.keys(progress.lessons));
  const totalStickers = UNITS.reduce((n, u) => n + u.lessons.length + u.rewards.length, 0);
  // At most two practice offers at a time, never ones just finished, so practice never piles up.
  const practice = [
    ...suspected(progress.learner).filter((m) => !(progress.learner.practiced[m] ?? 0)).slice(0, 2).map((id) => ({ id })),
    ...toCheck(progress.learner).slice(0, 1).map((id) => ({ id, check: true })),
  ];
  const lv = levelOf(progress.xp);
  // Practice joins the path only in the unit the child is working in now.
  const currentUnit = [...UNITS].reverse().find((u) => u.lessons.some((l) => done.has(l.id)))?.id;

  useLayoutEffect(() => {
    // Start where the child is: the lesson just unlocked, else the next lesson, else a ready chest. In that order,
    // so an unopened chest in an earlier unit never pulls the page back up. Again once fonts and art settle.
    const find = () =>
      root.current?.querySelector<HTMLElement>('.is-unlocking') ??
      [...(root.current?.querySelectorAll<HTMLElement>('[data-current]') ?? [])].pop() ??
      root.current?.querySelector<HTMLElement>('.reward.is-ready') ??
      null;
    find()?.scrollIntoView?.({ block: 'center' });
    const again = window.setTimeout(() => find()?.scrollIntoView?.({ block: 'center' }), 350);
    return () => window.clearTimeout(again);
  }, []);
  useEffect(() => {
    if (justFinished) play('unlock');
  }, [justFinished]);

  return (
    <main className="adventure" ref={root}>
      <div className="adventure-top">
        <div className="hello">
          <Buddy mood="cheer" pose="wave" size={74} scarf />
          <p>
            <b>Welcome, explorer!</b> Pick a lesson on the path.
          </p>
          <span className="level-chip" aria-label={`Level ${lv.level}: ${lv.into} of ${lv.need} XP to the next level`}>
            <b>Level {lv.level}</b>
            <span className="level-bar" aria-hidden="true">
              <span style={{ width: `${(lv.into / lv.need) * 100}%` }} />
            </span>
          </span>
        </div>
        <button type="button" className="book-btn" onClick={() => setBook(true)}>
          <Icon id="star" size={22} /> Stickers <b>{progress.stickers.length}</b>
          <span className="sr-only"> of {totalStickers}</span>
        </button>
      </div>
      <UnitNav done={done} />
      <div className="pip-float">
        <PipNudge place="adventure" />
      </div>
      {UNITS.map((u) => (unitOpen(u, done) ? <UnitPath key={u.id} unit={u} justFinished={justFinished} practice={u.id === currentUnit ? practice : []} /> : <LockedUnit key={u.id} unit={u} />))}
      {progress.rewards.includes(LAST_REWARD) && (
        <section className="finale" aria-label="Every unit finished">
          <Buddy mood="cheer" pose="wave" size={96} scarf />
          <h2>You finished every unit!</h2>
          <p>
            {progress.stickers.length} stickers collected. Every lesson and game stays open to play again.
          </p>
          <Button big tone="coral" href={href.arcade} iconAfter="next">
            Visit the Arcade
          </Button>
        </section>
      )}
      {FUTURE_UNITS.map((u) => (
        <section key={u.id} className="unit is-future" aria-label={`Unit ${u.number}, ${u.title}, coming later`}>
          <header className="unit-head">
            <span className="unit-num">Unit {u.number}</span>
            <h2>{u.title}</h2>
            <p>{u.about}</p>
            <span className="unit-count">Coming later</span>
          </header>
          <div className="ghosts" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </section>
      ))}
      {book && <StickerBook onClose={() => setBook(false)} />}
    </main>
  );
}
