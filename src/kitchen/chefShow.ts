/**
 * Chef Rosa's cooking show: an original kid TV chef (warm, chatty, a little Italian, read in the kid voice) who talks a child through a
 * recipe the way a cooking show does, with a joke to break the ice, little stories, tips and cheering, instead of
 * reading the recipe out. The written steps stay on screen; Rosa's lines are what is said aloud (and shown in her
 * speech bubble). She hosts every recipe: the ones below are written line by line, and the rest are put together from
 * hand-written pieces by chefWriter.ts.
 *
 * Nothing here comes from an AI. A step with a grown-up job must say so in Rosa's own words (a test checks it).
 */
import type { CookingGuide } from '../nourish/kitchen/guide/compile';
import { writeShow } from './chefWriter';

export interface ChefShow {
  /** The ice breaker on the Get ready screen. */
  joke: { q: string; a: string };
  /** Said on the Get ready screen after the joke. */
  hello: string;
  /** One line per cooking step, keyed by the step's id in the kid cooking guide. */
  steps: Record<string, string>;
  /** Said when the dish is finished. */
  finale: string;
}

export const CHEF = { name: 'Little Chef Rosa' } as const;

/** Rosa's hello on the recipes page (hand-written). */
export const KITCHEN_HELLO = 'Ciao, little chef! I’m Little Chef Rosa, and this is my kitchen. What shall we cook today? Tap the three questions, or ask me anything, and I’ll find you a recipe. Remember, knife or heat? Grab a grown-up!';

const SHOWS: Record<string, ChefShow> = {
  'banana-oat-pancakes': {
    joke: { q: 'Why did the banana go to the doctor?', a: 'Because it wasn’t peeling very well!' },
    hello:
      'Ha! Okay, okay, I’ll stop. Today we’re making banana oat blender pancakes. No flour, no butter. Just oats, a sweet ripe banana and a couple of eggs, all whizzed up in the blender. Mamma mia, they are so fluffy! Look at the list and find everything you need. Oh, and a spotty banana is perfect. The more spots, the sweeter it is! Now wash those hands, find your grown-up helper, and when you’re ready, tap Start cooking. Andiamo, let’s go!',
    steps: {
      'prep-1':
        'First, the eggs! Crack two eggs into a small bowl. Tap, tap, crack! We use a separate bowl, so if a little piece of shell falls in, we can fish it out, easy. Now beat them with a fork. Whisk, whisk, whisk, until they’re nice and yellow. And remember, raw egg is not for tasting, so wash your hands after you touch it.',
      'cook-2':
        'Now my favourite part, the blender! In go the oats, the banana, your eggs, the milk, the baking powder and the cinnamon. Mmm, smell that cinnamon! This is a grown-up step, because the blades are very sharp. The lid goes on before anyone switches it on, and your grown-up does the whizzing. Blend it until it’s smooth like silk. No lumps!',
      'cook-3':
        'Now we wait five minutes. I know, I know, waiting is the hardest part! But the oats are drinking up the milk, and that makes the batter thick, so the pancakes come out fluffy. Tap Start timer. And while we wait, tell your grown-up: what’s your favourite pancake topping?',
      'cook-4':
        'Pan time! Your grown-up puts a nonstick pan on the stove over medium heat, with just a little drop of oil, spread all around. We want a gentle sizzle, not a big, angry sizzle!',
      'cook-5':
        'Here we go! A quarter cup of batter for each pancake. Now watch closely. When little bubbles pop on top, it’s time to flip! One, two, three, flip! Golden brown. Bellissimo! The stove is hot, so this is a grown-up step. Handle turned in, and sleeves back.',
      'cook-6':
        'And now, the beautiful part. Stack your pancakes on a plate, and if you like, sprinkle on some blueberries. Look at that, like little jewels on top! Perfetto!',
    },
    finale:
      'Bravissimo, chef! You made banana oat blender pancakes! Take a big bite and tell me, are they fluffy? Now, a good chef always cleans up, so wipe the counter and wash your hands. Ciao for now. See you next time in my kitchen!',
  },
};

/** Recipes with a show written line by line. */
export const handWrittenShows = () => Object.keys(SHOWS);

/**
 * Rosa's show for a cooking guide. A hand-written show is used when the recipe is cooked as written; with swaps (its
 * steps change), or for a step it has no line for, the written-from-pieces line is used.
 */
export function chefShow(guide: CookingGuide): ChefShow {
  const made = writeShow(guide);
  const hand = SHOWS[guide.recipeId];
  if (!hand || guide.ruleIds.length) return made;
  return { ...hand, steps: Object.fromEntries(guide.steps.map((st) => [st.id, hand.steps[st.id] ?? made.steps[st.id]!])) };
}

/**
 * What Rosa says on the Get ready screen: hello, a word about the music (if it is playing), the joke and its answer, then the rest. The child's name is never in
 * it: some devices read these lines with an online voice, and the name stays on the device.
 */
export const chefIntro = (s: ChefShow, music = '') => `Ciao, ciao, little chef! Welcome to my kitchen. I’m Little Chef Rosa. ${music ? `${music} ` : ''}Before we cook, a little joke for you. ${s.joke.q} ${s.joke.a} ${s.hello}`;
