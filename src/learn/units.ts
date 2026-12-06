import { judgeOpenAll } from '../app/judge';
import { INTROS } from './intros';
import { STORIES } from './story/stories';
import { MORE_CHOICES } from './moreChoices';
import type { Screen } from './types';
import { UNIT_1 } from './unit1';
import { UNIT_2 } from './unit2';
import { UNIT_3 } from './unit3';
import { UNIT_4 } from './unit4';
import { UNIT_5 } from './unit5';
import { UNIT_6 } from './unit6';
import type { Lesson, RewardStop, Unit } from './types';

/** Every question offers at least four answers (src/learn/moreChoices.ts). */
const withMoreChoices = (s: Screen): Screen => (s.kind === 'choose' && MORE_CHOICES[s.title] ? { ...s, choices: [...s.choices, ...MORE_CHOICES[s.title]!] } : s);

/** Every lesson opens with its short read (src/learn/intros.ts), so it explains before it asks, and its story page comes second (src/learn/story/stories.ts): a real experiment or a short story about the topic. */
const withIntro = (u: Unit): Unit => ({
  ...u,
  lessons: u.lessons.map((l) => {
    const [intro, story] = [INTROS[l.id], STORIES[l.id]];
    const first = intro ? [intro] : l.screens.slice(0, 1);
    const rest = intro ? l.screens : l.screens.slice(1);
    return { ...l, screens: [...first, ...(story ? [story] : []), ...rest].map(withMoreChoices) };
  }),
});

export const UNITS: Unit[] = [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6].map(withIntro);

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);
export const ALL_REWARDS: RewardStop[] = UNITS.flatMap((u) => u.rewards);

export const findLesson = (id: string) => {
  for (const unit of UNITS) {
    const index = unit.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { unit, lesson: unit.lessons[index]!, index };
  }
  return null;
};

/** A chest or trophy right after this lesson that hasn't been opened yet: the path waits for it. */
export const waitingReward = (lessonId: string, claimed: ReadonlySet<string>) => ALL_REWARDS.find((r) => r.after === lessonId && !claimed.has(r.id)) ?? null;

/** Finished, and any chest after it opened: the next lesson (or unit) may start. */
const passed = (lessonId: string, done: ReadonlySet<string>, claimed: ReadonlySet<string>) => done.has(lessonId) && !waitingReward(lessonId, claimed);

/**
 * A unit opens when the unit before it is finished (its last lesson done and its trophy opened). Unit 1 is always
 * open. 'claimed' is the set of opened reward ids.
 */
export function unitOpen(unit: Unit, done: ReadonlySet<string>, claimed: ReadonlySet<string>): boolean {
  const i = UNITS.findIndex((u) => u.id === unit.id);
  if (i <= 0 || judgeOpenAll()) return true;
  const before = UNITS[i - 1]!;
  return passed(before.lessons[before.lessons.length - 1]!.id, done, claimed);
}

export type StopState = 'done' | 'next' | 'open' | 'locked';

/**
 * Lessons open one after another, and a chest or trophy on the path has to be opened before the lesson after it.
 * Finished lessons stay open forever. 'done' is the set of finished lesson ids, 'claimed' the opened reward ids.
 */
export function lessonStates(unit: Unit, done: ReadonlySet<string>, claimed: ReadonlySet<string>): Record<string, StopState> {
  const out: Record<string, StopState> = {};
  if (!unitOpen(unit, done, claimed)) {
    unit.lessons.forEach((l) => (out[l.id] = done.has(l.id) ? 'done' : 'locked'));
    return out;
  }
  let nextGiven = false;
  unit.lessons.forEach((l, i) => {
    const previousDone = i === 0 || passed(unit.lessons[i - 1]!.id, done, claimed) || judgeOpenAll();
    if (done.has(l.id)) out[l.id] = 'done';
    else if (previousDone && !nextGiven) {
      out[l.id] = 'next';
      nextGiven = true;
    } else out[l.id] = previousDone ? 'open' : 'locked';
  });
  return out;
}

/** A reward stop opens once the lesson before it is finished. */
export const rewardReady = (r: RewardStop, done: ReadonlySet<string>) => done.has(r.after);

/** Games unlocked by finishing a lesson (through the reward stop after it). */
export const unlocksAfter = (lessonId: string): string[] => ALL_REWARDS.filter((r) => r.after === lessonId).flatMap((r) => r.unlocks ?? []);
