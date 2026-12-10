import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOOD_ART_IDS } from '../art/foodArt';
import { isKnownArt } from '../art/propArt';
import { FOODS, FOOD_BY_ID, getFood, groupsCovered } from '../foods/foods';
import { amount, CUTOFF, DAILY_VALUES, FEW_CARBS, HELPERS, helps, helpersOf, LOTS_OF_CARBS, LOTS_OF_PROTEIN, per100 } from '../foods/helpers';
import { SOURCES } from '../foods/sources';
import { COLORS, GROUPS } from '../foods/types';
import { USDA } from '../foods/usda.generated';
import { GAMES } from '../games/games';
import { LEVELS } from '../games/cafe/menu';
import type { Screen } from '../learn/types';
import { ALL_LESSONS, ALL_REWARDS, findLesson, lessonStates, UNITS, unlocksAfter } from '../learn/units';
import { REGISTRY } from '../progress/registry';
import { MISCONCEPTIONS } from '../learn/concepts';

const src = path.resolve(__dirname, '..');
const screens = ALL_LESSONS.flatMap((l) => l.screens.map((s) => ({ lesson: l.id, s })));
const of = <K extends Screen['kind']>(k: K) => screens.filter((x) => x.s.kind === k).map((x) => ({ lesson: x.lesson, s: x.s as Extract<Screen, { kind: K }> }));
const foodsIn = (s: Screen): string[] => {
  const art = (a?: string) => (a ?? '').split('+').filter((p) => FOOD_ART_IDS.includes(p));
  switch (s.kind) {
    case 'compare':
    case 'jobs':
      return [...s.foods];
    case 'detect':
    case 'glucose':
    case 'plate':
    case 'chart':
    case 'bone':
      return s.foods;
    case 'label':
      return [s.food];
    case 'oxygen':
      return s.ironFoods;
    case 'origin':
      return s.trails.map((t) => t.food);
    case 'plate-groups':
      return Object.values(s.groups).flatMap((g) => g.foods);
    case 'body':
      return s.spots.flatMap((x) => x.foods ?? []);
    default:
      return [];
  }
  void art;
};
const artIn = (s: Screen): string[] => {
  switch (s.kind) {
    case 'read':
      return [s.art].filter((x): x is string => !!x);
    case 'learn':
      return [s.art, ...(s.notes ?? []).map((n) => n.art)].filter((x): x is string => !!x);
    case 'reveal':
      return s.cards.map((c) => c.art);
    case 'choose':
      return [s.art, ...s.choices.map((c) => c.art)].filter((x): x is string => !!x);
    case 'sort':
      return [...s.bins.map((b) => b.art), ...s.items.map((i) => i.art)].filter((x): x is string => !!x);
    case 'match':
      return s.pairs.flatMap((p) => [p.leftArt, p.rightArt]).filter((x): x is string => !!x);
    case 'order':
      return s.steps.map((x) => x.art);
    case 'origin':
      return s.trails.flatMap((t) => t.steps.map((x) => x.art));
    case 'protein':
      return s.uses.map((u) => u.art);
    default:
      return [];
  }
};

