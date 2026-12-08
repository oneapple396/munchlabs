/**
 * Chef Rosa's show for any recipe, put together from hand-written pieces: a joke picked for the recipe's foods, a
 * hello that talks about the dish, a fun food fact, and for each step a cooking-show line around the instruction
 * (sound words for the action, what to look for, a grown-up reminder in her own words, cheering, chat while a timer
 * runs). Every phrase below was written by hand; nothing comes from an AI. Choices are fixed per recipe (a hash of its
 * id), so a recipe always sounds the same.
 */
import type { CookingGuide } from '../nourish/kitchen/guide/compile';
import type { CookStep, Scene } from '../nourish/kitchen/scene/schema';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import { kidIngredient } from './kidKitchen';
import type { ChefShow } from './chefShow';

type Joke = { q: string; a: string };

/** Jokes matched to a recipe's title or foods (the first word list), then a few that suit any recipe. */
const JOKES: [RegExp, Joke[]][] = [
  [/banana/i, [
    { q: 'Why do bananas wear sunscreen?', a: 'Because they peel!' },
    { q: 'What do you call two bananas?', a: 'A pair of slippers!' },
    { q: 'What kind of key opens a banana?', a: 'A mon-key!' },
  ]],
  [/\beggs?\b|omelette|frittata|quiche|shakshuka|scramble/i, [
    { q: 'Why don’t eggs tell each other secrets?', a: 'Because they might crack up!' },
    { q: 'What do you call an egg that tells jokes?', a: 'A practical yolker!' },
    { q: 'Why did the egg hide?', a: 'Because it was a little chicken!' },
  ]],
  [/pizza/i, [
    { q: 'Want to hear a joke about pizza?', a: 'Never mind, it’s too cheesy!' },
    { q: 'What do you call a sleeping pizza?', a: 'A piZZZZa!' },
  ]],
  [/pasta|noodle|macaroni|lo mein|soba/i, [
    { q: 'What do you call a fake noodle?', a: 'An impasta!' },
    { q: 'What is a noodle’s favourite dance?', a: 'The twist!' },
  ]],
  [/cheese|cheddar|mozzarella|parmesan|feta|quesadilla/i, [
    { q: 'What do you call cheese that isn’t yours?', a: 'Nacho cheese!' },
    { q: 'What did the cheese say when it looked in the mirror?', a: 'Hallou-mi!' },
  ]],
  [/cookie|brownie/i, [
    { q: 'Why did the cookie go to the doctor?', a: 'Because it felt crummy!' },
    { q: 'What did the brownie say to the cookie?', a: 'You’re one smart cookie!' },
  ]],
  [/muffin|banana bread|quick/i, [{ q: 'Two muffins are in the oven. One says, wow, it’s hot in here!', a: 'The other one says, aaah, a talking muffin!' }]],
  [/pancake|crêpe|blini|galette/i, [
    { q: 'What do you call a pancake that tells jokes?', a: 'A flap-jokester!' },
    { q: 'Why was the pancake so good at sports?', a: 'Because it always flipped for the team!' },
  ]],
  [/taco|burrito|wrap|kimbap|onigiri|sushi/i, [
    { q: 'What does a chef say when the cooking is all done?', a: 'That’s a wrap!' },
    { q: 'Why did the taco get invited to every party?', a: 'Because it was a lot of fun to hang out with, and it always brought the salsa!' },
  ]],
  [/popcorn|\bcorn\b/i, [
    { q: 'What has ears but can’t hear?', a: 'Corn!' },
    { q: 'What does popcorn say when it’s happy?', a: 'Pop, pop, hooray!' },
  ]],
  [/tomato|marinara|bruschetta|ratatouille/i, [
    { q: 'Why did the tomato blush?', a: 'Because it saw the salad dressing!' },
    { q: 'How do you fix a broken tomato?', a: 'With tomato paste!' },
  ]],
  [/potato|aloo|chowder/i, [
    { q: 'What do you call a potato wearing glasses?', a: 'A spec-tater!' },
    { q: 'What do you call a sleepy potato?', a: 'A couch potato!' },
  ]],
  [/mushroom/i, [{ q: 'Why did the mushroom get invited to every party?', a: 'Because he was such a fun-gi!' }]],
  [/strawberr|raspberr|berry|berries/i, [
    { q: 'Why was the strawberry sad?', a: 'Because it was in a jam!' },
    { q: 'What do you call a sad berry?', a: 'A blue-berry!' },
  ]],
  [/chickpea|hummus|chana/i, [{ q: 'Why did the chickpea go to the party?', a: 'To have a hummus-ly good time!' }]],
  [/\bbeans?\b|rajma|chili|lentil|dal/i, [
    { q: 'What kind of beans can’t grow in a garden?', a: 'Jelly beans!' },
    { q: 'Why did the bean go to school?', a: 'To become a smarter bean, of course!' },
  ]],
  [/cucumber/i, [{ q: 'Why did the cucumber need a helper?', a: 'Because it was in a pickle!' }]],
  [/avocado|guacamole/i, [{ q: 'What does an avocado say when it’s surprised?', a: 'Holy guacamole!' }]],
  [/celery/i, [{ q: 'What did the lettuce say to the celery?', a: 'Quit stalking me!' }]],
  [/lettuce|romaine/i, [{ q: 'Knock, knock! Who’s there? Lettuce.', a: 'Lettuce who? Lettuce in, it’s cold out here!' }]],
  [/carrot/i, [{ q: 'Why are carrots good for your eyes?', a: 'Have you ever seen a rabbit wearing glasses?' }]],
  [/\bapples?\b/i, [{ q: 'What did the apple tree say to the farmer?', a: 'Stop picking on me!' }]],
  [/grape/i, [{ q: 'Why did the grape stop in the middle of the road?', a: 'Because it ran out of juice!' }]],
  [/\bpears?\b/i, [{ q: 'What do you call two pears sitting together?', a: 'A pair!' }]],
  [/peanut butter/i, [{ q: 'What did the peanut butter say to the bread?', a: 'Quit loafing around!' }]],
  [/\bpeas\b/i, [{ q: 'Why are peas so polite?', a: 'Because they always say peas and thank you!' }]],
  [/beet|borscht|vinegret/i, [{ q: 'What music do beets love most?', a: 'Anything with a good beet!' }]],
  [/cabbage|shchi|kimchi/i, [{ q: 'Why did the cabbage win the race?', a: 'Because it was a-head!' }]],
  [/onion/i, [{ q: 'Why did the onion make everyone cry?', a: 'Because it was full of feelings, layer after layer!' }]],
  [/yogurt|lassi|tzatziki/i, [{ q: 'What did the yogurt say to the spoon?', a: 'Stop stirring up trouble!' }]],
  [/soup|stew|sundubu|miso|minestrone/i, [{ q: 'Why did the soup win a gold medal?', a: 'Because it was souper!' }]],
  [/spinach|kale|bok choy|broccoli/i, [{ q: 'What did the spinach say when it won the race?', a: 'I’m a lean, green, racing machine!' }]],
  [/chocolate|cocoa/i, [{ q: 'Why did the chocolate chip go to school?', a: 'Because it wanted to be one smart cookie!' }]],
];
const ANY_JOKES: Joke[] = [
  { q: 'Why did the chef always smile?', a: 'Because she had lots of thyme on her hands!' },
  { q: 'Why did the spoon go to bed early?', a: 'Because it was stirring all day!' },
  { q: 'What did the plate say to the bowl?', a: 'Dinner is on me!' },
  { q: 'Why did the oven call the fridge?', a: 'To say, you’re so cool!' },
  { q: 'What did one pot say to the other pot?', a: 'You’re looking a little steamed!' },
];

