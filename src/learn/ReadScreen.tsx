import { useEffect, useRef, useState } from 'react';
import { play } from '../audio/sound';
import { Picture } from '../art/propArt';
import { narrator, useNarration } from '../narration/narration';
import { SCENES } from './live/scenes';
import { H, useClock, W } from './live/kit';
import { introText, labelled, readSection } from './speech';
import { Title, useContinue, type Props } from './screens';

/**
 * The opening explainer: a live diagram drawn for this lesson, and the sections that explain the big question.
 * The diagram follows along: while the explainer is read aloud it shows the section being read; otherwise it shows the
 * section the child taps, or the one they scroll to. Its parts can be tapped too, and every word here can be heard.
 */
export function Read({ screen, ctl }: Props<'read'>) {
  const [open, setOpen] = useState<string | null>(null);
  const [chosen, setChosen] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const { speaking, text, part } = useNarration();
  const list = useRef<HTMLOListElement>(null);
  const scrolled = useRef(false);
  useContinue(ctl, true);
  const intro = introText(screen);
  const reading = speaking && text === intro;
  // Part 0 is the title; part 1 is the first section.
  const active = reading ? Math.max(0, Math.min(screen.sections.length - 1, part - 1)) : chosen;
  useEffect(() => {
    if (reading) setChosen(Math.max(0, part - 1));
  }, [reading, part]);
  useEffect(() => setPicked(null), [active]);

  // Scrolling through the sections moves the diagram along (only once the child has scrolled).
  useEffect(() => {
    const el = list.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const onScroll = () => (scrolled.current = true);
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        if (!scrolled.current || narrator.get().speaking) return;
        const seen = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.i));
        if (seen.length) setChosen(Math.min(...seen));
      },
      { rootMargin: '-40% 0px -45% 0px' },
    );
    el.querySelectorAll('[data-i]').forEach((li) => io.observe(li));
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const choose = (i: number) => {
    play('tap');
    setChosen(i);
    ctl.say(readSection(screen.sections[i]!));
  };
  const word = screen.words?.find((w) => w.term === open);
  const scene = screen.scene ? SCENES[screen.scene] : undefined;

  return (
    <div className="screen screen-read">
      <Title>{screen.title}</Title>
      <div className={`read-layout ${scene ? 'has-stage' : ''} ${scene ? 'text-under' : ''}`}>
        {scene ? (
          <Stage
            scene={screen.scene!}
            step={active}
            steps={screen.sections.map((s) => s.head)}
            onStep={choose}
            picked={picked}
            pick={(id) => {
              const tip = scene.tips[id];
              if (!tip) return;
              play('pop');
              setPicked(id === picked ? null : id);
              if (id !== picked) ctl.say(labelled(tip.name, tip.text));
            }}
          />
        ) : (
          screen.art && (
            <div className="read-art" aria-hidden="true">
              <Picture id={screen.art} size={150} />
            </div>
          )
        )}
        {scene ? (
          <ReadNow
            sections={screen.sections}
            at={active}
            reading={reading}
            go={(i) => {
              play('tap');
              setChosen(i);
              // Reading the whole explainer moves on by itself; tapping a part while it reads stops it there.
              if (reading) narrator.stop();
            }}
          />
        ) : (
        <ol className="read-sections" ref={list}>
          {screen.sections.map((s, i) => (
            <li key={i} data-i={i}>
              <button type="button" className={`read-section ${i === active ? 'is-active' : ''}`} aria-current={i === active ? 'step' : undefined} onClick={() => choose(i)}>
                <span className="read-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="read-body">
                  <b className="read-head">{s.head}</b>
                  <span className="read-text">{s.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        )}
      </div>
      {screen.words && (
        <div className="read-words">
          <span className="read-words-label">Key words</span>
          <div className="read-word-row" role="group" aria-label="Key words to open">
            {screen.words.map((w) => (
              <button
                key={w.term}
                type="button"
                className={`read-word ${open === w.term ? 'is-open' : ''}`}
                aria-expanded={open === w.term}
                onClick={() => {
                  play('flip');
                  setOpen(open === w.term ? null : w.term);
                  if (open !== w.term) ctl.say(labelled(w.term, w.text));
                }}
              >
                {w.term}
              </button>
            ))}
          </div>
          {word && (
            <p className="read-meaning" aria-live="polite">
              <b>{word.term}:</b> {word.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** The words for the part the diagram shows, right under it: the child reads them, or presses Listen to hear them. */
export function ReadNow({ sections, at, reading, go }: { sections: { head: string; text: string }[]; at: number; reading: boolean; go: (i: number) => void }) {
  const s = sections[at]!;
  const last = sections.length - 1;
  return (
    <section className={`read-now ${reading ? 'is-reading' : ''}`} aria-live="polite" aria-label={`Part ${at + 1} of ${sections.length}`}>
      <h3 className="read-now-head">
        <span className="read-num" aria-hidden="true">
          {at + 1}
        </span>
        {s.head}
      </h3>
      <p className="read-now-text">{s.text}</p>
      <div className="read-now-nav">
        <button type="button" className="btn btn-plain" disabled={at === 0} onClick={() => go(at - 1)}>
          ‹ Back
        </button>
        <span className="read-now-count">
          Part {at + 1} of {sections.length}
        </span>
        <button type="button" className="btn btn-blue" disabled={at === last} onClick={() => go(at + 1)}>
          Next part ›
        </button>
      </div>
    </section>
  );
}

/** The live diagram's frame: the scene, the section it shows, buttons to move between sections, and tapped tips. */
function Stage({ scene, step, steps, onStep, pick, picked }: { scene: string; step: number; steps: string[]; onStep: (i: number) => void; pick: (id: string) => void; picked: string | null }) {
  const { t, host } = useClock();
  const { Scene, tips } = SCENES[scene]!;
  const tip = picked ? tips[picked] : undefined;
  return (
    <figure className="live-stage" ref={host} data-scene={scene}>
      <div className="live-frame">
        <svg viewBox={`0 0 ${W} ${H}`} className="live-svg" role="group" aria-label={`Live diagram: ${steps[step]}. Tap the parts to learn more.`}>
          <Scene step={step} t={t} pick={pick} picked={picked} />
        </svg>
        <span className="live-now" aria-hidden="true">
          <i>{step + 1}</i> {steps[step]}
        </span>
      </div>
      <figcaption className="live-foot">
        <div className="live-dots" role="group" aria-label="Show a part of the explainer">
          {steps.map((s, i) => (
            <button key={i} type="button" className={`live-dot ${i === step ? 'is-on' : ''}`} aria-label={`Show part ${i + 1}: ${s}`} aria-pressed={i === step} onClick={() => onStep(i)}>
              {i + 1}
            </button>
          ))}
        </div>
        <p className={`live-tip ${tip ? 'is-open' : ''}`} aria-live="polite">
          {tip ? (
            <>
              <b>{tip.name}:</b> {tip.text}
            </>
          ) : (
            'Tap the glowing parts to explore!'
          )}
        </p>
      </figcaption>
    </figure>
  );
}
