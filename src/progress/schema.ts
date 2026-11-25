/** The shape of saved progress, plus safe reading of anything that might be in storage. */
export const LATEST = 1;

export interface ChapterProgress {
  position: number;
  furthest: number;
  completed: boolean;
  finds: string[];
}
export interface GameProgress {
  missions: string[];
  ideas: string[];
}
export interface Progress {
  version: number;
  /** Goes up on every reset, so a reset in one tab is not undone by another. */
  epoch: number;
  currentChapter: string | null;
  chapters: Record<string, ChapterProgress>;
  unlockedGames: string[];
  games: Record<string, GameProgress>;
  settings: { readAloud: boolean };
}

export const emptyProgress = (epoch = 0): Progress => ({
  version: LATEST,
  epoch,
  currentChapter: null,
  chapters: {},
  unlockedGames: [],
  games: {},
  settings: { readAloud: false },
});
export const emptyChapter = (): ChapterProgress => ({ position: 0, furthest: 0, completed: false, finds: [] });
export const emptyGame = (): GameProgress => ({ missions: [], ideas: [] });

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const ID = /^[a-z0-9:-]{1,60}$/;
const ids = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ID.test(x)))].slice(0, 500) : []);
const count = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1e6 ? v : 0);
const entries = (v: unknown): [string, unknown][] => (isObj(v) ? Object.entries(v).filter(([k]) => ID.test(k)).slice(0, 100) : []);

/** Keeps every valid part and drops the rest. Unknown ids are kept: a newer version may know them. */
export function sanitize(raw: unknown): Progress {
  const p = emptyProgress();
  if (!isObj(raw)) return p;
  p.epoch = count(raw.epoch);
  p.currentChapter = typeof raw.currentChapter === 'string' && ID.test(raw.currentChapter) ? raw.currentChapter : null;
  for (const [id, c] of entries(raw.chapters)) {
    if (!isObj(c)) continue;
    const position = Math.min(count(c.position), 200);
    p.chapters[id] = { position, furthest: Math.max(position, Math.min(count(c.furthest), 200)), completed: c.completed === true, finds: ids(c.finds) };
  }
  p.unlockedGames = ids(raw.unlockedGames);
  for (const [id, g] of entries(raw.games)) if (isObj(g)) p.games[id] = { missions: ids(g.missions), ideas: ids(g.ideas) };
  p.settings.readAloud = isObj(raw.settings) && raw.settings.readAloud === true;
  return p;
}

const union = (a: readonly string[], b: readonly string[]) => [...new Set([...a, ...b])];

/** Combines two saves. Nothing either one had earned is ever lost. */
export function merge(a: Progress, b: Progress): Progress {
  const out: Progress = {
    ...a,
    version: LATEST,
    epoch: Math.max(a.epoch, b.epoch),
    currentChapter: b.currentChapter ?? a.currentChapter,
    chapters: {},
    games: {},
    unlockedGames: union(a.unlockedGames, b.unlockedGames),
    settings: { ...a.settings },
  };
  for (const id of union(Object.keys(a.chapters), Object.keys(b.chapters))) {
    const x = a.chapters[id] ?? emptyChapter();
    const y = b.chapters[id] ?? emptyChapter();
    out.chapters[id] = {
      position: b.chapters[id] ? y.position : x.position,
      furthest: Math.max(x.furthest, y.furthest),
      completed: x.completed || y.completed,
      finds: union(x.finds, y.finds),
    };
  }
  for (const id of union(Object.keys(a.games), Object.keys(b.games))) {
    const x = a.games[id] ?? emptyGame();
    const y = b.games[id] ?? emptyGame();
    out.games[id] = { missions: union(x.missions, y.missions), ideas: union(x.ideas, y.ideas) };
  }
  return out;
}

export type Migration = (old: Record<string, unknown>) => Record<string, unknown>;
/** MIGRATIONS[n] turns a version n save into version n + 1. Add one whenever LATEST goes up. */
export const MIGRATIONS: Record<number, Migration> = {};

export type LoadResult = { status: 'new' | 'ok' | 'migrated' | 'broken' | 'newer'; progress: Progress };

export function parseSave(text: string | null, migrations: Record<number, Migration> = MIGRATIONS, latest: number = LATEST): LoadResult {
  if (text === null) return { status: 'new', progress: emptyProgress() };
  try {
    let raw: unknown = JSON.parse(text);
    if (!isObj(raw) || typeof raw.version !== 'number' || !Number.isInteger(raw.version) || raw.version < 1) return { status: 'broken', progress: emptyProgress() };
    if (raw.version > latest) return { status: 'newer', progress: sanitize(raw) };
    let migrated = false;
    for (let v = raw.version; v < latest; v++) {
      const step = migrations[v];
      if (!step) return { status: 'broken', progress: emptyProgress() };
      raw = { ...step(raw as Obj), version: v + 1 };
      migrated = true;
    }
    return { status: migrated ? 'migrated' : 'ok', progress: sanitize(raw) };
  } catch {
    return { status: 'broken', progress: emptyProgress() };
  }
}
