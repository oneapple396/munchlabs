/**
 * Meal ideas: friendly combinations to stumble upon while experimenting. They are never required and
 * none is better than another.
 */
export interface Idea {
  id: string;
  name: string;
  /** Each entry is one thing the plate needs; any food in the list will do, and each food is used once. */
  needs: string[][];
  note: string;
  clue: string;
}

const FRUIT = ['apple', 'banana', 'strawberries', 'blueberries', 'orange', 'mango', 'kiwi'];
const VEG = ['carrot', 'broccoli', 'tomato', 'yellow-pepper', 'sweet-potato', 'mushrooms', 'eggplant'];

export const IDEAS: Idea[] = [
  { id: 'rice-and-beans', name: 'Rice and beans', needs: [['rice'], ['black-beans']], note: 'People in many parts of the world eat rice and beans together.', clue: 'A grain and a bean that go together' },
  { id: 'taco-night', name: 'Taco night', needs: [['tortilla'], ['chicken', 'black-beans', 'salmon', 'tofu'], ['tomato', 'yellow-pepper']], note: 'Fold it up and hold it in your hand!', clue: 'Fill a tortilla with two things' },
  { id: 'berry-oatmeal', name: 'Berry oatmeal', needs: [['oatmeal'], ['strawberries', 'blueberries']], note: 'Warm oats with juicy berries on top.', clue: 'Something warm with something juicy' },
  { id: 'banana-oatmeal', name: 'Banana almond oatmeal', needs: [['oatmeal'], ['banana'], ['almonds']], note: 'Soft, sweet and crunchy together.', clue: 'Oats, a soft fruit and a crunch' },
  { id: 'egg-toast', name: 'Egg on toast', needs: [['bread'], ['egg']], note: 'Toast the bread and put the egg on top.', clue: 'A slice and something from a shell' },
  { id: 'parfait', name: 'Yogurt parfait', needs: [['yogurt'], ['strawberries', 'blueberries', 'mango', 'kiwi'], ['almonds', 'oatmeal']], note: 'Layers of creamy, juicy and crunchy or chewy.', clue: 'Creamy, fruity, and one more layer' },
  { id: 'garden-pasta', name: 'Garden pasta', needs: [['pasta'], ['tomato'], ['mushrooms', 'eggplant', 'yellow-pepper', 'broccoli']], note: 'Vegetables can cook down into a sauce.', clue: 'Pasta with tomato and another vegetable' },
  { id: 'stir-fry', name: 'Tofu stir-fry', needs: [['rice'], ['tofu'], ['broccoli', 'carrot', 'yellow-pepper', 'mushrooms']], note: 'Stirred around in a hot pan, then served with rice.', clue: 'Rice, soft white blocks and a vegetable' },
  { id: 'salmon-supper', name: 'Salmon supper', needs: [['salmon'], ['rice', 'sweet-potato'], ['broccoli', 'carrot', 'tomato']], note: 'Fish with two friends on the side.', clue: 'A fish and two sides' },
  { id: 'lentil-stew', name: 'Lentil stew', needs: [['lentils'], ['carrot'], ['tomato']], note: 'Everything simmers together in one pot.', clue: 'Tiny seeds, a root and something red' },
  { id: 'quesadilla', name: 'Quesadilla', needs: [['tortilla'], ['cheese']], note: 'Warm it up and the cheese melts inside.', clue: 'A tortilla with something that melts' },
  { id: 'fruit-salad', name: 'Fruit salad', needs: [FRUIT, FRUIT, FRUIT], note: 'Three fruits in one bowl.', clue: 'Three different fruits' },
  { id: 'apple-cheese', name: 'Apple and cheese', needs: [['apple'], ['cheese']], note: 'Sweet and salty, crunchy and smooth.', clue: 'Crunchy fruit, smooth slice' },
  { id: 'stuffed-potato', name: 'Stuffed sweet potato', needs: [['sweet-potato'], ['black-beans', 'lentils']], note: 'Split it open and spoon the beans or lentils in.', clue: 'A root stuffed with beans' },
  { id: 'mango-yogurt', name: 'Mango yogurt', needs: [['mango'], ['yogurt']], note: 'Blend mango and yogurt and you have a drink a lot like a mango lassi.', clue: 'Golden fruit, creamy bowl' },
  { id: 'veggie-roast', name: 'Roasted vegetables', needs: [VEG, VEG, VEG], note: 'Roasting makes vegetables soft and a little sweet.', clue: 'Three different vegetables' },
  { id: 'cookies-milk', name: 'Cookie and milk', needs: [['cookie'], ['milk', 'soy-drink']], note: 'A classic snack to share with a friend.', clue: 'A sweet treat and a cold glass' },
  { id: 'trail-mix', name: 'Popcorn crunch', needs: [['popcorn'], ['almonds']], note: 'Crunchy grain, crunchy nut.', clue: 'A pop and a crunch' },
];

/** True when every need can be met by a different food. */
export function matches(idea: Idea, plate: readonly string[]): boolean {
  const foods = [...new Set(plate)];
  const fill = (i: number, used: ReadonlySet<string>): boolean => i === idea.needs.length || idea.needs[i]!.some((f) => foods.includes(f) && !used.has(f) && fill(i + 1, new Set([...used, f])));
  return fill(0, new Set());
}

export const ideasOn = (plate: readonly string[]): Idea[] => IDEAS.filter((i) => matches(i, plate));