/** After the joke. */
const LAUGHS = ['Ha! Okay, okay, I’ll stop.', 'Hee hee! I love that one.', 'Ha ha! My nonna told me that one.', 'Ha! I make myself laugh every time.', 'Ha ha! Okay, back to cooking.'];

/** What Rosa says about each kind of dish. */
const DISH: Record<string, string> = {
  'yogurt-bowl': 'Creamy, cool, and ready in a snap!',
  snack: 'A perfect little snack, just right for hungry chefs!',
  smoothie: 'We whizz it all up into something cool and silky. Slurp!',
  'frozen-dessert': 'It’s frosty and cool, like a little treat from the North Pole!',
  toast: 'Everything is better on a crunchy piece of toast. Crunch, crunch!',
  crisp: 'Bubbling fruit under a crunchy, golden blanket. Mmm!',
  'baked-fruit': 'Warm, soft fruit that smells like a cosy afternoon.',
  oatmeal: 'A warm bowl to make your tummy happy.',
  salad: 'So fresh and crunchy, with all the colours of the garden!',
  wrap: 'We roll everything up into a neat little package, like a present you can eat!',
  'egg-dish': 'Eggs are my magic ingredient. Soft, golden and ready fast!',
  quesadilla: 'Crispy outside, melty inside. Che bello!',
  taco: 'Fill them up, fold them over, and crunch!',
  bowl: 'Everything in one big, beautiful bowl, like a painting!',
  'fried-rice': 'Sizzling rice with colourful veggies, tossed all around!',
  pizza: 'Pizza! My heart sings. In Italy, we say pizza is happiness you can hold!',
  soup: 'A warm, cosy soup, like a big hug in a bowl.',
  'no-bake': 'No oven needed. We just mix, shape and chill!',
  pancake: 'Soft, warm pancakes, the happiest food in the morning!',
  pasta: 'Pasta! Ah, this one is close to my heart.',
  'stir-fry': 'Fast and sizzling, everything tossed in a hot pan!',
  cookie: 'The whole kitchen is going to smell amazing!',
  'cheese-sauce-pasta': 'Creamy, cheesy, and oh so cosy.',
  curry: 'Full of warm spices that make the whole house smell wonderful.',
  burger: 'We shape them with our hands, like little sculptors!',
  'quick-bread': 'A golden loaf, and the house will smell like a bakery!',
  'sheet-pan': 'Everything goes on one tray, and the oven does the magic!',
  brownie: 'Fudgy, chocolatey squares. Mamma mia!',
  chili: 'A big, warm pot, full of beans and flavour!',
};

