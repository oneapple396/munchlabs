import { useEffect, useReducer, useRef, useState } from 'react';
import { go, href } from '../../app/router';
import { Backdrop } from '../../art/Backdrop';
import { Buddy, BUDDIES, type Mood } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { COLOR_INFO, colorsCovered, FOODS, GROUP_INFO, groupsCovered } from '../../foods/foods';
import { COLORS, GROUPS } from '../../foods/types';
import { narrator, useNarration, useStopOnLeave } from '../../narration/narration';
import { makePlate, plateReducer, type PlateAction } from '../../plate/model';
import { PlateBoard } from '../../plate/PlateBoard';
import { store, useProgress } from '../../progress/store';
import { Burst, Button, Dialog, GroupBadge, IconButton, Listen, useTimers } from '../../ui/ui';
import { clearPlate, peekPlate } from './handoff';
import { IDEAS, ideasOn } from './ideas';
import { availableMissions, checkMission, describePlate, getMission, MISSIONS, type Mission } from './missions';

const GAME = 'build-a-plate';
const ALL_FOODS = FOODS.filter((f) => f.games.includes(GAME)).map((f) => f.id);
const FREE: Mission = { id: 'free', name: 'Free table', guest: 'pip', ask: 'Make anything you like! Mix foods and see what meal ideas you find.', surface: 'plate', max: 6, servings: 1, goals: [], thanks: 'You made that! Want to try something else?', needs: 'fuel-up' };

/** The picnic table: guests are the mission list. */
function Table() {
  const progress = useProgress();
  const game = progress.games[GAME];
  const open = availableMissions((c) => progress.chapters[c]?.completed === true || progress.unlockedGames.includes(GAME));
  const [book, setBook] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div className="game">
      <Backdrop id="picnic" />
      <header className="game-top">
        <IconButton icon="back" label="Back to the Arcade" href={href.arcade} />
        <h1 tabIndex={-1} ref={head}>
          Build a Plate
        </h1>
        <button type="button" className="book-btn" aria-label={`Meal ideas, ${game?.ideas.length ?? 0} found`} onClick={() => setBook(true)}>
          <Icon id="book" size={24} /> <span className="book-label">Meal ideas</span> <b>{game?.ideas.length ?? 0}</b>
        </button>
      </header>
      <main className="table">
        <p className="table-ask">Who will you make a plate for?</p>
        <div className="guests">
          {open.map((m) => {
            const done = game?.missions.includes(m.id);
            return (
              <a key={m.id} className={`guest ${done ? 'is-done' : ''}`} href={href.play(GAME, m.id)}>
                <Buddy who={m.guest} mood={done ? 'cheer' : 'happy'} pose={done ? 'up' : 'rest'} size={118} />
                <span className="guest-text">
                  <b>{m.name}</b>
                  <span>for {BUDDIES[m.guest].name}</span>
                </span>
                {done && (
                  <span className="guest-done">
                    <Icon id="check" size={18} />
                    <span className="sr-only">Done. You can play it again.</span>
                  </span>
                )}
              </a>
            );
          })}
          <a className="guest guest-free" href={href.play(GAME, 'free')}>
            <span className="guest-plate" aria-hidden="true">
              <FoodArt id="taco" size={62} shadow={false} />
              <FoodArt id="kiwi" size={62} shadow={false} />
            </span>
            <span className="guest-text">
              <b>Free table</b>
              <span>make anything</span>
            </span>
          </a>
        </div>
      </main>
      {book && <IdeaBook found={game?.ideas ?? []} onClose={() => setBook(false)} />}
    </div>
  );
}