describe('food library and USDA data', () => {
  it('has unique ids, one drawing and one real USDA record per food', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length);
    expect([...FOOD_ART_IDS].sort()).toEqual(FOODS.map((f) => f.id).sort());
    expect(Object.keys(USDA).sort()).toEqual(FOODS.map((f) => f.id).sort());
    for (const f of FOODS) {
      const r = USDA[f.id]!;
      expect(r.fdcId, f.id).toBeGreaterThan(1000);
      expect(r.servingGrams, f.id).toBeGreaterThan(3);
      expect(r.servingLabel, f.id).not.toBe('');
      expect(r.perServing.protein, f.id).not.toBeNull();
      expect(r.perServing.carbs, f.id).not.toBeNull();
      expect(f.blurb.length, f.id).toBeLessThanOrEqual(95);
    }
  });
  it('covers every group and color', () => {
    for (const g of GROUPS) expect(FOODS.filter((f) => f.groups.includes(g)).length, g).toBeGreaterThanOrEqual(4);
    for (const c of COLORS) expect(FOODS.filter((f) => f.color === c).length, c).toBeGreaterThanOrEqual(2);
  });
  it('never stores calories', () => {
    expect(JSON.stringify(USDA)).not.toMatch(/kcal|calor|energy/i);
  });
  it('counts beans once, in whichever group helps', () => {
    expect(groupsCovered(['black-beans', 'egg'])).toEqual(['vegetable', 'protein']);
    expect(groupsCovered(['cookie'])).toEqual([]);
  });
  it('lights jobs only from USDA amounts and FDA Daily Values', () => {
    for (const f of FOODS) {
      const on = helpersOf(f.id).map((h) => h.id);
      expect(on.includes('energy'), f.id).toBe(amount(f.id, 'carbs') + amount(f.id, 'fat') + amount(f.id, 'protein') >= 1);
      for (const h of HELPERS.slice(1)) expect(on.includes(h.id), `${f.id} ${h.id}`).toBe(h.nutrients.some((n) => amount(f.id, n) >= DAILY_VALUES[n] * CUTOFF));
    }
  });
});

describe('lesson structure, all units', () => {
  it('has 6 to 8 distinct lessons of 4 to 8 screens, each with an objective, takeaway, sources and recap', () => {
    for (const u of UNITS) {
      expect(u.lessons.length).toBeGreaterThanOrEqual(6);
      // Unit 1 has 11 since the Project Director added Calories and Highly processed foods (27 November 2026).
      expect(u.lessons.length, u.id).toBeLessThanOrEqual(11);
    }
    for (const l of ALL_LESSONS) {
      const body = l.screens.filter((s) => s.kind !== 'read' && s.kind !== 'story');
      expect(body.length, l.id).toBeGreaterThanOrEqual(4);
      expect(body.length, l.id).toBeLessThanOrEqual(8);
      expect(l.objective.length, l.id).toBeGreaterThan(30);
      expect(l.takeaway.length, l.id).toBeGreaterThan(20);
      expect(l.learned.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.sources.length, l.id).toBeGreaterThan(0);
      for (const s of l.sources) expect(SOURCES[s], `${l.id} ${s}`).toBeDefined();
    }
  });
  it('teaches before it asks: every lesson opens with a teaching screen', () => {
    const teaching = new Set(['read', 'learn', 'reveal', 'plate-groups', 'body', 'digestion', 'glucose', 'protein', 'jobs', 'oxygen', 'bone', 'origin', 'label', 'steps', 'chart']);
    // A prediction or a claim to judge also opens a lesson well: it makes the learner think before being told.
    const opens = (s: Screen) => teaching.has(s.kind) || (s.kind === 'choose' && (!!s.predict || !!s.speaker));
    // Challenge lessons review, so they may open with a question.
    for (const l of ALL_LESSONS.filter((x) => !/-(challenge|final)$/.test(x.id))) expect(opens(l.screens[0]!), l.id).toBe(true);
  });
  it('mixes interactions: every lesson uses at least three kinds of screen, and the unit uses them all', () => {
    // Predicting and judging a claim are different activities from answering a question, so they count separately.
    const activity = (s: Screen) => (s.kind === 'choose' ? (s.predict ? 'predict' : s.speaker ? 'claim' : 'choose') : s.kind);
    for (const l of ALL_LESSONS) expect(new Set(l.screens.map(activity)).size, l.id).toBeGreaterThanOrEqual(3);
    expect(new Set(screens.map((x) => x.s.kind)).size).toBeGreaterThanOrEqual(14);
  });
  it('uses only known foods and pictures', () => {
    for (const { lesson, s } of screens) {
      for (const f of foodsIn(s)) expect(FOOD_BY_ID.has(f), `${lesson}: ${f}`).toBe(true);
      for (const a of artIn(s)) expect(isKnownArt(a), `${lesson}: ${a}`).toBe(true);
    }
    for (const l of ALL_LESSONS) expect(isKnownArt(l.icon), l.icon).toBe(true);
    for (const r of ALL_REWARDS) expect(isKnownArt(r.sticker.art)).toBe(true);
  });
  it('keeps answers fair: one right answer when single, explanations for all', () => {
    for (const { lesson, s } of of('choose')) {
      expect(s.choices.filter((c) => c.correct).length, lesson).toBeGreaterThanOrEqual(1);
      if (!s.multi) expect(s.choices.filter((c) => c.correct), `${lesson} ${s.title}`).toHaveLength(1);
      if (s.predict) expect(s.reveal?.length ?? 0, s.title).toBeGreaterThan(30);
      else for (const c of s.choices) expect(c.why.length, c.label).toBeGreaterThan(10);
    }
    for (const { s } of of('sort')) for (const i of s.items) for (const b of i.bins) expect(s.bins.map((x) => x.id)).toContain(b);
  });
  it('unlocks lessons in order and opens the game after the last one', () => {
    const u = UNITS[0]!;
    expect(Object.values(lessonStates(u, new Set(), new Set()))).toEqual(u.lessons.map((_, i) => (i === 0 ? 'next' : 'locked')));
    expect(lessonStates(u, new Set([u.lessons[0]!.id]), new Set())[u.lessons[1]!.id]).toBe('next');
    expect(unlocksAfter('fuel-challenge')).toEqual(['build-a-plate']);
    expect(GAMES.map((g) => g.after)).toEqual(['fuel-challenge', 'move-challenge', 'color-challenge']);
    expect(findLesson('nope')).toBeNull();
  });
});

