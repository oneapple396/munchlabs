import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { href, go } from '../app/router';
import { play } from '../audio/sound';
import { Icon } from '../art/icons';
import { CONTENT_UNLOCKS, SHOWN_GAMES } from '../games/games';
import type { RewardStop } from '../learn/types';
import { store } from '../progress/store';
import { Button, prefersReducedMotion } from '../ui/ui';
import { Sticker } from '../ui/Sticker';

/**
 * Opening a chest (or a unit's trophy chest) on the path, as a little ceremony: the chest flies to the middle of a
 * green screen, the child taps it three times (it wobbles harder and glows brighter each time), then the lid bursts
 * open, the sticker rises out, and the chest drops away off the bottom of the screen, leaving the reward.
 * The reward is only claimed when the chest opens, so closing early leaves it waiting on the path.
 */
const TAPS = 3;
const PROMPTS = ['Tap the chest!', 'Again!', 'One more tap!'];
type Phase = 'arrive' | 'ready' | 'open' | 'fall' | 'done';

export function ChestOpening({ reward, from, finale, onClose }: { reward: RewardStop; from?: DOMRect | null; finale?: boolean; onClose: () => void }) {
  const calm = prefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('arrive');
  const [taps, setTaps] = useState(0);
  const timers = useRef<number[]>([]);
  const chestBtn = useRef<HTMLButtonElement>(null);
  const doneBtn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const golden = reward.kind === 'trophy';
  const games = SHOWN_GAMES.filter((g) => reward.unlocks?.includes(g.id));
  const extras = (reward.unlocks ?? []).flatMap((id) => (CONTENT_UNLOCKS[id] && SHOWN_GAMES.some((g) => g.id === CONTENT_UNLOCKS[id]!.game) ? [{ id, ...CONTENT_UNLOCKS[id]! }] : []));
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, calm ? Math.min(ms, 250) : ms));

  // Arrive, then wait for taps. The page behind doesn't scroll while the show is on.
  useEffect(() => {
    play('unlock');
    later(650, () => setPhase('ready'));
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const before = document.activeElement as HTMLElement | null;
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);
  useEffect(() => {
    if (phase === 'ready') chestBtn.current?.focus();
    if (phase === 'done') doneBtn.current?.focus();
  }, [phase]);

  // Escape leaves before the chest is open (it stays waiting) and closes the reward after.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (phase === 'arrive' || phase === 'ready' || phase === 'done')) close.current();
      if (e.key !== 'Tab' || !box.current) return;
      const stops = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled)')];
      if (!stops.length) return e.preventDefault();
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : i === stops.length - 1 ? 0 : i + 1;
      e.preventDefault();
      stops[next]!.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [phase]);

  const tap = () => {
    if (phase !== 'ready') return;
    const n = taps + 1;
    setTaps(n);
    if (n < TAPS) {
      play(n === 1 ? 'tap' : 'pop');
      return;
    }
    // Third tap: it opens, the reward is claimed and rises, then the chest falls away.
    store.claimReward(reward.id);
    play('power');
    setPhase('open');
    later(350, () => play('sticker'));
    later(1100, () => setPhase('fall'));
    later(1900, () => {
      setPhase('done');
      play('cheer');
    });
  };

  // Where the chest flew in from: its spot on the path, measured from the middle of the screen.
  const fromStyle =
    from && typeof window !== 'undefined'
      ? ({
          ['--from-x' as string]: `${Math.round(from.left + from.width / 2 - window.innerWidth / 2)}px`,
          ['--from-y' as string]: `${Math.round(from.top + from.height / 2 - window.innerHeight / 2)}px`,
          ['--from-s' as string]: Math.max(0.15, Math.min(0.5, from.width / 280)).toFixed(2),
        } as CSSProperties)
      : undefined;
  const opened = phase === 'open' || phase === 'fall' || phase === 'done';
  const left = TAPS - taps;

  return createPortal(
    <div ref={box} className={`chest-show is-${phase} ${golden ? 'is-golden' : ''} ${calm ? 'is-calm' : ''}`} role="dialog" aria-modal="true" aria-labelledby="chest-show-title">
      <div className="cs-rays" aria-hidden="true" />
      <p className="cs-eyebrow">{reward.title}</p>
      <h2 id="chest-show-title" className="cs-title" aria-live="polite">
        {opened ? `${reward.sticker.label} sticker!` : phase === 'arrive' ? 'Open chest' : PROMPTS[taps]}
      </h2>
      {/* always present (hidden once open) so the layout never jumps */}
      {(
        <ol className={`cs-dots ${opened ? 'is-gone' : ''}`} aria-hidden="true">
          {Array.from({ length: TAPS }, (_, i) => (
            <li key={i} className={i < taps ? 'is-on' : ''} />
          ))}
        </ol>
      )}

      <div className="cs-stage">
        <div className="cs-chest-wrap" style={fromStyle}>
          <button ref={chestBtn} type="button" className="cs-chest" onClick={tap} aria-disabled={phase !== 'ready'} aria-label={opened ? 'The chest is open' : `Open the chest: tap ${left} more ${left === 1 ? 'time' : 'times'}`}>
            {/* re-keyed on each tap so its wobble plays again; the button itself keeps focus */}
            <span className={`cs-wobble tap-${taps}`} key={taps}>
              <ChestArt golden={golden} />
            </span>
          </button>
          <span className="cs-shadow" aria-hidden="true" />
        </div>
        {opened && (
          <div className="cs-reward">
            <span className="cs-beam" aria-hidden="true" />
            <Sticker id={reward.sticker.id} art={reward.sticker.art} label={reward.sticker.label} fresh size={150} />
          </div>
        )}
        {opened && <Confetti />}
        {taps > 0 && !opened && <Sparks key={taps} n={taps} />}
      </div>

      <div className="cs-foot">
        {phase === 'done' ? (
          <div className="cs-card">
            {finale && <p className="cs-line cs-finale">You finished every unit. You’re a Meal Maker!</p>}
            {extras.map((x) => (
              <p key={x.id} className="cs-line">
                <Icon id="star" size={18} /> {x.text}
              </p>
            ))}
            {games.map((g) => (
              <div key={g.id} className="cs-game">
                <p>
                  <b>{g.name}</b> is open in the Arcade!
                </p>
                <Button big tone="coral" className="cs-play" iconAfter="next" onClick={() => go(href.play(g.id))}>
                  Play now
                </Button>
              </div>
            ))}
            <button ref={doneBtn} type="button" className="cs-continue" onClick={onClose}>
              Continue
            </button>
          </div>
        ) : (
          !opened && (
            <button type="button" className="cs-later" onClick={onClose} disabled={phase === 'arrive'}>
              Not now
            </button>
          )
        )}
      </div>
    </div>,
    document.body,
  );
}

