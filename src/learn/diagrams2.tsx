import { useEffect, useRef, useState, type ReactNode } from 'react';
import { chartGuess, trailText } from './speech';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { getFood } from '../foods/foods';
import { NUTRIENT_WORDS, type NutrientKey } from '../foods/helpers';
import { USDA } from '../foods/usda.generated';
import { prefersReducedMotion } from '../ui/ui';
import type { Controller } from './screens';
import type { Screen } from './types';

type Props<K extends Screen['kind']> = { screen: Extract<Screen, { kind: K }>; ctl: Controller };

const Head = ({ title, sub }: { title: string; sub?: string }) => (
  <header className="screen-head">
    <h1 tabIndex={-1} className="screen-title">
      {title}
    </h1>
    {sub && <p className="screen-sub">{sub}</p>}
  </header>
);

function useTimeline() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (steps: [number, () => void][]) => {
    timers.current.forEach(clearTimeout);
    let t = 0;
    timers.current = steps.map(([ms, fn]) => {
      t += prefersReducedMotion() ? Math.min(ms, 120) : ms;
      return window.setTimeout(fn, t);
    });
  };
}

/* ------------------------------------------------------------------ Data chart */

/** The exact value shown for a food. `percent` turns grams per 100 g into percent by weight (only for water). */
export function chartValue(food: string, nutrient: NutrientKey, basis: 'serving' | '100g'): number | null {
  const r = USDA[food];
  if (!r) return null;
  return basis === 'serving' ? r.perServing[nutrient] : r.per100g[nutrient];
}
const fmt = (v: number) => (v >= 100 ? Math.round(v).toString() : v >= 10 ? (Math.round(v * 10) / 10).toString() : (Math.round(v * 10) / 10).toString());
/** A tidy top for the scale: 1, 2 or 5 times a power of ten. */
const niceMax = (v: number) => {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v)!;
};