function IdeaBook({ found, onClose }: { found: readonly string[]; onClose: () => void }) {
  return (
    <Dialog title="Meal ideas" onClose={onClose} className="idea-book">
      <h2>
        <Icon id="book" size={28} /> Meal ideas
      </h2>
      <p>Put foods together and see what turns up.</p>
      <ul>
        {IDEAS.map((i) => {
          const got = found.includes(i.id);
          return (
            <li key={i.id} className={got ? 'is-found' : ''}>
              <span className="idea-art" aria-hidden="true">
                {got ? i.needs.slice(0, 3).map((n, k) => <FoodArt key={k} id={n[k % n.length]!} size={38} shadow={false} />) : <b>?</b>}
              </span>
              <span>
                <b>{got ? i.name : 'A mystery meal'}</b>
                <br />
                {got ? i.note : i.clue}
              </span>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}

type Stage = 'build' | 'cover' | 'nudge' | 'done';

function Play({ mission }: { mission: Mission }) {
  const progress = useProgress();
  const { available } = useNarration();
  const reading = useRef(false);
  reading.current = progress.settings.readAloud && available;
  const [start] = useState(() => (mission.id === 'first-picnic' ? peekPlate() : null) ?? mission.start ?? []);
  const [plate, send] = useReducer(plateReducer, start, (f) => makePlate(f.slice(0, mission.max)));
  const [stage, setStage] = useState<Stage>('build');
  const [bubble, setBubble] = useState<{ text: string; mood: Mood }>({ text: mission.ask, mood: 'happy' });
  const [idea, setIdea] = useState<string | null>(null);
  const [previous, setPrevious] = useState<string[][]>([]);
  const [helpOpen, setHelp] = useState(false);
  const timers = useTimers();
  const head = useRef<HTMLHeadingElement>(null);
  const doneButtons = useRef<HTMLDivElement>(null);
  useStopOnLeave(mission.id);

  useEffect(clearPlate, []);
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (reading.current) narrator.speak(mission.ask);
  }, [mission]);
  useEffect(() => {
    if (stage === 'done') doneButtons.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [stage]);

  const say = (text: string, mood: Mood = 'happy') => {
    setBubble({ text, mood });
    if (reading.current) narrator.speak(text);
  };

  const ids = plate.items.map((i) => i.food);
  const free = mission.id === 'free';
  const result = checkMission(mission, plate.items, previous);
  const covered = groupsCovered(ids);
  const colors = colorsCovered(ids);
  const wantsColors = mission.goals.some((g) => g.kind === 'colors');
  const next = MISSIONS[MISSIONS.findIndex((m) => m.id === mission.id) + 1];

  // New combinations turn up the moment the foods are together.
  const key = ids.join('+');
  useEffect(() => {
    const fresh = ideasOn(ids).filter((i) => store.addIdea(GAME, i.id));
    if (!fresh.length) return;
    const first = fresh[0]!;
    setIdea(first.id);
    const t = window.setTimeout(() => {
      setBubble({ text: `You found a meal idea: ${first.name}! ${first.note}`, mood: 'wow' });
      if (reading.current) narrator.speak(`You found a meal idea: ${first.name}! ${first.note}`);
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the foods change
  }, [key]);

  const dispatch = (a: PlateAction) => {
    if (stage === 'nudge') setStage('build');
    setIdea(null);
    send(a);
  };

  const serve = () => {
    if (!ids.length || stage === 'cover' || stage === 'done') return;
    setIdea(null);
    setStage('cover');
    say('Ooh, what is under there?', 'wow');
    timers.after(1300, () => {
      if (!result.met) {
        setStage('nudge');
        const nudge = result.goals.find((g) => !g.met)!.nudge;
        say(`Thank you, this looks fun! ${nudge}`, 'happy');
        return;
      }
      const served = [...previous, ids];
      if (served.length < mission.servings) {
        setPrevious(served);
        send({ type: 'clear' });
        setStage('build');
        say('Great plate! Now make a second one that is different.', 'cheer');
        return;
      }
      setPrevious(served);
      setStage('done');
      if (!free) store.completeMission(GAME, mission.id);
      say(`${free ? '' : 'Thank you! '}${mission.thanks}`, 'cheer');
    });
  };
  const again = () => {
    setPrevious([]);
    send({ type: 'set', foods: mission.start ?? [] });
    setStage('build');
    say(free ? mission.ask : 'Let’s find another way! ' + mission.ask);
    head.current?.focus({ preventScroll: true });
  };

  return (
    <div className="game">
      <Backdrop id={mission.id === 'sunrise-breakfast' ? 'morning' : 'picnic'} />
      <header className="game-top">
        <IconButton icon="back" label="Back to the picnic table" href={href.play(GAME)} />
        <h1 tabIndex={-1} ref={head}>
          {mission.name}
        </h1>
        <IconButton icon="question" label="How to play" onClick={() => setHelp(true)} />
      </header>
      <main className={`play stage-${stage}`}>
        <PlateBoard
          plate={plate}
          dispatch={dispatch}
          foods={ALL_FOODS}
          max={mission.max}
          surface={mission.surface}
          canMark={mission.canMark}
          locked={stage === 'cover' || stage === 'done'}
          say={say}
          side={
            <div className="play-side">
              <div className="play-guest">
                <Buddy who={mission.guest} mood={bubble.mood} pose={stage === 'done' ? 'up' : stage === 'cover' ? 'hold' : 'wave'} size="100%" className={`play-buddy ${stage === 'done' ? 'is-jumping' : ''}`} />
                <div className="bubble" role="status" aria-live="polite">
                  <p key={bubble.text}>{bubble.text}</p>
                </div>
              </div>
              {mission.show && (
                <div className="show-card">
                  <b>{mission.show.label}</b>
                  {mission.show.foods.map((f) => (
                    <FoodArt key={f} id={f} size={46} shadow={false} />
                  ))}
                </div>
              )}
              {!free && (
                <ul className="goals" aria-label="Goals">
                  {result.goals.map((g) => {
                    const on = g.met && ids.length > 0;
                    return (
                      <li key={g.label} className={on ? 'is-met' : ''}>
                        <span className="goal-dot">{on && <Icon id="check" size={16} />}</span>
                        {g.label}
                        <span className="sr-only">{on ? ': ready' : ': not yet'}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {wantsColors ? (
                <div className="badge-row" aria-label="Colors on your plate">
                  {COLORS.map((c) => (
                    <span key={c} className={`color-badge ${colors.includes(c) ? 'is-on' : ''}`} style={{ ['--c' as string]: COLOR_INFO[c].fill }}>
                      {colors.includes(c) && <Icon id="check" size={16} />}
                      <span className="sr-only">
                        {COLOR_INFO[c].name}: {colors.includes(c) ? 'on the plate' : 'not yet'}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="badge-row" aria-label="Groups on your plate">
                  {GROUPS.map((g) => (
                    <GroupBadge key={g} group={g} on={covered.includes(g)} size={42} name={false} />
                  ))}
                </div>
              )}
            </div>
          }
          overlay={
            <>
              {stage === 'cover' && (
                <svg className="cloche" viewBox="0 0 200 200" aria-hidden="true">
                  <path d="M8 128C8 66 48 24 100 24S192 66 192 128Z" fill="#B9C8E2" />
                  <path d="M8 128C8 66 48 24 94 24 130 30 160 70 162 128Z" fill="#DCE6F5" />
                  <path d="M36 106C40 72 60 50 84 44" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />
                  <path d="M0 122H200V136a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#9FB2D3" />
                  <circle cx={100} cy={20} r={12} fill="#FFD166" />
                </svg>
              )}
              <Burst show={stage === 'done' || idea !== null} />
              {idea && (
                <span className="idea-flag">
                  <Icon id="book" size={20} /> {IDEAS.find((i) => i.id === idea)!.name}
                </span>
              )}
            </>
          }
          footer={
            stage === 'done' ? (
              <div className="done" ref={doneButtons}>
                <p className="done-why">{describePlate(ids) || 'An open plate, ready for anything.'}</p>
                <div className="done-buttons">
                  {!free && next && (
                    <Button tone="coral" iconAfter="next" onClick={() => go(href.play(GAME, next.id))}>
                      Next guest
                    </Button>
                  )}
                  <Button tone={free || !next ? 'coral' : 'plain'} icon="replay" onClick={again}>
                    {free ? 'New plate' : 'Another way'}
                  </Button>
                  <Button tone="plain" href={href.play(GAME)}>
                    Picnic table
                  </Button>
                  <Listen text={`${mission.thanks} ${describePlate(ids)}`} compact />
                </div>
              </div>
            ) : (
              <>
                <Button tone="coral" big onClick={serve} disabled={!ids.length || stage === 'cover'}>
                  {free ? 'Ta-da!' : 'Serve it'}
                </Button>
                {ids.length > 0 && stage !== 'cover' && (
                  <Button
                    tone="plain"
                    icon="trash"
                    onClick={() => {
                      dispatch({ type: 'clear' });
                      say('All clear! Start fresh.');
                    }}
                  >
                    Clear
                  </Button>
                )}
                <Listen text={bubble.text} compact />
              </>
            )
          }
        />
      </main>
      {helpOpen && (
        <Dialog title="How to play" onClose={() => setHelp(false)} className="help">
          <h2>How to play</h2>
          <p className="help-ask">{mission.ask}</p>
          <ol>
            <li>Tap a food, or drag it, to put it on the {mission.surface}.</li>
            <li>Tap a food on the {mission.surface} to learn about it, swap it, move it or take it off.</li>
            <li>Choose {free ? 'Ta-da!' : 'Serve it'} when you are ready. There are lots of ways to do it!</li>
          </ol>
          <p className="help-groups">{GROUPS.map((g) => GROUP_INFO[g].name).join(' · ')}</p>
          <Listen text={`${mission.ask} Tap a food, or drag it, to put it on the ${mission.surface}. Tap a food there to change it. There are lots of ways to do it!`} />
        </Dialog>
      )}
    </div>
  );
}

export function BuildAPlate({ mission }: { mission: string | null }) {
  const chosen = mission === 'free' ? FREE : getMission(mission);
  return chosen ? <Play key={chosen.id} mission={chosen} /> : <Table />;
}
