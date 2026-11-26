import { describe, expect, it } from 'vitest';
import { getFood } from '../foods/foods';
import { AVOIDS, CHOPPABLE, COOKABLE, LEVELS, MUST_COOK, RECIPES, REQUESTS, type Level, type OrderSpec, type Prep } from '../games/cafe/menu';
import { cafeReducer, COOK_SECONDS, isFinished, judge, PLATE_MAX, startCafe, starsFor, type CafeAction, type CafeState, type Item } from '../games/cafe/model';

const run = (s: CafeState, ...actions: CafeAction[]) => actions.reduce(cafeReducer, s);
const tick = (s: CafeState, seconds: number) => {
  let x = s;
  for (let t = 0; t < seconds; t += 0.25) x = cafeReducer(x, { type: 'tick', dt: 0.25 });
  return x;
};
const item = (food: string, prep: Prep = 'raw', id = 1): Item => ({ id, food, prep });
const level = (patch: Partial<Level> = {}): Level => ({ ...LEVELS[2]!, ...patch });

/** Every food that can be served from this pantry, in every state the kitchen can make. */
const servable = (l: Level): Item[] =>
  l.pantry.flatMap((f, i) => [item(f, 'raw', i * 3), ...(l.board && CHOPPABLE.includes(f) ? [item(f, 'chopped', i * 3 + 1)] : []), ...(l.pan && COOKABLE.includes(f) ? [item(f, 'cooked', i * 3 + 2)] : [])]);
function* plates(items: Item[], size: number, from = 0, acc: Item[] = []): Generator<Item[]> {
  if (acc.length) yield acc;
  if (acc.length === size) return;
  for (let i = from; i < items.length; i++) if (!acc.some((a) => a.food === items[i]!.food)) yield* plates(items, size, i + 1, [...acc, items[i]!]);
}
const waysToServe = (l: Level, o: OrderSpec) => {
  let n = 0;
  for (const p of plates(servable(l), 3)) if (judge(o, p) === null) n++;
  return n;
};

describe('menu data', () => {
  it('uses only known foods, and only foods the kitchen can prepare', () => {
    for (const r of Object.values(RECIPES))
      for (const n of r.needs) {
        expect(() => getFood(n.food)).not.toThrow();
        if (n.prep === 'chopped') expect(CHOPPABLE, r.id).toContain(n.food);
        if (n.prep === 'cooked') expect(COOKABLE, r.id).toContain(n.food);
      }
    for (const f of [...CHOPPABLE, ...COOKABLE, ...Object.keys(MUST_COOK), ...Object.values(AVOIDS).map((a) => a.food)]) expect(() => getFood(f)).not.toThrow();
    for (const l of LEVELS) for (const f of l.pantry) expect(() => getFood(f)).not.toThrow();
  });
  it('every order on every day can be made with that day’s kitchen', () => {
    for (const l of LEVELS)
      for (const o of l.orders) {
        const ways = waysToServe(l, o);
        expect(ways, `${l.id} ${o.recipe ?? o.request}`).toBeGreaterThan(0);
        // Open requests must leave real choices.
        if (o.request) expect(ways, `${l.id} ${o.request}`).toBeGreaterThanOrEqual(3);
      }
  });
  it('days only need stations they have', () => {
    for (const l of LEVELS)
      for (const o of l.orders.filter((x) => x.recipe)) {
        const needs = RECIPES[o.recipe!]!.needs;
        if (needs.some((n) => n.prep === 'chopped')) expect(l.board, l.id).toBe(true);
        if (needs.some((n) => n.prep === 'cooked')) expect(l.pan, l.id).toBe(true);
      }
  });
  it('introduces one new idea at a time across the first days', () => {
    expect(LEVELS[0]!.board || LEVELS[0]!.pan).toBe(false);
    expect(LEVELS[1]!.board && !LEVELS[1]!.pan).toBe(true);
    expect(LEVELS.slice(0, 3).every((l) => l.orders.every((o) => o.recipe))).toBe(true);
    expect(LEVELS[3]!.orders.some((o) => o.request)).toBe(true);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });
  it('requests are asked kindly and use taught ideas', () => {
    for (const r of Object.values(REQUESTS)) expect(r.ask).not.toMatch(/healthy|bad|junk|calorie|diet/i);
  });
});

