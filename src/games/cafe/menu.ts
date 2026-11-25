import type { BuddyId } from '../../art/Buddy';
import type { HelperId } from '../../foods/helpers';
import type { FoodGroup } from '../../foods/types';

export type Prep = 'raw' | 'chopped' | 'cooked';

/** Foods that can go on the cutting board or in the pan. */
export const CHOPPABLE = ['tomato', 'carrot', 'broccoli', 'yellow-pepper', 'banana', 'apple', 'mango', 'mushrooms', 'strawberries'];
export const COOKABLE = ['egg', 'chicken', 'salmon', 'tofu', 'pasta'];
/** Never served uncooked. Real kitchen safety, explained when it comes up. */
export const MUST_COOK: Record<string, string> = {
  egg: 'Eggs need cooking first. Pop it in the pan!',
  chicken: 'Chicken always needs cooking first. Pop it in the pan!',
  salmon: 'The fish needs cooking first. Pop it in the pan!',
  pasta: 'Dry pasta is too crunchy. Cook it in the pan first!',
};

export interface Recipe {
  id: string;
  name: string;
  needs: { food: string; prep?: Prep }[];
}

export const RECIPES: Record<string, Recipe> = {
  'fruit-plate': { id: 'fruit-plate', name: 'Fruit plate', needs: [{ food: 'apple' }, { food: 'strawberries' }] },
  'cheese-toast': { id: 'cheese-toast', name: 'Cheese toast', needs: [{ food: 'bread' }, { food: 'cheese' }] },
  'banana-milk': { id: 'banana-milk', name: 'Banana and milk', needs: [{ food: 'banana' }, { food: 'milk' }] },
  'fruit-cup': { id: 'fruit-cup', name: 'Fruit cup', needs: [{ food: 'banana', prep: 'chopped' }, { food: 'strawberries' }] },
  'veggie-taco': { id: 'veggie-taco', name: 'Bean taco', needs: [{ food: 'tortilla' }, { food: 'black-beans' }, { food: 'tomato', prep: 'chopped' }] },
  'egg-toast': { id: 'egg-toast', name: 'Egg on toast', needs: [{ food: 'bread' }, { food: 'egg', prep: 'cooked' }] },
  'rice-bowl': { id: 'rice-bowl', name: 'Tofu rice bowl', needs: [{ food: 'rice' }, { food: 'tofu', prep: 'cooked' }, { food: 'broccoli', prep: 'chopped' }] },
  pasta: { id: 'pasta', name: 'Tomato pasta', needs: [{ food: 'pasta', prep: 'cooked' }, { food: 'tomato', prep: 'chopped' }] },
  'salmon-plate': { id: 'salmon-plate', name: 'Salmon plate', needs: [{ food: 'salmon', prep: 'cooked' }, { food: 'rice' }, { food: 'carrot', prep: 'chopped' }] },
  'chicken-wrap': { id: 'chicken-wrap', name: 'Chicken wrap', needs: [{ food: 'tortilla' }, { food: 'chicken', prep: 'cooked' }, { food: 'yellow-pepper', prep: 'chopped' }] },
  parfait: { id: 'parfait', name: 'Yogurt parfait', needs: [{ food: 'yogurt' }, { food: 'blueberries' }, { food: 'oatmeal' }] },
  'mango-yogurt': { id: 'mango-yogurt', name: 'Mango yogurt', needs: [{ food: 'yogurt' }, { food: 'mango', prep: 'chopped' }] },
};

/** Open requests: any plate that fits is right, so the player decides. */
export interface Request {
  id: string;
  ask: string;
  groups?: FoodGroup[];
  minGroups?: number;
  jobs?: HelperId[];
  carbs?: boolean;
}
export const REQUESTS: Record<string, Request> = {
  protein: { id: 'protein', ask: 'Something with lots of protein, please!', jobs: ['grow'] },
  'fruit-veg': { id: 'fruit-veg', ask: 'A fruit and a vegetable, please!', groups: ['fruit', 'vegetable'] },
  bones: { id: 'bones', ask: 'Something with calcium for my bones!', jobs: ['bone'] },
  fiber: { id: 'fiber', ask: 'Something with lots of fiber, please!', jobs: ['tummy'] },
  'three-groups': { id: 'three-groups', ask: 'A plate with three food groups!', minGroups: 3 },
  hike: { id: 'hike', ask: 'I’m going hiking. Lots of carbs, please!', carbs: true },
};

/** Something a guest won't eat. Respecting it is part of good service, never a judgment. */
export interface Avoid {
  food: string;
  reason: string;
}
export const AVOIDS: Record<string, Avoid> = {
  nuts: { food: 'almonds', reason: 'I’m allergic to nuts.' },
  mushrooms: { food: 'mushrooms', reason: 'I don’t like mushrooms.' },
  cheese: { food: 'cheese', reason: 'I don’t eat cheese.' },
};

export interface OrderSpec {
  guest: BuddyId;
  recipe?: string;
  request?: string;
  avoid?: string;
}

export interface Level {
  id: string;
  day: number;
  name: string;
  tip: string;
  pantry: string[];
  board: boolean;
  pan: boolean;
  seats: number;
  orders: OrderSpec[];
  /** Seconds a guest waits in Rush mode. */
  patience: number;
}

