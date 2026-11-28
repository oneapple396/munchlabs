import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RULES } from '../app/setup';
import { href } from '../app/router';
import { candidates, COACH, noteCelebrated, noteDismissed, noteShown, pickNudge, type Nudge } from '../learn/coach';
import { emptyLearner, observe, sanitizeLearner, type LearnerModel, type Observation } from '../learn/learner';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { ALL_LESSONS } from '../learn/units';
import { ProgressStore, type StorageLike } from '../progress/store';
import { PipCard } from '../ui/PipCard';

const LESSONS = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];
const MIS = 'carbs-are-sugar' as const;
const T0 = 1_800_000_000_000;
const MIN = 60 * 1000;

/** A wrong answer that matches the misconception (the question tests for it). */
const slip: Observation = { concept: 'carb-kinds', tests: [MIS], correct: false, chose: MIS, options: 4 };
const right: Observation = { concept: 'carb-kinds', tests: [MIS], correct: true, options: 4 };
const play = (obs: Observation[], m: LearnerModel = emptyLearner()) => obs.reduce(observe, m);
const all = (m: LearnerModel) => candidates(m, LESSONS, href);
const pick = (m: LearnerModel, place: 'complete' | 'adventure' = 'complete', now = T0, seen: Set<string> = new Set()) => pickNudge(m, now, place, seen, all(m));

