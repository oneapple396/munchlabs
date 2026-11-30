import { describe, expect, it } from 'vitest';
import { getFood } from '../foods/foods';
import { AVOIDS, CHEF_DAY, CHOPPABLE, COOKABLE, POTTABLE, freePlayLevel, GAME_COOKING_NOTE, LEVELS, MUST_COOK, RECIPES, REQUESTS, type Level, type OrderSpec, type Prep } from '../games/cafe/menu';
import { cafeReducer, COOK_SECONDS, isFinished, judge, patienceOf, PLATE_MAX, reshuffle, startCafe, starsFor, STIRS, type CafeAction, type CafeState, type Item } from '../games/cafe/model';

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
  l.pantry.flatMap((f, i) => [item(f, 'raw', i * 3), ...(l.board && CHOPPABLE.includes(f) ? [item(f, 'chopped', i * 3 + 1)] : []), ...((l.pan && COOKABLE.includes(f)) || (l.pot && POTTABLE.includes(f)) ? [item(f, 'cooked', i * 3 + 2)] : [])]);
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
  it('Pip is the learning guide, not a café guest', () => {
    for (const l of [...LEVELS, CHEF_DAY, freePlayLevel([...LEVELS, CHEF_DAY])]) for (const o of l.orders) expect(o.guest, l.id).not.toBe('pip');
  });
  it('uses only known foods, and only foods the kitchen can prepare', () => {
    for (const r of Object.values(RECIPES))
      for (const n of r.needs) {
        expect(() => getFood(n.food)).not.toThrow();
        if (n.prep === 'chopped') expect(CHOPPABLE, r.id).toContain(n.food);
        if (n.prep === 'cooked') expect([...COOKABLE, ...POTTABLE], r.id).toContain(n.food);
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
  it('respects what a guest doesn’t want, and never turns allergies into a pick-it-off game', () => {
    expect(judge({ guest: 'momo', request: 'protein', avoid: 'nuts' }, [item('almonds')])).toMatch(/No almonds for me/);
    for (const a of Object.values(AVOIDS)) expect(a.reason).not.toMatch(/allerg/i);
    expect(LEVELS.find((l) => l.orders.some((o) => o.avoid))!.tip).toMatch(/allergies are more serious/);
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

describe('free play and new foods', () => {
  it('free play never ends, nobody leaves, and orders keep coming for a long session', () => {
    let s = startCafe(freePlayLevel(LEVELS.slice(0, 3)), 'free');
    let served = 0;
    for (let minute = 0; minute < 30; minute++) {
      s = tick(s, 60);
      expect(isFinished(s)).toBe(false);
      expect(s.left).toBe(0);
      // Serve whoever is seated with a plate that matches, made directly.
      s.seats.forEach((g, seat) => {
        if (!g?.recipe) return;
        const plate = RECIPES[g.recipe]!.needs.map((n, k) => item(n.food, n.prep ?? 'raw', 9000 + k));
        s = { ...s, plates: s.plates.map((p, i) => (i === 0 ? plate : p)) };
        s = cafeReducer(s, { type: 'serve', plate: 0, seat });
        served++;
      });
    }
    expect(s.served).toBe(served);
    expect(served).toBeGreaterThan(20);
    expect(s.seats.some((g) => g !== null) || s.queue.length > 0).toBe(true);
  });
  it('the shuffle is repeatable and keeps every order', () => {
    const list = LEVELS[7]!.orders;
    expect(reshuffle(list, 5)).toEqual(reshuffle(list, 5));
    expect([...reshuffle(list, 5)].map((o) => JSON.stringify(o)).sort()).toEqual(list.map((o) => JSON.stringify(o)).sort());
  });
  it('potatoes and frozen fries must be cooked; watermelon and cucumber chop', () => {
    expect(judge({ guest: 'pip', recipe: 'baked-potato' }, [item('potato'), item('broccoli', 'chopped'), item('cheese')])).toMatch(/cook/i);
    expect(judge({ guest: 'pip', recipe: 'chicken-fries' }, [item('chicken', 'cooked'), item('french-fries'), item('cucumber', 'chopped')])).toMatch(/frozen/i);
    expect(judge({ guest: 'pip', recipe: 'watermelon-cup' }, [item('watermelon', 'chopped'), item('grapes')])).toBeNull();
    expect(GAME_COOKING_NOTE).toMatch(/thermometer/);
  });
});

describe('2C kitchen: pot, flips and difficulties', () => {
  const day7 = LEVELS.find((l) => l.id === 'cafe-7')!;
  const day3 = LEVELS.find((l) => l.id === 'cafe-3')!;
  it('pasta and lentils cook in the pot by stirring', () => {
    let s = startCafe(day7, 'relaxed');
    s = cafeReducer(s, { type: 'add', food: 'pasta', to: 'pan' });
    expect(s.event.text).toMatch(/goes in the pot/);
    s = cafeReducer(s, { type: 'add', food: 'pasta', to: 'pot' });
    for (let i = 0; i < STIRS - 1; i++) s = cafeReducer(s, { type: 'stir' });
    expect(s.pot!.prep).toBe('raw');
    s = cafeReducer(s, { type: 'stir' });
    expect(s.pot!.prep).toBe('cooked');
    s = cafeReducer(s, { type: 'move', from: 'pot', to: { plate: 0 } });
    expect(s.plates[0]![0]).toMatchObject({ food: 'pasta', prep: 'cooked' });
  });
  it('a flip at the right time makes a perfect cook; too early is refused kindly', () => {
    let s = startCafe(day3, 'relaxed');
    s = cafeReducer(s, { type: 'add', food: 'egg', to: 'pan' });
    s = cafeReducer(s, { type: 'flip' });
    expect(s.flipped).toBe(false);
    expect(s.event.text).toMatch(/Too soon/);
    s = tick(s, COOK_SECONDS * 0.5);
    s = cafeReducer(s, { type: 'flip' });
    expect(s.flipped).toBe(true);
    s = tick(s, COOK_SECONDS);
    expect(s.pan!).toMatchObject({ prep: 'cooked', perfect: true });
    expect(s.perfects).toBe(1);
  });
  it('without a flip the food still cooks: flipping is a bonus, never a trap', () => {
    let s = startCafe(day3, 'relaxed');
    s = cafeReducer(s, { type: 'add', food: 'egg', to: 'pan' });
    s = tick(s, COOK_SECONDS + 0.5);
    expect(s.pan!.prep).toBe('cooked');
    expect(s.pan!.perfect).toBeFalsy();
  });
  it('difficulties change seats and patience', () => {
    const late = LEVELS.find((l) => l.seats === 3)!;
    expect(startCafe(late, 'relaxed').seats.length).toBe(2);
    expect(startCafe(late, 'normal').seats.length).toBe(3);
    expect(startCafe(day3, 'rush').seats.length).toBe(3);
    expect(patienceOf({ mode: 'relaxed', level: day3 })).toBe(Infinity);
    expect(patienceOf({ mode: 'normal', level: day3 })).toBeGreaterThan(patienceOf({ mode: 'rush', level: day3 }));
  });
});
