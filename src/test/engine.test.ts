import { describe, expect, it } from 'vitest';
import { MISCONCEPTIONS, type MisconceptionId } from '../learn/concepts';
import { emptyLearner, observe, PARAMS, probabilityOf, statusOf, suspected, toCheck, type LearnerModel, type Observation } from '../learn/learner';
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

/**
 * Assumptions (stated in docs/AI-ENGINE.md): 30% of learners hold the misconception. Holders choose its answer
 * 75% of the time and the right answer 15%; others answer right 80%, choose the misconception's answer 10%
 * (careless slips) and another wrong answer 10%. Each learner meets 2 to 4 diagnostic questions in lessons.
 */
const behavior = { holds: { right: 0.15, mis: 0.75 }, not: { right: 0.8, mis: 0.1 } };
type Policy = 'engine' | 'engine+check' | 'baseline';
interface Matrix { tp: number; fp: number; fn: number; tn: number }

function answer(r: () => number, holds: boolean): 'right' | 'mis' | 'other' {
  const b = holds ? behavior.holds : behavior.not;
  const x = r();
  return x < b.right ? 'right' : x < b.right + b.mis ? 'mis' : 'other';
}

export function evaluate(seed: number, policy: Policy, learners = 4000): Matrix {
  const r = rng(seed);
  const m: Matrix = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (let i = 0; i < learners; i++) {
    const holds = r() < 0.3;
    const n = 2 + Math.floor(r() * 3);
    let model = emptyLearner();
    let baseline = false;
    for (let k = 0; k < n; k++) {
      const a = answer(r, holds);
      model = observe(model, q(a));
      if (a === 'mis') baseline = true;
    }
    // One diagnostic follow-up on a new example while the evidence is uncertain.
    if (policy === 'engine+check' && toCheck(model).includes(M)) model = observe(model, q(answer(r, holds)));
    const flagged = policy === 'baseline' ? baseline : statusOf(model, M) === 'suspected';
    if (holds) flagged ? m.tp++ : m.fn++;
    else flagged ? m.fp++ : m.tn++;
  }
  return m;
}
const rates = (m: Matrix) => ({ ...m, n: m.tp + m.fp + m.fn + m.tn, recall: m.tp / (m.tp + m.fn), precision: m.tp / Math.max(1, m.tp + m.fp), fpr: m.fp / (m.fp + m.tn) });
const sum = (ms: Matrix[]) => ms.reduce((a, b) => ({ tp: a.tp + b.tp, fp: a.fp + b.fp, fn: a.fn + b.fn, tn: a.tn + b.tn }), { tp: 0, fp: 0, fn: 0, tn: 0 });

// Development seeds: the only ones looked at while designing. Held-out seeds: run once, after the design was fixed.
// (Seeds 777777, then 424242/515151/909090, were each seen once with earlier designs, so they are retired.)
const DEV = [1001, 1002, 1003];
const HELD_OUT = [2718281, 3141592, 1618033];

describe('Misconception Engine: synthetic evaluation', () => {
  it('development set: the follow-up check raises recall without raising false alarms much', () => {
    const plain = rates(sum(DEV.map((s) => evaluate(s, 'engine'))));
    const check = rates(sum(DEV.map((s) => evaluate(s, 'engine+check'))));
    console.log('ENGINE dev plain', JSON.stringify(plain));
    console.log('ENGINE dev check', JSON.stringify(check));
    expect(check.recall).toBeGreaterThan(plain.recall + 0.08);
    expect(check.fpr).toBeLessThan(0.03);
  });
  it('held-out set: far fewer false alarms than the one-answer baseline, most real misconceptions caught', () => {
    const results = (['engine', 'engine+check', 'baseline'] as Policy[]).map((p) => [p, rates(sum(HELD_OUT.map((s) => evaluate(s, p))))] as const);
    for (const [p, r] of results) console.log('ENGINE held-out', p, JSON.stringify(r));
    const engine = results[1]![1];
    const baseline = results[2]![1];
    expect(engine.n).toBe(12000);
    expect(engine.fpr).toBeLessThan(0.03);
    expect(baseline.fpr).toBeGreaterThan(0.15);
    expect(engine.recall).toBeGreaterThan(0.7);
    expect(engine.precision).toBeGreaterThan(baseline.precision);
  });
  it('is reproducible: the same seed gives the same confusion matrix', () => {
    expect(evaluate(2718281, 'engine+check')).toEqual(evaluate(2718281, 'engine+check'));
  });
  it('after practice, flags clear for learners whose idea changed and stay for those whose did not', () => {
    const r = rng(31337);
    let cleared = 0;
    let changed = 0;
    let kept = 0;
    let unchanged = 0;
    for (let i = 0; i < 2000; i++) {
      let model = observe(observe(emptyLearner(), q('mis')), q('mis'));
      // Assumption: practice changes the idea for 60% of learners.
      const holdsAfter = r() >= 0.6;
      for (let k = 0; k < 2; k++) model = observe(model, q(answer(r, holdsAfter)));
      const still = statusOf(model, M) === 'suspected';
      if (holdsAfter) {
        unchanged++;
        if (still) kept++;
      } else {
        changed++;
        if (!still) cleared++;
      }
    }
    console.log('ENGINE practice', JSON.stringify({ changed, clearedRate: cleared / changed, unchanged, keptRate: kept / unchanged }));
    // Measured 0.80 on seed 31337: a single slip right after practice can keep the flag for one more round.
    expect(cleared / changed).toBeGreaterThan(0.75);
    expect(kept / unchanged).toBeGreaterThan(0.6);
  });
});