/** Fun facts, for the first food in the recipe that has one. */
const FACTS: [RegExp, string][] = [
  [/banana/i, 'Did you know bananas grow pointing up toward the sun, not hanging down?'],
  [/strawberr/i, 'Did you know strawberries wear their seeds on the outside? About two hundred on every berry!'],
  [/blueberr/i, 'Did you know blueberries are one of the very few foods that are naturally blue?'],
  [/raspberr/i, 'Did you know a raspberry is made of lots of tiny little bubbles, and each one has a seed inside?'],
  [/\bapples?\b/i, 'Did you know some apples can float, because they are about one quarter air?'],
  [/\bpears?\b/i, 'Did you know pears ripen from the inside out? Press gently near the stem to check!'],
  [/mango/i, 'Did you know mangoes are cousins of cashew nuts?'],
  [/pineapple/i, 'Did you know a pineapple takes about two years to grow?'],
  [/grape/i, 'Did you know grapes grow in big bunches on long, twisty vines?'],
  [/avocado/i, 'Did you know avocados are fruits, with one giant seed in the middle?'],
  [/tomato/i, 'Did you know tomatoes are really fruits, because they have seeds inside?'],
  [/carrot/i, 'Did you know the very first carrots were purple, not orange?'],
  [/spinach|kale/i, 'Did you know a big pile of spinach shrinks into a little spoonful when it cooks?'],
  [/broccoli/i, 'Did you know broccoli is really a bunch of tiny flowers that haven’t opened yet?'],
  [/cauliflower/i, 'Did you know cauliflower comes in orange and purple too, not just white?'],
  [/cucumber/i, 'Did you know cucumbers are almost all water? That’s why they’re so cool and crunchy!'],
  [/zucchini/i, 'Did you know a zucchini left in the garden can grow as big as a baseball bat?'],
  [/sweet potato/i, 'Did you know sweet potatoes can be orange, white, or even purple inside?'],
  [/potato/i, 'Did you know potatoes grow underground, and one plant can make lots of potatoes at once?'],
  [/mushroom/i, 'Did you know mushrooms aren’t plants at all? They’re fungi!'],
  [/cabbage/i, 'Did you know cabbage can be green, red or purple?'],
  [/beet/i, 'Did you know beets are so red that people once used them to dye things pink?'],
  [/\bcorn\b|popcorn/i, 'Did you know popcorn pops because a tiny drop of water inside turns into steam?'],
  [/\bpeas\b/i, 'Did you know peas grow in pods, like little green sleeping bags?'],
  [/edamame/i, 'Did you know edamame are young soybeans, picked while they’re still green?'],
  [/tofu/i, 'Did you know tofu is made from soybeans, a little bit like cheese is made from milk?'],
  [/chickpea/i, 'Did you know chickpeas have another name? Garbanzo beans!'],
  [/lentil/i, 'Did you know people have been growing lentils for thousands and thousands of years?'],
  [/bean/i, 'Did you know beans are seeds? Plant one, and a whole bean plant can grow!'],
  [/rice/i, 'Did you know rice often grows in fields full of water, called paddies?'],
  [/quinoa/i, 'Did you know quinoa is really a seed, and it gets a little curly tail when it cooks?'],
  [/\boats\b/i, 'Did you know oats can soak up lots of liquid? That’s what makes them so thick and creamy.'],
  [/pasta|macaroni|noodle/i, 'Did you know there are hundreds of pasta shapes? In Italy, we have a shape for every sauce!'],
  [/flour|bread|pita|tortilla/i, 'Did you know flour is made by grinding wheat seeds into a soft powder?'],
  [/\beggs?\b/i, 'Did you know a hen lays about one egg a day?'],
  [/yogurt/i, 'Did you know yogurt is milk that tiny, friendly bacteria turned thick and tangy?'],
  [/cheese|cheddar|mozzarella|parmesan|feta/i, 'Did you know it takes lots and lots of milk to make one little block of cheese?'],
  [/peanut/i, 'Did you know peanuts aren’t really nuts? They grow underground, like beans!'],
  [/cocoa|chocolate/i, 'Did you know chocolate comes from cocoa beans that grow in big pods on trees?'],
  [/cinnamon/i, 'Did you know cinnamon comes from the bark of a tree?'],
  [/ginger/i, 'Did you know ginger grows underground, all knobbly, like a funny little hand?'],
  [/garlic/i, 'Did you know one head of garlic is made of lots of little cloves, all snuggled together?'],
  [/basil/i, 'Did you know basil is a cousin of mint? Smell it, so fresh!'],
  [/lemon|lime/i, 'Did you know a squeeze of lemon or lime stops cut apples and avocados from turning brown?'],
  [/honey/i, 'Did you know bees visit thousands of flowers to make just a little bit of honey?'],
];

