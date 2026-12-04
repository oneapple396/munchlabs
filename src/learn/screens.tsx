import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { Buddy } from '../art/Buddy';
import { Steps } from './steps';
import { Flavor } from './flavor';
import type { MisconceptionId } from './concepts';
import { USDA } from '../foods/usda.generated';
import { BodyMap, Digestion, GlucoseFlow, ProteinBuild } from './diagrams';
import { PlateGroups } from './plateDiagram';
import { Bone, Chart, NutritionLabel, Origin, Oxygen } from './diagrams2';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { getFood, groupsCovered } from '../foods/foods';
import { amount, HELPERS, helps, helpersOf, NUTRIENT_WORDS } from '../foods/helpers';
import { GROUPS } from '../foods/types';
import { makePlate, plateReducer } from '../plate/model';
import { PlateBoard } from '../plate/PlateBoard';
import { Draggable } from '../ui/drag';
import { GroupBadge } from '../ui/ui';
import type { Screen } from './types';
import { SORT_MISSED, chooseFeedback, choiceOrder, compareMissed, detectAnswer, detectHint, labelled, MATCH_DONE, ORDER_DONE, ORDER_FIRST, orderAfter, plateServed, plateShort, SORT_DONE, sortWrong } from './speech';

export { choiceOrder };

/** How a screen talks to the lesson around it. */
export interface Controller {
  /** The big button at the bottom. */
  setAction(a: { label: string; enabled: boolean; run: () => void } | null): void;
  /** Right answer: celebrate, explain, then Continue. */
  right(text: string): void;
  /** Not yet: a kind hint, then try again. */
  tryAgain(text: string): void;
  /** Show the answer and why, then Continue. */
  answer(text: string): void;
  /** Pip says something on the screen (read aloud when reading is on). */
  say(text: string): void;
  /** The screen is finished and needs no feedback: go on. */
  next(): void;
  /** Before feedback: which misconception the chosen wrong answer was written for, if any. */
  pick(mis?: MisconceptionId): void;
  /** After a prediction: no right or wrong, just what really happens. */
  reveal(text: string, matched: boolean): void;
  /** Evidence without any feedback sheet, e.g. a guess on a chart. */
  note(correct: boolean, prediction: boolean): void;
}

type Props<K extends Screen['kind']> = { screen: Extract<Screen, { kind: K }>; ctl: Controller };

const Title = ({ children, sub }: { children: ReactNode; sub?: string }) => (
  <header className="screen-head">
    <h1 tabIndex={-1} className="screen-title">
      {children}
    </h1>
    {sub && <p className="screen-sub">{sub}</p>}
  </header>
);

/** A shake for a wrong move, cleared after it plays. */
function useShake(): [string | null, (key: string) => void] {
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => {
    if (!key) return;
    const t = window.setTimeout(() => setKey(null), 450);
    return () => clearTimeout(t);
  }, [key]);
  return [key, setKey];
}

const useContinue = (ctl: Controller, enabled: boolean, label = 'Continue') => {
  useEffect(() => {
    ctl.setAction({ label, enabled, run: () => ctl.next() });
  }, [ctl, enabled, label]);
};

