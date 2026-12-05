import { useEffect, useState } from 'react';
import { href } from '../app/router';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { CHECKUP } from '../checkup/questions';
import { localResult, type Answers, type CheckupResult } from '../checkup/result';
import { kidRecipes } from '../kitchen/kidKitchen';
import { remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { narrator } from '../narration/narration';
import { Button } from '../ui/ui';
import { HearIt } from '../ui/voice';
import { RecipeCard } from './Kitchen';

/**
 * Pip's Food Check-up: five tap questions about how a child usually eats and drinks. Fixed rules find what is going
 * well and two small level-ups (src/checkup/result.js); the site's server (api/checkup.js) asks an AI to write them up
 * for this child and pick two Kitchen recipes that fit. It never says anything is wrong. Nothing is typed or saved;
 * if the AI can't be reached, ready-made words are shown.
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

const COLORS = ['#58cc02', '#4b6bfb', '#ff9600', '#a560f2'];

export function Checkup() {
  const [step, setStep] = useState(-1); // -1: start; 0–4: questions; 5: thinking; 6: result
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<CheckupResult | null>(null);
  const [ai, setAi] = useState(true);
  useEffect(() => () => narrator.stop(), []);
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [step]);

  const finish = async (all: Answers) => {
    setStep(CHECKUP.length);
    const r = remoteKitchenEnabled() ? await fetchCheckup(all) : null;
    setAi(!!r);
    setResult(r ?? localResult(all));
    setStep(CHECKUP.length + 1);
    play('complete');
  };

  const head = (
    <header className="quest-head">
      <Pip expression={step === CHECKUP.length ? 'think' : step > CHECKUP.length ? 'celebrate' : 'curious'} motion={step === CHECKUP.length ? 'think' : 'idle'} size={84} />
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
          <h2>How do you fuel your body?</h2>
          <p>Answer 5 quick questions about what you usually eat and drink. Pip’s AI will find your food superpowers, give you two fun level-ups to try, and pick recipes to cook with a grown-up.</p>
          <p className="checkup-promise">
            <Icon id="check" size={18} /> There are no wrong answers. Just tap what’s true for you!
          </p>
          <Button tone="mint" big iconAfter="next" onClick={() => (play('tap'), setStep(0))}>
            Start my check-up
          </Button>
        </section>
        <CheckupNote />
      </main>
    );

  if (step < CHECKUP.length) {
    const q = CHECKUP[step]!;
    return (
      <main className="quest checkup">
        {head}
        <ol className="quest-dots" aria-label={`Question ${step + 1} of ${CHECKUP.length}`}>
          {CHECKUP.map((_, i) => (
            <li key={i} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} />
          ))}
        </ol>
        <section className="quest-scene" key={step}>
          <div>
            <p className="quest-step">
              Question {step + 1} of {CHECKUP.length}
            </p>
            <h2>{q.ask}</h2>
          </div>
        </section>
        <div className="checkup-answers">
          {q.answers.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={`quest-card ${answers[q.id] === a.id ? 'is-on' : ''}`}
              style={{ ['--c' as string]: COLORS[i % COLORS.length] }}
              aria-pressed={answers[q.id] === a.id}
              onClick={() => {
                play('tap');
                const all = { ...answers, [q.id]: a.id };
                setAnswers(all);
                if (step === CHECKUP.length - 1) void finish(all);
                else setStep(step + 1);
              }}
            >
              <b>{a.label}</b>
            </button>
          ))}
        </div>
        {step > 0 && (
          <div className="quest-nav">
            <Button tone="plain" icon="back" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          </div>
        )}
      </main>
    );
  }

  if (!result || step === CHECKUP.length)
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

  const recipes = result.recipes.map((r) => ({ ...r, recipe: kidRecipes().find((k) => k.id === r.id) })).filter((r) => r.recipe);
  const read = `${result.headline} ${result.strengths.map((s) => `${s.title}. ${s.text}`).join(' ')} ${result.levelUps.map((l) => `${l.title}. ${l.tip} ${l.why}`).join(' ')} ${result.cheer}`;
  return (
    <main className="quest checkup">
      {head}
      <section className="quest-badge">
        <p className="quest-badge-label">Your check-up results</p>
        <h2>{result.headline}</h2>
        <HearIt text={read} />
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
          <Icon id="next" size={24} /> Level-ups to try this week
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
            setAnswers({});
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

function CheckupNote({ ai = true }: { ai?: boolean }) {
  return (
    <p className="quest-note">
      {ai ? 'This is a fun food game, not a doctor’s check-up. An AI writes your tips from your answers and can make mistakes. Nothing you tap is saved.' : 'The AI isn’t available right now, so Pip used its ready-made tips.'}{' '}
      <a href={href.arcade}>Back to the Arcade</a>
    </p>
  );
}
