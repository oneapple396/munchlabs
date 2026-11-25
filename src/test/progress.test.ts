import { describe, expect, it, vi } from 'vitest';
import { makeCode, readCode } from '../progress/codes';
import { REGISTRY } from '../progress/registry';
import { emptyProgress, merge, parseSave, sanitize, type Progress } from '../progress/schema';
import { ProgressStore, UNLOCKS, type StorageLike } from '../progress/store';

const KEY = 'k';
const memory = (start: Record<string, string> = {}) => {
  const data = { ...start };
  const s: StorageLike & { data: Record<string, string> } = { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
  return s;
};
const make = (s: StorageLike | null) => new ProgressStore(s, UNLOCKS, KEY);

const rich = (): Progress => ({
  ...emptyProgress(),
  currentChapter: 'fuel-up',
  chapters: { 'fuel-up': { position: 3, furthest: 6, completed: true, finds: ['day:heart', 'wonder:rainbow'] } },
  unlockedGames: ['build-a-plate'],
  games: { 'build-a-plate': { missions: ['first-picnic', 'lunchbox'], ideas: ['rice-and-beans', 'trail-mix'] } },
});

describe('reading saves', () => {
  it('starts new when there is nothing saved', () => {
    expect(parseSave(null)).toEqual({ status: 'new', progress: emptyProgress() });
  });
  it.each(['', '{', 'null', '[]', '"x"', '{"version":"1"}', '{"version":-1}', '{"version":0}', '{"version":1.5}', '{}'])('treats %j as unreadable without crashing', (text) => {
    const r = parseSave(text);
    expect(r.status).toBe('broken');
    expect(r.progress.unlockedGames).toEqual([]);
  });
  it('keeps the valid parts of a partly damaged save', () => {
    const p = sanitize({ version: 1, chapters: { 'fuel-up': { position: 'x', furthest: 4, completed: true, finds: ['day:heart', 7, '<b>'] }, bad: 3 }, unlockedGames: ['build-a-plate', null], games: { 'build-a-plate': { missions: 'no', ideas: ['quesadilla'] } } });
    expect(p.chapters['fuel-up']).toEqual({ position: 0, furthest: 4, completed: true, finds: ['day:heart'] });
    expect(p.chapters.bad).toBeUndefined();
    expect(p.unlockedGames).toEqual(['build-a-plate']);
    expect(p.games['build-a-plate']).toEqual({ missions: [], ideas: ['quesadilla'] });
  });
  it('keeps ids it does not know yet', () => {
    expect(sanitize({ unlockedGames: ['snack-blaster'] }).unlockedGames).toEqual(['snack-blaster']);
  });
});

describe('migrations', () => {
  const steps = {
    1: (o: Record<string, unknown>) => ({ ...o, unlockedGames: (o as { arcade: string[] }).arcade }),
    2: (o: Record<string, unknown>) => ({ ...o, currentChapter: 'fuel-up' }),
  };
  it('runs every step in order and keeps progress', () => {
    const r = parseSave(JSON.stringify({ version: 1, arcade: ['build-a-plate'] }), steps, 3);
    expect(r.status).toBe('migrated');
    expect(r.progress.unlockedGames).toEqual(['build-a-plate']);
    expect(r.progress.currentChapter).toBe('fuel-up');
  });
  it('reports a missing step or a step that throws as unreadable', () => {
    expect(parseSave('{"version":1}', {}, 2).status).toBe('broken');
    expect(parseSave('{"version":1}', { 1: () => { throw new Error('x'); } }, 2).status).toBe('broken');
  });
});

describe('store', () => {
  it('starts with no games and unlocks Build a Plate exactly once', () => {
    const s = memory();
    const store = make(s);
    expect(store.get().unlockedGames).toEqual([]);
    expect(store.completeChapter('fuel-up')).toEqual(['build-a-plate']);
    expect(store.completeChapter('fuel-up')).toEqual([]);
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
    expect(make(s).get().unlockedGames).toEqual(['build-a-plate']);
    expect(make(s).completeChapter('fuel-up')).toEqual([]);
  });
  it('remembers position, furthest scene, finds and missions after reopening', () => {
    const s = memory();
    const store = make(s);
    store.setPosition('fuel-up', 4);
    store.setPosition('fuel-up', 1);
    expect(store.addFind('fuel-up', 'day:heart')).toBe(true);
    expect(store.addFind('fuel-up', 'day:heart')).toBe(false);
    expect(store.completeMission('build-a-plate', 'lunchbox')).toBe(true);
    expect(store.completeMission('build-a-plate', 'lunchbox')).toBe(false);
    const again = make(s).get();
    expect(again.chapters['fuel-up']).toMatchObject({ position: 1, furthest: 4, finds: ['day:heart'] });
    expect(again.games['build-a-plate']!.missions).toEqual(['lunchbox']);
  });
  it('gives back a game owed for a finished chapter', () => {
    const p = { ...rich(), unlockedGames: [] };
    expect(make(memory({ [KEY]: JSON.stringify(p) })).get().unlockedGames).toEqual(['build-a-plate']);
  });
  it('sets an unreadable save aside instead of destroying it', () => {
    const s = memory({ [KEY]: '{oops' });
    const store = make(s);
    expect(store.loadStatus).toBe('broken');
    store.setPosition('fuel-up', 1);
    expect(s.data[`${KEY}.unreadable`]).toBe('{oops');
    expect(JSON.parse(s.data[KEY]!).version).toBe(1);
  });
  it('never overwrites a save from a newer version', () => {
    const text = JSON.stringify({ ...rich(), version: 99 });
    const s = memory({ [KEY]: text });
    const store = make(s);
    expect(store.saving).toBe(false);
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
    store.addFind('fuel-up', 'day:ball');
    expect(s.data[KEY]).toBe(text);
  });
  it('keeps working when storage is missing, blocked or full', () => {
    expect(make(null).completeChapter('fuel-up')).toEqual(['build-a-plate']);
    const blocked = make({ getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } });
    expect(blocked.completeChapter('fuel-up')).toEqual(['build-a-plate']);
    expect(blocked.saving).toBe(false);
  });
  it('tells listeners about changes', () => {
    const store = make(memory());
    const fn = vi.fn();
    const off = store.subscribe(fn);
    store.setPosition('fuel-up', 1);
    off();
    store.setPosition('fuel-up', 2);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('merges other tabs, and lets a reset win', () => {
    const store = make(memory());
    store.addFind('fuel-up', 'day:ball');
    store.onOtherTab(JSON.stringify(rich()));
    expect(store.get().chapters['fuel-up']!.finds.sort()).toEqual(['day:ball', 'day:heart', 'wonder:rainbow']);
    store.onOtherTab(JSON.stringify(emptyProgress(1)));
    expect(store.get().unlockedGames).toEqual([]);
    store.onOtherTab(JSON.stringify(rich()));
    expect(store.get().unlockedGames).toEqual([]);
    store.onOtherTab('{bad');
    expect(store.get().epoch).toBe(1);
  });
  it('resets only when asked', () => {
    const store = make(memory({ [KEY]: JSON.stringify(rich()) }));
    store.reset();
    expect(store.get()).toEqual(emptyProgress(1));
  });
});

describe('merge', () => {
  it('never loses anything either side earned', () => {
    const a = rich();
    const b: Progress = { ...emptyProgress(), chapters: { 'fuel-up': { position: 1, furthest: 1, completed: false, finds: ['day:moon'] } }, games: { 'build-a-plate': { missions: ['explorer-plate'], ideas: [] } } };
    for (const m of [merge(a, b), merge(b, a)]) {
      expect(m.chapters['fuel-up']!.completed).toBe(true);
      expect(m.chapters['fuel-up']!.furthest).toBe(6);
      expect(m.chapters['fuel-up']!.finds).toHaveLength(3);
      expect(m.games['build-a-plate']!.missions).toHaveLength(3);
      expect(m.unlockedGames).toEqual(['build-a-plate']);
    }
  });
});

describe('restore codes', () => {
  it('brings everything back', () => {
    const r = readCode(makeCode(rich()));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress).toEqual({ ...rich(), settings: { readAloud: false } });
  });
  it('round-trips every registered thing at once', () => {
    const p = emptyProgress();
    p.chapters['fuel-up'] = { position: 6, furthest: 6, completed: true, finds: [...REGISTRY.finds] };
    p.unlockedGames = [...REGISTRY.games];
    p.games['build-a-plate'] = { missions: [...REGISTRY.missions], ideas: [...REGISTRY.ideas] };
    const r = readCode(makeCode(p));
    expect(r.ok && r.progress.games).toEqual(p.games);
    expect(r.ok && r.progress.unlockedGames).toEqual(p.unlockedGames);
    expect(r.ok && r.progress.chapters['fuel-up']!.finds).toEqual(p.chapters['fuel-up'].finds);
    expect(makeCode(p).length).toBeLessThan(90);
  });
  it('accepts lower case, spaces, no prefix, and O/I/L mix-ups', () => {
    const code = makeCode(rich());
    expect(readCode(code.toLowerCase()).ok).toBe(true);
    expect(readCode(`  ${code.replace(/-/g, ' ')} `).ok).toBe(true);
    expect(readCode(code.replace('ML-', '')).ok).toBe(true);
    expect(readCode('ML-' + code.slice(3).replace(/0/g, 'O').replace(/1/g, 'l')).ok).toBe(true);
  });
  it('works for a brand new player', () => {
    expect(readCode(makeCode(emptyProgress()))).toEqual({ ok: true, progress: emptyProgress() });
  });
  it('notices any single wrong character', () => {
    const code = makeCode(rich()).replace(/-/g, '').slice(2);
    for (let i = 0; i < code.length - 1; i++) {
      const wrong = code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1);
      expect(readCode(wrong).ok, `character ${i}`).toBe(false);
    }
  });
  it.each(['', '   ', '---', 'hello', 'ML-', '<script>alert(1)</script>', '{"version":1}', 'U'.repeat(500), '💥'])('rejects %j', (text) => {
    expect(readCode(text).ok).toBe(false);
  });
  it('holds only known ids, never free text', () => {
    const odd: Progress = { ...rich(), chapters: { 'fuel-up': { position: 0, furthest: 0, completed: false, finds: ['my-name-is-sam'] } } };
    const r = readCode(makeCode(odd));
    expect(JSON.stringify(r)).not.toContain('sam');
  });
  it('adds to existing progress when restored', () => {
    const store = make(memory());
    store.addFind('fuel-up', 'day:kite');
    const r = readCode(makeCode(rich()));
    if (r.ok) store.restore(r.progress);
    expect(store.get().chapters['fuel-up']!.finds).toContain('day:kite');
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
  });
});
