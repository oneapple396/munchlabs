import { judgeOpenAll } from '../app/judge';
import { UNIT_1 } from './unit1';
import { UNIT_2 } from './unit2';
import { UNIT_3 } from './unit3';
import { UNIT_4 } from './unit4';
import { UNIT_5 } from './unit5';
import { UNIT_6 } from './unit6';
import type { FutureUnit, Lesson, RewardStop, Unit } from './types';

export const UNITS: Unit[] = [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6];

/** Every unit is written now; kept so a future unit can be announced without being a button. */
export const FUTURE_UNITS: FutureUnit[] = [];

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);
export const ALL_REWARDS: RewardStop[] = UNITS.flatMap((u) => u.rewards);

export const findLesson = (id: string) => {
  for (const unit of UNITS) {
    const index = unit.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { unit, lesson: unit.lessons[index]!, index };
  }
  return null;
};

/** A unit opens when the unit before it is finished (its last lesson done). Unit 1 is always open. */
export function unitOpen(unit: Unit, done: ReadonlySet<string>): boolean {
  const i = UNITS.findIndex((u) => u.id === unit.id);
  if (i <= 0 || judgeOpenAll()) return true;
  const before = UNITS[i - 1]!;
  return done.has(before.lessons[before.lessons.length - 1]!.id);
}

export type StopState = 'done' | 'next' | 'open' | 'locked';

/**
 * Lessons open one after another. Finished lessons stay open forever.
 * `done` is the set of finished lesson ids.
 */
export function lessonStates(unit: Unit, done: ReadonlySet<string>): Record<string, StopState> {
  const out: Record<string, StopState> = {};
  if (!unitOpen(unit, done)) {
    unit.lessons.forEach((l) => (out[l.id] = done.has(l.id) ? 'done' : 'locked'));
    return out;
  }
  let nextGiven = false;
  unit.lessons.forEach((l, i) => {
    const previousDone = i === 0 || done.has(unit.lessons[i - 1]!.id) || judgeOpenAll();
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
