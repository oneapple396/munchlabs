import type { MisconceptionId } from './concepts';
import type { Observation } from './learner';
import type { Screen } from './types';

/**
 * Turns a first attempt at a question screen into evidence for the learner model.
 * Screens without a concept tag are not questions about a concept and give no evidence.
 */
export function observationFor(screen: Screen, correct: boolean, chose: MisconceptionId | undefined, prediction: boolean): Observation | null {
  if (!('concept' in screen) || !screen.concept) return null;
  const fromChoices = screen.kind === 'choose' ? screen.choices.flatMap((c) => (c.mis ? [c.mis] : [])) : [];
  const tests = [...new Set([...(screen.tests ?? []), ...fromChoices])];
  const options = screen.kind === 'choose' ? (screen.multi ? 4 : screen.choices.length) : screen.kind === 'compare' ? 2 : screen.kind === 'chart' ? screen.foods.length : 3;
  return { concept: screen.concept, tests, correct, chose, options, prediction: prediction || (screen.kind === 'choose' && !!screen.predict) };
}
