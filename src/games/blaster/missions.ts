import { getFood } from '../../foods/foods';
import { amount, DAILY_VALUES, helps, LOTS_OF_CARBS, NUTRIENT_WORDS, per100, type NutrientKey } from '../../foods/helpers';

/**
 * Snack Blaster missions. Which foods count as targets is worked out from USDA data at run time,
 * never typed in by hand, so the game can't disagree with the lessons.
 */
export interface Mission {
  id: string;
  title: string;
  /** What to blast, as the child reads it. */
  goal: string;
  /** Opened by a finished unit: `base` with the game itself, `unit4` by Unit 4. */
  needs: 'base' | 'blaster:unit4';
  /** The nutrient whose amount is shown when a food is hit. */
  nutrient: NutrientKey;
  basis: 'serving' | '100g';
  /** True when the food is a target. */
  right: (food: string) => boolean;
  /** Foods that float by: a mix of targets and others. */
  foods: string[];
  color: string;
}

const LOW_SODIUM = 2300 * 0.05; // 5% of the FDA Daily Value per serving is "low" (FDA label guide).

export const MISSIONS: Mission[] = [
  {
    id: 'protein',
    title: 'Protein power',
    goal: 'Blast foods with lots of protein (10% of the Daily Value or more).',
    needs: 'base',
    nutrient: 'protein',
    basis: 'serving',
    right: (f) => helps(f, 'grow'),
    foods: ['chicken', 'egg', 'lentils', 'tofu', 'yogurt', 'edamame', 'salmon', 'black-beans', 'milk', 'apple', 'banana', 'carrot', 'strawberries', 'cucumber', 'grapes', 'watermelon'],
    color: '#9B7BF5',
  },
  {
    id: 'fiber',
    title: 'Fiber finder',
    goal: 'Blast foods with lots of fiber (10% of the Daily Value or more).',
    needs: 'base',
    nutrient: 'fiber',
    basis: 'serving',
    right: (f) => helps(f, 'tummy'),
    foods: ['lentils', 'black-beans', 'apple', 'oatmeal', 'popcorn', 'pita', 'potato', 'peas', 'milk', 'cheese', 'chicken', 'egg', 'rice', 'water', 'cola', 'cucumber'],
    color: '#48C78E',
  },
  {
    id: 'carbs',
    title: 'Carb fuel',
    goal: `Blast foods with lots of carbs (${LOTS_OF_CARBS} grams or more per serving).`,
    needs: 'base',
    nutrient: 'carbs',
    basis: 'serving',
    right: (f) => amount(f, 'carbs') >= LOTS_OF_CARBS,
    foods: ['rice', 'pasta', 'banana', 'potato', 'oatmeal', 'plantain', 'quinoa', 'pita', 'chicken', 'egg', 'cheese', 'cucumber', 'broccoli', 'spinach', 'salmon', 'almonds'],
    color: '#FFD166',
  },
  {
    id: 'calcium',
    title: 'Calcium crew',
    goal: 'Blast foods with lots of calcium or vitamin D for bones.',
    needs: 'base',
    nutrient: 'calcium',
    basis: 'serving',
    right: (f) => helps(f, 'bone'),
    foods: ['milk', 'yogurt', 'cheese', 'tofu', 'soy-drink', 'fruit-yogurt', 'apple', 'rice', 'chicken', 'banana', 'pasta', 'carrot', 'grapes', 'bread'],
    color: '#4385F5',
  },
  {
    id: 'skin',
    title: 'Vitamin rescue',
    goal: 'Blast foods with lots of vitamin A or vitamin C.',
    needs: 'base',
    nutrient: 'vitaminC',
    basis: 'serving',
    right: (f) => helps(f, 'skin'),
    foods: ['yellow-pepper', 'orange', 'strawberries', 'broccoli', 'carrot', 'sweet-potato', 'kiwi', 'mango', 'pineapple', 'rice', 'bread', 'chicken', 'cheese', 'pasta', 'oatmeal', 'cucumber'],
    color: '#FF8066',
  },
  {
    id: 'low-sodium',
    title: 'Salt detective',
    goal: 'Blast snacks that are low in sodium (5% of the Daily Value or less).',
    needs: 'blaster:unit4',
    nutrient: 'sodium',
    basis: 'serving',
    right: (f) => amount(f, 'sodium') <= LOW_SODIUM,
    foods: ['apple', 'banana', 'potato', 'popcorn', 'orange', 'grapes', 'almonds', 'carrot', 'pretzels', 'french-fries', 'pizza', 'potato-chips', 'bread', 'cheese', 'pita', 'taco'],
    color: '#9B7BF5',
  },
  {
    id: 'juicy',
    title: 'Juicy splash',
    goal: 'Blast foods that are at least 85% water by weight.',
    needs: 'blaster:unit4',
    nutrient: 'water',
    basis: '100g',
    right: (f) => per100(f, 'water') >= 85,
    foods: ['cucumber', 'watermelon', 'apple', 'strawberries', 'pineapple', 'milk', 'orange', 'broccoli', 'bread', 'popcorn', 'almonds', 'pretzels', 'potato-chips', 'rice', 'cheese', 'pasta'],
    color: '#5BC0EB',
  },
];

export const getMission = (id: string | null | undefined) => MISSIONS.find((m) => m.id === id) ?? null;

/** The amount shown when a food is hit, like "Lentils: 7.8 g fiber". */
export function factFor(m: Mission, food: string): string {
  const v = m.basis === 'serving' ? amount(food, m.nutrient) : per100(food, m.nutrient);
  const w = NUTRIENT_WORDS[m.nutrient];
  const n = Math.round(v * 10) / 10;
  if (m.nutrient === 'water' && m.basis === '100g') return `${getFood(food).name}: ${n}% water`;
  if (m.id === 'skin') {
    const c = amount(food, 'vitaminC');
    const a = amount(food, 'vitaminA');
    return c >= DAILY_VALUES.vitaminC * 0.1 ? `${getFood(food).name}: ${Math.round(c * 10) / 10} mg vitamin C` : `${getFood(food).name}: ${Math.round(a * 10) / 10} mcg vitamin A`;
  }
  return `${getFood(food).name}: ${n} ${w.unit} ${w.name}`;
}
