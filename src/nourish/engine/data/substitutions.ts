import type { RecipeKind } from './recipes';
import type { Unit } from '../nutrition/types';

/**
 * Ingredient substitution rules. These are cooking rules, not nutrition claims: the effect of every
 * applied swap on saturated fat, fiber etc. is calculated afterwards from USDA data, and Nourish
 * only reports improvements that the numbers actually show.
 */

export type ModGoal = 'lower-sat-fat' | 'higher-fiber' | 'higher-protein' | 'lower-sugar' | 'dairy-free' | 'egg-free' | 'vegan' | 'gluten-free' | 'nut-free';

export type Confidence = 'reliable' | 'good' | 'experimental';

export interface SubstitutionRule {
  id: string;
  /** Ingredient being replaced; '' for "add" rules. */
  from: string;
  /**
   * How much replacement to use. With basis 'same', the replacement uses the same amount and unit as
   * the replaced portion. Otherwise `amount` of `unit` is used per `basis` of the replaced ingredient,
   * converted with exact kitchen equivalents (1 cup = 16 tbsp = 48 tsp; 1 lb = 16 oz).
   */
  basis: 'same' | { amount: number; unit: Unit };
  to: { ingredientId: string; amount: number; unit: Unit | 'same'; note?: string }[];
  /** Share of the original amount that is replaced (0.5 = replace half and keep half). */
  fraction: number;
  goals: ModGoal[];
  /** Recipe kinds where this swap is known to work. Empty = general use. */
  goodFor: RecipeKind[];
  /** Recipe kinds where it should not be used, with the reason shown to the user. */
  avoidFor?: { kinds: RecipeKind[]; reason: string };
  confidence: Confidence;
  how: string;
  tradeoff: string;
}

const CUP = { amount: 1, unit: 'cup' as const };

