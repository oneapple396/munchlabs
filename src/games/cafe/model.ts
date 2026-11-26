import type { BuddyId } from '../../art/Buddy';
import { getFood, GROUP_INFO, groupsCovered, listWords } from '../../foods/foods';
import { amount, HELPERS, helps, LOTS_OF_CARBS } from '../../foods/helpers';
import { AVOIDS, CHOPPABLE, COOKABLE, FLIPPABLE, MUST_COOK, POTTABLE, RECIPES, REQUESTS, type Level, type OrderSpec, type Prep } from './menu';

/**
 * Restaurant Rush rules, with no drawing code. Every change goes through `cafeReducer`, so the whole game
 * can be played in tests. Time is passed in by `tick`, never read from a clock.
 */
export const CHOPS = 3;
export const STIRS = 4;
export const COOK_SECONDS = 4;
export const PLATES = 3;
export const PLATE_MAX = 4;
export const ARRIVE_GAP = { relaxed: 2.5, normal: 2, rush: 1.2, free: 3 } as const;
/** How long a guest waits, by mode. */
export const patienceOf = (s: { mode: Mode; level: Level }) => (s.mode === 'normal' ? s.level.patience * 1.6 : s.mode === 'rush' ? s.level.patience * 0.85 : Infinity);
const seatsFor = (level: Level, mode: Mode) => (mode === 'rush' ? 3 : mode === 'relaxed' ? Math.min(2, level.seats) : level.seats);

/**
 * `relaxed` (Easy): no timers. `normal`: guests wait a long time and a third seat opens on later days.
 * `rush` (Hard): shorter patience, every seat in use, guests arrive faster. `free`: endless and relaxed.
 */
export type Mode = 'relaxed' | 'normal' | 'rush' | 'free';
export interface Item {
  id: number;
  food: string;
  prep: Prep;
  /** Flipped at the right moment in the pan. */
  perfect?: boolean;
}
export interface Guest extends OrderSpec {
  key: number;
  waited: number;
  /** Last thing the guest said about a plate. */
  note: string | null;
}
export type Place = 'board' | 'pan' | 'pot' | { plate: number };

export interface CafeState {
  level: Level;
  mode: Mode;
  time: number;
  seats: (Guest | null)[];
  queue: OrderSpec[];
  nextArrival: number;
  board: Item | null;
  chops: number;
  pan: Item | null;
  cookedFor: number;
  flipped: boolean;
  pot: Item | null;
  stirs: number;
  plates: Item[][];
  served: number;
  smiles: number;
  left: number;
  nextId: number;
  /** The last thing that happened, for sounds, animation and announcements. */
  event: { type: 'served' | 'not-yet' | 'left' | 'arrive' | 'chop' | 'chopped' | 'cooked' | 'placed' | 'blocked' | 'flip' | 'stir' | 'none'; seat?: number; text: string; n: number };
  /** Perfect flips so far, for the end of the day. */
  perfects: number;
}

export function startCafe(level: Level, mode: Mode): CafeState {
  const s: CafeState = {
    level,
    mode,
    time: 0,
    seats: Array.from({ length: seatsFor(level, mode) }, () => null),
    queue: [...level.orders],
    nextArrival: 0.6,
    board: null,
    chops: 0,
    pan: null,
    cookedFor: 0,
    flipped: false,
    pot: null,
    stirs: 0,
    perfects: 0,
    plates: Array.from({ length: PLATES }, () => []),
    served: 0,
    smiles: 0,
    left: 0,
    nextId: 1,
    event: { type: 'none', text: '', n: 0 },
  };
  return s;
}

export const isFinished = (s: CafeState) => s.mode !== 'free' && s.queue.length === 0 && s.seats.every((x) => x === null);
export const totalGuests = (s: CafeState) => s.level.orders.length;

