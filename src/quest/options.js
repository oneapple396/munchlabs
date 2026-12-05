// @ts-check
/**
 * Pip's Food Quest: everything a child can choose, shared by the page (src/pages/Quest.tsx) and the server
 * (api/_lib/questAI.js). Children only tap choices from these lists, never type, so no personal details can reach
 * the AI and nothing typed can change its rules. The server refuses anything not on these lists.
 */

/** Where the story happens. */
export const THEMES = [
  { id: 'space', name: 'Space rocket', hint: 'Fly to a food planet', color: '#4b6bfb' },
  { id: 'jungle', name: 'Jungle explorer', hint: 'Find the hidden fruit temple', color: '#2fa84f' },
  { id: 'ocean', name: 'Under the sea', hint: 'Dive with friendly fish', color: '#14a6c9' },
  { id: 'dragon', name: 'Dragon castle', hint: 'Help a hungry dragon', color: '#e2553b' },
  { id: 'sports', name: 'Sports day', hint: 'Win the big race', color: '#f59e0b' },
];

/** What the child wants their body to be able to do; each points at the lessons that teach it. */
export const POWERS = [
  { id: 'energy', name: 'Energy to run and play', short: 'Energy', science: 'carbohydrates (grains, fruit, starchy vegetables) give the body energy; whole grains and fiber make it last', lessons: ['fuel-carbs', 'move-carbs', 'fuel-why-eat'] },
  { id: 'muscles', name: 'Strong muscles', short: 'Muscles', science: 'protein (beans, eggs, fish, meat, tofu, milk, nuts) is the building material for muscles, and moving makes them stronger', lessons: ['fuel-building', 'move-protein', 'move-muscles'] },
  { id: 'bones', name: 'Strong bones and teeth', short: 'Bones', science: 'calcium (milk, yogurt, cheese, fortified soy drink, leafy greens, tofu) builds bones and teeth, with vitamin D helping', lessons: ['color-calcium', 'color-team'] },
  { id: 'eyes', name: 'Super-sharp eyes', short: 'Eyes', science: 'vitamin A, made from the orange color in carrots, sweet potato, mango and pumpkin and from leafy greens, helps eyes see in dim light', lessons: ['color-a', 'color-team'] },
  { id: 'tummy', name: 'A happy tummy', short: 'Tummy', science: 'fiber (fruit, vegetables, beans, whole grains) and water keep food moving through the gut and feed helpful gut bacteria', lessons: ['move-fiber', 'fuel-journey', 'color-water'] },
  { id: 'brain', name: 'A busy, thinking brain', short: 'Brain', science: 'the brain runs on glucose from carbohydrates, needs iron to carry oxygen in the blood, and needs water', lessons: ['color-iron', 'fuel-carbs', 'color-water'] },
];

/** Foods a child can pick as favourites or as a food they're not sure about (ids from src/foods/foods.ts). */
export const QUEST_FOODS = [
  { id: 'apple', name: 'Apple' },
  { id: 'banana', name: 'Banana' },
  { id: 'strawberries', name: 'Strawberries' },
  { id: 'grapes', name: 'Grapes' },
  { id: 'watermelon', name: 'Watermelon' },
  { id: 'mango', name: 'Mango' },
  { id: 'carrot', name: 'Carrot' },
  { id: 'broccoli', name: 'Broccoli' },
  { id: 'corn', name: 'Sweet corn' },
  { id: 'peas', name: 'Green peas' },
  { id: 'spinach', name: 'Spinach' },
  { id: 'sweet-potato', name: 'Sweet potato' },
  { id: 'mushrooms', name: 'Mushrooms' },
  { id: 'avocado', name: 'Avocado' },
  { id: 'rice', name: 'Brown rice' },
  { id: 'pasta', name: 'Pasta' },
  { id: 'bread', name: 'Whole wheat bread' },
  { id: 'oatmeal', name: 'Oatmeal' },
  { id: 'egg', name: 'Egg' },
  { id: 'chicken', name: 'Chicken' },
  { id: 'salmon', name: 'Salmon' },
  { id: 'black-beans', name: 'Black beans' },
  { id: 'tofu', name: 'Tofu' },
  { id: 'peanut-butter', name: 'Peanut butter' },
  { id: 'milk', name: 'Milk' },
  { id: 'yogurt', name: 'Yogurt' },
  { id: 'cheese', name: 'Cheese' },
  { id: 'pizza', name: 'Cheese pizza' },
  { id: 'taco', name: 'Beef taco' },
  { id: 'sushi', name: 'Vegetable sushi roll' },
];

export const MAX_LOVES = 3;
export const ROUNDS = 4;