/** Sound words and chat for what a step does (its first moving picture). */
const ACTION: Partial<Record<Scene['action'], string[]>> = {
  crack: ['Tap, tap, crack!', 'Gently now. Tap, and crack!'],
  whisk: ['Whisk, whisk, whisk, like a little tornado!', 'Round and round, nice and fast. Whisk, whisk!'],
  stir: ['Round and round we go.', 'Stir, stir, stir, nice and gentle.', 'Give it a good stir, like a real chef.'],
  slice: ['Slice, slice, nice and neat.', 'Look at those beautiful slices!'],
  dice: ['Little cubes, like tiny dice!', 'Chop, chop, into little squares.'],
  chop: ['Chop, chop, chop!', 'Little pieces, all the same size. Perfetto!'],
  grate: ['Swish, swish. Look, it’s snowing!', 'Grate, grate, into a fluffy little pile.'],
  pour: ['Glug, glug, slowly now.', 'Pour it in, nice and steady.'],
  add: ['In it goes!', 'Plop! In it goes.', 'And in it goes. Bene!'],
  sprinkle: ['A little sprinkle, like snow on a mountain.', 'Sprinkle, sprinkle, from up high, like a real chef!'],
  mash: ['Squish, squish! Mashing is the best job in the kitchen.', 'Mash, mash, mash! Use those muscles!'],
  spread: ['Spread it right to the edges, like painting a picture.', 'Nice and smooth, all the way across.'],
  flip: ['One, two, three, flip!', 'Ready? Flip! Ooh, golden!'],
  transfer: ['Gently, gently.', 'Spoon it out, nice and careful.'],
  cook: ['Listen to that sizzle!', 'Sizzle, sizzle. Mmm, I can smell it already!'],
  simmer: ['Little bubbles. Blub, blub, blub. Nice and gentle.', 'Let it bubble softly, like a sleepy volcano.'],
  bake: ['Into the oven! Soon the kitchen will smell amazing.', 'The oven does the magic now.'],
  preheat: ['The oven needs to warm up first, just like me in the morning!', 'Oven on, so it’s nice and hot when we need it.'],
  microwave: ['Into the microwave. Beep, beep, beep!', 'Hum, hum, goes the microwave.'],
  toast: ['Toasty, golden and crunchy!', 'Watch it turn golden. Mmm, toast!'],
  blend: ['Whirr! Listen to that blender sing!', 'Whizz, whizz, until it’s smooth like silk!'],
  chill: ['Into the fridge to chill out. Ha!', 'The fridge makes it nice and cold.'],
  drain: ['Rinse, rinse, and let all the water run away.', 'Shake, shake, so the water drips out.'],
  wrap: ['Fold it up, snug like a blanket.', 'Roll it up nice and tight.'],
  dip: ['Dip, dip, dip!'],
  rest: ['Now we wait. Waiting is the hardest part!', 'A little rest, and then it’s ready.'],
};

