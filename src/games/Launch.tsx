import { useEffect, useRef, type ReactNode } from 'react';
import { href } from '../app/router';
import { play } from '../audio/sound';
import { Icon } from '../art/icons';
import { IconButton } from '../ui/ui';
import { HowSteps, type HowStep } from './HowTo';

export interface Difficulty<T extends string> {
  id: T;
  label: string;
  /** One short line: what changes. */
  about: string;
}

/**
 * The one screen between the Arcade and playing: big artwork, the title, one line of goal, three large
 * difficulty tiles and a Play button. Anything else (missions, days, free play) is a small secondary link.
 * Built so a child can start in two taps with almost no reading.
 */
export function Launch<T extends string>({
  title,
  goal,
  art,
  theme,
  difficulties,
  value,
  onChange,
  onPlay,
  extras,
  how,
}: {
  /** The game's how-to-play steps, shown under the Play button. */
  how?: HowStep[];
  title: string;
  goal: string;
  art: ReactNode;
  theme: { bg: string; ink: string; accent: string; edge: string };
  difficulties: Difficulty<T>[];
  value: T;
  onChange: (v: T) => void;
  onPlay: () => void;
  extras?: ReactNode;
}) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div className="launch" style={{ ['--l-bg' as string]: theme.bg, ['--l-ink' as string]: theme.ink, ['--l-accent' as string]: theme.accent, ['--l-edge' as string]: theme.edge }}>
      <div className="launch-top">
        <IconButton icon="back" label="Back to the Arcade" href={href.arcade} />
      </div>
      <div className="launch-art" aria-hidden="true">
        {art}
      </div>
      <h1 tabIndex={-1} ref={head}>
        {title}
      </h1>
      <p className="launch-goal">{goal}</p>
      <div className="launch-levels" role="radiogroup" aria-label="Difficulty">
        {difficulties.map((d, i) => (
          <button
            key={d.id}
            type="button"
            role="radio"
            aria-checked={value === d.id}
            className={`launch-level ${value === d.id ? 'is-on' : ''}`}
            onClick={() => {
              play('tap');
              onChange(d.id);
            }}
          >
            <span className="launch-bolts" aria-hidden="true">
              {[0, 1, 2].map((k) => (
                <span key={k} className={k <= i ? 'is-lit' : ''}>
                  <Icon id="bolt" size={20} />
                </span>
              ))}
            </span>
            <b>{d.label}</b>
            <span className="launch-about">{d.about}</span>
          </button>
        ))}
      </div>
      <button type="button" className="launch-play" onClick={onPlay}>
        <Icon id="next" size={28} /> Play
      </button>
      {extras && <div className="launch-extras">{extras}</div>}
      {how && (
        <section className="launch-how" aria-labelledby="launch-how-title">
          <h2 id="launch-how-title">How to play</h2>
          <HowSteps steps={how} />
        </section>
      )}
    </div>
  );
}
