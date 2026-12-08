import { lazy, Suspense, useEffect, useRef } from 'react';
import { checkLesson, practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { setSoundEnabled } from '../audio/sound';
import { Icon } from '../art/icons';
import { Logo } from '../brand/Logo';
import { BRAND } from '../brand/brand';
import { GAMES } from '../games/games';
import { findLesson, lessonStates, UNITS } from '../learn/units';
import { Adventure } from '../pages/Adventure';
import { Arcade } from '../pages/Arcade';
import { useProgress } from '../progress/store';
import { Button, SoundToggle } from '../ui/ui';
import { narrator } from '../narration/narration';
import { useNameState } from '../profile/name';
import { Welcome } from '../profile/Welcome';
import { deferred } from './deferred';
import { LoadGuard } from './LoadGuard';
import { href, parseRoute, useHash, type Route } from './router';

// Pages most visitors don't open first live in their own chunks, fetched shortly after the home page is up.
const lessonPage = deferred(() => import('../learn/LessonRunner').then((m) => m.LessonRunner));
const judgesPage = deferred(() => import('../pages/Judges').then((m) => m.Judges));
const grownUpsPage = deferred(() => import('../pages/GrownUps').then((m) => m.GrownUps));
// The Kitchen carries the Nourish recipe and scene engine (src/nourish), so it loads only when opened.
const kitchenPage = deferred(() => import('../pages/Kitchen').then((m) => m.Kitchen));
const questPage = deferred(() => import('../pages/Quest').then((m) => m.Quest));
const checkupPage = deferred(() => import('../pages/Checkup').then((m) => m.Checkup));
const LessonRunner = lessonPage.View;
const Judges = judgesPage.View;
const GrownUps = grownUpsPage.View;
const Kitchen = kitchenPage.View;
const Quest = questPage.View;
const Checkup = checkupPage.View;
/**
 * The "For judges" header tab is hidden for now at the Project Director's request (2026-12-04). Keep the tab, the
 * #/judges page and all their code: don't delete them in clean-ups. Set this back to true to show the tab again.
 */
export const SHOW_JUDGES_TAB = false;
export const preloadPages = () => Promise.all([lessonPage.preload(), judgesPage.preload(), grownUpsPage.preload(), kitchenPage.preload(), questPage.preload(), checkupPage.preload()]);

// Development only. The condition is false in production builds, so the page is left out entirely.
const Gallery = import.meta.env.DEV ? lazy(() => import('../pages/Gallery')) : null;

function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  const main = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    // Screen readers and keyboards start at the new page; not on first load.
    if (first.current) first.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [route.page]);
  const tab = (page: 'adventure' | 'arcade' | 'kitchen', to: string, label: string, icon: string) => (
    <a className={`tab tab-${page}`} href={to} aria-current={route.page === page ? 'page' : undefined}>
      <Icon id={icon} size={20} /> <span>{label}</span>
    </a>
  );
  return (
    <div className="shell">
      <header className="shell-top">
        <div className="shell-top-inner">
        <div className="shell-left">
          <a href={href.adventure} className="home-link" aria-label={BRAND.name}>
            <Logo size={34} />
          </a>
          <nav className="tabs" aria-label="Main">
            {tab('adventure', href.adventure, 'Adventure', 'apple')}
            {tab('arcade', href.arcade, 'Arcade', 'arcade')}
            {tab('kitchen', href.kitchen(), 'Recipes', 'pot')}
          </nav>
        </div>
        <div className="shell-right">
          {SHOW_JUDGES_TAB && (
            <a className="judges-tab" href={href.judges} aria-current={route.page === 'judges' ? 'page' : undefined}>
              <span className="judges-tab-small">AI competition</span>
              <span>For judges: click here</span>
            </a>
          )}
          <HelloChip />
          <SoundToggle />
        </div>
        </div>
      </header>
      <div className="shell-main" tabIndex={-1} ref={main}>
        {children}
      </div>
      <footer className="shell-foot">
        <a href={href.grownUps}>For grown-ups</a>
      </footer>
    </div>
  );
}

/** "Hi, Sam!" in the header; it opens the grown-ups page, where the name can be changed. */
function HelloChip() {
  const { name } = useNameState();
  if (!name) return null;
  return (
    <a className="hello-chip" href={href.grownUps} title="Change your name">
      <span aria-hidden="true">👋</span> Hi, {name}!
    </a>
  );
}

