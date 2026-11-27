import { emptyLearner, sanitizeLearner, type LearnerModel } from '../learn/learner';

/** The shape of saved progress, plus safe reading of anything that might be in storage. */
export const LATEST = 3;

export interface GameProgress {
  /** Best stars (1 to 3) for each finished level. */
  levels: Record<string, number>;
}
export interface Progress {
  version: number;
  /** Goes up on every reset, so a reset in one tab is not undone by another. */
  epoch: number;
  /** Lesson id -> how many times it has been finished. */
  lessons: Record<string, number>;
  stickers: string[];
  /** Reward stops that have been opened. */
  rewards: string[];
  unlockedGames: string[];
  games: Record<string, GameProgress>;
  lastLesson: string | null;
  settings: { readAloud: boolean; sound: boolean };
  /** Experience points from lessons and games. Only ever goes up. Not a measure of understanding. */
  xp: number;
  /** The Misconception Engine's local learner model. Never leaves this browser and is not in restore codes. */
  learner: LearnerModel;
  /** Milestone 1 progress, kept as it was in case it is ever needed. Not shown. */
  legacy?: Record<string, unknown>;
}

export const emptyProgress = (epoch = 0): Progress => ({
  version: LATEST,
  epoch,
  lessons: {},
  stickers: [],
  rewards: [],
  unlockedGames: [],
  games: {},
  lastLesson: null,
  settings: { readAloud: false, sound: true },
  xp: 0,
  learner: emptyLearner(),
});
export const emptyGame = (): GameProgress => ({ levels: {} });

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const ID = /^[a-z0-9:-]{1,60}$/;
const ids = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ID.test(x)))].slice(0, 500) : []);
const count = (v: unknown, max = 1e6): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);
const entries = (v: unknown): [string, unknown][] => (isObj(v) ? Object.entries(v).filter(([k]) => ID.test(k)).slice(0, 200) : []);

/** Keeps every valid part and drops the rest. Unknown ids are kept: a newer version may know them. */
export function sanitize(raw: unknown): Progress {
  const p = emptyProgress();
  if (!isObj(raw)) return p;
  p.epoch = count(raw.epoch);
  for (const [id, n] of entries(raw.lessons)) if (count(n) > 0) p.lessons[id] = count(n, 9999);
  p.stickers = ids(raw.stickers);
  p.rewards = ids(raw.rewards);
  p.unlockedGames = ids(raw.unlockedGames);
  for (const [id, g] of entries(raw.games)) {
    if (!isObj(g)) continue;
    const levels: Record<string, number> = {};
    for (const [lv, stars] of entries(g.levels)) if (count(stars) > 0) levels[lv] = count(stars, 3);
    p.games[id] = { levels };
  }
  p.lastLesson = typeof raw.lastLesson === 'string' && ID.test(raw.lastLesson) ? raw.lastLesson : null;
  if (isObj(raw.settings)) {
    p.settings.readAloud = raw.settings.readAloud === true;
    p.settings.sound = raw.settings.sound !== false;
  }
  p.xp = count(raw.xp, 1e7);
  p.learner = sanitizeLearner(raw.learner);
  if (isObj(raw.legacy)) p.legacy = raw.legacy;
  return p;
}

const union = (a: readonly string[], b: readonly string[]) => [...new Set([...a, ...b])];

/** Combines two saves. Nothing either one had earned is ever lost. */
export function merge(a: Progress, b: Progress): Progress {
  const lessons = { ...a.lessons };
  for (const [id, n] of Object.entries(b.lessons)) lessons[id] = Math.max(lessons[id] ?? 0, n);
  const games: Record<string, GameProgress> = {};
  for (const id of union(Object.keys(a.games), Object.keys(b.games))) {
    const levels = { ...(a.games[id]?.levels ?? {}) };
    for (const [lv, s] of Object.entries(b.games[id]?.levels ?? {})) levels[lv] = Math.max(levels[lv] ?? 0, s);
    games[id] = { levels };
  }
  return {
    ...a,
    version: LATEST,
    epoch: Math.max(a.epoch, b.epoch),
    lessons,
    stickers: union(a.stickers, b.stickers),
    rewards: union(a.rewards, b.rewards),
    unlockedGames: union(a.unlockedGames, b.unlockedGames),
    games,
    lastLesson: b.lastLesson ?? a.lastLesson,
    settings: { ...a.settings },
    xp: Math.max(a.xp, b.xp),
    // The model with more evidence wins; models are not averaged.
    learner: evidence(b.learner) > evidence(a.learner) ? b.learner : a.learner,
    legacy: a.legacy ?? b.legacy,
  };
}

const evidence = (l: LearnerModel) => Object.values(l.concepts).reduce((n, c) => n + (c?.n ?? 0), 0);

export type Migration = (old: Record<string, unknown>) => Record<string, unknown>;

/** MIGRATIONS[n] turns a version n save into version n + 1. Add one whenever LATEST goes up. */
export const MIGRATIONS: Record<number, Migration> = {
  /**
   * Milestone 1 -> 2A. The chapter became a unit of new lessons, and Build a Plate became a new game, so old
   * lesson and mission progress does not map onto anything new. Games already unlocked stay unlocked, the
   * reading setting is kept, and the old records are stored untouched under `legacy`.
   */
  1: (old) => ({
    version: 2,
    epoch: old.epoch,
    unlockedGames: old.unlockedGames,
    settings: { readAloud: isObj(old.settings) && old.settings.readAloud === true, sound: true },
    legacy: { chapters: old.chapters, games: old.games, currentChapter: old.currentChapter },
  }),
  /**
   * 2B -> 2C. Everything is kept. XP starts from what was already done (see `xp.ts` for the amounts), so
   * nobody starts at level 1 after finishing lessons; the learner model starts empty.
   */
  2: (old) => {
    const lessons = isObj(old.lessons) ? Object.keys(old.lessons).length : 0;
    const levels = isObj(old.games) ? Object.values(old.games).reduce((n: number, g) => n + (isObj(g) && isObj(g.levels) ? Object.keys(g.levels).length : 0), 0) : 0;
    return { ...old, version: 3, xp: lessons * 20 + levels * 10, learner: emptyLearner() };
  },
};

export type LoadResult = { status: 'new' | 'ok' | 'migrated' | 'broken' | 'newer'; progress: Progress };

/** Brings any version of a save up to date. `null` if a step is missing or fails. */
export function upgrade(raw: Obj, migrations: Record<number, Migration> = MIGRATIONS, latest: number = LATEST): Obj | null {
  let current = raw;
  for (let v = current.version as number; v < latest; v++) {
    const step = migrations[v];
    if (!step) return null;
    try {
      current = { ...step(current), version: v + 1 };
    } catch {
      return null;
    }
  }
  return current;
}

export function parseSave(text: string | null, migrations: Record<number, Migration> = MIGRATIONS, latest: number = LATEST): LoadResult {
  if (text === null) return { status: 'new', progress: emptyProgress() };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { status: 'broken', progress: emptyProgress() };
  }
  if (!isObj(raw) || typeof raw.version !== 'number' || !Number.isInteger(raw.version) || raw.version < 1) return { status: 'broken', progress: emptyProgress() };
  if (raw.version > latest) return { status: 'newer', progress: sanitize(raw) };
  const up = upgrade(raw, migrations, latest);
  if (!up) return { status: 'broken', progress: emptyProgress() };
  return { status: raw.version < latest ? 'migrated' : 'ok', progress: sanitize(up) };
}
