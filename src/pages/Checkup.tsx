import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { href } from '../app/router';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { CHECKUP, GUIDE_PLATE, PLATE_GROUPS, WATER_GOAL, WATER_MAX, type PickQuestion } from '../checkup/questions';
import { EVEN_PLATE, eatMoreWords, findings, localResult, type Answers, type CheckupResult } from '../checkup/result';
import { kidRecipes } from '../kitchen/kidKitchen';
import { remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { narrator } from '../narration/narration';
import { Button } from '../ui/ui';
import { HearIt } from '../ui/voice';
import { RecipeCard } from './Kitchen';
import { useFirstName, withName } from '../profile/name';

/**
 * Pip's Food Check-up: ten questions about how a child usually eats and drinks. Eight are picture grids of about
 * twenty foods ("tap all you have"), one is a plate the child drags into food-group slices, and one counts cups of
 * water. Fixed rules (src/checkup/result.js) find what is going well and the food groups to eat more of; the site's
 * server (api/checkup.js) asks an AI to write them up for this child and pick two Kitchen recipes that fit. It never
 * says anything is wrong. Nothing is typed or saved; if the AI can't be reached, ready-made words are shown.
 */
export const CHECKUP_API = '/api/checkup';

export async function fetchCheckup(answers: Answers, fetcher: typeof fetch = fetch): Promise<CheckupResult | null> {
  try {
    const res = await fetcher(CHECKUP_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers }), signal: AbortSignal.timeout(45_000) });
    if (!res.ok) return null;
    const r = (await res.json()) as CheckupResult;
    return r && Array.isArray(r.levelUps) && Array.isArray(r.recipes) ? r : null;
  } catch {
    return null;
  }
}

const COLORS = ['#58cc02', '#4b6bfb', '#ff9600', '#a560f2', '#ff4b8b', '#00b8c4'];
const blank = (): Answers => ({ picks: {}, plate: { ...EVEN_PLATE }, water: 4 });

