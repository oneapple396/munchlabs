import { useCallback, useEffect, useRef, useState } from 'react';
import { href, go } from '../app/router';
import { Backdrop } from '../art/Backdrop';
import { Buddy, type Mood } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture } from '../art/propArt';
import { handOffPlate } from '../games/plate/handoff';
import { GAMES } from '../games/games';
import { narrator, useNarration, useStopOnLeave } from '../narration/narration';
import { arrange, type PlateState } from '../plate/model';
import { store, useProgress } from '../progress/store';
import { Burst, Button, IconButton, Listen } from '../ui/ui';
import { ACTIVITY_VIEWS } from './activities';
import type { Lesson, Scene, Wonder } from './types';

const spoken = (s: Scene) => `${s.title}. ${s.text} ${s.todo}`;

function WonderCard({ wonder, say, find }: { wonder: Wonder; say: (t: string, m?: Mood) => void; find: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  if (!open)
    return (
      <button
        type="button"
        className="wonder-open"
        onClick={() => {
          setOpen(true);
          say(wonder.question, 'think');
        }}
      >
        <Icon id="question" size={22} /> Pip wonders
      </button>
    );
  return (
    <div className="wonder" role="group" aria-label={wonder.question}>
      <div className="wonder-head">
        <strong>{wonder.question}</strong>
        <IconButton icon="close" label="Close question" onClick={() => setOpen(false)} />
      </div>
      <div className="wonder-options">
        {wonder.options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            className={`wonder-option ${chosen === i ? (o.right ? 'is-right' : 'is-other') : ''}`}
            aria-pressed={chosen === i}
            onClick={() => {
              setChosen(i);
              find(wonder.id);
              say(o.reply, o.right ? 'cheer' : 'happy');
            }}
          >
            {o.art && <Picture id={o.art} size={48} />}
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The story's last beat: the picnic the child just packed becomes the game. */
function Discovery({ lesson, foods, fresh }: { lesson: Lesson; foods: string[]; fresh: string[] }) {
  const game = GAMES.find((g) => lesson.unlocks.includes(g.id));
  const isNew = game !== undefined && fresh.includes(game.id);
  const line = isNew ? `The picnic table is yours! ${game.name} is now in your Arcade.` : `Your picnic is ready. ${game ? `${game.name} is waiting for you.` : ''}`;
  const { readAloud } = useProgress().settings;
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus();
    if (readAloud) narrator.speak(line);
    return () => narrator.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- speak once
  }, []);
  const spots = arrange('plate', foods.length);
  return (
    <main className="discovery">
      <Backdrop id="picnic" />
      <div className="discovery-inner">
        <div className="discovery-title">
          <h1 tabIndex={-1} ref={head}>
            {isNew ? 'The picnic table is yours!' : 'Picnic time!'}
          </h1>
          {game && (
            <p>
              {isNew ? (
                <>
                  Your friends want plates too. <b>{game.name}</b> is now in your Arcade.
                </>
              ) : (
                <>Your friends are ready for another plate.</>
              )}
            </p>
          )}
        </div>
        <div className="discovery-table">
          <Buddy who="momo" mood="cheer" pose="up" size="100%" className="guest-a" />
          <Buddy who="tiko" mood="wow" pose="wave" size="100%" className="guest-b" />
          <div className="discovery-plate">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle cx={100} cy={100} r={95} fill="#CBD8EC" />
              <circle cx={98} cy={97} r={94} fill="#fff" />
              <circle cx={98} cy={98} r={78} fill="none" stroke="#8FC0FB" strokeWidth={5} />
            </svg>
            {foods.map((id, i) => (
              <span key={i} className="discovery-food" style={{ left: `${spots[i]!.x}%`, top: `${spots[i]!.y}%`, width: `${spots[i]!.size}%`, animationDelay: `${i * 90}ms` }}>
                <FoodArt id={id} size="100%" />
              </span>
            ))}
            <Burst show={isNew} />
          </div>
          <Buddy who="sunny" mood="cheer" pose="up" size="100%" className="guest-c" />
          <Buddy who="bo" mood="happy" pose="wave" size="100%" className="guest-d" />
        </div>
        <div className="discovery-actions">
          {game && (
            <Button
              tone="coral"
              big
              iconAfter="next"
              onClick={() => {
                handOffPlate(foods);
                go(href.play(game.id, game.firstMission));
              }}
            >
              Sit down and play
            </Button>
          )}
          <Button tone="plain" href={href.adventure}>
            Back to the trail
          </Button>
          <Listen text={line} />
        </div>
      </div>
    </main>
  );
}

export function LessonPlayer({ lesson, scene: wanted }: { lesson: Lesson; scene: number | null }) {
  const progress = useProgress();
  const saved = progress.chapters[lesson.id];
  const last = lesson.scenes.length - 1;
  const [index, setIndex] = useState(() => {
    const at = wanted ?? (saved && !saved.completed ? saved.position : 0);
    return Math.max(0, Math.min(at, last));
  });
  const [states, setStates] = useState<Record<string, unknown>>({});
  const [bubble, setBubble] = useState<{ text: string; mood: Mood } | null>(null);
  const [discovery, setDiscovery] = useState<{ foods: string[]; fresh: string[] } | null>(null);
  const { available } = useNarration();
  const readAloud = progress.settings.readAloud && available;
  const heading = useRef<HTMLHeadingElement>(null);
  const reading = useRef(readAloud);
  reading.current = readAloud;

  const scene = lesson.scenes[index]!;
  useStopOnLeave(scene.id);

  useEffect(() => {
    store.setPosition(lesson.id, index);
    setBubble(null);
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (reading.current) narrator.speak(spoken(scene));
  }, [lesson.id, index, scene]);

  // A different scene in the address (typed, or from the browser's history) moves there.
  useEffect(() => {
    if (wanted !== null) setIndex(Math.max(0, Math.min(wanted, last)));
  }, [wanted, last]);

  // The address follows the scene, so Back and reload keep the child's place.
  useEffect(() => {
    if (!discovery) go(href.lesson(lesson.id, index), true);
  }, [lesson.id, index, discovery]);

  const say = useCallback((text: string, mood: Mood = 'happy') => {
    setBubble({ text, mood });
    if (reading.current) narrator.speak(text);
  }, []);
  const find = useCallback((id: string) => void store.addFind(lesson.id, id), [lesson.id]);
  const setState = useCallback((next: unknown) => setStates((all) => ({ ...all, [scene.id]: next })), [scene.id]);

  if (discovery) return <Discovery lesson={lesson} {...discovery} />;

  const next = () => {
    if (index < last) {
      setIndex(index + 1);
      return;
    }
    narrator.stop();
    const foods = Object.values(states)
      .filter((s): s is PlateState => !!s && typeof s === 'object' && 'items' in s)
      .flatMap((p) => p.items.map((i) => i.food));
    const fresh = store.completeChapter(lesson.id);
    setDiscovery({ foods: foods.slice(0, 6), fresh });
  };

  const View = ACTIVITY_VIEWS[scene.activity.kind];
  const furthest = Math.max(saved?.furthest ?? 0, index, saved?.completed ? last : 0);

  return (
    <div className="lesson">
      <header className="lesson-top">
        <IconButton icon="close" label="Back to the Adventure" href={href.adventure} />
        <ol className="pebbles" aria-label={`Scene ${index + 1} of ${lesson.scenes.length}`}>
          {lesson.scenes.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={`pebble ${i === index ? 'is-here' : i <= furthest ? 'is-seen' : ''}`} disabled={i > furthest} aria-current={i === index ? 'step' : undefined} aria-label={`Scene ${i + 1}: ${s.title}`} onClick={() => setIndex(i)} />
            </li>
          ))}
        </ol>
        {available && (
          <button
            type="button"
            className="read-toggle"
            aria-pressed={readAloud}
            onClick={() => {
              store.setReadAloud(!readAloud);
              if (readAloud) narrator.stop();
              else narrator.speak(spoken(scene));
            }}
          >
            <Icon id={readAloud ? 'speak' : 'mute'} size={22} /> <span>Read to me</span>
          </button>
        )}
      </header>
      <main className="lesson-main">
        <section className={`story ${bubble ? 'has-bubble' : ''}`}>
          <button type="button" className="story-pip" aria-label="Show what to do" onClick={() => setBubble(null)}>
            <Buddy mood={bubble?.mood ?? 'happy'} scarf size="100%" />
          </button>
          <div className="story-text">
            <h1 tabIndex={-1} ref={heading}>
              {scene.title}
            </h1>
            <p className="story-line">{scene.text}</p>
            <p className="story-todo">
              <Icon id="star" size={18} /> {scene.todo}
            </p>
            <Listen text={spoken(scene)} compact />
          </div>
          <div className="bubble" data-empty={bubble ? undefined : ''} aria-live="polite" role="status">
            {bubble && <p key={bubble.text}>{bubble.text}</p>}
          </div>
        </section>
        <section className="stage" aria-label={scene.todo} key={scene.id}>
          <Backdrop id={scene.backdrop} />
          <div className="stage-inner">
            <View activity={scene.activity} state={states[scene.id]} setState={setState} say={say} find={find} />
          </div>
        </section>
      </main>
      <footer className="lesson-nav">
        <Button tone="plain" icon="back" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          Back
        </Button>
        {scene.wonder && <WonderCard key={scene.id} wonder={scene.wonder} say={say} find={find} />}
        <Button tone={index === last ? 'coral' : 'blue'} iconAfter="next" onClick={next}>
          {scene.nextLabel ?? 'Next'}
        </Button>
      </footer>
    </div>
  );
}