const g = (guest: BuddyId, recipe?: string, request?: string, avoid?: string): OrderSpec => ({ guest, recipe, request, avoid });

export const LEVELS: Level[] = [
  { id: 'cafe-1', day: 1, name: 'Opening day', tip: 'Tap a food, then tap a plate. Then tap the plate and tap the guest to serve.', pantry: ['apple', 'strawberries', 'bread', 'cheese', 'banana', 'milk'], board: false, pan: false, seats: 2, patience: 70, orders: [g('pip', 'fruit-plate'), g('momo', 'cheese-toast'), g('sunny', 'banana-milk'), g('bo', 'fruit-plate')] },
  { id: 'cafe-2', day: 2, name: 'Chop chop', tip: 'Some foods need chopping. Put them on the board and tap Chop!', pantry: ['banana', 'strawberries', 'tortilla', 'black-beans', 'tomato', 'bread', 'cheese'], board: true, pan: false, seats: 2, patience: 70, orders: [g('tiko', 'fruit-cup'), g('pip', 'veggie-taco'), g('momo', 'cheese-toast'), g('bo', 'veggie-taco'), g('sunny', 'fruit-cup')] },
  { id: 'cafe-3', day: 3, name: 'Sizzle', tip: 'Eggs and tofu cook in the pan. Wait for the ring to fill, then plate it.', pantry: ['bread', 'egg', 'rice', 'tofu', 'broccoli', 'tortilla', 'black-beans', 'tomato'], board: true, pan: true, seats: 2, patience: 80, orders: [g('sunny', 'egg-toast'), g('bo', 'rice-bowl'), g('pip', 'veggie-taco'), g('momo', 'egg-toast'), g('tiko', 'rice-bowl')] },
  { id: 'cafe-4', day: 4, name: 'What would you like?', tip: 'Some guests ask for an idea, not a recipe. Lots of plates can work!', pantry: ['egg', 'tofu', 'black-beans', 'yogurt', 'apple', 'banana', 'carrot', 'broccoli', 'bread', 'rice'], board: true, pan: true, seats: 3, patience: 80, orders: [g('momo', undefined, 'protein'), g('tiko', undefined, 'fruit-veg'), g('pip', 'egg-toast'), g('sunny', undefined, 'protein'), g('bo', undefined, 'fruit-veg'), g('momo', 'rice-bowl')] },
  { id: 'cafe-5', day: 5, name: 'Lunch crowd', tip: 'Three seats are open. Use all your plates at once!', pantry: ['tortilla', 'black-beans', 'tomato', 'rice', 'tofu', 'broccoli', 'bread', 'egg', 'strawberries', 'banana'], board: true, pan: true, seats: 3, patience: 75, orders: [g('pip', 'veggie-taco'), g('bo', 'rice-bowl'), g('sunny', 'fruit-cup'), g('tiko', undefined, 'three-groups'), g('momo', 'egg-toast'), g('pip', undefined, 'hike'), g('bo', 'veggie-taco')] },
  { id: 'cafe-6', day: 6, name: 'Special orders', tip: 'Read each ticket. Some guests can’t eat a food, so leave it off their plate.', pantry: ['almonds', 'yogurt', 'milk', 'cheese', 'mushrooms', 'lentils', 'broccoli', 'apple', 'bread', 'rice', 'banana'], board: true, pan: true, seats: 3, patience: 75, orders: [g('sunny', undefined, 'bones', 'cheese'), g('momo', undefined, 'fiber', 'nuts'), g('tiko', 'cheese-toast'), g('bo', undefined, 'protein', 'nuts'), g('pip', undefined, 'three-groups', 'mushrooms'), g('momo', undefined, 'bones')] },
  { id: 'cafe-7', day: 7, name: 'New on the menu', tip: 'New recipes today! Check every ticket picture.', pantry: ['pasta', 'tomato', 'salmon', 'rice', 'carrot', 'tortilla', 'chicken', 'yellow-pepper', 'yogurt', 'blueberries', 'oatmeal', 'mango'], board: true, pan: true, seats: 3, patience: 85, orders: [g('bo', 'pasta'), g('pip', 'salmon-plate'), g('sunny', 'parfait'), g('tiko', 'chicken-wrap'), g('momo', 'mango-yogurt'), g('bo', 'salmon-plate'), g('pip', 'pasta')] },
  { id: 'cafe-8', day: 8, name: 'Food festival', tip: 'Everyone is here! Recipes, ideas and special orders.', pantry: ['tortilla', 'black-beans', 'tomato', 'chicken', 'yellow-pepper', 'rice', 'tofu', 'broccoli', 'pasta', 'yogurt', 'mango', 'almonds', 'egg', 'bread', 'apple', 'carrot'], board: true, pan: true, seats: 3, patience: 70, orders: [g('momo', 'chicken-wrap'), g('pip', undefined, 'fruit-veg'), g('sunny', 'rice-bowl'), g('bo', undefined, 'protein', 'nuts'), g('tiko', 'pasta'), g('momo', 'mango-yogurt'), g('pip', undefined, 'three-groups'), g('sunny', 'veggie-taco'), g('bo', 'egg-toast')] },
];

export const getLevel = (id: string | null) => LEVELS.find((l) => l.id === id) ?? null;
