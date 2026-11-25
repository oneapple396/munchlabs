import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOOD_ART_IDS } from '../art/foodArt';
import { PROP_IDS } from '../art/propArt';
import { FOODS, FOOD_BY_ID, colorsCovered, getFood, groupsCovered } from '../foods/foods';
import { CUTOFF, DAILY_VALUES, HELPERS, helpersOf } from '../foods/helpers';
import { SOURCES } from '../foods/sources';
import { COLORS, GROUPS } from '../foods/types';
import { USDA } from '../foods/usda.generated';
import { GAMES } from '../games/games';
import { IDEAS, ideasOn, matches } from '../games/plate/ideas';
import { availableMissions, checkMission, describePlate, GOAL_TEACHES, MISSIONS, type Mission } from '../games/plate/missions';
import { CHAPTERS } from '../lessons/curriculum';
import { FUEL_UP } from '../lessons/fuelUp';
import type { Activity } from '../lessons/types';
import { REGISTRY } from '../progress/registry';
import { UNLOCKS } from '../progress/store';

const src = path.resolve(__dirname, '..');

describe('food library', () => {
  it('has unique, stable-looking ids and complete records', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length);
    expect(FOODS.length).toBeGreaterThanOrEqual(25);
    expect(FOODS.length).toBeLessThanOrEqual(36);
    for (const f of FOODS) {
      expect(f.id).toMatch(/^[a-z-]+$/);
      expect(f.blurb.length, f.id).toBeGreaterThan(10);
      expect(f.blurb.length, f.id).toBeLessThanOrEqual(95);
      expect(f.sources).toContain('usda');
      expect(f.groups.length > 0 || f.kind === 'treat', f.id).toBe(true);
      expect(f.kind === 'mixed' ? f.groups.length > 1 : true, f.id).toBe(true);
      expect(f.lessons.length, f.id).toBeGreaterThan(0);
    }
  });
  it('has one drawing per food and no drawing without a food', () => {
    expect([...FOOD_ART_IDS].sort()).toEqual(FOODS.map((f) => f.id).sort());
  });
  it('has a real USDA record with a serving for every food', () => {
    expect(Object.keys(USDA).sort()).toEqual(FOODS.map((f) => f.id).sort());
    for (const f of FOODS) {
      const r = USDA[f.id]!;
      expect(r.fdcId, f.id).toBeGreaterThan(1000);
      expect(r.description.length, f.id).toBeGreaterThan(3);
      expect(r.servingGrams, f.id).toBeGreaterThan(3);
      expect(r.servingLabel, f.id).not.toBe('');
      expect(r.perServing.protein, f.id).not.toBeNull();
    }
  });
  it('covers every group and color, and includes mixed foods and a treat', () => {
    for (const g of GROUPS) expect(FOODS.filter((f) => f.groups.includes(g)).length, g).toBeGreaterThanOrEqual(4);
    for (const c of COLORS) expect(FOODS.filter((f) => f.color === c).length, c).toBeGreaterThanOrEqual(2);
    expect(FOODS.filter((f) => f.kind === 'mixed').length).toBeGreaterThanOrEqual(2);
    expect(FOODS.some((f) => f.kind === 'treat')).toBe(true);
  });
  it('never stores calories', () => {
    expect(JSON.stringify(USDA)).not.toMatch(/kcal|calor|energy/i);
  });
  it('counts beans once, in whichever group helps', () => {
    expect(groupsCovered(['black-beans'])).toHaveLength(1);
    expect(groupsCovered(['black-beans', 'egg'])).toEqual(['vegetable', 'protein']);
    expect(groupsCovered(['black-beans', 'carrot'])).toEqual(['vegetable', 'protein']);
    expect(groupsCovered(['black-beans', 'lentils'])).toEqual(['vegetable', 'protein']);
    expect(groupsCovered(['cookie'])).toEqual([]);
    expect(groupsCovered(['taco'])).toEqual(['vegetable', 'grain', 'protein', 'dairy']);
  });
  it('fails loudly for an unknown food', () => {
    expect(() => getFood('pancake')).toThrow();
  });
});

