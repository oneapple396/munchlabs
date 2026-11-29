import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { go, href } from '../../app/router';
import { play } from '../../audio/sound';
import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { getFood, GROUP_INFO } from '../../foods/foods';
import { NUTRIENT_WORDS, type NutrientKey } from '../../foods/helpers';
import { USDA } from '../../foods/usda.generated';
import { store, useProgress } from '../../progress/store';
import { Burst, Button, Dialog, IconButton, prefersReducedMotion } from '../../ui/ui';
import { preloadFoods } from '../canvasArt';
import { drawStore as draw, SHELF_RISE, type Flyer } from './drawStore';
import { Launch } from '../Launch';
import { HowSteps, HowToDialog, Keys, StepIcon, type HowStep } from '../HowTo';
import { ALL_STORE_FOODS, basketSummary, COLS, DEPARTMENTS, deptOpen, getGroceryMission, GROCERY_MISSIONS, REGISTERS, ROWS, SLOTS, solid, T, type GroceryMission, type Slot } from './layout';
import { canReach, goTo, registerInReach, slotInReach, slotPoint, startWorld, stepWorld, tileOf, type World } from './world';

const GAME = 'grocery-quest';
const CART_MAX = 12;

export type GqLevel = 'easy' | 'normal' | 'hard';
/** Easy: a guide arrow points to a shelf that helps. Normal: no arrow. Hard: the store closes in 3 minutes and the basket holds 6. */
const LEVEL_INFO: Record<GqLevel, { label: string; about: string; seconds: number | null; cart: number; guide: boolean }> = {
  easy: { label: 'Easy', about: 'An arrow shows a shelf that helps.', seconds: null, cart: CART_MAX, guide: true },
  normal: { label: 'Normal', about: 'Find everything yourself.', seconds: null, cart: CART_MAX, guide: false },
  hard: { label: 'Hard', about: 'Closing in 3 minutes. Small basket.', seconds: 180, cart: 6, guide: false },
};

/** The nearest shelf whose food would help with something still on the list. */
function helpfulSlot(m: GroceryMission, cart: readonly string[], p: { x: number; y: number }, unlocked: readonly string[]): Slot | null {
  const open = (x: string[]) => m.check(x).filter((c) => !c.ok).map((c) => c.text).join('|');
  const now = open([...cart]);
  if (!now) return null;
  let best: Slot | null = null;
  let bestD = Infinity;
  for (const sl of SLOTS) {
    const d = DEPARTMENTS.find((x) => x.id === sl.dept)!;
    if (!deptOpen(d, unlocked) || cart.includes(sl.food) || open([...cart, sl.food]) === now) continue;
    const [x, y] = slotPoint(sl);
    const dist = Math.hypot(x - p.x, y - p.y);
    if (dist < bestD) {
      bestD = dist;
      best = sl;
    }
  }
  return best;
}

/** How to play, shown on the launch screen, in the "?" help and in the pause menu. */
export const GQ_HOW: HowStep[] = [
  { art: <StepIcon id="check" color="#58cc02" />, title: 'Read your list', text: 'Your shopping list is at the top. Each line turns green with a tick when your basket has it.' },
  { art: <Keys rows={[['W'], ['A', 'S', 'D']]} />, title: 'Walk the aisles', text: 'Arrow keys or W A S D, the joystick on a phone, or tap the floor where you want to go.' },
  { art: <StepIcon id="eye" color="#1cb0f6" />, title: 'Grab or look', text: 'Near a shelf, press G or tap Grab to put the food straight in your basket. Tap the food (or press E) to read its label first.' },
  { art: <StepIcon id="next" color="#2f9e5b" />, title: 'Check out', text: 'When every line is green, walk to the green Checkout sign and press E (or tap Check out).' },
];

/* ------------------------------------------------------------------ drawing */

