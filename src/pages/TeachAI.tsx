import { useEffect, useMemo, useRef, useState } from 'react';
import { href } from '../app/router';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { getFood, GROUP_INFO } from '../foods/foods';
import type { FoodGroup } from '../foods/types';
import { CLUES, clueLevels, guess, makeRound, poolFor, shuffle, TASKS, type Example, type Guess, type Task } from '../teach/model';
import { Burst, Button } from '../ui/ui';

const GROUP_FOOD: Record<FoodGroup, string> = { fruit: 'apple', vegetable: 'carrot', grain: 'bread', protein: 'egg', dairy: 'milk' };

/**
 * Teach the AI: children train a tiny model (src/teach/model.ts) by labelling foods, then test it on foods it has
 * never seen. It runs entirely in this browser. The lesson is how machine learning works: an AI learns only from the
 * examples it's given, sees only numbers (not pictures), and copies any mistakes in its examples.
 */
export function TeachAI() {
  const [task, setTask] = useState<Task | null>(null);
  const [round, setRound] = useState(0);
  if (!task)
    return (
      <main className="page teach-page">
        <TeachHead />
        <div className="teach-tasks">
          {TASKS.map((t) => (
            <button key={t.id} type="button" className="teach-task" onClick={() => setTask(t.id)}>
              <span className="teach-task-art" aria-hidden="true">
                {t.groups.map((g) => (
                  <FoodArt key={g} id={GROUP_FOOD[g]} size={44} shadow={false} />
                ))}
              </span>
              <b>{t.title}</b>
              <span>{t.about}</span>
              <span className="teach-task-go">
                Start <Icon id="next" size={18} />
              </span>
            </button>
          ))}
        </div>
        <HowItWorks />
      </main>
    );
  return <Round key={`${task}-${round}`} task={task} onNew={() => setRound((r) => r + 1)} onChoose={() => setTask(null)} />;
}

function TeachHead() {
  return (
    <header className="page-head teach-head">
      <div className="page-head-text">
        <p className="eyebrow">Learn how AI learns</p>
        <h1>Teach the AI</h1>
        <p className="page-lead">This AI can’t see pictures. It only sees clues: numbers about what’s inside each food. Teach it with examples, then test it on foods it has never seen!</p>
      </div>
      <span className="teach-robot" aria-hidden="true">
        <Icon id="robot" size={84} />
      </span>
    </header>
  );
}

