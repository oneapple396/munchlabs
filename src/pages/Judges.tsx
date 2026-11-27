import { useEffect } from 'react';
import { MISCONCEPTIONS } from '../learn/concepts';
import { UNITS } from '../learn/units';
import { probabilityOf, statusOf, suspected, toCheck } from '../learn/learner';
import { store, useProgress } from '../progress/store';
import { setJudgeOpenAll, useJudgeOpenAll } from '../app/judge';
import { href } from '../app/router';
import { BRAND } from '../brand/brand';
import { Button } from '../ui/ui';

const DEMO = 'protein-only-animals' as const;
const demoAnswer = { concept: 'protein-sources' as const, tests: [DEMO], correct: false, chose: DEMO, options: 3 };

/** A page for the competition judges: what the AI is, how to test it quickly, and a live view of what it thinks. */
/** Answers like a child holding the misconception until the engine offers practice (at most four answers). */
function runDemo() {
  for (let i = 0; i < 4 && statusOf(store.get().learner, DEMO) !== 'suspected'; i++) store.observe(demoAnswer);
}

export function Judges() {
  const progress = useProgress();
  const openAll = useJudgeOpenAll();
  // Judges can open any lesson without finishing the ones before it: on as soon as this page is visited.
  useEffect(() => setJudgeOpenAll(true), []);
  const model = progress.learner;
  const seen = MISCONCEPTIONS.filter((m) => model.mis[m.id]).sort((a, b) => probabilityOf(model, b.id) - probabilityOf(model, a.id));
  const flagged = suspected(model);
  const checks = toCheck(model);
  const word = { suspected: 'Practice offered', uncertain: 'Watching (a quick check may be offered)', unlikely: 'Unlikely', unknown: 'No evidence yet' } as const;

  return (
    <main className="judges">
      <h1>For the judges</h1>
      <p className="judges-lead">
        Thank you for testing {BRAND.name}! It is a free learning adventure about food for children about 5 to 10: short interactive lessons, then three games that use the same ideas. Everything runs in this browser. There are no accounts, ads or tracking, and nothing a child does is sent anywhere.
      </p>

      <section className="judges-card">
        <h2>Where the AI is: the Misconception Engine</h2>
        <p>
          Many children hold specific wrong ideas about food, such as “only meat has protein” or “juice is the same as fruit.” The engine notices when a child’s answers keep matching one of 27 known misconceptions, and then offers a short, optional practice that explains the idea a different way.
        </p>
        <ul>
          <li>
            <b>How it decides:</b> each answer updates a probability with Bayes’ rule (Bayesian Knowledge Tracing for skills, and Bayesian evidence for each misconception). One slip never flags anything: it needs a high probability <i>and</i> at least two matching answers.
          </li>
          <li>
            <b>When unsure</b>, it asks one extra “quick check” question instead of guessing.
          </li>
          <li>
            <b>Tested</b> on 12,000 simulated learners it had never seen: it caught 76% of real misconceptions with 0.6% false alarms. A simple “one wrong answer” rule wrongly flagged 27% of children. These are simulated results, not results with real children.
          </li>
          <li>
            <b>Private by design:</b> it runs on the device, with no language model, no server and no personal data.
          </li>
        </ul>
      </section>

      <section className="judges-card">
        <h2>Test it in 5 minutes</h2>
        <ol>
          <li>
            <label className="judges-switch">
              <input type="checkbox" checked={openAll} onChange={(e) => setJudgeOpenAll(e.target.checked)} /> Every lesson is open in this browser (turned on when you opened this page), so you can jump anywhere
            </label>
          </li>
          <li>
            <b>See the AI work:</b> press the button below. It answers protein questions the way a child who thinks “only meat has protein” would, one at a time, exactly as if they were played in a lesson, until the AI is confident enough to offer practice (usually two answers). Then watch the table and the Adventure path.
            <p>
              <Button tone="violet" onClick={runDemo}>
                Answer like a child who thinks “only meat has protein”
              </Button>{' '}
              <Button tone="blue" href={href.practice(DEMO)}>
                Open the practice it offers
              </Button>
            </p>
          </li>
          <li>
            <b>Or do it yourself:</b> open{' '}
            <a href={href.lesson('move-protein')}>Protein all around</a> and pick the answers that say meat is the only protein. A practice stop appears on the path.
          </li>
          <li>
            <b>Try a lesson with read-aloud</b> (the speaker button at the top of a lesson) and a game from the <a href={href.arcade}>Arcade</a>.
          </li>
        </ol>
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

      <section className="judges-card">
        <h2>What the AI thinks right now (this browser)</h2>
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
      </section>
    </main>
  );
}
