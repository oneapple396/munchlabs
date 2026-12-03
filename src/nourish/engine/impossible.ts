/**
 * Requests that can't be done as asked, explained honestly instead of quietly answered with something else:
 *
 * - a contradiction inside the request ("a nut-free almond cake", "vegan scrambled eggs");
 * - a food the person can't have, from saved preferences or something said earlier in the chat
 *   ("almond cake" with a tree-nut allergy saved);
 * - an ingredient the person said they don't have ("an omelette" after "I'm out of eggs").
 *
 * The answer says what can't be done and why, then offers the closest thing that does fit.
 */
import { INGREDIENT_BY_ID, ingredientName } from './data/ingredients';
import { DIET_BLOCKS, dietLabel } from './constraints';
import type { Allergen } from '../preferences/types';
import type { DietNeed } from './nlp/slots';

export interface Impossible {
  ingredientId: string;
  /** Where the clashing rule came from. */
  source: 'message' | 'saved' | 'kitchen';
  /** The rule it breaks, in a few words ("nut-free", "your peanut allergy"). */
  rule: string;
  /** Why, in plain words ("almonds are tree nuts"). */
  why: string;
  /** A real product or fact worth knowing (lactose-free milk exists in stores, for example). */
  note?: string;
}

const ALLERGEN_WORD: Record<Allergen, string> = {
  milk: 'dairy', eggs: 'egg', peanuts: 'peanuts', 'tree-nuts': 'tree nuts', wheat: 'wheat', soy: 'soy', sesame: 'sesame', fish: 'fish', shellfish: 'shellfish',
};

const plural = (name: string) => /[^s]s$/.test(name) || /\b(oats|beans|lentils|chickpeas)\b/.test(name);

/** Why an ingredient breaks an allergy or diet, e.g. "almonds are tree nuts", "milk is dairy". */
/** The everyday name ("milk", not "1% milk"; "chicken breast", not "cooked chicken breast"). */
export function plainName(id: string): string {
  return ingredientName(id)
    .replace(/^(canned|dried|frozen|plain nonfat|cooked|1%|unsweetened|low-fat|firm|part-skim|grated|semisweet|ground|air-popped|93% lean|80\/20|shredded) /i, '')
    .replace(/ \(.*\)$/, '');
}

/** "eggs" rather than "egg" when the food is usually counted. */
export function countable(id: string): string {
  const name = plainName(id);
  return INGREDIENT_BY_ID[id]?.aliases.includes(`${name}s`) ? `${name}s` : name;
}

export function explainConflict(id: string, allergy: Allergen | null, diet: DietNeed | null): string {
  const ing = INGREDIENT_BY_ID[id]!;
  const name = plainName(id);
  const be = plural(name) ? 'are' : 'is';
  const flags = ing.flags ?? [];
  if (allergy) {
    const word = ALLERGEN_WORD[allergy];
    const itIs = (allergy === 'tree-nuts' || allergy === 'peanuts') && ing.category === 'nut-seed';
    return itIs ? `${name} ${be} ${word}` : `${name} ${plural(name) ? 'contain' : 'contains'} ${word}`;
  }
  if (diet === 'dairy-free' || (diet === 'vegan' && flags.includes('dairy'))) return `${name} ${be} dairy`;
  if ((diet === 'vegan' || diet === 'vegetarian' || diet === 'pescatarian') && flags.some((f) => ['meat', 'poultry', 'red-meat', 'pork'].includes(f))) return `${name} ${be} meat`;
  if ((diet === 'vegan' || diet === 'vegetarian') && flags.includes('fish')) return `${name} ${be} fish`;
  if (diet === 'vegan' && flags.includes('honey')) return `${name} comes from bees`;
  if (diet === 'vegan' && (flags.includes('egg') || ing.contains.includes('eggs'))) return `${name} ${be} an animal food`;
  if (diet === 'egg-free') return `${name} ${plural(name) ? 'contain' : 'contains'} egg`;
  if (diet === 'gluten-free') return `${name} ${plural(name) ? 'contain' : 'contains'} gluten`;
  if (diet === 'nut-free') {
    const kind = ing.contains.includes('peanuts') ? 'peanuts' : 'tree nuts';
    return ing.category === 'nut-seed' ? `${name} ${be} ${kind}` : `${name} ${plural(name) ? 'contain' : 'contains'} ${kind}`;
  }
  return `${name} ${be} not ${dietLabel(diet ?? '')}`;
}

