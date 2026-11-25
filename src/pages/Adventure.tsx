import { href } from '../app/router';
import { Buddy } from '../art/Buddy';
import { Icon } from '../art/icons';
import { BasketFoods, Landmark } from '../art/Landmark';
import { BRAND } from '../brand/brand';
import { GAMES } from '../games/games';
import { CHAPTERS } from '../lessons/curriculum';
import { useNarration } from '../narration/narration';
import { store, useProgress } from '../progress/store';
import { Button } from '../ui/ui';

/** Where each place sits: [x, y] on wide screens, [x, y] on narrow ones, in percent. */
const PLACES: [number, number, number, number][] = [
  [34, 78, 26, 9],
  [54, 62, 72, 25],
  [79, 74, 28, 42],
  [81, 48, 72, 58],
  [67, 34, 28, 75],
  [46, 24, 70, 91],
];

const WIDE = 'M340 560C440 580 470 450 540 446 640 440 680 560 790 532 900 506 990 420 900 332 830 270 760 300 670 246 600 206 540 220 460 172';
const TALL = 'M104 96C200 110 330 160 288 250 250 330 90 330 112 420 140 500 320 490 288 580 260 660 90 660 112 750 140 830 300 820 280 910';

export function Adventure() {
  const progress = useProgress();
  const { available } = useNarration();
  const chapter = CHAPTERS[0]!;
  const lesson = chapter.lesson!;
  const saved = progress.chapters[lesson.id];
  const started = !!saved && (saved.furthest > 0 || saved.finds.length > 0);
  const done = saved?.completed === true;
  const game = GAMES.find((g) => g.chapter === lesson.id)!;
  const finds = saved?.finds.length ?? 0;

  return (
    <main className="adventure">
      <div className="trailmap">
        <svg className="map-wide" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width={1200} height={720} fill="#D6EBFF" />
          <path d="M0 250C200 160 380 210 560 160 780 100 960 190 1200 110V720H0Z" fill="#CDEBE4" />
          <path d="M0 370C240 290 420 350 640 290 860 236 1010 310 1200 240V720H0Z" fill="#B4E5CB" />
          <path d="M0 520C220 420 430 500 640 420 820 356 1010 450 1200 380V720H0Z" fill="#93DAB3" />
          <path d="M0 640C260 560 520 640 780 590 960 556 1080 590 1200 560V720H0Z" fill="#74CF9E" />
          <circle cx={1070} cy={96} r={54} fill="#FFE08A" />
          <path d="M150 120a24 24 0 0 1 6-47 34 34 0 0 1 62-8 28 28 0 0 1 44 22 18 18 0 0 1 4 33Z" fill="#fff" opacity={0.9} />
          <path d="M760 90a20 20 0 0 1 6-40 30 30 0 0 1 54-6 24 24 0 0 1 38 18 16 16 0 0 1 2 28Z" fill="#fff" opacity={0.8} />
          <path d={WIDE} fill="none" stroke="#fff" strokeWidth={30} strokeLinecap="round" opacity={0.75} />
          <path d={WIDE} fill="none" stroke="#F0B95B" strokeWidth={7} strokeDasharray="2 22" strokeLinecap="round" />
          <path d="M0 668C200 640 320 700 520 684 800 664 980 700 1200 660V720H0Z" fill="#57BE88" />
        </svg>
        <svg className="map-tall" viewBox="0 0 400 1000" preserveAspectRatio="none" aria-hidden="true">
          <rect width={400} height={1000} fill="#D6EBFF" />
          <path d="M0 60C120 20 260 90 400 40V1000H0Z" fill="#93DAB3" />
          <path d="M0 280C140 220 260 320 400 250V1000H0Z" fill="#A6E1C0" />
          <path d="M0 520C140 460 260 560 400 490V1000H0Z" fill="#B4E5CB" />
          <path d="M0 760C140 700 260 800 400 730V1000H0Z" fill="#CDEBE4" />
          <path d={TALL} fill="none" stroke="#fff" strokeWidth={24} strokeLinecap="round" opacity={0.75} />
          <path d={TALL} fill="none" stroke="#F0B95B" strokeWidth={6} strokeDasharray="2 18" strokeLinecap="round" />
        </svg>
        <ol className="places" aria-label="The trail">
          {CHAPTERS.map((c, i) => {
            const [x, y, mx, my] = PLACES[i]!;
            const at = { ['--x' as string]: `${x}%`, ['--y' as string]: `${y}%`, ['--mx' as string]: `${mx}%`, ['--my' as string]: `${my}%` };
            return c.lesson ? (
              <li key={c.id} className="place is-open" style={at}>
                <a href={href.lesson(c.id)} aria-label={`Chapter ${i + 1}, ${c.title}. ${done ? 'Finished. Visit again.' : 'Open now.'}`}>
                  <Landmark id={c.id} />
                  <BasketFoods />
                  <Buddy size="62%" scarf mood={done ? 'cheer' : 'happy'} pose="wave" className="place-pip" />
                  <span className="place-name">
                    {done && <Icon id="check" size={18} />} {c.title}
                  </span>
                </a>
              </li>
            ) : (
              <li key={c.id} className="place is-later" style={at}>
                <Landmark id={c.id} pale />
                <span className="place-name">{c.title}</span>
                <span className="sr-only">Not open yet</span>
              </li>
            );
          })}
        </ol>
        <section className="chapter-card" aria-label="Your chapter">
          <p className="chapter-number">Chapter {lesson.number}</p>
          <h1>{lesson.title}</h1>
          <p>{done ? `You finished this one! ${BRAND.guide} would love to see you again.` : lesson.about}</p>
          {available && (
            <label className="switch">
              <input type="checkbox" checked={progress.settings.readAloud} onChange={(e) => store.setReadAloud(e.target.checked)} />
              <span className="switch-track" aria-hidden="true" />
              <Icon id="speak" size={22} /> Read to me
            </label>
          )}
          <div className="chapter-actions">
            {done ? (
              <>
                <Button big tone="coral" href={href.play(game.id)}>
                  Play {game.name}
                </Button>
                <Button tone="plain" icon="replay" href={href.lesson(lesson.id)}>
                  Visit again
                </Button>
              </>
            ) : (
              <Button big tone="coral" iconAfter="next" href={href.lesson(lesson.id)}>
                {started ? 'Keep going' : 'Start'}
              </Button>
            )}
          </div>
          {finds > 0 && (
            <p className="chapter-finds">
              <Icon id="star" size={18} /> {finds} {finds === 1 ? 'discovery' : 'discoveries'} so far
            </p>
          )}
          {done && <p className="chapter-later">More of the trail is still being built.</p>}
        </section>
      </div>
    </main>
  );
}
