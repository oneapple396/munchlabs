import { useEffect, useState } from 'react';
import { play } from '../audio/sound';
import { Picture } from '../art/propArt';
import type { Controller } from './screens';
import type { Screen } from './types';

/**
 * A science story in order: each step has a picture, a short title and one or two sentences.
 * The track at the top shows the whole process at once, so the learner always sees where this step sits.
 */
export function Steps({ screen, ctl }: { screen: Extract<Screen, { kind: 'steps' }>; ctl: Controller }) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(1);
  const last = at === screen.steps.length - 1;
  const step = screen.steps[at]!;
  useEffect(() => {
    ctl.setAction({
      label: seen >= screen.steps.length ? 'Continue' : 'Next step',
      enabled: true,
      run: () => {
        if (seen >= screen.steps.length && last) return ctl.next();
        play('flip');
        const n = Math.min(screen.steps.length - 1, at + 1);
        setAt(n);
        setSeen((s) => Math.max(s, n + 1));
      },
    });
  }, [ctl, at, seen, last, screen.steps.length]);
  useEffect(() => ctl.say(`${step.title}. ${step.text}`), [ctl, step]);
  return (
    <div className="screen steps-screen">
      <header className="screen-head">
        <h1 tabIndex={-1} className="screen-title">
          {screen.title}
        </h1>
        {screen.prompt && <p className="screen-sub">{screen.prompt}</p>}
      </header>
      <ol className="steps-track" aria-label="Steps">
        {screen.steps.map((s, i) => (
          <li key={s.title} className={`${i === at ? 'is-on' : ''} ${i < seen ? 'is-seen' : ''}`}>
            <button type="button" disabled={i >= seen} onClick={() => setAt(i)} aria-current={i === at ? 'step' : undefined} aria-label={`Step ${i + 1}: ${s.title}`}>
              <Picture id={s.art} size={44} />
            </button>
          </li>
        ))}
      </ol>
      <div className="steps-card" key={at}>
        <span className="steps-num">Step {at + 1} of {screen.steps.length}</span>
        <div className="steps-art">
          <Picture id={step.art} size={150} />
        </div>
        <h2>{step.title}</h2>
        <p>{step.text}</p>
      </div>
    </div>
  );
}