export function Checkup() {
  // Its answers are read in the site's voice, made by the site's server: get it ready now.
  useEffect(() => narrator.warmUp(), []);
  const name = useFirstName();
  const [step, setStep] = useState(-1); // -1: start; 0–9: questions; 10: thinking; 11: result
  const [answers, setAnswers] = useState<Answers>(blank);
  const [result, setResult] = useState<CheckupResult | null>(null);
  const [ai, setAi] = useState(true);
  const N = CHECKUP.length;
  useEffect(() => () => narrator.stop(), []);
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [step]);

  const finish = async () => {
    setStep(N);
    const r = remoteKitchenEnabled() ? await fetchCheckup(answers) : null;
    setAi(!!r);
    setResult(r ?? localResult(answers));
    setStep(N + 1);
    play('complete');
  };
  const next = () => {
    play('tap');
    if (step === N - 1) void finish();
    else setStep(step + 1);
  };

  const head = (
    <header className="quest-head">
      <Pip expression={step === N ? 'think' : step > N ? 'celebrate' : 'curious'} motion={step === N ? 'think' : 'idle'} size={84} />
      <div>
        <span className="game-tile-tag">AI tips, just for you</span>
        <h1>Pip’s Food Check-up</h1>
      </div>
    </header>
  );

  if (step === -1)
    return (
      <main className="quest checkup">
        {head}
        <section className="checkup-start">
          <h2>How do you fuel your body{withName(name)}?</h2>
          <p>Answer 10 questions about what you usually eat and drink. You’ll tap foods, build your plate and count your water. Then Pip’s AI finds your food superpowers, tells you what your body would love more of, and picks recipes to cook with a grown-up.</p>
          <p className="checkup-promise">
            <Icon id="check" size={18} /> This isn’t a quiz. Just tap what’s true for you!
          </p>
          <Button tone="mint" big iconAfter="next" onClick={() => (play('tap'), setStep(0))}>
            Start my check-up
          </Button>
        </section>
        <CheckupNote />
      </main>
    );

  if (step < N) {
    const q = CHECKUP[step]!;
    const picked = q.kind === 'pick' ? (answers.picks[q.id] ?? []) : [];
    const ready = q.kind !== 'pick' || picked.length > 0;
    return (
      <main className="quest checkup">
        {head}
        <ol className="quest-dots" aria-label={`Question ${step + 1} of ${N}`}>
          {CHECKUP.map((_, i) => (
            <li key={i} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} />
          ))}
        </ol>
        <section className="quest-scene checkup-q" key={step}>
          <div>
            <p className="quest-step">
              Question {step + 1} of {N}
            </p>
            <h2>{q.ask}</h2>
            <p className="checkup-hint">{q.hint}</p>
          </div>
        </section>
        {q.kind === 'pick' && <PickStep q={q} picked={picked} onChange={(ids) => setAnswers({ ...answers, picks: { ...answers.picks, [q.id]: ids } })} />}
        {q.kind === 'plate' && <PlateStep plate={answers.plate} onChange={(plate) => setAnswers({ ...answers, plate })} />}
        {q.kind === 'water' && <WaterStep cups={answers.water} onChange={(water) => setAnswers({ ...answers, water })} />}
        <div className="quest-nav checkup-nav">
          {step > 0 ? (
            <Button tone="plain" icon="back" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          {q.kind === 'pick' && <span className="checkup-count">{picked.length ? `${picked.length} tapped` : 'Tap at least one'}</span>}
          <Button tone="mint" big iconAfter="next" disabled={!ready} onClick={next}>
            {step === N - 1 ? 'See my results' : 'Next'}
          </Button>
        </div>
      </main>
    );
  }

  if (!result || step === N)
    return (
      <main className="quest checkup">
        {head}
        <div className="quest-loading" role="status">
          <span className="quest-loading-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p>Pip is looking at your answers…</p>
        </div>
      </main>
    );

  const { levelUps } = findings(answers);
  const recipes = result.recipes.map((r) => ({ ...r, recipe: kidRecipes().find((k) => k.id === r.id) })).filter((r) => r.recipe);
  const more = levelUps[0] === 'explore' ? '' : `Eat more ${eatMoreWords(levelUps)}.`;
  const read = `${result.headline} ${more} ${result.strengths.map((s) => `${s.title}. ${s.text}`).join(' ')} ${result.levelUps.map((l) => `${l.title}. ${l.tip} ${l.why}`).join(' ')} ${result.cheer}`;
  return (
    <main className="quest checkup">
      {head}
      <section className="quest-badge">
        <p className="quest-badge-label">{name ? `${name}’s check-up results` : 'Your check-up results'}</p>
        <h2>{result.headline}</h2>
        {more && (
          <p className="checkup-more">
            <Icon id="grow" size={22} /> {more}
          </p>
        )}
        <HearIt text={read} />
      </section>
      <section className="checkup-group">
        <h3>
          <Icon id="bolt" size={24} /> Your plate and Pip’s guide plate
        </h3>
        <div className="checkup-compare">
          <figure>
            <Plate plate={answers.plate} size={190} />
            <figcaption>Your plate</figcaption>
          </figure>
          <figure>
            <Plate plate={GUIDE_PLATE} size={190} />
            <figcaption>Pip’s guide plate</figcaption>
          </figure>
          <ul className="checkup-bars" aria-label="Your plate next to Pip’s guide plate">
            {PLATE_GROUPS.map((g) => {
              const you = answers.plate[g.id] ?? 0;
              const guide = GUIDE_PLATE[g.id as keyof typeof GUIDE_PLATE];
              return (
                <li key={g.id} style={{ ['--g' as string]: g.color }}>
                  <span className="checkup-bar-name">
                    {g.icon} {g.label}
                  </span>
                  <span className="checkup-bar-track">
                    <i style={{ width: `${you * 2}%` }} />
                    <b style={{ left: `${guide * 2}%` }} title={`Guide: ${guide}%`} />
                  </span>
                  <span className="checkup-bar-num">
                    {you}% <small>guide {guide}%</small>
                  </span>
                </li>
              );
            })}
            <li style={{ ['--g' as string]: '#1cb0f6' }}>
              <span className="checkup-bar-name">💧 Water</span>
              <span className="checkup-bar-track">
                <i style={{ width: `${(answers.water / WATER_MAX) * 100}%` }} />
                <b style={{ left: `${(WATER_GOAL / WATER_MAX) * 100}%` }} />
              </span>
              <span className="checkup-bar-num">
                {answers.water} cups <small>guide {WATER_GOAL}</small>
              </span>
            </li>
          </ul>
        </div>
      </section>
      <section className="checkup-group">
        <h3>
          <Icon id="star" size={24} /> Your food superpowers
        </h3>
        <div className="checkup-cards">
          {result.strengths.map((s) => (
            <article key={s.title} className="checkup-card is-power">
              <b>{s.title}</b>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="checkup-group">
        <h3>
          <Icon id="next" size={24} /> What your body would love more of
        </h3>
        <div className="checkup-cards">
          {result.levelUps.map((l, i) => (
            <article key={l.title} className="checkup-card is-level">
              <span className="checkup-num">{i + 1}</span>
              <b>{l.title}</b>
              <p className="checkup-tip">{l.tip}</p>
              <p>{l.why}</p>
            </article>
          ))}
        </div>
      </section>
      {recipes.length > 0 && (
        <section className="checkup-group">
          <h3>
            <Icon id="pot" size={24} /> Cook these with a grown-up
          </h3>
          <ul className="checkup-recipes">
            {recipes.map((r) => (
              <li key={r.id}>
                <p>{r.why}</p>
                <RecipeCard r={r.recipe!} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="checkup-cheer">{result.cheer}</p>
      <div className="quest-nav">
        <Button
          tone="violet"
          big
          icon="replay"
          onClick={() => {
            setAnswers(blank());
            setResult(null);
            setStep(-1);
          }}
        >
          Do the check-up again
        </Button>
        <Button tone="plain" big href={href.kitchen()}>
          Go to the Kitchen
        </Button>
      </div>
      <CheckupNote ai={ai} />
    </main>
  );
}

/** About twenty foods to tap; "None of these" (or skipping breakfast) clears the rest, and the rest clear it. */
function PickStep({ q, picked, onChange }: { q: PickQuestion; picked: string[]; onChange: (ids: string[]) => void }) {
  return (
    <div className="checkup-picks" role="group" aria-label={q.ask}>
      {q.choices.map((c, i) => {
        const on = picked.includes(c.id);
        return (
          <button
            key={c.id}
            type="button"
            className={`checkup-pick ${on ? 'is-on' : ''} ${c.g === 'none' ? 'is-none' : ''}`}
            style={{ ['--c' as string]: COLORS[i % COLORS.length] }}
            aria-pressed={on}
            onClick={() => {
              play(on ? 'tap' : 'pop');
              if (on) onChange(picked.filter((x) => x !== c.id));
              else if (c.g === 'none') onChange([c.id]);
              else onChange([...picked.filter((x) => q.choices.find((y) => y.id === x)?.g !== 'none'), c.id]);
            }}
          >
            <span className="checkup-pick-icon" aria-hidden="true">
              {c.icon}
            </span>
            <span className="checkup-pick-label">{c.label}</span>
            {on && (
              <span className="checkup-pick-tick" aria-hidden="true">
                <Icon id="check" size={14} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

const TAU = Math.PI * 2;
const point = (pct: number, r: number, c = 120) => [c + r * Math.sin((pct / 100) * TAU), c - r * Math.cos((pct / 100) * TAU)] as const;
function slice(from: number, to: number, r: number) {
  if (to - from >= 99.99) return `M120 ${120 - r} A${r} ${r} 0 1 1 119.99 ${120 - r} Z`;
  const [x1, y1] = point(from, r);
  const [x2, y2] = point(to, r);
  return `M120 120 L${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${to - from > 50 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

/** A plate cut into the five food-group slices. With `onDrag`, the edges between slices have handles to drag. */
function Plate({ plate, size = 240, onHandle }: { plate: Record<string, number>; size?: number; onHandle?: (k: number, e: ReactPointerEvent<SVGCircleElement>) => void }) {
  let at = 0;
  const cuts: number[] = [];
  const slices = PLATE_GROUPS.map((g) => {
    const v = plate[g.id] ?? 0;
    const s = { g, from: at, to: at + v, v };
    at += v;
    cuts.push(at);
    return s;
  });
  return (
    <svg className="checkup-plate" viewBox="0 0 240 240" width={size} height={size} aria-hidden="true">
      <circle cx="120" cy="124" r="116" fill="rgba(43,35,80,.12)" />
      <circle cx="120" cy="120" r="116" fill="#fff" stroke="#e6dcc8" strokeWidth="3" />
      {slices.map((s) => s.v > 0 && <path key={s.g.id} d={slice(s.from, s.to, 100)} fill={s.g.color} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />)}
      <circle cx="120" cy="120" r="100" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="6" />
      {slices.map((s) => {
        if (s.v < 7) return null;
        const [x, y] = point((s.from + s.to) / 2, 62);
        return (
          <g key={`t${s.g.id}`} className="checkup-plate-label">
            <text x={x} y={y - 4} textAnchor="middle" fontSize="22">
              {s.g.icon}
            </text>
            <text x={x} y={y + 18} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
              {s.v}%
            </text>
          </g>
        );
      })}
      {onHandle &&
        cuts.slice(0, -1).map((cut, k) => {
          const [x, y] = point(cut, 100);
          return <circle key={`h${k}`} className="checkup-handle" cx={x} cy={y} r="13" onPointerDown={(e) => onHandle(k, e)} />;
        })}
    </svg>
  );
}

const STEP = 5;
const roundTo = (n: number) => Math.round(n / STEP) * STEP;

/** The plate question: drag the edges between slices, or use + and − beside each food group. */
function PlateStep({ plate, onChange }: { plate: Record<string, number>; onChange: (p: Record<string, number>) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const ids = PLATE_GROUPS.map((g) => g.id);
  const cuts = () => {
    let at = 0;
    return ids.map((id) => (at += plate[id] ?? 0));
  };
  const fromCuts = (c: number[]) => Object.fromEntries(ids.map((id, i) => [id, c[i]! - (i ? c[i - 1]! : 0)]));

  const move = (e: PointerEvent | ReactPointerEvent) => {
    let k = drag.current;
    const svg = box.current?.querySelector('svg');
    if (k === null || !svg) return;
    const r = svg.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    let pct = ((Math.atan2(x, -y) / TAU) * 100 + 100) % 100;
    const c = cuts();
    // When a slice is empty its two dots sit on top of each other: move the one on the side the finger goes.
    const at = c[k]!;
    const same = c.slice(0, -1).flatMap((v, i) => (v === at ? [i] : []));
    if (same.length > 1) drag.current = k = pct < at && at - pct < 50 ? same[0]! : same.at(-1)!;
    const lo = k ? c[k - 1]! : 0;
    const hi = c[k + 1]!;
    // Near the top, the pointer can jump from 99% to 1%: keep it on the side it came from.
    if (pct < lo - 25 && hi === 100) pct = 100;
    pct = Math.min(hi, Math.max(lo, roundTo(pct)));
    if (pct !== c[k]) {
      c[k] = pct;
      onChange(fromCuts(c));
    }
  };
  useEffect(() => {
    const up = () => (drag.current = null);
    const mv = (e: PointerEvent) => drag.current !== null && move(e);
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
    };
  });

  const nudge = (i: number, d: number) => {
    const p = { ...plate };
    const id = ids[i]!;
    if (d > 0) {
      // Take from the biggest other slice.
      const donor = ids.filter((x) => x !== id && (p[x] ?? 0) >= STEP).sort((a, b) => (p[b] ?? 0) - (p[a] ?? 0))[0];
      if (!donor) return;
      p[donor] = (p[donor] ?? 0) - STEP;
      p[id] = (p[id] ?? 0) + STEP;
    } else {
      if ((p[id] ?? 0) < STEP) return;
      // Give to the smallest other slice.
      const to = ids.filter((x) => x !== id).sort((a, b) => (p[a] ?? 0) - (p[b] ?? 0))[0]!;
      p[id] = (p[id] ?? 0) - STEP;
      p[to] = (p[to] ?? 0) + STEP;
    }
    play('tap');
    onChange(p);
  };

  return (
    <div className="checkup-plate-step">
      <div className="checkup-plate-box" ref={box}>
        <Plate
          plate={plate}
          size={280}
          onHandle={(k, e) => {
            e.preventDefault();
            drag.current = k;
            play('pop');
          }}
        />
      </div>
      <ul className="checkup-plate-list">
        {PLATE_GROUPS.map((g, i) => (
          <li key={g.id} style={{ ['--g' as string]: g.color }}>
            <span className="checkup-plate-swatch" aria-hidden="true">
              {g.icon}
            </span>
            <b>{g.label}</b>
            <button type="button" className="checkup-step-btn" aria-label={`Less ${g.label}`} onClick={() => nudge(i, -1)} disabled={(plate[g.id] ?? 0) < STEP}>
              −
            </button>
            <output aria-live="polite">{plate[g.id] ?? 0}%</output>
            <button type="button" className="checkup-step-btn" aria-label={`More ${g.label}`} onClick={() => nudge(i, 1)} disabled={(plate[g.id] ?? 0) >= 100}>
              +
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The water question: a slider and a row of glasses that fill up. */
function WaterStep({ cups, onChange }: { cups: number; onChange: (n: number) => void }) {
  return (
    <div className="checkup-water">
      <div className="checkup-glasses">
        {Array.from({ length: WATER_MAX }, (_, i) => (
          <button key={i} type="button" className={`checkup-glass ${i < cups ? 'is-full' : ''}`} aria-label={`${i + 1} ${i ? 'cups' : 'cup'}`} onClick={() => (play('pop'), onChange(i + 1 === cups ? i : i + 1))}>
            <svg viewBox="0 0 40 56" aria-hidden="true">
              <path d="M5 4h30l-4 46a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z" fill="#eaf7ff" stroke="#1cb0f6" strokeWidth="3" strokeLinejoin="round" />
              <path className="checkup-glass-water" d="M7.4 18h25.2l-2.9 32a3 3 0 0 1-3 3H13.3a3 3 0 0 1-3-3z" fill="#1cb0f6" />
            </svg>
          </button>
        ))}
      </div>
      <label className="checkup-water-slider">
        <span className="sr-only">Cups of water a day</span>
        <input type="range" min={0} max={WATER_MAX} step={1} value={cups} onChange={(e) => onChange(Number(e.target.value))} />
      </label>
      <p className="checkup-water-num">
        <b>{cups}</b> {cups === 1 ? 'cup' : 'cups'} a day{cups === WATER_MAX ? ' or more' : ''}
      </p>
    </div>
  );
}

function CheckupNote({ ai = true }: { ai?: boolean }) {
  return (
    <p className="quest-note">
      {ai ? 'This is a fun food game, not a doctor’s check-up. An AI writes your tips from your answers and can make mistakes. Nothing you tap is saved.' : 'The AI isn’t available right now, so Pip used its ready-made tips.'}{' '}
      <a href={href.arcade}>Back to the Arcade</a>
    </p>
  );
}
