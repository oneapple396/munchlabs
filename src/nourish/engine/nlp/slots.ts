import { INGREDIENTS } from '../data/ingredients';
import { RECIPES } from '../data/recipes';
import type { Cuisine, Equipment, Flavor, MealType, RecipeKind, Texture } from '../data/recipes';
import type { NutrientKey, Unit } from '../nutrition/types';
import type { Allergen, DietPattern } from '../../preferences/types';
import { escapeRegExp, hasPhrase, normalize } from './text';
import { allergensInText } from '../allergens';

export type Goal = 'lower-sat-fat' | 'higher-fiber' | 'higher-protein' | 'lower-sugar' | 'filling';
export type DietNeed = DietPattern | 'egg-free' | 'nut-free';

export interface ParsedLine {
  raw: string;
  amount: number;
  unit: Unit;
  ingredientId: string | null;
  name: string;
}

export interface Slots {
  cuisines: Cuisine[];
  /** Dish types asked for ("a burger" → burger, "pasta" → pasta kinds). */
  dishes: RecipeKind[];
  /** A daily calorie target in the message ("1200 calories"), which Nourish does not plan around. */
  calorieTarget: number | null;
  flavors: Flavor[];
  textures: Texture[];
  mealType: MealType | null;
  maxMinutes: number | null;
  noCook: boolean;
  noOven: boolean;
  budget: boolean;
  makeAhead: boolean;
  /** Ingredients the user has or wants to use. */
  have: string[];
  /** Ingredients to leave out ("no bananas", "I don't have eggs"). */
  exclude: string[];
  /** Words after "no"/"without" that don't match a known ingredient (shown honestly). */
  unknownExclusions: string[];
  /** Ingredients mentioned without a have/exclude cue. */
  mentioned: string[];
  goals: Goal[];
  diet: DietNeed[];
  /** Allergens mentioned in this message ("I'm allergic to peanuts"). */
  allergies: Allergen[];
  recipeRef: string | null;
  /** Set when the message is exactly a recipe title (e.g. tapping an "other idea" button). */
  pinRecipeId: string | null;
  substituteTarget: string | null;
  pasted: ParsedLine[];
  another: boolean;
  multiDayPlan: boolean;
  nutrients: NutrientKey[];
  comparison: boolean;
  /** Comparative follow-up words such as "crunchier", "faster". */
  faster: boolean;
  healthier: boolean;
  /** Flavors the person takes back ("forget the chocolate", "never mind the cheese"). */
  dropFlavors: Flavor[];
  /** Dish types to avoid ("not a salad", "anything but soup"). */
  avoidDishes: RecipeKind[];
  /** Servings wanted ("dinner for 6", "just for me", "make it for 8"). */
  servings: number | null;
  /** Only this equipment is available ("only a microwave"), or null when unrestricted. */
  equipmentOnly: Equipment[] | null;
  /** Turns down what was just shown ("nah", "don't like that", "not that either"). */
  reject: boolean;
  /** Starts a new, unrelated request ("new question", "start over", "different question"). */
  newRequest: boolean;
  /** A diet stated about the person ("I'm vegan", "I don't eat meat"), kept for the whole conversation. */
  personalDiet: boolean;
  /** Recipes turned down by name ("no banana bread", "anything but brownies"). */
  avoidRecipeIds: string[];
  /** Kitchen statements, remembered for the conversation: "I have eggs and rice", "I'm out of milk". */
  kitchenHave: string[];
  kitchenMissing: string[];
  /** "Forget what I have": clears the remembered kitchen. */
  kitchenReset: boolean;
}

const KITCHEN_HAVE = /\b(i have|ive got|i got|we have|weve got|we got|i only have|i still have|i do have|i now have|i have some|have some|got some|i bought|just bought|picked up|in my (fridge|pantry|kitchen)|in the (fridge|pantry)|on hand)\b/g;
const KITCHEN_MISSING = /\b(dont have|do not have|didnt buy|have no|out of|ran out of|run out of|all out of|used up|fresh out of|no more|dont got|we dont have|im out of|finished the)\b/g;

/** Whether the nearest kitchen statement before `pos` says the person has the food or is out of it. */
function kitchenCueBefore(segment: string, pos: number): 'have' | 'missing' | null {
  let best: { at: number; kind: 'have' | 'missing' } | null = null;
  for (const [re, kind] of [[KITCHEN_MISSING, 'missing'], [KITCHEN_HAVE, 'have']] as const) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(segment))) if (m.index < pos && (!best || m.index > best.at || (m.index === best.at && kind === 'missing'))) best = { at: m.index, kind };
  }
  return best?.kind ?? null;
}

/** Words that, right before a dish name, turn it down instead of asking for it. */
const NEG_BEFORE = /\b(no|not|without|hate|dont like|dont want|anything but|other than|except|instead of|besides|sick of|tired of|no more)\s+(a |an |any |the |more |that |this )?$/;

// ---------- Lexicons ----------

