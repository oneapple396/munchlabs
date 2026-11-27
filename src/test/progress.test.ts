import { describe, expect, it, vi } from 'vitest';
import { RULES } from '../app/setup';
import { makeCode, makeFormat1Code, readCode } from '../progress/codes';
import { REGISTRY } from '../progress/registry';
import { emptyProgress, LATEST, merge, parseSave, sanitize, type Progress } from '../progress/schema';
import { ProgressStore, type StorageLike } from '../progress/store';
import { statusOf, toCheck } from '../learn/learner';

const KEY = 'k';
const memory = (start: Record<string, string> = {}) => {
  const data = { ...start };
  const s: StorageLike & { data: Record<string, string> } = { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
  return s;
};
const make = (s: StorageLike | null) => new ProgressStore(s, RULES, KEY);
const v1Save = { version: 1, epoch: 0, currentChapter: 'fuel-up', chapters: { 'fuel-up': { position: 6, furthest: 6, completed: true, finds: ['day:moon'] } }, unlockedGames: ['build-a-plate'], games: { 'build-a-plate': { missions: ['lunchbox'], ideas: ['quesadilla'] } }, settings: { readAloud: true } };

const rich = (): Progress => ({
  ...emptyProgress(),
  lessons: { 'fuel-why-eat': 2, 'fuel-groups': 1 },
  stickers: ['sticker-fuel-why-eat', 'sticker-fuel-groups', 'sticker-halfway'],
  rewards: ['fuel-chest'],
  unlockedGames: ['build-a-plate'],
  games: { 'build-a-plate': { levels: { 'cafe-1': 3, 'cafe-2': 1, 'cafe-8': 2 } } },
  lastLesson: 'fuel-groups',
});

describe('reading saves', () => {
  it('starts new when there is nothing saved', () => {
    expect(parseSave(null)).toEqual({ status: 'new', progress: emptyProgress() });
  });
  it.each(['', '{', 'null', '[]', '"x"', '{"version":"1"}', '{"version":-1}', '{"version":0}', '{"version":1.5}', '{}'])('treats %j as unreadable without crashing', (text) => {
    expect(parseSave(text).status).toBe('broken');
  });
  it('keeps the valid parts of a damaged save', () => {
    const p = sanitize({ version: 2, lessons: { 'fuel-why-eat': 2, bad: 'x', 'fuel-groups': -1 }, stickers: ['sticker-a', 7, '<b>'], games: { 'build-a-plate': { levels: { 'cafe-1': 9, 'cafe-2': 'x' } } }, settings: { sound: false } });
    expect(p.lessons).toEqual({ 'fuel-why-eat': 2 });
    expect(p.stickers).toEqual(['sticker-a']);
    expect(p.games['build-a-plate']!.levels).toEqual({ 'cafe-1': 3 });
    expect(p.settings).toEqual({ readAloud: false, sound: false });
  });
});

describe('migration from Milestone 1', () => {
  it('keeps the unlocked game, the reading setting and the old records', () => {
    const r = parseSave(JSON.stringify(v1Save));
    expect(r.status).toBe('migrated');
    expect(r.progress.version).toBe(LATEST);
    expect(r.progress.unlockedGames).toEqual(['build-a-plate']);
    expect(r.progress.settings).toEqual({ readAloud: true, sound: true });
    expect(r.progress.legacy).toMatchObject({ chapters: v1Save.chapters, games: v1Save.games });
    expect(r.progress.lessons).toEqual({});
  });
  it('saves the upgrade and keeps a copy of the original', () => {
    const s = memory({ [KEY]: JSON.stringify(v1Save) });
    const store = make(s);
    expect(store.loadStatus).toBe('migrated');
    expect(JSON.parse(s.data[KEY]!).version).toBe(LATEST);
    expect(s.data[`${KEY}.before-v${LATEST}`]).toBe(JSON.stringify(v1Save));
    expect(make(s).get().unlockedGames).toEqual(['build-a-plate']);
  });
  it('a beta (v2) save keeps everything and starts XP from what was already done', () => {
    const v2 = { version: 2, epoch: 'e1', lessons: { 'fuel-why-eat': 1, 'fuel-journey': 2 }, stickers: ['sticker-fuel-why-eat'], rewards: {}, unlockedGames: ['build-a-plate'], games: { 'build-a-plate': { levels: { 'cafe-1': 3, 'cafe-2': 1 } } }, settings: { readAloud: false, sound: true } };
    const s = memory({ [KEY]: JSON.stringify(v2) });
    const p = make(s).get();
    expect(p.version).toBe(3);
    expect(p.xp).toBe(2 * 20 + 2 * 10);
    expect(p.lessons).toEqual(v2.lessons);
    // Kept, plus any sticker owed for a finished lesson.
    expect(p.stickers).toEqual(expect.arrayContaining(v2.stickers));
    expect(p.games['build-a-plate']?.levels).toEqual({ 'cafe-1': 3, 'cafe-2': 1 });
    expect(p.learner).toEqual({ concepts: {}, mis: {}, practiced: {} });
    expect(s.data[`${KEY}.before-v3`]).toBe(JSON.stringify(v2));
    expect(make(s).get().xp).toBe(60);
  });
  it('runs a chain of steps, and fails safely when one is missing or throws', () => {
    const steps = { 1: (o: Record<string, unknown>) => ({ ...o, a: 1 }), 2: (o: Record<string, unknown>) => ({ ...o, lastLesson: o.a === 1 ? 'fuel-groups' : null }) };
    expect(parseSave('{"version":1}', steps, 3).progress.lastLesson).toBe('fuel-groups');
    expect(parseSave('{"version":1}', {}, 2).status).toBe('broken');
    expect(parseSave('{"version":1}', { 1: () => { throw new Error('x'); } }, 2).status).toBe('broken');
  });
});

describe('store', () => {
  it('keeps the learner model, quick checks and practice after a reload', () => {
    const s = memory();
    const store = make(s);
    const o = { concept: 'protein-sources' as const, tests: ['protein-only-animals' as const], correct: false, chose: 'protein-only-animals' as const, options: 3 };
    store.observe(o);
    expect(toCheck(make(s).get().learner)).toContain('protein-only-animals');
    store.finishCheck('protein-only-animals');
    expect(store.get().xp).toBe(5);
    store.observe(o);
    const after = make(s).get();
    expect(toCheck(after.learner)).not.toContain('protein-only-animals');
    expect(statusOf(after.learner, 'protein-only-animals')).toBe('suspected');
    store.finishPractice('protein-only-animals');
    expect(make(s).get().learner.practiced['protein-only-animals']).toBe(1);
    expect(make(s).get().xp).toBe(store.get().xp);
  });
  it('a new player has nothing, and a lesson gives its sticker once', () => {
    const s = memory();
    const store = make(s);
    expect(store.get().unlockedGames).toEqual([]);
    expect(store.completeLesson('fuel-why-eat')).toEqual({ first: true, sticker: 'sticker-fuel-why-eat', unlocked: [], xp: 20, xpBefore: 0 });
    expect(store.completeLesson('fuel-why-eat')).toEqual({ first: false, sticker: null, unlocked: [], xp: 5, xpBefore: 20 });
    const again = make(s).get();
    expect(again.lessons['fuel-why-eat']).toBe(2);
    expect(again.stickers).toEqual(['sticker-fuel-why-eat']);
  });
  it('the last lesson of Unit 1 opens the game exactly once', () => {
    const store = make(memory());
    expect(store.completeLesson('fuel-challenge').unlocked).toEqual(['build-a-plate']);
    expect(store.completeLesson('fuel-challenge').unlocked).toEqual([]);
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
  });
  it('reward stops give their sticker once', () => {
    const store = make(memory());
    expect(store.claimReward('fuel-chest')).toBe('sticker-halfway');
    expect(store.claimReward('fuel-chest')).toBeNull();
    expect(store.get().stickers.filter((x) => x === 'sticker-halfway')).toHaveLength(1);
  });
  it('keeps only the best stars for a level', () => {
    const store = make(memory());
    expect(store.finishLevel('build-a-plate', 'cafe-1', 2)).toBe(true);
    expect(store.finishLevel('build-a-plate', 'cafe-1', 1)).toBe(false);
    expect(store.finishLevel('build-a-plate', 'cafe-1', 3)).toBe(true);
    expect(store.finishLevel('build-a-plate', 'cafe-1', 9)).toBe(false);
    expect(store.game('build-a-plate').levels).toEqual({ 'cafe-1': 3 });
  });
  it('gives back stickers and games owed for finished lessons', () => {
    const p = { ...emptyProgress(), lessons: { 'fuel-challenge': 1 }, rewards: ['fuel-chest'] };
    const got = make(memory({ [KEY]: JSON.stringify(p) })).get();
    expect(got.unlockedGames).toEqual(['build-a-plate']);
    expect(got.stickers.sort()).toEqual(['sticker-fuel-challenge', 'sticker-halfway']);
  });
  it('sets an unreadable save aside, and never overwrites a newer one', () => {
    const broken = memory({ [KEY]: '{oops' });
    make(broken).completeLesson('fuel-why-eat');
    expect(broken.data[`${KEY}.unreadable`]).toBe('{oops');
    const newer = JSON.stringify({ ...rich(), version: 99 });
    const s = memory({ [KEY]: newer });
    const store = make(s);
    expect(store.saving).toBe(false);
    store.completeLesson('fuel-carbs');
    expect(s.data[KEY]).toBe(newer);
  });
  it('keeps working when storage is missing or blocked', () => {
    expect(make(null).completeLesson('fuel-why-eat').first).toBe(true);
    const blocked = make({ getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } });
    expect(blocked.completeLesson('fuel-why-eat').first).toBe(true);
  });
  it('tells listeners, merges other tabs and lets a reset win', () => {
    const store = make(memory());
    const fn = vi.fn();
    store.subscribe(fn);
    store.completeLesson('fuel-carbs');
    expect(fn).toHaveBeenCalled();
    store.onOtherTab(JSON.stringify(rich()));
    expect(Object.keys(store.get().lessons).sort()).toEqual(['fuel-carbs', 'fuel-groups', 'fuel-why-eat']);
    store.onOtherTab(JSON.stringify(emptyProgress(1)));
    expect(store.get().lessons).toEqual({});
    store.onOtherTab(JSON.stringify(rich()));
    expect(store.get().lessons).toEqual({});
  });
});

