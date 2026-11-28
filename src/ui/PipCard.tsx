import { useEffect, useMemo, useState } from 'react';
import { Pip } from '../art/Pip';
import { href } from '../app/router';
import { candidates, pickNudge, type Nudge, type Place } from '../learn/coach';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { ALL_LESSONS } from '../learn/units';
import { store, useProgress } from '../progress/store';

/** Suggestions already shown in this visit, so Pip never repeats itself while the app is open. */
const seenThisVisit = new Set<string>();
/** For tests: forget the visit. */
export const resetPipVisit = () => seenThisVisit.clear();

const LESSONS = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];

/** The one suggestion Pip has for this place right now (fixed for the life of the card). */
export function useNudge(place: Place): Nudge | null {
  const progress = useProgress();
  const [nudge] = useState(() => pickNudge(progress.learner, Date.now(), place, seenThisVisit, candidates(progress.learner, LESSONS, href)));
  useEffect(() => {
    if (!nudge) return;
    seenThisVisit.add(nudge.id);
    store.nudgeShown(nudge.id);
    if (nudge.kind === 'celebrate' && nudge.mis) store.nudgeCelebrated(nudge.mis);
  }, [nudge]);
  return nudge;
}

/** Pip's suggestion: the AI's voice in the interface. One clear action; "Not now" never costs anything. */
export function PipCard({ nudge, onDone }: { nudge: Nudge; onDone?: () => void }) {
  const [gone, setGone] = useState(false);
  const why = useMemo(() => nudge.evidence, [nudge]);
  if (gone) return null;
  const close = () => {
    setGone(true);
    onDone?.();
  };
  return (
    <section className={`pip-card is-${nudge.kind}`} aria-label="A suggestion from Pip" aria-live="polite">
      <Pip expression={nudge.expression} motion={nudge.kind === 'celebrate' ? 'cheer' : 'idle'} size={76} className="pip-card-pip" />
      <div className="pip-card-text">
        <p className="pip-card-eyebrow">Pip · your learning guide</p>
        <h2 className="pip-card-title">{nudge.title}</h2>
        <p className="pip-card-body">{nudge.body}</p>
        <p className="pip-card-why">
          <span>{nudge.kind === 'celebrate' ? 'What Pip noticed:' : 'Why Pip suggests this:'}</span> {why}
        </p>
        <div className="pip-card-actions">
          {nudge.action.href ? (
            <a className="pip-btn" href={nudge.action.href} onClick={() => setGone(true)}>
              {nudge.action.label}
            </a>
          ) : (
            <button type="button" className="pip-btn" onClick={close}>
              {nudge.action.label}
            </button>
          )}
          {nudge.kind !== 'celebrate' && (
            <button
              type="button"
              className="pip-later"
              onClick={() => {
                store.nudgeDismissed(nudge.id);
                close();
              }}
            >
              Not now
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Drop-in: shows Pip's suggestion for a place, if the evidence supports one. */
export function PipNudge({ place }: { place: Place }) {
  const nudge = useNudge(place);
  return nudge ? <PipCard nudge={nudge} /> : null;
}
