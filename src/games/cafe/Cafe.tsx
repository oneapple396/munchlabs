import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { go, href } from '../../app/router';
import { play, type Cue } from '../../audio/sound';
import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { Picture } from '../../art/propArt';
import { getFood, GROUP_INFO } from '../../foods/foods';
import { HELPERS } from '../../foods/helpers';
import { narrator, useNarration, useStopOnLeave } from '../../narration/narration';
import { store, useProgress } from '../../progress/store';
import { Draggable } from '../../ui/drag';
import { Burst, Button, Dialog, IconButton } from '../../ui/ui';
import { AVOIDS, CHEF_UNLOCK, CHOPPABLE, COOKABLE, freePlayLevel, GAME_COOKING_NOTE, getLevel, LEVELS, RECIPES, REQUESTS, type Level } from './menu';
import { cafeReducer, CHOPS, COOK_SECONDS, guestName, isFinished, orderText, startCafe, starsFor, totalGuests, type CafeState, type Guest, type Item, type Mode } from './model';

const GAME = 'build-a-plate';

/** How a prepared food looks: chopped foods become a little pile; cooked foods steam. */
export function ItemArt({ item, size }: { item: Pick<Item, 'food' | 'prep'>; size: number }) {
  if (item.prep === 'chopped')
    return (
      <span className="item-art is-chopped" style={{ width: size, height: size }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`chunk c${i}`}>
            <FoodArt id={item.food} size={size * 0.55} shadow={false} />
          </span>
        ))}
      </span>
    );
  const raw = item.prep === 'raw' && COOKABLE.includes(item.food) && item.food !== 'tofu';
  return (
    <span className={`item-art ${item.prep === 'cooked' ? 'is-cooked' : ''} ${raw ? 'is-raw' : ''}`} style={{ width: size, height: size }}>
      <FoodArt id={item.food} size={size} shadow={false} />
      {item.prep === 'cooked' && <span className="steam" aria-hidden="true" />}
      {raw && <span className="raw-tag">raw</span>}
    </span>
  );
}

const itemWords = (it: Pick<Item, 'food' | 'prep'>) => `${it.prep === 'chopped' ? 'chopped ' : it.prep === 'cooked' ? 'cooked ' : ''}${getFood(it.food).name.toLowerCase()}`;

function Ticket({ guest }: { guest: Guest }) {
  const { available } = useNarration();
  const text = orderText(guest);
  return (
    <div className="ticket">
      {guest.recipe ? (
        <>
          <b className="ticket-name">{RECIPES[guest.recipe]!.name}</b>
          <span className="ticket-needs">
            {RECIPES[guest.recipe]!.needs.map((n) => (
              <span key={n.food} className="ticket-need" title={itemWords({ food: n.food, prep: n.prep ?? 'raw' })}>
                <ItemArt item={{ food: n.food, prep: n.prep ?? 'raw' }} size={40} />
                {n.prep && <span className={`prep-badge ${n.prep}`}>{n.prep === 'chopped' ? 'chop' : 'cook'}</span>}
              </span>
            ))}
          </span>
        </>
      ) : (
        <>
          <b className="ticket-name">{REQUESTS[guest.request!]!.ask}</b>
          <span className="ticket-needs">
            {REQUESTS[guest.request!]!.groups?.map((g) => (
              <span key={g} className="ticket-chip" style={{ ['--c' as string]: GROUP_INFO[g].color }}>
                {GROUP_INFO[g].one}
              </span>
            ))}
            {REQUESTS[guest.request!]!.jobs?.map((j) => {
              const h = HELPERS.find((x) => x.id === j)!;
              return (
                <span key={j} className="ticket-chip" style={{ ['--c' as string]: h.color }}>
                  <Icon id={h.icon} size={16} /> {h.name}
                </span>
              );
            })}
            {REQUESTS[guest.request!]!.minGroups && <span className="ticket-chip">3 groups</span>}
            {REQUESTS[guest.request!]!.carbs && (
              <span className="ticket-chip" style={{ ['--c' as string]: '#FFD166' }}>
                <Icon id="bolt" size={16} /> Carbs
              </span>
            )}
          </span>
        </>
      )}
      {guest.avoid && (
        <span className="ticket-avoid">
          <span className="no-food">
            <FoodArt id={AVOIDS[guest.avoid]!.food} size={30} shadow={false} />
          </span>
          {AVOIDS[guest.avoid]!.reason}
        </span>
      )}
      {available && (
        <button type="button" className="ticket-say" aria-label={`Hear ${guestName(guest.guest)}'s order`} onClick={() => narrator.speak(text)}>
          <Icon id="speak" size={18} />
        </button>
      )}
    </div>
  );
}

