// @ts-check
/**
 * Pip's Food Check-up: five tap questions about how a child usually eats and drinks, shared by the page
 * (src/pages/Checkup.tsx) and the server (api/_lib/checkupAI.js). Children only tap answers from these lists, so
 * nothing personal is typed or sent. The check-up never says anything is wrong: it finds what is going well
 * ("food superpowers") and suggests two small, friendly level-ups, with recipes from the Kitchen to try.
 *
 * Each answer has `fix`: the level-up it points to (or null when it's already going well), and `strength`: the
 * superpower it shows (or null).
 */

/** @typedef {{ id: string, label: string, strength: string | null, fix: string | null }} Answer */
/** @typedef {{ id: string, ask: string, answers: Answer[] }} Question */

/** @type {Question[]} */
export const CHECKUP = [
  {
    id: 'plants',
    ask: 'Yesterday, how many times did you eat fruits or vegetables?',
    answers: [
      { id: 'none', label: 'None', strength: null, fix: 'plants' },
      { id: 'few', label: '1 or 2 times', strength: null, fix: 'plants' },
      { id: 'some', label: '3 or 4 times', strength: 'plants', fix: null },
      { id: 'lots', label: '5 or more times', strength: 'plants', fix: null },
    ],
  },
  {
    id: 'drink',
    ask: 'What do you drink most often?',
    answers: [
      { id: 'water', label: 'Water', strength: 'water', fix: null },
      { id: 'milk', label: 'Milk or soy drink', strength: 'milk', fix: null },
      { id: 'juice', label: 'Juice', strength: null, fix: 'drinks' },
      { id: 'soda', label: 'Soda or other sweet drinks', strength: null, fix: 'drinks' },
    ],
  },
  {
    id: 'snack',
    ask: 'What kind of snack do you have most?',
    answers: [
      { id: 'fruit', label: 'Fruit or veggies', strength: 'snacks', fix: null },
      { id: 'dairy', label: 'Yogurt, cheese or nuts', strength: 'snacks', fix: null },
      { id: 'crackers', label: 'Crackers or bread', strength: null, fix: 'snacks' },
      { id: 'sweets', label: 'Chips, cookies or candy', strength: null, fix: 'snacks' },
    ],
  },
  {
    id: 'breakfast',
    ask: 'How often do you eat breakfast?',
    answers: [
      { id: 'daily', label: 'Every day', strength: 'breakfast', fix: null },
      { id: 'sometimes', label: 'Some days', strength: null, fix: 'breakfast' },
      { id: 'rarely', label: 'Hardly ever', strength: null, fix: 'breakfast' },
    ],
  },
  {
    id: 'meals',
    ask: 'Where do most of your meals come from?',
    answers: [
      { id: 'home', label: 'Cooked at home', strength: 'home', fix: null },
      { id: 'mix', label: 'Some home-cooked, some packaged or fast food', strength: null, fix: 'fresh' },
      { id: 'packaged', label: 'Mostly packaged, frozen or fast food', strength: null, fix: 'fresh' },
    ],
  },
];

/** What each superpower and level-up is about, for the AI and for the ready-made answers. */
export const STRENGTHS = {
  plants: { title: 'Fruit and veggie fan', text: 'Fruits and vegetables bring vitamins, minerals and fiber for your eyes, skin and tummy.' },
  water: { title: 'Water sipper', text: 'Water helps every part of your body, from your brain to your muscles.' },
  milk: { title: 'Bone builder', text: 'Milk and fortified soy drink bring calcium for strong bones and teeth.' },
  snacks: { title: 'Smart snacker', text: 'Your snacks bring fiber, protein or calcium, so their energy lasts.' },
  breakfast: { title: 'Morning fueler', text: 'Breakfast gives your brain and body fuel to start the day.' },
  home: { title: 'Kitchen helper', text: 'Meals cooked at home are often made from fresh foods, and you can help make them.' },
};
export const LEVEL_UPS = {
  plants: { title: 'Add a color', tip: 'Add one more fruit or vegetable each day, like apple slices at lunch or carrots with dinner.', why: 'Fruits and vegetables bring vitamins and fiber that help your body grow and your tummy feel good.', recipes: ['tzatziki-veggie-dip', 'apple-pb-crunch', 'berry-spinach-smoothie', 'hummus-veggie-plate', 'frozen-grape-snack'] },
  drinks: { title: 'Water first', tip: 'Swap one sweet drink a day for water. Add a slice of orange or cucumber to make it fun.', why: 'Sweet drinks have lots of added sugar and no fiber. Water quenches thirst with no added sugar.', recipes: ['berry-spinach-smoothie', 'frozen-grape-snack', 'mango-lime-sorbet', 'berry-yogurt-parfait'] },
  snacks: { title: 'Snack power-up', tip: 'Some days, pick a snack with fruit, veggies, yogurt or beans, like apple slices with peanut butter.', why: 'Snacks with fiber or protein give energy that lasts until your next meal.', recipes: ['apple-pb-crunch', 'sea-salt-edamame', 'olive-oil-popcorn', 'cocoa-roasted-chickpeas', 'tzatziki-veggie-dip'] },
  breakfast: { title: 'Morning fuel', tip: 'Try a quick breakfast, even a small one, like overnight oats or a banana with yogurt.', why: 'After a night’s sleep, breakfast refuels your brain and body for learning and playing.', recipes: ['overnight-oats', 'pb-banana-toast', 'berry-yogurt-parfait', 'banana-oat-pancakes', 'veggie-egg-muffins'] },
  explore: { title: 'Food explorer', tip: 'Try one food you’ve never had this week, maybe from another country.', why: 'Every new food you try brings new flavors, and new nutrients too.', recipes: ['rainbow-bibimbap', 'veggie-kimbap', 'korean-veggie-pancake', 'chana-masala', 'mango-lassi'] },
  fresh: { title: 'Cook together', tip: 'Cook one meal a week with a grown-up from fresh foods. You can wash, stir and taste.', why: 'Highly processed foods often have more salt and added sugar. Fresh foods you cook keep their fiber and vitamins.', recipes: ['veggie-fried-rice', 'black-bean-corn-tacos', 'margherita-pita-pizzas', 'chicken-broccoli-stir-fry', 'minestrone'] },
};
