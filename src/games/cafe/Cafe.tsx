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
import { AVOIDS, CHEF_UNLOCK, CHOPPABLE, COOKABLE, FLIPPABLE, freePlayLevel, GAME_COOKING_NOTE, getLevel, LEVELS, POTTABLE, RECIPES, REQUESTS, type Level } from './menu';
import { Launch } from '../Launch';
import { useFirstTime, HowSteps, HowToDialog, StepIcon, type HowStep } from '../HowTo';
import { ChopFx, PanFx, PotFx, SliceArt, useKitchenFx } from './KitchenFx';
import { CafeBackdrop, timeOfDay } from './CafeScene';
import { cafeReducer, CHOPS, COOK_SECONDS, guestName, isFinished, judge, orderText, patienceOf, startCafe, starsFor, STIRS, totalGuests, type CafeState, type Guest, type Item, type Mode } from './model';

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

/** The food groups a plate covers (for the balance meter and the "Balanced plate!" stamp). */
const GROUP_ORDER = ['fruit', 'vegetable', 'grain', 'protein', 'dairy'] as const;
const groupsOn = (plate: Pick<Item, 'food'>[]) => GROUP_ORDER.filter((g) => plate.some((it) => getFood(it.food).groups.includes(g)));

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

type Held = { kind: 'food'; food: string } | { kind: 'board' } | { kind: 'pan' } | { kind: 'pot' } | { kind: 'plate'; i: number } | null;

// Chopping, cooking, flipping and stirring have their own, richer sounds (KitchenFx).
const CUES: Partial<Record<CafeState['event']['type'], Cue>> = { served: 'serve', 'not-yet': 'nudge', placed: 'pop', arrive: 'tap', blocked: 'nudge' };

/** How to play Restaurant Rush (launch screen, the "?" help, the pause menu). Stations are explained only on days that have them. */
const cafeHow = (level?: Level): HowStep[] => [
  { art: <StepIcon id="eye" color="#ff8a3d" />, title: 'Read the ticket', text: 'Each guest’s ticket shows the foods they want. A chop or cook badge means that food needs it first.' },
  { art: <Picture id="apple" size={44} />, title: 'Grab a food', text: 'Tap a food in the pantry, or drag it where it goes.' },
  ...(!level || level.board || level.pan || level.pot
    ? [
        {
          art: <StepIcon id="knife" color="#d9534f" />,
          title: 'Chop and cook',
          text: [
            !level || level.board ? 'Board: tap Chop 3 times (or swipe across the board).' : '',
            !level || level.pan ? 'Pan: it cooks by itself; tap Flip! when it lights up.' : '',
            !level || level.pot ? 'Pot: tap Stir until it’s done.' : '',
          ]
            .filter(Boolean)
            .join(' '),
        },
      ]
    : []),
  { art: <Buddy who="momo" size={44} />, title: 'Plate and serve', text: 'Put the food on a plate, then tap the plate and tap the guest (or drag the plate to them).' },
];

function hintFor(s: CafeState, held: Held): string {
  if (held?.kind === 'food') {
    const f = held.food;
    if (s.level.board && CHOPPABLE.includes(f)) return `Tap a plate, or the board to chop the ${getFood(f).name.toLowerCase()}.`;
    if (s.level.pan && COOKABLE.includes(f)) return `Tap the pan to cook it, or tap a plate.`;
    if (s.level.pot && POTTABLE.includes(f)) return `Tap the pot to cook it.`;
    return 'Now tap a plate.';
  }
  if (held?.kind === 'plate') return 'Now tap the guest who ordered it.';
  if (held?.kind === 'board' || held?.kind === 'pan' || held?.kind === 'pot') return 'Now tap a plate.';
  if (s.pan && FLIPPABLE.includes(s.pan.food) && !s.flipped && s.pan.prep !== 'cooked' && s.cookedFor >= COOK_SECONDS * 0.35) return 'Flip it now for a perfect cook!';
  if (s.pot && s.pot.prep !== 'cooked') return 'Stir the pot!';
  if (s.board && s.board.prep !== 'chopped') return 'Tap Chop to chop it!';
  if (s.board?.prep === 'chopped' || s.pan?.prep === 'cooked' || s.pot?.prep === 'cooked') return 'Food’s ready! Tap it, then tap a plate.';
  if (s.plates.some((p) => p.length)) return 'Ready? Tap a plate, then tap a guest.';
  return 'Tap a food in the pantry.';
}