describe('facts match the USDA data, all units', () => {
  it('every chart names its real winner and shows at least two foods', () => {
    for (const { lesson, s } of of('chart')) {
      expect(s.foods.length, lesson).toBeGreaterThanOrEqual(2);
      const value = (f: string) => (s.basis === 'serving' ? amount(f, s.nutrient) : per100(f, s.nutrient));
      const winner = [...s.foods].sort((a, b) => value(b) - value(a))[0]!;
      expect(s.why.toLowerCase(), `${lesson} ${s.title}`).toContain(getFood(winner).name.toLowerCase().split(' ')[0]!);
    }
  });
  it('every number written in a chart or compare explanation is a real amount, rounded', () => {
    for (const { lesson, s } of [...of('chart'), ...of('compare')]) {
      const basis = s.kind === 'chart' && s.basis === '100g' ? per100 : amount;
      const values = s.foods.flatMap((f) => [basis(f, s.nutrient), amount(f, s.nutrient), per100(f, s.nutrient)]);
      for (const m of s.why.matchAll(/(d[d,]*(?:.d+)?) (grams|milligrams|micrograms)/g)) {
        const n = Number(m[1]!.replace(/,/g, ''));
        expect(values.some((v) => Math.abs(v - n) <= 0.5 + v * 0.01), `${lesson}: ${m[0]}`).toBe(true);
      }
    }
  });
  it('every sort by amount follows the data', () => {
    for (const { lesson, s } of of('sort')) {
      if (!s.bins.some((b) => b.id === 'lots')) continue;
      for (const it of s.items) {
        if (it.bins[0] === 'lots') expect(amount(it.art, 'carbs'), `${lesson} ${it.art}`).toBeGreaterThanOrEqual(LOTS_OF_CARBS);
        else expect(amount(it.art, 'carbs'), `${lesson} ${it.art}`).toBeLessThanOrEqual(FEW_CARBS);
      }
    }
  });
  it('opens each unit only after the one before it is finished', () => {
    const [u1, u2] = UNITS;
    expect(Object.values(lessonStates(u2!, new Set(), new Set())).every((x) => x === 'locked')).toBe(true);
    const allU1 = new Set(u1!.lessons.map((l) => l.id));
    // finishing unit 1 isn't enough: its trophy has to be opened first
    expect(lessonStates(u2!, allU1, new Set())[u2!.lessons[0]!.id]).toBe('locked');
    expect(lessonStates(u2!, allU1, new Set(u1!.rewards.map((r) => r.id)))[u2!.lessons[0]!.id]).toBe('next');
    expect(UNITS.map((u) => u.rewards.length)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(38);
    expect(ALL_LESSONS.length).toBeLessThanOrEqual(48);
  });
  it('keeps the lesson after a chest locked until the chest is opened', () => {
    for (const u of UNITS)
      for (const r of u.rewards) {
        const i = u.lessons.findIndex((l) => l.id === r.after);
        const after = u.lessons[i + 1];
        if (!after) continue;
        const done = new Set(ALL_LESSONS.slice(0, ALL_LESSONS.indexOf(u.lessons[i]!) + 1).map((l) => l.id));
        const claimed = new Set(ALL_REWARDS.filter((x) => x.id !== r.id).map((x) => x.id));
        expect(lessonStates(u, done, claimed)[after.id], `${r.id} not opened`).toBe('locked');
        expect(lessonStates(u, done, new Set([...claimed, r.id]))[after.id], `${r.id} opened`).toBe('next');
      }
  });
  it('comparison winners are clear', () => {
    for (const { lesson, s } of of('compare')) {
      const [a, b] = s.foods.map((f) => amount(f, s.nutrient));
      expect(Math.max(a!, b!), lesson).toBeGreaterThanOrEqual(Math.min(a!, b!) * 2);
      const winner = a! > b! ? s.foods[0] : s.foods[1];
      expect(s.why.toLowerCase(), lesson).toContain(getFood(winner).name.toLowerCase().split(' ')[0]!);
    }
  });
  it('detective rounds have some, but not all, right answers', () => {
    for (const { lesson, s } of of('detect')) {
      const right = s.foods.filter((f) => s.jobs.every((j) => helps(f, j)));
      expect(right.length, lesson).toBeGreaterThanOrEqual(2);
      expect(right.length, lesson).toBeLessThan(s.foods.length);
    }
    expect(of('detect')[0]!.s.foods.filter((f) => helps(f, 'bone')).sort()).toEqual(['cheese', 'milk', 'soy-drink', 'yogurt']);
  });
  it('the carb sort and carb choices follow the amounts', () => {
    const sort = of('sort').find((x) => x.s.bins.some((b) => b.id === 'lots'))!.s;
    for (const it of sort.items) {
      const id = it.art;
      if (it.bins[0] === 'lots') expect(amount(id, 'carbs'), id).toBeGreaterThanOrEqual(LOTS_OF_CARBS);
      else expect(amount(id, 'carbs'), id).toBeLessThanOrEqual(FEW_CARBS);
    }
    const hike = of('choose').find((x) => x.s.title.includes('hike'))!.s;
    for (const c of hike.choices) expect(amount(c.art!, 'carbs') >= LOTS_OF_CARBS, c.label).toBe(c.correct);
  });
  it('the protein choices follow the amounts', () => {
    const snack = of('choose').find((x) => x.s.title === 'Snack time!')?.s;
    if (!snack) return;
    for (const c of snack.choices) expect(amount(c.art!, 'protein') >= LOTS_OF_PROTEIN, c.label).toBe(c.correct);
  });
  it('the job comparison shows a real difference', () => {
    for (const { s } of of('jobs')) expect(helpersOf(s.foods[0]).length).not.toBe(helpersOf(s.foods[1]).length);

  });
  it('body map food examples really help with what they show', () => {
    const job: Record<string, (typeof HELPERS)[number]['id']> = { eyes: 'skin', muscles: 'grow', bones: 'bone', knee: 'skin', tummy: 'tummy' };
    for (const { s } of of('body')) for (const spot of s.spots) if (spot.foods && job[spot.part]) for (const f of spot.foods) expect(helps(f, job[spot.part]!), `${spot.label} ${f}`).toBe(true);
  });
  it('the plate puts every example in its own group', () => {
    for (const { s } of of('plate-groups')) for (const [g, info] of Object.entries(s.groups)) for (const f of info.foods) expect(getFood(f).groups, f).toContain(g);
  });
});

describe('Misconception Engine tags', () => {
  it('every misconception is tested by at least one question, and every tag is real', () => {
    const tested = new Set<string>();
    for (const { s } of screens) {
      if ('tests' in s) for (const m of s.tests ?? []) tested.add(m);
      if (s.kind === 'choose') for (const c of s.choices) if (c.mis) tested.add(c.mis);
    }
    for (const m of MISCONCEPTIONS) expect(tested.has(m.id), m.id).toBe(true);
    for (const id of tested) expect(MISCONCEPTIONS.some((m) => m.id === id), id).toBe(true);
  });
  it('a wrong answer tagged with a misconception is never marked correct', () => {
    for (const { lesson, s } of of('choose')) for (const c of s.choices) if (c.mis) expect(c.correct, `${lesson} ${c.label}`).toBe(false);
  });
});

describe('registry', () => {
  it('lists every lesson, sticker, reward and level, with no repeats', () => {
    for (const list of Object.values(REGISTRY)) expect(new Set(list).size).toBe(list.length);
    for (const l of ALL_LESSONS) {
      expect(REGISTRY.lessons).toContain(l.id);
      expect(REGISTRY.stickers).toContain(`sticker-${l.id}`);
    }
    for (const r of ALL_REWARDS) {
      expect(REGISTRY.rewards).toContain(r.id);
      expect(REGISTRY.stickers).toContain(r.sticker.id);
    }
    for (const l of LEVELS) expect(REGISTRY.levels).toContain(l.id);
  });
});

const sourceFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sourceFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]));