describe('helper jobs', () => {
  it('come only from USDA amounts and FDA Daily Values', () => {
    for (const f of FOODS) {
      const on = helpersOf(f.id).map((h) => h.id);
      expect(on[0]).toBe('energy');
      for (const h of HELPERS.slice(1)) {
        const enough = h.nutrients.some((n) => (USDA[f.id]!.perServing[n] ?? 0) >= DAILY_VALUES[n] * CUTOFF);
        expect(on.includes(h.id), `${f.id} ${h.id}`).toBe(enough);
      }
    }
  });
  it('no single food in the scanner does every job, and pairs can', () => {
    const scanner = FUEL_UP.scenes.map((s) => s.activity).find((a) => a.kind === 'scanner')!;
    if (scanner.kind !== 'scanner') return;
    for (const id of scanner.foods) expect(helpersOf(id).length, id).toBeLessThan(HELPERS.length);
    const pairs = scanner.foods.flatMap((a) => scanner.foods.map((b) => new Set([...helpersOf(a), ...helpersOf(b)].map((h) => h.id)).size));
    expect(Math.max(...pairs)).toBe(HELPERS.length);
    for (const h of HELPERS) expect(scanner.foods.filter((id) => helpersOf(id).some((x) => x.id === h.id)).length, h.id).toBeGreaterThanOrEqual(2);
  });
  it('expected examples hold', () => {
    const jobs = (id: string) => helpersOf(id).map((h) => h.id);
    expect(jobs('milk')).toEqual(expect.arrayContaining(['grow', 'bone']));
    expect(jobs('orange')).toContain('skin');
    expect(jobs('black-beans')).toEqual(expect.arrayContaining(['grow', 'tummy']));
    expect(jobs('soy-drink')).toContain('bone');
  });
});

const foodsIn = (a: Activity): string[] => {
  switch (a.kind) {
    case 'day':
      return [];
    case 'market':
      return a.rounds.flat();
    case 'mixer':
      return a.reels.flatMap((r) => r.foods);
    default:
      return a.foods;
  }
};

describe('Chapter 1', () => {
  it('has 6 to 8 scenes, each with an activity, objective and sources', () => {
    expect(FUEL_UP.scenes.length).toBeGreaterThanOrEqual(6);
    expect(FUEL_UP.scenes.length).toBeLessThanOrEqual(8);
    for (const s of FUEL_UP.scenes) {
      expect(s.todo, s.id).not.toBe('');
      expect(s.objective.length, s.id).toBeGreaterThan(20);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      for (const id of s.sources) expect(SOURCES[id], `${s.id} ${id}`).toBeDefined();
    }
  });
  it('keeps text short', () => {
    for (const s of FUEL_UP.scenes) {
      expect(s.text.split(' ').length, s.id).toBeLessThanOrEqual(12);
      expect(s.todo.split(' ').length, s.id).toBeLessThanOrEqual(14);
    }
  });
  it('uses only known foods, in scenes the library says they support', () => {
    for (const s of FUEL_UP.scenes)
      for (const id of foodsIn(s.activity)) {
        expect(FOOD_BY_ID.has(id), `${s.id}: ${id}`).toBe(true);
        expect(getFood(id).lessons, `${id} in ${s.activity.kind}`).toContain(s.activity.kind);
      }
  });
  it('has art for every find and answer', () => {
    const known = new Set([...PROP_IDS, ...FOOD_ART_IDS, 'friend', 'team']);
    for (const s of FUEL_UP.scenes) {
      if (s.activity.kind === 'day') for (const x of s.activity.stops.flatMap((d) => d.finds)) expect(known.has(x.art), x.art).toBe(true);
      for (const o of s.wonder?.options ?? []) if (o.art) expect(known.has(o.art), o.art).toBe(true);
    }
  });
  it('has a line for every trail food and every answer', () => {
    for (const s of FUEL_UP.scenes) {
      if (s.activity.kind === 'trail') for (const f of s.activity.foods) expect(s.activity.lines[f], f).toBeTruthy();
      if (s.wonder) {
        expect(s.wonder.options.filter((o) => o.right)).toHaveLength(1);
        for (const o of s.wonder.options) expect(o.reply.length).toBeGreaterThan(15);
      }
    }
  });
  it('teaches variety beyond bright colors', () => {
    const r = FUEL_UP.scenes.map((s) => s.activity).find((a) => a.kind === 'rainbow');
    expect(r?.kind === 'rainbow' && r.foods.filter((f) => getFood(f).color === 'white').length).toBeGreaterThanOrEqual(4);
    for (const c of COLORS) expect(r?.kind === 'rainbow' && r.foods.some((f) => getFood(f).color === c), c).toBe(true);
  });
  it('is the only open chapter, and unlocks what its data says', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(REGISTRY.chapters);
    expect(CHAPTERS.filter((c) => c.lesson).map((c) => c.id)).toEqual(['fuel-up']);
    expect(UNLOCKS['fuel-up']).toEqual(FUEL_UP.unlocks);
    expect(GAMES.map((g) => g.id)).toEqual(FUEL_UP.unlocks);
  });
});