/** Grown-up steps, in Rosa's words. */
const GROWN_UP: Record<string, string> = {
  knife: 'This is a grown-up step, because the knife is very sharp. Your grown-up does the cutting, and you watch like a chef in training.',
  stove: 'The stove is hot, so this is a grown-up step. Handle turned in, sleeves back, and your grown-up stays right there.',
  blender: 'This is a grown-up step, because the blades are very sharp. The lid goes on first, and your grown-up does the whizzing.',
  grater: 'Graters are sharp, so this is a grown-up step. Your grown-up does the grating.',
  oven: 'The oven is very hot, so this is a grown-up step. Your grown-up uses the oven mitts.',
  boiling: 'Boiling water is very hot, so this is a grown-up step. Your grown-up handles the pot.',
  can: 'Can lids are sharp, so this is a grown-up step. Your grown-up opens the can.',
  'raw-meat': 'Raw meat is a grown-up job, so your grown-up does this part.',
};
/** The same reminder, shorter, when the step before had it too. */
const GROWN_UP_AGAIN: Record<string, string[]> = {
  knife: ['Knife again, so your grown-up does this one too.', 'Another grown-up cutting job!'],
  stove: ['Still at the hot stove, so your grown-up stays with you.', 'Grown-up still on stove duty!'],
  oven: ['Hot oven again, so your grown-up does this part.'],
  boiling: ['Still very hot, so your grown-up handles the pot.'],
  grater: ['More grating, so your grown-up does it again.'],
  blender: ['Blender again, so your grown-up runs it.'],
  can: ['Another can, so your grown-up opens it.'],
};
/** Careful reminders a child can follow. */
const CAREFUL: Record<string, string> = {
  'raw-egg': 'And remember, raw egg is not for tasting, so wash your hands after you touch it.',
  microwave: 'Careful, the bowl and the steam get hot. Use oven mitts, or ask your grown-up to take it out.',
};

const FIRST = ['First things first!', 'Let’s begin!', 'Okay, here we go!', 'Ready, chef? Let’s start!'];
const NEXT = ['Next!', 'Okay, next up!', 'Bene, now the next bit.', 'Here we go!', 'Now then!', 'On we go!', 'Ooh, I like this part!'];
const LAST = ['And now, the last step!', 'Almost there, chef!', 'Last one, the final touch!'];
const CHEERS = ['Bellissimo!', 'Perfetto!', 'Look at you, a real chef!', 'Mmm, I can smell it already!', 'You’re doing so well!', 'Che bello!', 'Molto bene!', 'Fantastico!'];
const WAIT_CHAT = [
  'what’s the yummiest thing you ever ate?',
  'if you had a restaurant, what would you call it?',
  'which fruit would make the best superhero?',
  'what would you cook for your best friend?',
  'what colour of food do you like best?',
  'if a carrot could talk, what would it say?',
  'what should we cook together next time?',
];
const BYE = ['Ciao for now. See you next time in my kitchen!', 'Arrivederci, little chef! Come back and cook with me soon!', 'Ciao, ciao! I’ll be waiting in my kitchen for you!'];
const FLAVOR: Record<string, string> = { savory: 'savoury', chocolate: 'chocolatey', fresh: 'fresh', spicy: 'a little bit spicy' };

