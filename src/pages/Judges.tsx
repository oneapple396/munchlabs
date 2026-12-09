import { useEffect, useState } from 'react';
import { CONCEPTS, misconceptionById, MISCONCEPTIONS } from '../learn/concepts';
import { UNITS, ALL_LESSONS } from '../learn/units';
import { emptyCoach, probabilityOf, statusOf, suspected, toCheck, type LogEntry } from '../learn/learner';
import { candidates, COACH, pickNudge } from '../learn/coach';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { store, useProgress } from '../progress/store';
import { setJudgeOpenAll, useJudgeOpenAll } from '../app/judge';
import { href } from '../app/router';
import { BRAND } from '../brand/brand';
import { Pip } from '../art/Pip';
import { PipCard } from '../ui/PipCard';
import { Button } from '../ui/ui';
import { JudgesHighlights } from './JudgesHighlights';

const DEMO = 'protein-only-animals' as const;
const demoAnswer = { concept: 'protein-sources' as const, tests: [DEMO], correct: false, chose: DEMO, options: 3 };
const LESSONS = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];

/** Answers like a child holding the misconception until the engine offers practice (at most four answers). */
function runDemo() {
  for (let i = 0; i < 4 && statusOf(store.get().learner, DEMO) !== 'suspected'; i++) store.observe(demoAnswer, Date.now(), true);
}
/** Finishes the practice, then answers right like a child whose idea changed, until the evidence turns. */
function runImproved() {
  if (!store.get().learner.practiced[DEMO]) store.finishPractice(DEMO);
  for (let i = 0; i < 6 && statusOf(store.get().learner, DEMO) !== 'unlikely'; i++) store.observe({ ...demoAnswer, correct: true, chose: undefined }, Date.now(), true);
}

type Kind = 'demo' | 'eval' | 'real';
const KIND: Record<Kind, string> = { demo: 'Simulated demo', eval: 'Automated evaluation', real: 'Real evidence · this browser' };
const Tag = ({ kind }: { kind: Kind }) => <span className={`judges-tag is-${kind}`}>{KIND[kind]}</span>;

const conceptName = (id?: string) => CONCEPTS.find((c) => c.id === id)?.name ?? 'A question';
function ago(t: number, now: number) {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
}
function meaning(e: LogEntry) {
  if (e.chose) return `Matched “${misconceptionById(e.chose)?.belief ?? e.chose}”`;
  if (e.correct) return e.tests?.length ? 'Right: evidence against the mix-ups this question tests' : 'Right';
  return 'Wrong, but not a known mix-up: counts for the skill only';
}