/** 1 to 3 stars. Relaxed: finishing is the win. Rush: how many guests got their food in time. */
export function starsFor(s: CafeState): number {
  if (s.mode === 'relaxed' || s.mode === 'normal' || s.mode === 'free') return s.left ? 2 : 3;
  const total = totalGuests(s);
  const share = s.served / total;
  return share >= 0.95 ? 3 : share >= 0.7 ? 2 : 1;
}

/** What a guest wants, in words. */
export function orderText(o: OrderSpec): string {
  const main = o.recipe ? `${RECIPES[o.recipe]!.name}, please!` : REQUESTS[o.request!]!.ask;
  return o.avoid ? `${main} ${AVOIDS[o.avoid]!.reason}` : main;
}

const name = (f: string) => getFood(f).name.toLowerCase();
const prepWord = (p: Prep | undefined, f: string) => (p === 'chopped' ? `chopped ${name(f)}` : p === 'cooked' ? `cooked ${name(f)}` : name(f));

/** Checks a plate against an order. Returns null if the guest is happy, or a kind sentence saying what to change. */
export function judge(o: OrderSpec, plate: readonly Item[]): string | null {
  if (!plate.length) return 'That plate is empty!';
  for (const it of plate) if (MUST_COOK[it.food] && it.prep !== 'cooked') return MUST_COOK[it.food]!;
  if (o.avoid) {
    const avoid = AVOIDS[o.avoid]!;
    if (plate.some((it) => it.food === avoid.food)) return `${avoid.reason} Could you make it without ${name(avoid.food)}?`;
  }
  if (o.recipe) {
    const r = RECIPES[o.recipe]!;
    const missing = r.needs.filter((n) => !plate.some((it) => it.food === n.food && (n.prep === undefined || it.prep === n.prep)));
    if (!missing.length) return null;
    const unprepped = missing.find((n) => plate.some((it) => it.food === n.food));
    if (unprepped) return `Almost! I need the ${name(unprepped.food)} ${unprepped.prep === 'chopped' ? 'chopped' : 'cooked'}.`;
    return `Almost! My ${r.name.toLowerCase()} needs ${listWords(missing.map((n) => prepWord(n.prep, n.food)))}.`;
  }
  const req = REQUESTS[o.request!]!;
  const foods = plate.map((it) => it.food);
  const covered = groupsCovered(foods);
  if (req.groups) {
    const missing = req.groups.filter((gr) => !covered.includes(gr));
    if (missing.length) return `Yummy, but I asked for ${listWords(missing.map((gr) => GROUP_INFO[gr].one))} too!`;
  }
  if (req.minGroups && covered.length < req.minGroups) return `That has ${covered.length} ${covered.length === 1 ? 'group' : 'groups'}. Could you add another group?`;
  if (req.jobs) {
    for (const job of req.jobs)
      if (!foods.some((f) => helps(f, job))) {
        const h = HELPERS.find((x) => x.id === job)!;
        return `Thanks! I was hoping for a food that helps with ${h.name.toLowerCase()}. ${job === 'grow' ? 'Eggs, beans, tofu or yogurt?' : job === 'bone' ? 'Milk, yogurt or cheese?' : job === 'tummy' ? 'Beans, lentils or an apple?' : ''}`.trim();
      }
  }
  if (req.carbs && !foods.some((f) => amount(f, 'carbs') >= LOTS_OF_CARBS)) return 'I need lots of carbs for energy. Rice or a banana?';
  return null;
}

export type CafeAction =
  | { type: 'tick'; dt: number }
  | { type: 'add'; food: string; to: Place }
  | { type: 'move'; from: 'board' | 'pan' | 'pot'; to: { plate: number } | 'trash' }
  | { type: 'chop' }
  | { type: 'flip' }
  | { type: 'stir' }
  | { type: 'serve'; plate: number; seat: number }
  | { type: 'clear-plate'; plate: number };

const ev = (s: CafeState, type: CafeState['event']['type'], text: string, seat?: number): CafeState['event'] => ({ type, text, seat, n: s.event.n + 1 });

