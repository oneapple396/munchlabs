// @ts-check
/**
 * Pip's Food Quest, a story maker: everything a child can pick, shared by the page (src/pages/Quest.tsx) and the
 * server (api/_lib/questAI.js). The child taps a setting, a time in history, one or two characters and two foods,
 * then tells their own story (typed or spoken), and Pip's AI writes its own version just for fun. The server refuses
 * any id not on these lists.
 */

const COLORS = ['#4b6bfb', '#2fa84f', '#14a6c9', '#e2553b', '#f59e0b', '#a560f2', '#ff4b8b', '#00a3a3'];
/** @template {{ id: string }} T @param {T[]} xs */
const tint = (xs) => xs.map((x, i) => ({ ...x, color: COLORS[i % COLORS.length] }));

/** Where the story happens. */
export const THEMES = tint([
  { id: 'space', name: 'Space rocket', hint: 'Fly to a food planet', icon: '🚀' },
  { id: 'jungle', name: 'Jungle explorer', hint: 'Find the hidden fruit temple', icon: '🌴' },
  { id: 'ocean', name: 'Under the sea', hint: 'Dive with friendly fish', icon: '🐠' },
  { id: 'dragon', name: 'Dragon castle', hint: 'Help a hungry dragon', icon: '🏰' },
  { id: 'sports', name: 'Sports day', hint: 'Win the big race', icon: '🏅' },
  { id: 'pirate', name: 'Pirate ship', hint: 'Sail to treasure island', icon: '🏴‍☠️' },
  { id: 'snow', name: 'Snowy mountain', hint: 'Climb to the frosty top', icon: '🏔️' },
  { id: 'desert', name: 'Desert oasis', hint: 'Cross the golden dunes', icon: '🐪' },
  { id: 'magic-school', name: 'Magic school', hint: 'A spell goes a bit wrong', icon: '🪄' },
  { id: 'dinosaur', name: 'Dinosaur valley', hint: 'Meet gentle giants', icon: '🦕' },
  { id: 'robot-city', name: 'Robot city', hint: 'Fix a robot chef', icon: '🤖' },
  { id: 'circus', name: 'Circus big top', hint: 'Juggle, tumble and fly', icon: '🎪' },
  { id: 'volcano', name: 'Volcano island', hint: 'Find the warm spring', icon: '🌋' },
  { id: 'arctic', name: 'Arctic ice station', hint: 'Visit the penguins and seals', icon: '🐧' },
  { id: 'fairy', name: 'Fairy forest', hint: 'Follow the glowing mushrooms', icon: '🍄' },
  { id: 'treehouse', name: 'Treehouse village', hint: 'Build a bridge in the trees', icon: '🌳' },
  { id: 'farm', name: 'Busy farm', hint: 'Wake up with the rooster', icon: '🐓' },
  { id: 'night-market', name: 'Night market', hint: 'Follow the glowing lanterns', icon: '🏮' },
  { id: 'pyramid', name: 'Ancient pyramid', hint: 'Solve the riddle wall', icon: '🔺' },
  { id: 'lab', name: 'Secret laboratory', hint: 'Mix a fizzy experiment', icon: '🧪' },
  { id: 'train', name: 'Train journey', hint: 'Ride across the whole country', icon: '🚂' },
  { id: 'balloon', name: 'Hot-air balloon', hint: 'Float above the clouds', icon: '🎈' },
  { id: 'toy-shop', name: 'Toy shop at midnight', hint: 'The toys wake up', icon: '🧸' },
  { id: 'rooftop', name: 'Rooftop garden', hint: 'Grow food high above the city', icon: '🌻' },
  { id: 'cave', name: 'Crystal cave', hint: 'Find the sparkling lake', icon: '💎' },
]);

