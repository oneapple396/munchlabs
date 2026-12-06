import { getFood, GROUP_INFO, listWords } from '../foods/foods';
import { PART } from '../narration/parts';
import { helps, helpersOf } from '../foods/helpers';
import { GROUPS, type FoodGroup } from '../foods/types';
import type { Screen } from './types';

/**
 * Everything the app can say aloud in lessons, in one place. Screens build their spoken sentences with these
 * functions, and the narration clip list is made from `screenSpeech`, so every sentence a child can hear has a
 * pregenerated clip (a test checks this).
 */

/** One section of an explainer as it is read aloud: its heading, then its text. */
export const readSection = (x: { head: string; text: string }) => `${sentence(x.head)} ${x.text.trim()}`;
const sentence = (x: string) => (/[.!?…”]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`);
const join = (...parts: (string | undefined | false)[]) =>
  parts
    .filter((x): x is string => !!x && !!x.trim())
    .map(sentence)
    .join(' ');

/**
 * The order choices are shown in. Lessons are written with the right answer first, so without this a child could
 * learn to tap the first button. Fixed per question (the same every time), so narration, retries and replays agree.
 */
export function choiceOrder(title: string, n: number): number[] {
  let h = 2166136261;
  for (const ch of title) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** What a screen reads when it opens (and when Listen is pressed): everything a child needs to start. */
export function introText(s: Screen): string {
  switch (s.kind) {
    case 'choose':
      return join(s.title, s.claim, s.prompt, `Choices: ${choiceOrder(s.title, s.choices.length).map((i) => sentence(s.choices[i]!.label)).join(' ')}`);
    case 'compare':
      return join(s.title, s.prompt, `${getFood(s.foods[0]).name}, or ${getFood(s.foods[1]).name}?`);
    case 'protein':
    case 'bone':
    case 'plate-groups':
      return join(s.title, s.prompt, s.note);
    case 'label':
      return join(s.title, s.prompt, s.guide);
    case 'digestion':
      return join(s.title, s.prompt, s.time);
    case 'reveal':
      return join(s.title, s.body, 'Tap each card');
    case 'ranges':
      return join(s.title, s.body, ...s.rows.map((r) => `${r.label}: ${r.low.toLocaleString('en-US')} to ${r.high.toLocaleString('en-US')} ${s.unit}`));
    case 'examples':
      return join(s.title, s.body, `Examples: ${s.items.map((i) => i.label).join(', ')}`);
    case 'learn':
    case 'jobs':
      return join(s.title, s.body);
    case 'story':
      // One part per story part, so the story stage can follow the reading (see PART).
      return [sentence(s.title), ...s.beats.map((x) => readSection(x))].join(PART);
    case 'read':
      // One part per section, so the diagram can follow the reading (see PART).
      return [sentence(s.title), ...s.sections.map((x) => readSection(x))].join(PART);
    default:
      return join(s.title, 'prompt' in s ? s.prompt : undefined);
  }
}

/* ---------- Feedback for multiple-choice questions ---------- */

const rightIdx = (s: Extract<Screen, { kind: 'choose' }>) => s.choices.map((c, i) => (c.correct ? i : -1)).filter((i) => i >= 0);

export function chooseFeedback(s: Extract<Screen, { kind: 'choose' }>, picked: readonly number[]) {
  const right = rightIdx(s);
  const ok = picked.length === right.length && picked.every((i) => right.includes(i));
  const reveal = `${ok ? '' : `${s.choices[picked[0]!]!.why} `}${s.reveal ?? right.map((i) => s.choices[i]!.why).join(' ')}`.trim();
  const rightText = s.multi
    ? s.choices.every((c) => c.correct)
      ? `All of them! ${s.choices.map((c) => c.why).join(' ')}`
      : right.map((i) => s.choices[i]!.why).join(' ')
    : (s.choices[picked[0]!]?.why ?? '');
  const wrong = picked.filter((i) => !right.includes(i));
  const missing = right.filter((i) => !picked.includes(i));
  const hint = wrong.length ? s.choices[wrong[0]!]!.why : `Nearly! There ${missing.length === 1 ? 'is one more' : 'are more'} to find.`;
  const answer = `${hint} The answer: ${listWords(right.map((i) => s.choices[i]!.label))}.`;
  return { ok, reveal, right: rightText, hint, answer };
}

/* ---------- Other screens ---------- */

export const sortWrong = (why: string) => `Not that one. ${why}`;
export const SORT_DONE = 'You sorted them all!';
/** Shown, not spoken: a drag that ended outside every box. */
export const SORT_MISSED = 'Drop it inside one of the boxes.';
export const MATCH_DONE = 'All matched!';
export const ORDER_DONE = 'That’s the journey your food takes!';
export const ORDER_FIRST = 'Not yet! What happens first, when food goes in?';
export const orderAfter = (label: string) => `Not yet. What comes after the ${label.toLowerCase()}?`;
export const labelled = (label: string, text: string) => `${label}. ${text}`;
export const compareMissed = (why: string) => `Good guess! The bars show it. ${why}`;
export const chartGuess = (right: boolean, why: string) => (right ? `Yes! ${why}` : `Good guess! ${why}`);
export const groupLine = (g: FoodGroup, text: string) => `${GROUP_INFO[g].name}. ${text}`;
export const trailText = (steps: readonly { text: string }[]) => steps.map((x) => x.text).join(' ');
export const detectHint = (wrong: string | undefined) => (wrong ? `${getFood(wrong).name} has only a little of that. Look again!` : 'There are more to find!');
export const detectAnswer = (why: string, answer: readonly string[]) => `${why} (${listWords(answer.map((f) => getFood(f).name))})`;
export const plateServed = (covered: readonly FoodGroup[]) => `${listWords(covered.map((g) => GROUP_INFO[g].name.toLowerCase()))}. What a team!`;
export const plateShort = (n: number) => `That plate has ${n} ${n === 1 ? 'group' : 'groups'}. Try adding a food from another group.`;

/** Plate board lines (lesson plate screens). */
export const boardAdd = (food: string) => `${getFood(food).name}!`;
export const boardSwap = (food: string) => `Swapped in: ${getFood(food).name}!`;
export const boardBack = (food: string) => `${getFood(food).name} is back on the shelf.`;
export const boardFull = (surface: 'plate' | 'lunchbox') => `The ${surface} is full. Tap a food on it to swap it or take it off.`;

/** A food's card, read by its Listen button. */
export function foodCardText(id: string, groupSentence: string): string {
  const f = getFood(id);
  return `${f.name}. ${f.blurb} ${groupSentence} It helps with ${listWords(helpersOf(id).map((h) => h.name.toLowerCase()))}.`;
}

const subsets = <T,>(xs: readonly T[]): T[][] => xs.reduce<T[][]>((acc, x) => [...acc, ...acc.map((a) => [...a, x])], [[]]).filter((a) => a.length);

/** Every sentence a screen can say: its introduction and every piece of feedback or tapped content. */
export function screenSpeech(s: Screen): string[] {
  const out = [introText(s)];
  switch (s.kind) {
    case 'learn':
      for (const n of s.notes ?? []) out.push(n.text);
      break;
    case 'read':
      for (const w of s.words ?? []) out.push(labelled(w.term, w.text));
      break;
    case 'reveal':
      for (const c of s.cards) out.push(labelled(c.label, c.text));
      break;
    case 'choose':
      for (const picked of subsets(s.choices.map((_, i) => i))) {
        if (!s.multi && picked.length > 1) continue;
        const f = chooseFeedback(s, picked);
        if (s.predict) out.push(f.reveal);
        else if (f.ok) out.push(f.right);
        else out.push(f.hint, f.answer);
      }
      break;
    case 'flavor':
      out.push(s.open, s.blocked);
      break;
    case 'steps':
      for (const st of s.steps) out.push(labelled(st.title, st.text));
      break;
    case 'sort':
      for (const it of s.items) out.push(it.why, sortWrong(it.why));
      out.push(SORT_DONE);
      break;
    case 'match':
      for (const p of s.pairs) out.push(p.why);
      out.push(MATCH_DONE);
      break;
    case 'order':
      for (const st of s.steps) out.push(labelled(st.label, st.text), orderAfter(st.label));
      out.push(ORDER_DONE, ORDER_FIRST);
      break;
    case 'compare':
      out.push(s.why, compareMissed(s.why));
      break;
    case 'plate-groups':
      for (const g of GROUPS) out.push(groupLine(g, s.groups[g].text));
      break;
    case 'body':
      for (const sp of s.spots) out.push(labelled(sp.label, sp.text));
      break;
    case 'digestion':
      for (const st of s.stops) out.push(labelled(st.label, st.text));
      break;
    case 'glucose':
      out.push(...s.steps);
      break;
    case 'protein':
      out.push(s.chain, s.folded, ...s.uses.map((u) => u.text));
      break;
    case 'chart':
      out.push(chartGuess(true, s.why), chartGuess(false, s.why));
      break;
    case 'label':
      for (const sp of s.spots) out.push(sp.text);
      break;
    case 'oxygen':
      out.push(...s.steps, s.iron);
      break;
    case 'bone':
      out.push(s.feed, s.parts.outer, s.parts.spongy, s.parts.growth);
      break;
    case 'origin':
      for (const t of s.trails) out.push(trailText(t.steps));
      break;
    case 'detect': {
      const answer = s.foods.filter((f) => s.jobs.every((j) => helps(f, j)));
      out.push(s.why, detectAnswer(s.why, answer), detectHint(undefined));
      for (const f of s.foods) if (!answer.includes(f)) out.push(detectHint(f));
      break;
    }
    case 'plate': {
      const seen = new Set<string>();
      for (const combo of subsets(GROUPS)) {
        if (combo.length >= s.groups) seen.add(plateServed(combo));
      }
      out.push(...seen);
      for (let n = 0; n < s.groups; n++) out.push(plateShort(n));
      for (const f of s.foods) out.push(boardAdd(f), boardSwap(f), boardBack(f));
      out.push(boardFull('plate'));
      break;
    }
  }
  return out.filter((t) => t && t.trim());
}