describe('whole project', () => {
  const files = sourceFiles(src).filter((f) => /\.(ts|tsx|css)$/.test(f) && !f.includes(`${path.sep}test${path.sep}`));
  const read = (f: string) => fs.readFileSync(f, 'utf8');
  // The Highly processed foods lesson names some of these words on purpose, to explain calories and to question the
  // label "junk food" (the Project Director's decision, 27 November 2026). Everything else must avoid them.
  const PROCESSED = ['fuel-processed', 'fuel-calories'];
  const childText = JSON.stringify([UNITS.map((u) => ({ ...u, lessons: u.lessons.filter((l) => !PROCESSED.includes(l.id)) })), LEVELS, FOODS.map((f) => f.blurb), HELPERS.map((h) => h.line)]);
  const processedText = JSON.stringify(UNITS.flatMap((u) => u.lessons).filter((l) => PROCESSED.includes(l.id)));

  it('never moralizes about food in anything a child reads', () => {
    expect(childText.replace(/Healthy Eating Plate/g, '')).not.toMatch(/\b(healthy|unhealthy|junk|bad food|good food|guilt|skinny|thin|weight loss|diet|calorie|calories|clean eating|cheat|naughty|superfood)\b/i);
    expect(processedText.length).toBeGreaterThan(100);
    expect(processedText).not.toMatch(/\b(bad food|good food|guilt|skinny|thin|weight loss|diet|clean eating|cheat|naughty|superfood)\b/i);
  });
  it('has the product name in one place only', () => {
    expect(files.filter((f) => /MunchLabs/.test(read(f)) && !f.endsWith(`brand${path.sep}brand.ts`))).toEqual([]);
  });
  it('makes no network requests of its own and loads nothing from other sites', () => {
    for (const f of files) expect(read(f), f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|new Image\(/);
    // Citation data only (sources' addresses, never fetched): the app's own sources, USDA ids, and Nourish's knowledge explainers.
    for (const f of files.filter((x) => !x.endsWith('sources.ts') && !x.endsWith('usda.generated.ts') && !x.endsWith(path.join('nourish', 'engine', 'data', 'knowledge.ts')))) expect(read(f).replace(/http:\/\/www\.w3\.org\/2000\/svg/g, ''), f).not.toMatch(/https?:\/\//);
  });
  it('does not inject raw HTML or run text as code', () => {
    for (const f of files) expect(read(f), f).not.toMatch(/dangerouslySetInnerHTML|\beval\(|new Function|innerHTML/);
  });
  it('turns motion off when asked', () => {
    expect(read(path.join(src, 'styles', 'base.css'))).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation-duration: 0\.01ms !important/);
  });
  it('every source has an address and an access date', () => {
    for (const s of Object.values(SOURCES)) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.accessed).toMatch(/^\d{4}-\d\d-\d\d$/);
    }
  });
});