type Held = { kind: 'food'; food: string } | { kind: 'board' } | { kind: 'pan' } | { kind: 'plate'; i: number } | null;

const CUES: Partial<Record<CafeState['event']['type'], Cue>> = { served: 'cheer', 'not-yet': 'nudge', chop: 'chop', chopped: 'chop', cooked: 'ding', placed: 'pop', arrive: 'tap', blocked: 'nudge' };

function hintFor(s: CafeState, held: Held): string {
  if (held?.kind === 'food') {
    const f = held.food;
    if (s.level.board && CHOPPABLE.includes(f)) return `Tap a plate, or the board to chop the ${getFood(f).name.toLowerCase()}.`;
    if (s.level.pan && COOKABLE.includes(f)) return `Tap the pan to cook it, or tap a plate.`;
    return 'Now tap a plate.';
  }
  if (held?.kind === 'plate') return 'Now tap the guest who ordered it.';
  if (held?.kind === 'board' || held?.kind === 'pan') return 'Now tap a plate.';
  if (s.plates.some((p) => p.length)) return 'Ready? Tap a plate, then tap a guest.';
  return 'Tap a food in the pantry.';
}

function Shift({ level, mode, onExit }: { level: Level; mode: Mode; onExit: () => void }) {
  const [s, send] = useReducer(cafeReducer, undefined, () => startCafe(level, mode));
  const [held, setHeld] = useState<Held>(null);
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(level.day <= 1);
  const [stars, setStars] = useState<number | null>(null);
  const [best, setBest] = useState(false);
  const progress = useProgress();
  const head = useRef<HTMLHeadingElement>(null);
  useStopOnLeave(level.id);
  const finished = isFinished(s);
  const running = !paused && !help && !finished;

  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const t = window.setInterval(() => {
      const now = Date.now();
      send({ type: 'tick', dt: Math.min(0.25, (now - last) / 1000) });
      last = now;
    }, 100);
    const onHide = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [running]);
  useEffect(() => {
    const cue = CUES[s.event.type];
    if (cue) play(cue);
    if (s.event.type === 'arrive' && progress.settings.readAloud) narrator.speak(s.event.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per event
  }, [s.event.n]);
  useEffect(() => {
    if (!finished || stars !== null) return;
    const n = starsFor(s);
    setStars(n);
    setBest(store.finishLevel(GAME, level.id, n));
    play('complete');
  }, [finished, stars, s, level.id]);

  const take = (h: Held) => {
    play('tap');
    setHeld((old) => (JSON.stringify(old) === JSON.stringify(h) ? null : h));
  };
  const toPlate = (i: number) => {
    if (held?.kind === 'food') send({ type: 'add', food: held.food, to: { plate: i } });
    else if (held?.kind === 'board' || held?.kind === 'pan') send({ type: 'move', from: held.kind, to: { plate: i } });
    else {
      take({ kind: 'plate', i });
      return;
    }
    setHeld(null);
  };
  const toSeat = (seat: number, plate?: number) => {
    const p = plate ?? (held?.kind === 'plate' ? held.i : null);
    if (p === null) return;
    send({ type: 'serve', plate: p, seat });
    setHeld(null);
  };
  const onDrop = (from: Held) => (target: string | null) => {
    if (!target || !from) return;
    const [kind, n] = target.split('-');
    if (kind === 'plate') {
      if (from.kind === 'food') send({ type: 'add', food: from.food, to: { plate: Number(n) } });
      else if (from.kind === 'board' || from.kind === 'pan') send({ type: 'move', from: from.kind, to: { plate: Number(n) } });
    } else if (kind === 'seat' && from.kind === 'plate') send({ type: 'serve', plate: from.i, seat: Number(n) });
    else if ((kind === 'board' || kind === 'pan') && from.kind === 'food') send({ type: 'add', food: from.food, to: kind });
    else if (kind === 'trash' && (from.kind === 'board' || from.kind === 'pan')) send({ type: 'move', from: from.kind, to: 'trash' });
    else if (kind === 'trash' && from.kind === 'plate') send({ type: 'clear-plate', plate: from.i });
    setHeld(null);
  };

  const heldFood = held?.kind === 'food' ? held.food : null;
  const waitingFor = Array.from({ length: level.seats }, (_, i) => s.seats[i]);

  return (
    <div className="cafe" data-held={held?.kind ?? ''}>
      <header className="cafe-top">
        <IconButton icon="back" label="Back to the café map" onClick={onExit} />
        <h1 tabIndex={-1} ref={head}>
          {mode === 'free' ? 'Free play' : `Day ${level.day}: ${level.name}`}
        </h1>
        {mode === 'free' ? (
          <span className="cafe-score" aria-label={`${s.served} guests served`}>
            <Icon id="star" size={20} /> {s.served}
          </span>
        ) : (
          <span className="cafe-score" aria-label={`${s.served} of ${totalGuests(s)} guests served`}>
            <Icon id="star" size={20} /> {s.served}/{totalGuests(s)}
          </span>
        )}
        <IconButton icon={paused ? 'next' : 'pause'} label={paused ? 'Keep playing' : 'Pause'} onClick={() => setPaused(!paused)} />
      </header>

      <section className="counter" aria-label="Guests">
        {waitingFor.map((g, i) => (
          <div key={g?.key ?? `empty-${i}`} className={`seat ${g ? 'is-taken' : 'is-empty'} ${held?.kind === 'plate' && g ? 'is-target' : ''}`} data-drop={g ? `seat-${i}` : undefined}>
            {g ? (
              <button type="button" className="guest-btn" aria-label={`${guestName(g.guest)}: ${orderText(g)}${held?.kind === 'plate' ? ' Serve this plate here.' : ''}`} onClick={() => toSeat(i)}>
                <Buddy who={g.guest} mood={g.note ? 'think' : 'happy'} pose={held?.kind === 'plate' ? 'up' : 'rest'} size={118} />
              </button>
            ) : (
              <span className="seat-empty" aria-hidden="true">
                <svg viewBox="0 0 80 40">
                  <ellipse cx={40} cy={24} rx={34} ry={12} fill="#E3D3BE" />
                  <ellipse cx={40} cy={20} rx={34} ry={12} fill="#F3E5D2" />
                </svg>
              </span>
            )}
            {g && <Ticket guest={g} />}
            {g?.note && (
              <p className="guest-note" key={`${g.key}-${s.event.n}`}>
                {g.note}
              </p>
            )}
            {g && mode === 'rush' && (
              <span className="patience" aria-hidden="true">
                <span style={{ width: `${Math.max(0, 100 - (g.waited / level.patience) * 100)}%` }} />
              </span>
            )}
            {s.event.type === 'served' && s.event.seat === i && <Burst show />}
          </div>
        ))}
      </section>

      <p className="cafe-hint" aria-live="polite">
        {s.event.type === 'not-yet' || s.event.type === 'blocked' || s.event.type === 'left' ? s.event.text : hintFor(s, held)}
      </p>

      <section className="pass" aria-label="Plates">
        {s.plates.map((p, i) => (
          <div key={i} className={`plate-spot ${held && held.kind !== 'plate' ? 'is-target' : ''} ${held?.kind === 'plate' && held.i === i ? 'is-held' : ''}`} data-drop={`plate-${i}`}>
            <Draggable
              className="cafe-plate"
              label={`Plate ${i + 1}: ${p.length ? p.map(itemWords).join(', ') : 'empty'}. ${held && held.kind !== 'plate' ? 'Put it here.' : 'Choose, then choose a guest.'}`}
              pressed={held?.kind === 'plate' && held.i === i}
              ghost={
                <span className="cafe-plate ghost">
                  {p.map((it) => (
                    <ItemArt key={it.id} item={it} size={40} />
                  ))}
                </span>
              }
              onTap={() => toPlate(i)}
              onDrop={p.length ? onDrop({ kind: 'plate', i }) : undefined}
            >
              <span className="plate-items">
                {p.map((it) => (
                  <span key={it.id} className="plate-item">
                    <ItemArt item={it} size={46} />
                  </span>
                ))}
              </span>
            </Draggable>
            {p.length > 0 && (
              <button type="button" className="plate-clear" aria-label={`Empty plate ${i + 1}`} onClick={() => send({ type: 'clear-plate', plate: i })}>
                <Icon id="trash" size={16} />
              </button>
            )}
          </div>
        ))}
      </section>

      <section className="kitchen">
        {(level.board || level.pan) && (
          <div className="stations">
            {level.board && (
              <div className={`station board-station ${heldFood && CHOPPABLE.includes(heldFood) ? 'is-target' : ''}`} data-drop="board">
                <button type="button" className="station-drop" aria-label={s.board ? `Cutting board: ${itemWords(s.board)}` : 'Cutting board, empty'} onClick={() => heldFood && (send({ type: 'add', food: heldFood, to: 'board' }), setHeld(null))}>
                  <svg viewBox="0 0 120 70" className="board-art" aria-hidden="true">
                    <rect x={4} y={10} width={112} height={56} rx={14} fill="#B07A47" />
                    <rect x={4} y={6} width={112} height={56} rx={14} fill="#D9A46A" />
                    <circle cx={104} cy={18} r={4} fill="#B07A47" />
                  </svg>
                </button>
                {s.board && (
                  <Draggable className={`station-item ${held?.kind === 'board' ? 'is-held' : ''}`} label={`Pick up the ${itemWords(s.board)}`} pressed={held?.kind === 'board'} ghost={<ItemArt item={s.board} size={70} />} onTap={() => take({ kind: 'board' })} onDrop={onDrop({ kind: 'board' })}>
                    <span key={s.board.prep} className={s.event.type === 'chop' ? 'wobble' : ''}>
                      <ItemArt item={s.board} size={64} />
                    </span>
                    {(s.event.type === 'chop' || s.event.type === 'chopped') && (
                      <span key={s.event.n} className="chop-bits" aria-hidden="true" style={{ ['--c' as string]: getFood(s.board.food).color === 'red' ? '#ff6b5e' : getFood(s.board.food).color === 'green' ? '#5cc46f' : getFood(s.board.food).color === 'orange' ? '#ff9a3c' : '#ffd166' }}>
                        {[0, 1, 2, 3, 4, 5].map((k) => (
                          <i key={k} style={{ ['--k' as string]: k }} />
                        ))}
                      </span>
                    )}
                  </Draggable>
                )}
                <button type="button" className="chop-btn" disabled={!s.board || s.board.prep === 'chopped'} onClick={() => send({ type: 'chop' })}>
                  <Icon id="knife" size={22} /> Chop
                  {s.board && s.board.prep !== 'chopped' && (
                    <span className="chop-dots" aria-label={`${s.chops} of ${CHOPS}`}>
                      {Array.from({ length: CHOPS }, (_, k) => (
                        <i key={k} className={k < s.chops ? 'is-on' : ''} />
                      ))}
                    </span>
                  )}
                </button>
              </div>
            )}
            {level.pan && (
              <div className={`station pan-station ${heldFood && COOKABLE.includes(heldFood) ? 'is-target' : ''}`} data-drop="pan">
                <button type="button" className="station-drop" aria-label={s.pan ? `Pan: ${itemWords(s.pan)}${s.pan.prep === 'cooked' ? '' : ', cooking'}` : 'Pan, empty'} onClick={() => heldFood && (send({ type: 'add', food: heldFood, to: 'pan' }), setHeld(null))}>
                  <svg viewBox="0 0 120 70" className="pan-art" aria-hidden="true">
                    <rect x={86} y={30} width={34} height={10} rx={5} fill="#3B4466" />
                    <ellipse cx={50} cy={40} rx={46} ry={24} fill="#3B4466" />
                    <ellipse cx={50} cy={36} rx={42} ry={20} fill="#59648C" />
                    <ellipse cx={50} cy={36} rx={34} ry={14} fill="#4A5478" />
                  </svg>
                  {s.pan && s.pan.prep !== 'cooked' && <span className="sizzle" aria-hidden="true" />}
                </button>
                {s.pan && (
                  <Draggable className={`station-item ${held?.kind === 'pan' ? 'is-held' : ''}`} label={`Pick up the ${itemWords(s.pan)}`} pressed={held?.kind === 'pan'} ghost={<ItemArt item={s.pan} size={70} />} onTap={() => take({ kind: 'pan' })} onDrop={onDrop({ kind: 'pan' })}>
                    <ItemArt item={s.pan} size={64} />
                  </Draggable>
                )}
                <span className="cook-ring" aria-hidden="true" style={{ ['--p' as string]: s.pan ? (s.pan.prep === 'cooked' ? 1 : s.cookedFor / COOK_SECONDS) : 0 } as CSSProperties}>
                  <Icon id={s.pan?.prep === 'cooked' ? 'check' : 'flame'} size={18} />
                </span>
              </div>
            )}
          </div>
        )}
        <div className="pantry" role="group" aria-label="Pantry">
          {level.pantry.map((f) => (
            <Draggable key={f} className={`crate ${heldFood === f ? 'is-held' : ''}`} label={`${getFood(f).name}${heldFood === f ? ', picked up' : ''}`} pressed={heldFood === f} ghost={<FoodArt id={f} size={80} />} onTap={() => take({ kind: 'food', food: f })} onDrop={onDrop({ kind: 'food', food: f })}>
              <FoodArt id={f} size={56} />
              <span className="crate-name">{getFood(f).name}</span>
            </Draggable>
          ))}
        </div>
      </section>

      {(help || paused) && !finished && (
        <Dialog title={help ? 'How to play' : 'Paused'} onClose={() => (setHelp(false), setPaused(false))} className="cafe-help">
          {help ? (
            <>
              <h2>Day {level.day}: {level.name}</h2>
              <p className="cafe-tip">{level.tip}</p>
              <ol className="how">
                <li>
                  <Picture id="apple" size={40} /> Pick a food from the pantry.
                </li>
                <li>
                  <Picture id="clock" size={40} /> Put it on a plate. Chop or cook it if the ticket says so.
                </li>
                <li>
                  <Buddy who="momo" size={40} /> Give the plate to the guest who ordered it.
                </li>
              </ol>
              <p className="cafe-small">Drag things, or tap one thing and then tap where it goes.</p>
              {level.pan && <p className="cafe-real">{GAME_COOKING_NOTE}</p>}
            </>
          ) : (
            <>
              <h2>Paused</h2>
              {mode === 'free' && <p>You’ve served {s.served} {s.served === 1 ? 'guest' : 'guests'}. Stay as long as you like.</p>}
              {level.pan && <p className="cafe-real">{GAME_COOKING_NOTE}</p>}
            </>
          )}
          <Button big tone="coral" onClick={() => (setHelp(false), setPaused(false))}>
            {help ? 'Open the café!' : 'Keep playing'}
          </Button>
          {paused && !help && (
            <Button tone="plain" onClick={onExit}>
              {mode === 'free' ? 'Close the café' : 'Leave this day'}
            </Button>
          )}
        </Dialog>
      )}
      {finished && stars !== null && (
        <Dialog title="Day complete" onClose={onExit} className="day-done">
          <Burst show />
          <h2>Day {level.day} complete!</h2>
          <p className="stars" aria-label={`${stars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? 'is-on' : ''} style={{ animationDelay: `${n * 0.25}s` }}>
                <Icon id="star" size={46} />
              </span>
            ))}
          </p>
          <p>
            You served {s.served} of {totalGuests(s)} guests{s.left ? `. ${s.left} had to go, and that's OK!` : '!'}
            {best && ' New best!'}
          </p>
          <div className="row center">
            {LEVELS[LEVELS.indexOf(level) + 1] && dayOpen(LEVELS.indexOf(level) + 1, { ...(progress.games[GAME]?.levels ?? {}), [level.id]: Math.max(stars, 1) }, progress.unlockedGames) && (
              <Button big tone="coral" iconAfter="next" onClick={() => go(href.play(GAME, LEVELS[LEVELS.indexOf(level) + 1]!.id))}>
                Next day
              </Button>
            )}
            <Button tone="plain" icon="replay" onClick={() => go(href.play(GAME, `${level.id}~${mode}~${Date.now()}`))}>
              Play again
            </Button>
            <Button tone="plain" onClick={onExit}>
              Café map
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/** A day opens after the day before it; the Chef’s kitchen also needs Unit 6 finished. */
function dayOpen(i: number, levels: Record<string, number>, unlocked: readonly string[]): boolean {
  if (i === 0) return true;
  if (LEVELS[i]!.id === 'cafe-9' && !unlocked.includes(CHEF_UNLOCK)) return false;
  return (levels[LEVELS[i - 1]!.id] ?? 0) > 0;
}
const playedDays = (levels: Record<string, number>) => LEVELS.filter((l) => (levels[l.id] ?? 0) > 0);

function CafeMap() {
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  const [mode, setMode] = useState<Mode>(() => (sessionMode === 'rush' ? 'rush' : 'relaxed'));
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div className="cafe-map">
      <header className="cafe-top">
        <IconButton icon="back" label="Back to the Arcade" href={href.arcade} />
        <h1 tabIndex={-1} ref={head}>
          Restaurant Rush
        </h1>
        <span />
      </header>
      <div className="cafe-map-hero">
        <Buddy who="pip" mood="cheer" pose="up" size={110} scarf />
        <div>
          <h2>Welcome to the Munch Café!</h2>
          <p>Cook, chop and serve. Every guest wants something different.</p>
        </div>
      </div>
      <div className="mode-switch" role="radiogroup" aria-label="Game speed">
        {(['relaxed', 'rush'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            className="mode"
            onClick={() => {
              play('tap');
              setMode(m);
              sessionMode = m;
            }}
          >
            <b>{m === 'relaxed' ? 'Relaxed' : 'Rush'}</b>
            <span>{m === 'relaxed' ? 'No timers. Take your time.' : 'Guests wait for a while. Be quick!'}</span>
          </button>
        ))}
      </div>
      <button type="button" className="free-play" disabled={!playedDays(levels).length} onClick={() => go(href.play(GAME, 'free'))} aria-label={playedDays(levels).length ? 'Free play: endless guests, no timer, using every day you have played' : 'Free play: finish day 1 to open it'}>
        <Picture id="pot" size={54} />
        <span>
          <b>Free play</b>
          <span>{playedDays(levels).length ? 'Endless guests. No timer. Leave whenever you like.' : 'Finish day 1 to open it.'}</span>
        </span>
        <Icon id={playedDays(levels).length ? 'next' : 'lock'} size={22} />
      </button>
      <ol className="days">
        {LEVELS.map((l, i) => {
          const stars = levels[l.id] ?? 0;
          const open = dayOpen(i, levels, progress.unlockedGames);
          const needsUnit = l.id === 'cafe-9' && !progress.unlockedGames.includes(CHEF_UNLOCK);
          return (
            <li key={l.id}>
              <button type="button" className={`day ${open ? '' : 'is-locked'} ${stars ? 'is-done' : ''}`} disabled={!open} onClick={() => go(href.play(GAME, `${l.id}~${mode}`))} aria-label={`Day ${l.day}: ${l.name}. ${open ? (stars ? `${stars} stars` : 'Ready') : needsUnit ? 'Finish Unit 6 on the Adventure to open it' : 'Finish the day before to open it'}`}>
                <span className="day-num">{open ? l.day : <Icon id="lock" size={20} />}</span>
                <b>{l.name}</b>
                <span className="day-foods" aria-hidden="true">
                  {l.pantry.slice(0, 4).map((f) => (
                    <FoodArt key={f} id={f} size={30} shadow={false} />
                  ))}
                </span>
                <span className="day-stars" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= stars ? 'is-on' : ''}>
                      <Icon id="star" size={18} />
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
let sessionMode: Mode = 'relaxed';

/** Route: `#/play/build-a-plate` shows the map; `#/play/build-a-plate/cafe-3~rush` plays day 3 in Rush mode. */
export function Cafe({ mission }: { mission: string | null }) {
  const [id, m, again] = (mission ?? '').split('~');
  const level = getLevel(id ?? null);
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  if (id === 'free') {
    const days = playedDays(levels);
    if (!days.length) return <CafeMap />;
    return <Shift key={`free-${again ?? ''}`} level={freePlayLevel(days)} mode="free" onExit={() => go(href.play(GAME))} />;
  }
  if (!level) return <CafeMap />;
  if (!dayOpen(LEVELS.indexOf(level), levels, progress.unlockedGames)) return <CafeMap />;
  return <Shift key={`${level.id}-${m}-${again ?? ''}`} level={level} mode={m === 'rush' ? 'rush' : 'relaxed'} onExit={() => go(href.play(GAME))} />;
}
