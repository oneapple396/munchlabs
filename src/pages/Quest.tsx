import { useEffect, useMemo, useState } from 'react';
import { href } from '../app/router';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { narrator } from '../narration/narration';
import { useProgress } from '../progress/store';
import { fallbackQuest } from '../quest/fallback';
import { MAX_LOVES, POWERS, QUEST_FOODS, THEMES } from '../quest/options';
import type { Quest as QuestStory, QuestChoices } from '../quest/types';
import { Button } from '../ui/ui';
import { HearIt } from '../ui/voice';

/**
 * Pip's Food Quest: the child taps a story theme, a body "power" to grow, up to three favourite foods and one food
 * they're not sure about. The site's server (api/quest.js) asks an AI to write a short story quest just for them:
 * questions about their power that use their own foods and the lessons they've finished, then a power plate made
 * from their favourites and a gentle try-it challenge. Nothing is typed and nothing is saved; if the AI can't be
 * reached, a quest written ahead of time is played instead.
 */
export const QUEST_API = '/api/quest';

export async function fetchQuest(choices: QuestChoices, learned: string[], fetcher: typeof fetch = fetch): Promise<QuestStory | null> {
  try {
    const res = await fetcher(QUEST_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...choices, learned }), signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return null;
    const q = (await res.json()) as QuestStory;
    return q && Array.isArray(q.rounds) && q.rounds.length ? q : null;
  } catch {
    return null;
  }
}

type Step = 'theme' | 'power' | 'loves' | 'unsure' | 'loading' | 'play' | 'end';

const shuffle = <T,>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

const WAITING = ['Pip is writing your story…', 'Mixing in your favourite foods…', 'Adding a little food science…', 'Almost ready, hero!'];