/** Every plate of up to `size` different foods from a short list, smallest first. */
function* plates(foods: readonly string[], size: number, from = 0, acc: string[] = []): Generator<string[]> {
  if (acc.length) yield acc;
  if (acc.length === size) return;
  for (let i = from; i < foods.length; i++) yield* plates(foods, size, i + 1, [...acc, foods[i]!]);
}
const served = (ids: string[], newCount = 0) => ids.map((food, i) => ({ food, isNew: i < newCount }));

describe('Build a Plate missions', () => {
  it.each(MISSIONS.map((m) => [m.id, m] as [string, Mission]))('%s can be done in many ways', (_id, m) => {
    const first = m.servings > 1 ? [['tortilla', 'egg', 'apple']] : [];
    const ways: string[][] = [];
    const pool = FOODS.map((f) => f.id);
    // Rotate the shelf so solutions found are not all built from the same first foods.
    for (let turn = 0; turn < pool.length; turn += 5) {
      const list = [...pool.slice(turn), ...pool.slice(0, turn)].slice(0, 24);
      let n = 0;
      for (const p of plates(m.goals.some((g) => g.kind === 'include') ? ['tortilla', ...list.filter((x) => x !== 'tortilla')] : list, Math.min(m.max, 4))) {
        if (++n > 4000) break;
        if (checkMission(m, served(p, m.canMark ? 1 : 0), first).met) ways.push(p);
        if (ways.length > 300) break;
      }
    }
    const different = new Set(ways.map((w) => [...w].sort().join()));
    expect(different.size, m.id).toBeGreaterThanOrEqual(10);
    expect(checkMission(m, []).met).toBe(false);
  });
  it('can always include a treat', () => {
    expect(checkMission(MISSIONS.find((m) => m.id === 'first-picnic')!, served(['apple', 'bread', 'egg', 'cookie'])).met).toBe(true);
    expect(checkMission(MISSIONS.find((m) => m.id === 'lunchbox')!, served(['apple', 'bread', 'egg', 'cookie'])).met).toBe(true);
  });
  it('the starting plate in Swap shop really has two groups and is full', () => {
    const m = MISSIONS.find((x) => x.id === 'one-more-group')!;
    expect(groupsCovered(m.start!)).toHaveLength(2);
    expect(m.start).toHaveLength(m.max);
    expect(checkMission(m, served(m.start!)).met).toBe(false);
  });
  it('the puzzle plate needs mixed foods and has several answers', () => {
    const m = MISSIONS.find((x) => x.id === 'big-feast')!;
    expect(checkMission(m, served(['taco', 'apple'])).met).toBe(true);
    expect(checkMission(m, served(['pizza', 'egg', 'kiwi'])).met).toBe(true);
    expect(checkMission(m, served(['apple', 'carrot', 'bread'])).met).toBe(false);
  });
  it('second plates must differ, and explorer plates need both kinds', () => {
    const two = MISSIONS.find((x) => x.id === 'taco-twice')!;
    const a = ['tortilla', 'egg', 'apple'];
    expect(checkMission(two, served(a), [a]).met).toBe(false);
    expect(checkMission(two, served(['tortilla', 'tofu', 'mango']), [a]).met).toBe(true);
    const ex = MISSIONS.find((x) => x.id === 'explorer-plate')!;
    expect(checkMission(ex, served(['apple', 'kiwi'])).met).toBe(false);
    expect(checkMission(ex, served(['apple', 'kiwi'], 1)).met).toBe(true);
    expect(checkMission(ex, served(['apple', 'kiwi'], 2)).met).toBe(false);
  });
  it('uses only ideas taught in a Chapter 1 scene', () => {
    const scenes = FUEL_UP.scenes.map((s) => s.id);
    for (const m of MISSIONS) {
      expect(m.needs).toBe('fuel-up');
      for (const g of m.goals) expect(scenes, `${m.id} ${g.kind}`).toContain(GOAL_TEACHES[g.kind]);
      expect(`${m.ask} ${m.thanks}`).not.toMatch(/fiber|sodium|saturated|vitamin|mineral|sugar|calorie/i);
    }
  });
  it('opens missions only after their chapter', () => {
    expect(availableMissions(() => false)).toEqual([]);
    expect(availableMissions((c) => c === 'fuel-up')).toHaveLength(MISSIONS.length);
  });
  it('gives a helpful nudge for every unmet goal', () => {
    for (const m of MISSIONS) for (const g of checkMission(m, served(['rice'])).goals) if (!g.met) expect(g.nudge.length, m.id).toBeGreaterThan(12);
  });
  it('explains a plate without naming beans twice', () => {
    expect(describePlate(['black-beans'])).toMatch(/^[^:]+: black beans\.$/);
    expect(describePlate(['carrot', 'egg', 'black-beans', 'cookie'])).toBe('Vegetables: carrot. Protein foods: egg. Plus black beans. And a treat: cookie.');
    expect(colorsCovered(['apple', 'tomato'])).toEqual(['red']);
  });
});