function Shift({ level, mode, onExit }: { level: Level; mode: Mode; onExit: () => void }) {
  const [s, send] = useReducer(cafeReducer, undefined, () => startCafe(level, mode));
  const [held, setHeld] = useState<Held>(null);
  const [paused, setPaused] = useState(false);
  // Day 1's card always opens; every other day's card (with its new tip) opens the first time it's played this visit.
  const firstDay = useFirstTime(level.id);
  const [help, setHelp] = useState(level.day <= 1 || firstDay);
  const [howTo, setHowTo] = useState(false);
  const [stars, setStars] = useState<number | null>(null);
  const [best, setBest] = useState(false);
  const progress = useProgress();
  const head = useRef<HTMLHeadingElement>(null);
  useStopOnLeave(level.id);
  const finished = isFinished(s);
  const running = !paused && !help && !howTo && !finished;
  const fx = useKitchenFx(s);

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
    else if (held?.kind === 'board' || held?.kind === 'pan' || held?.kind === 'pot') send({ type: 'move', from: held.kind, to: { plate: i } });
    else {
      take({ kind: 'plate', i });
      return;
    }
    setHeld(null);
  };
  // The food groups on the plate being served, for the "Balanced plate!" stamp.
  const servedGroups = useRef(0);
  const toSeat = (seat: number, plate?: number) => {
    const p = plate ?? (held?.kind === 'plate' ? held.i : null);
    if (p === null) return;
    servedGroups.current = groupsOn(s.plates[p] ?? []).length;
    send({ type: 'serve', plate: p, seat });
    setHeld(null);
  };
  const onDrop = (from: Held) => (target: string | null) => {
    if (!target || !from) return;
    const [kind, n] = target.split('-');
    if (kind === 'plate') {
      if (from.kind === 'food') send({ type: 'add', food: from.food, to: { plate: Number(n) } });
      else if (from.kind === 'board' || from.kind === 'pan' || from.kind === 'pot') send({ type: 'move', from: from.kind, to: { plate: Number(n) } });
    } else if (kind === 'seat' && from.kind === 'plate') {
      servedGroups.current = groupsOn(s.plates[from.i] ?? []).length;
      send({ type: 'serve', plate: from.i, seat: Number(n) });
    }
    else if ((kind === 'board' || kind === 'pan' || kind === 'pot') && from.kind === 'food') send({ type: 'add', food: from.food, to: kind });
    else if (kind === 'trash' && (from.kind === 'board' || from.kind === 'pan' || from.kind === 'pot')) send({ type: 'move', from: from.kind, to: 'trash' });
    else if (kind === 'trash' && from.kind === 'plate') send({ type: 'clear-plate', plate: from.i });
    setHeld(null);
  };

  const heldFood = held?.kind === 'food' ? held.food : null;
  const waitingFor = s.seats;
  // Swipe across the board to chop: every pass across the middle is one chop. Tapping Chop works too.
  const swipe = useRef<{ x: number; side: number } | null>(null);
  const swipeToChop = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!s.board || s.board.prep === 'chopped') return;
      const r = e.currentTarget.getBoundingClientRect();
      swipe.current = { x: r.left + r.width / 2, side: Math.sign(e.clientX - (r.left + r.width / 2)) };
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const w = swipe.current;
      if (!w || !e.buttons) return;
      const side = Math.sign(e.clientX - w.x);
      if (side !== 0 && side !== w.side) {
        w.side = side;
        send({ type: 'chop' });
      }
    },
    onPointerUp: () => (swipe.current = null),
  };
  /** The name of the dish a plate makes, so the player sees what they built. */
  const dishName = (plate: Item[]) => (plate.length >= 2 ? Object.values(RECIPES).find((r) => judge({ guest: 'momo', recipe: r.id }, plate) === null)?.name ?? null : null);

  const specials = [...new Set(level.orders.flatMap((o) => (o.recipe && RECIPES[o.recipe] ? [RECIPES[o.recipe]!.name] : [])))];

  return (
    <div className={`cafe is-scene time-${timeOfDay(level.day)}`} data-held={held?.kind ?? ''}>
      <CafeBackdrop specials={specials} day={level.day} />
      <header className="cafe-top">
        <IconButton icon="back" label="Back to the café map" onClick={onExit} />
        <h1 tabIndex={-1} ref={head}>
          {mode === 'free' ? (
            'Free play'
          ) : (
            <>
              Day {level.day}
              <span className="cafe-day-name">: {level.name}</span>
            </>
          )}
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
        <span className="cafe-btns">
          <IconButton icon="question" label="How to play" className="help-btn" onClick={() => setHowTo(true)} />
          <IconButton icon={paused ? 'next' : 'pause'} label={paused ? 'Keep playing' : 'Pause'} onClick={() => setPaused(!paused)} />
        </span>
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
            {g && (mode === 'rush' || mode === 'normal') && (
              <span className="patience" aria-hidden="true">
                <span style={{ transform: `scaleX(${Math.max(0, 1 - g.waited / patienceOf(s)).toFixed(3)})` }} />
              </span>
            )}
            {s.event.type === 'served' && s.event.seat === i && (
              <>
                <Burst show />
                <span className="served-stamp" key={s.event.n} aria-hidden="true">
                  <span className="served-star">
                    <Icon id="star" size={20} />
                  </span>
                  <b>{servedGroups.current >= 3 ? 'Balanced plate!' : 'Yum, thank you!'}</b>
                  {servedGroups.current >= 3 && <small>{servedGroups.current} of 5 food groups</small>}
                </span>
                <span className="served-hearts" key={`h${s.event.n}`} aria-hidden="true">
                  <i>♥</i>
                  <i>♥</i>
                  <i>♥</i>
                </span>
              </>
            )}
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
              {dishName(p) && <span className="dish-name">{dishName(p)}</span>}
              <span className="plate-items">
                {p.map((it) => (
                  <span key={it.id} className="plate-item">
                    <ItemArt item={it} size={46} />
                  </span>
                ))}
              </span>
            </Draggable>
            <span className="plate-balance" role="img" aria-label={`Food groups on plate ${i + 1}: ${groupsOn(p).length} of 5`}>
              {GROUP_ORDER.map((g) => (
                <i key={g} className={groupsOn(p).includes(g) ? 'is-on' : ''} style={{ ['--c' as string]: GROUP_INFO[g].color }} />
              ))}
            </span>
            {p.length > 0 && (
              <button type="button" className="plate-clear" aria-label={`Empty plate ${i + 1}`} onClick={() => send({ type: 'clear-plate', plate: i })}>
                <Icon id="trash" size={16} />
              </button>
            )}
          </div>
        ))}
      </section>

      <section className={`kitchen ${level.board || level.pan || level.pot ? '' : 'no-stations'}`}>
        {(level.board || level.pan || level.pot) && (
          <div className="stations">
            {level.board && (
              <div className={`station board-station ${heldFood && CHOPPABLE.includes(heldFood) ? 'is-target' : ''} ${fx && (fx.kind === 'chop' || fx.kind === 'chopped') ? `hit-${fx.n % 2}` : ''}`} data-drop="board" {...swipeToChop}>
                <button type="button" className="station-drop" aria-label={s.board ? `Cutting board: ${itemWords(s.board)}` : 'Cutting board, empty'} onClick={() => heldFood && (send({ type: 'add', food: heldFood, to: 'board' }), setHeld(null))}>
                  <svg viewBox="0 0 120 70" className="board-art" aria-hidden="true">
                    <rect x={4} y={10} width={112} height={56} rx={14} fill="#B07A47" />
                    <rect x={4} y={6} width={112} height={56} rx={14} fill="#D9A46A" />
                    <circle cx={104} cy={18} r={4} fill="#B07A47" />
                  </svg>
                </button>
                {s.board && (
                  <Draggable className={`station-item ${held?.kind === 'board' ? 'is-held' : ''}`} label={`Pick up the ${itemWords(s.board)}`} pressed={held?.kind === 'board'} ghost={<ItemArt item={s.board} size={70} />} onTap={() => take({ kind: 'board' })} onDrop={onDrop({ kind: 'board' })}>
                    <span key={s.board.prep} className={`board-food ${s.board.prep === 'chopped' ? 'is-done' : ''}`}>
                      {s.board.prep === 'chopped' ? <ItemArt item={s.board} size={64} /> : <SliceArt food={s.board.food} cuts={s.chops} size={64} />}
                    </span>
                    {fx && (fx.kind === 'chop' || fx.kind === 'chopped') && fx.food === s.board.food && <ChopFx key={fx.n} fx={fx} count={s.chops} total={CHOPS} />}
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
                  <PanFx cooking={!!s.pan && s.pan.prep !== 'cooked'} p={s.pan ? (s.pan.prep === 'cooked' ? 1 : Math.min(1, s.cookedFor / COOK_SECONDS)) : 0} fx={fx} />
                </button>
                {s.pan && (
                  <Draggable className={`station-item ${held?.kind === 'pan' ? 'is-held' : ''}`} label={`Pick up the ${itemWords(s.pan)}`} pressed={held?.kind === 'pan'} ghost={<ItemArt item={s.pan} size={70} />} onTap={() => take({ kind: 'pan' })} onDrop={onDrop({ kind: 'pan' })}>
                    <span
                      key={fx && (fx.kind === 'flip' || fx.kind === 'pan-done') ? fx.n : 'pan'}
                      className={`pan-food ${fx?.kind === 'flip' ? 'is-flipping' : fx?.kind === 'pan-done' && s.pan.prep === 'cooked' ? 'is-done' : ''}`}
                      style={{ ['--p' as string]: s.pan.prep === 'cooked' ? 1 : Math.min(1, s.cookedFor / COOK_SECONDS) }}
                    >
                      <ItemArt item={s.pan} size={64} />
                    </span>
                  </Draggable>
                )}
                {s.pan && FLIPPABLE.includes(s.pan.food) && s.pan.prep !== 'cooked' && (
                  <button type="button" className={`flip-btn ${s.flipped ? 'is-done' : s.cookedFor >= COOK_SECONDS * 0.35 ? 'is-ready' : ''}`} disabled={s.flipped || s.cookedFor < COOK_SECONDS * 0.35} onClick={() => send({ type: 'flip' })}>
                    {s.flipped ? 'Flipped!' : 'Flip!'}
                  </button>
                )}
                {s.pan?.perfect && <span className="perfect-tag">Perfect!</span>}
                <span className="cook-ring" aria-hidden="true" style={{ ['--p' as string]: s.pan ? (s.pan.prep === 'cooked' ? 1 : s.cookedFor / COOK_SECONDS) : 0 } as CSSProperties}>
                  <Icon id={s.pan?.prep === 'cooked' ? 'check' : 'flame'} size={18} />
                </span>
              </div>
            )}
            {level.pot && (
              <div className={`station pot-station ${heldFood && POTTABLE.includes(heldFood) ? 'is-target' : ''}`} data-drop="pot">
                <button type="button" className="station-drop" aria-label={s.pot ? `Pot: ${itemWords(s.pot)}${s.pot.prep === 'cooked' ? '' : ', needs stirring'}` : 'Pot, empty'} onClick={() => heldFood && (send({ type: 'add', food: heldFood, to: 'pot' }), setHeld(null))}>
                  <svg viewBox="0 0 120 80" className="pot-art" aria-hidden="true">
                    <rect x={14} y={30} width={92} height={44} rx={14} fill="#4A5478" />
                    <rect x={8} y={24} width={104} height={12} rx={6} fill="#3B4466" />
                    <ellipse cx={60} cy={30} rx={46} ry={8} fill={s.pot ? '#E9C46A' : '#59648C'} />
                    <g className={s.event.type === 'stir' ? 'spoon is-stirring' : 'spoon'} key={s.event.n}>
                      <rect x={66} y={-4} width={6} height={40} rx={3} fill="#D9A46A" transform="rotate(20 69 16)" />
                    </g>
                  </svg>
                  {s.pot && s.pot.prep !== 'cooked' && <span className="bubbles" aria-hidden="true" />}
                  <PotFx cooking={!!s.pot && s.pot.prep !== 'cooked'} fx={fx} />
                </button>
                {s.pot && (
                  <Draggable className={`station-item ${held?.kind === 'pot' ? 'is-held' : ''}`} label={`Pick up the ${itemWords(s.pot)}`} pressed={held?.kind === 'pot'} ghost={<ItemArt item={s.pot} size={70} />} onTap={() => take({ kind: 'pot' })} onDrop={onDrop({ kind: 'pot' })}>
                    <ItemArt item={s.pot} size={56} />
                  </Draggable>
                )}
                <button type="button" className="chop-btn" disabled={!s.pot || s.pot.prep === 'cooked'} onClick={() => send({ type: 'stir' })}>
                  Stir
                  {s.pot && s.pot.prep !== 'cooked' && (
                    <span className="chop-dots" aria-label={`${s.stirs} of ${STIRS}`}>
                      {Array.from({ length: STIRS }, (_, k) => (
                        <i key={k} className={k < s.stirs ? 'is-on' : ''} />
                      ))}
                    </span>
                  )}
                </button>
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
              <HowSteps steps={cafeHow(level)} compact />
              <p className="cafe-small">Drag things, or tap one thing and then tap where it goes.</p>
              {level.pan && <p className="cafe-real">{GAME_COOKING_NOTE}</p>}
            </>
          ) : (
            <>
              <h2>Paused</h2>
              {mode === 'free' && <p>You’ve served {s.served} {s.served === 1 ? 'guest' : 'guests'}. Stay as long as you like.</p>}
              <p className="howto-section">How to play</p>
              <HowSteps steps={cafeHow(level)} compact />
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
      {howTo && !finished && (
        <HowToDialog title="Restaurant Rush" intro={<p className="cafe-tip">Today: {level.tip}</p>} steps={cafeHow(level)} onClose={() => setHowTo(false)} button="Back to the kitchen" />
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
        <Buddy who="momo" mood="cheer" pose="up" size={110} scarf />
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
function CafeArt() {
  return (
    <div className="ca">
      <span className="ca-pan" />
      {['egg', 'tomato', 'broccoli', 'bread'].map((f, i) => (
        <span key={f} className="ca-food" style={{ ['--i' as string]: i }}>
          <FoodArt id={f} size={58} />
        </span>
      ))}
      <span className="ca-guest">
        <Buddy who="momo" mood="happy" size={96} />
      </span>
    </div>
  );
}

const LAUNCH_MODES: { id: 'easy' | 'normal' | 'hard'; mode: Mode; label: string; about: string }[] = [
  { id: 'easy', mode: 'relaxed', label: 'Easy', about: 'No timers. Guests wait as long as you need.' },
  { id: 'normal', mode: 'normal', label: 'Normal', about: 'Guests wait a while. More orders at once.' },
  { id: 'hard', mode: 'rush', label: 'Hard', about: 'Three guests, quick arrivals, short patience.' },
];

function CafeLaunch() {
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  const [pick, setPick] = useState(LAUNCH_MODES.find((m) => m.mode === sessionMode)?.id ?? 'easy');
  const next = LEVELS.find((l, i) => dayOpen(i, levels, progress.unlockedGames) && !(levels[l.id] ?? 0)) ?? LEVELS[0]!;
  return (
    <Launch
      title="Restaurant Rush"
      goal={`Chop, cook, stir and serve. Next up: Day ${next.day}, ${next.name}.`}
      art={<CafeArt />}
      theme={{ bg: '#ffe9c7', ink: '#3a2a12', accent: '#e8603c', edge: '#a8381c' }}
      how={cafeHow()}
      difficulties={LAUNCH_MODES.map((m) => ({ id: m.id, label: m.label, about: m.about }))}
      value={pick}
      onChange={(id) => {
        setPick(id);
        sessionMode = LAUNCH_MODES.find((m) => m.id === id)!.mode;
      }}
      onPlay={() => go(href.play(GAME, `${next.id}~${sessionMode}`))}
      extras={
        <>
          <a className="launch-link" href={href.play(GAME, 'days')}>
            <Icon id="star" size={18} /> Pick a day
          </a>
          {playedDays(levels).length > 0 && (
            <a className="launch-link" href={href.play(GAME, 'free')}>
              <Icon id="next" size={18} /> Free play
            </a>
          )}
        </>
      }
    />
  );
}

/** Routes: `#/play/build-a-plate` launch; `/days` the map; `/free`; `/cafe-3~normal` plays day 3. */
export function Cafe({ mission }: { mission: string | null }) {
  const [id, m, again] = (mission ?? '').split('~');
  const level = getLevel(id ?? null);
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  if (id === 'days') return <CafeMap />;
  if (id === 'free') {
    const days = playedDays(levels);
    if (!days.length) return <CafeMap />;
    return <Shift key={`free-${again ?? ''}`} level={freePlayLevel(days)} mode="free" onExit={() => go(href.play(GAME))} />;
  }
  if (!level) return <CafeLaunch />;
  if (!dayOpen(LEVELS.indexOf(level), levels, progress.unlockedGames)) return <CafeMap />;
  const mode: Mode = m === 'rush' || m === 'normal' ? m : 'relaxed';
  return <Shift key={`${level.id}-${mode}-${again ?? ''}`} level={level} mode={mode} onExit={() => go(href.play(GAME))} />;
}