const FLAVOR_WORDS: Record<Flavor, string[]> = {
  chocolate: ['chocolate', 'chocolatey', 'chocolaty', 'choco', 'cocoa', 'fudge', 'mocha', 'chocolatier', 'more chocolate'],
  sweet: ['sweet', 'sweeter', 'sweet tooth', 'sugary', 'treat', 'dessert', 'cinnamony', 'cinnamon y', 'cinnamon-y'],
  savory: ['savory', 'savoury', 'umami', 'not sweet', 'garlicky'],
  salty: ['salty', 'saltier', 'something salty', 'fries', 'french fries', 'pretzels'],
  fruity: ['fruity', 'fruitier', 'fruit', 'fruits', 'berry', 'berries'],
  spicy: ['spicy', 'spicier', 'spice', 'kick', 'heat'],
  cheesy: ['cheesy', 'cheesier', 'cheese'],
  nutty: ['nutty', 'peanut buttery'],
  fresh: ['fresh', 'light', 'refreshing', 'zesty', 'lemony', 'sour', 'tangy', 'tart', 'citrusy', 'limey'],
};

const TEXTURE_WORDS: Record<Texture, string[]> = {
  crunchy: ['crunchy', 'crunchier', 'crunch', 'crispy and crunchy', 'munch on', 'munchies', 'movie'],
  crispy: ['crispy', 'crispier', 'crisp', 'fries', 'french fries'],
  creamy: ['creamy', 'creamier', 'smooth', 'velvety'],
  chewy: ['chewy', 'chewier', 'gooey', 'fudgy'],
  soft: ['soft', 'softer', 'tender', 'fluffy'],
  warm: ['warm', 'warmer', 'hot', 'cozy', 'cosy', 'comforting', 'comfort food'],
  cold: ['cold', 'cool', 'frozen', 'icy', 'chilled'],
  juicy: ['juicy'],
};

const MEAL_WORDS: Record<MealType, string[]> = {
  breakfast: ['breakfast', 'brunch', 'morning', 'this morning'],
  lunch: ['lunch', 'lunchbox', 'midday', 'packed lunch'],
  dinner: ['dinner', 'supper', 'tonight', 'evening meal', 'for dinner'],
  snack: ['snack', 'snacks', 'snacky', 'munch', 'munchies', 'nibble', 'between meals', 'afternoon snack', 'movie', 'grab and go'],
  dessert: ['dessert', 'after dinner', 'pudding', 'cake', 'cakes', 'cupcake', 'cupcakes', 'cheesecake'],
};

/** Heart-conscious wording that means both less saturated fat and more fiber. */
const CHOLESTEROL = /\b(better|good|kind|easy|easier) (for|on) (my |your )?(cholesterol|heart)\b|\bfor (my |your )?(cholesterol|heart)\b|\bcholesterol (goals?|diet|friendly|conscious|lowering)\b|\blow(er)?[- ]cholesterol\b|\bwreck my cholesterol\b/;

const GOAL_PATTERNS: [Goal, RegExp][] = [
  ['lower-sat-fat', /\b(low(er)?|less|reduc\w*|cut\w*|minus|without (much|so much|all the)|light on|easy on|not (too |so |that )?(heavy|high|big|much) (on|in))\b[^.]{0,25}\bsat(urated)?\s*fats?\b|\bsat(urated)?\s*fats?\b[^.]{0,20}\b(low(er)?|less|reduc\w*)\b|\bheart[- ]?(healthy|conscious|friendly|smart)\b|\bcholesterol[- ]?(friendly|conscious|lowering)\b|\bless (butter|fat|greasy)\b|\blow(er)?[- ]fat\b|\blighter\b|\bnot (too |super |very |that |overly )?(heavy|rich|greasy|indulgent)\b|\bnothing (too )?(heavy|rich)\b/],
  ['higher-fiber', /\b(more|high(er)?|extra|add|boost|increase\w*|lots of|rich in)\b[^.]{0,20}\bfib(er|re)\b|\bfib(er|re)[- ]?(rich|packed)\b|\bheart[- ]?(healthy|conscious|friendly|smart)\b/],
  ['higher-protein', /\b(more|high(er)?|extra|add|boost|packed with|lots of|rich in|good source of)\b[^.]{0,20}\bprotein\b|\bprotein[- ]?(rich|packed|heavy)\b/],
  ['lower-sugar', /\b(less|low(er)?|reduc\w*|cut\w*|no added|without (much|so much|added)|not too)\b[^.]{0,15}\b(sugar|sweet)\b/],
  ['filling', /\b(filling|fill me up|keep me full|keeps me full|satisfying|hearty|substantial|starving|really hungry)\b/],
];

const DIET_PATTERNS: [DietNeed, RegExp][] = [
  ['vegan', /\bvegan\b|\bplant[- ]based\b/],
  ['vegetarian', /\bvegetarian\b|\bveggie\b(?! (sticks|plate))|\bno meat\b|\bmeatless\b|\bmeat[- ]free\b/],
  ['pescatarian', /\bpescatarian\b/],
  ['dairy-free', /\bdairy[- ]?free\b|\bno dairy\b|\bwithout dairy\b|\blactose\b|\bnon[- ]dairy\b/],
  ['gluten-free', /\bgluten[- ]?free\b|\bno gluten\b|\bceliac\b|\bcoeliac\b/],
  ['egg-free', /\begg[- ]?free\b|\bno eggs?\b|\bwithout eggs?\b|\beggless\b/],
  ['nut-free', /\bnut[- ]?free\b|\b(no|without|avoid|not any|hold the)( any)? (nuts|peanuts?|tree nuts)\b|\bnut allerg\w*/],
  ['halal', /\bhalal\b/],
  ['kosher', /\bkosher\b/],
];