function putOnPlate(s: CafeState, item: Item, plate: number): CafeState | string {
  const p = s.plates[plate];
  if (!p) return 'There is no plate there.';
  if (p.length >= PLATE_MAX) return 'That plate is full. Serve it, or empty it.';
  return { ...s, plates: s.plates.map((x, i) => (i === plate ? [...x, item] : x)) };
}

export function cafeReducer(s: CafeState, a: CafeAction): CafeState {
  switch (a.type) {
    case 'tick': {
      if (isFinished(s)) return s;
      const time = s.time + a.dt;
      let next: CafeState = { ...s, time };
      if (s.pan && s.pan.prep !== 'cooked') {
        const cookedFor = s.cookedFor + a.dt;
        next = cookedFor >= COOK_SECONDS ? { ...next, cookedFor, perfects: s.perfects + (s.flipped ? 1 : 0), pan: { ...s.pan, prep: 'cooked', perfect: s.flipped }, event: ev(s, 'cooked', s.flipped ? `Perfect ${name(s.pan.food)}!` : `${getFood(s.pan.food).name} is cooked!`) } : { ...next, cookedFor };
      }
      let seats = s.seats.map((g) => (g ? { ...g, waited: g.waited + a.dt } : g));
      let left = s.left;
      if (s.mode === 'rush' || s.mode === 'normal') {
        seats = seats.map((g, i) => {
          if (g && g.waited >= patienceOf(s)) {
            left++;
            next = { ...next, event: ev(next, 'left', `${guestName(g.guest)} had to go. More guests are coming!`, i) };
            return null;
          }
          return g;
        });
      }
      let { queue, nextArrival, nextId } = next;
      // Free play: deal the orders again in a new order, forever. The shuffle is seeded by how many were served, so tests can replay it.
      if (s.mode === 'free' && !queue.length) queue = reshuffle(s.level.orders, nextId);
      const free = seats.findIndex((g) => g === null);
      if (free >= 0 && queue.length && time >= nextArrival) {
        const [spec, ...rest] = queue;
        seats = seats.map((g, i) => (i === free ? { ...spec!, key: nextId, waited: 0, note: null } : g));
        queue = rest;
        nextId++;
        nextArrival = time + ARRIVE_GAP[s.mode];
        next = { ...next, event: ev(next, 'arrive', orderText(spec!), free) };
      }
      return { ...next, seats, left, queue, nextArrival, nextId };
    }
    case 'add': {
      const item: Item = { id: s.nextId, food: a.food, prep: 'raw' };
      const base = { ...s, nextId: s.nextId + 1 };
      if (a.to === 'board') {
        if (!s.level.board) return s;
        if (!CHOPPABLE.includes(a.food)) return { ...s, event: ev(s, 'blocked', `${getFood(a.food).name} doesn’t need chopping.`) };
        if (s.board) return { ...s, event: ev(s, 'blocked', 'The board is busy. Move that food to a plate first.') };
        return { ...base, board: item, chops: 0, event: ev(s, 'placed', `${getFood(a.food).name} is on the board. Tap Chop!`) };
      }
      if (a.to === 'pan') {
        if (!s.level.pan) return s;
        if (POTTABLE.includes(a.food) && s.level.pot) return { ...s, event: ev(s, 'blocked', `${getFood(a.food).name} goes in the pot.`) };
        if (!COOKABLE.includes(a.food)) return { ...s, event: ev(s, 'blocked', `${getFood(a.food).name} doesn’t go in the pan.`) };
        if (s.pan) return { ...s, event: ev(s, 'blocked', 'The pan is busy. Plate that food first.') };
        return { ...base, pan: item, cookedFor: 0, flipped: false, event: ev(s, 'placed', FLIPPABLE.includes(a.food) ? `${getFood(a.food).name} is cooking. Flip it halfway!` : `${getFood(a.food).name} is cooking...`) };
      }
      if (a.to === 'pot') {
        if (!s.level.pot) return s;
        if (!POTTABLE.includes(a.food)) return { ...s, event: ev(s, 'blocked', `${getFood(a.food).name} doesn’t go in the pot.`) };
        if (s.pot) return { ...s, event: ev(s, 'blocked', 'The pot is busy. Plate that food first.') };
        return { ...base, pot: item, stirs: 0, event: ev(s, 'placed', `${getFood(a.food).name} is in the pot. Stir it!`) };
      }
      const placed = putOnPlate(base, item, a.to.plate);
      return typeof placed === 'string' ? { ...s, event: ev(s, 'blocked', placed) } : { ...placed, event: ev(s, 'placed', `${getFood(a.food).name} on the plate.`) };
    }
    case 'move': {
      const item = a.from === 'board' ? s.board : a.from === 'pan' ? s.pan : s.pot;
      if (!item) return s;
      const cleared = a.from === 'board' ? { ...s, board: null, chops: 0 } : a.from === 'pan' ? { ...s, pan: null, cookedFor: 0, flipped: false } : { ...s, pot: null, stirs: 0 };
      if (a.to === 'trash') return { ...cleared, event: ev(s, 'placed', 'Cleared.') };
      const placed = putOnPlate(cleared, item, a.to.plate);
      return typeof placed === 'string' ? { ...s, event: ev(s, 'blocked', placed) } : { ...placed, event: ev(s, 'placed', `${getFood(item.food).name} on the plate.`) };
    }
    case 'chop': {
      if (!s.board || s.board.prep === 'chopped') return s;
      const chops = s.chops + 1;
      if (chops >= CHOPS) return { ...s, chops, board: { ...s.board, prep: 'chopped' }, event: ev(s, 'chopped', `Chopped ${name(s.board.food)}!`) };
      return { ...s, chops, event: ev(s, 'chop', 'Chop!') };
    }
    case 'flip': {
      if (!s.pan || s.pan.prep === 'cooked' || s.flipped || !FLIPPABLE.includes(s.pan.food)) return s;
      if (s.cookedFor < COOK_SECONDS * 0.35) return { ...s, event: ev(s, 'blocked', 'Too soon! Wait until it says Flip.') };
      return { ...s, flipped: true, event: ev(s, 'flip', 'Flip!') };
    }
    case 'stir': {
      if (!s.pot || s.pot.prep === 'cooked') return s;
      const stirs = s.stirs + 1;
      if (stirs >= STIRS) return { ...s, stirs, pot: { ...s.pot, prep: 'cooked' }, event: ev(s, 'cooked', `${getFood(s.pot.food).name} is cooked!`) };
      return { ...s, stirs, event: ev(s, 'stir', 'Stir!') };
    }
    case 'clear-plate':
      return { ...s, plates: s.plates.map((p, i) => (i === a.plate ? [] : p)), event: ev(s, 'placed', 'Plate cleared.') };
    case 'serve': {
      const guest = s.seats[a.seat];
      const plate = s.plates[a.plate];
      if (!guest || !plate) return s;
      const problem = judge(guest, plate);
      if (problem) return { ...s, seats: s.seats.map((g, i) => (i === a.seat && g ? { ...g, note: problem } : g)), event: ev(s, 'not-yet', problem, a.seat) };
      const smiles = s.mode === 'rush' || s.mode === 'normal' ? Math.max(1, 3 - Math.floor((guest.waited / patienceOf(s)) * 3)) : 3;
      return {
        ...s,
        seats: s.seats.map((g, i) => (i === a.seat ? null : g)),
        plates: s.plates.map((p, i) => (i === a.plate ? [] : p)),
        served: s.served + 1,
        smiles: s.smiles + smiles,
        nextArrival: Math.max(s.nextArrival, s.time + ARRIVE_GAP[s.mode]),
        event: ev(s, 'served', 'Yum! Thank you!', a.seat),
      };
    }
  }
}

/** A repeatable shuffle (no Math.random), so free play can be replayed exactly in tests. */
export function reshuffle<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    const j = x % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export const guestName = (id: BuddyId) => ({ pip: 'Pip', momo: 'Momo', tiko: 'Tiko', sunny: 'Sunny', bo: 'Bo' })[id];
