import { FOODS } from '../foods/foods';
import { per100 } from '../foods/helpers';
import type { NutrientKey } from '../foods/helpers';
import type { FoodGroup } from '../foods/types';

/**
 * Teach the AI: a tiny machine-learning model that runs in the browser, nothing sent anywhere.
 *
 * The AI never sees a food's picture or name, only "clues": numbers from USDA data for 100 grams of it (sugar,
 * fibre, protein and so on). A child labels example foods, and the model learns from exactly those labels, right or
 * wrong. To guess a new food it finds the 3 examples whose clues are most alike (k-nearest neighbours) and lets them
 * vote, so it can always say why: "it looks most like the strawberries you showed me".
 */

export interface Clue {
  key: NutrientKey;
  label: string;
}
/** The clues the AI looks at, in words a child knows. */
export const CLUES: Clue[] = [
  { key: 'totalSugars', label: 'Sugar' },
  { key: 'fiber', label: 'Fibre' },
  { key: 'protein', label: 'Protein' },
  { key: 'fat', label: 'Fat' },
  { key: 'carbs', label: 'Starch and sugar' },
  { key: 'water', label: 'Water' },
  { key: 'calcium', label: 'Calcium' },
  { key: 'vitaminC', label: 'Vitamin C' },
];

export type Task = 'fruit-veg' | 'groups';
export const TASKS: { id: Task; title: string; about: string; groups: FoodGroup[]; teach: number; test: number }[] = [
  { id: 'fruit-veg', title: 'Fruit or vegetable?', about: 'Two groups. A good first try!', groups: ['fruit', 'vegetable'], teach: 8, test: 6 },
  { id: 'groups', title: 'Which food group?', about: 'All five groups. Harder for the AI!', groups: ['fruit', 'vegetable', 'grain', 'protein', 'dairy'], teach: 12, test: 8 },
];

/** Plain foods from one group, not drinks: the ones a child can label fairly. */
export const poolFor = (groups: FoodGroup[]) =>
  FOODS.filter((f) => f.groups.length === 1 && groups.includes(f.groups[0]!) && (f.kind === 'single' || f.id === 'milk') && !/juice|drink|chocolate|fruit-yogurt/.test(f.id));

/** Clue numbers squashed onto a similar scale, so a big number (like water) doesn't drown out a small one. */
export function features(id: string): number[] {
  return CLUES.map((c) => Math.log1p(Math.max(0, per100(id, c.key))));
}
/** How high each clue is for a food compared with the others (0 to 1), for the clue bars. */
export function clueLevels(id: string, pool: string[]): number[] {
  return CLUES.map((_, i) => {
    const all = pool.map((p) => features(p)[i]!);
    const max = Math.max(...all, 1e-9);
    return features(id)[i]! / max;
  });
}

export interface Example {
  id: string;
  label: FoodGroup;
}
export interface Guess {
  label: FoodGroup;
  /** How many of the nearest examples voted for it, out of `of`. */
  votes: number;
  of: number;
  /** The examples it looked most like, nearest first. */
  like: Example[];
}

/** Scales every clue by how much it varies among the examples, so all clues count fairly. */
function scaler(ids: string[]) {
  const rows = ids.map(features);
  const n = CLUES.length;
  const mean = Array.from({ length: n }, (_, i) => rows.reduce((a, r) => a + r[i]!, 0) / Math.max(rows.length, 1));
  const sd = Array.from({ length: n }, (_, i) => Math.sqrt(rows.reduce((a, r) => a + (r[i]! - mean[i]!) ** 2, 0) / Math.max(rows.length, 1)) || 1);
  return (id: string) => features(id).map((v, i) => (v - mean[i]!) / sd[i]!);
}

/** The model's guess for a food, from the examples it was taught. Null if it hasn't been taught anything. */
export function guess(examples: Example[], id: string, k = 3): Guess | null {
  if (!examples.length) return null;
  const scale = scaler([...examples.map((e) => e.id), id]);
  const me = scale(id);
  const near = examples
    .map((e) => ({ e, d: Math.hypot(...scale(e.id).map((v, i) => v - me[i]!)) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(k, examples.length));
  const count = new Map<FoodGroup, number>();
  near.forEach(({ e }, i) => count.set(e.label, (count.get(e.label) ?? 0) + (i === 0 ? 1.01 : 1)));
  const [label, votes] = [...count.entries()].sort((a, b) => b[1] - a[1])[0]!;
  return { label, votes: Math.round(votes), of: near.length, like: near.map((x) => x.e) };
}

/** A fresh shuffle each round, so every game teaches and tests different foods. */
export function shuffle<T>(xs: T[], random = Math.random): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Foods to teach and to test, with every group in the teaching set at least once. */
export function makeRound(task: Task, random = Math.random): { teach: string[]; test: string[] } {
  const t = TASKS.find((x) => x.id === task)!;
  const pool = shuffle(poolFor(t.groups), random);
  const teach: string[] = [];
  for (const g of t.groups) {
    const f = pool.find((x) => x.groups[0] === g && !teach.includes(x.id));
    if (f) teach.push(f.id);
  }
  for (const f of pool) if (teach.length < t.teach && !teach.includes(f.id)) teach.push(f.id);
  const test = pool.filter((f) => !teach.includes(f.id)).slice(0, t.test).map((f) => f.id);
  return { teach: shuffle(teach, random), test };
}
