import { href } from '../app/router';
import { Buddy } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { GAMES } from '../games/games';
import { useProgress } from '../progress/store';
import { Button } from '../ui/ui';

const Shelf = () => (
  <svg className="empty-shelf" viewBox="0 0 520 220" aria-hidden="true" focusable="false">
    <path d="M30 40H490V196H30Z" fill="#D9CFFB" />
    <path d="M44 54H476V182H44Z" fill="#EFEAFF" />
    <path d="M18 30H502a10 10 0 0 1 0 20H18a10 10 0 0 1 0-20ZM18 190H502a10 10 0 0 1 0 20H18a10 10 0 0 1 0-20Z" fill="#9B7BF5" />
    <path d="M92 182V120a24 24 0 0 1 24-24h52a24 24 0 0 1 24 24v62ZM328 182V120a24 24 0 0 1 24-24h52a24 24 0 0 1 24 24v62Z" fill="none" stroke="#C6B6F8" strokeWidth={5} strokeDasharray="3 14" strokeLinecap="round" />
  </svg>
);

export function Arcade() {
  const progress = useProgress();
  const mine = GAMES.filter((g) => progress.unlockedGames.includes(g.id));
  return (
    <main className="arcade">
      <h1>Arcade</h1>
      {mine.length === 0 ? (
        <section className="arcade-empty">
          <div className="arcade-empty-art">
            <Shelf />
            <Buddy size="100%" mood="happy" pose="wave" scarf className="shelf-pip" label="Pip waving beside an empty shelf" />
          </div>
          <h2>Your shelf is ready</h2>
          <p>You find games along the Adventure. Each one stays here for you.</p>
          <Button big tone="coral" iconAfter="next" href={href.adventure}>
            Go to the Adventure
          </Button>
        </section>
      ) : (
        <ul className="cabinets">
          {mine.map((g) => {
            const p = progress.games[g.id];
            return (
              <li key={g.id} className="cabinet">
                <div className="cabinet-art" aria-hidden="true">
                  <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice">
                    <rect width={600} height={300} fill="#CFE8FF" />
                    <path d="M0 190C140 120 260 200 380 150 480 112 540 150 600 130V300H0Z" fill="#9FE0BE" />
                    <path d="M30 216H570L600 300H0Z" fill="#fff" />
                    <path d="M30 216h90L90 300H0ZM210 216h90v84H180ZM390 216h90l40 84H400Z" fill="#FFB9A6" />
                  </svg>
                  <Buddy who="momo" mood="cheer" pose="up" size="22%" className="cab-a" />
                  <Buddy who="pip" mood="happy" pose="wave" scarf size="25%" className="cab-b" />
                  <Buddy who="tiko" mood="cheer" pose="up" size="22%" className="cab-c" />
                  <span className="cab-plate">
                    <FoodArt id="strawberries" size="30%" shadow={false} />
                    <FoodArt id="taco" size="38%" shadow={false} />
                    <FoodArt id="broccoli" size="30%" shadow={false} />
                  </span>
                </div>
                <div className="cabinet-text">
                  <h2>{g.name}</h2>
                  <p>{g.about}</p>
                  {p && p.missions.length + p.ideas.length > 0 && (
                    <p className="cabinet-progress">
                      {[
                        p.missions.length ? `${p.missions.length} ${p.missions.length === 1 ? 'plate' : 'plates'} served` : '',
                        p.ideas.length ? `${p.ideas.length} meal ${p.ideas.length === 1 ? 'idea' : 'ideas'} found` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  <Button big tone="coral" iconAfter="next" href={href.play(g.id)} label={`Play ${g.name}`}>
                    Play
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