describe('judging a plate', () => {
  const taco: OrderSpec = { guest: 'pip', recipe: 'veggie-taco' };
  it('accepts a correct recipe, with extras', () => {
    expect(judge(taco, [item('tortilla'), item('black-beans'), item('tomato', 'chopped')])).toBeNull();
    expect(judge(taco, [item('tortilla'), item('black-beans'), item('tomato', 'chopped'), item('cheese')])).toBeNull();
  });
  it('says what is missing, or what needs preparing, kindly', () => {
    expect(judge(taco, [])).toMatch(/empty/);
    expect(judge(taco, [item('tortilla'), item('black-beans'), item('tomato')])).toMatch(/tomato chopped/);
    expect(judge(taco, [item('tortilla')])).toMatch(/needs black beans and chopped tomato/);
  });
  it('never serves raw chicken, fish, egg or dry pasta', () => {
    for (const f of Object.keys(MUST_COOK)) expect(judge({ guest: 'bo', request: 'protein' }, [item(f)])).toBe(MUST_COOK[f]);
  });
  it('respects allergies and dislikes', () => {
    expect(judge({ guest: 'momo', request: 'protein', avoid: 'nuts' }, [item('almonds')])).toMatch(/allergic to nuts/);
    expect(judge({ guest: 'momo', request: 'protein', avoid: 'nuts' }, [item('egg', 'cooked')])).toBeNull();
  });
  it('checks open requests with food data', () => {
    expect(judge({ guest: 'sunny', request: 'bones' }, [item('yogurt')])).toBeNull();
    expect(judge({ guest: 'sunny', request: 'bones' }, [item('apple')])).toMatch(/bones and teeth/);
    expect(judge({ guest: 'tiko', request: 'fruit-veg' }, [item('apple')])).toMatch(/vegetable/);
    expect(judge({ guest: 'tiko', request: 'three-groups' }, [item('rice'), item('apple'), item('yogurt')])).toBeNull();
    expect(judge({ guest: 'pip', request: 'hike' }, [item('banana')])).toBeNull();
    expect(judge({ guest: 'pip', request: 'fiber' }, [item('lentils')])).toBeNull();
  });
});

describe('playing a day', () => {
  it('guests arrive, food is chopped, cooked, plated and served', () => {
    let s = tick(startCafe(level(), 'relaxed'), 1);
    expect(s.seats[0]?.recipe).toBe('egg-toast');
    s = run(s, { type: 'add', food: 'egg', to: 'pan' }, { type: 'add', food: 'bread', to: { plate: 0 } });
    s = run(s, { type: 'move', from: 'pan', to: { plate: 0 } }, { type: 'serve', plate: 0, seat: 0 });
    expect(s.served).toBe(0);
    expect(s.seats[0]?.note).toMatch(/Eggs need cooking/);
    s = run(s, { type: 'clear-plate', plate: 0 }, { type: 'add', food: 'egg', to: 'pan' }, { type: 'add', food: 'bread', to: { plate: 0 } });
    s = tick(s, COOK_SECONDS + 0.5);
    expect(s.pan?.prep).toBe('cooked');
    s = run(s, { type: 'move', from: 'pan', to: { plate: 0 } }, { type: 'serve', plate: 0, seat: 0 });
    expect(s.served).toBe(1);
    expect(s.plates[0]).toEqual([]);
    expect(s.seats[0]).toBeNull();
  });
  it('chopping takes three chops', () => {
    let s = startCafe(level(), 'relaxed');
    s = run(s, { type: 'add', food: 'broccoli', to: 'board' }, { type: 'chop' }, { type: 'chop' });
    expect(s.board?.prep).toBe('raw');
    s = run(s, { type: 'chop' }, { type: 'chop' });
    expect(s.board?.prep).toBe('chopped');
  });
  it('refuses kindly: foods that do not chop or cook, busy stations, full plates', () => {
    let s = startCafe(level(), 'relaxed');
    s = run(s, { type: 'add', food: 'rice', to: 'board' });
    expect(s.board).toBeNull();
    expect(s.event.type).toBe('blocked');
    s = run(s, { type: 'add', food: 'egg', to: 'pan' }, { type: 'add', food: 'tofu', to: 'pan' });
    expect(s.pan?.food).toBe('egg');
    for (let i = 0; i < PLATE_MAX + 2; i++) s = run(s, { type: 'add', food: 'rice', to: { plate: 1 } });
    expect(s.plates[1]).toHaveLength(PLATE_MAX);
  });
  it('a day with no board or pan ignores them', () => {
    const s = run(startCafe(LEVELS[0]!, 'relaxed'), { type: 'add', food: 'banana', to: 'board' });
    expect(s.board).toBeNull();
  });
  it('relaxed guests wait forever; rush guests leave kindly, and the day still ends', () => {
    let relaxed = tick(startCafe(level(), 'relaxed'), 300);
    expect(relaxed.left).toBe(0);
    expect(relaxed.seats.filter(Boolean)).toHaveLength(2);
    let rush = startCafe(level({ patience: 10 }), 'rush');
    rush = tick(rush, 200);
    expect(isFinished(rush)).toBe(true);
    expect(rush.left).toBe(5);
    expect(starsFor(rush)).toBe(1);
    relaxed = { ...relaxed, served: 5, queue: [], seats: [null, null] };
    expect(starsFor(relaxed)).toBe(3);
  });
  it('can play every day to the end in relaxed mode', () => {
    for (const l of LEVELS) {
      let s = startCafe(l, 'relaxed');
      for (let guard = 0; !isFinished(s) && guard < 200; guard++) {
        s = tick(s, 3);
        s.seats.forEach((g, seat) => {
          if (!g) return;
          const plate = [...plates(servable(l), 3)].find((p) => judge(g, p) === null)!;
          s = { ...s, plates: s.plates.map((p, i) => (i === 0 ? plate : p)) };
          s = cafeReducer(s, { type: 'serve', plate: 0, seat });
        });
      }
      expect(isFinished(s), l.id).toBe(true);
      expect(s.served, l.id).toBe(l.orders.length);
    }
  });
});