/** Facts about store products that make a "can't" more useful (Nourish has no data for these products). */
export function storeNoteFor(id: string, rule: string, norm: string): string | undefined {
  if (id === 'milk' && /\blactose\b/.test(norm))
    return 'Lactose-free cow’s milk is sold in stores: the lactose is broken down with an enzyme, but it is still dairy, so it isn’t safe for a milk allergy. I can’t turn regular milk into lactose-free milk in a recipe.';
  if (id === 'milk' && /dairy|vegan/.test(rule)) return 'Plant milks (soy, oat, almond) are different drinks rather than dairy-free cow’s milk; unsweetened soy milk is the closest swap I have data for.';
  if (/cheddar|mozzarella|parmesan|feta|cheese/.test(id) && /dairy|vegan/.test(rule)) return 'Plant-based “cheeses” are sold in stores, but I don’t have nutrition data for them, so I can’t build a recipe around one.';
  if (id === 'butter' && /dairy|vegan/.test(rule)) return 'Plant-based butters are sold in stores; in cooking, oils like canola or olive oil are the swaps I have data for.';
  if ((id === 'pasta' || id === 'flour' || /bread|tortilla/.test(id)) && /gluten/.test(rule)) return 'Gluten-free pastas, flours and breads are sold in stores, but I don’t have data for them yet.';
  return undefined;
}

export interface ImpossibleInput {
  /** Foods the request asks for (named without "no"/"without"). */
  requested: string[];
  /** Restrictions stated in this message. */
  messageAllergies: Allergen[];
  messageDiet: DietNeed[];
  /** Restrictions from saved preferences and earlier in the conversation. */
  savedAllergies: Allergen[];
  savedDiet: DietNeed[];
  /** Ingredients the person said they don't have. */
  missing: string[];
  norm: string;
}

/** The first food in the request that can't be part of the answer, and why — or null when everything fits. */
export function findImpossible(x: ImpossibleInput): Impossible | null {
  for (const id of x.requested) {
    const ing = INGREDIENT_BY_ID[id];
    if (!ing) continue;
    for (const [allergies, diets, source] of [
      [x.messageAllergies, x.messageDiet, 'message'],
      [x.savedAllergies, x.savedDiet, 'saved'],
    ] as const) {
      const a = allergies.find((al) => ing.contains.includes(al));
      if (a) {
        const rule = source === 'message' ? `${ALLERGEN_WORD[a]}-free` : `your ${ALLERGEN_WORD[a].replace(/s$/, '')} allergy`;
        return { ingredientId: id, source, rule, why: explainConflict(id, a, null), note: storeNoteFor(id, rule, x.norm) };
      }
      const d = diets.find((dt) => DIET_BLOCKS[dt]?.(ing));
      if (d) {
        // "Lactose-free cow's milk": milk is lactose itself, which is a different point from "dairy-free".
        if (source === 'message' && id === 'milk' && /\blactose\b/.test(x.norm))
          return { ingredientId: id, source, rule: 'lactose-free', why: 'regular cow’s milk naturally contains lactose (milk sugar)', note: storeNoteFor(id, 'lactose', x.norm) };
        const rule = source === 'message' ? dietLabel(d).toLowerCase() : `your ${dietLabel(d).toLowerCase()} diet`;
        return { ingredientId: id, source, rule, why: explainConflict(id, null, d), note: storeNoteFor(id, rule, x.norm) };
      }
    }
    if (x.missing.includes(id)) return { ingredientId: id, source: 'kitchen', rule: 'what you have', why: `you told me you don’t have ${countable(id)}` };
  }
  return null;
}