const NUTRIENT_WORDS: [NutrientKey, RegExp][] = [
  ['satFat', /\bsat(urated)?\s*fats?\b/],
  ['fat', /\b(total )?fats?\b(?!\s*free)/],
  ['kcal', /\bcalories?\b|\bkcal\b|\benergy\b/],
  ['fiber', /\bfib(er|re)\b/],
  ['protein', /\bprotein\b/],
  ['carbs', /\bcarb(s|ohydrates?)?\b/],
  ['sugars', /\bsugars?\b/],
  ['sodium', /\bsodium\b|\bsalt\b/],
];

/** Ways people refer to recipes in the collection (most specific first). */
export const RECIPE_REFS: [string, string[]][] = [
  ['classic-chocolate-chip-cookies', ['chocolate chip cookies', 'chocolate chip cookie', 'choc chip cookies', 'my cookies', 'cookie recipe', 'cookies']],
  ['classic-fudgy-brownies', ['brownies', 'brownie']],
  ['classic-pancakes', ['pancakes', 'pancake', 'flapjacks', 'hotcakes']],
  ['classic-banana-bread', ['banana bread', 'banana loaf']],
  ['classic-mac-and-cheese', ['mac and cheese', 'mac n cheese', 'mac & cheese', 'macaroni and cheese', 'macaroni cheese']],
  ['classic-spaghetti-meat-sauce', ['spaghetti with meat sauce', 'meat sauce', 'bolognese', 'spaghetti', 'pasta recipe', 'my pasta']],
  ['cocoa-roasted-chickpeas', ['roasted chickpeas', 'chickpea snack']],
  ['dark-chocolate-oat-clusters', ['oat clusters', 'chocolate clusters']],
  ['chocolate-banana-nice-cream', ['nice cream', 'banana ice cream']],
  ['banana-oat-cookies', ['banana oat cookies', 'banana cookies']],
  ['overnight-oats', ['overnight oats']],
  ['banana-walnut-oatmeal', ['oatmeal', 'porridge']],
  ['berry-spinach-smoothie', ['smoothie']],
  ['berry-yogurt-parfait', ['parfait']],
  ['veggie-egg-scramble', ['scrambled eggs', 'egg scramble', 'scramble']],
  ['avocado-egg-toast', ['avocado toast']],
  ['lentil-soup', ['lentil soup', 'soup']],
  ['turkey-bean-chili', ['chili', 'chilli']],
  ['tofu-veggie-stir-fry', ['stir fry', 'stir-fry', 'stirfry']],
  ['black-bean-quesadillas', ['quesadilla', 'quesadillas']],
  ['sheet-pan-salmon', ['salmon dinner', 'sheet pan salmon']],
  ['mediterranean-quinoa-bowl', ['quinoa bowl']],
  ['stuffed-sweet-potatoes', ['stuffed sweet potato', 'stuffed sweet potatoes']],
  ['tuna-white-bean-salad', ['tuna salad']],
  ['chickpea-salad-wrap', ['chickpea wrap', 'chickpea salad']],
  ['no-bake-chocolate-pb-bites', ['energy bites', 'energy balls', 'protein balls', 'peanut butter bites']],
];

const CUISINE_WORDS: Record<Cuisine, string[]> = {
  mexican: ['mexican', 'tex mex', 'tex-mex', 'latin'],
  italian: ['italian', 'italy'],
  asian: ['asian', 'asian style', 'asian inspired', 'east asian'],
  chinese: ['chinese', 'takeout style', 'takeout'],
  japanese: ['japanese', 'teriyaki'],
  thai: ['thai', 'thai style', 'thai inspired'],
  indian: ['indian', 'indian flavors', 'indian food'],
  mediterranean: ['mediterranean'],
  greek: ['greek'],
  'middle-eastern': ['middle eastern', 'lebanese', 'israeli', 'turkish'],
  american: ['american', 'diner'],
  korean: ['korean', 'korea'],
  french: ['french', 'france'],
  russian: ['russian', 'russia'],
};
/** Asking for a broad style also matches its narrower styles. */
export const CUISINE_FAMILY: Partial<Record<Cuisine, Cuisine[]>> = { asian: ['asian', 'chinese', 'japanese', 'thai', 'korean'], mediterranean: ['mediterranean', 'greek', 'middle-eastern'], greek: ['greek', 'mediterranean'] };