/** A page for the competition judges: what the AI does, how it decides, and a live view of its evidence. */
export function Judges() {
  const progress = useProgress();
  const openAll = useJudgeOpenAll();
  const [now, setNow] = useState(() => Date.now());
  // Judges can open any lesson without finishing the ones before it: on as soon as this page is visited.
  useEffect(() => setJudgeOpenAll(true), []);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => setNow(Date.now()), [progress]);

  const model = progress.learner;
  const coach = model.coach ?? emptyCoach();
  const seen = MISCONCEPTIONS.filter((m) => model.mis[m.id]).sort((a, b) => probabilityOf(model, b.id) - probabilityOf(model, a.id));
  const flagged = suspected(model);
  const checks = toCheck(model);
  const word = { suspected: 'Practice offered', uncertain: 'Watching (a quick check may be offered)', unlikely: 'Unlikely', unknown: 'No evidence yet' } as const;
  const all = candidates(model, LESSONS, href);
  const atComplete = pickNudge(model, now, 'complete', new Set(), all);
  const atAdventure = pickNudge(model, now, 'adventure', new Set(), all);
  const coolLeft = coach.last === undefined ? 0 : Math.max(0, COACH.cooldownMs - (now - coach.last));
  const log = [...(model.log ?? [])].reverse().slice(0, 12);

  return (
    <main className="judges">
      <header className="judges-head">
        <Pip expression="calm" motion="idle" size={88} />
        <div>
          <h1>For the judges</h1>
          <p className="judges-lead">
            Thank you for testing {BRAND.nameParts.join(' ')}! It is a free learning adventure about food for children about 3 to 12: short animated lessons with science stories, AI games in the Arcade, an AI helper that answers food questions, and kid recipes hosted by Little Chef Rosa. There are no accounts, ads or tracking. Progress stays in this browser; only the AI features send a question, answers or a photo to the AI service, never the child’s name.
          </p>
        </div>
      </header>

      <JudgesHighlights />

      <section className="judges-card">
        <h2>Three kinds of evidence on this page</h2>
        <ul className="judges-kinds">
          <li>
            <Tag kind="demo" /> Buttons that answer <i>as if</i> a child did. Useful to see the system react; they are not evidence that it works.
          </li>
          <li>
            <Tag kind="eval" /> Results from automated tests on simulated learners, with the assumptions written down. Not results with real children.
          </li>
          <li>
            <Tag kind="real" /> What the AI has actually recorded in this browser from answers given in lessons (demo answers are marked).
          </li>
        </ul>
        <p className="judges-small">No real-child results exist yet: {BRAND.name} has not been tested in a classroom study.</p>
      </section>

      <section className="judges-card">
        <h2>The AI: Pip and the Misconception Engine</h2>
        <p>
          Many children hold specific wrong ideas about food, such as “only meat has protein” or “all carbs are sugar.” The engine notices when a child’s answers keep matching one of {MISCONCEPTIONS.length} known misconceptions. Pip, the round violet alien, is how it speaks: Pip suggests a short, optional challenge that explains the idea a new way, and says why.
        </p>
        <ol className="judges-steps">
          <li>
            <b>What it observes.</b> Only first-try answers to lesson questions: which concept the question checks, whether it was right, and which wrong idea the chosen answer was written for. Nothing else: no names, no typed text, no voice; just the time of each answer, for the list below.
          </li>
          <li>
            <b>One slip is not a pattern.</b> Each answer moves a probability with Bayes’ rule (Bayesian Knowledge Tracing for skills, Bayesian evidence for each misconception). A misconception is only “suspected” when the probability is high <i>and</i> at least two answers matched it. After a single matching answer, it waits, or asks one quick check question on a new example.
          </li>
          <li>
            <b>How it picks practice.</b> Each misconception has its own practice that teaches the idea a different way. If several are suspected, the strongest evidence comes first. Pip’s priorities: celebrate improvement after practice, then practice, then a refresher for an idea that was mastered and has slipped.
          </li>
          <li>
            <b>How answers update it.</b> After practice, right answers lower the probability. When it becomes unlikely, Pip celebrates the change once; if matching answers continue, the practice stays on the path.
          </li>
          <li>
            <b>How Pip tells the child.</b> One card at a time, on the lesson-complete screen or when returning to the Adventure, never during a lesson explanation or a game. Each card says why (“two of your answers matched the same common mix-up”) and never claims what the child thinks. “Not now” snoozes it for a day; after two, Pip stops asking. A {Math.round(COACH.cooldownMs / 60000)}-minute pause follows any suggestion.
          </li>
          <li>
            <b>All local.</b> It is a few hundred lines of TypeScript running in the browser: no language model, no server, no account, no personal data. The learner model is stored only in this browser and is not included in restore codes.
          </li>
        </ol>
      </section>

      <section className="judges-card">
        <h2>
          Test it in 5 minutes <Tag kind="demo" />
        </h2>
        <ol>
          <li>
            <label className="judges-switch">
              <input type="checkbox" checked={openAll} onChange={(e) => setJudgeOpenAll(e.target.checked)} /> Every lesson is open in this browser (turned on when you opened this page), so you can jump anywhere
            </label>
          </li>
          <li>
            <b>See Pip notice a pattern:</b> this answers protein questions the way a child who thinks “only meat has protein” would, one at a time, until the engine is confident (usually two answers). Pip’s suggestion appears below and on the Adventure.
            <p className="judges-buttons">
              <Button tone="violet" onClick={runDemo}>
                1. Answer like a child who thinks “only meat has protein”
              </Button>
              <Button tone="blue" href={href.practice(DEMO)}>
                2. Open the challenge Pip offers
              </Button>
              <Button tone="mint" onClick={runImproved}>
                3. Answer right after practice
              </Button>
            </p>
          </li>
          <li>
            <b>Or do it yourself:</b> open <a href={href.lesson('move-protein')}>Protein all around</a> and pick the answers that say meat is the only protein, then finish the lesson. Pip appears on the lesson-complete screen.
          </li>
          <li>
            <b>Try a lesson with read-aloud</b> (the speaker button at the top of a lesson) and a game from the <a href={href.arcade}>Arcade</a>.
          </li>
          <li>
            <button type="button" className="judges-link" onClick={() => store.resetCoach()}>
              Reset Pip’s memory of suggestions
            </button>{' '}
            <span className="judges-small">(so a suggestion can show again after “Not now” or the {Math.round(COACH.cooldownMs / 60000)}-minute pause)</span>
          </li>
        </ol>
      </section>

      <section className="judges-card">
        <h2>
          Pip’s suggestion right now <Tag kind="real" />
        </h2>
        {atComplete ? (
          <>
            <PipCard key={atComplete.id} nudge={atComplete} />
            <p className="judges-small">
              {atAdventure?.id === atComplete.id
                ? 'This card would appear on the Adventure now and after the next lesson.'
                : atComplete.kind === 'celebrate'
                  ? 'Celebrations appear on the lesson-complete screen, right after practice.'
                  : `Pip is pausing on the Adventure (${Math.ceil(coolLeft / 60000)} min left); it would appear after the next lesson.`}
            </p>
          </>
        ) : (
          <p>
            No suggestion: {all.length === 0 ? 'the evidence does not support one yet (a single slip is never enough).' : 'every suggestion the evidence supports is snoozed or was put off twice.'}
          </p>
        )}
      </section>

      <section className="judges-card">
        <h2>
          What the AI thinks right now <Tag kind="real" />
        </h2>
        {seen.length === 0 ? (
          <p>No evidence yet. Answer some lesson questions, or use the demo button above.</p>
        ) : (
          <table className="judges-table">
            <thead>
              <tr>
                <th>Possible misconception</th>
                <th>Chance the child holds it</th>
                <th>Matching answers</th>
                <th>What happens</th>
              </tr>
            </thead>
            <tbody>
              {seen.slice(0, 8).map((m) => (
                <tr key={m.id}>
                  <td>“{m.belief}”</td>
                  <td>{Math.round(probabilityOf(model, m.id) * 100)}%</td>
                  <td>{model.mis[m.id]!.hits}</td>
                  <td>{word[statusOf(model, m.id)]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="judges-small">
          Practice offered for: {flagged.length ? flagged.length : 'none yet'}. Quick checks waiting: {checks.length ? checks.length : 'none'}. To start fresh, use “Start over” on the <a href={href.grownUps}>grown-ups page</a>.
        </p>
        <h3 className="judges-sub">Latest answers it used</h3>
        {log.length === 0 ? (
          <p className="judges-small">No answers recorded yet.</p>
        ) : (
          <table className="judges-table judges-log">
            <thead>
              <tr>
                <th>When</th>
                <th>Idea checked</th>
                <th>What the answer showed</th>
              </tr>
            </thead>
            <tbody>
              {log.map((e, i) => (
                <tr key={`${e.t}-${i}`} className={e.chose ? 'is-match' : e.correct ? 'is-right' : undefined}>
                  <td>
                    {ago(e.t, now)}
                    {e.demo && <span className="judges-tag is-demo">demo</span>}
                  </td>
                  <td>{conceptName(e.concept)}</td>
                  <td>
                    {meaning(e)}
                    {e.prediction && ' (a guess before teaching: half weight)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="judges-card">
        <h2>
          How well it works on simulated learners <Tag kind="eval" />
        </h2>
        <ul>
          <li>
            <b>Spotting misconceptions:</b> on 12,000 simulated learners it had never seen, the engine caught 76% of the misconceptions they held, with 0.6% false alarms. A simple “one wrong answer” rule wrongly flagged 27% of children.
          </li>
          <li>
            <b>Pip’s suggestions:</b> on 3,000 simulated learners, each holding any of three misconceptions, 98% of Pip’s practice suggestions pointed at a misconception the learner really held, and 1.7% of learners holding none got a suggestion.
          </li>
          <li>
            <b>Assumptions:</b> 30% of learners hold each misconception; holders choose its answer 75% of the time, others 10% (careless slips); 2 to 4 questions each. Test seeds were run once, after the design was fixed. Real children may behave differently.
          </li>
        </ul>
      </section>

      <section className="judges-card">
        <h2>Jump to any lesson</h2>
        <div className="judges-units">
          {UNITS.map((u) => (
            <div key={u.id} className="judges-unit" style={{ ['--unit' as string]: u.color }}>
              <h3>
                Unit {u.number}: {u.title}
              </h3>
              <ol>
                {u.lessons.map((l) => (
                  <li key={l.id}>
                    <a href={href.lesson(l.id)}>{l.title}</a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