/** A big, rounded treasure chest with a lid that swings open on its hinge. Golden for a unit's trophy. */
function ChestArt({ golden }: { golden: boolean }) {
  const wood = golden ? ['#FFD45C', '#F2B21C', '#C98A00'] : ['#E9A15C', '#D3833C', '#9C5A24'];
  const band = golden ? ['#9B7BF5', '#6F4FD8'] : ['#FFD166', '#E5A91E'];
  return (
    <svg viewBox="0 0 200 180" className="cs-svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="cs-inner" cx="0.5" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#FFF6C8" />
          <stop offset="0.45" stopColor="#FFD166" />
          <stop offset="1" stopColor="#E59A1C" />
        </radialGradient>
      </defs>
      {/* inside of the chest, glowing, seen once the lid lifts */}
      <path className="cs-inside" d="M28 84H172V96H28Z" fill="url(#cs-inner)" />
      {/* body */}
      <g className="cs-body">
        <path d="M24 84H176V150C176 160 169 166 159 166H41C31 166 24 160 24 150Z" fill={wood[1]} stroke={wood[2]} strokeWidth={5} strokeLinejoin="round" />
        <path d="M30 88H170V104H30Z" fill={wood[2]} opacity={0.35} />
        <path d="M24 128H176" stroke={wood[2]} strokeWidth={3} opacity={0.4} />
        <path d="M60 84V166M140 84V166" stroke={band[0]} strokeWidth={14} />
        <path d="M60 84V166M140 84V166" stroke={band[1]} strokeWidth={14} strokeDasharray="0 0" opacity={0.25} transform="translate(4 0)" />
        <path d="M34 150C34 156 38 159 44 159" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* lock */}
        <rect x={86} y={88} width={28} height={34} rx={8} fill={band[0]} stroke={band[1]} strokeWidth={3} />
        <circle cx={100} cy={102} r={4.5} fill={wood[2]} />
        <path d="M100 105V113" stroke={wood[2]} strokeWidth={4} strokeLinecap="round" />
      </g>
      {/* lid: hinged at its back edge */}
      <g className="cs-lid">
        <path d="M24 84C24 46 54 24 100 24S176 46 176 84Z" fill={wood[0]} stroke={wood[2]} strokeWidth={5} strokeLinejoin="round" />
        <path d="M40 70C46 50 66 38 92 36" stroke="#fff" strokeOpacity={0.45} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M60 30V84M140 30V84" stroke={band[0]} strokeWidth={14} />
        <path d="M24 84H176" stroke={wood[2]} strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* light leaking from the seam, brighter with every tap */}
      <path className="cs-seam" d="M30 84H170" stroke="#FFF3B0" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
}

/** A little burst of sparkles from the chest on each tap; more each time. */
function Sparks({ n }: { n: number }) {
  const count = 4 + n * 3;
  return (
    <span className="cs-sparks" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ ['--a' as string]: `${(360 / count) * i + n * 17}deg`, ['--d' as string]: `${70 + n * 22 + (i % 3) * 14}px` }} />
      ))}
    </span>
  );
}

/** Confetti that falls past the reward. */
function Confetti() {
  const colours = ['#FFD166', '#FF8066', '#5B9BF8', '#9B7BF5', '#FFFFFF', '#FF6FAE'];
  return (
    <span className="cs-confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          style={{
            ['--x' as string]: `${((i * 37) % 100) - 50}vw`,
            ['--r' as string]: `${(i * 53) % 360}deg`,
            ['--t' as string]: `${1.6 + ((i * 7) % 10) / 10}s`,
            ['--delay' as string]: `${((i * 13) % 10) / 25}s`,
            background: colours[i % colours.length],
          }}
        />
      ))}
    </span>
  );
}