function Round({ task, onNew, onChoose }: { task: Task; onNew: () => void; onChoose: () => void }) {
  const t = TASKS.find((x) => x.id === task)!;
  const [{ teach, test }] = useState(() => makeRound(task));
  const pool = useMemo(() => poolFor(t.groups).map((f) => f.id), [t]);
  const [toTeach, setToTeach] = useState(teach);
  const [examples, setExamples] = useState<Example[]>([]);
  const [phase, setPhase] = useState<'teach' | 'test' | 'done'>('teach');
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<{ id: string; g: Guess; right: boolean }[]>([]);
  const [shown, setShown] = useState<Guess | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), [phase]);

  const teaching = toTeach[examples.length];
  const label = (g: FoodGroup) => {
    if (!teaching) return;
    play('pop');
    const next = [...examples, { id: teaching, label: g }];
    setExamples(next);
    if (next.length >= toTeach.length) setPhase('test');
  };
  const testing = test[at];
  const askAI = () => {
    if (!testing) return;
    const g = guess(examples, testing)!;
    const right = g.label === getFood(testing).groups[0];
    play(right ? 'right' : 'nudge');
    setShown(g);
    setResults((r) => [...r, { id: testing, g, right }]);
  };
  const nextTest = () => {
    setShown(null);
    if (at + 1 >= test.length) setPhase('done');
    else setAt(at + 1);
  };
  const teachMore = () => {
    const more = shuffle(pool.filter((id) => !toTeach.includes(id) && !test.includes(id))).slice(0, 4);
    setToTeach([...toTeach, ...more]);
    setResults([]);
    setAt(0);
    setShown(null);
    setPhase(more.length ? 'teach' : 'test');
  };
  const score = results.filter((r) => r.right).length;
  const different = examples.filter((e) => getFood(e.id).groups[0] !== e.label);

  return (
    <main className="page teach-page">
      <TeachHead />
      <section className="teach-board" aria-labelledby="teach-step">
        <p className="teach-steps" aria-hidden="true">
          <span className={phase === 'teach' ? 'is-on' : ''}>1. Teach</span>
          <span className={phase === 'test' ? 'is-on' : ''}>2. Test</span>
          <span className={phase === 'done' ? 'is-on' : ''}>3. Think</span>
        </p>

        {phase === 'teach' && teaching && (
          <>
            <h2 id="teach-step" ref={head} tabIndex={-1}>
              {t.title} Show the AI: example {examples.length + 1} of {toTeach.length}
            </h2>
            <FoodCard id={teaching} pool={pool} />
            <p className="teach-ask">Which group is it in? Tap to teach the AI.</p>
            <div className="teach-groups">
              {t.groups.map((g) => (
                <button key={g} type="button" className="teach-group" style={{ ['--g' as string]: GROUP_INFO[g].color, ['--gd' as string]: GROUP_INFO[g].deep }} onClick={() => label(g)}>
                  <FoodArt id={GROUP_FOOD[g]} size={34} shadow={false} /> {GROUP_INFO[g].name}
                </button>
              ))}
            </div>
          </>
        )}

        {phase === 'test' && testing && (
          <>
            <h2 id="teach-step" ref={head} tabIndex={-1}>
              Test time! Food {at + 1} of {test.length}: the AI has never seen this one
            </h2>
            <FoodCard id={testing} pool={pool} />
            {!shown ? (
              <Button big tone="mint" icon="robot" onClick={askAI}>
                What does the AI think?
              </Button>
            ) : (
              <div className={`teach-guess ${results[results.length - 1]?.right ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                <p>
                  <Icon id="robot" size={26} /> The AI thinks: <b>{GROUP_INFO[shown.label].name}</b>{' '}
                  <span className="teach-sure">
                    ({shown.votes} of the {shown.of} closest examples said so)
                  </span>
                </p>
                <p className="teach-like">
                  Its clues look most like:{' '}
                  {shown.like.map((e) => (
                    <span key={e.id} className="teach-like-food">
                      <FoodArt id={e.id} size={28} shadow={false} /> {getFood(e.id).name} <small>(you said {GROUP_INFO[e.label].name.toLowerCase()})</small>
                    </span>
                  ))}
                </p>
                <p className="teach-answer">
                  {results[results.length - 1]?.right ? (
                    <>
                      <Icon id="check" size={20} /> Right! {getFood(testing).name} {getFood(testing).plural ? 'are' : 'is'} in the {GROUP_INFO[getFood(testing).groups[0]!].name.toLowerCase()} group.
                    </>
                  ) : (
                    <>
                      Not quite. {getFood(testing).name} {getFood(testing).plural ? 'are' : 'is'} in the {GROUP_INFO[getFood(testing).groups[0]!].name.toLowerCase()} group.
                    </>
                  )}
                </p>
                <Button big iconAfter="next" onClick={nextTest}>
                  {at + 1 >= test.length ? 'See how it did' : 'Next food'}
                </Button>
              </div>
            )}
          </>
        )}

        {phase === 'done' && (
          <>
            <Burst show={score >= test.length - 1} />
            <h2 id="teach-step" ref={head} tabIndex={-1}>
              The AI got {score} of {test.length} right!
            </h2>
            <div className="teach-results">
              {results.map((r) => (
                <span key={r.id} className={`teach-result ${r.right ? 'is-right' : 'is-wrong'}`}>
                  <FoodArt id={r.id} size={36} shadow={false} />
                  <small>{r.right ? '✓' : '✗'}</small>
                </span>
              ))}
            </div>
            <div className="teach-think">
              <Pip expression="curious" size={72} />
              <ul>
                <li>The AI learned only from your {examples.length} examples. It never saw a picture, just the clue numbers.</li>
                <li>To guess, it found the examples with the most alike clues and let them vote. That’s a real kind of machine learning called “nearest neighbours”.</li>
                {different.length > 0 ? (
                  <li>
                    You taught it {different.map((e, i) => `${i ? ', ' : ''}${getFood(e.id).name.toLowerCase()} as ${GROUP_INFO[e.label].name.toLowerCase()}`)}. The food group book says something different, and the AI believed you! An AI copies the mistakes in its examples.
                  </li>
                ) : (
                  <li>Every example you gave was right. Good examples make a better AI!</li>
                )}
                {score < test.length && <li>When it got one wrong, its clues looked like a different group. More examples can help it tell them apart.</li>}
              </ul>
            </div>
            <div className="teach-actions">
              <Button tone="mint" icon="plus" onClick={teachMore}>
                Teach it 4 more examples
              </Button>
              <Button tone="coral" icon="shuffle" onClick={onNew}>
                New foods
              </Button>
              <Button tone="plain" onClick={onChoose}>
                Choose a different game
              </Button>
            </div>
            <p className="teach-trick">
              <b>Try a trick:</b> play again and teach it some foods in the wrong group on purpose. Watch what happens to its guesses!
            </p>
          </>
        )}

        {examples.length > 0 && phase !== 'done' && (
          <div className="teach-memory" aria-label="What the AI has learned so far">
            <p>
              <Icon id="robot" size={18} /> The AI has learned from {examples.length} {examples.length === 1 ? 'example' : 'examples'}:
            </p>
            <div>
              {examples.map((e) => (
                <span key={e.id} className="teach-memory-food" title={`${getFood(e.id).name}: ${GROUP_INFO[e.label].name}`}>
                  <FoodArt id={e.id} size={26} shadow={false} />
                  <small style={{ background: GROUP_INFO[e.label].color }}>{GROUP_INFO[e.label].name}</small>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
      <p className="teach-back">
        <a href={href.arcade}>Back to the Arcade</a>
      </p>
    </main>
  );
}

/** A food the child sees, with the clues the AI sees instead. */
function FoodCard({ id, pool }: { id: string; pool: string[] }) {
  const f = getFood(id);
  const levels = clueLevels(id, pool);
  return (
    <div className="teach-card">
      <div className="teach-card-food">
        <FoodArt id={id} size={96} />
        <b>{f.name}</b>
        <small>What you see</small>
      </div>
      <div className="teach-card-clues" aria-label={`What the AI sees for ${f.name}`}>
        <small>
          <Icon id="robot" size={16} /> What the AI sees (in 100 grams)
        </small>
        {CLUES.map((c, i) => (
          <span key={c.key} className="teach-clue">
            <span className="teach-clue-label">{c.label}</span>
            <span className="teach-clue-bar">
              <span style={{ width: `${Math.round(levels[i]! * 100)}%` }} />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  return (
    <details className="teach-how">
      <summary>For grown-ups: how this AI works</summary>
      <p>
        It’s a k-nearest-neighbours classifier that runs entirely in this browser, with nothing sent anywhere. Each food is described by eight numbers from USDA data per 100 grams (sugar, fibre, protein, fat, carbohydrate, water, calcium,
        vitamin C), log-scaled and standardised. A new food is given the label most common among the 3 taught examples nearest to it. It learns only the labels the child gives, so children can see how wrong or too few examples make an
        AI worse.
      </p>
    </details>
  );
}