describe('narration clips and quick checks', () => {
  it('every narrated sentence has a clip, and no clip is left over', async () => {
    const fs = await import('node:fs');
    const { narrationTexts } = await import('../narration/texts');
    const keys = new Set(narrationTexts().map((t) => t.key));
    const files = fs.readdirSync('public/narration').filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
    expect([...keys].filter((k) => !files.includes(k))).toEqual([]);
    expect(files.filter((f) => !keys.has(f))).toEqual([]);
    for (const f of files) expect(fs.statSync(`public/narration/${f}.mp3`).size).toBeGreaterThan(1500);
    // The player finds clips through the manifest.
    expect(new Set(JSON.parse(fs.readFileSync('public/narration/manifest.json', 'utf8')).clips)).toEqual(keys);
  });
  it('every sentence Chef Rosa says has a clip in her voice, and no clip is left over', async () => {
    const fs = await import('node:fs');
    const { rosaTexts } = await import('../narration/rosaTexts');
    const keys = new Set(rosaTexts().map((t) => t.key));
    const files = fs.readdirSync('public/rosa').filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
    expect([...keys].filter((k) => !files.includes(k))).toEqual([]);
    expect(files.filter((f) => !keys.has(f))).toEqual([]);
    for (const f of files) expect(fs.statSync(`public/rosa/${f}.mp3`).size).toBeGreaterThan(1000);
    const manifest = JSON.parse(fs.readFileSync('public/rosa/manifest.json', 'utf8'));
    expect(manifest.voice).toBe('bf_isabella');
    expect(new Set(manifest.clips)).toEqual(keys);
  });
  it('a quick check is one new diagnostic question that can reveal its misconception', async () => {
    const { checkLesson, PRACTICE_IDS } = await import('../learn/practice');
    for (const id of PRACTICE_IDS) {
      const l = checkLesson(id);
      expect(l.screens).toHaveLength(1);
      expect(checkLesson(id)).toBe(l);
      const sc = l.screens[0] as { choices?: { mis?: string }[] };
      expect(sc.choices?.some((c) => c.mis === id), id).toBe(true);
    }
  });
});