export function Quest() {
  const progress = useProgress();
  const [step, setStep] = useState<Step>('theme');
  const [theme, setTheme] = useState<string | null>(null);
  const [power, setPower] = useState<string | null>(null);
  const [loves, setLoves] = useState<string[]>([]);
  const [unsure, setUnsure] = useState<string | null>(null);
  const [story, setStory] = useState<QuestStory | null>(null);
  const [ai, setAi] = useState(true);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wait, setWait] = useState(0);

  useEffect(() => () => narrator.stop(), []);
  useEffect(() => {
    if (step !== 'loading') return;
    const t = setInterval(() => setWait((w) => (w + 1) % WAITING.length), 2600);
    return () => clearInterval(t);
  }, [step]);
  useEffect(() => {
    // Some browsers return a promise from scrollTo; an effect must return nothing.
    window.scrollTo?.({ top: 0 });
  }, [step, round]);

  const choices: QuestChoices | null = theme && power && loves.length ? { theme, power, loves, unsure } : null;
  const order = useMemo(() => story?.rounds.map((r) => shuffle(r.choices.map((_, i) => i))) ?? [], [story]);

  const begin = async () => {
    if (!choices) return;
    play('tap');
    setStep('loading');
    setWait(0);
    const learned = Object.keys(progress.lessons);
    const q = remoteKitchenEnabled() ? await fetchQuest(choices, learned) : null;
    setAi(!!q);
    setStory(q ?? fallbackQuest(choices));
    setRound(0);
    setPicked(null);
    setScore(0);
    setStep('play');
  };

  const head = (
    <header className="quest-head">
      <Pip expression={step === 'end' ? 'celebrate' : step === 'loading' ? 'think' : 'wave'} motion={step === 'loading' ? 'think' : 'idle'} size={84} />
      <div>
        <span className="game-tile-tag">Made by AI, just for you</span>
        <h1>Pip’s Food Quest</h1>
      </div>
    </header>
  );

  if (step === 'theme' || step === 'power')
    return (
      <main className="quest">
        {head}
        <p className="quest-step">Step {step === 'theme' ? 1 : 2} of 4</p>
        <h2 className="quest-ask">{step === 'theme' ? 'Pick your adventure!' : 'What power do you want to grow?'}</h2>
        <div className="quest-cards">
          {(step === 'theme' ? THEMES : POWERS).map((o, i) => {
            const on = (step === 'theme' ? theme : power) === o.id;
            return (
              <button
                key={o.id}
                type="button"
                className={`quest-card ${on ? 'is-on' : ''}`}
                style={{ ['--c' as string]: 'color' in o ? o.color : ['#58cc02', '#e2553b', '#4b6bfb', '#ff9600', '#a560f2', '#14a6c9'][i % 6] }}
                aria-pressed={on}
                onClick={() => {
                  play('tap');
                  if (step === 'theme') {
                    setTheme(o.id);
                    setStep('power');
                  } else {
                    setPower(o.id);
                    setStep('loves');
                  }
                }}
              >
                <b>{o.name}</b>
                <span>{'hint' in o ? o.hint : `Learn the food science of ${o.short.toLowerCase()}`}</span>
              </button>
            );
          })}
        </div>
        {step === 'power' && (
          <div className="quest-nav">
            <Button tone="plain" icon="back" onClick={() => setStep('theme')}>
              Back
            </Button>
          </div>
        )}
      </main>
    );

  if (step === 'loves' || step === 'unsure') {
    const lovesStep = step === 'loves';
    return (
      <main className="quest">
        {head}
        <p className="quest-step">Step {lovesStep ? 3 : 4} of 4</p>
        <h2 className="quest-ask">{lovesStep ? `Pick up to ${MAX_LOVES} foods you love` : 'Is there a food you’re not sure about yet?'}</h2>
        {!lovesStep && <p className="quest-sub">Pip will invite you to a tiny explorer bite. You can skip this.</p>}
        <div className="quest-foods" role="group" aria-label={lovesStep ? 'Foods you love' : 'A food you’re not sure about'}>
          {QUEST_FOODS.filter((f) => lovesStep || !loves.includes(f.id)).map((f) => {
            const on = lovesStep ? loves.includes(f.id) : unsure === f.id;
            const full = lovesStep && !on && loves.length >= MAX_LOVES;
            return (
              <button
                key={f.id}
                type="button"
                className={`quest-food ${on ? 'is-on' : ''}`}
                aria-pressed={on}
                disabled={full}
                onClick={() => {
                  play('tap');
                  if (lovesStep) setLoves(on ? loves.filter((x) => x !== f.id) : [...loves, f.id]);
                  else setUnsure(on ? null : f.id);
                }}
              >
                <FoodArt id={f.id} size={56} shadow={false} />
                <span>{f.name}</span>
                {on && (
                  <i className="quest-food-check" aria-hidden="true">
                    <Icon id="check" size={16} />
                  </i>
                )}
              </button>
            );
          })}
        </div>
        <div className="quest-nav is-sticky">
          <Button tone="plain" icon="back" onClick={() => setStep(lovesStep ? 'power' : 'loves')}>
            Back
          </Button>
          {lovesStep ? (
            <Button tone="mint" big iconAfter="next" disabled={!loves.length} onClick={() => setStep('unsure')}>
              {loves.length ? `Next (${loves.length} picked)` : 'Pick a food'}
            </Button>
          ) : (
            <Button tone="mint" big iconAfter="next" onClick={begin}>
              {unsure ? 'Start my quest!' : 'Skip and start my quest!'}
            </Button>
          )}
        </div>
      </main>
    );
  }

  if (step === 'loading' || !story)
    return (
      <main className="quest">
        {head}
        <div className="quest-loading" role="status">
          <span className="quest-loading-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p>{WAITING[wait]}</p>
          <div className="quest-loading-foods" aria-hidden="true">
            {loves.map((id) => (
              <FoodArt key={id} id={id} size={64} />
            ))}
          </div>
        </div>
      </main>
    );

  if (step === 'end') {
    const stars = Math.round((score / story.rounds.length) * 3);
    return (
      <main className="quest is-end">
        {head}
        <section className="quest-badge" aria-label="Your quest badge">
          <span className="quest-stars" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < stars ? 'is-on' : ''}>
                <Icon id="star" size={36} />
              </i>
            ))}
          </span>
          <p className="quest-badge-label">Quest complete! You are now…</p>
          <h2>{story.finale.badge}</h2>
          <p>
            You answered {score} of {story.rounds.length} right.{score < story.rounds.length / 2 ? ' Every hero learns something new on a quest. Play again to grow your power!' : ''}
          </p>
        </section>
        <div className="quest-end-row">
        <section className="quest-plate">
          <h3>Your power plate for tonight</h3>
          <div className="quest-plate-foods" aria-hidden="true">
            {loves.map((id) => (
              <FoodArt key={id} id={id} size={58} />
            ))}
          </div>
          <p>{story.finale.plate}</p>
          <HearIt text={story.finale.plate} />
        </section>
        {story.finale.tryIt && (
          <section className="quest-try">
            <h3>Explorer challenge</h3>
            {unsure && <FoodArt id={unsure} size={58} />}
            <p>{story.finale.tryIt}</p>
          </section>
        )}
        </div>
        <div className="quest-nav">
          <Button tone="violet" big icon="replay" onClick={begin}>
            New story, same choices
          </Button>
          <Button
            tone="plain"
            big
            onClick={() => {
              setStory(null);
              setLoves([]);
              setUnsure(null);
              setStep('theme');
            }}
          >
            Start a new quest
          </Button>
        </div>
        <QuestNote ai={ai} />
      </main>
    );
  }

  const r = story.rounds[round]!;
  const answered = picked !== null;
  const last = round === story.rounds.length - 1;
  const read = `${round === 0 ? `${story.intro} ` : ''}${r.scene} ${r.question}`;
  return (
    <main className="quest">
      <header className="quest-play-head">
        <h1>{story.title}</h1>
        <ol className="quest-dots" aria-label={`Part ${round + 1} of ${story.rounds.length}`}>
          {story.rounds.map((_, i) => (
            <li key={i} className={i < round ? 'is-done' : i === round ? 'is-now' : ''} />
          ))}
        </ol>
      </header>
      <section className="quest-scene" key={round}>
        <Pip expression={answered ? (r.choices[picked!]!.right ? 'celebrate' : 'encourage') : 'curious'} size={72} />
        <div>
          {round === 0 && <p className="quest-intro">{story.intro}</p>}
          <p>{r.scene}</p>
          <h2>{r.question}</h2>
          <HearIt text={read} auto={progress.settings.readAloud} />
        </div>
      </section>
      <div className={`quest-answer-row ${answered ? 'has-why' : ''}`}>
      <div className="quest-choices">
        {(order[round] ?? [0, 1, 2]).map((ci) => {
          const c = r.choices[ci]!;
          const state = !answered ? '' : c.right ? 'is-right' : ci === picked ? 'is-wrong' : 'is-dim';
          return (
            <button
              key={ci}
              type="button"
              className={`quest-choice ${state}`}
              disabled={answered}
              onClick={() => {
                setPicked(ci);
                play(c.right ? 'right' : 'nudge');
                if (c.right) setScore((s) => s + 1);
              }}
            >
              {c.text}
              {answered && c.right && <Icon id="check" size={22} />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`quest-why ${r.choices[picked!]!.right ? 'is-right' : 'is-wrong'}`} role="alert">
          <b>{r.choices[picked!]!.right ? 'Yes! You got it!' : 'Good try!'}</b>
          <p>{r.choices[picked!]!.right ? r.choices[picked!]!.why : `${r.choices[picked!]!.why} ${r.choices.find((c) => c.right)!.why}`}</p>
          <Button
            tone="mint"
            big
            iconAfter="next"
            onClick={() => {
              play('tap');
              narrator.stop();
              setPicked(null);
              if (last) setStep('end');
              else setRound(round + 1);
            }}
          >
            {last ? 'Finish the quest' : 'Keep going'}
          </Button>
        </div>
      )}
      </div>
      <QuestNote ai={ai} />
    </main>
  );
}

function QuestNote({ ai }: { ai: boolean }) {
  return (
    <p className="quest-note">
      {ai ? 'An AI wrote this story from your choices. AI can make mistakes, so check big questions with a grown-up. Nothing you picked is saved.' : 'The AI isn’t available right now, so Pip picked a story it wrote earlier.'}{' '}
      <a href={href.arcade}>Back to the Arcade</a>
    </p>
  );
}
