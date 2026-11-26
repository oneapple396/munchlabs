import type { ReactNode } from 'react';
import { href } from '../app/router';
import { Buddy } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { GAMES } from '../games/games';
import { useProgress } from '../progress/store';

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
    bg: 'radial-gradient(circle at 70% 20%, #4a5fb8, #18245a 70%)',
    accent: '#9b7bf5',
    edge: '#5b36c9',
    art: () => (
      <>
        {['apple', 'lentils', 'milk', 'broccoli'].map((f, i) => (
          <span key={f} className="gc-bubble" style={{ ['--i' as string]: i }}>
            <FoodArt id={f} size={44} shadow={false} />
          </span>
        ))}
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
        <span className="gc-aisle" />
        {['apple', 'carrot', 'bread', 'watermelon'].map((f, i) => (
          <span key={f} className="gc-shelf-food" style={{ ['--i' as string]: i }}>
            <FoodArt id={f} size={42} shadow={false} />
          </span>
        ))}
        <span className="gc-buddy">
          <Buddy who="sunny" mood="happy" pose="wave" size={96} />
        </span>
      </>
    ),
  },
};

/** The Arcade: every game is open from the start. Progress adds new days, targets and aisles inside them. */
export function Arcade() {
  const progress = useProgress();
  return (
    <main className="arcade-hall">
      <header className="arcade-head">
        <h1>Arcade</h1>
        <p>Three games. Play any of them, any time.</p>
      </header>
      <ul className="game-cards">
        {GAMES.map((g) => {
          const look = LOOK[g.id]!;
          const stars = Object.entries(progress.games[g.id]?.levels ?? {})
            .filter(([k]) => !k.startsWith('seen-'))
            .reduce((a, [, b]) => a + b, 0);
          return (
            <li key={g.id} className="game-card" style={{ ['--gc-accent' as string]: look.accent, ['--gc-edge' as string]: look.edge }}>
              <a href={href.play(g.id)} className="game-card-link" aria-label={`Play ${g.name}. ${g.about}`}>
                <div className="game-card-art" style={{ background: look.bg }} aria-hidden="true">
                  {look.art()}
                </div>
                <div className="game-card-text">
                  <span className="game-card-tag">{look.tag}</span>
                  <h2>{g.name}</h2>
                  <p>{g.about}</p>
                  <span className="game-card-foot">
                    <span className="game-card-play">
                      <Icon id="next" size={22} /> Play
                    </span>
                    {stars > 0 && (
                      <span className="game-card-stars">
                        <Icon id="star" size={16} /> {stars}
                      </span>
                    )}
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
