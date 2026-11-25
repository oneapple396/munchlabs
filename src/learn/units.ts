import { UNIT_1 } from './unit1';
import type { FutureUnit, Lesson, RewardStop, Unit } from './types';

export const UNITS: Unit[] = [UNIT_1];

/** Shown on the path as places still to come. Never buttons. */
export const FUTURE_UNITS: FutureUnit[] = [
  { id: 'build-and-move', number: 2, title: 'Build and Move', about: 'More about protein, carbs and being active.' },
  { id: 'colorful-helpers', number: 3, title: 'Colorful Helpers', about: 'Vitamins, minerals and colorful foods.' },
  { id: 'snack-detectives', number: 4, title: 'Snack Detectives', about: 'Comparing snacks and drinks.' },
  { id: 'food-explorers', number: 5, title: 'Food Explorers', about: 'Trying new foods, your own way.' },
  { id: 'meal-makers', number: 6, title: 'Meal Makers', about: 'Planning meals and reading labels.' },
];

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);
export const ALL_REWARDS: RewardStop[] = UNITS.flatMap((u) => u.rewards);

export const findLesson = (id: string) => {
  for (const unit of UNITS) {
    const index = unit.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { unit, lesson: unit.lessons[index]!, index };
  }
  return null;
};

export type StopState = 'done' | 'next' | 'open' | 'locked';

/**
 * Lessons open one after another. Finished lessons stay open forever.
 * `done` is the set of finished lesson ids.
 */
export function lessonStates(unit: Unit, done: ReadonlySet<string>): Record<string, StopState> {
  const out: Record<string, StopState> = {};
  let nextGiven = false;
  unit.lessons.forEach((l, i) => {
    const previousDone = i === 0 || done.has(unit.lessons[i - 1]!.id);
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