const NotYet = ({ text, to = href.adventure, label = 'Go to the Adventure' }: { text: string; to?: string; label?: string }) => (
  <main className="not-yet">
    <h1>{text}</h1>
    <Button big tone="coral" href={to}>
      {label}
    </Button>
  </main>
);

export function App() {
  const route = parseRoute(useHash());
  const progress = useProgress();
  const nameAsked = useNameState().asked;

  useEffect(() => {
    setSoundEnabled(progress.settings.sound);
    narrator.setMuted(!progress.settings.sound);
  }, [progress.settings.sound]);
  useEffect(() => {
    // Once the first page is showing, quietly fetch the others so opening a lesson is instant.
    const t = window.setTimeout(() => void preloadPages().catch(() => {}), 1500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    document.title = route.page === 'adventure' ? BRAND.name : `${{ arcade: 'Arcade', quest: 'Pip’s Food Quest', checkup: 'Pip’s Food Check-up', kitchen: 'Recipes', 'grown-ups': 'For grown-ups', gallery: 'Gallery', judges: 'For judges', lesson: 'Lesson', play: 'Play', practice: 'Practice' }[route.page]} · ${BRAND.name}`;
    if (route.page !== 'adventure') window.scrollTo(0, 0);
  }, [route.page]);

  // A new device starts with Pip asking for a first name (grown-up and judge pages open straight away).
  if (!nameAsked && route.page !== 'grown-ups' && route.page !== 'judges' && route.page !== 'gallery') return <Welcome />;
  if (route.page === 'lesson') {
    const found = findLesson(route.chapter);
    const state = found && lessonStates(found.unit, new Set(Object.keys(progress.lessons)), new Set(progress.rewards))[found.lesson.id];
    // Development builds can open a lesson at a given screen (#/lesson/id/3) for checking layouts.
    // In development, a screen link (#/lesson/id/N) opens even a locked lesson, for layout checks.
    if (found && (state !== 'locked' || (import.meta.env.DEV && route.scene !== null))) return <LessonRunner key={found.lesson.id} unit={found.unit} lesson={found.lesson} start={import.meta.env.DEV ? (route.scene ?? 0) : 0} />;
    return (
      <Shell route={route}>
        <NotYet text={found ? 'Finish the lessons before this one to open it.' : 'This part of the path is still being built.'} />
      </Shell>
    );
  }
  if (route.page === 'practice') {
    const [pid, kind] = route.id.split('~');
    const m = PRACTICE_IDS.find((x) => x === pid);
    const home = UNITS.find((u) => u.lessons.some((l) => l.screens.some((sc) => sc.kind === 'choose' && sc.choices.some((c) => c.mis === m)))) ?? UNITS[0]!;
    if (m && kind === 'check') return <LessonRunner key={`${m}-check`} unit={home} lesson={checkLesson(m)} practice={m} check />;
    if (m) return <LessonRunner key={m} unit={home} lesson={practiceLesson(m)} practice={m} />;
    return <Shell route={route}><NotYet text="This practice isn’t available." /></Shell>;
  }
  if (route.page === 'play') {
    const game = GAMES.find((g) => g.id === route.game);
    // All three games are open from the start (2C): progression adds content inside them, never access.
    if (game)
      return (
        <LoadGuard name={game.name} back={href.arcade}>
          <Suspense fallback={<div className="loading-game" role="status">Opening {game.name}…</div>}>
            <game.View mission={route.mission} />
          </Suspense>
        </LoadGuard>
      );
    return (
      <Shell route={route}>
        <NotYet text="You’ll find this game along the Adventure." />
      </Shell>
    );
  }
  if (route.page === 'gallery' && Gallery)
    return (
      <Suspense fallback={null}>
        <Gallery />
      </Suspense>
    );
  return (
    <Shell route={route}>
      {route.page === 'arcade' ? <Arcade /> : route.page === 'quest' ? <Quest /> : route.page === 'checkup' ? <Checkup /> : route.page === 'kitchen' ? <Kitchen recipe={route.recipe} rules={route.rules} /> : route.page === 'grown-ups' ? <GrownUps /> : route.page === 'judges' ? <Judges /> : <Adventure />}
    </Shell>
  );
}
