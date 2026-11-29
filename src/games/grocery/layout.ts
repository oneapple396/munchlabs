import { FOOD_BY_ID, getFood, groupsCovered } from '../../foods/foods';
import { amount, helps } from '../../foods/helpers';
import type { FoodGroup } from '../../foods/types';

/**
 * Grocery Quest: the store map, its departments and the missions. Pure data and rules, no drawing.
 * The map is a grid of tiles. Each shelf tile holds two products.
 */
export const T = 48;

/*
 * W wall · . floor · letters are shelves of a department · R register · D door (start)
 * Shelves sit on whole tiles and block walking; you shop from the tile in front (below) or behind them.
 * Aisles are two tiles wide, so there is always room to walk past other shoppers.
 */
const MAP = [
  'WWWWWWWWWWWWWWWWWWWWWWWW',
  'W......................W',
  'W......................W',
  'W.PPPP..PPPP..FFFF..FF.W',
  'W......................W',
  'W......................W',
  'W.PPPP..PPPP..FFFF..FF.W',
  'W......................W',
  'W......................W',
  'W.AAAA..AAAA..BBBB..BB.W',
  'W......................W',
  'W......................W',
  'W.AAAA..XXXX..ZZZZ..ZZ.W',
  'W......................W',
  'W......................W',
  'W.XXXX..XXXX..ZZZZ..ZZ.W',
  'W......................W',
  'W......................W',
  'W.RR...RR..............W',
  'W......................W',
  'W.........DD...........W',
  'WWWWWWWWWWWWWWWWWWWWWWWW',
];
export const COLS = MAP[0]!.length;
export const ROWS = MAP.length;

export type DeptId = 'produce' | 'fridge' | 'pantry' | 'bakery' | 'world' | 'snacks';
export interface Department {
  id: DeptId;
  letter: string;
  name: string;
  color: string;
  floor: string;
  /** Unlock id from the Adventure, or null when open from the start. */
  needs: string | null;
  needsText: string;
  foods: string[];
}

export const DEPARTMENTS: Department[] = [
  { id: 'produce', letter: 'P', name: 'Fruits and vegetables', color: '#48C78E', floor: '#E9F8EF', needs: null, needsText: '', foods: ['apple', 'banana', 'strawberries', 'blueberries', 'orange', 'mango', 'kiwi', 'grapes', 'watermelon', 'pineapple', 'avocado', 'carrot', 'broccoli', 'tomato', 'yellow-pepper', 'sweet-potato', 'mushrooms', 'eggplant', 'spinach', 'cucumber', 'potato', 'plantain'] },
  { id: 'fridge', letter: 'F', name: 'Cold case', color: '#4385F5', floor: '#EAF2FF', needs: null, needsText: '', foods: ['milk', 'yogurt', 'fruit-yogurt', 'cheese', 'soy-drink', 'egg', 'chicken', 'salmon', 'tofu', 'peas', 'corn', 'hummus'] },
  { id: 'pantry', letter: 'A', name: 'Pantry', color: '#FFB347', floor: '#FFF5E6', needs: null, needsText: '', foods: ['rice', 'pasta', 'oatmeal', 'quinoa', 'black-beans', 'lentils', 'peanut-butter', 'almonds', 'popcorn'] },
  { id: 'bakery', letter: 'B', name: 'Bakery', color: '#D9A46A', floor: '#FBF1E4', needs: 'grocery:unit5', needsText: 'Opens after Unit 5', foods: ['bread', 'pita', 'tortilla', 'cookie'] },
  { id: 'world', letter: 'Z', name: 'World foods', color: '#9B7BF5', floor: '#F2EDFF', needs: 'grocery:unit5', needsText: 'Opens after Unit 5', foods: ['sushi', 'taco', 'pizza', 'edamame'] },
  { id: 'snacks', letter: 'X', name: 'Drinks and snacks', color: '#FF8066', floor: '#FFF0EC', needs: 'grocery:unit6', needsText: 'Opens after Unit 6', foods: ['water', 'orange-juice', 'chocolate-milk', 'cola', 'pretzels', 'potato-chips', 'french-fries'] },
];
export const deptOf = (letter: string) => DEPARTMENTS.find((d) => d.letter === letter) ?? null;
export const deptOpen = (d: Department, unlocked: readonly string[]) => d.needs === null || unlocked.includes(d.needs);

export interface Slot {
  /** Tile column and row of the shelf. */
  c: number;
  r: number;
  /** 0 = left half of the tile, 1 = right half. */
  side: 0 | 1;
  food: string;
  dept: DeptId;
}