export const SUBSTITUTIONS: SubstitutionRule[] = [
  // ---- Butter ----
  {
    id: 'butter-applesauce-half',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'applesauce', amount: 1, unit: 'cup' }],
    fraction: 0.5,
    goals: ['lower-sat-fat'],
    goodFor: ['brownie', 'quick-bread'],
    avoidFor: { kinds: ['cookie'], reason: 'Applesauce makes cookies cakey and soft instead of crisp-edged.' },
    confidence: 'reliable',
    how: 'Replace half the butter with the same amount of unsweetened applesauce.',
    tradeoff: 'Moister and slightly cakier, with a faint apple note. Replacing more than half can turn the texture gummy.',
  },
  {
    id: 'butter-canola-cookie',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'canola-oil', amount: 0.75, unit: 'cup' }],
    fraction: 0.5,
    goals: ['lower-sat-fat'],
    goodFor: ['cookie'],
    confidence: 'good',
    how: 'Replace half the butter with three-quarters as much canola oil (for example, 1 cup butter → ½ cup butter + 6 tbsp oil).',
    tradeoff: 'Cookies spread a little more and taste less buttery; chilling the dough for 30 minutes helps them hold their shape.',
  },
  {
    id: 'butter-canola-full',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'canola-oil', amount: 0.75, unit: 'cup' }],
    fraction: 1,
    goals: ['lower-sat-fat', 'dairy-free', 'vegan'],
    goodFor: ['pancake', 'quick-bread', 'brownie'],
    avoidFor: { kinds: ['cookie'], reason: 'Replacing all the butter with oil makes cookies greasy and flat.' },
    confidence: 'reliable',
    how: 'Use three-quarters as much canola oil as butter.',
    tradeoff: 'You lose the buttery flavor; a pinch more salt and a little vanilla help in sweet recipes.',
  },
  {
    id: 'butter-olive-oil',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'olive-oil', amount: 0.75, unit: 'cup' }],
    fraction: 1,
    goals: ['lower-sat-fat', 'dairy-free', 'vegan'],
    goodFor: ['cheese-sauce-pasta', 'pasta', 'egg-dish', 'stir-fry', 'sheet-pan', 'soup'],
    avoidFor: { kinds: ['cookie', 'brownie'], reason: 'Olive oil’s flavor can be noticeable in delicate sweets.' },
    confidence: 'reliable',
    how: 'Cook with three-quarters as much olive oil as butter.',
    tradeoff: 'A fruitier, less buttery taste — usually welcome in savory cooking.',
  },
  {
    id: 'butter-banana-half',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'banana', amount: 1, unit: 'cup', note: 'mashed ripe banana' }],
    fraction: 0.5,
    goals: ['lower-sat-fat'],
    goodFor: ['quick-bread'],
    avoidFor: { kinds: ['cookie', 'pancake'], reason: 'Banana makes these dense and very soft.' },
    confidence: 'good',
    how: 'Replace half the butter with an equal volume of mashed ripe banana.',
    tradeoff: 'Adds banana flavor and sweetness; you can reduce the sugar slightly.',
  },
  // ---- Dairy ----
  {
    id: 'cream-milk',
    from: 'heavy-cream',
    basis: 'same',
    to: [{ ingredientId: 'milk', amount: 1, unit: 'same', note: 'whisked with 1 tbsp flour per cup' }],
    fraction: 1,
    goals: ['lower-sat-fat'],
    goodFor: ['soup', 'cheese-sauce-pasta', 'pasta'],
    confidence: 'good',
    how: 'Use the same amount of 1% milk, thickened with about 1 tbsp flour per cup.',
    tradeoff: 'Lighter and less rich; simmer gently so it doesn’t split.',
  },
  {
    id: 'cheddar-half-mozzarella',
    from: 'cheddar',
    basis: CUP,
    to: [{ ingredientId: 'mozzarella', amount: 4, unit: 'oz', note: 'shredded part-skim mozzarella' }],
    fraction: 0.5,
    goals: ['lower-sat-fat'],
    goodFor: ['cheese-sauce-pasta', 'quesadilla'],
    confidence: 'good',
    how: 'Swap half the cheddar for part-skim mozzarella (about 4 oz for each cup of shredded cheddar replaced).',
    tradeoff: 'Still melty, but milder — use a sharp cheddar for the remaining half to keep the flavor.',
  },
  {
    id: 'milk-soy',
    from: 'milk',
    basis: 'same',
    to: [{ ingredientId: 'soy-milk', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['dairy-free', 'vegan'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of unsweetened soy milk.',
    tradeoff: 'Works almost everywhere; cheese sauces made with soy milk taste slightly beany. Contains soy.',
  },
  {
    id: 'yogurt-tofu',
    from: 'greek-yogurt',
    basis: { amount: 1, unit: 'g' },
    to: [{ ingredientId: 'tofu', amount: 1, unit: 'g', note: 'blended smooth with a squeeze of lemon' }],
    fraction: 1,
    goals: ['dairy-free', 'vegan'],
    goodFor: ['wrap', 'bowl', 'yogurt-bowl'],
    confidence: 'experimental',
    how: 'Blend the same weight of tofu with a squeeze of lemon until smooth.',
    tradeoff: 'Thicker and less tangy than yogurt. Nutrition is calculated with firm tofu, so treat it as approximate. Contains soy.',
  },
  // ---- Eggs ----
  {
    id: 'egg-flax',
    from: 'egg',
    basis: { amount: 1, unit: 'piece' },
    to: [{ ingredientId: 'ground-flaxseed', amount: 1, unit: 'tbsp', note: 'mixed with 3 tbsp water per egg, rested 5 minutes' }],
    fraction: 1,
    goals: ['egg-free', 'vegan'],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'pancake'],
    avoidFor: { kinds: ['egg-dish', 'toast'], reason: 'Flax can bind baked goods but can’t replace eggs as the main ingredient.' },
    confidence: 'good',
    how: 'For each egg, stir 1 tbsp ground flaxseed with 3 tbsp water and let it thicken.',
    tradeoff: 'Slightly denser and nuttier, with less rise in pancakes and brownies.',
  },
  // ---- Meat ----
  {
    id: 'beef-turkey',
    from: 'ground-beef',
    basis: 'same',
    to: [{ ingredientId: 'ground-turkey', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['lower-sat-fat'],
    goodFor: ['meat-sauce-pasta', 'chili'],
    confidence: 'reliable',
    how: 'Use the same weight of 93% lean ground turkey.',
    tradeoff: 'Milder flavor; brown it well and add an extra pinch of oregano or smoked paprika.',
  },
  {
    id: 'beef-half-lentils',
    from: 'ground-beef',
    basis: { amount: 1, unit: 'lb' },
    to: [{ ingredientId: 'lentils', amount: 0.75, unit: 'cup', note: 'dry, cooked until tender' }],
    fraction: 0.5,
    goals: ['lower-sat-fat', 'higher-fiber'],
    goodFor: ['meat-sauce-pasta', 'chili'],
    confidence: 'good',
    how: 'Replace half the beef with cooked lentils (about ¾ cup dry lentils for each pound of beef replaced).',
    tradeoff: 'Heartier and earthier; in a well-seasoned sauce most people notice only a slight change.',
  },
  // ---- Grains (fiber) ----
  {
    id: 'flour-half-whole-wheat',
    from: 'flour',
    basis: 'same',
    to: [{ ingredientId: 'whole-wheat-flour', amount: 1, unit: 'same' }],
    fraction: 0.5,
    goals: ['higher-fiber'],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'pancake'],
    confidence: 'reliable',
    how: 'Replace half the all-purpose flour with whole-wheat flour.',
    tradeoff: 'Nuttier and a little denser. Add 1–2 tbsp extra liquid in pancakes or quick breads if the batter seems stiff.',
  },
  {
    id: 'flour-oats-gf',
    from: 'flour',
    basis: CUP,
    to: [{ ingredientId: 'rolled-oats', amount: 1.25, unit: 'cup', note: 'certified gluten-free oats, blended into flour' }],
    fraction: 1,
    goals: ['gluten-free'],
    goodFor: ['pancake', 'quick-bread'],
    avoidFor: { kinds: ['cookie', 'brownie'], reason: 'Oat flour alone changes cookie and brownie structure a lot; a tested gluten-free flour blend works better.' },
    confidence: 'experimental',
    how: 'Blend certified gluten-free oats into flour and use about 1¼ cups oats per cup of all-purpose flour.',
    tradeoff: 'Softer and more tender, with less structure. Results vary — treat it as an experiment.',
  },
  {
    id: 'pasta-whole-wheat',
    from: 'pasta',
    basis: 'same',
    to: [{ ingredientId: 'whole-wheat-pasta', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['higher-fiber'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of whole-wheat pasta.',
    tradeoff: 'Firmer and nuttier; it pairs best with bold sauces.',
  },
  {
    id: 'macaroni-whole-wheat',
    from: 'macaroni',
    basis: 'same',
    to: [{ ingredientId: 'whole-wheat-macaroni', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['higher-fiber'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use whole-wheat elbows in place of regular macaroni.',
    tradeoff: 'Slightly chewier, with a nuttier taste under the cheese.',
  },
  {
    id: 'rice-brown',
    from: 'white-rice',
    basis: 'same',
    to: [{ ingredientId: 'brown-rice', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['higher-fiber'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Serve brown rice instead of white.',
    tradeoff: 'Chewier, and it takes longer to cook (about 40 minutes).',
  },
  // ---- Chocolate & sugar ----
  {
    id: 'chips-reduce-third',
    from: 'chocolate-chips',
    basis: 'same',
    to: [],
    fraction: 0.33,
    goals: ['lower-sat-fat', 'lower-sugar'],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'no-bake'],
    confidence: 'reliable',
    how: 'Use about a third fewer chocolate chips — mini chips spread the chocolate further.',
    tradeoff: 'Less chocolate in each bite, though mini chips still put some in almost every bite.',
  },
  {
    id: 'sugar-reduce-quarter',
    from: 'sugar',
    basis: 'same',
    to: [],
    fraction: 0.25,
    goals: ['lower-sugar'],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'pancake'],
    confidence: 'good',
    how: 'Use about 25% less sugar.',
    tradeoff: 'Slightly less sweet and less browned; cookies spread a little less.',
  },
  {
    id: 'coconut-oil-canola',
    from: 'coconut-oil',
    basis: 'same',
    to: [{ ingredientId: 'canola-oil', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['lower-sat-fat'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of canola oil.',
    tradeoff: 'No coconut flavor, and it stays liquid, so no-bake recipes set less firmly.',
  },
  {
    id: 'honey-maple',
    from: 'honey',
    basis: 'same',
    to: [{ ingredientId: 'maple-syrup', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['vegan'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of maple syrup.',
    tradeoff: 'Slightly thinner, with a caramel-like maple flavor.',
  },
  // ---- Allergy swaps ----
  {
    id: 'pb-tahini',
    from: 'peanut-butter',
    basis: 'same',
    to: [{ ingredientId: 'tahini', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['nut-free'],
    goodFor: [],
    confidence: 'good',
    how: 'Use the same amount of tahini (sesame paste); add a little honey or maple if it tastes bitter.',
    tradeoff: 'Earthier and less sweet. Tahini contains sesame — only use it if sesame is safe for you.',
  },
  {
    id: 'walnuts-pumpkin-seeds',
    from: 'walnuts',
    basis: 'same',
    to: [{ ingredientId: 'pumpkin-seeds', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: ['nut-free'],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of pumpkin seeds.',
    tradeoff: 'Similar crunch with a milder flavor. Check labels for nut cross-contact.',
  },
  // ---- Availability swaps (goals: []) — used only when the person says they don't have an ingredient ----
  {
    id: 'olive-oil-canola',
    from: 'olive-oil',
    basis: 'same',
    to: [{ ingredientId: 'canola-oil', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of canola oil.',
    tradeoff: 'Milder flavor; drizzling oils lose their peppery olive note.',
  },
  {
    // Availability only ("I'm out of butter"): never chosen to make cookies healthier, where half is the limit.
    id: 'butter-canola-cookie-pinch',
    from: 'butter',
    basis: CUP,
    to: [{ ingredientId: 'canola-oil', amount: 0.75, unit: 'cup' }],
    fraction: 1,
    goals: [],
    goodFor: ['cookie'],
    confidence: 'experimental',
    how: 'Use three-quarters as much canola oil as butter (1 cup butter → ¾ cup oil), add 1–2 tablespoons of water, and chill the dough for 30 minutes before baking.',
    tradeoff: 'A fix for when there’s no butter: cookies come out flatter, crisper and less buttery than the original.',
  },
  {
    id: 'canola-olive-oil',
    from: 'canola-oil',
    basis: 'same',
    to: [{ ingredientId: 'olive-oil', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: ['stir-fry', 'sheet-pan', 'soup', 'pasta', 'egg-dish', 'bowl', 'curry', 'fried-rice', 'taco', 'burger', 'quesadilla', 'snack'],
    avoidFor: { kinds: ['cookie', 'brownie', 'quick-bread', 'pancake'], reason: 'Olive oil’s flavor shows in sweet baking.' },
    confidence: 'reliable',
    how: 'Use the same amount of olive oil.',
    tradeoff: 'A little more flavor; fine for savory cooking at medium heat.',
  },
  {
    id: 'lemon-lime',
    from: 'lemon-juice',
    basis: 'same',
    to: [{ ingredientId: 'lime-juice', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of lime juice.',
    tradeoff: 'Same brightness, slightly more floral.',
  },
  {
    id: 'lime-lemon',
    from: 'lime-juice',
    basis: 'same',
    to: [{ ingredientId: 'lemon-juice', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: [],
    confidence: 'reliable',
    how: 'Use the same amount of lemon juice.',
    tradeoff: 'Same brightness, a little less floral.',
  },
  {
    id: 'brown-sugar-white',
    from: 'brown-sugar',
    basis: 'same',
    to: [{ ingredientId: 'sugar', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'pancake', 'oatmeal', 'crisp', 'baked-fruit', 'snack'],
    confidence: 'good',
    how: 'Use the same amount of white sugar.',
    tradeoff: 'Less caramel flavor; cookies come out a little crisper and paler.',
  },
  {
    id: 'cheddar-mozzarella-full',
    from: 'cheddar',
    basis: 'same',
    to: [{ ingredientId: 'mozzarella', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: ['quesadilla', 'pizza', 'egg-dish', 'taco', 'bowl', 'burger'],
    avoidFor: { kinds: ['cheese-sauce-pasta'], reason: 'Mozzarella alone turns stringy instead of making a smooth sauce.' },
    confidence: 'reliable',
    how: 'Use the same amount of shredded mozzarella.',
    tradeoff: 'Milder and stretchier, with a little less saturated fat.',
  },
  {
    id: 'black-beans-kidney',
    from: 'black-beans',
    basis: 'same',
    to: [{ ingredientId: 'kidney-beans', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: ['chili', 'soup', 'taco', 'bowl', 'quesadilla', 'salad', 'wrap', 'burger'],
    confidence: 'reliable',
    how: 'Use the same amount of kidney beans, drained and rinsed.',
    tradeoff: 'Slightly firmer, with a milder flavor.',
  },
  {
    id: 'kidney-beans-black',
    from: 'kidney-beans',
    basis: 'same',
    to: [{ ingredientId: 'black-beans', amount: 1, unit: 'same' }],
    fraction: 1,
    goals: [],
    goodFor: ['chili', 'soup', 'taco', 'bowl', 'salad', 'wrap'],
    confidence: 'reliable',
    how: 'Use the same amount of black beans, drained and rinsed.',
    tradeoff: 'Softer, slightly earthier.',
  },
  {
    id: 'spinach-kale',
    from: 'spinach',
    basis: 'same',
    to: [{ ingredientId: 'kale', amount: 1, unit: 'same', note: 'stems removed, chopped' }],
    fraction: 1,
    goals: [],
    goodFor: ['soup', 'pasta', 'egg-dish', 'stir-fry', 'curry', 'bowl', 'sheet-pan'],
    avoidFor: { kinds: ['smoothie', 'salad', 'wrap'], reason: 'Raw kale is much tougher than raw spinach.' },
    confidence: 'good',
    how: 'Use the same amount of chopped kale and cook it 2–3 minutes longer.',
    tradeoff: 'Chewier and more robust than spinach.',
  },
  // ---- Add-ins (from = '' means "add") ----
  {
    id: 'add-flax',
    from: '',
    basis: 'same',
    to: [{ ingredientId: 'ground-flaxseed', amount: 2, unit: 'tbsp' }],
    fraction: 0,
    goals: ['higher-fiber'],
    goodFor: ['cookie', 'brownie', 'quick-bread', 'pancake', 'oatmeal', 'smoothie', 'yogurt-bowl', 'no-bake'],
    confidence: 'reliable',
    how: 'Stir in 2 tbsp ground flaxseed.',
    tradeoff: 'Barely noticeable; adds a slightly nutty taste and a little thickness.',
  },
];

/**
 * Culinary roles. A swap must do the same job in the dish as the ingredient it replaces — improving one
 * nutrition number is not enough. The test suite checks every rule against this table.
 */
export type Role = 'fat' | 'fruit-puree' | 'liquid' | 'creamy-base' | 'binder' | 'structure' | 'starch' | 'sweetener' | 'add-in' | 'cheese' | 'protein' | 'acid' | 'greens' | 'spread' | 'crunch';

export const ROLE_LABEL: Record<Role, string> = {
  fat: 'fat — tenderness, moisture and richness',
  'fruit-puree': 'fruit purée — moisture',
  liquid: 'liquid — moisture and body',
  'creamy-base': 'creamy base — body and tang',
  binder: 'binder — holds it together',
  structure: 'flour — structure',
  starch: 'starch — the base of the dish',
  sweetener: 'sweetener — sweetness, browning and moisture',
  'add-in': 'add-in — flavor and texture',
  cheese: 'cheese — melt and flavor',
  protein: 'protein — substance',
  acid: 'acid — brightness',
  greens: 'greens',
  spread: 'nut or seed butter — richness and binding',
  crunch: 'crunch',
};

/** The role each replaceable ingredient plays. */
export const INGREDIENT_ROLE: Record<string, Role> = {
  butter: 'fat', 'canola-oil': 'fat', 'olive-oil': 'fat', 'coconut-oil': 'fat',
  applesauce: 'fruit-puree', banana: 'fruit-puree',
  'heavy-cream': 'liquid', milk: 'liquid', 'soy-milk': 'liquid',
  'greek-yogurt': 'creamy-base', tofu: 'creamy-base',
  egg: 'binder', 'ground-flaxseed': 'binder',
  flour: 'structure', 'whole-wheat-flour': 'structure', 'rolled-oats': 'structure',
  pasta: 'starch', 'whole-wheat-pasta': 'starch', macaroni: 'starch', 'whole-wheat-macaroni': 'starch', 'white-rice': 'starch', 'brown-rice': 'starch',
  sugar: 'sweetener', 'brown-sugar': 'sweetener', honey: 'sweetener', 'maple-syrup': 'sweetener',
  'chocolate-chips': 'add-in',
  cheddar: 'cheese', mozzarella: 'cheese',
  'ground-beef': 'protein', 'ground-turkey': 'protein', lentils: 'protein', 'black-beans': 'protein', 'kidney-beans': 'protein',
  'lemon-juice': 'acid', 'lime-juice': 'acid',
  spinach: 'greens', kale: 'greens',
  'peanut-butter': 'spread', tahini: 'spread',
  walnuts: 'crunch', 'pumpkin-seeds': 'crunch',
};

export function roleOf(ingredientId: string): Role | null {
  return INGREDIENT_ROLE[ingredientId] ?? null;
}

/**
 * True when every replacement fills the replaced ingredient's culinary role. One tested exception: a fruit
 * purée may stand in for up to half of the fat in moist bakes (it supplies moisture, not richness).
 */
export function rolePreserved(rule: SubstitutionRule): boolean {
  if (rule.from === '' || rule.to.length === 0) return true; // add-ins and "use less" rules replace nothing
  const role = roleOf(rule.from);
  if (!role) return false;
  return rule.to.every((t) => {
    const r = roleOf(t.ingredientId);
    return r === role || (role === 'fat' && r === 'fruit-puree' && rule.fraction <= 0.5);
  });
}

export function rulesFrom(ingredientId: string): SubstitutionRule[] {
  return SUBSTITUTIONS.filter((r) => r.from === ingredientId);
}