describe('code splitting', () => {
  it('every game loads only when opened', async () => {
    const fs = await import('node:fs');
    const src = fs.readFileSync('src/games/games.ts', 'utf8');
    expect(src.match(/lazy\(\(\) => import\(/g)).toHaveLength(3);
    expect(src).not.toMatch(/^import .* from '\.\/(cafe|blaster|grocery)\//m);
  });
});

describe('answer choices', () => {
  it('never use the padlock picture, which means "locked" in the app and would give wrong answers away', async () => {
    const fs = await import('node:fs');
    for (const f of fs.readdirSync('src/learn').filter((x) => /^(unit\d|practice)\.ts$/.test(x))) expect(fs.readFileSync(`src/learn/${f}`, 'utf8'), f).not.toMatch(/art: 'lock'/);
  });
});

describe('choice order', () => {
  it('the right answer is not usually in the same place', async () => {
    const { UNITS } = await import('../learn/units');
    const { practiceLesson, PRACTICE_IDS } = await import('../learn/practice');
    const { choiceOrder } = await import('../learn/screens');
    let first = 0;
    let total = 0;
    for (const l of [...UNITS.flatMap((u) => u.lessons), ...PRACTICE_IDS.map(practiceLesson)])
      for (const s of l.screens)
        if (s.kind === 'choose' && !s.multi && s.choices.length === 2) {
          total++;
          if (s.choices[choiceOrder(s.title, 2)[0]!]!.correct) first++;
        }
    expect(total).toBeGreaterThan(50);
    expect(first / total).toBeGreaterThan(0.35);
    expect(first / total).toBeLessThan(0.65);
  });
});