const DISH_WORDS: [RecipeKind[], string[]][] = [
  [['taco'], ['taco', 'tacos']],
  [['burger'], ['burger', 'burgers', 'hamburger', 'veggie burger', 'cheeseburger']],
  [['pizza'], ['pizza', 'pizzas', 'flatbread']],
  [['curry'], ['curry', 'curries', 'dal', 'daal', 'dhal', 'masala', 'tikka', 'tandoori']],
  [['fried-rice'], ['fried rice']],
  [['pasta', 'meat-sauce-pasta', 'cheese-sauce-pasta'], ['pasta', 'noodles', 'noodle', 'penne', 'spaghetti']],
  [['soup', 'chili'], ['soup', 'soups', 'stew', 'chili', 'chilli']],
  [['salad'], ['salad', 'salads']],
  [['wrap'], ['wrap', 'wraps', 'sandwich', 'sandwiches', 'pita', 'pitas']],
  [['bowl'], ['bowl', 'grain bowl', 'burrito bowl', 'rice bowl']],
  [['stir-fry'], ['stir fry', 'stir-fry', 'stirfry']],
  [['quesadilla'], ['quesadilla', 'quesadillas']],
  [['smoothie'], ['smoothie', 'smoothies', 'shake']],
  [['sheet-pan'], ['sheet pan', 'traybake', 'tray bake', 'one pan', 'one-pan']],
  [['egg-dish'], ['omelet', 'omelette', 'frittata', 'egg muffins', 'shakshuka']],
];

const NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, 'twenty five': 25, thirty: 30, 'forty five': 45, forty: 40, sixty: 60, ninety: 90 };

/** Normalised recipe titles for title references, longest first ("classic" dropped). */
const RECIPE_TITLES = RECIPES.map((r) => ({ id: r.id, title: normalize(r.title.replace(/^classic /i, '')).replace(/[“”"]/g, '') }))
  .filter((x) => x.title.length >= 8)
  .sort((a, b) => b.title.length - a.title.length);

// ---------- Ingredient mentions ----------

interface Alias {
  id: string;
  phrase: string;
}
const ALIASES: Alias[] = INGREDIENTS.flatMap((i) => [i.name, ...i.aliases].map((phrase) => ({ id: i.id, phrase: phrase.toLowerCase() })))
  // "pepper" alone is ambiguous with black pepper; keep the bell-pepper alias but drop single "pepper" matches inside "black pepper".
  .sort((a, b) => b.phrase.length - a.phrase.length);

export interface Mention {
  id: string;
  start: number;
  end: number;
  phrase: string;
}

/**
 * Compound foods Nourish doesn't have data for, which contain a known word ("sour cream" ≠ cream).
 * They are blocked so they never match the wrong ingredient; Nourish says it doesn't know them instead.
 */
export const UNKNOWN_COMPOUNDS = [
  'sour cream', 'ice cream', 'cream cheese', 'whipped cream', 'coconut cream', 'cream of', 'almond milk', 'oat milk', 'coconut milk', 'rice milk', 'cashew milk',
  'almond butter', 'cashew butter', 'sunflower butter', 'sunflower seed butter', 'apple butter', 'cocoa butter', 'butternut', 'buttermilk', 'butter beans',
  'white chocolate', 'milk chocolate', 'hot chocolate', 'chocolate milk', 'rice cakes', 'rice noodles', 'egg noodles', 'egg whites', 'corn tortilla', 'corn tortillas',
  'pepperoni', 'peppermint', 'sweet pepper flakes', 'pepper flakes', 'bread crumbs', 'breadcrumbs', 'banana pepper', 'tomato paste', 'apple juice', 'orange juice',
];

/** Finds ingredient mentions, longest phrase first, without overlaps ("peanut butter" beats "butter"). */
export function findIngredients(norm: string): Mention[] {
  const taken: boolean[] = new Array(norm.length).fill(false);
  const out: Mention[] = [];
  for (const phrase of UNKNOWN_COMPOUNDS) {
    const re = new RegExp(`(^|[^a-z])(${escapeRegExp(phrase)}s?)(?=$|[^a-z])`, 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(norm))) {
      const start = m.index + m[1]!.length;
      for (let i = start; i < start + m[2]!.length; i++) taken[i] = true;
    }
  }
  for (const a of ALIASES) {
    const re = new RegExp(`(^|[^a-z])(${escapeRegExp(a.phrase)}(e?s)?)(?=$|[^a-z])`, 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(norm))) {
      const start = m.index + m[1]!.length;
      const end = start + m[2]!.length;
      if (taken.slice(start, end).some(Boolean)) continue;
      for (let i = start; i < end; i++) taken[i] = true;
      out.push({ id: a.id, start, end, phrase: m[2]! });
    }
  }
  return out.sort((x, y) => x.start - y.start);
}

const EXCLUDE_CUE = /\b(isnt|isn't|is not|arent|aren't|not|no|without|dont have|dont have any|do not have|out of|ran out of|run out of|allergic to|except|minus|hate|dont like|dont want|dislike|skip|avoid|not a fan of|leave out|instead of|other than|no more)\b/g;
const HAVE_CUE = /\b(i have|ive got|i got|got some|i only have|have some|we have|with|using|use up|leftover|left over|in my fridge|in the fridge|in my pantry|on hand|from|made with)\b/g;

function cueBefore(segment: string, pos: number): 'have' | 'exclude' | null {
  let best: { at: number; kind: 'have' | 'exclude' } | null = null;
  for (const [re, kind] of [[EXCLUDE_CUE, 'exclude'], [HAVE_CUE, 'have']] as const) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(segment))) {
      if (m.index < pos && (!best || m.index >= best.at)) best = { at: m.index, kind };
    }
  }
  return best?.kind ?? null;
}

