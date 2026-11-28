import { MISCONCEPTIONS, type ConceptId, type MisconceptionId } from './concepts';

/**
 * The Misconception Engine's learner model. Runs only in the browser; nothing leaves the device.
 *
 * Two small probabilistic models, both updated with Bayes' rule after every first attempt at a tagged question:
 *
 * 1. Concept mastery uses Bayesian Knowledge Tracing (Corbett & Anderson, 1994). For each concept it keeps
 *    P(known). An answer updates it using the probability of a slip (knows it, answers wrong) and a guess
 *    (doesn't know it, answers right), then adds a chance of learning from the feedback.
 * 2. Each misconception keeps log-odds that the learner holds it. Choosing an answer written to reveal that
 *    misconception is evidence for it; answering a question that tests it correctly is evidence against it.
 *    Predictions made before teaching count at half strength, because they are guesses by design.
 *
 * The parameters below are hand-set starting values (there is no training data from children yet). They were
 * chosen so that one wrong answer can never flag a misconception, and two consistent ones usually do.
 * `docs/AI-ENGINE.md` documents them and the evaluation on synthetic learners.
 */

export const PARAMS = {
  /** BKT: chance the concept is known before any evidence. */
  pKnown0: 0.25,
  /** BKT: chance of learning the concept from one practice opportunity with feedback. */
  pLearn: 0.12,
  /** BKT: chance someone who knows it still answers wrong. */
  pSlip: 0.1,
  /** Misconception: how common each one is before any evidence (prior). */
  prior: 0.15,
  /** P(choosing the misconception's answer | holds it). */
  pPickIfHeld: 0.75,
  /** P(answering a diagnostic question correctly | holds it). */
  pRightIfHeld: 0.15,
  /** Flagged as "suspected" at or above this posterior, and only with at least this much supporting evidence. */
  suspectAt: 0.6,
  minEvidence: 2,
  /** Treated as resolved below this posterior. */
  clearAt: 0.25,
  /** Mastery counts as demonstrated at or above this. */
  masteredAt: 0.85,
} as const;

export interface ConceptState {
  /** P(known). */
  p: number;
  /** Number of observations. */
  n: number;
  /** Highest P(known) reached, so a later slip after real mastery can be noticed (2D). */
  best?: number;
}
export interface MisconceptionState {
  /** Log-odds that the learner holds it. */
  lo: number;
  /** Times an answer matching the misconception was chosen. */
  hits: number;
  /** Diagnostic questions answered correctly. */
  clears: number;
}
export interface LearnerModel {
  concepts: Partial<Record<ConceptId, ConceptState>>;
  mis: Partial<Record<MisconceptionId, MisconceptionState>>;
  /** Practice sessions finished, by misconception id. */
  practiced: Partial<Record<MisconceptionId, number>>;
  /** Diagnostic follow-ups already asked, so each is asked once. */
  checked?: Partial<Record<MisconceptionId, number>>;
  /** What Pip has offered, and what the learner put off (2D). Times are milliseconds. */
  coach?: CoachMemory;
  /** The most recent answers the engine used as evidence, newest last (at most LOG_MAX), for the judges' view. */
  log?: LogEntry[];
}

export interface CoachMemory {
  /** When each offer was last shown. */
  shown: Record<string, number>;
  /** When each offer was last put off with "Not now". */
  dismissed: Record<string, number>;
  /** How many times each offer was put off. */
  dismissals: Record<string, number>;
  /** Misconceptions whose improvement Pip has already celebrated. */
  celebrated: Partial<Record<MisconceptionId, 1>>;
  /** When Pip last showed any offer. */
  last?: number;
}
export const emptyCoach = (): CoachMemory => ({ shown: {}, dismissed: {}, dismissals: {}, celebrated: {} });

export interface LogEntry {
  t: number;
  concept?: ConceptId;
  correct: boolean;
  chose?: MisconceptionId;
  tests?: MisconceptionId[];
  prediction?: boolean;
  /** Added by the judges' demo button, not by a real answer. */
  demo?: boolean;
}
export const LOG_MAX = 30;