describe('Pip only acts on repeated evidence', () => {
  it('says nothing for a new learner', () => {
    expect(all(emptyLearner())).toEqual([]);
  });

  it('never suggests practice after a single slip', () => {
    expect(pick(play([slip]))).toBeNull();
  });

  it('suggests practice once two answers match the same mix-up', () => {
    const n = pick(play([slip, slip]));
    expect(n?.kind).toBe('practice');
    expect(n?.mis).toBe(MIS);
    expect(n?.action.href).toBe(href.practice(MIS));
  });

  it('explains its reason by counting answers, never by guessing what the child thinks', () => {
    const n = pick(play([slip, slip]))!;
    expect(n.evidence).toBe('two of your answers matched the same common mix-up.');
    for (const text of [n.title, n.body, n.evidence]) expect(text).not.toMatch(/you think|you believe|you don't know|wrong/i);
  });

  it('does not suggest practice that was already done', () => {
    const m = play([slip, slip]);
    expect(pick({ ...m, practiced: { [MIS]: 1 } })?.kind).not.toBe('practice');
  });
});

describe('celebrating improvement', () => {
  const improved = () => play([right, right, right, right], { ...play([slip, slip]), practiced: { [MIS]: 1 } });

  it('celebrates when practice turned the evidence around', () => {
    const n = pick(improved());
    expect(n?.kind).toBe('celebrate');
    expect(n?.expression).toBe('celebrate');
  });

  it('celebrates only on the lesson-complete screen, not as a surprise on the Adventure', () => {
    expect(pick(improved(), 'adventure')?.kind).not.toBe('celebrate');
  });

  it('celebrates the same improvement only once', () => {
    const m = improved();
    expect(pick({ ...m, coach: noteCelebrated(m.coach, MIS) })).toBeNull();
  });

  it('does not celebrate without practice', () => {
    expect(all(play([right, right, right, right])).some((n) => n.kind === 'celebrate')).toBe(false);
  });
});

describe('refreshers', () => {
  it('suggests a replay when a mastered idea slips', () => {
    const m: LearnerModel = { ...emptyLearner(), concepts: { 'carb-kinds': { p: 0.4, n: 6, best: 0.95 } } };
    const n = pick(m);
    expect(n?.kind).toBe('refresh');
    expect(n?.action.href).toMatch(/^#\/lesson\//);
  });
  it('needs real past mastery and enough answers', () => {
    expect(pick({ ...emptyLearner(), concepts: { 'carb-kinds': { p: 0.4, n: 6, best: 0.7 } } })).toBeNull();
    expect(pick({ ...emptyLearner(), concepts: { 'carb-kinds': { p: 0.4, n: 2, best: 0.95 } } })).toBeNull();
  });
});

describe('priorities, cooldowns and "Not now"', () => {
  it('puts a celebration before practice, and practice before a refresher', () => {
    const m: LearnerModel = {
      ...play([right, right, right, right], { ...play([slip, slip]), practiced: { [MIS]: 1 } }),
      concepts: { 'protein-sources': { p: 0.4, n: 6, best: 0.95 } },
    };
    const withPractice = play([{ concept: 'protein-jobs', tests: ['protein-only-muscles'], correct: false, chose: 'protein-only-muscles', options: 4 }, { concept: 'protein-jobs', tests: ['protein-only-muscles'], correct: false, chose: 'protein-only-muscles', options: 4 }], m);
    expect(all(withPractice).map((n) => n.kind)).toEqual(['celebrate', 'practice', 'refresh']);
  });

  it('waits out the cooldown on the Adventure after any suggestion', () => {
    const m = play([slip, slip]);
    const shown = { ...m, coach: noteShown(m.coach, 'other', T0) };
    expect(pick(shown, 'adventure', T0 + 5 * MIN)).toBeNull();
    expect(pick(shown, 'adventure', T0 + COACH.cooldownMs + 1)?.kind).toBe('practice');
  });

  it('never repeats a suggestion within the same visit', () => {
    const m = play([slip, slip]);
    expect(pick(m, 'complete', T0, new Set([`practice:${MIS}`]))).toBeNull();
  });

  it('"Not now" snoozes for a day', () => {
    const m = play([slip, slip]);
    const later = { ...m, coach: noteDismissed(m.coach, `practice:${MIS}`, T0) };
    expect(pick(later, 'complete', T0 + 60 * MIN)).toBeNull();
    expect(pick(later, 'complete', T0 + COACH.snoozeMs + 1)?.kind).toBe('practice');
  });

  it('stops suggesting after two "Not now"s', () => {
    const m = play([slip, slip]);
    const id = `practice:${MIS}`;
    const twice = { ...m, coach: noteDismissed(noteDismissed(m.coach, id, T0), id, T0 + 1) };
    expect(pick(twice, 'complete', T0 + 10 * COACH.snoozeMs)).toBeNull();
  });
});

describe('learner model integration and saves', () => {
  const memory = () => {
    const data: Record<string, string> = {};
    const s: StorageLike = { getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
    return s;
  };

  it('keeps diagnostic checks when new answers arrive (observe used to drop them)', () => {
    const m = { ...emptyLearner(), checked: { [MIS]: 1 as const } };
    expect(observe(m, right).checked).toEqual({ [MIS]: 1 });
  });

  it('remembers the best mastery reached', () => {
    const m = play([right, right, right, { ...right, correct: false }]);
    expect(m.concepts['carb-kinds']!.best!).toBeGreaterThan(m.concepts['carb-kinds']!.p);
  });

  it('records answers in a short local evidence log', () => {
    const s = new ProgressStore(memory(), RULES, 'k');
    for (let i = 0; i < 40; i++) s.observe(slip, T0 + i);
    const log = s.get().learner.log!;
    expect(log).toHaveLength(30);
    expect(log.at(-1)).toEqual({ t: T0 + 39, correct: false, concept: 'carb-kinds', chose: MIS, tests: [MIS] });
  });

  it('saves and reloads Pip memory', () => {
    const storage = memory();
    const s = new ProgressStore(storage, RULES, 'k');
    s.nudgeShown('practice:x', T0);
    s.nudgeDismissed('practice:x', T0 + 1);
    s.nudgeCelebrated(MIS);
    const again = new ProgressStore(storage, RULES, 'k').get().learner.coach;
    expect(again).toEqual({ shown: { 'practice:x': T0 }, dismissed: { 'practice:x': T0 + 1 }, dismissals: { 'practice:x': 1 }, celebrated: { [MIS]: 1 }, last: T0 });
  });

  it('reads older saves without Pip memory, and drops broken values', () => {
    expect(sanitizeLearner({ concepts: { 'carb-kinds': { p: 0.5, n: 2 } }, mis: {}, practiced: {} })).toEqual({ concepts: { 'carb-kinds': { p: 0.5, n: 2 } }, mis: {}, practiced: {} });
    const bad = sanitizeLearner({ concepts: {}, mis: {}, practiced: {}, coach: { shown: { a: 'x', b: 3 }, dismissed: null, dismissals: {}, celebrated: { [MIS]: 2 }, last: NaN }, log: [{ t: 1, correct: true }, { t: 'no' }, 7] });
    expect(bad.coach).toEqual({ shown: { b: 3 }, dismissed: {}, dismissals: {}, celebrated: {} });
    expect(bad.log).toEqual([{ t: 1, correct: true }]);
  });
});

describe('the Pip card', () => {
  afterEach(cleanup);
  const nudge = (): Nudge => pick(play([slip, slip]))!;

  it('shows the suggestion, the reason and one clear action', () => {
    render(<PipCard nudge={nudge()} />);
    expect(screen.getByRole('region', { name: 'A suggestion from Pip' })).toBeTruthy();
    expect(screen.getByText(/Why Pip suggests this/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Try the challenge' }).getAttribute('href')).toBe(href.practice(MIS));
  });

  it('"Not now" closes the card', () => {
    render(<PipCard nudge={nudge()} />);
    act(() => void fireEvent.click(screen.getByRole('button', { name: 'Not now' })));
    expect(screen.queryByRole('region', { name: 'A suggestion from Pip' })).toBeNull();
  });
});

describe('recommendation accuracy (simulated learners)', () => {
  /**
   * Same assumptions as the engine's synthetic evaluation (docs/AI-ENGINE.md), across three misconceptions: each is
   * held by 30% of learners; holders pick its answer 75% of the time, others 10% (careless slips). Each learner meets
   * 2-4 questions per misconception. Seed 4242 was run once, after Pip's rules were fixed. Simulated, not real children.
   */
  const IDS = ['carbs-are-sugar', 'protein-only-animals', 'protein-only-muscles'] as const;
  const CONCEPT = { 'carbs-are-sugar': 'carb-kinds', 'protein-only-animals': 'protein-sources', 'protein-only-muscles': 'protein-jobs' } as const;
  function rng(seed: number) {
    let x = seed >>> 0 || 1;
    return () => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
  }
  it('points practice at a misconception the learner really holds, and stays quiet for most others', () => {
    const r = rng(4242);
    let suggested = 0;
    let onTarget = 0;
    let clean = 0;
    let cleanNudged = 0;
    for (let i = 0; i < 3000; i++) {
      const holds = new Set(IDS.filter(() => r() < 0.3));
      let m = emptyLearner();
      for (const id of IDS) {
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const x = r();
          const h = holds.has(id);
          const a = x < (h ? 0.15 : 0.8) ? 'right' : x < (h ? 0.9 : 0.9) ? 'mis' : 'other';
          m = observe(m, { concept: CONCEPT[id], tests: [id], correct: a === 'right', ...(a === 'mis' ? { chose: id } : {}), options: 3 });
        }
      }
      const nudge = pick(m, 'adventure');
      if (nudge?.kind === 'practice') {
        suggested++;
        if (holds.has(nudge.mis as (typeof IDS)[number])) onTarget++;
      }
      if (holds.size === 0) {
        clean++;
        if (nudge) cleanNudged++;
      }
    }
    console.log('PIP accuracy', JSON.stringify({ suggested, precision: onTarget / suggested, clean, falseNudgeRate: cleanNudged / clean }));
    expect(onTarget / suggested).toBeGreaterThan(0.9);
    expect(cleanNudged / clean).toBeLessThan(0.1);
  });
});
