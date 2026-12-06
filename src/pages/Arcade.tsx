import type { ReactNode } from 'react';
import { href } from '../app/router';
import { Buddy } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { GAMES, SHOWN_GAMES } from '../games/games';
import { useProgress } from '../progress/store';
import { useFirstName } from '../profile/name';

/** Each game's own look on its card. */
const LOOK: Record<string, { tag: string; bg: string; accent: string; edge: string; art: () => ReactNode }> = {
  'build-a-plate': {
    tag: 'Cook and serve',
    bg: 'linear-gradient(#ffe9c7, #ffd9a6)',
    accent: '#e8603c',
    edge: '#a8381c',
    art: () => (
      <>
        <span className="gc-awning" />
        <span className="gc-pan" />
        <span className="gc-food a">
          <FoodArt id="egg" size={64} />
        </span>
        <span className="gc-food b">
          <FoodArt id="tomato" size={52} />
        </span>
        <span className="gc-buddy">
          <Buddy who="momo" mood="cheer" pose="up" size={104} />
        </span>
      </>
    ),
  },
  'snack-blaster': {
    tag: 'Aim and blast',
    bg: 'radial-gradient(circle at 25% 30%, rgb(163 91 255 / 0.75), transparent 45%), radial-gradient(circle at 80% 80%, rgb(31 224 208 / 0.55), transparent 45%), radial-gradient(circle at 70% 10%, rgb(255 95 162 / 0.45), transparent 40%), #0b0e33',
    accent: '#0b7f95',
    edge: '#075a6a',
    art: () => (
      <>
        {['apple', 'lentils', 'milk', 'broccoli'].map((f, i) => (
          <span key={f} className="gc-bubble" style={{ ['--i' as string]: i }}>
            <FoodArt id={f} size={44} shadow={false} />
          </span>
        ))}
        <span className="gc-laser" />
        <span className="gc-cannon" />
      </>
    ),
  },
  'grocery-quest': {
    tag: 'Explore and shop',
    bg: 'linear-gradient(#e3f7ea, #c4ecd3)',
    accent: '#2f9e5b',
    edge: '#1f7a43',
    art: () => (
      <>
        <span className="gc-aisle">
          {['apple', 'carrot', 'bread', 'watermelon'].map((f) => (
            <span key={f} className="gc-shelf-food">
              <FoodArt id={f} size={42} shadow={false} />
            </span>
          ))}
        </span>
        <span className="gc-buddy">
          <Buddy who="sunny" mood="happy" pose="wave" size={96} />
        </span>
      </>
    ),
  },
};

/** Which lesson's ideas each game uses. */
const PRACTICES: Record<string, string> = {
  'build-a-plate': 'Food groups and building a balanced meal',
  'snack-blaster': 'Nutrients in real foods, with USDA numbers',
  'grocery-quest': 'Reading food labels and choosing foods',
};

function GameCard({ id, featured }: { id: string; featured?: boolean }) {
  const progress = useProgress();
  const g = GAMES.find((x) => x.id === id)!;
  const look = LOOK[g.id]!;
  const stars = Object.entries(progress.games[g.id]?.levels ?? {})
    .filter(([k]) => !k.startsWith('seen-'))
    .reduce((a, [, b]) => a + b, 0);
  return (
    <li className={`game-tile ${featured ? 'is-featured' : ''}`} style={{ ['--gc-accent' as string]: look.accent, ['--gc-edge' as string]: look.edge }}>
      <a href={href.play(g.id)} className="game-tile-link" aria-label={`Play ${g.name}. ${g.about}`}>
        <div className="game-card-art game-tile-art" style={{ background: look.bg }} aria-hidden="true">
          <div className="gc-scene">{look.art()}</div>
        </div>
        <div className="game-tile-body">
          <span className="game-tile-tag">{look.tag}</span>
          {featured ? <h2>{g.name}</h2> : <h3>{g.name}</h3>}
          <p>{g.about}</p>
          <p className="game-tile-uses">
            <Icon id="book" size={16} /> {PRACTICES[g.id]}
          </p>
          <span className="game-tile-foot">
            <span className="game-tile-play">
              Play <Icon id="next" size={18} />
            </span>
            {stars > 0 && (
              <span className="game-tile-stars">
                <Icon id="star" size={16} /> {stars} {stars === 1 ? 'star' : 'stars'}
              </span>
            )}
          </span>
        </div>
      </a>
    </li>
  );
}

/** The Arcade: every game is open from the start. Progress adds new days, targets and aisles inside them. */
export function Arcade() {
  const progress = useProgress();
  const name = useFirstName();
  const total = SHOWN_GAMES.reduce((n, g) => n + Object.entries(progress.games[g.id]?.levels ?? {}).filter(([k]) => !k.startsWith('seen-')).reduce((a, [, b]) => a + b, 0), 0);
  const [first, ...rest] = SHOWN_GAMES;
  return (
    <main className="page arcade-page">
      <header className="page-head">
        <div className="page-head-text">
          <p className="eyebrow">Arcade</p>
          <h1>{name ? `Ready to play, ${name}?` : 'Play with what you learned'}</h1>
          <p className="page-lead">{first ? 'Start with Pip’s Food Check-up, then play games that use the ideas from your lessons. Every game is open, any time.' : 'Start with Pip’s Food Check-up, then make a story with Pip’s Food Quest. Both are open, any time.'}</p>
        </div>
        {first && (
          <div className="page-head-side">
            <span className="stars-chip">
              <Icon id="star" size={18} /> <b>{total}</b> {total === 1 ? 'star' : 'stars'} earned
            </span>
          </div>
        )}
      </header>
      <a className="quest-promo is-checkup is-first" href={href.checkup}>
        <span className="quest-promo-icon" aria-hidden="true">
          <Pip expression="curious" motion="idle" size={96} />
        </span>
        <span className="quest-promo-text">
          <span className="game-tile-tag">AI tips, just for you</span>
          <b>Pip’s Food Check-up</b>
          <span>Start here! Tap the foods you eat, build your plate and count your water. Pip’s AI finds your food superpowers, tells you what your body would love more of, and picks recipes to cook.</span>
        </span>
        <span className="game-tile-play">
          Play <Icon id="next" size={18} />
        </span>
      </a>
      {first && (
        <ul className="game-tiles">
          <GameCard id={first.id} featured />
          {rest.map((g) => (
            <GameCard key={g.id} id={g.id} />
          ))}
        </ul>
      )}
      <section className="ai-games" aria-labelledby="ai-games-title">
        <h2 id="ai-games-title">New! A story game made by AI, just for you</h2>
        <a className="quest-promo is-quest" href={href.quest}>
          <span className="quest-promo-icon" aria-hidden="true">
            <Pip expression="wave" motion="idle" size={96} />
          </span>
          <span className="quest-promo-text">
            <span className="game-tile-tag">A story made by AI</span>
            <b>Pip’s Food Quest</b>
            <span>Pick a place, a time in history, your characters and two foods. Tell your own story by typing or talking, then Pip’s AI tells its own version, full of food science!</span>
          </span>
          <span className="game-tile-play">
            Play <Icon id="next" size={18} />
          </span>
        </a>
      </section>
    </main>
  );
}