export const emptyLearner = (): LearnerModel => ({ concepts: {}, mis: {}, practiced: {} });

/** One first-attempt answer to a tagged question. */
export interface Observation {
  concept?: ConceptId;
  /** Misconceptions this question can reveal (the ones its wrong choices are written for). */
  tests?: MisconceptionId[];
  correct: boolean;
  /** The misconception behind the chosen wrong answer, if it had one. */
  chose?: MisconceptionId;
  /** Number of choices, used for the chance of guessing right. */
  options: number;
  /** A prediction made before teaching: half-strength evidence, and no mastery update. */
  prediction?: boolean;
}

const logit = (p: number) => Math.log(p / (1 - p));
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Bayesian Knowledge Tracing step. */
export function bkt(prev: number, correct: boolean, options: number): number {
  const guess = clamp(1 / Math.max(2, options), 0.1, 0.5);
  const { pSlip: slip, pLearn: learn } = PARAMS;
  const posterior = correct ? (prev * (1 - slip)) / (prev * (1 - slip) + (1 - prev) * guess) : (prev * slip) / (prev * slip + (1 - prev) * (1 - guess));
  return clamp(posterior + (1 - posterior) * learn, 0.001, 0.999);
}

/** Log likelihood ratio for one observation about one misconception. */
export function misconceptionEvidence(o: Observation, m: MisconceptionId): number {
  const { pPickIfHeld, pRightIfHeld } = PARAMS;
  const wrongOptions = Math.max(1, o.options - 1);
  let llr = 0;
  if (o.chose === m) {
    // Someone without the misconception who gets it wrong picks among the wrong answers about evenly.
    const pPickIfNot = 0.35 / wrongOptions;
    llr = Math.log(pPickIfHeld / pPickIfNot);
  } else if (o.correct) {
    llr = Math.log(pRightIfHeld / 0.65);
  } else {
    // Wrong, but a different wrong answer: weak evidence against this particular misconception.
    llr = Math.log((1 - pPickIfHeld - pRightIfHeld) / (0.35 * (1 - 1 / wrongOptions) + 0.001));
    llr = Math.min(0, llr);
  }
  return o.prediction ? llr / 2 : llr;
}

export function observe(model: LearnerModel, o: Observation): LearnerModel {
  const next: LearnerModel = { ...model, concepts: { ...model.concepts }, mis: { ...model.mis } };
  if (o.concept && !o.prediction) {
    const prev = next.concepts[o.concept] ?? { p: PARAMS.pKnown0, n: 0 };
    const p = bkt(prev.p, o.correct, o.options);
    next.concepts[o.concept] = { p, n: prev.n + 1, best: Math.max(prev.best ?? prev.p, p) };
  }
  const tested = new Set<MisconceptionId>([...(o.tests ?? []), ...(o.chose ? [o.chose] : [])]);
  for (const m of tested) {
    const prev = next.mis[m] ?? { lo: logit(PARAMS.prior), hits: 0, clears: 0 };
    next.mis[m] = {
      lo: clamp(prev.lo + misconceptionEvidence(o, m), -8, 8),
      hits: prev.hits + (o.chose === m ? 1 : 0),
      clears: prev.clears + (o.correct ? 1 : 0),
    };
  }
  return next;
}

export type MisconceptionStatus = 'unknown' | 'unlikely' | 'uncertain' | 'suspected';

/**
 * What the evidence says about one misconception. "Suspected" needs both a high posterior and at least two
 * answers that matched it, so a single slip or lucky guess can never flag it.
 */
export function statusOf(model: LearnerModel, m: MisconceptionId): MisconceptionStatus {
  const s = model.mis[m];
  if (!s) return 'unknown';
  const p = sigmoid(s.lo);
  if (p >= PARAMS.suspectAt && s.hits >= PARAMS.minEvidence) return 'suspected';
  if (p <= PARAMS.clearAt) return 'unlikely';
  return 'uncertain';
}
export const probabilityOf = (model: LearnerModel, m: MisconceptionId) => sigmoid(model.mis[m]?.lo ?? logit(PARAMS.prior));