// ---------- Quantities (pasted ingredient lists) ----------

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const UNIT_WORDS: [RegExp, Unit][] = [
  [/^(cups?|c)$/, 'cup'],
  [/^(tablespoons?|tbsps?|tbs|tbl)$/, 'tbsp'],
  [/^(teaspoons?|tsps?)$/, 'tsp'],
  [/^(grams?|g)$/, 'g'],
  [/^(kilograms?|kg)$/, 'kg'],
  [/^(ounces?|oz)$/, 'oz'],
  [/^(pounds?|lbs?)$/, 'lb'],
  [/^(cloves?)$/, 'clove'],
  [/^(slices?)$/, 'slice'],
  [/^(cans?|tins?)$/, 'can'],
  [/^(sticks?)$/, 'stick'],
  [/^(large|medium|small|whole)$/, 'piece'],
];

export function parseQuantity(s: string): number | null {
  const t = s.trim();
  if (FRACTIONS[t] !== undefined) return FRACTIONS[t]!;
  let m = t.match(/^(\d+)\s*([½¼¾⅓⅔⅛])$/);
  if (m) return Number(m[1]) + FRACTIONS[m[2]!]!;
  m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = t.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
  m = t.match(/^\d*\.?\d+$/);
  return m ? Number(t) : null;
}

/** Parses lines like "1 1/2 cups flour" or "2 large eggs". Returns [] if the text isn't an ingredient list. */
export function parseIngredientList(text: string): ParsedLine[] {
  const lines = text
    .split(/\n|;/)
    // Strip list markers like "- ", "* ", "• ", "1. " or "2) " — but never a quantity such as "1½".
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
  const out: ParsedLine[] = [];
  for (const raw of lines) {
    const m = raw.match(/^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d*\.?\d+\s*[½¼¾⅓⅔⅛]?)|[½¼¾⅓⅔⅛])\s*([a-zA-Z.]+)?\s*(?:of\s+)?(.*)$/);
    if (!m) continue;
    const amount = parseQuantity(m[1]!.replace(/\s+(?=[½¼¾⅓⅔⅛])/, ''));
    if (amount === null || amount <= 0) continue;
    let unitWord = (m[2] ?? '').toLowerCase().replace(/\.$/, '');
    let rest = m[3] ?? '';
    let unit: Unit = 'piece';
    const u = UNIT_WORDS.find(([re]) => re.test(unitWord));
    if (u) unit = u[1];
    else if (unitWord) {
      rest = `${unitWord} ${rest}`;
      unitWord = '';
    }
    const name = rest.replace(/\(.*?\)/g, '').replace(/,.*$/, '').trim().toLowerCase();
    const found = findIngredients(normalize(name))[0];
    out.push({ raw, amount, unit, ingredientId: found?.id ?? null, name });
  }
  return out.length >= 2 ? out : [];
}

// ---------- Take-backs, avoided dishes, servings, equipment ----------

const DROP_CUE = /\b(?:forget|never ?mind|nevermind|no more|skip|drop|ditch|scrap|lose|hold|enough with|without|over|done with|not feeling|no longer want)\s+(?:about\s+)?(?:the\s+)?([a-z]+)/g;

/** Flavors taken back: "forget the chocolate", "never mind the cheese", "no more sweet stuff". */
function droppedFlavors(norm: string): Flavor[] {
  const out = new Set<Flavor>();
  DROP_CUE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = DROP_CUE.exec(norm))) {
    const word = m[1]!;
    for (const [f, ws] of Object.entries(FLAVOR_WORDS) as [Flavor, string[]][]) {
      if (ws.some((w) => !w.includes(' ') && w === word)) out.add(f);
    }
  }
  return [...out];
}

const AVOID_DISH = String.raw`\b(?:not|no|isnt|is not|arent|anything but|other than|except|nothing like|instead of|besides|no more|not another)\s+(?:a |an |another |any |more |the |that |this )?(?:[a-z]+ )?`;

/** Dish types to avoid: "a dinner that isn't a salad", "anything but soup". */
function avoidedDishes(norm: string): RecipeKind[] {
  const out = new Set<RecipeKind>();
  for (const [kinds, ws] of DISH_WORDS) {
    if (ws.some((w) => new RegExp(`${AVOID_DISH}${escapeRegExp(w)}\\b`).test(norm))) kinds.forEach((k) => out.add(k));
  }
  return [...out];
}

const COUNT: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const COUNT_RE = String.raw`(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)`;
const NOT_PEOPLE = String.raw`(?! ?(?:day|days|week|weeks|min|mins|minute|minutes|hour|hours|calorie|calories|kcal|g\b|grams|cups?|tbsp|tsp|oz|am|pm|o clock))`;
const SERVING_FOR = new RegExp(
  String.raw`\b(?:for|feeds?|serves?|serving|to feed|enough for|make (?:it|this|that|them) for|scale (?:it|this|that) (?:to|for|up to)|family of|party of|group of) (?:about |around |roughly )?${COUNT_RE}(?: (?:people|persons|ppl|guests|of us|servings|portions|kids|adults|hungry people))?\b${NOT_PEOPLE}`,
);
const SERVING_PEOPLE = new RegExp(String.raw`\b${COUNT_RE} (?:people|persons|ppl|guests|servings|portions)\b`);