/** A small hash, so each recipe picks the same lines every time. */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const pick = <T,>(xs: T[], seed: string): T => xs[hash(seed) % xs.length]!;
/** Picks from xs, avoiding the one used just before. */
const pickNot = (xs: string[], seed: string, not: string | undefined) => {
  const a = pick(xs, seed);
  return a !== not || xs.length < 2 ? a : xs[(xs.indexOf(a) + 1) % xs.length]!;
};
const words = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`);
const PROPER = /^(French|Greek|Korean|Japanese|Mediterranean|Niçoise|Olivier|Rajma|Aloo|Shchi|Vinegret|Syrniki|Margherita|Caprese|Chana|Bulgogi)\b/;
const dish = (title: string) => {
  const t = sayable(title).replace(/,$/, "");
  return PROPER.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
};

/** A recipe step said aloud: fractions, ranges and short units in words, brackets folded into the sentence. */
export function sayable(text: string): string {
  return text
    .replace(/\s*\(optional\)/g, '')
    .replace(/\s*\(\d+\s*°C\)/g, '')
    .replace(/,?\s*\d+\s*°C\b/g, '')
    .replace(/\.\s*\(([^)]+)\)/g, '. $1')
    .replace(/\s*\(([^)]+)\)\s*([.!?])/g, ', $1$2')
    .replace(/\s*\(([^)]+)\)/g, ', $1,')
    .replace(/(\d)½/g, '$1 and a half')
    .replace(/(\d)¼/g, '$1 and a quarter')
    .replace(/(\d)¾/g, '$1 and three quarters')
    .replace(/½/g, 'half')
    .replace(/¼/g, 'a quarter')
    .replace(/¾/g, 'three quarters')
    .replace(/⅓/g, 'a third')
    .replace(/⅔/g, 'two thirds')
    .replace(/(\S)–(\S)/g, '$1 to $2')
    .replace(/-cup\b/g, ' cup')
    .replace(/\b1 tbsp\b/g, '1 tablespoon')
    .replace(/\btbsp\b/g, 'tablespoons')
    .replace(/\b1 tsp\b/g, '1 teaspoon')
    .replace(/\btsp\b/g, 'teaspoons')
    .replace(/\s*°F\b/g, ' degrees')
    .replace(/\s+/g, ' ')
    .trim();
}

const action = (s: CookStep) => s.scenes.find((x) => x.action !== 'still')?.action;

/**
 * Rosa's line for one step. `prev` is the line before, so no phrase repeats twice in a row, and `prevAdult` the
 * grown-up job of the step before, so a repeated reminder is said shorter.
 */
export function stepLine(step: CookStep, i: number, n: number, seed: string, prev = '', prevAdult?: string): string {
  const k = `${seed}:${step.id}`;
  const optional = /\(optional\)/.test(step.text);
  const out: string[] = [];
  out.push(i === 0 ? pick(FIRST, k) : i === n - 1 ? pick(LAST, k) : pickNot(NEXT, k, NEXT.find((x) => prev.startsWith(x))));
  const said = sayable(step.text);
  out.push(/[.!?]$/.test(said) ? said : `${said}.`);
  if (optional) out.push('This one is up to you, chef.');
  const a = action(step);
  const chat = a ? ACTION[a] : undefined;
  if (chat) {
    const c = pickNot(chat, `${k}:a`, chat.find((x) => prev.includes(x)));
    if (!prev.includes(c)) out.push(c);
  }
  if (step.lookFor && !said.toLowerCase().includes(`until ${step.lookFor.toLowerCase()}`)) out.push(`Watch closely, and look for ${step.lookFor}.`);
  else if (step.lookFor) out.push('Watch closely!');
  const adult = step.safety.find((x) => x.adult);
  if (adult) {
    const again = adult.kind === prevAdult ? GROWN_UP_AGAIN[adult.kind] : undefined;
    out.push(again ? pickNot(again, `${k}:g`, again.find((x) => prev.includes(x))) : (GROWN_UP[adult.kind] ?? 'This is a grown-up step, so your grown-up does this part.'));
  }
  for (const c of step.safety.filter((x) => !x.adult)) if (CAREFUL[c.kind]) out.push(CAREFUL[c.kind]!);
  if (hash(`${k}:c`) % 2 === 0 || i === n - 1) out.push(pickNot(CHEERS, `${k}:c`, CHEERS.find((x) => prev.includes(x))));
  if (step.timer) {
    const s = step.timer.seconds;
    if (s > 60 * 60) out.push('This part takes a long time, so be patient, chef. It’s worth it!');
    else if (s >= 120) out.push(`Tap Start timer. And while we wait, tell your grown-up, ${pick(WAIT_CHAT, `${k}:w`)}`);
    else out.push('Tap Start timer. It’s quick!');
  }
  return out.join(' ');
}

/** The whole show for a cooking guide (with any swaps already in it). */
export function writeShow(guide: CookingGuide): ChefShow {
  const id = guide.recipeId;
  const r = RECIPE_BY_ID[id];
  const foods = guide.ingredients.map((g) => kidIngredient(g).name);
  const forTitle = JOKES.filter(([re]) => re.test(guide.title)).flatMap(([, j]) => j);
  const forFoods = JOKES.filter(([re]) => foods.some((f) => re.test(f))).flatMap(([, j]) => j);
  const joke = pick(forTitle.length ? forTitle : forFoods.length ? forFoods : ANY_JOKES, id);
  const stars = foods.filter((f) => !/^(salt|black pepper|water|olive oil|canola oil|flaky salt)$/i.test(f)).slice(0, 3);
  const fact = FACTS.find(([re]) => re.test(guide.title))?.[1] ?? FACTS.find(([re]) => foods.some((f) => re.test(f)))?.[1];
  const flavors = (r?.flavors ?? []).slice(0, 2).map((f) => FLAVOR[f] ?? f);
  const textures = (r?.textures ?? []).slice(0, 2);
  const taste = [flavors.length ? words(flavors) : '', textures.length ? words(textures) : ''].filter(Boolean);
  const hello = [
    pick(LAUGHS, `${id}:l`),
    `Today we’re making ${dish(guide.title)}.`,
    DISH[r?.kind ?? ''] ?? 'Oh, you’re going to love this one!',
    taste.length ? `It’s ${taste.join(', and ')}. Mmm!` : '',
    stars.length ? `Look at the list and find everything you need. The stars of the show are ${words(stars)}.` : 'Look at the list and find everything you need.',
    fact ?? '',
    guide.adultSteps > 0 ? 'Some steps are grown-up steps, so find your grown-up helper.' : 'And guess what? No sharp knives and no hot stove today, so you can do lots of this yourself!',
    'Now wash those hands, and when you’re ready, tap Start cooking.',
    pick(['Andiamo, let’s go!', 'Let’s cook!', 'Allora, let’s begin!'], `${id}:g`),
  ].filter(Boolean);
  const steps: Record<string, string> = {};
  let prev = '';
  let prevAdult: string | undefined;
  guide.steps.forEach((s, i) => {
    prev = stepLine(s, i, guide.steps.length, id, prev, prevAdult);
    prevAdult = s.safety.find((x) => x.adult)?.kind;
    steps[s.id] = prev;
  });
  const bite = textures[0] ?? flavors[0];
  const finale = [
    'Bravissimo, chef!',
    `You made ${dish(guide.title)}!`,
    bite ? `Take a big bite and tell me, is it ${bite}?` : 'Take a big bite and tell me, how does it taste?',
    'Now, a good chef always cleans up, so wipe the counter and wash your hands.',
    pick(BYE, `${id}:b`),
  ].join(' ');
  return { joke, hello: hello.join(' '), steps, finale };
}
