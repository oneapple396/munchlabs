/**
 * Finds which of a recipe's own ingredients a piece of step text talks about. Scoped to the recipe, so
 * "the oil" or "the beans" resolves to that recipe's oil or beans and nothing else.
 */
import { INGREDIENT_BY_ID } from '../../engine/data/ingredients';
import type { IngredientLine } from '../../engine/nutrition/types';

/** Short names used in recipe steps. */
const SHORT: Record<string, string[]> = {
  'olive-oil': ['oil'], 'canola-oil': ['oil'], 'sesame-oil': ['sesame oil'], 'coconut-oil': ['oil'],
  'black-beans': ['beans'], 'white-beans': ['beans'], 'kidney-beans': ['beans'],
  'cherry-tomatoes': ['tomatoes'], 'canned-tomatoes': ['tomatoes'], tomato: ['tomato', 'tomatoes'],
  'red-bell-pepper': ['pepper', 'peppers', 'bell pepper', 'bell peppers'], 'black-pepper': ['pepper'],
  'whole-wheat-pasta': ['pasta', 'spaghetti', 'noodles', 'penne'], pasta: ['pasta', 'spaghetti', 'noodles'], macaroni: ['pasta', 'macaroni'], 'whole-wheat-macaroni': ['pasta', 'macaroni', 'whole-wheat macaroni'],
  'whole-wheat-tortilla': ['tortilla', 'tortillas'], 'corn-tortilla': ['tortilla', 'tortillas'], 'whole-wheat-bread': ['bread', 'toast'], 'whole-wheat-pita': ['pita', 'pitas'], 'whole-wheat-bun': ['bun', 'buns'],
  'whole-wheat-crackers': ['crackers'],
  'chicken-breast': ['chicken'], 'raw-chicken-breast': ['chicken', 'chicken strips'], 'ground-turkey': ['turkey'], 'ground-beef': ['beef'], salmon: ['salmon', 'fillets'], cod: ['cod', 'fillets'],
  tuna: ['tuna'], tofu: ['tofu', 'tofu “yogurt”'],
  'greek-yogurt': ['yogurt'], 'cottage-cheese': ['cottage cheese'], cheddar: ['cheese', 'cheddar'], mozzarella: ['mozzarella', 'cheese'], parmesan: ['parmesan'], feta: ['feta'],
  'dark-chocolate': ['chocolate', 'dark chocolate'], 'chocolate-chips': ['chips', 'chocolate chips'], 'cocoa-powder': ['cocoa'],
  'brown-rice': ['rice', 'brown rice'], 'white-rice': ['rice', 'white rice'], quinoa: ['quinoa'],
  sugar: ['sugar', 'sugars'], 'brown-sugar': ['brown sugar', 'sugar', 'sugars'], flour: ['flour', 'flours', 'both flours'], 'whole-wheat-flour': ['whole-wheat flour', 'flour', 'flours', 'both flours'],
  'rolled-oats': ['oats', 'oat flour', 'gluten-free oats'], 'ground-flaxseed': ['flaxseed', 'ground flaxseed', 'flax “egg”', 'flax “eggs”'],
  egg: ['egg', 'eggs', 'whites'], 'vegetable-broth': ['broth'], marinara: ['marinara'], 'soy-sauce': ['soy sauce'], blueberries: ['blueberries'], mango: ['mango'], 'sweet-potato': ['sweet potatoes', 'sweet potato', 'potatoes'],
  'red-potato': ['potatoes'], popcorn: ['popcorn', 'popcorn kernels', 'kernels'], breadcrumbs: ['breadcrumbs', 'crumbs'], vanilla: ['vanilla'], 'green-onion': ['green onion', 'green onions'], romaine: ['romaine'],
  'peanut-butter': ['peanut butter'], milk: ['milk'], 'soy-milk': ['soy milk', 'milk'], 'pumpkin-seeds': ['pumpkin seeds', 'seeds'], 'chia-seeds': ['chia seeds', 'chia'], cilantro: ['cilantro'], basil: ['basil'],
  ginger: ['ginger'], lentils: ['lentils'], applesauce: ['applesauce'], 'lemon-juice': ['lemon juice'], 'lime-juice': ['lime juice', 'lime'], 'cayenne': ['cayenne'], edamame: ['edamame'], chickpeas: ['chickpeas'],
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function plurals(w: string): string[] {
  if (w.includes('“') || /s$/.test(w)) return [w];
  if (/(to|ch|sh|x)$/.test(w)) return [w, `${w}es`, `${w}s`];
  if (/[^aeiou]y$/.test(w)) return [w, `${w.slice(0, -1)}ies`];
  return [w, `${w}s`];
}

function wordsFor(id: string): string[] {
  const ing = INGREDIENT_BY_ID[id];
  const all = [ing?.name ?? id, ...(ing?.aliases ?? []), ...(SHORT[id] ?? [])].map((w) => w.toLowerCase());
  return [...new Set(all.flatMap(plurals))];
}

export interface Mention {
  id: string;
  start: number;
  end: number;
  word: string;
}

/** Ingredients named in the text, in order. One word can name two lines ("both sugars"). */
export function findMentions(text: string, lines: Pick<IngredientLine, 'ingredientId'>[]): Mention[] {
  const t = text.toLowerCase();
  const ids = [...new Set(lines.map((l) => l.ingredientId))];
  const byWord = new Map<string, string[]>();
  for (const id of ids) for (const w of wordsFor(id)) byWord.set(w, [...(byWord.get(w) ?? []), id]);
  const words = [...byWord.keys()].sort((a, b) => b.length - a.length);
  const taken = new Array<boolean>(t.length).fill(false);
  const out: Mention[] = [];
  for (const w of words) {
    const re = new RegExp(`(?<![\\w“-])${esc(w)}(?![\\w-])`, 'g');
    for (const m of t.matchAll(re)) {
      const start = m.index!;
      const end = start + w.length;
      if (taken.slice(start, end).some(Boolean)) continue;
      // Look-alikes: "cooking water", "oil 6 cups" is fine, "a squeeze of lemon" belongs to lemon juice.
      if (w === 'toast' && !/\b(the|with|on|serve with)\s+(the\s+)?$/.test(t.slice(0, start))) continue; // the verb "toast"
      for (let i = start; i < end; i++) taken[i] = true;
      let named = byWord.get(w)!;
      if (named.length > 1) named = disambiguate(w, named, t, start);
      for (const id of named) out.push({ id, start, end, word: w });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

function disambiguate(word: string, ids: string[], t: string, start: number): string[] {
  if (word === 'pepper' && ids.includes('black-pepper')) {
    // "salt and pepper", "with pepper" is the spice; "onion and pepper", "the pepper" is the vegetable.
    const before = t.slice(0, start);
    const spice = /\b(salt|parmesan|juice|onion, cucumber, salt)(,| and|, and)\s*$/.test(before) || /salt[^.]{0,12}$/.test(before);
    return ids.filter((i) => (i === 'black-pepper') === spice);
  }
  // "cheese" when a recipe has two cheeses, "oil" when it has two oils, "sugars": all of them.
  return ids;
}

const VEG = new Set(['vegetable']);
const DRY = new Set(['flour', 'whole-wheat-flour', 'rolled-oats', 'sugar', 'brown-sugar', 'baking-powder', 'baking-soda', 'salt', 'cinnamon', 'cocoa-powder', 'ground-flaxseed']);
const BERRIES = new Set(['strawberries', 'raspberries', 'blueberries']);

/** Group words ("everything", "the vegetables", "dry ingredients") resolved to recipe lines. */
export function groupMentions(text: string, lines: IngredientLine[], used: Set<string>): string[] {
  const t = text.toLowerCase();
  const ids = lines.filter((l) => !l.optional).map((l) => l.ingredientId);
  if (/\beverything else\b/.test(t)) return ids.filter((i) => !used.has(i));
  if (/\beverything\b|\ball (the )?ingredients\b/.test(t)) return ids;
  const out: string[] = [];
  if (/\bdry ingredients\b/.test(t)) out.push(...ids.filter((i) => DRY.has(i)));
  if (/\bvegetables\b/.test(t)) out.push(...ids.filter((i) => VEG.has(INGREDIENT_BY_ID[i]?.category ?? '') && !['garlic', 'ginger', 'salsa'].includes(i)));
  if (/\bberries\b/.test(t)) out.push(...ids.filter((i) => BERRIES.has(i)));
  if (/\bfruit\b/.test(t)) out.push(...ids.filter((i) => INGREDIENT_BY_ID[i]?.category === 'fruit' && !/juice/.test(i)));
  return out;
}