/** Servings asked for ("dinner for 6", "just for me", "make it for 8"). Days, minutes and calories are never servings. */
export function servingsIn(norm: string): number | null {
  if (/\b(just|only) (for )?(me|myself)\b|\bfor (just )?(me|myself|one person)\b|\bsingle serving\b/.test(norm)) return 1;
  if (/\bfor (the )?(two|2) of us\b|\bfor (me and my|my) (partner|wife|husband|boyfriend|girlfriend|roommate)\b|\bfor us two\b/.test(norm)) return 2;
  const n = (w: string) => (/^\d+$/.test(w) ? Number(w) : COUNT[w] ?? null);
  const m = norm.match(SERVING_FOR) ?? norm.match(SERVING_PEOPLE);
  const v = m ? n(m[1]!) : null;
  return v !== null && v >= 1 && v <= 24 ? v : null;
}

/** Equipment limits: "only a microwave", "dorm room", "stovetop only". Null means no limit was stated. */
function equipmentOnlyIn(norm: string): Equipment[] | null {
  if (/\b(only|just) (have |got )?(a |the )?microwave\b|\bmicrowave only\b|\bonly (a |the )?microwave\b|\bdorm( room)?\b/.test(norm)) return ['microwave', 'fridge', 'freezer', 'blender', 'toaster'];
  if (/\b(only|just) (have |got )?(a |the )?(stove|stovetop|hob|burner|skillet)\b|\bstove ?top only\b|\bstove only\b/.test(norm)) return ['stovetop', 'microwave', 'fridge', 'freezer', 'blender', 'toaster'];
  return null;
}

// ---------- Main extraction ----------

const pick = <K extends string>(norm: string, table: Record<K, string[]>): K[] =>
  (Object.keys(table) as K[]).filter((k) => table[k].some((w) => hasPhrase(norm, w)));

