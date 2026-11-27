import type { Food, FoodColor, FoodGroup } from './types';
import { GROUPS } from './types';
import type { SourceId } from './sources';

type Extra = Partial<Pick<Food, 'plural' | 'groupMode' | 'kind'>> & { sources?: SourceId[] };

const food = (id: string, name: string, groups: FoodGroup[], color: FoodColor, blurb: string, extra: Extra = {}): Food => ({
  id,
  name,
  groups,
  color,
  blurb,
  plural: false,
  groupMode: 'all',
  kind: 'single',
  games: ['build-a-plate'],
  ...extra,
  sources: ['usda', ...(groups.length ? (['groups'] as const) : []), ...(extra.sources ?? [])],
});

/** Milestone 1 listed which slides used each food. Lessons now name their foods directly, and tests check them. */
const use = (..._lessons: string[]) => ({});

/**
 * The single food library. Lessons and games read from here and nowhere else.
 * Nutrient amounts come from usda.generated.ts (same ids); pictures come from art/foodArt.tsx (same ids).
 */
export const FOODS: Food[] = [
  // Fruits
  food('apple', 'Apple', ['fruit'], 'red', 'Crunchy and juicy. Apples can be red, green, yellow or a mix.', use('trail', 'market', 'scanner', 'rainbow')),
  food('banana', 'Banana', ['fruit'], 'yellow', 'Soft and sweet. Bananas grow in big bunches.', use('trail', 'market', 'scanner', 'rainbow', 'mixer')),
  food('strawberries', 'Strawberries', ['fruit'], 'red', 'Look closely! A strawberry wears its seeds on the outside.', { plural: true, ...use('rainbow', 'market') }),
  food('blueberries', 'Blueberries', ['fruit'], 'blue', 'Little round berries with a tiny crown on top.', { plural: true, ...use('rainbow', 'mixer', 'scanner') }),
  food('orange', 'Orange', ['fruit'], 'orange', 'Peel it and it comes apart in juicy slices.', use('market', 'scanner', 'rainbow')),
  food('mango', 'Mango', ['fruit'], 'orange', 'Sweet, soft and golden inside, with one big flat seed.', use('rainbow', 'market', 'mixer')),
  food('kiwi', 'Kiwi', ['fruit'], 'green', 'Fuzzy and brown outside. Bright green inside!', use('rainbow')),
  // Vegetables
  food('carrot', 'Carrot', ['vegetable'], 'orange', 'The crunchy part is a root. It grows under the ground.', use('trail', 'market', 'scanner', 'rainbow')),
  food('broccoli', 'Broccoli', ['vegetable'], 'green', 'The bumpy top is made of lots of tiny flower buds.', use('market', 'scanner', 'rainbow', 'mixer')),
  food('tomato', 'Tomato', ['vegetable'], 'red', 'Plant scientists call it a fruit. Cooks put it in the vegetable group.', use('market', 'rainbow', 'mixer')),
  food('yellow-pepper', 'Yellow pepper', ['vegetable'], 'yellow', 'Crisp, hollow and mild. It is a sweet pepper, not a spicy one.', use('rainbow', 'mixer')),
  food('sweet-potato', 'Sweet potato', ['vegetable'], 'orange', 'It grows under the ground and turns soft when it is baked.', use('scanner', 'rainbow')),
  food('mushrooms', 'Mushrooms', ['vegetable'], 'white', 'Not really a plant! We still count them with vegetables when we eat.', { plural: true, ...use('rainbow') }),
  food('eggplant', 'Eggplant', ['vegetable'], 'blue', 'Shiny and purple outside, pale inside. It gets soft when cooked.', use('rainbow')),
  // Grains
  food('rice', 'Brown rice', ['grain'], 'white', 'Little grains that get soft and fluffy when cooked.', use('trail', 'market', 'mixer', 'rainbow')),
  food('bread', 'Whole wheat bread', ['grain'], 'white', 'Made from wheat that is ground into flour and baked.', use('market', 'scanner', 'mixer')),
  food('tortilla', 'Corn tortilla', ['grain'], 'yellow', 'A soft, flat round made from ground corn.', use('market', 'mixer')),
  food('oatmeal', 'Oatmeal', ['grain'], 'white', 'Oats cooked until they are warm and soft.', use('trail', 'scanner', 'rainbow')),
  food('pasta', 'Pasta', ['grain'], 'white', 'Usually made from wheat. It comes in lots of shapes.', use('mixer', 'market')),
  food('popcorn', 'Popcorn', ['grain'], 'white', 'A kind of corn that pops inside out when it gets hot.', use('market')),
  // Protein foods
  food('egg', 'Egg', ['protein'], 'white', 'You can boil it, scramble it, or bake with it.', use('trail', 'market', 'scanner', 'mixer')),
  food('chicken', 'Chicken', ['protein'], 'white', 'Cooked chicken goes into soups, wraps, rice dishes and more.', use('market', 'scanner', 'mixer')),
  food('beef', 'Beef', ['protein'], 'red', 'Red meat from cattle. Lean ground beef goes into tacos, pasta sauce and burgers.'),
  food('pork', 'Pork', ['protein'], 'white', 'Meat from pigs. A lean cut called tenderloin is roasted and sliced.'),
  food('lamb', 'Lamb', ['protein'], 'red', 'Red meat from young sheep, often roasted or cooked as chops.'),
  food('salmon', 'Salmon', ['protein'], 'orange', 'A fish with pink-orange meat that flakes apart when cooked.', use('scanner', 'market')),
  food('black-beans', 'Black beans', ['protein', 'vegetable'], 'white', 'Beans can count as a vegetable or as a protein food.', { plural: true, groupMode: 'either', ...use('market', 'scanner', 'mixer', 'rainbow') }),
  food('lentils', 'Lentils', ['protein', 'vegetable'], 'white', 'Tiny flat seeds that cook into soups, stews and dal.', { plural: true, groupMode: 'either', ...use('rainbow', 'scanner') }),
  food('tofu', 'Tofu', ['protein'], 'white', 'Soft white blocks made from soybeans.', use('market', 'rainbow', 'mixer', 'scanner')),
  food('almonds', 'Almonds', ['protein'], 'white', 'Crunchy nuts that grow on trees.', { plural: true, ...use('scanner') }),
  // Dairy and fortified alternatives
  food('milk', 'Milk', ['dairy'], 'white', 'Cheese and yogurt are made from milk.', use('market', 'scanner')),
  food('yogurt', 'Yogurt', ['dairy'], 'white', 'Thick, creamy and a little bit tangy.', use('market', 'scanner')),
  food('cheese', 'Cheese', ['dairy'], 'yellow', 'Made from milk. There are many, many kinds.', use('market', 'scanner')),
  food('soy-drink', 'Fortified soy drink', ['dairy'], 'white', 'Made from soybeans, with calcium added. It counts with the dairy group.', use('market')),
  // Mixed foods
  food('pizza', 'Cheese pizza', ['grain', 'dairy', 'vegetable'], 'yellow', 'Crust, cheese and tomato sauce. One slice brings a few groups together.', { kind: 'mixed', ...use('market', 'scanner') }),
  food('taco', 'Beef taco', ['grain', 'protein', 'vegetable', 'dairy'], 'yellow', 'A tortilla filled with meat, lettuce and cheese. Lots of groups in one hand!', { kind: 'mixed', ...use('market') }),
  food('sushi', 'Vegetable sushi roll', ['grain', 'vegetable'], 'white', 'Rice and vegetables rolled up in seaweed.', { kind: 'mixed', ...use('market') }),
  // Treats
  food('cookie', 'Cookie', [], 'white', 'A sweet treat. It gives energy, and it can be part of a day with lots of other foods.', { kind: 'treat', ...use('trail', 'scanner') }),
  // Added in Milestone 2B
  food('watermelon', 'Watermelon', ['fruit'], 'red', 'Sweet and juicy. More than 90% of its weight is water.'),
  food('grapes', 'Grapes', ['fruit'], 'green', 'They grow in bunches on vines.', { plural: true }),
  food('pineapple', 'Pineapple', ['fruit'], 'yellow', 'Spiky on the outside, sweet and tangy inside.'),
  food('avocado', 'Avocado', ['fruit'], 'green', 'A fruit with soft, creamy flesh and one big seed.'),
  food('plantain', 'Plantain', ['fruit'], 'yellow', 'A cousin of the banana that is usually cooked before eating.'),
  food('orange-juice', 'Orange juice', ['fruit'], 'orange', 'Squeezed from oranges.'),
  food('spinach', 'Spinach', ['vegetable'], 'green', 'Soft green leaves. Eaten raw in salads or cooked until they shrink.'),
  food('cucumber', 'Cucumber', ['vegetable'], 'green', 'Cool and crunchy. About 95% of its weight is water.'),
  food('peas', 'Green peas', ['vegetable'], 'green', 'Little round seeds that grow in a pod.', { plural: true }),
  food('corn', 'Sweet corn', ['vegetable'], 'yellow', 'Juicy yellow kernels from an ear of corn.'),
  food('potato', 'Baked potato', ['vegetable'], 'white', 'Potatoes grow under the ground. This one is baked with its skin on.'),
  food('edamame', 'Edamame', ['protein', 'vegetable'], 'green', 'Young green soybeans, often eaten from the pod.', { groupMode: 'either' }),
  food('hummus', 'Hummus', ['protein', 'vegetable'], 'white', 'A smooth dip made mostly from mashed chickpeas.', { groupMode: 'either' }),
  food('peanut-butter', 'Peanut butter', ['protein'], 'white', 'Peanuts ground until smooth. Some people are allergic to peanuts.'),
  food('quinoa', 'Quinoa', ['grain'], 'white', 'Tiny seeds cooked like a grain. Say it KEEN-wah.'),
  food('pita', 'Whole wheat pita', ['grain'], 'white', 'A round flatbread that can open into a pocket.'),
  food('pretzels', 'Pretzels', ['grain'], 'white', 'Twisted, crunchy baked dough with salt on top.', { plural: true }),
  food('chocolate-milk', 'Chocolate milk', ['dairy'], 'white', 'Milk with chocolate and sugar mixed in.'),
  food('fruit-yogurt', 'Fruit yogurt', ['dairy'], 'red', 'Yogurt mixed with fruit and sweetener.'),
  food('french-fries', 'French fries', [], 'yellow', 'Potato sticks cooked in hot oil or a hot oven. A favorite for lots of people.', { kind: 'treat', plural: true }),
  food('potato-chips', 'Potato chips', [], 'yellow', 'Potato sliced very finely and cooked until crispy.', { kind: 'treat', plural: true }),
  food('cola', 'Cola', [], 'white', 'A fizzy drink sweetened with added sugar.', { kind: 'treat' }),
  food('kale', 'Kale', ['vegetable'], 'green', 'A leafy green with curly leaves. Cooked kale is soft; raw kale is crunchy.'),
  food('pumpkin', 'Pumpkin', ['vegetable'], 'orange', 'A big orange squash. Its orange color comes from beta-carotene, which becomes vitamin A.'),
  food('cantaloupe', 'Cantaloupe', ['fruit'], 'orange', 'A melon with a bumpy rind and sweet orange inside.'),
  food('bok-choy', 'Bok choy', ['vegetable'], 'green', 'A kind of cabbage with white stalks and dark green leaves, often stir-fried.'),
  food('collard-greens', 'Collard greens', ['vegetable'], 'green', 'Big, flat leafy greens that are usually cooked until soft.', { plural: true }),
  food('sardines', 'Sardines', ['protein'], 'white', 'Small fish, often sold in a tin. Their soft bones are eaten too.', { plural: true }),
  food('chickpeas', 'Chickpeas', ['protein', 'vegetable'], 'white', 'Round beans, also called garbanzo beans. Hummus is made from them.', { plural: true, groupMode: 'either' }),
  food('kidney-beans', 'Kidney beans', ['protein', 'vegetable'], 'red', 'Red beans shaped like a kidney. They go in chili and rice dishes.', { plural: true, groupMode: 'either' }),
  food('chia-seeds', 'Chia seeds', ['protein'], 'white', 'Tiny seeds that soak up liquid and turn soft. Seeds count with protein foods.', { plural: true }),
  food('mozzarella', 'Mozzarella', ['dairy'], 'white', 'A soft, mild cheese. String cheese is usually mozzarella.'),
  food('water', 'Water', [], 'white', 'Every part of your body needs water.', { kind: 'drink' }),
];

