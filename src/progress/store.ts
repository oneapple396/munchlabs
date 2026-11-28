import { useSyncExternalStore } from 'react';
import { BRAND } from '../brand/brand';
import type { MisconceptionId } from '../learn/concepts';
import { LOG_MAX, noteChecked, notePracticed, observe, type Observation } from '../learn/learner';
import { emptyGame, emptyProgress, merge, parseSave, type LoadResult, type Progress } from './schema';
import { XP } from './xp';
import { noteCelebrated, noteDismissed, noteShown } from '../learn/coach';

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

/** What the curriculum says: which games a finished lesson unlocks, and each lesson's sticker. */
export interface Rules {
  unlocksAfter: (lessonId: string) => readonly string[];
  stickerFor: (lessonId: string) => string;
  rewardSticker: (rewardId: string) => string | null;
}

export interface LessonResult {
  /** True the first time this lesson is finished. */
  first: boolean;
  /** The sticker earned now, if any. Each sticker is given once, ever. */
  sticker: string | null;
  /** Games unlocked now. Each game is unlocked once, ever. */
  unlocked: string[];
  /** XP earned by this completion, and the total before it. */
  xp: number;
  xpBefore: number;
}

export class ProgressStore {
  private state: Progress;
  private listeners = new Set<() => void>();
  readonly loadStatus: LoadResult['status'];
  /** False when storage is blocked, or holds a save from a newer version that must not be overwritten. */
  saving: boolean;

  constructor(
    private storage: StorageLike | null,
    private rules: Rules,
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
    if (loaded.status === 'migrated') {
      // Keep the old save too, until a later version decides it is safe to drop.
      try {
        if (text !== null) storage?.setItem(`${key}.before-v${this.state.version}`, text);
      } catch {
        /* the upgraded save still works */
      }
      this.save();
    }
  }