/** A bar chart of ranges, such as calories a day by age: each bar runs from the low to the high value. */
export function Ranges({ screen, ctl }: Props<'ranges'>) {
  useContinue(ctl, true);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(screen.max * f));
  return (
    <div className="screen screen-ranges">
      <Title sub={screen.body}>{screen.title}</Title>
      <div className="ranges" role="table" aria-label={screen.title}>
        {screen.rows.map((r) => (
          <div key={r.label} className="range-row" role="row">
            <span className="range-label" role="rowheader">
              {r.label}
            </span>
            <span className="range-track" role="cell" aria-label={`${r.low.toLocaleString('en-US')} to ${r.high.toLocaleString('en-US')} ${screen.unit}`}>
              <span className="range-bar" style={{ left: `${(r.low / screen.max) * 100}%`, width: `${((r.high - r.low) / screen.max) * 100}%` }} />
              <span className="range-value" style={{ left: `${(r.high / screen.max) * 100}%` }}>
                {r.low.toLocaleString('en-US')}–{r.high.toLocaleString('en-US')}
              </span>
            </span>
          </div>
        ))}
        <div className="range-row range-axis" aria-hidden="true">
          <span className="range-label" />
          <span className="range-track">
            {ticks.map((t) => (
              <span key={t} className="range-tick" style={{ left: `${(t / screen.max) * 100}%` }}>
                {t.toLocaleString('en-US')}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/** A list of examples: pictures where the app has them, names for the rest. */
export function Examples({ screen, ctl }: Props<'examples'>) {
  useContinue(ctl, true);
  return (
    <div className="screen screen-examples">
      <Title sub={screen.body}>{screen.title}</Title>
      <ul className="examples" aria-label="Examples">
        {screen.items.map((it) => (
          <li key={it.label} className={`example ${it.art ? '' : 'is-text'}`}>
            {it.art && <Picture id={it.art} size={56} />}
            <span>{it.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Learn({ screen, ctl }: Props<'learn'>) {
  const [open, setOpen] = useState<number[]>([]);
  useContinue(ctl, true);
  return (
    <div className="screen screen-learn">
      <Title>{screen.title}</Title>
      {screen.art && (
        <div className="hero-art">
          <Picture id={screen.art} size={200} />
        </div>
      )}
      <p className="paper-note">{screen.body}</p>
      {screen.notes && (
        <div className="notes" role="group" aria-label="Notes to open">
          {screen.notes.map((n, i) => {
            const isOpen = open.includes(i);
            return (
              <button
                key={n.label}
                type="button"
                className={`note ${isOpen ? 'is-open' : ''}`}
                style={{ ['--tilt' as string]: `${(i % 2 ? 1 : -1) * (1.5 + (i % 3))}deg` }}
                aria-expanded={isOpen}
                onClick={() => {
                  play('flip');
                  setOpen((o) => (o.includes(i) ? o : [...o, i]));
                  ctl.say(n.text);
                }}
              >
                <span className="note-tape" aria-hidden="true" />
                {n.art && <Picture id={n.art} size={52} />}
                <b>{n.label}</b>
                {isOpen && <span className="note-text">{n.text}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** The opening explainer: a short read that answers the lesson's big question, with key words to tap open. */
export function Read({ screen, ctl }: Props<'read'>) {
  const [open, setOpen] = useState<string | null>(null);
  useContinue(ctl, true);
  const word = screen.words?.find((w) => w.term === open);
  return (
    <div className="screen screen-read">
      <Title>{screen.title}</Title>
      <article className="read-card">
        {screen.art && (
          <div className="read-art" aria-hidden="true">
            <Picture id={screen.art} size={150} />
          </div>
        )}
        {screen.paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? 'read-lead' : undefined}>
            {p}
          </p>
        ))}
      </article>
      {screen.words && (
        <div className="read-words">
          <span className="read-words-label">Key words</span>
          <div className="read-word-row" role="group" aria-label="Key words to open">
            {screen.words.map((w) => (
              <button
                key={w.term}
                type="button"
                className={`read-word ${open === w.term ? 'is-open' : ''}`}
                aria-expanded={open === w.term}
                onClick={() => {
                  play('flip');
                  setOpen(open === w.term ? null : w.term);
                  if (open !== w.term) ctl.say(labelled(w.term, w.text));
                }}
              >
                {w.term}
              </button>
            ))}
          </div>
          {word && (
            <p className="read-meaning" aria-live="polite">
              <b>{word.term}:</b> {word.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Reveal({ screen, ctl }: Props<'reveal'>) {
  const [open, setOpen] = useState<number[]>([]);
  useContinue(ctl, open.length === screen.cards.length);
  return (
    <div className="screen">
      <Title sub={screen.body}>{screen.title}</Title>
      <div className={`flip-grid n${screen.cards.length}`}>
        {screen.cards.map((c, i) => {
          const isOpen = open.includes(i);
          return (
            <button
              key={c.label}
              type="button"
              className={`flip ${isOpen ? 'is-open' : ''}`}
              aria-expanded={isOpen}
              aria-label={isOpen ? `${c.label}: ${c.text}` : `${c.label}, tap to turn over`}
              onClick={() => {
                play('flip');
                setOpen((o) => (o.includes(i) ? o : [...o, i]));
                ctl.say(labelled(c.label, c.text));
              }}
            >
              <span className="flip-inner">
                <span className="flip-front">
                  <Picture id={c.art} size={84} />
                  <b>{c.label}</b>
                  <span className="flip-hint">
                    <Icon id="replay" size={16} /> Tap
                  </span>
                </span>
                <span className="flip-back">
                  <b>{c.label}</b>
                  <span>{c.text}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Choose({ screen, ctl }: Props<'choose'>) {
  const order = useMemo(() => choiceOrder(screen.title, screen.choices.length), [screen]);
  const [picked, setPicked] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [locked, setLocked] = useState(false);
  const right = screen.choices.map((c, i) => (c.correct ? i : -1)).filter((i) => i >= 0);
  const check = () => {
    const fb = chooseFeedback(screen, picked);
    const ok = fb.ok;
    const firstWrong = picked.find((i) => !right.includes(i));
    ctl.pick(firstWrong === undefined ? undefined : screen.choices[firstWrong]!.mis);
    if (screen.predict) {
      setLocked(true);
      ctl.reveal(fb.reveal, ok);
      return;
    }
    if (ok) {
      setLocked(true);
      ctl.right(fb.right);
      return;
    }
    const hint = fb.hint;
    if (tries >= 1) {
      setLocked(true);
      setPicked(right);
      ctl.answer(fb.answer);
    } else {
      setTries(tries + 1);
      ctl.tryAgain(hint);
    }
  };
  useEffect(() => {
    ctl.setAction({ label: screen.predict ? 'Lock in my guess' : 'Check', enabled: picked.length > 0 && !locked, run: check });
  });
  return (
    <div className="screen">
      {screen.predict && <span className="predict-tag">Predict first</span>}
      <Title sub={screen.prompt}>{screen.title}</Title>
      {screen.speaker && screen.claim && (
        <figure className="claim">
          <Buddy who={screen.speaker} mood="think" size={92} />
          <blockquote>{screen.claim}</blockquote>
        </figure>
      )}
      {screen.art && (
        <div className="hero-art small">
          <Picture id={screen.art} size={130} />
        </div>
      )}
      <div className={`choices n${screen.choices.length}`} role={screen.multi ? 'group' : 'radiogroup'} aria-label={screen.title}>
        {order.map((i) => {
          const c = screen.choices[i]!;
          const on = picked.includes(i);
          return (
            <button
              key={c.label}
              type="button"
              role={screen.multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              disabled={locked}
              className={`choice ${on ? 'is-on' : ''} ${locked && c.correct ? 'is-right' : ''} ${locked && on && !c.correct && !screen.predict ? 'is-wrong' : ''}`}
              onClick={() => {
                play('tap');
                setPicked((p) => (screen.multi ? (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]) : [i]));
              }}
            >
              {c.art && <Picture id={c.art} size={70} />}
              <span>{c.label}</span>
              {screen.multi && <span className="tick" aria-hidden="true">{on && <Icon id="check" size={18} />}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Sort({ screen, ctl }: Props<'sort'>) {
  const [placed, setPlaced] = useState<Record<number, string>>({});
  const [held, setHeld] = useState<number | null>(null);
  const [shake, setShake] = useShake();
  const [note, setNote] = useState<string>(screen.prompt);
  const left = screen.items.map((_, i) => i).filter((i) => placed[i] === undefined);
  const done = left.length === 0;
  useEffect(() => {
    ctl.setAction(done ? { label: 'Continue', enabled: true, run: () => ctl.next() } : { label: 'Continue', enabled: false, run: () => {} });
  }, [ctl, done]);
  const drop = (i: number, bin: string) => {
    const item = screen.items[i]!;
    setHeld(null);
    if (!item.bins.includes(bin)) {
      play('nudge');
      setShake(`item-${i}`);
      setNote(sortWrong(item.why));
      ctl.say(sortWrong(item.why));
      return;
    }
    play('pop');
    const next = { ...placed, [i]: bin };
    setPlaced(next);
    setNote(item.why);
    ctl.say(item.why);
    if (Object.keys(next).length === screen.items.length) {
      play('right');
      ctl.right(SORT_DONE);
    }
  };
  return (
    <div className="screen">
      <Title>{screen.title}</Title>
      <p className="live-note" aria-live="polite">
        {note}
      </p>
      <div className={`bins n${screen.bins.length}`}>
        {screen.bins.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`bin ${held !== null ? 'is-ready' : ''}`}
            data-drop={b.id}
            aria-label={held !== null ? `Put ${screen.items[held]!.label} in ${b.label}` : `${b.label}`}
            onClick={() => held !== null && drop(held, b.id)}
          >
            <span className="bin-head">
              {b.art && <Picture id={b.art} size={34} />}
              {b.label}
            </span>
            <span className="bin-items">
              {screen.items.map((it, i) =>
                placed[i] === b.id ? (
                  <span key={i} className="bin-item">
                    <Picture id={it.art} size={44} />
                  </span>
                ) : null,
              )}
            </span>
          </button>
        ))}
      </div>
      <div className="tray-row" role="group" aria-label="Things to sort">
        {left.map((i) => {
          const it = screen.items[i]!;
          return (
            <Draggable
              key={i}
              className={`sort-item ${held === i ? 'is-held' : ''} ${shake === `item-${i}` ? 'shake' : ''}`}
              label={held === i ? `${it.label}, picked up` : `Pick up ${it.label}`}
              pressed={held === i}
              scroll="x"
              ghost={<Picture id={it.art} size={90} />}
              onTap={() => {
                play('tap');
                setHeld(held === i ? null : i);
              }}
              onDrop={(t) => {
                if (t) return drop(i, t);
                play('nudge');
                setNote(SORT_MISSED);
              }}
            >
              <Picture id={it.art} size={64} />
              <span className="item-name">{it.label}</span>
            </Draggable>
          );
        })}
      </div>
    </div>
  );
}

const shuffled = <T,>(list: readonly T[], seed: number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.abs(Math.sin((i + 1) * 9301 + seed * 49297)) * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  // Never leave the answer in its original order.
  return out.every((x, i) => x === list[i]) ? [...out.slice(1), out[0]!] : out;
};

export function Match({ screen, ctl }: Props<'match'>) {
  const rights = useMemo(() => shuffled(screen.pairs.map((_, i) => i), screen.pairs.length), [screen]);
  const [left, setLeft] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [shake, setShake] = useShake();
  const [note, setNote] = useState(screen.prompt);
  useEffect(() => {
    ctl.setAction({ label: 'Continue', enabled: done.length === screen.pairs.length, run: () => ctl.next() });
  }, [ctl, done.length, screen.pairs.length]);
  const pick = (r: number) => {
    if (left === null) {
      setNote('First tap something on the left.');
      return;
    }
    if (r !== left) {
      play('nudge');
      setShake(`r${r}`);
      setNote(`Not quite. ${screen.pairs[left]!.left} goes with something else.`);
      return;
    }
    play('pop');
    const next = [...done, r];
    setDone(next);
    setLeft(null);
    setNote(screen.pairs[r]!.why);
    ctl.say(screen.pairs[r]!.why);
    if (next.length === screen.pairs.length) {
      play('right');
      ctl.right(MATCH_DONE);
    }
  };
  return (
    <div className="screen">
      <Title>{screen.title}</Title>
      <p className="live-note" aria-live="polite">
        {note}
      </p>
      <div className="match">
        <div className="match-col" role="group" aria-label="Nutrients">
          {screen.pairs.map((p, i) => (
            <button key={p.left} type="button" className={`match-card ${done.includes(i) ? `is-done c${i % 5}` : ''} ${left === i ? 'is-on' : ''}`} aria-pressed={left === i} disabled={done.includes(i)} onClick={() => (play('tap'), setLeft(i))}>
              {p.leftArt && <Picture id={p.leftArt} size={46} />}
              <span>{p.left}</span>
            </button>
          ))}
        </div>
        <div className="match-col" role="group" aria-label="Jobs">
          {rights.map((i) => {
            const p = screen.pairs[i]!;
            return (
              <button key={p.right} type="button" className={`match-card ${done.includes(i) ? `is-done c${i % 5}` : ''} ${shake === `r${i}` ? 'shake' : ''}`} disabled={done.includes(i)} aria-label={left !== null ? `Match ${screen.pairs[left]!.left} with ${p.right}` : p.right} onClick={() => pick(i)}>
                {p.rightArt && <Picture id={p.rightArt} size={46} />}
                <span>{p.right}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Order({ screen, ctl }: Props<'order'>) {
  const order = useMemo(() => shuffled(screen.steps.map((_, i) => i), screen.steps.length + 3), [screen]);
  const [count, setCount] = useState(0);
  const [shake, setShake] = useShake();
  const [note, setNote] = useState(screen.prompt);
  const done = count === screen.steps.length;
  useEffect(() => {
    ctl.setAction({ label: 'Continue', enabled: done, run: () => ctl.next() });
  }, [ctl, done]);
  return (
    <div className="screen">
      <Title>{screen.title}</Title>
      <p className="live-note" aria-live="polite">
        {note}
      </p>
      <ol className="journey" aria-label="Your order so far">
        {screen.steps.map((s, i) => (
          <li key={s.label} className={i < count ? 'is-done' : ''}>
            <span className="journey-num">{i + 1}</span>
            {i < count ? (
              <>
                <Picture id={s.art} size={54} />
                <span>
                  <b>{s.label}</b> {s.text}
                </span>
              </>
            ) : (
              <span className="journey-empty">?</span>
            )}
          </li>
        ))}
      </ol>
      <div className="tray-row">
        {order.map((i) =>
          i < count ? null : (
            <button
              key={i}
              type="button"
              className={`sort-item ${shake === `s${i}` ? 'shake' : ''}`}
              onClick={() => {
                if (i !== count) {
                  play('nudge');
                  setShake(`s${i}`);
                  const nudge = count === 0 ? ORDER_FIRST : orderAfter(screen.steps[count - 1]!.label);
                  setNote(nudge);
                  ctl.say(nudge);
                  return;
                }
                play('pop');
                setCount(count + 1);
                setNote(screen.steps[i]!.text);
                ctl.say(labelled(screen.steps[i]!.label, screen.steps[i]!.text));
                if (count + 1 === screen.steps.length) {
                  play('right');
                  ctl.right(ORDER_DONE);
                }
              }}
            >
              <Picture id={screen.steps[i]!.art} size={60} />
              <span className="item-name">{screen.steps[i]!.label}</span>
            </button>
          ),
        )}
      </div>
    </div>
  );
}

function Bar({ food, value, max, unit, win }: { food: string; value: number; max: number; unit: string; win: boolean }) {
  const shown = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  return (
    <div className={`bar ${win ? 'is-win' : ''}`}>
      <span className="bar-fill" style={{ ['--h' as string]: `${max ? (value / max) * 100 : 0}%` }} />
      <span className="bar-label">
        {shown} {unit}
      </span>
      <span className="sr-only">
        {getFood(food).name}: {shown} {unit}
      </span>
    </div>
  );
}

export function Compare({ screen, ctl }: Props<'compare'>) {
  const [chosen, setChosen] = useState<number | null>(null);
  const values = screen.foods.map((f) => amount(f, screen.nutrient));
  const winner = values[0]! >= values[1]! ? 0 : 1;
  const words = NUTRIENT_WORDS[screen.nutrient];
  useEffect(() => {
    ctl.setAction(chosen === null ? { label: 'Check', enabled: false, run: () => {} } : null);
  }, [ctl, chosen]);
  const pick = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    play(i === winner ? 'right' : 'flip');
    if (i === winner) ctl.right(screen.why);
    else ctl.answer(compareMissed(screen.why));
  };
  const max = Math.max(...values);
  return (
    <div className="screen">
      <Title sub={screen.prompt}>{screen.title}</Title>
      <div className="versus">
        {screen.foods.map((f, i) => (
          <button key={f} type="button" className={`vs-card ${chosen === i ? 'is-on' : ''}`} disabled={chosen !== null} onClick={() => pick(i)} aria-label={`${getFood(f).name}${chosen !== null ? `: ${Math.round(values[i]! * 10) / 10} ${words.unit} of ${words.name}` : ''}`}>
            <FoodArt id={f} size={110} />
            <b>{getFood(f).name}</b>
            <span className="vs-serving">{servingWords(f)}</span>
            {chosen !== null && <Bar food={f} value={values[i]!} max={max} unit={words.unit} win={i === winner} />}
          </button>
        ))}
        <span className="vs-mark" aria-hidden="true">
          or
        </span>
      </div>
      {chosen !== null && <p className="source-line">Amounts per serving, from USDA FoodData Central.</p>}
    </div>
  );
}

const servingWords = (f: string) => USDA[f]?.servingLabel ?? '';

function JobLights({ food }: { food: string }) {
  const on = new Set(helpersOf(food).map((h) => h.id));
  return (
    <ul className="job-lights" aria-label={`${getFood(food).name} helps with`}>
      {HELPERS.map((h) => (
        <li key={h.id} className={on.has(h.id) ? 'is-on' : ''} style={{ ['--h' as string]: h.color }}>
          <Icon id={h.icon} size={20} />
          <span>{h.name}</span>
          <span className="sr-only">{on.has(h.id) ? ': yes' : ': a little'}</span>
        </li>
      ))}
    </ul>
  );
}

export function Jobs({ screen, ctl }: Props<'jobs'>) {
  useContinue(ctl, true);
  return (
    <div className="screen">
      <Title>{screen.title}</Title>
      <div className="jobs-pair">
        {screen.foods.map((f) => (
          <div key={f} className="jobs-card">
            <FoodArt id={f} size={96} />
            <b>{getFood(f).name}</b>
            <JobLights food={f} />
          </div>
        ))}
      </div>
      <p className="paper-note">{screen.body}</p>
    </div>
  );
}

export function Detect({ screen, ctl }: Props<'detect'>) {
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [tries, setTries] = useState(0);
  const answer = screen.foods.filter((f) => screen.jobs.every((j) => helps(f, j)));
  const check = () => {
    const ok = picked.length === answer.length && picked.every((f) => answer.includes(f));
    if (ok) {
      setChecked(true);
      ctl.right(screen.why);
      return;
    }
    const wrong = picked.find((f) => !answer.includes(f));
    const hint = detectHint(wrong);
    if (tries >= 1) {
      setChecked(true);
      setPicked(answer);
      ctl.answer(detectAnswer(screen.why, answer));
    } else {
      setTries(1);
      ctl.tryAgain(hint);
    }
  };
  useEffect(() => {
    ctl.setAction({ label: 'Check', enabled: picked.length > 0 && !checked, run: check });
  });
  const jobs = HELPERS.filter((h) => screen.jobs.includes(h.id));
  return (
    <div className="screen">
      <Title sub={screen.prompt}>{screen.title}</Title>
      <div className="detect-key">
        {jobs.map((h) => (
          <span key={h.id} className="job-chip" style={{ ['--h' as string]: h.color }}>
            <Icon id={h.icon} size={20} /> {h.name}
          </span>
        ))}
      </div>
      <div className="detect-grid" role="group" aria-label="Foods">
        {screen.foods.map((f) => {
          const on = picked.includes(f);
          const lit = checked && answer.includes(f);
          return (
            <button key={f} type="button" role="checkbox" aria-checked={on} disabled={checked} className={`detect-card ${on ? 'is-on' : ''} ${lit ? 'is-right' : ''}`} onClick={() => (play('tap'), setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f])))}>
              <FoodArt id={f} size={70} />
              <span>{getFood(f).name}</span>
              {checked && (
                <span className="detect-lights" aria-hidden="true">
                  {jobs.map((h) => (
                    <i key={h.id} className={helps(f, h.id) ? 'is-on' : ''} style={{ ['--h' as string]: h.color }}>
                      <Icon id={h.icon} size={14} />
                    </i>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PlateScreen({ screen, ctl }: Props<'plate'>) {
  const [plate, dispatch] = useReducer(plateReducer, undefined, () => makePlate());
  const ids = plate.items.map((i) => i.food);
  const covered = groupsCovered(ids);
  const served = useRef(false);
  useEffect(() => {
    ctl.setAction({
      label: 'Serve it',
      enabled: ids.length > 0,
      run: () => {
        if (covered.length >= screen.groups) {
          served.current = true;
          ctl.right(plateServed(covered));
        } else ctl.tryAgain(plateShort(covered.length));
      },
    });
  });
  return (
    <div className="screen screen-plate">
      <Title sub={screen.prompt}>{screen.title}</Title>
      <PlateBoard
        plate={plate}
        dispatch={dispatch}
        foods={screen.foods}
        max={5}
        say={(t) => ctl.say(t)}
        side={
          <div className="badge-row" aria-label="Groups on your plate">
            {GROUPS.map((g) => (
              <GroupBadge key={g} group={g} on={covered.includes(g)} size={40} name={false} />
            ))}
          </div>
        }
        footer={<span className="tools-hint">{ids.length ? 'Tap a food on the plate to change it.' : 'Tap foods to add them.'}</span>}
      />
    </div>
  );
}

export const SCREENS = { ranges: Ranges, examples: Examples, read: Read, learn: Learn, reveal: Reveal, choose: Choose, sort: Sort, match: Match, order: Order, compare: Compare, jobs: Jobs, detect: Detect, plate: PlateScreen, 'plate-groups': PlateGroups, body: BodyMap, digestion: Digestion, glucose: GlucoseFlow, protein: ProteinBuild, chart: Chart, label: NutritionLabel, oxygen: Oxygen, bone: Bone, origin: Origin, steps: Steps, flavor: Flavor } as const;
