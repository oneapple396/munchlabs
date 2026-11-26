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
import { Burst, Button, Dialog } from '../ui/ui';
import { Sticker } from '../ui/Sticker';

const SWAY = [0, 58, 88, 58, 0, -58, -88, -58];
const LAST_UNIT = UNITS[UNITS.length - 1]!;
const LAST_REWARD = LAST_UNIT.rewards[LAST_UNIT.rewards.length - 1]!.id;
const ROW = 172;
const MAX_WIDTH = 340;
/** The path narrows on small screens so no lesson is ever cut off. */
const pathWidth = () => Math.max(260, Math.min(MAX_WIDTH, (typeof window === 'undefined' ? MAX_WIDTH : window.innerWidth) - 32));

type Stop = { type: 'lesson'; lesson: Lesson; number: number } | { type: 'reward'; reward: RewardStop };

const stopsOf = (unit: Unit): Stop[] =>
  unit.lessons.flatMap((lesson, i) => [{ type: 'lesson' as const, lesson, number: i + 1 }, ...unit.rewards.filter((r) => r.after === lesson.id).map((reward) => ({ type: 'reward' as const, reward }))]);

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

function UnitPath({ unit, justFinished }: { unit: Unit; justFinished: string | null }) {
  const progress = useProgress();
  const done = new Set(Object.keys(progress.lessons));
  const states = lessonStates(unit, done);
  const stops = stopsOf(unit);
  const [openStop, setOpenStop] = useState<string | null>(null);
  const [claiming, setClaiming] = useState<RewardStop | null>(null);
  const count = unit.lessons.filter((l) => done.has(l.id)).length;
  const unlocking = justFinished ? unit.lessons[unit.lessons.findIndex((l) => l.id === justFinished) + 1]?.id : undefined;
  const [WIDTH] = useState(pathWidth);
  const points = stops.map((_, i) => [WIDTH / 2 + (SWAY[i % SWAY.length]! * (WIDTH - 140)) / (MAX_WIDTH - 140), i * ROW + ROW / 2] as const);
  const path = points.map(([x, y], i) => (i === 0 ? `M${x} ${y}` : `C${points[i - 1]![0]} ${y - ROW / 2} ${x} ${points[i - 1]![1] + ROW / 2} ${x} ${y}`)).join(' ');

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
        <svg className="path-line" viewBox={`0 0 ${WIDTH} ${stops.length * ROW}`} aria-hidden="true">
          <path d={path} fill="none" stroke="color-mix(in srgb, var(--unit) 22%, #fff)" strokeWidth={20} strokeLinecap="round" />
          <path d={path} fill="none" stroke="var(--unit)" strokeWidth={7} strokeDasharray="1 18" strokeLinecap="round" opacity={0.85} />
        </svg>
        {stops.map((stop, i) => {
          const [x, y] = points[i]!;
          const style = { left: x, top: y };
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

  useLayoutEffect(() => {
    // Start near where the child is: the next lesson, or the one just finished.
    const target = root.current?.querySelector<HTMLElement>('.is-unlocking, [data-current], .reward.is-ready') ?? null;
    target?.scrollIntoView?.({ block: 'center' });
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
        </div>
        <button type="button" className="book-btn" onClick={() => setBook(true)}>
          <Icon id="star" size={22} /> Stickers <b>{progress.stickers.length}</b>
          <span className="sr-only"> of {totalStickers}</span>
        </button>
      </div>
      <UnitNav done={done} />
      {UNITS.map((u) => (unitOpen(u, done) ? <UnitPath key={u.id} unit={u} justFinished={justFinished} /> : <LockedUnit key={u.id} unit={u} />))}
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