export const tileAt = (c: number, r: number) => MAP[r]?.[c] ?? 'W';
export const solid = (c: number, r: number) => {
  const t = tileAt(c, r);
  return t !== '.' && t !== 'D';
};

/** Products placed along each department's shelves, two per tile. */
export const SLOTS: Slot[] = (() => {
  const out: Slot[] = [];
  for (const d of DEPARTMENTS) {
    const tiles: [number, number][] = [];
    MAP.forEach((row, r) => [...row].forEach((ch, c) => ch === d.letter && tiles.push([c, r])));
    // Fill every shelf: foods repeat in order, like a real store stocking more than one of each.
    for (let i = 0; i < tiles.length * 2; i++) {
      const tile = tiles[Math.floor(i / 2)]!;
      out.push({ c: tile[0], r: tile[1], side: (i % 2) as 0 | 1, food: d.foods[i % d.foods.length]!, dept: d.id });
    }
  }
  return out;
})();

export const REGISTERS: [number, number][] = (() => {
  const out: [number, number][] = [];
  MAP.forEach((row, r) => [...row].forEach((ch, c) => ch === 'R' && out.push([c, r])));
  return out;
})();
export const START = { x: 10.5 * T + T / 2, y: 20 * T + T / 2 };

/** Every food drawn on the map, for preloading. */
export const ALL_STORE_FOODS = DEPARTMENTS.flatMap((d) => d.foods);

/* ------------------------------------------------------------------ missions */

export interface Check {
  ok: boolean;
  /** What is done or still needed, said kindly. */
  text: string;
}
export interface GroceryMission {
  id: string;
  title: string;
  /** The customer who asks, and why. */
  who?: 'pip' | 'momo' | 'sunny' | 'bo' | 'tiko';
  ask?: string;
  list: string[];
  needs: string | null;
  /** Departments this mission uses: all must be open. */
  depts: DeptId[];
  check: (cart: readonly string[]) => Check[];
}

/** Different foods only: three bags of popcorn are still one food. */
const count = (cart: readonly string[], f: (id: string) => boolean) => [...new Set(cart)].filter(f).length;
const need = (n: number, have: number, what: string): Check => ({ ok: have >= n, text: have >= n ? `${what}: done (${have})` : `${what}: ${have} of ${n}` });
const inGroup = (g: FoodGroup) => (id: string) => getFood(id).groups.includes(g);
const deptHas = (d: DeptId) => (id: string) => DEPARTMENTS.find((x) => x.id === d)!.foods.includes(id);