/** Misconceptions worth offering practice for, strongest evidence first. */
export function suspected(model: LearnerModel): MisconceptionId[] {
  return MISCONCEPTIONS.map((m) => m.id)
    .filter((id) => statusOf(model, id) === 'suspected')
    .sort((a, b) => probabilityOf(model, b) - probabilityOf(model, a));
}

/**
 * Misconceptions worth a one-question diagnostic follow-up: at least one matching answer, still uncertain (not yet
 * suspected, not unlikely), and not yet checked. Another matching answer usually confirms it (then practice is
 * offered); a right answer makes it unlikely. Chosen on development seeds only; see docs/AI-ENGINE.md.
 */
export function toCheck(model: LearnerModel): MisconceptionId[] {
  return MISCONCEPTIONS.map((m) => m.id).filter((id) => {
    const s = model.mis[id];
    return !!s && s.hits >= 1 && statusOf(model, id) === 'uncertain' && !(model.checked ?? {})[id];
  });
}

/** Concepts with demonstrated understanding (enough evidence, high mastery). */
export const mastered = (model: LearnerModel, c: ConceptId) => (model.concepts[c]?.n ?? 0) >= 2 && (model.concepts[c]?.p ?? 0) >= PARAMS.masteredAt;

export function noteChecked(model: LearnerModel, m: MisconceptionId): LearnerModel {
  return { ...model, checked: { ...(model.checked ?? {}), [m]: 1 } };
}

export function notePracticed(model: LearnerModel, m: MisconceptionId): LearnerModel {
  return { ...model, practiced: { ...model.practiced, [m]: (model.practiced[m] ?? 0) + 1 } };
}

/** Keeps only valid numbers from a stored model. */
export function sanitizeLearner(raw: unknown): LearnerModel {
  const out = emptyLearner();
  if (typeof raw !== 'object' || raw === null) return out;
  const r = raw as Record<string, Record<string, Record<string, unknown>>>;
  const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : null);
  for (const [k, v] of Object.entries(r.concepts ?? {})) {
    const p = num(v?.p, 0.001, 0.999);
    const n = num(v?.n, 0, 1e6);
    const best = num(v?.best, 0.001, 0.999);
    if (p !== null && n !== null) (out.concepts as Record<string, ConceptState>)[k] = best === null ? { p, n: Math.round(n) } : { p, n: Math.round(n), best };
  }
  for (const [k, v] of Object.entries(r.mis ?? {})) {
    const lo = num(v?.lo, -8, 8);
    if (lo === null) continue;
    (out.mis as Record<string, MisconceptionState>)[k] = { lo, hits: Math.round(num(v?.hits, 0, 1e6) ?? 0), clears: Math.round(num(v?.clears, 0, 1e6) ?? 0) };
  }
  for (const [k, v] of Object.entries((r.checked ?? {}) as Record<string, unknown>)) if (v === 1) (out.checked ??= {})[k as MisconceptionId] = 1;
  for (const [k, v] of Object.entries((r.practiced ?? {}) as Record<string, unknown>)) {
    const n = num(v, 0, 1e6);
    if (n !== null) (out.practiced as Record<string, number>)[k] = Math.round(n);
  }
  const c = (raw as Record<string, unknown>).coach as Record<string, Record<string, unknown> | number | undefined> | undefined;
  if (c && typeof c === 'object') {
    const times = (o: unknown) => Object.fromEntries(Object.entries((o ?? {}) as Record<string, unknown>).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)) as [string, number][]);
    out.coach = { shown: times(c.shown), dismissed: times(c.dismissed), dismissals: times(c.dismissals), celebrated: Object.fromEntries(Object.entries((c.celebrated ?? {}) as Record<string, unknown>).filter(([, v]) => v === 1)) as CoachMemory['celebrated'] };
    if (typeof c.last === 'number' && Number.isFinite(c.last)) out.coach.last = c.last;
  }
  const log = (raw as Record<string, unknown>).log;
  if (Array.isArray(log)) out.log = log.filter((e): e is LogEntry => !!e && typeof e === 'object' && typeof (e as LogEntry).t === 'number' && typeof (e as LogEntry).correct === 'boolean').slice(-LOG_MAX);
  return out;
}
