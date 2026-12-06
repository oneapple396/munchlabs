// @ts-check
/**
 * The check-up's findings from the answers, by fixed rules (shared by the page and the server). The AI then writes
 * them up for the child; when the AI can't be reached, the page shows these ready-made words instead.
 *
 * Three things are put together for each food group: how many foods from it the child tapped, how big they made its
 * slice of the plate next to Pip's guide plate, and (for water) the cups a day. The groups furthest under the guide
 * are what to eat more of; the ones at or over it are superpowers.
 */
import { CHECKUP, GUIDE_PLATE, LEVEL_UPS, PLATE_GROUPS, STRENGTHS, WATER_GOAL, WATER_MAX } from './questions.js';

/** @typedef {{ [question: string]: string[] } & { plate?: never, water?: never }} Picks */
/** @typedef {{ picks: Record<string, string[]>, plate: Record<string, number>, water: number }} Answers */
/** @typedef {{ headline: string, strengths: { title: string, text: string }[], levelUps: { title: string, tip: string, why: string }[], recipes: { id: string, why: string }[], cheer: string }} CheckupResult */

const PICKS = /** @type {import('./questions.js').PickQuestion[]} */ (CHECKUP.filter((q) => q.kind === 'pick'));

/** A starting plate: every group the same size. */
export const EVEN_PLATE = Object.fromEntries(PLATE_GROUPS.map((g) => [g.id, 20]));

/** @param {unknown} answers @returns {Answers | null} */
export function readAnswers(answers) {
  const a = /** @type {any} */ (answers);
  if (!a || typeof a !== 'object' || !a.picks || typeof a.picks !== 'object' || !a.plate || typeof a.plate !== 'object') return null;
  /** @type {Record<string, string[]>} */
  const picks = {};
  for (const q of PICKS) {
    const v = a.picks[q.id];
    if (!Array.isArray(v) || v.length > q.choices.length) return null;
    if (!v.every((id) => typeof id === 'string' && q.choices.some((c) => c.id === id))) return null;
    picks[q.id] = [...new Set(/** @type {string[]} */ (v))];
  }
  /** @type {Record<string, number>} */
  const plate = {};
  let sum = 0;
  for (const g of PLATE_GROUPS) {
    const n = a.plate[g.id];
    if (!Number.isInteger(n) || n < 0 || n > 100) return null;
    plate[g.id] = n;
    sum += n;
  }
  if (Math.abs(sum - 100) > 1) return null;
  if (!Number.isInteger(a.water) || a.water < 0 || a.water > WATER_MAX) return null;
  return { picks, plate, water: a.water };
}

/** The choices a child tapped in one question. @param {Answers} a @param {string} q */
const chosen = (a, q) => {
  const choices = PICKS.find((x) => x.id === q)?.choices ?? [];
  return (a.picks[q] ?? []).map((id) => choices.find((c) => c.id === id)).filter((c) => c && c.g !== 'none');
};

/** How many tapped foods belong to each group, across every question. @param {Answers} a */
export function tally(a) {
  /** @type {Record<string, number>} */
  const n = { fruit: 0, veg: 0, grain: 0, whole: 0, protein: 0, dairy: 0, sweet: 0, water: 0, sweetDrinks: 0, all: 0 };
  for (const q of PICKS)
    for (const c of chosen(a, q.id)) {
      if (!c) continue;
      n[c.g] = (n[c.g] ?? 0) + 1;
      if (c.whole) n.whole = (n.whole ?? 0) + 1;
      if (q.id === 'drinks' && c.g === 'sweet') n.sweetDrinks = (n.sweetDrinks ?? 0) + 1;
      n.all = (n.all ?? 0) + 1;
    }
  return n;
}

/** Points: how far a count is from enough (positive: eat more; negative: going well). @param {number} n @param {number} low @param {number} ok */
const fromCount = (n, low, ok) => (n < low ? 15 : n < ok ? 5 : -10);