export const GROCERY_MISSIONS: GroceryMission[] = [
  { id: 'gq-picnic', title: 'Picnic for Pip', who: 'pip', ask: 'We’re having a picnic! Can you get three colors of fruit and something with protein?', list: ['Fruits of 3 different colors', 'A protein food'], needs: null, depts: ['produce', 'fridge', 'pantry'], check: (cart) => [need(3, new Set(cart.filter(inGroup('fruit')).map((id) => getFood(id).color)).size, 'Fruit colors'), need(1, count(cart, inGroup('protein')), 'Protein food')] },
  { id: 'gq-smoothie', title: 'Momo’s smoothie', who: 'momo', ask: 'I’m making smoothies. I need two fruits and something with lots of calcium to blend in.', list: ['2 fruits', 'A food with lots of calcium'], needs: null, depts: ['produce', 'fridge'], check: (cart) => [need(2, count(cart, inGroup('fruit')), 'Fruits'), need(1, count(cart, (id) => helps(id, 'bone')), 'Lots of calcium')] },
  { id: 'gq-soup', title: 'Sunny’s soup', who: 'sunny', ask: 'My vegetable soup needs three different vegetables, and something to make it filling.', list: ['3 vegetables', 'A grain or beans'], needs: null, depts: ['produce', 'pantry'], check: (cart) => [need(3, count(cart, inGroup('vegetable')), 'Vegetables'), need(1, count(cart, (id) => inGroup('grain')(id) || id === 'black-beans' || id === 'lentils'), 'Grain or beans')] },
  { id: 'gq-hike', title: 'Bo’s hike', who: 'bo', ask: 'Big hike tomorrow! I want two foods with lots of carbs and one with lots of protein.', list: ['2 foods with lots of carbs', 'A food with lots of protein'], needs: null, depts: ['produce', 'pantry', 'fridge'], check: (cart) => [need(2, count(cart, (id) => amount(id, 'carbs') >= 15), 'Lots of carbs'), need(1, count(cart, (id) => helps(id, 'grow')), 'Lots of protein')] },
  { id: 'gq-rainbow', title: 'Rainbow basket', list: ['Foods of 4 different colors'], needs: null, depts: ['produce'], check: (cart) => [need(4, new Set(cart.map((id) => getFood(id).color)).size, 'Different colors')] },
  { id: 'gq-protein', title: 'Protein for dinner', list: ['2 foods with lots of protein'], needs: null, depts: ['fridge', 'pantry'], check: (cart) => [need(2, count(cart, (id) => helps(id, 'grow')), 'Lots of protein')] },
  { id: 'gq-breakfast', title: 'Breakfast trip', list: ['A grain', 'A fruit', 'A dairy or soy food'], needs: null, depts: ['produce', 'fridge', 'pantry'], check: (cart) => (['grain', 'fruit', 'dairy'] as FoodGroup[]).map((g) => need(1, count(cart, inGroup(g)), g === 'dairy' ? 'Dairy or soy' : g === 'grain' ? 'Grain' : 'Fruit')) },
  { id: 'gq-calcium', title: 'Bones team', list: ['2 foods with lots of calcium'], needs: null, depts: ['fridge'], check: (cart) => [need(2, count(cart, (id) => helps(id, 'bone')), 'Lots of calcium')] },
  { id: 'gq-fiber', title: 'Fiber hunt', list: ['3 foods with lots of fiber'], needs: null, depts: ['produce', 'pantry'], check: (cart) => [need(3, count(cart, (id) => helps(id, 'tummy')), 'Lots of fiber')] },
  { id: 'gq-bakery', title: 'Sandwich supplies', list: ['Bread or pita from the bakery', 'A vegetable', 'A protein food'], needs: 'grocery:unit5', depts: ['bakery', 'produce', 'fridge'], check: (cart) => [need(1, count(cart, (id) => id === 'bread' || id === 'pita'), 'Bread or pita'), need(1, count(cart, inGroup('vegetable')), 'Vegetable'), need(1, count(cart, inGroup('protein')), 'Protein food')] },
  { id: 'gq-world', title: 'Taste the world', list: ['2 foods from World foods', 'A fruit to share'], needs: 'grocery:unit5', depts: ['world', 'produce'], check: (cart) => [need(2, count(cart, deptHas('world')), 'World foods'), need(1, count(cart, inGroup('fruit')), 'Fruit')] },
  { id: 'gq-dinner', title: 'Plate-builder dinner', list: ['2 vegetables or fruits', 'A grain', 'A protein food'], needs: 'grocery:unit6', depts: ['produce', 'pantry', 'fridge'], check: (cart) => [need(2, count(cart, (id) => inGroup('vegetable')(id) || inGroup('fruit')(id)), 'Vegetables or fruits'), need(1, count(cart, inGroup('grain')), 'Grain'), need(1, count(cart, inGroup('protein')), 'Protein food')] },
  { id: 'gq-lunchbox', title: 'Lunchbox labels', list: ['A drink with 0 g of sugar', 'A snack with 5% DV sodium or less'], needs: 'grocery:unit6', depts: ['snacks', 'produce'], check: (cart) => [need(1, count(cart, (id) => getFood(id).kind === 'drink' && amount(id, 'totalSugars') < 0.5), 'No-sugar drink'), need(1, count(cart, (id) => getFood(id).kind !== 'drink' && amount(id, 'sodium') <= 115), 'Low-sodium snack')] },
  { id: 'gq-dairy-case', title: 'Calcium label check', list: ['A dairy or soy food with 20% DV calcium or more'], needs: 'grocery:unit6', depts: ['fridge', 'snacks'], check: (cart) => [need(1, count(cart, (id) => inGroup('dairy')(id) && amount(id, 'calcium') >= 1300 * 0.2), 'High in calcium')] },
];
export const getGroceryMission = (id: string | null | undefined) => GROCERY_MISSIONS.find((m) => m.id === id) ?? null;
export const missionDone = (m: GroceryMission, cart: readonly string[]) => m.check(cart).every((c) => c.ok);

/** A short summary of a basket, for free exploration: food groups covered and colors. */
export function basketSummary(cart: readonly string[]): string[] {
  const groups = groupsCovered([...new Set(cart)]);
  const colors = new Set(cart.map((id) => getFood(id).color)).size;
  return [`${cart.length} ${cart.length === 1 ? 'food' : 'foods'}`, `${groups.length} of 5 food groups`, `${colors} ${colors === 1 ? 'color' : 'colors'}`];
}

export const knownFood = (id: string) => FOOD_BY_ID.has(id);
