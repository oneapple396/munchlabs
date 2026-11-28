import type { PipExpression } from '../art/Pip';
import { CONCEPTS, type ConceptId, type MisconceptionId } from './concepts';
import { emptyCoach, statusOf, suspected, PARAMS, type CoachMemory, type LearnerModel } from './learner';
import { practiceLesson } from './practice';
import type { Lesson } from './types';

/**
 * Pip, the coach: turns the learner model into at most one friendly, actionable suggestion at a time.
 *
 * Every suggestion comes from real evidence in the learner model, never from a single slip:
 * - practice: a misconception is "suspected" (at least two matching answers and a high posterior);
 * - celebrate: after practice, the misconception's posterior has dropped to "unlikely";
 * - refresh: a concept that was clearly mastered (P(known) ≥ 0.85, 3+ answers) has slipped below 0.6.
 *
 * Pip never claims more than the evidence: messages count the answers involved and never say what the learner
 * "thinks". Learners can put any suggestion off; nothing is forced, and nothing appears during arcade games.
 */
export const COACH = {
  /** No new suggestion on the Adventure within this long of the last one. */
  cooldownMs: 10 * 60 * 1000,
  /** "Not now" hides that suggestion for this long. */
  snoozeMs: 24 * 60 * 60 * 1000,
  /** After this many "Not now"s, Pip stops suggesting it (it stays on the path). */
  maxDismissals: 2,
  /** A refresher needs real past mastery, then a real slip. */
  masteredAt: PARAMS.masteredAt,
  slippedBelow: 0.6,
  minAnswers: 3,
} as const;

export type Place = 'complete' | 'adventure';
export type NudgeKind = 'practice' | 'celebrate' | 'refresh';

export interface Nudge {
  id: string;
  kind: NudgeKind;
  mis?: MisconceptionId;
  concept?: ConceptId;
  expression: PipExpression;
  title: string;
  body: string;
  /** Plain-language evidence, shown as "Why Pip suggests this". */
  evidence: string;
  action: { label: string; href: string | null };
}

const count = (n: number) => (n === 1 ? 'one' : n === 2 ? 'two' : n === 3 ? 'three' : String(n));

/** Lessons that ask about a concept, for a refresher. */
export function lessonFor(concept: ConceptId, lessons: readonly Lesson[]): Lesson | null {
  return lessons.find((l) => l.screens.some((s) => 'concept' in s && s.concept === concept)) ?? null;
}

/** All suggestions the evidence supports right now, most important first (before cooldowns and snoozes). */
export function candidates(model: LearnerModel, lessons: readonly Lesson[], href: { practice: (id: string) => string; lesson: (id: string) => string }): Nudge[] {
  const out: Nudge[] = [];
  const coach = model.coach ?? emptyCoach();
  // 1. Celebrate real improvement after practice.
  for (const [id, n] of Object.entries(model.practiced) as [MisconceptionId, number][]) {
    if (!n || coach.celebrated[id] || statusOf(model, id) !== 'unlikely') continue;
    const s = model.mis[id]!;
    out.push({
      id: `celebrate:${id}`,
      kind: 'celebrate',
      mis: id,
      expression: 'celebrate',
      title: 'Pip noticed something great!',
      body: `Since the “${practiceLesson(id).title}” challenge, your answers on it point the right way. Pip has updated its notes.`,
      evidence: `${count(s.clears)} right ${s.clears === 1 ? 'answer' : 'answers'} on questions about it so far.`,
      action: { label: 'Keep going', href: null },
    });
  }
  // 2. Practice for a misconception with repeated evidence.
  for (const id of suspected(model)) {
    if (model.practiced[id]) continue;
    const s = model.mis[id]!;
    const title = practiceLesson(id).title;
    out.push({
      id: `practice:${id}`,
      kind: 'practice',
      mis: id,
      expression: 'curious',
      title: 'Pip has a challenge for you!',
      body: `“${title}”: a short challenge with a new way to look at it. Lots of people mix this one up.`,
      evidence: `${count(s.hits)} of your answers matched the same common mix-up.`,
      action: { label: 'Try the challenge', href: href.practice(id) },
    });
  }
  // 3. Refresh a concept that was mastered and has slipped.
  for (const c of CONCEPTS) {
    const st = model.concepts[c.id];
    if (!st || st.n < COACH.minAnswers || (st.best ?? 0) < COACH.masteredAt || st.p >= COACH.slippedBelow) continue;
    const lesson = lessonFor(c.id, lessons);
    if (!lesson) continue;
    out.push({
      id: `refresh:${c.id}`,
      kind: 'refresh',
      concept: c.id,
      expression: 'encourage',
      title: 'Time for a quick refresh?',
      body: `You knew this well before: “${c.name}”. A replay of “${lesson.title}” will bring it back.`,
      evidence: 'Your recent answers on this idea were not as strong as earlier ones.',
      action: { label: 'Replay the lesson', href: href.lesson(lesson.id) },
    });
  }
  return out;
}

/**
 * The one suggestion to show now, or none. `seen` holds suggestions already shown in this visit, so nothing repeats
 * while the child is using the app.
 */
export function pickNudge(model: LearnerModel, now: number, place: Place, seen: ReadonlySet<string>, all: Nudge[]): Nudge | null {
  const coach = model.coach ?? emptyCoach();
  if (place === 'adventure' && coach.last !== undefined && now - coach.last < COACH.cooldownMs) return null;
  for (const n of all) {
    if (seen.has(n.id)) continue;
    if ((coach.dismissals[n.id] ?? 0) >= COACH.maxDismissals) continue;
    const snoozed = coach.dismissed[n.id];
    if (snoozed !== undefined && now - snoozed < COACH.snoozeMs) continue;
    // Celebrations belong right after practice, not as a surprise on the Adventure.
    if (n.kind === 'celebrate' && place !== 'complete') continue;
    return n;
  }
  return null;
}

/** Memory updates (pure, so they are easy to test). */
export const noteShown = (c: CoachMemory | undefined, id: string, now: number): CoachMemory => {
  const m = c ?? emptyCoach();
  return { ...m, shown: { ...m.shown, [id]: now }, last: now };
};
export const noteDismissed = (c: CoachMemory | undefined, id: string, now: number): CoachMemory => {
  const m = c ?? emptyCoach();
  return { ...m, dismissed: { ...m.dismissed, [id]: now }, dismissals: { ...m.dismissals, [id]: (m.dismissals[id] ?? 0) + 1 } };
};
export const noteCelebrated = (c: CoachMemory | undefined, mis: MisconceptionId): CoachMemory => {
  const m = c ?? emptyCoach();
  return { ...m, celebrated: { ...m.celebrated, [mis]: 1 } };
};
