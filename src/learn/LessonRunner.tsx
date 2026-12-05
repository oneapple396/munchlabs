import { unitVars } from '../brand/unitThemes';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { spokenScreen } from '../narration/clips';
import { levelOf } from '../progress/xp';
import { Picture } from '../art/propArt';
import { XP } from '../progress/xp';
import type { MisconceptionId } from './concepts';
import { observationFor } from './observe';
import { go, href } from '../app/router';
import { play } from '../audio/sound';
import { Icon } from '../art/icons';
import { GAMES } from '../games/games';
import { narrator, useNarration, useStopOnLeave } from '../narration/narration';
import { store, useProgress, type LessonResult } from '../progress/store';
import { Burst, Button, IconButton, Listen, setSound, SoundToggle } from '../ui/ui';
import { Sticker } from '../ui/Sticker';
import { SCREENS, type Controller } from './screens';
import type { Lesson, Screen, Unit } from './types';
import { markJustFinished } from './pathState';
import { PipNudge } from '../ui/PipCard';
import { AskPip } from './AskPip';
import { findLesson } from './units';

type Sheet = { tone: 'right' | 'try' | 'answer' | 'reveal'; text: string; matched?: boolean } | null;
type Action = { label: string; enabled: boolean } | null;

const PRAISE = ['Nice!', 'You got it!', 'Great thinking!', 'Yes!', 'Brilliant!'];

/** What the screen says aloud: its title and main words. */
const spoken = spokenScreen;