describe('meal ideas', () => {
  it('use known foods, can all be found on a plate of six, and have clues', () => {
    for (const i of IDEAS) {
      for (const f of i.needs.flat()) expect(FOOD_BY_ID.has(f), `${i.id} ${f}`).toBe(true);
      expect(i.needs.length).toBeLessThanOrEqual(6);
      expect(i.clue).not.toBe('');
    }
  });
  it('need different foods for repeated needs', () => {
    const salad = IDEAS.find((i) => i.id === 'fruit-salad')!;
    expect(matches(salad, ['apple', 'apple', 'apple'])).toBe(false);
    expect(matches(salad, ['apple', 'banana', 'kiwi'])).toBe(true);
    expect(ideasOn(['rice', 'black-beans']).map((i) => i.id)).toEqual(['rice-and-beans']);
    expect(ideasOn([])).toEqual([]);
  });
});

describe('restore code registry', () => {
  it('lists every mission, idea and discovery, with no repeats', () => {
    for (const list of Object.values(REGISTRY)) expect(new Set(list).size).toBe(list.length);
    for (const m of MISSIONS) expect(REGISTRY.missions).toContain(m.id);
    for (const i of IDEAS) expect(REGISTRY.ideas).toContain(i.id);
    for (const g of GAMES) expect(REGISTRY.games).toContain(g.id);
    const finds = REGISTRY.finds as readonly string[];
    for (const s of FUEL_UP.scenes) {
      if (s.activity.kind === 'day') for (const f of s.activity.stops.flatMap((x) => x.finds)) expect(finds).toContain(f.id);
      if (s.activity.kind === 'trail') for (const f of s.activity.foods) expect(finds).toContain(`trail:${f}`);
      if (s.wonder) expect(finds).toContain(s.wonder.id);
    }
    for (const g of GROUPS) expect(finds).toContain(`market:${g}`);
    for (const c of COLORS) expect(finds).toContain(`rainbow:${c}`);
  });
});

const sourceFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sourceFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]));

describe('whole project', () => {
  const files = sourceFiles(src).filter((f) => /\.(ts|tsx|css)$/.test(f) && !f.includes(`${path.sep}test${path.sep}`));
  const read = (f: string) => fs.readFileSync(f, 'utf8');
  const childText = JSON.stringify([FUEL_UP, MISSIONS, IDEAS, FOODS.map((f) => f.blurb), HELPERS.map((h) => h.line)]);

  it('never moralizes about food in anything a child reads', () => {
    expect(childText).not.toMatch(/\b(healthy|unhealthy|junk|bad food|good food|guilt|fat|skinny|thin|weight|diet|calorie|calories|clean|cheat|naughty|stronger|faster|smarter|superfood)\b/i);
  });
  it('has the product name in one place only', () => {
    const named = files.filter((f) => /MunchLabs/.test(read(f)) && !f.endsWith(`brand${path.sep}brand.ts`));
    expect(named).toEqual([]);
  });
  it('makes no network requests of its own', () => {
    for (const f of files) expect(read(f), f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|new Image\(/);
  });
  it('loads nothing from other sites', () => {
    for (const f of files.filter((x) => !x.endsWith('sources.ts'))) expect(read(f).replace('http://www.w3.org/2000/svg', ''), f).not.toMatch(/https?:\/\//);
  });
  it('does not inject raw HTML or run text as code', () => {
    for (const f of files) expect(read(f), f).not.toMatch(/dangerouslySetInnerHTML|\beval\(|new Function|innerHTML/);
  });
  it('turns motion off when asked', () => {
    expect(read(path.join(src, 'styles', 'base.css'))).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation-duration: 0\.01ms !important/);
  });
  it('every source has a working-looking address and an access date', () => {
    for (const s of Object.values(SOURCES)) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.accessed).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(s.supports.length).toBeGreaterThan(15);
    }
  });
});