describe('merge', () => {
  it('never loses anything either side earned', () => {
    const b: Progress = { ...emptyProgress(), lessons: { 'fuel-why-eat': 5, 'fuel-meal': 1 }, games: { 'build-a-plate': { levels: { 'cafe-1': 1, 'cafe-3': 2 } } } };
    for (const m of [merge(rich(), b), merge(b, rich())]) {
      expect(m.lessons).toEqual({ 'fuel-why-eat': 5, 'fuel-groups': 1, 'fuel-meal': 1 });
      expect(m.games['build-a-plate']!.levels).toEqual({ 'cafe-1': 3, 'cafe-2': 1, 'cafe-3': 2, 'cafe-8': 2 });
      expect(m.unlockedGames).toEqual(['build-a-plate']);
    }
  });
});

describe('restore codes', () => {
  it('bring back lessons, stickers, rewards, games and stars', () => {
    const r = readCode(makeCode(rich()));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(Object.keys(r.progress.lessons).sort()).toEqual(['fuel-groups', 'fuel-why-eat']);
    expect(r.progress.stickers).toEqual(rich().stickers);
    expect(r.progress.rewards).toEqual(['fuel-chest']);
    expect(r.progress.unlockedGames).toEqual(['build-a-plate']);
    expect(r.progress.games['build-a-plate']!.levels).toEqual(rich().games['build-a-plate']!.levels);
  });
  it('round-trip everything registered, and stay short', () => {
    const p = emptyProgress();
    REGISTRY.lessons.forEach((id) => (p.lessons[id] = 1));
    p.stickers = [...REGISTRY.stickers];
    p.rewards = [...REGISTRY.rewards];
    p.unlockedGames = [...REGISTRY.games];
    p.games['build-a-plate'] = { levels: Object.fromEntries(REGISTRY.levels.map((l, i) => [l, (i % 3) + 1])) };
    const code = makeCode(p);
    // Six units of lessons, stickers and rewards; lesson stickers are implied, so they cost nothing.
    expect(code.length).toBeLessThan(80);
    const r = readCode(code);
    expect(r.ok && r.progress.games).toEqual(p.games);
    expect(r.ok && r.progress.stickers).toEqual(p.stickers);
  });
  it('still restore Milestone 1 codes, keeping the game unlocked', () => {
    const r = readCode(makeFormat1Code({ chapters: { 'fuel-up': { completed: true, finds: ['day:moon'] } }, unlockedGames: ['build-a-plate'] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.unlockedGames).toEqual(['build-a-plate']);
    expect(r.progress.legacy).toMatchObject({ chapters: { 'fuel-up': { completed: true, finds: ['day:moon'] } } });
  });
  it('forgive lower case, spaces, a missing prefix and O/I/L mix-ups', () => {
    const code = makeCode(rich());
    expect(readCode(code.toLowerCase()).ok).toBe(true);
    expect(readCode(code.replace(/-/g, ' ')).ok).toBe(true);
    expect(readCode(code.replace('ML-', '')).ok).toBe(true);
    expect(readCode('ML-' + code.slice(3).replace(/0/g, 'O').replace(/1/g, 'l')).ok).toBe(true);
  });
  it('notice any single wrong character', () => {
    const code = makeCode(rich()).replace(/-/g, '').slice(2);
    for (let i = 0; i < code.length - 1; i++) {
      const wrong = code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1);
      expect(readCode(wrong).ok, `character ${i}`).toBe(false);
    }
  });
  it.each(['', '   ', 'hello', 'ML-', '<script>alert(1)</script>', '{"version":2}', 'U'.repeat(500), '💥'])('reject %j', (text) => {
    expect(readCode(text).ok).toBe(false);
  });
  it('work for a brand new player', () => {
    expect(readCode(makeCode(emptyProgress()))).toEqual({ ok: true, progress: emptyProgress() });
  });
  it('hold only known ids', () => {
    const odd = { ...emptyProgress(), lessons: { 'my-name-is-sam': 1 }, stickers: ['sticker-sam'] };
    expect(JSON.stringify(readCode(makeCode(odd)))).not.toContain('sam');
  });
});
