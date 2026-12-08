import { useEffect } from 'react';
import { Icon } from '../art/icons';
import { chefSentences, narrator, useNarration } from '../narration/narration';
import { useProgress } from '../progress/store';
import { setSound } from '../ui/ui';
import { CHEF } from './chefShow';

/** Chef Rosa: an original cartoon kid chef (chef hat, two hair puffs, red scarf, big smile). */
export function ChefFace({ size = 96, talking = false }: { size?: number; talking?: boolean }) {
  return (
    <svg className={`chef-face ${talking ? 'is-talking' : ''}`} viewBox="0 0 120 130" width={size} height={size * (130 / 120)} aria-hidden="true">
      {/* hat */}
      <path d="M30 50 C14 46 14 20 34 22 C36 6 58 2 64 16 C74 4 98 10 92 28 C108 30 106 52 90 50 Z" fill="#fff" stroke="#2b2350" strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="32" y="44" width="56" height="14" rx="4" fill="#fff" stroke="#2b2350" strokeWidth="3.5" />
      {/* hair puffs */}
      <circle cx="22" cy="78" r="12" fill="#5a2e1a" stroke="#2b2350" strokeWidth="3" />
      <circle cx="98" cy="78" r="12" fill="#5a2e1a" stroke="#2b2350" strokeWidth="3" />
      <circle cx="30" cy="70" r="4" fill="#e63946" />
      <circle cx="90" cy="70" r="4" fill="#e63946" />
      {/* hair */}
      <path d="M26 66 C22 52 34 54 40 56 L80 56 C88 54 98 52 94 66 C100 80 96 96 88 100 L32 100 C24 96 20 80 26 66 Z" fill="#5a2e1a" />
      {/* face */}
      <ellipse cx="60" cy="80" rx="28" ry="27" fill="#f4c29a" stroke="#2b2350" strokeWidth="3.5" />
      <circle cx="44" cy="88" r="6" fill="#f59a8b" opacity="0.7" />
      <circle cx="76" cy="88" r="6" fill="#f59a8b" opacity="0.7" />
      <circle cx="49" cy="76" r="5" fill="#2b2350" />
      <circle cx="71" cy="76" r="5" fill="#2b2350" />
      <circle cx="51" cy="74" r="1.8" fill="#fff" />
      <circle cx="73" cy="74" r="1.8" fill="#fff" />
      <path className="chef-mouth" d="M48 90 q12 14 24 0 z" fill="#c4314b" stroke="#2b2350" strokeWidth="3" strokeLinejoin="round" />
      {/* scarf */}
      <path d="M36 104 L84 104 L78 116 L60 112 L42 116 Z" fill="#e63946" stroke="#2b2350" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M60 110 l-6 16 l8 -4 l6 4 z" fill="#e63946" stroke="#2b2350" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Rosa's speech bubble: her lines, read aloud in her voice when they appear (`auto`), with the sentence being said
 * picked out (and the joke in bold). One button hears it again or stops; one switch mutes the voice and the kitchen sounds together.
 */
export function ChefSays({ text, auto = true, joke = [], live = false, children }: { text: string; auto?: boolean; joke?: string[]; live?: boolean; children?: React.ReactNode }) {
  // An AI answer (`live`) is read with sayLive, like Pip's answers; Rosa's written lines with sayChef.
  const say = (t: string) => (live ? narrator.sayLive(t) : narrator.sayChef(t));
  const { speaking, text: current, part } = useNarration();
  const on = useProgress().settings.sound;
  const mine = speaking && current === text;
  useEffect(() => {
    if (auto && !narrator.isMuted()) say(text);
    return () => {
      if (narrator.get().text === text) narrator.stop();
    };
  }, [text, auto]);
  const lines = chefSentences(text);
  return (
    <div className="chef-says">
      <ChefFace talking={mine} />
      <div className="chef-bubble">
        <p className="chef-name">{CHEF.name}</p>
        <p className="chef-words">
          {lines.map((l, i) => (
            <span key={i} className={`${mine && !live && i === part ? 'is-on' : ''} ${joke.some((j) => j.includes(l)) ? 'is-joke' : ''}`}>
              {l}{' '}
            </span>
          ))}
        </p>
        {children}
        <div className="chef-controls">
          {narrator.canSayLive() && (
            <button
              type="button"
              className="listen-btn"
              onClick={() => {
                if (mine) return narrator.stop();
                if (narrator.isMuted()) setSound(true);
                say(text);
              }}
            >
              <Icon id={mine ? 'stop' : 'speak'} size={20} /> {mine ? 'Stop' : 'Hear Chef Rosa'}
            </button>
          )}
          <button type="button" className={`kitchen-mute ${on ? '' : 'is-off'}`} aria-pressed={!on} onClick={() => setSound(!on)}>
            <Icon id={on ? 'speak' : 'mute'} size={20} /> {on ? 'Voice and sounds on' : 'Muted'}
          </button>
        </div>
      </div>
    </div>
  );
}
