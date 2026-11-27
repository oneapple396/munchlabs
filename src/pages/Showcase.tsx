import { Buddy } from '../art/Buddy';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { Button } from '../ui/ui';

/** Development-only: every core component in every state, side by side, for checking in real renders. */
export function Showcase() {
  const tones = ['coral', 'blue', 'mint', 'violet', 'plain'] as const;
  return (
    <section className="showcase" aria-label="Component showcase">
      <h2>Buttons</h2>
      <div className="sc-row">
        {tones.map((t) => (
          <Button key={t} tone={t}>
            {t[0]!.toUpperCase() + t.slice(1)}
          </Button>
        ))}
        <Button tone="coral" big iconAfter="next">
          Continue
        </Button>
        <Button tone="coral" disabled>
          Disabled
        </Button>
      </div>
      <h2>Answer choices</h2>
      <div className="choices n4 sc-choices">
        {[
          ['', 'Resting'],
          ['is-on', 'Selected'],
          ['is-right', 'Correct'],
          ['is-wrong', 'Not quite'],
        ].map(([cls, label]) => (
          <button key={label} type="button" className={`choice ${cls}`}>
            <Picture id="lentils" size={64} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <h2>Lesson nodes</h2>
      <ol className="sc-nodes" style={{ ['--unit' as string]: '#FF8066', ['--unit-deep' as string]: '#B93418' }}>
        {(['done', 'next', 'open', 'locked'] as const).map((st) => (
          <li key={st} className={`stop lesson is-${st}`}>
            <button type="button" className="node">
              <span className="node-plate">
                <Picture id={st === 'locked' ? 'lock' : 'egg'} size={st === 'next' ? 58 : 50} />
              </span>
              {st === 'done' && (
                <span className="node-check" aria-hidden="true">
                  <Icon id="check" size={16} />
                </span>
              )}
            </button>
            <span className="node-name">{st}</span>
          </li>
        ))}
        <li className="stop practice">
          <span className="node practice-node">
            <span className="node-plate">
              <Picture id="magnifier" size={44} />
            </span>
          </span>
          <span className="node-name">practice</span>
        </li>
      </ol>
      <h2>Claim and prediction</h2>
      <span className="predict-tag">Predict first</span>
      <figure className="claim">
        <Buddy who="momo" mood="think" size={92} />
        <blockquote>“I didn’t play any sports today, so my body doesn’t need food.”</blockquote>
      </figure>
      <h2>Level and XP</h2>
      <div className="sc-row">
        <span className="level-chip">
          <b>Level 3</b>
          <span className="level-bar">
            <span style={{ width: '45%' }} />
          </span>
        </span>
        <div className="xp-row">
          <span className="xp-gain">+20 XP</span>
          <span className="xp-level">Level 3</span>
          <span className="level-bar wide">
            <span style={{ width: '70%' }} />
          </span>
        </div>
      </div>
      <h2>Difficulty tiles</h2>
      <div className="launch sc-launch" style={{ ['--l-bg' as string]: '#18245a', ['--l-ink' as string]: '#fff', ['--l-accent' as string]: '#9B7BF5', ['--l-edge' as string]: '#5b36c9' }}>
        <div className="launch-levels">
          {['Easy', 'Normal', 'Hard'].map((l, i) => (
            <button key={l} type="button" className={`launch-level ${i === 1 ? 'is-on' : ''}`}>
              <span className="launch-bolts">
                {[0, 1, 2].map((k) => (
                  <span key={k} className={k <= i ? 'is-lit' : ''}>
                    <Icon id="bolt" size={20} />
                  </span>
                ))}
              </span>
              <b>{l}</b>
            </button>
          ))}
        </div>
        <button type="button" className="launch-play">
          <Icon id="next" size={28} /> Play
        </button>
      </div>
    </section>
  );
}
