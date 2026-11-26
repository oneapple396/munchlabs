import { describe, expect, it } from 'vitest';
import { MISCONCEPTIONS, type MisconceptionId } from '../learn/concepts';
import { emptyLearner, observe, PARAMS, probabilityOf, statusOf, suspected, type LearnerModel, type Observation } from '../learn/learner';
import { PRACTICE_IDS, practiceLesson } from '../learn/practice';

const M: MisconceptionId = 'protein-only-animals';
/** A question that tests M with 3 options: right, the misconception's answer, another wrong answer. */
const q = (answer: 'right' | 'mis' | 'other', extra: Partial<Observation> = {}): Observation => ({
  concept: 'protein-sources',
  tests: [M],
  correct: answer === 'right',
  chose: answer === 'mis' ? M : undefined,
  options: 3,
  ...extra,
});
const run = (answers: Observation[], start: LearnerModel = emptyLearner()) => answers.reduce(observe, start);

describe('Misconception Engine: behavior', () => {
  it('never flags a misconception from a single wrong answer', () => {
    const one = run([q('mis')]);
    expect(statusOf(one, M)).not.toBe('suspected');
    expect(probabilityOf(one, M)).toBeLessThan(PARAMS.suspectAt);
  });
  it('flags a misconception after two consistent answers', () => {
    expect(statusOf(run([q('mis'), q('mis')]), M)).toBe('suspected');
  });
  it('contradictory evidence keeps it uncertain', () => {
    const mixed = run([q('mis'), q('right'), q('mis'), q('right')]);
    expect(statusOf(mixed, M)).not.toBe('suspected');
  });
  it('a different wrong answer is not evidence for this misconception', () => {
    expect(probabilityOf(run([q('other'), q('other')]), M)).toBeLessThanOrEqual(PARAMS.prior + 1e-9);
  });
  it('predictions made before teaching count at half strength', () => {
    expect(statusOf(run([q('mis', { prediction: true }), q('mis', { prediction: true })]), M)).not.toBe('suspected');
    expect(run([q('mis', { prediction: true })]).concepts['protein-sources']).toBeUndefined();
  });
  it('correct answers on new examples after practice clear the flag', () => {
    const flagged = run([q('mis'), q('mis')]);
    expect(suspected(flagged)).toContain(M);
    const after = run([q('right'), q('right')], flagged);
    expect(statusOf(after, M)).not.toBe('suspected');
  });
  it('mastery needs repeated evidence; one lucky guess is not enough', () => {
    const one = run([q('right')]);
    expect(one.concepts['protein-sources']!.p).toBeLessThan(PARAMS.masteredAt);
  });
  it('has practice for every misconception, with a new explanation and two tagged questions', () => {
    expect(new Set(PRACTICE_IDS)).toEqual(new Set(MISCONCEPTIONS.map((m) => m.id)));
    for (const id of PRACTICE_IDS) {
      const l = practiceLesson(id);
      expect(l.screens[0]!.kind).toBe('learn');
      const qs = l.screens.filter((s) => s.kind === 'choose');
      expect(qs.length, id).toBe(2);
      for (const s of qs) if (s.kind === 'choose') expect(s.tests).toContain(id);
    }
  });
});

/* ------------------------------------------------------------------ synthetic evaluation */

/** Seeded random numbers, so results are repeatable. */
function rng(seed: number) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

/** How a simulated learner answers a 3-option diagnostic question. */
const behavior = { holds: { right: 0.15, mis: 0.75 }, not: { right: 0.8, mis: 0.1 } };

interface Result {
  detection: number;
  falseAlarms: number;
  baselineDetection: number;
  baselineFalseAlarms: number;
}

/** Simulates learners; each meets between 2 and 4 diagnostic questions for one misconception. */
function evaluate(seed: number, learners = 4000): Result {
  const r = rng(seed);
  let holders = 0;
  let others = 0;
  let caught = 0;
  let false_ = 0;
  let baseCaught = 0;
  let baseFalse = 0;
  for (let i = 0; i < learners; i++) {
    const holds = r() < 0.3;
    const b = holds ? behavior.holds : behavior.not;
    const n = 2 + Math.floor(r() * 3);
    let model = emptyLearner();
    let baselineFlag = false;
    for (let k = 0; k < n; k++) {
      const x = r();
      const answer = x < b.right ? 'right' : x < b.right + b.mis ? 'mis' : 'other';
      model = observe(model, q(answer));
      if (answer === 'mis') baselineFlag = true; // baseline: flag on the first matching wrong answer
    }
    const flagged = statusOf(model, M) === 'suspected';
    if (holds) {
      holders++;
      if (flagged) caught++;
      if (baselineFlag) baseCaught++;
    } else {
      others++;
      if (flagged) false_++;
      if (baselineFlag) baseFalse++;
    }
  }
  return { detection: caught / holders, falseAlarms: false_ / others, baselineDetection: baseCaught / holders, baselineFalseAlarms: baseFalse / others };
}

describe('Misconception Engine: synthetic evaluation', () => {
  // Parameters were set by hand while looking only at the development seed; the evaluation seed is reported separately.
  const dev = evaluate(1001);
  const test = evaluate(777777);
  it('development set', () => {
    console.log('ENGINE dev', JSON.stringify(dev));
    expect(dev.falseAlarms).toBeLessThan(dev.baselineFalseAlarms / 3);
  });
  it('held-out evaluation set: far fewer false alarms than the one-answer baseline, most real misconceptions caught when evidence repeats', () => {
    console.log('ENGINE eval', JSON.stringify(test));
    expect(test.falseAlarms).toBeLessThan(0.05);
    expect(test.baselineFalseAlarms).toBeGreaterThan(0.15);
    // Requiring two matching answers caps detection when a learner meets only 2 questions (0.75² ≈ 0.56); see docs/AI-ENGINE.md.
    expect(test.detection).toBeGreaterThan(0.6);
  });
});
