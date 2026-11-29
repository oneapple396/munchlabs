import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../art/icons';
import { Button, Dialog } from '../ui/ui';

/**
 * How to play: the same few numbered steps on a game's launch screen, in its in-game help (the "?" button, always
 * there) and in its pause menu, so the instructions are never more than one tap away.
 */
export interface HowStep {
  /** A small picture: an icon, a food, or key caps. */
  art: ReactNode;
  title: string;
  text: ReactNode;
}

export function HowSteps({ steps, compact }: { steps: HowStep[]; compact?: boolean }) {
  return (
    <ol className={`howto ${compact ? 'is-compact' : ''}`}>
      {steps.map((st, i) => (
        <li key={st.title}>
          <span className="howto-num" aria-hidden="true">
            {i + 1}
          </span>
          <span className="howto-art" aria-hidden="true">
            {st.art}
          </span>
          <span className="howto-words">
            <b>{st.title}</b>
            <span>{st.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Key caps laid out in rows like a keyboard (W above A S D), for showing keyboard controls next to the touch ones. */
export const Keys = ({ rows }: { rows: string[][] }) => (
  <span className="howto-keys">
    {rows.map((r) => (
      <span key={r.join('')} className="howto-keyrow">
        {r.map((x) => (
          <kbd key={x}>{x}</kbd>
        ))}
      </span>
    ))}
  </span>
);

/** An icon in a coloured circle, for a step's picture. */
export const StepIcon = ({ id, color }: { id: string; color: string }) => (
  <span className="howto-icon" style={{ background: color }}>
    <Icon id={id} size={26} />
  </span>
);

/** The in-game "How to play" card. */
export function HowToDialog({ title, intro, steps, onClose, button = 'Got it!', children }: { title: string; intro?: ReactNode; steps: HowStep[]; onClose: () => void; button?: string; children?: ReactNode }) {
  return (
    <Dialog title={`How to play ${title}`} onClose={onClose} className="howto-dialog">
      <p className="howto-kicker">How to play</p>
      <h2>{title}</h2>
      {intro}
      <HowSteps steps={steps} />
      {children}
      <Button big tone="coral" onClick={onClose}>
        {button}
      </Button>
    </Dialog>
  );
}

/**
 * Which games have shown their how-to this visit, so it opens by itself only the first time. Read during render and
 * recorded after mounting, so React's double rendering in development can't use up the first time.
 */
const shown = new Set<string>();
export function useFirstTime(key: string) {
  const [first] = useState(() => !shown.has(key));
  useEffect(() => {
    shown.add(key);
  }, [key]);
  return first;
}