/**
 * How much each group needs a boost (higher means eat more), from the tapped foods, the plate and the water.
 * @param {Answers} a
 */
export function needs(a) {
  const n = tally(a);
  const gap = (/** @type {keyof typeof GUIDE_PLATE} */ g) => GUIDE_PLATE[g] - (a.plate[g] ?? 0);
  // A group the child's plate already has at or over the guide is never an "eat more", even if they tapped few of
  // its foods: the page shows both plates side by side, so the advice must agree with them.
  const group = (/** @type {keyof typeof GUIDE_PLATE} */ g, /** @type {number} */ count) => (gap(g) <= 0 ? Math.min(gap(g) + count, 6) : gap(g) + count);
  const skipped = (a.picks.breakfast ?? []).includes('nothing') && chosen(a, 'breakfast').length === 0;
  return {
    veg: group('veg', fromCount(n.veg ?? 0, 4, 7)),
    fruit: group('fruit', fromCount(n.fruit ?? 0, 3, 6)),
    protein: group('protein', fromCount(n.protein ?? 0, 3, 5)),
    dairy: group('dairy', fromCount(n.dairy ?? 0, 2, 4)),
    water: (WATER_GOAL - a.water) * 5 + ((n.water ?? 0) === 0 ? 10 : 0) + ((n.sweetDrinks ?? 0) >= 3 ? 10 : 0),
    whole: (n.whole ?? 0) === 0 ? 12 : (n.whole ?? 0) < 2 ? 4 : -10,
    breakfast: skipped ? 14 : -10,
    sweet: (n.sweet ?? 0) >= 8 ? 10 : (n.sweet ?? 0) >= 5 ? 3 : -10,
  };
}

/** What is going well and what to eat more of (at most three), biggest first. @param {Answers} a */
export function findings(a) {
  const need = Object.entries(needs(a));
  const levelUps = need.filter(([, v]) => v > 6).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k]) => k);
  const strengths = need.filter(([k, v]) => v <= 0 && k !== 'sweet').sort((x, y) => x[1] - y[1]).map(([k]) => k);
  if ((tally(a).all ?? 0) >= 30) strengths.push('variety');
  if (!levelUps.length) levelUps.push('explore');
  return { strengths, levelUps };
}

const GROUP_WORDS = { veg: 'vegetables', fruit: 'fruit', protein: 'protein foods', dairy: 'milk foods', water: 'water', whole: 'whole grains', breakfast: 'breakfast', sweet: 'fruit and veggie snacks', explore: 'new foods' };

/** "vegetables, fruit and water" @param {string[]} keys */
export function eatMoreWords(keys) {
  const w = keys.map((k) => GROUP_WORDS[/** @type {keyof typeof GROUP_WORDS} */ (k)] ?? k);
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : (w[0] ?? '');
}

/** The ready-made result. @param {Answers} answers @returns {CheckupResult} */
export function localResult(answers) {
  const { strengths, levelUps } = findings(answers);
  /** @type {{ id: string, why: string }[]} */
  const recipes = [];
  for (let round = 0; recipes.length < 2 && round < 3; round++)
    for (const l of levelUps) {
      const up = LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)];
      const id = up?.recipes.find((r) => !recipes.some((x) => x.id === r));
      if (id && recipes.length < 2) recipes.push({ id, why: `For your “${up.title}” level-up.` });
    }
  return {
    headline: levelUps[0] === 'explore' ? 'Wow, your plate is full of superpowers!' : `Your body would love more ${eatMoreWords(levelUps)}!`,
    strengths: strengths.length
      ? strengths.slice(0, 3).map((s) => STRENGTHS[/** @type {keyof typeof STRENGTHS} */ (s)])
      : [{ title: 'Brave answerer', text: 'You answered every question honestly. That’s how every food explorer starts!' }],
    levelUps: levelUps.map((l) => {
      const { title, tip, why } = LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)];
      return { title, tip, why };
    }),
    recipes,
    cheer: 'Small changes add up. Pick one level-up to try this week!',
  };
}
