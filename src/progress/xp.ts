/**
 * XP and permanent levels.
 *
 * XP rewards taking part, never correctness, speed, or anything about eating. It only goes up.
 * Levels follow a gentle, growing curve: level n needs 60 + 20 × (n − 1) more XP than level n − 1.
 * One lesson is 20 XP, so the first level-up comes after about three lessons. Finishing the whole curriculum
 * (about 40 lessons) reaches roughly level 7, with games and practice adding a little more. A growing step size means
 * levels keep feeling meaningful without inviting grinding: replays and arcade rounds give small amounts.
 * Levels are separate from the learner model: they never say what a child understands.
 */
export const XP = {
  lessonFirst: 20,
  lessonReplay: 5,
  practice: 15,
  arcadeRound: 5,
  arcadeNewBest: 5,
} as const;

export const xpForLevel = (level: number) => 60 + 20 * (level - 1);

/** Level (starting at 1), XP into the current level, and XP needed for the next one. */
export function levelOf(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let left = Math.max(0, Math.floor(xp));
  while (left >= xpForLevel(level)) {
    left -= xpForLevel(level);
    level++;
  }
  return { level, into: left, need: xpForLevel(level) };
}
