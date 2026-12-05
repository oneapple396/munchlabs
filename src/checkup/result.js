// @ts-check
/**
 * The check-up's findings from the answers, by fixed rules (shared by the page and the server). The AI then writes
 * them up for the child; when the AI can't be reached, the page shows these ready-made words instead.
 */
import { CHECKUP, LEVEL_UPS, STRENGTHS } from './questions.js';

/** @typedef {Record<string, string>} Answers */
/** @typedef {{ headline: string, strengths: { title: string, text: string }[], levelUps: { title: string, tip: string, why: string }[], recipes: { id: string, why: string }[], cheer: string }} CheckupResult */

/** @param {unknown} answers @returns {Answers | null} */
export function readAnswers(answers) {
  const a = /** @type {any} */ (answers);
  if (!a || typeof a !== 'object') return null;
  /** @type {Answers} */
  const out = {};
  for (const q of CHECKUP) {
    const v = a[q.id];
    if (typeof v !== 'string' || !q.answers.some((x) => x.id === v)) return null;
    out[q.id] = v;
  }
  return out;
}

/** What is going well and what to level up, in order of how much it helps (at most two level-ups). */
export function findings(/** @type {Answers} */ answers) {
  /** @type {string[]} */
  const strengths = [];
  /** @type {string[]} */
  const fixes = [];
  for (const q of CHECKUP) {
    const a = q.answers.find((x) => x.id === answers[q.id]);
    if (a?.strength && !strengths.includes(a.strength)) strengths.push(a.strength);
    if (a?.fix && !fixes.includes(a.fix)) fixes.push(a.fix);
  }
  // Sweet drinks and missing fruits and vegetables first: they make the biggest difference.
  const order = ['drinks', 'plants', 'fresh', 'snacks', 'breakfast'];
  fixes.sort((x, y) => order.indexOf(x) - order.indexOf(y));
  const levelUps = fixes.slice(0, 2);
  if (levelUps.length < 2) levelUps.push('explore');
  return { strengths, levelUps };
}

/** The ready-made result. @param {Answers} answers @returns {CheckupResult} */
export function localResult(answers) {
  const { strengths, levelUps } = findings(answers);
  const recipes = [];
  for (const l of levelUps) {
    const id = LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)]?.recipes.find((r) => !recipes.some((x) => x.id === r));
    if (id) recipes.push({ id, why: `For your “${LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)].title}” level-up.` });
  }
  return {
    headline: strengths.length >= 3 ? 'Wow, you have lots of food superpowers!' : strengths.length ? 'You have food superpowers already!' : 'Every food hero starts somewhere!',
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
