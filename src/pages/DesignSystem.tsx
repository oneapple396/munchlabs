import { useState } from 'react';
import { Pip, PIP_EXPRESSIONS, type PipMotion } from '../art/Pip';
import { Icon } from '../art/icons';
import { FoodArt } from '../art/foodArt';
import { href } from '../app/router';
import { candidates } from '../learn/coach';
import { emptyLearner, type LearnerModel } from '../learn/learner';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { ALL_LESSONS, UNITS } from '../learn/units';
import { PipCard } from '../ui/PipCard';
import { Button, IconButton } from '../ui/ui';

/** Sample learner states, so every kind of Pip suggestion can be seen without playing. */
const SAMPLE: LearnerModel = {
  ...emptyLearner(),
  concepts: { 'protein-sources': { p: 0.4, n: 6, best: 0.95 } },
  mis: { 'carbs-are-sugar': { lo: 2.2, hits: 2, clears: 0 }, 'protein-only-animals': { lo: -2.5, hits: 2, clears: 3 } },
  practiced: { 'protein-only-animals': 1 },
};
const SAMPLES = candidates(SAMPLE, [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)], href);

const COLORS: [string, string, string][] = [
  ['--sky', 'Page', 'The calm neutral behind everything'],
  ['--surface', 'Surface', 'Cards, sheets, lesson screens'],
  ['--line', 'Line', '1 px borders'],
  ['--ink', 'Ink', 'Headings'],
  ['--text-soft', 'Soft text', 'Secondary text (4.5:1 on white)'],
  ['--accent', 'Accent', 'The one interface blue: primary actions, links, selection'],
  ['--ai', 'AI', 'Pip and the engine only'],
  ['--good', 'Success', 'Feedback only'],
  ['--notyet', 'Not yet', 'Feedback only, never alarm red'],
];

/** Development only: the 2D design system on one page (part of #/gallery). */
export function DesignSystem() {
  const [motion, setMotion] = useState<PipMotion>('idle');
  return (
    <section className="ds">
      <header className="ds-head">
        <p className="ds-eyebrow">Milestone 2D</p>
        <h2>Design system</h2>
        <p>One calm interface; playfulness comes from the content, Pip, animation and the arcade. Rules: docs/2d/DESIGN-SYSTEM.md.</p>
      </header>

      <h3>Typography</h3>
      <div className="ds-panel ds-type">
        <p className="ds-t1">Outfit 700 · Headline</p>
        <p className="ds-t2">Outfit 700 · Screen title</p>
        <p className="ds-t3">Outfit 700 · Card title</p>
        <p className="ds-body">Plus Jakarta Sans · Body text for lessons and the interface. Short lines, generous spacing.</p>
        <p className="ds-small">Plus Jakarta Sans · Small print and captions</p>
        <p className="ds-eyebrow">Eyebrow · uppercase label</p>
      </div>

      <h3>Colour</h3>
      <div className="ds-swatches">
        {COLORS.map(([v, name, use]) => (
          <figure key={v} className="ds-swatch">
            <span style={{ background: `var(${v})` }} />
            <figcaption>
              <b>{name}</b> <code>{v}</code>
              <br />
              {use}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="ds-small">Unit colours are accents only: a stripe, a number tile, the path.</p>
      <div className="ds-row">
        {UNITS.map((u) => (
          <span key={u.id} className="ds-unit" style={{ ['--unit' as string]: u.color }}>
            {u.number}
          </span>
        ))}
      </div>

      <h3>Radius scale</h3>
      <div className="ds-row">
        {(['--r-xs', '--r-s', '--r-m', '--r-l'] as const).map((r) => (
          <span key={r} className="ds-radius" style={{ borderRadius: `var(${r})` }}>
            {r}
          </span>
        ))}
      </div>

      <h3>Buttons</h3>
      <div className="ds-row">
        <Button tone="blue" iconAfter="next">
          Primary
        </Button>
        <Button tone="plain">Secondary</Button>
        <Button tone="violet">AI (Pip only)</Button>
        <Button tone="mint">Success</Button>
        <Button disabled>Disabled</Button>
        <IconButton icon="close" label="Close" />
      </div>
      <div className="ds-row">
        <Button big tone="coral" iconAfter="next">
          Continue (big)
        </Button>
      </div>

      <h3>Surfaces</h3>
      <div className="ds-row ds-surfaces">
        <div className="ds-card">
          <b>Information card</b>
          <p>White, 1 px line, a near-invisible shadow. Never a box inside a box.</p>
        </div>
        <button type="button" className="choice">
          <FoodArt id="banana" size={56} />
          <span>Tappable tile</span>
        </button>
        <button type="button" className="choice is-on">
          <FoodArt id="apple" size={56} />
          <span>Selected</span>
        </button>
        <button type="button" className="choice is-right">
          <FoodArt id="carrot" size={56} />
          <span>Right</span>
        </button>
      </div>

      <h3>Icons</h3>
      <div className="ds-row">
        {['next', 'back', 'close', 'check', 'speak', 'mute', 'replay', 'swap', 'info', 'star', 'book', 'trail', 'arcade', 'question', 'lock', 'music'].map((i) => (
          <span key={i} className="ds-icon" title={i}>
            <Icon id={i} size={28} />
          </span>
        ))}
      </div>

      <h3>Pip: expressions</h3>
      <div className="ds-row">
        {(['none', 'idle', 'think', 'cheer'] as const).map((m) => (
          <Button key={m} tone={motion === m ? 'violet' : 'plain'} onClick={() => setMotion(m)}>
            Motion: {m}
          </Button>
        ))}
      </div>
      <div className="ds-pips">
        {PIP_EXPRESSIONS.map((e) => (
          <figure key={e}>
            <Pip expression={e} motion={motion} size={110} />
            <figcaption>{e}</figcaption>
          </figure>
        ))}
      </div>
      <p className="ds-small">Inside science explanations Pip stays still (motion “none”); motion is for suggestions and celebrations. All motion stops under reduced-motion settings.</p>

      <h3>AI interventions</h3>
      <div className="ds-cards">
        {SAMPLES.map((n) => (
          <PipCard key={n.id} nudge={n} />
        ))}
      </div>
      <p className="ds-small">Shown on the lesson-complete screen and on return to the Adventure; never inside a lesson explanation or a game.</p>

      <h3>Adventure (calm) and Arcade (energetic)</h3>
      <div className="ds-row ds-worlds">
        <div className="unit ds-mini-unit" style={{ ['--unit' as string]: UNITS[0]!.color }}>
          <div className="unit-head">
            <span className="unit-num">Unit 1</span>
            <h2>{UNITS[0]!.title}</h2>
            <p>{UNITS[0]!.about}</p>
          </div>
        </div>
        <div className="ds-arcade">
          <span className="ds-arcade-tag">Arcade</span>
          <b>Bold colour, depth and motion live here.</b>
          <span className="ds-arcade-play">
            <Icon id="next" size={20} /> Play
          </span>
        </div>
      </div>
    </section>
  );
}