function Complete({ unit, lesson, result, onAgain }: { unit: Unit; lesson: Lesson; result: LessonResult; onAgain: () => void }) {
  const progress = useProgress();
  const done = unit.lessons.filter((l) => (progress.lessons[l.id] ?? 0) > 0).length;
  const before = result.first ? done - 1 : done;
  const [fill, setFill] = useState(before);
  const isPractice = lesson.id.startsWith('practice-') || lesson.id.startsWith('check-');
  const isCheck = lesson.id.startsWith('check-');
  const from = levelOf(result.xpBefore);
  const to = levelOf(result.xpBefore + result.xp);
  const [xpShown, setXpShown] = useState(from);
  const head = useRef<HTMLHeadingElement>(null);
  const games = GAMES.filter((g) => result.unlocked.includes(g.id));
  useEffect(() => {
    head.current?.focus();
    play('complete');
    const t1 = window.setTimeout(() => {
      setFill(done);
      setXpShown(to);
      if (to.level > from.level) play('levelup');
      else if (result.sticker) play('sticker');
    }, 700);
    if (progress.settings.readAloud) narrator.speak(`Lesson complete! You learned: ${lesson.learned.join(' ')}`);
    return () => {
      clearTimeout(t1);
      narrator.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  }, []);
  return (
    <main className="complete" style={isPractice ? undefined : unitVars(unit.id)}>
      <Burst show />
      <div className="complete-card">
        <div className="complete-sticker">
          {isPractice ? <Picture id='magnifier' size={130} /> : <Sticker id={`sticker-${lesson.id}`} art={lesson.icon} label={lesson.title} fresh={!!result.sticker} size={150} />}
        </div>
        <h1 tabIndex={-1} ref={head}>
          {isCheck ? 'Thanks for checking!' : isPractice ? 'Practice done!' : 'Lesson complete!'}
        </h1>
        <p className="complete-sub">{isPractice ? 'Thanks for taking a second look.' : result.sticker ? 'New sticker for your book!' : 'You played it again. Nice practice!'}</p>
        <div className="xp-row" aria-label={`Plus ${result.xp} XP. Level ${to.level}.`}>
          <span className="xp-gain">+{result.xp} XP</span>
          <span className="xp-level">{to.level > from.level ? `Level ${to.level}!` : `Level ${xpShown.level}`}</span>
          <span className="level-bar wide" aria-hidden="true">
            <span style={{ width: `${(xpShown.into / xpShown.need) * 100}%` }} />
          </span>
        </div>
        <div className="learned">
          <b>You learned</b>
          <ul>
            {lesson.learned.map((l) => (
              <li key={l}>
                <Icon id="check" size={18} /> {l}
              </li>
            ))}
          </ul>
        </div>
        <div className="unit-progress" aria-label={`${unit.title}: ${done} of ${unit.lessons.length} lessons`}>
          <span className="unit-progress-label">
            Unit {unit.number}: {done} of {unit.lessons.length}
          </span>
          <span className="unit-progress-track">
            <span className="unit-progress-fill" style={{ width: `${(fill / unit.lessons.length) * 100}%`, background: unit.color }} />
          </span>
        </div>
        {games.map((g) => (
          <p key={g.id} className="unlock-banner">
            <Icon id="arcade" size={24} /> New in the Arcade: <b>{g.name}</b>!
          </p>
        ))}
        <PipNudge place="complete" />
        <div className="complete-actions">
          <Button big tone="coral" iconAfter="next" onClick={() => go(href.adventure)}>
            Continue
          </Button>
          <Button tone="plain" icon="replay" onClick={onAgain}>
            Play again
          </Button>
        </div>
      </div>
    </main>
  );
}

export function LessonRunner({ unit, lesson, practice, check = false, start = 0 }: { unit: Unit; lesson: Lesson; practice?: MisconceptionId; check?: boolean; start?: number }) {
  const progress = useProgress();
  const { available } = useNarration();
  /** Pip's adaptive practice wears the brand green; regular lessons wear their unit's colours. */
  const pipRun = practice !== undefined || check;
  const [index, setIndex] = useState(Math.min(start, lesson.screens.length - 1));
  const [sheet, setSheet] = useState<Sheet>(null);
  const [action, setActionState] = useState<Action>(null);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [praise] = useState(() => Math.floor(Math.random() * PRAISE.length));
  const run = useRef<() => void>(() => {});
  const reading = useRef(false);
  reading.current = progress.settings.readAloud && available;
  const screen = lesson.screens[index]!;
  const last = lesson.screens.length - 1;
  const mainRef = useRef<HTMLDivElement>(null);
  useStopOnLeave(`${lesson.id}:${index}`);

  useEffect(() => {
    store.startLesson(lesson.id);
  }, [lesson.id]);

  // The Misconception Engine sees only the first attempt at each question screen.
  const chose = useRef<MisconceptionId | undefined>(undefined);
  const observed = useRef(-1);
  const record = useCallback(
    (correct: boolean, prediction = false) => {
      if (observed.current === index) return;
      observed.current = index;
      const o = observationFor(screen, correct, chose.current, prediction);
      chose.current = undefined;
      if (o) store.observe(o);
    },
    [index, screen],
  );

  useEffect(() => {
    setSheet(null);
    mainRef.current?.querySelector<HTMLElement>('.screen-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (reading.current) narrator.speak(spoken(screen));
  }, [index, screen]);

  const next = useCallback(() => {
    setSheet(null);
    if (index < last) {
      play('whoosh');
      setIndex(index + 1);
      return;
    }
    narrator.stop();
    if (practice) {
      const before = check ? store.finishCheck(practice) : store.finishPractice(practice);
      setResult({ first: false, sticker: null, unlocked: [], xp: check ? 5 : XP.practice, xpBefore: before });
      return;
    }
    markJustFinished(lesson.id);
    setResult(store.completeLesson(lesson.id));
  }, [index, last, lesson.id]);

  // Every screen shows its own words; saying is only for reading aloud.
  const say = useCallback((text: string) => {
    if (reading.current) narrator.speak(text);
  }, []);

  const ctl = useMemo<Controller>(
    () => ({
      setAction(a) {
        if (a) run.current = a.run;
        setActionState((old) => (old?.label === a?.label && old?.enabled === a?.enabled ? old : a ? { label: a.label, enabled: a.enabled } : null));
      },
      note(correct, prediction) {
        record(correct, prediction);
      },
      pick(mis) {
        chose.current = mis;
      },
      reveal(text, matched) {
        record(matched, true);
        play(matched ? 'right' : 'flip');
        setSheet({ tone: 'reveal', text, matched });
        if (reading.current) narrator.speak(text);
      },
      right(text) {
        record(true);
        play('right');
        setSheet({ tone: 'right', text });
        if (reading.current) narrator.speak(text);
      },
      tryAgain(text) {
        record(false);
        play('nudge');
        setSheet({ tone: 'try', text });
        if (reading.current) narrator.speak(text);
      },
      answer(text) {
        record(false);
        setSheet({ tone: 'answer', text });
        if (reading.current) narrator.speak(text);
      },
      say,
      next: () => nextRef.current(),
    }),
    [say, record],
  );
  const nextRef = useRef(next);
  nextRef.current = next;

  if (result)
    return (
      <Complete
        unit={unit}
        lesson={lesson}
        result={result}
        onAgain={() => {
          setResult(null);
          setIndex(0);
        }}
      />
    );

  const View = SCREENS[screen.kind] as ComponentType<{ screen: Screen; ctl: Controller }>;
  const sheetTitle = sheet?.tone === 'right' ? PRAISE[(praise + index) % PRAISE.length] : sheet?.tone === 'try' ? 'Not quite. Try again!' : sheet?.tone === 'reveal' ? (sheet.matched ? 'Good prediction!' : 'Here’s what really happens') : 'Here’s the answer';

  return (
    <div className={`runner ${pipRun ? 'is-pip' : ''}`} data-unit={pipRun ? 'pip' : unit.id} style={unitVars(pipRun ? 'pip' : unit.id)}>
      <header className="runner-top">
        <div className="runner-top-inner">
        <IconButton icon="close" label="Leave this lesson" href={href.adventure} />
        <div className="runner-id">
          <span className="eyebrow">{pipRun ? `Pip’s ${check ? 'check-in' : 'challenge'} · Unit ${unit.number}` : `Unit ${unit.number} · ${unit.title}`}</span>
          <b>{lesson.title}</b>
        </div>
        <div className="runner-progress">
          <span className="runner-count">
            Step {Math.min(index + 1, lesson.screens.length)} of {lesson.screens.length}
          </span>
        <div className="runner-bar" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={lesson.screens.length} aria-valuenow={index + (sheet?.tone === 'right' ? 1 : 0)}>
          <span style={{ width: `${((index + (sheet && sheet.tone !== 'try' ? 1 : 0)) / lesson.screens.length) * 100}%` }} />
        </div>
        </div>
        <div className="runner-toggles">
          <Listen text={spoken(screen)} compact />
          <SoundToggle />
          {available && (
            <IconButton
              icon="book"
              className={progress.settings.readAloud ? 'is-on' : 'is-off'}
              label={progress.settings.readAloud ? 'Reading aloud is on' : 'Reading aloud is off'}
              pressed={progress.settings.readAloud}
              onClick={() => {
                store.setReadAloud(!progress.settings.readAloud);
                if (progress.settings.readAloud) narrator.stop();
                else {
                  if (narrator.isMuted()) setSound(true);
                  narrator.speak(spoken(screen));
                }
              }}
            />
          )}
        </div>
        </div>
      </header>
      <main className="runner-main" ref={mainRef} key={index}>
        <View screen={screen} ctl={ctl} />
      </main>
      <footer className={`runner-foot ${sheet ? `sheet sheet-${sheet.tone}` : ''}`}>
        {sheet ? (
          <div className="sheet-inner" role="alert">
            <div className="sheet-text">
              <b>
                <Icon id={sheet.tone === 'right' ? 'check' : sheet.tone === 'try' ? 'replay' : 'info'} size={26} /> {sheetTitle}
              </b>
              <p>{sheet.text}</p>
            </div>
            {sheet.tone === 'try' ? (
              <Button tone="plain" big onClick={() => setSheet(null)}>
                Try again
              </Button>
            ) : (
              <Button tone={sheet.tone === 'right' ? 'mint' : 'blue'} big iconAfter="next" onClick={next}>
                {index === last ? 'Finish' : 'Continue'}
              </Button>
            )}
          </div>
        ) : (
          action && (
            <Button big tone={action.label === 'Check' || action.label === 'Serve it' ? 'mint' : 'blue'} className="runner-go" disabled={!action.enabled} onClick={() => run.current()} iconAfter={action.label === 'Continue' ? 'next' : undefined}>
              {action.label === 'Continue' && index === last ? 'Finish' : action.label}
            </Button>
          )
        )}
      </footer>
      {findLesson(lesson.id) && <AskPip lessonId={lesson.id} lessonTitle={lesson.title} />}
    </div>
  );
}

