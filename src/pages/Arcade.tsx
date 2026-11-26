import { href } from '../app/router';
import { Buddy } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { GAMES } from '../games/games';
import { LEVELS } from '../games/cafe/menu';
import { findLesson } from '../learn/units';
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
  const first = GAMES[0]!;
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
          <p>
            Finish Unit 1 on the Adventure path to open your first game: <b>{first.name}</b>.
          </p>
          <p className="muted">
            It opens after “{findLesson(first.after)?.lesson.title}”.
          </p>
          <Button big tone="coral" iconAfter="next" href={href.adventure}>
            Go to the Adventure
          </Button>
        </section>
      ) : (
        <ul className="cabinets">
          {mine.map((g) => {
            const levels = progress.games[g.id]?.levels ?? {};
            const days = Object.keys(levels).length;
            const stars = Object.values(levels).reduce((a, b) => a + b, 0);
            return (
              <li key={g.id} className="cabinet">
                <div className="cabinet-art" aria-hidden="true">
                  <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice">
                    <rect width={600} height={300} fill="#FFE9C7" />
                    <path d="M0 0h600v60c-50 30-100 30-150 0-50 30-100 30-150 0-50 30-100 30-150 0-50 30-100 30-150 0Z" fill="#FF8066" />
                    <path d="M75 0h75v60c-25 15-50 15-75 0ZM225 0h75v60c-25 15-50 15-75 0ZM375 0h75v60c-25 15-50 15-75 0ZM525 0h75v60c-25 15-50 15-75 0Z" fill="#fff" />
                    <rect y={204} width={600} height={96} fill="#B07A47" />
                    <rect y={196} width={600} height={18} fill="#D9A46A" />
                  </svg>
                  <Buddy who="momo" mood="cheer" pose="up" size="21%" className="cab-a" />
                  <Buddy who="pip" mood="happy" pose="hold" scarf size="24%" className="cab-b" />
                  <Buddy who="tiko" mood="wow" pose="wave" size="21%" className="cab-c" />
                  <span className="cab-plate">
                    <FoodArt id="taco" size="38%" shadow={false} />
                    <FoodArt id="egg" size="30%" shadow={false} />
                  </span>
                </div>
                <div className="cabinet-text">
                  <h2>{g.name}</h2>
                  <p>{g.about}</p>
                  <p className="cabinet-progress">
                    {days ? (
                      <>
                        <Icon id="star" size={18} /> {stars} stars · {days} of {LEVELS.length} days
                      </>
                    ) : (
                      `${LEVELS.length} days to play, in Relaxed or Rush mode`
                    )}
                  </p>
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