export const FOOD_BY_ID: ReadonlyMap<string, Food> = new Map(FOODS.map((f) => [f.id, f]));

export function getFood(id: string): Food {
  const found = FOOD_BY_ID.get(id);
  if (!found) throw new Error(`Unknown food: ${id}`);
  return found;
}

export const GROUP_INFO: Record<FoodGroup, { name: string; one: string; color: string; deep: string }> = {
  fruit: { name: 'Fruits', one: 'fruit', color: '#FF8066', deep: '#B93418' },
  vegetable: { name: 'Vegetables', one: 'vegetable', color: '#48C78E', deep: '#146C45' },
  grain: { name: 'Grains', one: 'grain', color: '#FFD166', deep: '#7A5200' },
  protein: { name: 'Protein foods', one: 'protein food', color: '#9B7BF5', deep: '#5B36C9' },
  dairy: { name: 'Dairy and soy', one: 'dairy or soy food', color: '#4385F5', deep: '#1D55B8' },
};

export const COLOR_INFO: Record<FoodColor, { name: string; fill: string }> = {
  red: { name: 'Red', fill: '#F0524B' },
  orange: { name: 'Orange', fill: '#FF9447' },
  yellow: { name: 'Yellow', fill: '#FFD166' },
  green: { name: 'Green', fill: '#57BE5B' },
  blue: { name: 'Blue and purple', fill: '#7A63D9' },
  white: { name: 'White, tan, brown and black', fill: '#C9A27C' },
};

/**
 * Which groups a set of foods covers. Mixed foods bring all their groups; "either" foods (beans)
 * are placed in whichever group helps most, and never count twice.
 */
export function groupsCovered(ids: readonly string[]): FoodGroup[] {
  const foods = ids.map(getFood);
  const fixed = new Set<FoodGroup>();
  for (const f of foods) if (f.groupMode === 'all') f.groups.forEach((g) => fixed.add(g));
  const flexible = foods.filter((f) => f.groupMode === 'either');
  let best = fixed;
  const tryFrom = (i: number, covered: Set<FoodGroup>) => {
    if (i === flexible.length) {
      if (covered.size > best.size) best = covered;
      return;
    }
    for (const g of flexible[i]!.groups) tryFrom(i + 1, new Set([...covered, g]));
  };
  tryFrom(0, fixed);
  return GROUPS.filter((g) => best.has(g));
}

export const colorsCovered = (ids: readonly string[]): FoodColor[] => [...new Set(ids.map((id) => getFood(id).color))];

export function listWords(words: readonly string[]): string {
  if (words.length <= 1) return words[0] ?? '';
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