/** When the story happens. */
export const ERAS = tint([
  { id: 'dinosaurs', name: 'Age of dinosaurs', hint: 'Over 66 million years ago', icon: '🦖' },
  { id: 'stone-age', name: 'Stone Age', hint: 'Mammoths and cave camps', icon: '🪨' },
  { id: 'egypt', name: 'Ancient Egypt', hint: 'Pyramids along the Nile', icon: '🐫' },
  { id: 'greece', name: 'Ancient Greece', hint: 'The first Olympic Games', icon: '🏛️' },
  { id: 'rome', name: 'Ancient Rome', hint: 'Roads, baths and chariots', icon: '🛡️' },
  { id: 'maya', name: 'Maya cities', hint: 'Cocoa drinks and tall temples', icon: '🌽' },
  { id: 'tang', name: 'Tang dynasty China', hint: 'Silk Road markets, about 1,300 years ago', icon: '🏮' },
  { id: 'baghdad', name: 'Golden age of Baghdad', hint: 'The House of Wisdom', icon: '📜' },
  { id: 'vikings', name: 'Viking age', hint: 'Longships and cold seas', icon: '⛵' },
  { id: 'castles', name: 'Castles and knights', hint: 'The Middle Ages in Europe', icon: '🏰' },
  { id: 'mali', name: 'Mali empire', hint: 'Timbuktu and its great libraries', icon: '📚' },
  { id: 'inca', name: 'Inca empire', hint: 'Mountain roads and potato farms', icon: '🦙' },
  { id: 'ming', name: 'Ming treasure fleet', hint: 'Giant ships crossing the ocean', icon: '🚢' },
  { id: 'samurai', name: 'Samurai Japan', hint: 'Edo, about 300 years ago', icon: '🏯' },
  { id: 'mughal', name: 'Mughal India', hint: 'Spice gardens and grand palaces', icon: '🕌' },
  { id: 'renaissance', name: 'Renaissance Italy', hint: 'Painters and inventors', icon: '🎨' },
  { id: 'pirates', name: 'Age of pirates', hint: 'Caribbean seas in the 1700s', icon: '🦜' },
  { id: 'wild-west', name: 'Wild West', hint: 'Cowboys and covered wagons', icon: '🤠' },
  { id: 'victorian', name: 'Victorian London', hint: 'Steam trains and foggy streets', icon: '🎩' },
  { id: 'jazz', name: 'The 1920s', hint: 'Jazz music and first radios', icon: '🎷' },
  { id: 'moon-landing', name: 'The Moon landing', hint: 'Summer 1969', icon: '🌕' },
  { id: 'eighties', name: 'The 1980s', hint: 'Arcades and roller skates', icon: '🕹️' },
  { id: 'today', name: 'Today', hint: 'Right now, where you live', icon: '📱' },
  { id: 'tokyo', name: 'Modern Japan', hint: 'Busy, bright Tokyo today', icon: '🗼' },
  { id: 'future', name: 'The year 3000', hint: 'Flying cars and space farms', icon: '🛸' },
]);

/** Who is in the story (pick one or two). */
export const CHARACTERS = tint([
  { id: 'knight', name: 'A brave knight', icon: '🛡️' },
  { id: 'scientist', name: 'A curious scientist', icon: '🔬' },
  { id: 'dragon', name: 'A friendly dragon', icon: '🐉' },
  { id: 'robot', name: 'A helpful robot', icon: '🤖' },
  { id: 'cat', name: 'A talking cat', icon: '🐱' },
  { id: 'chef', name: 'A young chef', icon: '👩‍🍳' },
  { id: 'wizard', name: 'A wizard', icon: '🧙' },
  { id: 'pirate', name: 'A pirate captain', icon: '🏴‍☠️' },
  { id: 'astronaut', name: 'An astronaut', icon: '👩‍🚀' },
  { id: 'dinosaur', name: 'A baby dinosaur', icon: '🦕' },
  { id: 'superhero', name: 'A superhero', icon: '🦸' },
  { id: 'mermaid', name: 'A mermaid', icon: '🧜' },
  { id: 'explorer', name: 'An explorer', icon: '🧭' },
  { id: 'detective', name: 'A detective', icon: '🕵️' },
  { id: 'farmer', name: 'A farmer', icon: '🧑‍🌾' },
  { id: 'royal', name: 'A young king or queen', icon: '👑' },
  { id: 'ninja', name: 'A ninja', icon: '🥷' },
  { id: 'fairy', name: 'A tiny fairy', icon: '🧚' },
  { id: 'giant', name: 'A gentle giant', icon: '🦶' },
  { id: 'inventor', name: 'An inventor', icon: '⚙️' },
  { id: 'pop-star', name: 'A pop star', icon: '🎤' },
  { id: 'athlete', name: 'A soccer player', icon: '⚽' },
  { id: 'panda', name: 'A panda', icon: '🐼' },
  { id: 'ghost', name: 'A friendly ghost', icon: '👻' },
  { id: 'time-traveller', name: 'A time traveller', icon: '⏳' },
]);