export function Chart({ screen, ctl }: Props<'chart'>) {
  const [guess, setGuess] = useState<string | null>(screen.guess ? null : 'none');
  const shown = guess !== null;
  const values = screen.foods.map((f) => chartValue(f, screen.nutrient, screen.basis) ?? 0);
  const top = niceMax(Math.max(...values));
  const winner = screen.foods[values.indexOf(Math.max(...values))]!;
  const unit = screen.nutrient === 'water' && screen.basis === '100g' ? '%' : NUTRIENT_WORDS[screen.nutrient].unit;
  const word = NUTRIENT_WORDS[screen.nutrient].name;
  useEffect(() => {
    ctl.setAction(shown ? { label: 'Continue', enabled: true, run: () => ctl.next() } : { label: 'Pick your guess', enabled: false, run: () => {} });
  }, [ctl, shown]);
  const pick = (f: string) => {
    if (shown) return;
    setGuess(f);
    ctl.note(f === winner, true);
    play(f === winner ? 'right' : 'flip');
    ctl.say(chartGuess(f === winner, screen.why));
  };
  const ticks = [0, top / 4, top / 2, (3 * top) / 4, top];
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <figure className="chart" aria-label={`${word} ${screen.basis === '100g' ? 'per 100 grams' : 'per serving'}`}>
        <div className="chart-plot">
          <div className="chart-axis" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>
                {fmt(t)}
                {unit === '%' ? '%' : ''}
              </span>
            ))}
          </div>
          <div className="chart-bars">
            {/* Gridlines share the bars' exact height, so every line sits where its number says. */}
            <span className="chart-gridlayer" aria-hidden="true">
              {ticks.map((t) => (
                <i key={t} className={`chart-grid ${t === 0 ? 'is-zero' : ''}`} style={{ bottom: `${(t / top) * 100}%` }} />
              ))}
            </span>
            {screen.foods.map((f, i) => {
              const v = values[i]!;
              const tag = screen.tags?.[f];
              return (
                <button key={f} type="button" className={`chart-col ${guess === f ? 'is-guess' : ''} ${shown && f === winner ? 'is-top' : ''}`} disabled={shown} onClick={() => pick(f)} aria-label={shown ? `${getFood(f).name}: ${fmt(v)} ${unit}` : `Guess ${getFood(f).name}`}>
                  <span className="chart-bar-wrap">
                    <span className="chart-bar" style={{ height: shown ? `${(v / top) * 100}%` : '0%', transitionDelay: `${i * 90}ms` }} />
                    {shown && (
                      <span className="chart-value" style={{ bottom: `calc(${(v / top) * 100}% + 4px)` }}>
                        {fmt(v)} {unit}
                      </span>
                    )}
                  </span>
                  <FoodArt id={f} size={46} />
                  <span className="chart-name">{getFood(f).name}</span>
                  {shown && tag && <span className="chart-tag">{tag}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <figcaption className="chart-caption">
          {screen.nutrient === 'water' && screen.basis === '100g'
            ? 'Water as a percent of each food’s weight. '
            : `${word[0]!.toUpperCase()}${word.slice(1)} in ${unit === 'g' ? 'grams' : unit === 'mg' ? 'milligrams' : 'micrograms'} ${screen.basis === '100g' ? 'per 100 grams of food, so every food is compared at the same weight' : 'per serving'}. `}
          Data: USDA FoodData Central.
          {screen.basis === 'serving' && (
            <span className="chart-servings">
              {' '}
              Servings: {screen.foods.map((f) => `${getFood(f).name.toLowerCase()} ${USDA[f]!.servingLabel}`).join('; ')}.
            </span>
          )}
        </figcaption>
      </figure>
      {!shown && <p className="chart-hint">{screen.guess}</p>}
      {shown && screen.guess && <p className="paper-note small">{screen.why}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Nutrition Facts label */

const LABEL_DV: Partial<Record<NutrientKey, number>> = { fat: 78, saturatedFat: 20, sodium: 2300, carbs: 275, fiber: 28, protein: 50, vitaminD: 20, calcium: 1300, iron: 18, potassium: 4700 };
const ROWS: { key: NutrientKey; label: string; indent?: boolean; bold?: boolean }[] = [
  { key: 'fat', label: 'Total Fat', bold: true },
  { key: 'saturatedFat', label: 'Saturated Fat', indent: true },
  { key: 'sodium', label: 'Sodium', bold: true },
  { key: 'carbs', label: 'Total Carbohydrate', bold: true },
  { key: 'fiber', label: 'Dietary Fiber', indent: true },
  { key: 'totalSugars', label: 'Total Sugars', indent: true },
  { key: 'protein', label: 'Protein', bold: true },
  { key: 'vitaminD', label: 'Vitamin D' },
  { key: 'calcium', label: 'Calcium' },
  { key: 'iron', label: 'Iron' },
  { key: 'potassium', label: 'Potassium' },
];
export const percentDV = (key: NutrientKey, value: number) => (LABEL_DV[key] ? Math.round((value / LABEL_DV[key]!) * 100) : null);

export function NutritionLabel({ screen, ctl }: Props<'label'>) {
  const r = USDA[screen.food]!;
  const [open, setOpen] = useState<string[]>([]);
  const need = screen.spots.map((s) => s.id);
  const done = need.every((id) => open.includes(id));
  useEffect(() => {
    ctl.setAction({ label: done ? 'Continue' : `Tap ${need.filter((n) => !open.includes(n)).length} more`, enabled: done, run: () => ctl.next() });
  }, [ctl, done, need, open]);
  const tap = (id: string) => {
    play('flip');
    setOpen((o) => (o.includes(id) ? o : [...o, id]));
    const s = screen.spots.find((x) => x.id === id);
    if (s) ctl.say(s.text);
  };
  const spot = (id: string) => screen.spots.find((s) => s.id === id);
  const row = (id: string, children: ReactNode, cls = '') => {
    const s = spot(id);
    if (!s) return <div className={`nf-row ${cls}`}>{children}</div>;
    return (
      <button type="button" className={`nf-row is-spot ${cls} ${open.includes(id) ? 'is-open' : ''}`} onClick={() => tap(id)} aria-expanded={open.includes(id)}>
        {children}
        {open.includes(id) && <span className="nf-explain">{s.text}</span>}
      </button>
    );
  };
  const amountText = (key: NutrientKey) => {
    const v = r.perServing[key];
    if (v === null) return 'not reported';
    const u = NUTRIENT_WORDS[key].unit;
    return `${v >= 10 ? Math.round(v) : Math.round(v * 10) / 10}${u}`;
  };
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="nf-wrap">
        <div className="nf" aria-label={`Nutrition Facts for ${getFood(screen.food).name}`}>
          <div className="nf-food">
            <FoodArt id={screen.food} size={54} />
            <b>{getFood(screen.food).name}</b>
          </div>
          <h2 className="nf-title">Nutrition Facts</h2>
          {row(
            'serving',
            <>
              <span>Serving size</span>
              <b>
                {r.servingLabel} ({Math.round(r.servingGrams)}g)
              </b>
            </>,
            'nf-serving',
          )}
          <div className="nf-thick" />
          <div className="nf-row nf-note">Calories are on real labels. This one leaves them out to focus on nutrients.</div>
          {row(
            'dv',
            <>
              <span />
              <b>% Daily Value*</b>
            </>,
            'nf-dvhead',
          )}
          {ROWS.map((x) => {
            const v = r.perServing[x.key];
            const pct = v === null ? null : percentDV(x.key, v);
            return (
              <div key={x.key} className={x.indent ? 'nf-indent' : ''}>
                {row(
                  x.key,
                  <>
                    <span>
                      {x.bold ? <b>{x.label}</b> : x.label} {amountText(x.key)}
                    </span>
                    <b>{pct === null ? '' : `${pct}%`}</b>
                  </>,
                  x.key === 'protein' ? 'nf-thickbelow' : '',
                )}
              </div>
            );
          })}
          <p className="nf-foot">* The % Daily Value tells you how much a nutrient in one serving adds to a whole day’s amount, using the FDA Daily Values. Numbers from USDA FoodData Central, rounded.</p>
        </div>
        <p className="nf-guide">
          <Icon id="info" size={18} /> {screen.guide}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Oxygen transport */

export function Oxygen({ screen, ctl }: Props<'oxygen'>) {
  const [stage, setStage] = useState(0);
  const run = useTimeline();
  const [ironOn, setIronOn] = useState(false);
  useEffect(() => {
    ctl.setAction(stage === 4 && ironOn ? { label: 'Continue', enabled: true, run: () => ctl.next() } : stage === 0 ? { label: 'Breathe in', enabled: true, run: go } : { label: stage === 4 ? 'Tap a red blood cell' : 'Watch…', enabled: false, run: () => {} });
  });
  function go() {
    play('whoosh');
    setStage(1);
    ctl.say(screen.steps[0]!);
    run([
      [1300, () => (setStage(2), ctl.say(screen.steps[1]!))],
      [1500, () => (setStage(3), ctl.say(screen.steps[2]!))],
      [1500, () => (setStage(4), play('right'), ctl.say(screen.steps[3]!))],
    ]);
  }
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className={`oxy stage-${stage}`}>
        <svg viewBox="0 0 440 210" className="oxy-svg" role="img" aria-label="Lungs, blood vessel with red blood cells, and a muscle">
          {/* lungs */}
          <g className="lungs">
            <path d="M40 40c-24 10-30 70-14 110 10 20 34 14 38-4V48c-4-10-14-12-24-8Z" fill="#FFB3C1" />
            <path d="M92 40c24 10 30 70 14 110-10 20-34 14-38-4V48c4-10 14-12 24-8Z" fill="#FF9AAD" />
            <path d="M66 10v40M66 50c-6 6-12 8-20 10M66 50c6 6 12 8 20 10" stroke="#E5859A" strokeWidth={5} strokeLinecap="round" fill="none" />
          </g>
          <text x={66} y={182} textAnchor="middle" className="diagram-label">
            lungs
          </text>
          {/* vessel */}
          <path d="M110 96H330" stroke="#FFD0D3" strokeWidth={36} strokeLinecap="round" />
          <path d="M110 96H330" stroke="#F3A0A6" strokeWidth={36} strokeLinecap="round" fill="none" opacity={0.25} />
          <text x={220} y={140} textAnchor="middle" className="diagram-label">
            blood vessel
          </text>
          {/* muscle */}
          <g className="muscle-block">
            <path d="M352 50c30-10 70 10 74 46s-20 64-50 64-40-30-38-60c1-20 4-44 14-50Z" fill="#E88A7A" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${360 + i * 14} 60c6 30 6 60 0 92`} stroke="#C9604F" strokeWidth={3} fill="none" />
            ))}
          </g>
          <text x={392} y={182} textAnchor="middle" className="diagram-label">
            muscle
          </text>
          {/* oxygen in the lungs */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} className="o2" style={{ ['--i' as string]: i }} r={5} cx={50 + (i % 3) * 14} cy={60 + i * 18} />
          ))}
          {/* red blood cells */}
          {[0, 1, 2].map((i) => (
            <g key={i} className="rbc" style={{ ['--i' as string]: i }} role="button" tabIndex={stage === 4 ? 0 : -1} aria-label="Red blood cell" onClick={() => stage === 4 && (setIronOn(true), play('pop'), ctl.say(screen.iron))} onKeyDown={(e) => e.key === 'Enter' && stage === 4 && (setIronOn(true), ctl.say(screen.iron))}>
              <ellipse rx={16} ry={11} fill="#E5484D" />
              <ellipse rx={8} ry={5} fill="#C9303A" />
              <circle className="rbc-o2" r={4.5} cx={9} cy={-6} />
            </g>
          ))}
        </svg>
        <ol className="glucose-steps oxy-steps" aria-live="polite">
          {screen.steps.map((s, i) => (
            <li key={s} className={stage >= i + 1 ? 'is-on' : ''}>
              <span className="gut-num">{i + 1}</span> {s}
            </li>
          ))}
        </ol>
        {ironOn && (
          <div className="callout" style={{ ['--tone' as string]: '#E5484D' }}>
            <b className="callout-title">Hemoglobin needs iron</b>
            <span>{screen.iron}</span>
            <span className="callout-foods">
              {screen.ironFoods.map((f) => (
                <span key={f} className="callout-food">
                  <FoodArt id={f} size={44} />
                  <small>{getFood(f).name}</small>
                </span>
              ))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Bone and calcium */

export function Bone({ screen, ctl }: Props<'bone'>) {
  const [added, setAdded] = useState<string[]>([]);
  const [parts, setParts] = useState<string[]>([]);
  const full = added.length >= 2;
  const allParts = ['outer', 'spongy', 'growth'];
  const done = full && parts.length === allParts.length;
  useEffect(() => {
    ctl.setAction({ label: done ? 'Continue' : full ? 'Tap the bone’s labels' : 'Add calcium foods', enabled: done, run: () => ctl.next() });
  }, [ctl, done, full]);
  const feed = (f: string) => {
    if (added.includes(f)) return;
    play('pop');
    setAdded((a) => [...a, f]);
    ctl.say(screen.feed);
  };
  const label = (id: string, text: string) => {
    play('flip');
    setParts((p) => (p.includes(id) ? p : [...p, id]));
    ctl.say(text);
  };
  const info = screen.parts;
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="bone-diagram">
        <svg viewBox="0 0 400 220" className="bone-svg" role="group" aria-label="A long bone cut open to show the inside">
          <path d="M60 70c-30-30-60 10-36 34-24 24 6 64 36 34h280c30 30 60-10 36-34 24-24-6-64-36-34Z" fill="#F7EEDC" stroke="#D9C7A4" strokeWidth={4} />
          <path d="M84 92h232v32H84Z" fill="#E9D6B0" />
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={92 + (i % 12) * 19} cy={i < 12 ? 100 : 116} r={3.5} fill="#F7EEDC" />
          ))}
          <path d="M100 82v52M300 82v52" stroke="#9FB2E6" strokeWidth={4} strokeDasharray="4 4" />
          {/* calcium dots that arrive from food */}
          {added.flatMap((f, k) =>
            Array.from({ length: 8 }, (_, i) => <circle key={`${f}${i}`} className="ca" cx={110 + ((i * 23 + k * 11) % 180)} cy={86 + ((i * 13 + k * 7) % 44)} r={3.6} style={{ animationDelay: `${i * 60}ms` }} />),
          )}
          {/* labels */}
          {[
            { id: 'outer', x: 200, y: 40, lx: 200, ly: 70, text: info.outer },
            { id: 'spongy', x: 200, y: 196, lx: 200, ly: 120, text: info.spongy },
            { id: 'growth', x: 100, y: 196, lx: 100, ly: 134, text: info.growth },
          ].map((l) => (
            <g key={l.id} className={`bone-label ${parts.includes(l.id) ? 'is-on' : ''}`} role="button" tabIndex={0} aria-label={{ outer: 'Hard outer bone', spongy: 'Spongy bone', growth: 'Growth zone' }[l.id]} onClick={() => label(l.id, l.text)} onKeyDown={(e) => e.key === 'Enter' && label(l.id, l.text)}>
              <path d={`M${l.x} ${l.y + (l.y < 100 ? 6 : -14)}L${l.lx} ${l.ly}`} stroke="#1F2A55" strokeWidth={1.5} />
              <rect x={l.x - 64} y={l.y - 16} width={128} height={24} rx={12} />
              <text x={l.x} y={l.y + 1} textAnchor="middle">
                {{ outer: 'hard outer bone', spongy: 'spongy bone', growth: 'growth zone' }[l.id]}
              </text>
            </g>
          ))}
        </svg>
        <div className="bone-side">
          <div className="food-pick" role="group" aria-label="Foods with calcium">
            {screen.foods.map((f) => (
              <button key={f} type="button" className={`food-pick-btn ${added.includes(f) ? 'is-on' : ''}`} onClick={() => feed(f)}>
                <FoodArt id={f} size={50} />
                <span>{getFood(f).name}</span>
              </button>
            ))}
          </div>
          {parts.length > 0 && (
            <p className="paper-note small" key={parts.length}>
              {{ outer: info.outer, spongy: info.spongy, growth: info.growth }[parts[parts.length - 1] as 'outer']}
            </p>
          )}
          <p className="metaphor">
            <Icon id="info" size={18} /> {screen.note}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Where food comes from */

export function Origin({ screen, ctl }: Props<'origin'>) {
  const [on, setOn] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const enough = seen.length >= screen.need;
  useEffect(() => {
    ctl.setAction({ label: enough ? 'Continue' : `Trace ${screen.need - seen.length} more`, enabled: enough, run: () => ctl.next() });
  }, [ctl, enough, seen.length, screen.need]);
  const pick = (i: number) => {
    play('pop');
    setOn(i);
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
    const t = screen.trails[i]!;
    ctl.say(trailText(t.steps));
  };
  const t = on === null ? null : screen.trails[on]!;
  return (
    <div className="screen diagram-screen">
      <Head title={screen.title} sub={screen.prompt} />
      <div className="food-pick" role="group" aria-label="Foods to trace">
        {screen.trails.map((x, i) => (
          <button key={x.food} type="button" className={`food-pick-btn ${on === i ? 'is-on' : ''}`} onClick={() => pick(i)} aria-pressed={on === i}>
            <FoodArt id={x.food} size={52} />
            <span>{getFood(x.food).name}</span>
          </button>
        ))}
      </div>
      {t ? (
        <ol className="origin" key={t.food} aria-label={`Where ${getFood(t.food).name.toLowerCase()} comes from`}>
          {t.steps.map((s, i) => (
            <li key={i} style={{ animationDelay: `${i * 180}ms` }}>
              <span className="origin-pic">
                <Picture id={s.art} size={64} />
              </span>
              <b>{s.label}</b>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="callout is-empty">
          <Icon id="star" size={22} /> Pick a food to trace it back.
        </div>
      )}
    </div>
  );
}