  /** A finished lesson always has its games and sticker, whatever the save says. */
  private heal(p: Progress): Progress {
    const done = Object.keys(p.lessons);
    const games = done.flatMap((id) => this.rules.unlocksAfter(id)).filter((g) => !p.unlockedGames.includes(g));
    const stickers = [...done.map((id) => this.rules.stickerFor(id)), ...p.rewards.map((r) => this.rules.rewardSticker(r)).filter((s): s is string => !!s)].filter((s) => !p.stickers.includes(s));
    if (!games.length && !stickers.length) return p;
    return { ...p, unlockedGames: [...p.unlockedGames, ...new Set(games)], stickers: [...p.stickers, ...new Set(stickers)] };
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

  isDone = (lessonId: string) => (this.state.lessons[lessonId] ?? 0) > 0;

  startLesson(lessonId: string) {
    if (this.state.lastLesson !== lessonId) this.set({ ...this.state, lastLesson: lessonId });
  }

  completeLesson(lessonId: string): LessonResult {
    const s = this.state;
    const first = !this.isDone(lessonId);
    const xp = first ? XP.lessonFirst : XP.lessonReplay;
    const sticker = this.rules.stickerFor(lessonId);
    const newSticker = s.stickers.includes(sticker) ? null : sticker;
    const unlocked = this.rules.unlocksAfter(lessonId).filter((g) => !s.unlockedGames.includes(g));
    this.set({
      ...s,
      lessons: { ...s.lessons, [lessonId]: (s.lessons[lessonId] ?? 0) + 1 },
      stickers: newSticker ? [...s.stickers, newSticker] : s.stickers,
      unlockedGames: [...s.unlockedGames, ...unlocked],
      lastLesson: lessonId,
      xp: s.xp + xp,
    });
    return { first, sticker: newSticker, unlocked, xp, xpBefore: s.xp };
  }

  /** Opens a reward stop. Returns its sticker the first time only. */
  claimReward(rewardId: string): string | null {
    const s = this.state;
    if (s.rewards.includes(rewardId)) return null;
    const sticker = this.rules.rewardSticker(rewardId);
    this.set({ ...s, rewards: [...s.rewards, rewardId], stickers: sticker && !s.stickers.includes(sticker) ? [...s.stickers, sticker] : s.stickers });
    return sticker;
  }

  game = (id: string) => this.state.games[id] ?? emptyGame();

  /** Keeps the best stars for a level. Returns true if this is a new best. */
  finishLevel(game: string, level: string, stars: number): boolean {
    const g = this.game(game);
    const was = g.levels[level] ?? 0;
    const now = Math.max(1, Math.min(3, Math.round(stars)));
    if (now <= was) {
      this.addXp(XP.arcadeRound);
      return false;
    }
    this.set({ ...this.state, xp: this.state.xp + XP.arcadeRound + XP.arcadeNewBest, games: { ...this.state.games, [game]: { levels: { ...g.levels, [level]: now } } } });
    return true;
  }

  /** Remembers something seen in a game (a discovered food). No XP: discovering is its own reward. */
  markSeen(game: string, id: string): boolean {
    const g = this.game(game);
    if (g.levels[id]) return false;
    this.set({ ...this.state, games: { ...this.state.games, [game]: { levels: { ...g.levels, [id]: 1 } } } });
    return true;
  }

  /** Adds XP for taking part. Returns the XP before, for the level bar's animation. */
  addXp(amount: number): number {
    const before = this.state.xp;
    this.set({ ...this.state, xp: before + Math.max(0, Math.round(amount)) });
    return before;
  }

  /** Records one first-attempt answer in the local learner model. */
  observe(o: Observation, now = Date.now(), demo = false) {
    const learner = observe(this.state.learner, o);
    // Keep the latest answers as evidence for the judges' view (local only, never sent anywhere).
    const entry = { t: now, correct: o.correct, ...(o.concept ? { concept: o.concept } : {}), ...(o.chose ? { chose: o.chose } : {}), ...(o.tests?.length ? { tests: o.tests } : {}), ...(o.prediction ? { prediction: true } : {}), ...(demo ? { demo: true } : {}) };
    learner.log = [...(learner.log ?? []), entry].slice(-LOG_MAX);
    this.set({ ...this.state, learner });
  }

  /** Pip showed a suggestion. */
  nudgeShown(id: string, now = Date.now()) {
    this.set({ ...this.state, learner: { ...this.state.learner, coach: noteShown(this.state.learner.coach, id, now) } });
  }
  /** The learner put a suggestion off ("Not now"). */
  nudgeDismissed(id: string, now = Date.now()) {
    this.set({ ...this.state, learner: { ...this.state.learner, coach: noteDismissed(this.state.learner.coach, id, now) } });
  }
  /** Pip celebrated an improvement, so it won't celebrate the same one again. */
  nudgeCelebrated(mis: MisconceptionId) {
    this.set({ ...this.state, learner: { ...this.state.learner, coach: noteCelebrated(this.state.learner.coach, mis) } });
  }

  /** Forgets Pip's suggestion history (judges' demo), so a suggestion can be shown again. */
  resetCoach() {
    this.set({ ...this.state, learner: { ...this.state.learner, coach: undefined } });
  }

  /** A one-question check was answered. */
  finishCheck(m: MisconceptionId): number {
    const before = this.state.xp;
    this.set({ ...this.state, xp: before + 5, learner: noteChecked(this.state.learner, m) });
    return before;
  }

  /** A targeted practice session was finished. */
  finishPractice(m: MisconceptionId): number {
    const before = this.state.xp;
    this.set({ ...this.state, xp: before + XP.practice, learner: notePracticed(this.state.learner, m) });
    return before;
  }

  setReadAloud(on: boolean) {
    this.set({ ...this.state, settings: { ...this.state.settings, readAloud: on } });
  }
  setSound(on: boolean) {
    this.set({ ...this.state, settings: { ...this.state.settings, sound: on } });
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

let rules: Rules = { unlocksAfter: () => [], stickerFor: (id) => `sticker-${id}`, rewardSticker: () => null };
/** The app sets the curriculum's rules once at start-up (see app/setup.ts). */
export const setRules = (r: Rules) => {
  rules = r;
  store = new ProgressStore(browserStorage(), rules);
};

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export let store = new ProgressStore(browserStorage(), rules);
/** Tests only: start again from whatever is in storage. */
export const reloadStore = () => (store = new ProgressStore(browserStorage(), rules));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === BRAND.storageKey) store.onOtherTab(e.newValue);
  });
}

export const useProgress = () => useSyncExternalStore(store.subscribe, store.get);