/** Foods to pick (ids from src/foods/foods.ts, drawn with FoodArt), each with one true fact for the story. */
export const QUEST_FOODS = [
  { id: 'apple', name: 'Apple', fact: 'Apples bring fiber, most of it in the skin, which helps your tummy.' },
  { id: 'banana', name: 'Banana', fact: 'Bananas bring carbs for quick energy and potassium for your muscles.' },
  { id: 'strawberries', name: 'Strawberries', fact: 'Strawberries are full of vitamin C, which helps your body heal cuts.' },
  { id: 'grapes', name: 'Grapes', fact: 'Grapes are mostly water, so they help you stay refreshed.' },
  { id: 'watermelon', name: 'Watermelon', fact: 'Watermelon is about nine-tenths water, a juicy way to drink.' },
  { id: 'mango', name: 'Mango', fact: 'Mango’s orange color helps your body make vitamin A for your eyes.' },
  { id: 'carrot', name: 'Carrot', fact: 'The orange color in carrots becomes vitamin A, which helps you see in dim light.' },
  { id: 'broccoli', name: 'Broccoli', fact: 'Broccoli brings vitamin C and fiber, and it is a tiny tree you can eat.' },
  { id: 'corn', name: 'Sweet corn', fact: 'Sweet corn is a grain and a vegetable, with starch for energy.' },
  { id: 'peas', name: 'Green peas', fact: 'Peas are little seeds with protein and fiber inside.' },
  { id: 'spinach', name: 'Spinach', fact: 'Spinach brings vitamin A and folate, and its leaves help your blood.' },
  { id: 'sweet-potato', name: 'Sweet potato', fact: 'Sweet potatoes bring vitamin A for your eyes and starch for energy.' },
  { id: 'mushrooms', name: 'Mushrooms', fact: 'Mushrooms are not plants: they are fungi, and some bring vitamin D.' },
  { id: 'avocado', name: 'Avocado', fact: 'Avocados bring fats your body uses to soak up vitamins A, D, E and K.' },
  { id: 'rice', name: 'Brown rice', fact: 'Brown rice keeps the outside of the grain, so it brings more fiber.' },
  { id: 'pasta', name: 'Pasta', fact: 'Pasta is made from wheat and brings starch, slow energy for playing.' },
  { id: 'bread', name: 'Whole wheat bread', fact: 'Whole wheat bread uses the whole grain, fiber and all, for lasting energy.' },
  { id: 'oatmeal', name: 'Oatmeal', fact: 'Oats bring fiber that makes their energy last all morning.' },
  { id: 'egg', name: 'Egg', fact: 'Eggs bring protein, the building material for muscles.' },
  { id: 'chicken', name: 'Chicken', fact: 'Chicken brings protein that helps muscles grow and repair.' },
  { id: 'salmon', name: 'Salmon', fact: 'Salmon brings protein and omega-3 fats that your brain uses.' },
  { id: 'black-beans', name: 'Black beans', fact: 'Black beans bring protein and lots of fiber, and they count as a vegetable too.' },
  { id: 'tofu', name: 'Tofu', fact: 'Tofu is made from soybeans and brings protein, and often calcium too.' },
  { id: 'peanut-butter', name: 'Peanut butter', fact: 'Peanut butter brings protein and fats that keep you full.' },
  { id: 'milk', name: 'Milk', fact: 'Milk brings calcium for strong bones and teeth.' },
  { id: 'yogurt', name: 'Yogurt', fact: 'Yogurt is milk changed by helpful bacteria, and it brings calcium.' },
  { id: 'cheese', name: 'Cheese', fact: 'Cheese brings calcium and protein, made by thickening milk.' },
  { id: 'pizza', name: 'Cheese pizza', fact: 'Pizza mixes food groups: grains in the crust, a vegetable in the sauce and calcium in the cheese.' },
  { id: 'taco', name: 'Beef taco', fact: 'A taco brings grains in the shell and protein in the beef, plus any veggies you add.' },
  { id: 'sushi', name: 'Vegetable sushi roll', fact: 'Sushi rolls bring rice for energy and seaweed, which has iodine.' },
];

export const FOOD_PICKS = 2;
export const MAX_CHARACTERS = 2;
/** The longest story a child can send to Pip, in characters. */
export const STORY_MAX = 1200;