export function extractSlots(message: string): Slots {
  const norm = normalize(message);

  // Time ("five minutes", "half an hour", "an hour" count too)
  let maxMinutes: number | null = null;
  const wordMin = norm.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty five|twenty|thirty|forty five|forty|sixty|ninety)[ -]?(?:min|mins|minute|minutes)\b/);
  if (wordMin) maxMinutes = NUMBER_WORDS[wordMin[1]!]!;
  if (/\bhalf an hour\b/.test(norm)) maxMinutes = 30;
  else if (/\b(an|one) hour\b/.test(norm)) maxMinutes = 60;
  const tm = norm.match(/\b(?:in |under |less than |within |about |only have |got |have )?(\d{1,3})\s*(?:-|to)?\s*(?:min|mins|minute|minutes)\b/);
  if (tm && maxMinutes === null) maxMinutes = Number(tm[1]);
  const quick = /\b(quick|quickly|fast|faster|quicker|in a hurry|short on time|no time|busy|asap|right now|instant)\b/.test(norm);
  const noCook =
    /\b(dont feel like cooking|dont want to cook|no[- ]cook|without cooking|no cooking|not cooking|lazy|cant cook|too tired to cook|minimal effort|no effort)\b/.test(norm);
  if (maxMinutes === null && noCook) maxMinutes = 10;
  if (maxMinutes === null && quick) maxMinutes = 15;

  // Ingredients and their cues, per sentence ("I have X and Y but no Z").
  const have = new Set<string>();
  const exclude = new Set<string>();
  const mentioned = new Set<string>();
  const avoidRecipeIds = new Set<string>();
  const kitchenHave = new Set<string>();
  const kitchenMissing = new Set<string>();
  const kitchenTalk = new RegExp(KITCHEN_HAVE.source).test(norm) || new RegExp(KITCHEN_MISSING.source).test(norm);
  const sentences = norm.split(/[.!?;\n]|\bbut\b/);
  const unknownExclusions: string[] = [];
  for (const s of sentences) {
    // A food inside a recipe name ("out of eggs, banana bread?") names the dish, not an ingredient on its
    // own. After "no"/"not"/"anything but", the dish is turned down ("no banana bread"), not its ingredients.
    const dishSpans = RECIPE_REFS.flatMap(([id, phrases]) => phrases.filter((p) => p.includes(' ')).map((p) => [id, p] as const))
      .flatMap(([id, p]) => [...s.matchAll(new RegExp(`(^|[^a-z])(${escapeRegExp(p)})(?=$|[^a-z])`, 'g'))].map((m) => [m.index! + m[1]!.length, m.index! + m[1]!.length + p.length, id] as const));
    let lastMissingEnd = -1;
    for (const m of findIngredients(s)) {
      // "Egg-free", "sugar free", "eggless" leave the food out; they never ask for it.
      if (/^(e?s)?[- ]?(free|less)\b/.test(s.slice(m.end))) {
        exclude.add(m.id);
        continue;
      }
      const span = dishSpans.find(([a, b]) => m.start >= a && m.end <= b);
      if (span) {
        if (NEG_BEFORE.test(s.slice(0, span[0]))) avoidRecipeIds.add(span[2]);
        else mentioned.add(m.id);
        continue;
      }
      const cue = cueBefore(s, m.start);
      if (cue === 'exclude') exclude.add(m.id);
      else if (cue === 'have') have.add(m.id);
      else mentioned.add(m.id);
      // What's in the kitchen, remembered for the whole conversation: only clear statements count
      // ("I have…", "I'm out of…", "no eggs left"), not "no cheese on it" or "with chicken".
      const k = kitchenCueBefore(s, m.start);
      const leftAfter = /^(e?s)?\s+(left|in the house|at home|in my (fridge|pantry|kitchen))\b/.test(s.slice(m.end)) && /\bno\s+(more\s+)?$/.test(s.slice(0, m.start));
      // "I have eggs and rice but no milk": a plain "no" in a message about the kitchen means "don't have".
      const plainNo = kitchenTalk && /\b(no|zero|not any)\s+(more\s+)?$/.test(s.slice(0, m.start));
      // …and the rest of that list ("no milk or butter").
      const listed = lastMissingEnd >= 0 && /^\s*(,|and|or|nor|,\s*and|,\s*or)?\s*(any\s+)?$/.test(s.slice(lastMissingEnd, m.start));
      if (!/allerg/.test(s)) {
        const missingHere = k === 'missing' || leftAfter || (k === null && plainNo) || listed;
        lastMissingEnd = missingHere ? m.end : -1;
        if (missingHere) kitchenMissing.add(m.id);
        else if (k === 'have') kitchenHave.add(m.id);
      }
    }
    const nx = s.match(/\b(?:no|without|dont have|out of)\s+([a-z]+(?:\s[a-z]+)?)/);
    if (nx && findIngredients(nx[1]!).length === 0 && !/^(time|cooking|cook|oven|stove|meat|dairy|eggs?|nuts|gluten|sugar|added|more|longer|thanks|idea)/.test(nx[1]!)) {
      unknownExclusions.push(nx[1]!);
    }
  }
  for (const id of exclude) {
    have.delete(id);
    mentioned.delete(id);
  }

  // Substitution target: the ingredient right after a swap word, or before "substitute".
  let substituteTarget: string | null = null;
  const subWord = /\b(substitute|substitutes|substitution|sub|swap|swaps|replace|replacement|alternative|alternatives|instead of|in place of|stand in|stand-in)\b/;
  const sm = norm.match(subWord);
  if (sm) {
    const all = findIngredients(norm);
    const after = all.find((m) => m.start > sm.index!);
    const before = [...all].reverse().find((m) => m.end <= sm.index!);
    substituteTarget = (after ?? before)?.id ?? null;
    if (substituteTarget) exclude.delete(substituteTarget);
  }

  // Recipe reference
  let recipeRef: string | null = null;
  for (const [id, phrases] of RECIPE_REFS) {
    const at = phrases.map((p) => norm.search(new RegExp(`(^|[^a-z])${escapeRegExp(p)}(e?s)?(?=$|[^a-z])`))).filter((i) => i >= 0);
    if (!at.length) continue;
    // "Anything but brownies": a dish named right after a no-word is turned down, not asked for.
    if (at.every((i) => NEG_BEFORE.test(norm.slice(0, i + 1)))) {
      avoidRecipeIds.add(id);
      continue;
    }
    recipeRef = id;
    break;
  }
  if (!recipeRef) {
    // A full recipe title anywhere in the message (longest first): "make the black bean and corn tacos dairy-free".
    const titled = RECIPE_TITLES.find((x) => norm.includes(x.title) && !avoidRecipeIds.has(x.id));
    if (titled) recipeRef = titled.id;
  }

  const bare = norm.replace(/^(show me|try|what about|how about|i'll have|ill have|let's do|lets do)s+/, '').replace(/[.!?]+$/, '').replace(/[“”"]/g, '').trim();
  const pinRecipeId = RECIPES.find((r) => normalize(r.title).replace(/[“”"]/g, '') === bare)?.id ?? null;
  if (pinRecipeId) recipeRef = pinRecipeId;

  const goals = GOAL_PATTERNS.filter(([, re]) => re.test(norm)).map(([g]) => g);
  if (CHOLESTEROL.test(norm)) goals.push('lower-sat-fat', 'higher-fiber');
  const healthier = /\b(healthier|more healthy|better for me|lighter|more nutritious|less unhealthy)\b/.test(norm) || CHOLESTEROL.test(norm);

  const diet = DIET_PATTERNS.filter(([, re]) => re.test(norm)).map(([d]) => d);
  const allergies: Allergen[] = [];
  const am = norm.match(/\ballerg(?:ic|y|ies) (?:to )?([a-z ,]+)/) ?? norm.match(/\b([a-z ]+) allerg(?:y|ies)\b/);
  if (am) allergies.push(...allergensInText(am[1]!));

  // Meal: explicit dessert or snack beats a time word like "tonight".
  const meals = (Object.keys(MEAL_WORDS) as MealType[]).filter((k) => MEAL_WORDS[k].some((w) => hasPhrase(norm, w)));
  const mealType = (['dessert', 'snack', 'breakfast', 'lunch', 'dinner'] as MealType[]).find((m) => meals.includes(m)) ?? null;
  const cal = norm.match(/\b(\d{3,4})\s*(?:calories|calorie|kcal|cal)\b/);

  // The new detectors read an apostrophe-free copy ("isn't" → "isnt", "I'm" → "im").
  const flat = norm.replace(/['’]/g, '');
  const dropFlavors = droppedFlavors(flat);
  const avoidDishes = avoidedDishes(flat);
  const equipmentOnly = equipmentOnlyIn(flat);
  const newRequest =
    /\b(new|different|another|unrelated|separate|other) (question|topic|request)\b|\bstart (over|again|fresh)\b|\b(forget|scratch|never ?mind) (that|all that|everything|it all|what i said)\b|\bchange of plans?\b|\bswitching gears\b|\bcompletely different\b|\bmoving on\b/.test(
      flat,
    );
  const reject =
    !newRequest &&
    /\b(nah|nope|not (that|this) (one|either)|not that|not feeling (it|that|this)|dont like (that|it|this)|not into (that|it|this)|not a fan|no thanks|pass on that|ill pass|not for me|doesnt sound good|sounds gross)\b/.test(flat);
  const personalDiet =
    /\b(im|i am|were|we are|my (partner|kid|son|daughter|wife|husband) is)\s+(a\s+)?(strict\s+)?(vegan|vegetarian|pescatarian|dairy[- ]?free|gluten[- ]?free|lactose intolerant|celiac|coeliac)\b|\bi (dont|do not|cant|cannot) (eat|have|do) (meat|dairy|gluten|animal products|eggs|fish)\b|\bi (keep|eat) (halal|kosher)\b/.test(
      flat,
    );
  const multiDayPlan = /\b(plan|meal plan|schedule|map out)\b[^.]{0,30}\b(week|days|weekly|\d+ days|next few days|month|weekend)\b|\b(week|weekly) (meal )?plan\b/.test(norm);
  const servings = multiDayPlan ? null : servingsIn(flat);

  return {
    cuisines: pick(norm, CUISINE_WORDS),
    dishes: [...new Set(DISH_WORDS.filter(([, ws]) => ws.some((w) => hasPhrase(norm, w))).flatMap(([k]) => k))].filter((k) => !avoidDishes.includes(k)),
    calorieTarget: cal ? Number(cal[1]) : null,
    flavors: pick(norm, FLAVOR_WORDS).filter((f) => !dropFlavors.includes(f)),
    textures: pick(norm, TEXTURE_WORDS),
    mealType,
    maxMinutes,
    noCook,
    noOven:
      /\b(no oven|dont have an oven|without an oven|without the oven|oven is broken|ovens broken|broken oven|no stove|no baking|without baking|no bake|without turning on the oven|not turn on the oven|stove ?top only|stove only)\b/.test(norm) ||
      (equipmentOnly !== null && !equipmentOnly.includes('oven')),
    budget: /\b(cheap|cheaper|budget|inexpensive|affordable|low cost|on a budget)\b/.test(norm),
    makeAhead: /\b(make[- ]ahead|meal prep|prep ahead|for tomorrow|tomorrow morning|overnight|the night before|for the week)\b/.test(norm),
    have: [...have],
    exclude: [...exclude],
    unknownExclusions,
    mentioned: [...mentioned],
    goals: [...new Set(goals)],
    diet,
    allergies,
    recipeRef,
    pinRecipeId,
    substituteTarget,
    pasted: parseIngredientList(message),
    another: !newRequest && (reject || /\b(another|something else|different|other option|other options|one more|next one|else|similar|along those lines|like (that|the last one|it) but)\b/.test(norm)),
    multiDayPlan,
    nutrients: NUTRIENT_WORDS.filter(([, re]) => re.test(norm)).map(([k]) => k).filter((k, _i, arr) => !(k === 'fat' && arr.includes('satFat'))),
    comparison: /\b(vs|versus|compare|compared|comparison|better than|healthier than|difference between|or)\b/.test(norm),
    faster: /\b(faster|quicker|less time|shorter|speedier)\b/.test(norm),
    healthier,
    dropFlavors,
    avoidDishes,
    servings,
    equipmentOnly,
    reject,
    newRequest,
    personalDiet,
    avoidRecipeIds: [...avoidRecipeIds],
    kitchenHave: [...kitchenHave].filter((id) => !kitchenMissing.has(id)),
    kitchenMissing: [...kitchenMissing],
    kitchenReset: /\b(forget|clear|reset|wipe)\b.{0,12}\b(what i (have|dont have)|my (kitchen|pantry|fridge|ingredients)|the ingredients|what is in my (kitchen|fridge))\b/.test(norm),
  };
}

/** Every word in the request vocabulary (flavors, textures, meals, cuisines, dishes, recipes, ingredients), for spelling repair. */
export function lexiconWords(): string[] {
  const phrases = [
    ...Object.values(FLAVOR_WORDS).flat(),
    ...Object.values(TEXTURE_WORDS).flat(),
    ...Object.values(MEAL_WORDS).flat(),
    ...Object.values(CUISINE_WORDS).flat(),
    ...DISH_WORDS.flatMap(([, w]) => w),
    ...RECIPE_REFS.flatMap(([, w]) => w),
    ...RECIPE_TITLES.map((t) => t.title),
    ...ALIASES.map((a) => a.phrase),
  ];
  return [...new Set(phrases.flatMap((p) => p.toLowerCase().split(/[^a-z]+/)).filter(Boolean))];
}
