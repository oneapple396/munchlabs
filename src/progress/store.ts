import { useSyncExternalStore } from 'react';
import { BRAND } from '../brand/brand';
import { emptyChapter, emptyGame, emptyProgress, merge, parseSave, type ChapterProgress, type GameProgress, type LoadResult, type Progress } from './schema';

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

/** chapter id -> games its completion unlocks */
export type Unlocks = Record<string, readonly string[]>;

export class ProgressStore {
  private state: Progress;
  private listeners = new Set<() => void>();
  readonly loadStatus: LoadResult['status'];
  /** False when storage is blocked, or holds a save from a newer version that must not be overwritten. */
  saving: boolean;

  constructor(
    private storage: StorageLike | null,
    private unlocks: Unlocks,
    private key: string = BRAND.storageKey,
  ) {
    let text: string | null = null;
    this.saving = storage !== null;
    try {
      text = storage?.getItem(key) ?? null;
    } catch {
      this.saving = false;
    }
    const loaded = parseSave(text);
    this.loadStatus = loaded.status;
    this.state = this.heal(loaded.progress);
    if (loaded.status === 'newer') this.saving = false;
    if (loaded.status === 'broken' && text !== null) {
      // Keep the unreadable save aside instead of silently destroying it.
      try {
        storage?.setItem(`${key}.unreadable`, text);
      } catch {
        /* nothing more we can do */
      }
    }
    if (loaded.status === 'migrated') this.save();
  }

  /** A finished chapter always has its games, whatever the save says. */
  private heal(p: Progress): Progress {
    const owed = Object.entries(p.chapters).flatMap(([id, c]) => (c.completed ? (this.unlocks[id] ?? []) : []));
    const missing = owed.filter((g) => !p.unlockedGames.includes(g));
    return missing.length ? { ...p, unlockedGames: [...p.unlockedGames, ...missing] } : p;
  }

  get = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };

  private save() {
    if (!this.saving) return;
    try {
      this.storage?.setItem(this.key, JSON.stringify(this.state));
    } catch {
      this.saving = false;
    }
  }
  private set(next: Progress) {
    if (next === this.state) return;
    this.state = next;
    this.save();
    this.listeners.forEach((fn) => fn());
  }

  chapter = (id: string): ChapterProgress => this.state.chapters[id] ?? emptyChapter();
  game = (id: string): GameProgress => this.state.games[id] ?? emptyGame();

  private patchChapter(id: string, patch: Partial<ChapterProgress>) {
    this.set({ ...this.state, currentChapter: id, chapters: { ...this.state.chapters, [id]: { ...this.chapter(id), ...patch } } });
  }
  setPosition(id: string, position: number) {
    const c = this.chapter(id);
    if (this.state.chapters[id] && c.position === position && this.state.currentChapter === id) return;
    this.patchChapter(id, { position, furthest: Math.max(c.furthest, position) });
  }
  addFind(id: string, find: string): boolean {
    const c = this.chapter(id);
    if (c.finds.includes(find)) return false;
    this.patchChapter(id, { finds: [...c.finds, find] });
    return true;
  }
  /** Returns the games unlocked by this call: each game is returned once, ever. */
  completeChapter(id: string): string[] {
    const fresh = (this.unlocks[id] ?? []).filter((g) => !this.state.unlockedGames.includes(g));
    const c = this.chapter(id);
    if (c.completed && fresh.length === 0) return [];
    this.set({
      ...this.state,
      currentChapter: id,
      chapters: { ...this.state.chapters, [id]: { ...c, completed: true } },
      unlockedGames: [...this.state.unlockedGames, ...fresh],
    });
    return fresh;
  }
  private patchGame(id: string, patch: Partial<GameProgress>) {
    this.set({ ...this.state, games: { ...this.state.games, [id]: { ...this.game(id), ...patch } } });
  }
  completeMission(game: string, mission: string): boolean {
    const g = this.game(game);
    if (g.missions.includes(mission)) return false;
    this.patchGame(game, { missions: [...g.missions, mission] });
    return true;
  }
  addIdea(game: string, idea: string): boolean {
    const g = this.game(game);
    if (g.ideas.includes(idea)) return false;
    this.patchGame(game, { ideas: [...g.ideas, idea] });
    return true;
  }
  setReadAloud(on: boolean) {
    this.set({ ...this.state, settings: { ...this.state.settings, readAloud: on } });
  }
  /** Restoring adds to what is here. It never takes anything away. */
  restore(from: Progress) {
    this.set(this.heal(merge(this.state, from)));
  }
  reset() {
    this.set(emptyProgress(this.state.epoch + 1));
  }
  /** Another tab saved: newer resets win, otherwise keep everything from both. */
  onOtherTab(text: string | null) {
    const other = parseSave(text);
    if (other.status !== 'ok') return;
    const mine = this.state;
    const next = other.progress.epoch > mine.epoch ? other.progress : other.progress.epoch < mine.epoch ? mine : merge(mine, other.progress);
    const healed = this.heal({ ...next, settings: mine.settings });
    if (JSON.stringify(healed) === JSON.stringify(mine)) return;
    this.state = healed;
    this.listeners.forEach((fn) => fn());
  }
}

export const UNLOCKS: Unlocks = { 'fuel-up': ['build-a-plate'] };

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export let store = new ProgressStore(browserStorage(), UNLOCKS);
/** Tests only: start again from whatever is in storage. */
export const reloadStore = () => (store = new ProgressStore(browserStorage(), UNLOCKS));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === BRAND.storageKey) store.onOtherTab(e.newValue);
  });
}

export const useProgress = () => useSyncExternalStore(store.subscribe, store.get);