/** The guide: a bobbing arrow above a target (a shelf that helps on Easy, or the checkout when the list is done), with dots leading from the player. */
function drawGuide(ctx: CanvasRenderingContext2D, w: World, [sx, sy]: readonly [number, number], calm: boolean, color = '#1cb0f6') {
  const bob = calm ? 0 : Math.sin(w.time * 4) * 5;
  for (let i = 1; i < 8; i++) {
    const k = i / 8;
    ctx.globalAlpha = 0.35 + k * 0.5;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(w.player.x + (sx - w.player.x) * k, w.player.y - 20 + (sy - 30 - (w.player.y - 20)) * k, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(w.player.x + (sx - w.player.x) * k, w.player.y - 20 + (sy - 30 - (w.player.y - 20)) * k, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy - 30 + bob);
  ctx.lineTo(sx - 18, sy - 56 + bob);
  ctx.lineTo(sx - 7, sy - 56 + bob);
  ctx.lineTo(sx - 7, sy - 74 + bob);
  ctx.lineTo(sx + 7, sy - 74 + bob);
  ctx.lineTo(sx + 7, sy - 56 + bob);
  ctx.lineTo(sx + 18, sy - 56 + bob);
  ctx.closePath();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
}

/** The checkout the player is closest to, as a point on the floor in front of it. */
function nearestRegister(p: { x: number; y: number }): [number, number] {
  let best: [number, number] = [0, 0];
  let d = Infinity;
  for (const [c, r] of REGISTERS) {
    const x = c * T + T / 2;
    const y = r * T + T / 2;
    const dd = Math.hypot(x - p.x, y - p.y);
    if (dd < d) {
      d = dd;
      best = [x, y];
    }
  }
  return best;
}

/* ------------------------------------------------------------------ food card */

const CARD_ROWS: { key: NutrientKey; dv?: number }[] = [
  { key: 'protein', dv: 50 },
  { key: 'fiber', dv: 28 },
  { key: 'totalSugars' },
  { key: 'calcium', dv: 1300 },
  { key: 'sodium', dv: 2300 },
];

export function Inspect({ food, inCart, full, onTake, onClose }: { food: string; inCart: number; full: boolean; onTake: () => void; onClose: () => void }) {
  const f = getFood(food);
  const r = USDA[food]!;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }), [food]);
  return (
    <div className="gq-inspect" role="dialog" aria-label={`${f.name}, up close`} ref={ref}>
      <div className="gq-inspect-art">
        <FoodArt id={food} size={96} />
      </div>
      <div className="gq-inspect-body">
        <h2>{f.name}</h2>
        <p className="gq-groups">
          {f.groups.length ? (
            f.groups.map((g) => (
              <span key={g} className="ticket-chip" style={{ ['--c' as string]: GROUP_INFO[g].color }}>
                {GROUP_INFO[g].one}
              </span>
            ))
          ) : (
            <span className="ticket-chip">{f.kind === 'drink' ? 'A drink' : 'Sometimes food'}</span>
          )}
        </p>
        <table className="gq-facts is-label" aria-label={`Nutrition Facts per serving: ${r.servingLabel}`}>
          <thead>
            <tr>
              <th colSpan={3} className="gq-label-head">
                <b className="gq-label-title">Nutrition Facts</b>
                <span>Serving size: {r.servingLabel}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {CARD_ROWS.map(({ key, dv }) => {
              const v = r.perServing[key];
              const w = NUTRIENT_WORDS[key];
              return (
                <tr key={key}>
                  <th scope="row">{w.name[0]!.toUpperCase() + w.name.slice(1)}</th>
                  <td>{v === null ? 'not listed' : `${Math.round(v * 10) / 10} ${w.unit}`}</td>
                  <td>{dv && v !== null ? `${Math.round((v / dv) * 100)}% DV` : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="gq-source">USDA FoodData Central. % DV uses FDA Daily Values.</p>
        <div className="row">
          <Button tone="coral" icon="plus" onClick={onTake} disabled={full}>
            {full ? 'Basket is full' : inCart ? 'Add another' : 'Put in basket'}
          </Button>
          <Button tone="plain" onClick={onClose}>
            Put back
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ checkout */

function Checkout({ cart, mission, attempt, onBack, onDone }: { cart: string[]; mission: GroceryMission | null; attempt: number; onBack: () => void; onDone: (stars: number) => void }) {
  const [scanned, setScanned] = useState(0);
  const calm = prefersReducedMotion();
  useEffect(() => {
    if (scanned >= cart.length) return;
    const t = window.setTimeout(() => {
      play('scan');
      setScanned((n) => n + 1);
    }, calm ? 120 : 620);
    return () => clearTimeout(t);
  }, [scanned, cart.length, calm]);
  const finished = scanned >= cart.length;
  const checks = mission ? mission.check(cart) : [];
  const ok = !mission || checks.every((c) => c.ok);
  const stars = attempt <= 1 ? 3 : attempt === 2 ? 2 : 1;
  useEffect(() => {
    if (finished && ok) play(mission ? 'complete' : 'cheer');
    if (finished && !ok) play('nudge');
  }, [finished, ok, mission]);
  return (
    <Dialog title="Checkout" onClose={onBack} className="gq-checkout">
      <h2>Checkout</h2>
      <div className="gq-belt" aria-hidden="true">
        {cart.map((f, i) => (
          <span key={i} className={`gq-belt-item ${i < scanned ? 'is-scanned' : ''}`} style={{ ['--i' as string]: i }}>
            <FoodArt id={f} size={44} shadow={false} />
          </span>
        ))}
        <span className="gq-scanner" />
      </div>
      <ol className="gq-receipt" aria-label="Receipt">
        {cart.slice(0, scanned).map((f, i) => (
          <li key={i}>
            <span>{getFood(f).name}</span>
            <span>{USDA[f]!.servingLabel}</span>
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">
        {finished ? '' : `Scanned ${scanned} of ${cart.length}`}
      </p>
      {finished && (
        <div className="gq-result" role="status">
          {mission ? (
            <>
              <h3>{ok ? `${mission.title}: done!` : 'Almost there!'}</h3>
              <ul className="gq-checks">
                {checks.map((c) => (
                  <li key={c.text} className={c.ok ? 'is-ok' : ''}>
                    <Icon id={c.ok ? 'check' : 'plus'} size={18} /> {c.text}
                  </li>
                ))}
              </ul>
              {ok && (
                <p className="stars" aria-label={`${stars} of 3 stars`}>
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= stars ? 'is-on' : ''}>
                      <Icon id="star" size={38} />
                    </span>
                  ))}
                </p>
              )}
            </>
          ) : (
            <>
              <h3>Thanks for shopping!</h3>
              <p>{basketSummary(cart).join(' · ')}</p>
            </>
          )}
          {ok && <Burst show />}
          <div className="row center">
            {ok ? (
              <Button big tone="coral" iconAfter="next" onClick={() => onDone(stars)}>
                {mission ? 'Finish' : 'Leave the store'}
              </Button>
            ) : (
              <Button big tone="coral" onClick={onBack}>
                Keep shopping
              </Button>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}

/* ------------------------------------------------------------------ a trip to the store */

function Joystick({ onMove }: { onMove: (dx: number, dy: number) => void }) {
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const base = useRef<HTMLDivElement>(null);
  const update = (e: ReactPointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    const max = r.width / 2 - 14;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    setKnob([dx, dy]);
    onMove(dx / max, dy / max);
  };
  const end = () => {
    setKnob([0, 0]);
    onMove(0, 0);
  };
  return (
    <div
      className="gq-stick"
      ref={base}
      aria-hidden="true"
      onPointerDown={(e) => {
        base.current?.setPointerCapture?.(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => e.buttons && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
    </div>
  );
}

function Trip({ mission, level = 'easy', onExit }: { mission: GroceryMission | null; level?: GqLevel; onExit: () => void }) {
  const info = LEVEL_INFO[level];
  const progress = useProgress();
  const unlocked = progress.unlockedGames;
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const world = useRef<World>(startWorld((Date.now() & 0xffff) + 1));
  const keys = useRef({ x: 0, y: 0, l: false, r: false, u: false, d: false });
  const stick = useRef<[number, number]>([0, 0]);
  const flyers = useRef<Flyer[]>([]);
  const pending = useRef<'inspect' | 'checkout' | null>(null);
  /** The exact food a tap walked to (opened on arrival), and the food whose card is open. */
  const pendingSlot = useRef<Slot | null>(null);
  const inspectSlot = useRef<Slot | null>(null);
  const view = useRef({ scale: 1, cssW: 600, cssH: 420 });
  const [cart, setCart] = useState<string[]>([]);
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const [reach, setReach] = useState<Slot | null>(null);
  const reachRef = useRef<Slot | null>(null);
  const [atRegister, setAtRegister] = useState(false);
  const [inspect, setInspect] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(true);
  const [howTo, setHowTo] = useState(false);
  const [say, setSay] = useState('');
  const [found, setFound] = useState<string | null>(null);
  const [clock, setClock] = useState(info.seconds);
  const guide = useRef<readonly [number, number] | null>(null);
  const guideColor = useRef('#1cb0f6');
  const calm = prefersReducedMotion();
  const busy = paused || help || howTo || !!inspect || checkout;
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => preloadFoods(ALL_STORE_FOODS), []);

  /** Counts a food as discovered the first time it is looked at or grabbed. */
  const discover = (food: string) => {
    if (store.markSeen(GAME, `seen-${food}`)) {
      const seen = Object.keys(store.get().games[GAME]?.levels ?? {}).filter((k) => k.startsWith('seen-')).length;
      setFound(`New food discovered! ${getFood(food).name} · ${seen} of ${ALL_STORE_FOODS.length}`);
      play('sticker');
    }
  };
  /** Grab: the food in reach goes straight into the basket, no card in between. */
  const grab = (slot: Slot | null = reachRef.current) => {
    const d = slot && DEPARTMENTS.find((x) => x.id === slot.dept)!;
    if (!slot || !d) return;
    if (!deptOpen(d, unlocked)) {
      setSay(`${d.name} ${d.needsText.toLowerCase()}.`);
      play('nudge');
      return;
    }
    if (cartRef.current.length >= info.cart) {
      setSay('Your basket is full. Tap the basket to put something back.');
      play('nudge');
      return;
    }
    discover(slot.food);
    take(slot.food, slot);
  };
  const interact = (slot: Slot | null = reachRef.current) => {
    const s = slot;
    const d = s && DEPARTMENTS.find((x) => x.id === s.dept)!;
    if (s && d && deptOpen(d, unlocked)) {
      play('pop');
      inspectSlot.current = s;
      setInspect(s.food);
      discover(s.food);
      return;
    }
    if (s && d) {
      setSay(`${d.name} ${d.needsText.toLowerCase()}.`);
      play('nudge');
      return;
    }
    if (registerInReach(world.current.player)) startCheckout();
  };
  const startCheckout = () => {
    if (!cartRef.current.length) {
      setSay('Your basket is empty. Pick some foods first!');
      play('nudge');
      return;
    }
    setAttempt((a) => a + 1);
    setCheckout(true);
  };

  // Keyboard.
  useEffect(() => {
    const on = (down: boolean) => (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const m = keys.current;
      if (k === 'arrowleft' || k === 'a') m.l = down;
      else if (k === 'arrowright' || k === 'd') m.r = down;
      else if (k === 'arrowup' || k === 'w') m.u = down;
      else if (k === 'arrowdown' || k === 's') m.d = down;
      else if (down && !busyRef.current && (k === 'e' || k === 'enter' || k === ' ')) interact();
      else if (down && !busyRef.current && k === 'g') grab();
      else if (down && k === 'escape' && !inspect && !checkout) setPaused((p) => !p);
      else if (down && (k === '?' || k === 'h') && !inspect && !checkout) setHowTo((v) => !v);
      else return;
      if (!(e.target instanceof HTMLButtonElement) || k.startsWith('arrow')) e.preventDefault();
    };
    const d = on(true);
    const u = on(false);
    window.addEventListener('keydown', d);
    window.addEventListener('keyup', u);
    return () => {
      window.removeEventListener('keydown', d);
      window.removeEventListener('keyup', u);
    };
  });

  // Canvas size.
  useEffect(() => {
    const fit = () => {
      const c = canvas.current;
      const box = wrap.current;
      if (!c || !box) return;
      const cssW = box.clientWidth;
      const cssH = Math.max(280, window.innerHeight - box.getBoundingClientRect().top - 6);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.style.width = `${cssW}px`;
      c.style.height = `${cssH}px`;
      c.width = Math.round(cssW * dpr);
      c.height = Math.round(cssH * dpr);
      view.current = { cssW, cssH, scale: Math.max(0.62, Math.min(1.5, cssH / (T * 8.5), cssW / (T * 7))) };
      const ctx = c.getContext?.('2d');
      if (ctx) draw(ctx, world.current, view.current, unlocked, reachRef.current, cartRef.current.length, flyers.current, calm);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sizing reads refs
  }, []);

  // The loop keeps drawing even when paused, so the store never looks frozen mid-step; it just doesn't move.
  useEffect(() => {
    const ctx = canvas.current?.getContext?.('2d') ?? null;
    let raf = 0;
    let last = performance.now();
    const onHide = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', onHide);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!busyRef.current) {
        const k = keys.current;
        const dx = (k.r ? 1 : 0) - (k.l ? 1 : 0) + stick.current[0];
        const dy = (k.d ? 1 : 0) - (k.u ? 1 : 0) + stick.current[1];
        const before = world.current.path.length;
        world.current = stepWorld(world.current, { dx, dy }, dt);
        const p = world.current.player;
        const r = slotInReach(p);
        if (r?.c !== reachRef.current?.c || r?.r !== reachRef.current?.r || r?.side !== reachRef.current?.side) {
          reachRef.current = r;
          setReach(r);
        }
        setAtRegister(registerInReach(p));
        // The guide: to the checkout once the list is done (every level), otherwise on Easy to a shelf that helps.
        const listDone = !!mission && mission.check(cartRef.current).every((c) => c.ok);
        const helpful = !listDone && info.guide && mission ? helpfulSlot(mission, cartRef.current, p, unlocked) : null;
        guide.current = listDone ? (registerInReach(p) ? null : nearestRegister(p)) : helpful ? slotPoint(helpful) : null;
        guideColor.current = listDone ? '#2f9e5b' : '#1cb0f6';
        // Arrived after a tap on a shelf or the register: do what was tapped.
        if (before && !world.current.path.length && pending.current) {
          const what = pending.current;
          pending.current = null;
          if (what === 'inspect') {
            const ps = pendingSlot.current;
            if (ps && canReach(p, ps)) interact(ps);
            else if (r) interact();
          }
          if (what === 'checkout' && registerInReach(p)) startCheckout();
        }
      }
      flyers.current = flyers.current.map((f) => ({ ...f, t: f.t + dt })).filter((f) => f.t < 0.45);
      if (ctx) {
        draw(ctx, world.current, view.current, unlocked, reachRef.current, cartRef.current.length, flyers.current, calm);
        if (guide.current) drawGuide(ctx, world.current, guide.current, calm, guideColor.current);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the loop reads refs
  }, [unlocked, calm]);

  useEffect(() => {
    if (info.seconds === null || busy) return;
    const t = window.setInterval(() => setClock((c) => (c === null ? c : Math.max(0, c - 1))), 1000);
    return () => clearInterval(t);
  }, [busy, info.seconds]);
  useEffect(() => {
    if (clock === 0 && !checkout) {
      setSay('The store is closing! Let’s check out with what you have.');
      if (cartRef.current.length) {
        setAttempt((a) => a + 1);
        setCheckout(true);
      } else onExit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the clock reaches zero
  }, [clock]);
  useEffect(() => {
    if (!found) return;
    const t = window.setTimeout(() => setFound(null), 2600);
    return () => clearTimeout(t);
  }, [found]);

  // Tap to walk: on the floor, to a shelf (then inspect), or to the register (then check out).
  const tap = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (busy) return;
    const c = canvas.current!;
    const rect = c.getBoundingClientRect();
    const v = view.current;
    const p = world.current.player;
    const viewW = v.cssW / v.scale;
    const viewH = v.cssH / v.scale;
    const camX = Math.max(0, Math.min(COLS * T - viewW, p.x - viewW / 2));
    const camY = Math.max(-SHELF_RISE, Math.min(ROWS * T - viewH, p.y - viewH / 2));
    const x = camX + (e.clientX - rect.left) / v.scale;
    const y = camY + (e.clientY - rect.top) / v.scale;
    let [tc, tr] = tileOf(x, y);
    // Shelves stand up from the floor, so their tops are drawn over the tile above: a tap there means the shelf.
    if (!SLOTS.some((s) => s.c === tc && s.r === tr) && SLOTS.some((s) => s.c === tc && s.r === tr + 1) && y > (tr + 1) * T - SHELF_RISE - 6) tr += 1;
    const target = SLOTS.find((s) => s.c === tc && s.r === tr && (x - tc * T > T / 2 ? 1 : 0) === s.side);
    // A food within reach opens right away; anything further, you walk there first and then it opens.
    if (target && canReach(world.current.player, target)) {
      interact(target);
      return;
    }
    world.current = goTo(world.current, target ? slotPoint(target)[0] : x, target ? (tr + 1) * T + T / 2 : y);
    if (target && solid(tc, tr + 1)) world.current = goTo(world.current, slotPoint(target)[0], (tr - 1) * T + T / 2);
    const nearRegister = REGISTERS.some(([c, r]) => Math.hypot(c * T + T / 2 - x, r * T + T / 2 - y) < T * 1.3);
    pending.current = target ? 'inspect' : nearRegister ? 'checkout' : null;
    pendingSlot.current = target ?? null;
    play('tap');
  };

  const take = (food: string, from: Slot | null = inspectSlot.current ?? reachRef.current) => {
    if (cartRef.current.length >= info.cart) return;
    play('pop');
    setCart((c) => [...c, food]);
    const s = from;
    if (s) {
      const [x, y] = slotPoint(s);
      flyers.current.push({ food, x, y, t: 0 });
    }
    setSay(`${getFood(food).name} is in your basket.`);
    setInspect(null);
  };
  const remove = (i: number) => {
    play('flip');
    setCart((c) => c.filter((_, k) => k !== i));
  };
  const finish = (stars: number) => {
    if (mission) store.finishLevel(GAME, mission.id, stars);
    onExit();
  };
  const checks = mission?.check(cart) ?? [];
  const listDone = !!mission && checks.every((c) => c.ok);
  const reachDept = reach ? DEPARTMENTS.find((d) => d.id === reach.dept)! : null;
  /** What to do next, in one line, always on screen while walking. */
  const coach: { icon: string; text: string; tone: string } = atRegister
    ? cart.length
      ? { icon: 'check', text: 'You’re at the checkout. Press E or tap Check out to pay.', tone: 'is-go' }
      : { icon: 'info', text: 'Your basket is empty. Find some foods first!', tone: '' }
    : reach && reachDept
      ? deptOpen(reachDept, unlocked)
        ? { icon: 'plus', text: `Grab the ${getFood(reach.food).name.toLowerCase()} (G), or tap it to read its label.`, tone: 'is-look' }
        : { icon: 'lock', text: `${reachDept.name} ${reachDept.needsText.toLowerCase()}.`, tone: '' }
      : listDone
        ? { icon: 'check', text: 'Your list is done! Follow the green arrow to the Checkout.', tone: 'is-go' }
        : !mission
          ? { icon: 'next', text: 'Walk up to any shelf to look at a food and read its label.', tone: '' }
          : info.guide
            ? { icon: 'next', text: 'Follow the blue arrow to a shelf with something on your list.', tone: '' }
            : { icon: 'next', text: 'Find the foods on your list: walk up to a shelf to look.', tone: '' };

  return (
    <div className="gq">
      <header className="gq-top">
        <IconButton icon="back" label="Leave the store" onClick={onExit} />
        <div className="gq-title">
          <b>{mission ? mission.title : 'Just exploring'}</b>
          {mission && (
            <ul className="gq-list" aria-label="Shopping list">
              <li className="gq-list-label" aria-hidden="true">
                List
              </li>
              {checks.map((c) => (
                <li key={c.text} className={c.ok ? 'is-ok' : ''}>
                  <span className="gq-tick" aria-hidden="true">
                    {c.ok && <Icon id="check" size={13} />}
                  </span>
                  {c.text}
                  <span className="sr-only">{c.ok ? ', done' : ', still needed'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="button" className="gq-cart-btn" onClick={() => setShowCart(true)} aria-label={`Basket: ${cart.length} ${cart.length === 1 ? 'food' : 'foods'}`}>
          <Picture3 count={cart.length} />
        </button>
        {clock !== null && <span className={`gq-clock ${clock < 30 ? 'is-low' : ''}`} aria-label={`${clock} seconds until closing`}>{Math.floor(clock / 60)}:{String(clock % 60).padStart(2, '0')}</span>}
        <IconButton icon="question" label="How to play" className="help-btn" onClick={() => setHowTo(true)} />
        <IconButton icon="pause" label="Pause" onClick={() => setPaused(true)} />
      </header>
      {found && (
        <p className="gq-found" role="status">
          <Icon id="star" size={18} /> {found}
        </p>
      )}
      <div className="gq-stage" ref={wrap}>
        {!busy && (
          <p className={`gq-coach ${coach.tone}`} aria-hidden="true">
            <Icon id={coach.icon} size={20} />
            <span>{coach.text}</span>
          </p>
        )}
        <canvas ref={canvas} className="gq-canvas" role="img" aria-label="The grocery store. Walk with the arrow keys or W A S D, or tap where to go. Press G to grab a food in reach, or E to look at it or to check out." onPointerDown={tap} />
        {reach && !busy && deptOpen(DEPARTMENTS.find((d) => d.id === reach.dept)!, unlocked) ? (
          <div className="gq-acts">
            <button type="button" className="gq-act is-grab" onClick={() => grab()} disabled={cart.length >= info.cart}>
              <Icon id="plus" size={22} /> {cart.length >= info.cart ? 'Basket full' : `Grab ${getFood(reach.food).name}`}
              <kbd>G</kbd>
            </button>
            <button type="button" className="gq-act is-look" onClick={() => interact()}>
              <Icon id="eye" size={20} /> Look
              <kbd>E</kbd>
            </button>
          </div>
        ) : (
          (reach || atRegister) &&
          !busy && (
            <button type="button" className="gq-act" onClick={() => interact()}>
              {reach ? 'Not open yet' : `Check out (${cart.length})`}
              <kbd>E</kbd>
            </button>
          )
        )}
        <Joystick onMove={(dx, dy) => (stick.current = [dx, dy])} />
      </div>
      <p className="sr-only" aria-live="polite">
        {say} {reach ? `In reach: ${getFood(reach.food).name}.` : atRegister ? 'You are at the checkout.' : ''}
      </p>

      {inspect && <Inspect food={inspect} inCart={cart.filter((f) => f === inspect).length} full={cart.length >= info.cart} onTake={() => take(inspect)} onClose={() => setInspect(null)} />}

      {showCart && (
        <Dialog title="Basket" onClose={() => setShowCart(false)} className="gq-basket">
          <h2>Your basket</h2>
          {cart.length ? (
            <ul className="gq-basket-list">
              {cart.map((f, i) => (
                <li key={i}>
                  <FoodArt id={f} size={40} shadow={false} /> <span>{getFood(f).name}</span>
                  <button type="button" className="plate-clear" aria-label={`Put back ${getFood(f).name}`} onClick={() => remove(i)}>
                    <Icon id="trash" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing yet. Walk up to a shelf and look at a food.</p>
          )}
          <p className="cafe-small">Up to {info.cart} foods. When you’re ready, walk to the checkout.</p>
          <Button big tone="coral" onClick={() => setShowCart(false)}>
            Keep shopping
          </Button>
        </Dialog>
      )}

      {(help || paused) && !checkout && (
        <Dialog title={help ? 'How to shop' : 'Paused'} onClose={() => (setHelp(false), setPaused(false))} className="gq-help">
          {help ? (
            <>
              <h2>{mission ? mission.title : 'Explore the store'}</h2>
              {mission?.who && mission.ask && (
                <figure className="claim">
                  <Buddy who={mission.who} mood="happy" size={84} />
                  <blockquote>{mission.ask}</blockquote>
                </figure>
              )}
              {mission && (
                <>
                  <p className="howto-section">Your shopping list</p>
                  <ul className="gq-checks is-big">
                    {mission.list.map((l) => (
                      <li key={l}>
                        <span className="gq-tick" aria-hidden="true" /> {l}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="howto-section">How to shop</p>
              <HowSteps steps={GQ_HOW} compact />
              {info.guide && mission && <p className="gq-tipline">Easy mode: a blue arrow shows you a shelf with something you need.</p>}
            </>
          ) : (
            <>
              <h2>Paused</h2>
              <p className="howto-section">How to shop</p>
              <HowSteps steps={GQ_HOW} compact />
            </>
          )}
          <Button big tone="coral" onClick={() => (setHelp(false), setPaused(false))}>
            {help ? 'Start shopping' : 'Keep shopping'}
          </Button>
          {paused && !help && (
            <Button tone="plain" onClick={onExit}>
              Leave the store
            </Button>
          )}
        </Dialog>
      )}

      {howTo && (
        <HowToDialog title="Grocery Quest" steps={GQ_HOW} onClose={() => setHowTo(false)} button="Keep shopping">
          {mission && (
            <>
              <p className="howto-section">Your list right now</p>
              <ul className="gq-checks is-big">
                {checks.map((c) => (
                  <li key={c.text} className={c.ok ? 'is-ok' : ''}>
                    <span className="gq-tick" aria-hidden="true">
                      {c.ok && <Icon id="check" size={14} />}
                    </span>
                    {c.text}
                  </li>
                ))}
              </ul>
            </>
          )}
        </HowToDialog>
      )}

      {checkout && <Checkout cart={cart} mission={mission} attempt={attempt} onBack={() => setCheckout(false)} onDone={finish} />}
    </div>
  );
}

function Picture3({ count }: { count: number }) {
  return (
    <span className="gq-cart-icon">
      <svg viewBox="0 0 40 32" width={34} height={28} aria-hidden="true">
        <path d="M4 8h32l-4 18H8Z" fill="#FF8066" />
        <path d="M12 8a8 6 0 0 1 16 0" stroke="#D9563F" strokeWidth={3} fill="none" />
      </svg>
      <b>{count}</b>
    </span>
  );
}

/* ------------------------------------------------------------------ missions */

function StoreFront() {
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div className="gq-map">
      <header className="cafe-top">
        <IconButton icon="back" label="Back to Grocery Quest" href={href.play(GAME)} />
        <h1 tabIndex={-1} ref={head}>
          All shopping lists
        </h1>
        <span />
      </header>
      <div className="cafe-map-hero">
        <Buddy who="sunny" mood="cheer" pose="wave" size={104} />
        <div>
          <h2>Welcome to the market!</h2>
          <p>Walk the aisles, look at real food labels, fill your basket and check out.</p>
        </div>
      </div>
      <button type="button" className="free-play" onClick={() => go(href.play(GAME, 'explore'))}>
        <Picture3 count={0} />
        <span>
          <b>Just explore</b>
          <span>No list. Look at anything you like.</span>
        </span>
        <Icon id="next" size={22} />
      </button>
      <ol className="missions">
        {GROCERY_MISSIONS.map((m) => {
          const open = (m.needs === null || progress.unlockedGames.includes(m.needs)) && m.depts.every((d) => deptOpen(DEPARTMENTS.find((x) => x.id === d)!, progress.unlockedGames));
          const stars = levels[m.id] ?? 0;
          return (
            <li key={m.id}>
              <button type="button" className={`mission ${open ? '' : 'is-locked'}`} style={{ ['--m' as string]: '#48C78E' }} disabled={!open} onClick={() => go(href.play(GAME, `${m.id}~${sessionLevel}`))} aria-label={`${m.title}. ${m.list.join('. ')}. ${open ? (stars ? `${stars} stars` : 'Ready') : m.needs === 'grocery:unit5' ? 'Opens after Unit 5' : 'Opens after Unit 6'}`}>
                <b>{m.title}</b>
                <span className="mission-goal">{open ? m.list.join(' · ') : m.needs === 'grocery:unit5' ? 'Opens after Unit 5: Food Explorers.' : 'Opens after Unit 6: Meal Makers.'}</span>
                <span className="day-stars" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= stars ? 'is-on' : ''}>
                      <Icon id="star" size={16} />
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="gq-depts" aria-label="Departments">
        {DEPARTMENTS.map((d) => (
          <li key={d.id} className={deptOpen(d, progress.unlockedGames) ? '' : 'is-locked'} style={{ ['--c' as string]: d.color }}>
            {deptOpen(d, progress.unlockedGames) ? <FoodArt id={d.foods[0]!} size={28} shadow={false} /> : <Icon id="lock" size={18} />} {d.name}
            {!deptOpen(d, progress.unlockedGames) && <small> · {d.needsText}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GroceryArt() {
  return (
    <div className="ga">
      <span className="ga-shelf">
        {['apple', 'carrot', 'milk', 'bread', 'watermelon', 'broccoli'].map((f) => (
          <span key={f} className="ga-food">
            <FoodArt id={f} size={46} shadow={false} />
          </span>
        ))}
      </span>
      <span className="ga-shopper">
        <Buddy who="sunny" mood="happy" size={88} />
      </span>
    </div>
  );
}

let sessionLevel: GqLevel = 'easy';

function GroceryLaunch() {
  const progress = useProgress();
  const [lvl, setLvl] = useState<GqLevel>(sessionLevel);
  const levels = progress.games[GAME]?.levels ?? {};
  const open = GROCERY_MISSIONS.filter((m) => (m.needs === null || progress.unlockedGames.includes(m.needs)) && m.depts.every((d) => deptOpen(DEPARTMENTS.find((x) => x.id === d)!, progress.unlockedGames)));
  const next = open.find((m) => m.who && !levels[m.id]) ?? open.find((m) => !levels[m.id]) ?? open[0]!;
  const seen = Object.keys(levels).filter((k) => k.startsWith('seen-')).length;
  return (
    <Launch
      title="Grocery Quest"
      goal={next.ask ?? `Fill your basket: ${next.list.join(', ')}.`}
      art={<GroceryArt />}
      theme={{ bg: '#dff5e8', ink: '#123d2a', accent: '#2f9e5b', edge: '#1f7a43' }}
      how={GQ_HOW}
      difficulties={(['easy', 'normal', 'hard'] as GqLevel[]).map((id) => ({ id, label: LEVEL_INFO[id].label, about: LEVEL_INFO[id].about }))}
      value={lvl}
      onChange={(v) => {
        sessionLevel = v;
        setLvl(v);
      }}
      onPlay={() => go(href.play(GAME, `${next.id}~${lvl}`))}
      extras={
        <>
          <a className="launch-link" href={href.play(GAME, 'lists')}>
            <Icon id="star" size={18} /> All shopping lists
          </a>
          <a className="launch-link" href={href.play(GAME, 'explore')}>
            <Icon id="eye" size={18} /> Just explore
          </a>
          <span className="launch-link">Foods discovered: {seen} of {ALL_STORE_FOODS.length}</span>
        </>
      }
    />
  );
}

/** Routes: `/grocery-quest` launch; `/lists` all lists; `/explore`; `/gq-picnic~hard` a request. */
export function Grocery({ mission }: { mission: string | null }) {
  const [id, lv, again] = (mission ?? '').split('~');
  const progress = useProgress();
  const level: GqLevel = lv === 'normal' || lv === 'hard' ? lv : 'easy';
  if (id === 'lists') return <StoreFront />;
  if (id === 'explore') return <Trip key={`explore-${again ?? ''}`} mission={null} level={level} onExit={() => go(href.play(GAME))} />;
  const m = getGroceryMission(id);
  const open = m && (m.needs === null || progress.unlockedGames.includes(m.needs)) && m.depts.every((d) => deptOpen(DEPARTMENTS.find((x) => x.id === d)!, progress.unlockedGames));
  if (!m || !open) return <GroceryLaunch />;
  return <Trip key={`${m.id}-${level}-${again ?? ''}`} mission={m} level={level} onExit={() => go(href.play(GAME))} />;
}
