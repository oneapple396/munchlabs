import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { play } from '../audio/sound';
import { Buddy } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { getFood, GROUP_INFO, groupsCovered, listWords } from '../foods/foods';
import { amount, HELPERS, helps, helpersOf, NUTRIENT_WORDS } from '../foods/helpers';
import { GROUPS } from '../foods/types';
import { makePlate, plateReducer } from '../plate/model';
import { PlateBoard } from '../plate/PlateBoard';
import { Draggable } from '../ui/drag';
import { GroupBadge } from '../ui/ui';
import type { Screen } from './types';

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
                  if (!isOpen) setOpen([...open, i]);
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
                if (!isOpen) setOpen([...open, i]);
                ctl.say(`${c.label}. ${c.text}`);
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
  const [picked, setPicked] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [locked, setLocked] = useState(false);
  const right = screen.choices.map((c, i) => (c.correct ? i : -1)).filter((i) => i >= 0);
  const check = () => {
    const ok = picked.length === right.length && picked.every((i) => right.includes(i));
    if (ok) {
      setLocked(true);
      ctl.right(screen.multi ? screen.choices.filter((c) => c.correct).length === screen.choices.length ? `All of them! ${screen.choices.map((c) => c.why).join(' ')}` : right.map((i) => screen.choices[i]!.why).join(' ') : screen.choices[picked[0]!]!.why);
      return;
    }
    const wrong = picked.filter((i) => !right.includes(i));
    const missing = right.filter((i) => !picked.includes(i));
    const hint = wrong.length ? screen.choices[wrong[0]!]!.why : `Nearly! There ${missing.length === 1 ? 'is one more' : 'are more'} to find.`;
    if (tries >= 1) {
      setLocked(true);
      setPicked(right);
      ctl.answer(`${hint} The answer: ${listWords(right.map((i) => screen.choices[i]!.label))}.`);
    } else {
      setTries(tries + 1);
      ctl.tryAgain(hint);
    }
  };
  useEffect(() => {
    ctl.setAction({ label: 'Check', enabled: picked.length > 0 && !locked, run: check });
  });
  return (
    <div className="screen">
      <Title sub={screen.prompt}>{screen.title}</Title>
      {screen.art && (
        <div className="hero-art small">
          <Picture id={screen.art} size={130} />
        </div>
      )}
      <div className={`choices n${screen.choices.length}`} role={screen.multi ? 'group' : 'radiogroup'} aria-label={screen.title}>
        {screen.choices.map((c, i) => {
          const on = picked.includes(i);
          return (
            <button
              key={c.label}
              type="button"
              role={screen.multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              disabled={locked}
              className={`choice ${on ? 'is-on' : ''} ${locked && c.correct ? 'is-right' : ''}`}
              onClick={() => {
                play('tap');
                setPicked(screen.multi ? (on ? picked.filter((x) => x !== i) : [...picked, i]) : [i]);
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
      setNote(`Not that one. ${item.why}`);
      ctl.say(`Not that one. ${item.why}`);
      return;
    }
    play('pop');
    const next = { ...placed, [i]: bin };
    setPlaced(next);
    setNote(item.why);
    ctl.say(item.why);
    if (Object.keys(next).length === screen.items.length) {
      play('right');
      ctl.right('You sorted them all!');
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
              onDrop={(t) => t && drop(i, t)}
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
      ctl.right('All matched!');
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
                  setNote(count === 0 ? 'Not yet! What happens first, when food goes in?' : `Not yet. What comes after the ${screen.steps[count - 1]!.label.toLowerCase()}?`);
                  return;
                }
                play('pop');
                setCount(count + 1);
                setNote(screen.steps[i]!.text);
                ctl.say(`${screen.steps[i]!.label}. ${screen.steps[i]!.text}`);
                if (count + 1 === screen.steps.length) {
                  play('right');
                  ctl.right('That’s the journey your food takes!');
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
      <span className="bar-fill" style={{ ['--h' as string]: `${max ? Math.max(3, (value / max) * 100) : 3}%` }} />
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
    else ctl.answer(`Good guess! The bars show it. ${screen.why}`);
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

import { USDA } from '../foods/usda.generated';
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

export function Explore({ screen, ctl }: Props<'explore'>) {
  const [seen, setSeen] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  useContinue(ctl, seen.length >= screen.need, seen.length >= screen.need ? 'Continue' : `Find ${screen.need - seen.length} more`);
  return (
    <div className="screen">
      <Title sub={screen.prompt}>{screen.title}</Title>
      <div className="explore">
        <div className="explore-body">
          <Buddy mood={open === null ? 'happy' : 'wow'} pose="wave" size="100%" scarf={false} />
          {screen.spots.map((s, i) => (
            <button
              key={s.label}
              type="button"
              className={`spot ${seen.includes(i) ? 'is-seen' : ''} ${open === i ? 'is-open' : ''}`}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              aria-label={s.label}
              onClick={() => {
                play('pop');
                setOpen(i);
                if (!seen.includes(i)) setSeen([...seen, i]);
                ctl.say(s.text);
              }}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="explore-card" aria-live="polite">
          {open === null ? (
            <p className="explore-empty">Tap a glowing spot!</p>
          ) : (
            <>
              <Picture id={screen.spots[open]!.art} size={70} />
              <b>{screen.spots[open]!.label}</b>
              <span>{screen.spots[open]!.text}</span>
            </>
          )}
          <span className="explore-count">
            {seen.length} of {screen.spots.length} found
          </span>
        </div>
      </div>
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
    const hint = wrong ? `${getFood(wrong).name} has only a little of that. Look again!` : 'There are more to find!';
    if (tries >= 1) {
      setChecked(true);
      setPicked(answer);
      ctl.answer(`${screen.why} (${listWords(answer.map((f) => getFood(f).name))})`);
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
            <button key={f} type="button" role="checkbox" aria-checked={on} disabled={checked} className={`detect-card ${on ? 'is-on' : ''} ${lit ? 'is-right' : ''}`} onClick={() => (play('tap'), setPicked(on ? picked.filter((x) => x !== f) : [...picked, f]))}>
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

export function Assemble({ screen, ctl }: Props<'assemble'>) {
  const [built, setBuilt] = useState<number[]>([]);
  const done = built.length === screen.parts.length;
  useContinue(ctl, done);
  useEffect(() => {
    if (done) {
      play('complete');
      ctl.say(`${screen.result.title} ${screen.result.text}`);
    }
  }, [done, ctl, screen.result]);
  return (
    <div className="screen">
      <Title sub={screen.prompt}>{screen.title}</Title>
      <div className={`chain ${done ? 'is-done' : ''}`} aria-label={`${built.length} of ${screen.parts.length} pieces linked`}>
        {screen.parts.map((p, i) => (
          <span key={i} className={`chain-slot ${built.includes(i) ? 'is-full' : ''}`}>
            {built.includes(i) && <Picture id={p.art} size={54} />}
          </span>
        ))}
      </div>
      {done ? (
        <div className="assemble-result">
          <Picture id={screen.result.art} size={110} />
          <b>{screen.result.title}</b>
          <span>{screen.result.text}</span>
        </div>
      ) : (
        <div className="tray-row">
          {screen.parts.map((p, i) =>
            built.includes(i) ? null : (
              <button key={i} type="button" className="bead-btn" aria-label={`Add ${p.label} ${i + 1}`} onClick={() => (play('pop'), setBuilt([...built, i]))}>
                <Picture id={p.art} size={60} />
              </button>
            ),
          )}
        </div>
      )}
      <p className="metaphor">
        <Icon id="info" size={18} /> {screen.note}
      </p>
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
          ctl.right(`${listWords(covered.map((g) => GROUP_INFO[g].name.toLowerCase()))}. What a team!`);
        } else ctl.tryAgain(`That plate has ${covered.length} ${covered.length === 1 ? 'group' : 'groups'}. Try adding a food from another group.`);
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

export const SCREENS = { learn: Learn, reveal: Reveal, choose: Choose, sort: Sort, match: Match, order: Order, compare: Compare, jobs: Jobs, explore: Explore, detect: Detect, assemble: Assemble, plate: PlateScreen } as const;
