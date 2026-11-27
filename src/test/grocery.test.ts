import { describe, expect, it } from 'vitest';
import { FOOD_BY_ID, getFood } from '../foods/foods';
import { COLS, DEPARTMENTS, GROCERY_MISSIONS, missionDone, REGISTERS, ROWS, SLOTS, solid, START, T } from '../games/grocery/layout';
import { blocked, findPath, goTo, RADIUS, registerInReach, slotInReach, startWorld, stepWorld, tileOf, walk, type World } from '../games/grocery/world';
import { REGISTRY } from '../progress/registry';

const run = (w: World, seconds: number, input = { dx: 0, dy: 0 }) => {
  let x = w;
  for (let t = 0; t < seconds; t += 1 / 60) x = stepWorld(x, input, 1 / 60);
  return x;
};

describe('Grocery Quest store', () => {
  it('stocks only real foods, each in one department, and fills every shelf', () => {
    const all = DEPARTMENTS.flatMap((d) => d.foods);
    expect(new Set(all).size).toBe(all.length);
    for (const f of all) expect(FOOD_BY_ID.has(f), f).toBe(true);
    for (const s of SLOTS) expect(solid(s.c, s.r)).toBe(true);
    for (const d of DEPARTMENTS) expect(new Set(SLOTS.filter((s) => s.dept === d.id).map((s) => s.food))).toEqual(new Set(d.foods));
  });
  it('every shelf and register can be reached on foot from the door', () => {
    const from = tileOf(START.x, START.y);
    for (const s of SLOTS) {
      const front = ([[s.c, s.r + 1], [s.c, s.r - 1]] as [number, number][]).find(([c, r]) => !solid(c, r));
      expect(front, `${s.food} at ${s.c},${s.r}`).toBeDefined();
      expect(findPath(from, front!).length, s.food).toBeGreaterThan(0);
    }
    for (const [c, r] of REGISTERS) expect(findPath(from, [c, r + 1]).length).toBeGreaterThan(0);
  });
  it('every mission can be finished with foods from its own departments, and is registered', () => {
    for (const m of GROCERY_MISSIONS) {
      expect(REGISTRY.groceryLevels).toContain(m.id);
      const foods = DEPARTMENTS.filter((d) => m.depts.includes(d.id)).flatMap((d) => d.foods);
      const cart: string[] = [];
      for (let round = 0; round < 12 && !missionDone(m, cart); round++) {
        const ok = (c: string[]) => m.check(c).filter((x) => x.ok).length;
        const open = (c: string[]) => m.check(c).filter((x) => !x.ok).map((x) => x.text).join('|');
        const pick = foods.find((f) => ok([...cart, f]) > ok(cart)) ?? foods.find((f) => open([...cart, f]) !== open(cart));
        if (!pick) break;
        cart.push(pick);
      }
      expect(missionDone(m, cart), `${m.id}: ${cart.join(', ')}`).toBe(true);
      // Hard mode's small basket (6) must never make a request impossible.
      expect(cart.length, m.id).toBeLessThanOrEqual(6);
      expect(missionDone(m, [])).toBe(false);
    }
  });
  it('counts different foods, not copies', () => {
    const fiber = GROCERY_MISSIONS.find((m) => m.id === 'gq-fiber')!;
    expect(missionDone(fiber, ['popcorn', 'popcorn', 'popcorn'])).toBe(false);
    expect(missionDone(fiber, ['popcorn', 'lentils', 'apple'])).toBe(true);
  });
  it('label missions follow the numbers', () => {
    const lunch = GROCERY_MISSIONS.find((m) => m.id === 'gq-lunchbox')!;
    expect(missionDone(lunch, ['water', 'apple'])).toBe(true);
    expect(missionDone(lunch, ['cola', 'apple'])).toBe(false);
    expect(missionDone(lunch, ['water', 'pretzels'])).toBe(false);
    const calcium = GROCERY_MISSIONS.find((m) => m.id === 'gq-dairy-case')!;
    expect(missionDone(calcium, ['milk'])).toBe(true);
    expect(missionDone(calcium, ['cheese'])).toBe(false); // 15% of the Daily Value
    expect(getFood('milk').groups).toContain('dairy');
  });
});

describe('Grocery Quest walking', () => {
  it('never walks into shelves or walls', () => {
    let w = startWorld(5);
    for (let i = 0; i < 2000; i++) {
      const a = i * 0.37;
      w = { ...w, player: walk(w.player, Math.cos(a), Math.sin(a * 1.3), 1 / 30) };
      expect(blocked(w.player.x, w.player.y, RADIUS - 0.5)).toBe(false);
    }
  });
  it('tap-to-move walks to a shelf and brings its products in reach', () => {
    const shelf = SLOTS.find((s) => s.dept === 'pantry')!;
    let w = goTo(startWorld(), shelf.c * T + T / 4, (shelf.r + 1) * T + T / 2);
    expect(w.path.length).toBeGreaterThan(0);
    w = run(w, 20);
    expect(w.path.length).toBe(0);
    expect(slotInReach(w.player)?.dept).toBe('pantry');
  });
  it('can walk to the checkout', () => {
    const [c, r] = REGISTERS[0]!;
    const w = run(goTo(startWorld(), c * T + T / 2, r * T + T / 2), 20);
    expect(registerInReach(w.player)).toBe(true);
  });
  it('stays stable for 15 minutes of wandering shoppers', () => {
    let w = startWorld(77);
    for (let t = 0; t < 15 * 60; t += 1 / 20) {
      w = stepWorld(w, { dx: Math.sin(t / 3), dy: Math.cos(t / 5) }, 1 / 20);
      for (const s of w.shoppers) {
        expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
        expect(s.path.length).toBeLessThanOrEqual(14);
      }
    }
    expect(w.player.x).toBeGreaterThan(0);
    expect(w.player.x).toBeLessThan(COLS * T);
    expect(w.player.y).toBeLessThan(ROWS * T);
  });
});
