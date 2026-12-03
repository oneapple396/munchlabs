/**
 * Allergen vocabulary: the words people use for each major allergen, including common derivative
 * ingredients that appear on labels (e.g. whey and casein are milk proteins). Used to understand
 * allergies typed in free text or chat. This is a fixed list, not a complete database: Nourish always
 * asks people to read labels and never promises a recipe is allergen-free.
 *
 * Sources for derivative terms: FDA "Food Allergies: What You Need to Know" and FARE label-reading
 * guides (common, well-documented derivatives only).
 */
import type { Allergen } from '../preferences/types';
import { normalize } from './nlp/text';

export const ALLERGEN_TERMS: Record<Allergen, string[]> = {
  milk: ['milk', 'dairy', 'lactose', 'casein', 'caseinate', 'whey', 'butter', 'ghee', 'cheese', 'cream', 'yogurt', 'yoghurt', 'milk solids', 'curds'],
  eggs: ['egg', 'eggs', 'albumin', 'albumen', 'mayonnaise', 'mayo', 'meringue'],
  fish: ['fish', 'salmon', 'tuna', 'cod', 'anchovy', 'anchovies', 'tilapia', 'sardine', 'sardines', 'fish sauce'],
  shellfish: ['shellfish', 'shrimp', 'prawn', 'prawns', 'crab', 'lobster', 'crayfish', 'scallop', 'scallops', 'clam', 'clams', 'mussel', 'mussels', 'oyster', 'oysters', 'crustacean', 'crustaceans'],
  'tree-nuts': [
    'tree nut', 'tree nuts', 'nut', 'nuts', 'almond', 'almonds', 'walnut', 'walnuts', 'cashew', 'cashews', 'pecan', 'pecans', 'pistachio', 'pistachios',
    'hazelnut', 'hazelnuts', 'macadamia', 'brazil nut', 'brazil nuts', 'pine nut', 'pine nuts', 'praline', 'marzipan', 'almond milk',
  ],
  peanuts: ['peanut', 'peanuts', 'nut', 'nuts', 'groundnut', 'groundnuts', 'peanut butter', 'arachis'],
  wheat: ['wheat', 'gluten', 'flour', 'semolina', 'durum', 'spelt', 'farro', 'couscous', 'bulgur', 'seitan', 'wheat flour'],
  soy: ['soy', 'soya', 'soybean', 'soybeans', 'tofu', 'edamame', 'tempeh', 'miso', 'soy sauce', 'tamari', 'soy milk'],
  sesame: ['sesame', 'sesame seed', 'sesame seeds', 'tahini', 'benne'],
};

const has = (text: string, phrase: string) => new RegExp(`(?:^|[^a-z])${phrase.replace(/ /g, '\\s+')}(?:[^a-z]|$)`).test(text);

/** Look-alikes that are NOT the allergen: "peanut butter" isn't dairy, "coconut milk" isn't milk. */
const NOT_DAIRY = /\b(peanut|almond|cashew|nut|seed|sunflower|apple|cocoa|shea|soy|oat|coconut|rice) (butter|milk|cream|yogurt|cheese)\b/g;

/**
 * Major allergens named by a free-text term ("lactose intolerant" → milk, "cashews" → tree nuts).
 * A bare "nut allergy" maps to both tree nuts and peanuts, because people often mean both.
 */
export function allergensInText(text: string): Allergen[] {
  const t = normalize(text);
  const out = new Set<Allergen>();
  const genericNut = has(t, 'nut') || has(t, 'nuts');
  const treeNutOnly = has(t, 'tree nut') || has(t, 'tree nuts');
  for (const [a, words] of Object.entries(ALLERGEN_TERMS) as [Allergen, string[]][]) {
    const specific = words.filter((w) => w !== 'nut' && w !== 'nuts');
    const scope = a === 'milk' ? t.replace(NOT_DAIRY, ' ') : t;
    if (specific.some((w) => has(scope, w))) out.add(a);
  }
  if (genericNut) {
    out.add('tree-nuts');
    if (!treeNutOnly) out.add('peanuts');
  }
  return [...out];
}
