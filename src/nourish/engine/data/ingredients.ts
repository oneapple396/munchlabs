import type { Allergen } from '../../preferences/types';

/**
 * Ingredient catalog. Nutrition comes from USDA via the same id (see usda.generated.ts).
 *
 * Allergen data describes typical products. `mayContain` marks ingredients whose packaged forms
 * often contain or are cross-contaminated with an allergen (e.g. chocolate and milk); Nourish
 * always tells users to check labels and never claims a recipe is guaranteed allergen-free.
 */
export type DietFlag = 'meat' | 'poultry' | 'fish' | 'dairy' | 'egg' | 'honey';

export interface Ingredient {
  id: string;
  name: string;
  /** Extra words/phrases people use for this ingredient (lower case, singular or plural). */
  aliases: string[];
  category: 'grain' | 'fruit' | 'vegetable' | 'legume' | 'nut-seed' | 'dairy' | 'egg' | 'protein' | 'fat' | 'sweet' | 'baking' | 'seasoning' | 'sauce';
  contains: Allergen[];
  mayContain?: Allergen[];
  flags?: DietFlag[];
  /** True for wheat/barley/rye-based ingredients. Oats are handled as a gluten cross-contact caution. */
  gluten?: boolean;
  glutenCaution?: string;
  /** Pantry basics that pantry-matching should not require users to list (salt, pepper, water…). */
  staple?: boolean;
  /** Store-bought products whose recipes vary by brand (labels must be checked by people with allergies). */
  packaged?: boolean;
}

const I = (x: Ingredient) => x;

export const INGREDIENTS: Ingredient[] = [
  I({ id: 'rolled-oats', name: 'rolled oats', aliases: ['oats', 'oat', 'oatmeal', 'porridge oats', 'old-fashioned oats', 'quick oats'], category: 'grain', contains: [], glutenCaution: 'Oats are often cross-contaminated with wheat; choose oats labelled gluten-free.' }),
  I({ id: 'whole-wheat-flour', name: 'whole-wheat flour', aliases: ['whole wheat flour', 'wholemeal flour', 'whole-grain flour'], category: 'grain', contains: ['wheat'], gluten: true }),
  I({ id: 'flour', name: 'all-purpose flour', aliases: ['flour', 'white flour', 'plain flour', 'ap flour'], category: 'grain', contains: ['wheat'], gluten: true }),
  I({ id: 'whole-wheat-bread', name: 'whole-wheat bread', aliases: ['bread', 'toast', 'whole wheat bread', 'wholemeal bread', 'slice of bread'], category: 'grain', contains: ['wheat'], mayContain: ['soy', 'sesame'], gluten: true, packaged: true }),
  I({ id: 'whole-wheat-tortilla', name: 'whole-wheat tortilla', aliases: ['tortilla', 'tortillas', 'wrap', 'wraps'], category: 'grain', contains: ['wheat'], mayContain: ['soy'], gluten: true, packaged: true }),
  I({ id: 'whole-wheat-pasta', name: 'whole-wheat pasta', aliases: ['whole wheat pasta', 'wholewheat pasta', 'whole-grain pasta'], category: 'grain', contains: ['wheat'], gluten: true, packaged: true }),
  I({ id: 'pasta', name: 'pasta', aliases: ['spaghetti', 'penne', 'noodles'], category: 'grain', contains: ['wheat'], gluten: true, packaged: true }),
  I({ id: 'macaroni', name: 'elbow macaroni', aliases: ['macaroni', 'elbows'], category: 'grain', contains: ['wheat'], gluten: true, packaged: true }),
  I({ id: 'whole-wheat-macaroni', name: 'whole-wheat elbow macaroni', aliases: ['whole wheat macaroni'], category: 'grain', contains: ['wheat'], gluten: true, packaged: true }),
  I({ id: 'brown-rice', name: 'cooked brown rice', aliases: ['brown rice'], category: 'grain', contains: [] }),
  I({ id: 'white-rice', name: 'cooked white rice', aliases: ['rice', 'white rice'], category: 'grain', contains: [] }),
  I({ id: 'quinoa', name: 'cooked quinoa', aliases: ['quinoa'], category: 'grain', contains: [] }),
  I({ id: 'popcorn', name: 'air-popped popcorn', aliases: ['popcorn', 'popcorn kernels'], category: 'grain', contains: [] }),
  I({ id: 'sweet-potato', name: 'sweet potato', aliases: ['sweet potatoes', 'yam', 'yams'], category: 'vegetable', contains: [] }),
  I({ id: 'banana', name: 'banana', aliases: ['bananas'], category: 'fruit', contains: [] }),
  I({ id: 'apple', name: 'apple', aliases: ['apples'], category: 'fruit', contains: [] }),
  I({ id: 'strawberries', name: 'strawberries', aliases: ['strawberry'], category: 'fruit', contains: [] }),
  I({ id: 'raspberries', name: 'raspberries', aliases: ['raspberry'], category: 'fruit', contains: [] }),
  I({ id: 'blueberries', name: 'frozen blueberries', aliases: ['blueberries', 'blueberry', 'berries', 'frozen berries'], category: 'fruit', contains: [] }),
  I({ id: 'pineapple', name: 'pineapple', aliases: ['pineapples'], category: 'fruit', contains: [] }),
  I({ id: 'lemon-juice', name: 'lemon juice', aliases: ['lemon', 'lemons'], category: 'fruit', contains: [] }),
  I({ id: 'lime-juice', name: 'lime juice', aliases: ['lime', 'limes'], category: 'fruit', contains: [] }),
  I({ id: 'spinach', name: 'spinach', aliases: ['baby spinach'], category: 'vegetable', contains: [] }),
  I({ id: 'kale', name: 'kale', aliases: [], category: 'vegetable', contains: [] }),
  I({ id: 'tomato', name: 'tomato', aliases: ['tomatoes'], category: 'vegetable', contains: [] }),
  I({ id: 'cherry-tomatoes', name: 'cherry tomatoes', aliases: ['cherry tomato', 'grape tomatoes'], category: 'vegetable', contains: [] }),
  I({ id: 'red-bell-pepper', name: 'red bell pepper', aliases: ['bell pepper', 'bell peppers', 'pepper', 'peppers', 'red pepper', 'capsicum'], category: 'vegetable', contains: [] }),
  I({ id: 'onion', name: 'onion', aliases: ['onions', 'yellow onion', 'red onion'], category: 'vegetable', contains: [] }),
  I({ id: 'garlic', name: 'garlic', aliases: ['garlic clove', 'garlic cloves'], category: 'vegetable', contains: [], staple: true }),
  I({ id: 'carrot', name: 'carrot', aliases: ['carrots'], category: 'vegetable', contains: [] }),
  I({ id: 'cucumber', name: 'cucumber', aliases: ['cucumbers'], category: 'vegetable', contains: [] }),
  I({ id: 'broccoli', name: 'broccoli', aliases: [], category: 'vegetable', contains: [] }),
  I({ id: 'peas', name: 'frozen peas', aliases: ['peas', 'green peas'], category: 'vegetable', contains: [] }),
  I({ id: 'canned-tomatoes', name: 'canned diced tomatoes', aliases: ['canned tomatoes', 'diced tomatoes', 'tinned tomatoes'], category: 'vegetable', contains: [], packaged: true }),
  I({ id: 'salsa', name: 'salsa', aliases: [], category: 'sauce', contains: [], packaged: true }),
  I({ id: 'avocado', name: 'avocado', aliases: ['avocados'], category: 'fat', contains: [] }),
  I({ id: 'chickpeas', name: 'canned chickpeas', aliases: ['chickpeas', 'chickpea', 'garbanzo beans', 'garbanzos'], category: 'legume', contains: [] }),
  I({ id: 'black-beans', name: 'canned black beans', aliases: ['black beans', 'black bean'], category: 'legume', contains: [] }),
  I({ id: 'white-beans', name: 'canned white beans', aliases: ['white beans', 'cannellini beans', 'cannellini', 'navy beans'], category: 'legume', contains: [] }),
  I({ id: 'kidney-beans', name: 'canned kidney beans', aliases: ['kidney beans', 'beans'], category: 'legume', contains: [] }),
  I({ id: 'lentils', name: 'dried lentils', aliases: ['lentils', 'lentil', 'red lentils', 'green lentils'], category: 'legume', contains: [] }),
  I({ id: 'edamame', name: 'edamame', aliases: ['soybeans'], category: 'legume', contains: ['soy'] }),
  I({ id: 'hummus', name: 'hummus', aliases: ['houmous'], category: 'legume', contains: ['sesame'], packaged: true }),
  I({ id: 'tofu', name: 'firm tofu', aliases: ['tofu'], category: 'protein', contains: ['soy'], packaged: true }),
  I({ id: 'peanut-butter', name: 'peanut butter', aliases: ['pb'], category: 'nut-seed', contains: ['peanuts'], packaged: true }),
  I({ id: 'walnuts', name: 'walnuts', aliases: ['walnut'], category: 'nut-seed', contains: ['tree-nuts'] }),
  I({ id: 'almonds', name: 'almonds', aliases: ['almond'], category: 'nut-seed', contains: ['tree-nuts'] }),
  I({ id: 'pumpkin-seeds', name: 'pumpkin seeds', aliases: ['pepitas', 'pumpkin seed'], category: 'nut-seed', contains: [] }),
  I({ id: 'chia-seeds', name: 'chia seeds', aliases: ['chia'], category: 'nut-seed', contains: [] }),
  I({ id: 'ground-flaxseed', name: 'ground flaxseed', aliases: ['flaxseed', 'flax', 'flax seeds', 'linseed'], category: 'nut-seed', contains: [] }),
  I({ id: 'tahini', name: 'tahini', aliases: ['sesame paste'], category: 'nut-seed', contains: ['sesame'], packaged: true }),
  I({ id: 'egg', name: 'egg', aliases: ['eggs'], category: 'egg', contains: ['eggs'], flags: ['egg'] }),
  I({ id: 'butter', name: 'butter', aliases: ['unsalted butter', 'salted butter'], category: 'fat', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'milk', name: '1% milk', aliases: ['milk', 'low-fat milk', 'skim milk', 'dairy milk'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'soy-milk', name: 'unsweetened soy milk', aliases: ['soy milk', 'soymilk'], category: 'dairy', contains: ['soy'], packaged: true }),
  I({ id: 'greek-yogurt', name: 'plain nonfat Greek yogurt', aliases: ['greek yogurt', 'yogurt', 'yoghurt'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'cheddar', name: 'cheddar cheese', aliases: ['cheddar', 'cheese'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'mozzarella', name: 'part-skim mozzarella', aliases: ['mozzarella'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'parmesan', name: 'grated parmesan', aliases: ['parmesan', 'parmigiano'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'cottage-cheese', name: 'low-fat cottage cheese', aliases: ['cottage cheese'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'heavy-cream', name: 'heavy cream', aliases: ['cream', 'whipping cream', 'double cream'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'salmon', name: 'salmon fillet', aliases: ['salmon'], category: 'protein', contains: ['fish'], flags: ['fish'] }),
  I({ id: 'chicken-breast', name: 'cooked chicken breast', aliases: ['chicken', 'chicken breast'], category: 'protein', contains: [], flags: ['poultry', 'meat'] }),
  I({ id: 'ground-turkey', name: '93% lean ground turkey', aliases: ['ground turkey', 'turkey mince', 'turkey'], category: 'protein', contains: [], flags: ['poultry', 'meat'] }),
  I({ id: 'ground-beef', name: '80/20 ground beef', aliases: ['ground beef', 'beef mince', 'mince', 'beef', 'hamburger meat'], category: 'protein', contains: [], flags: ['meat'] }),
  I({ id: 'tuna', name: 'canned light tuna in water', aliases: ['tuna', 'canned tuna'], category: 'protein', contains: ['fish'], flags: ['fish'] }),
  I({ id: 'olive-oil', name: 'olive oil', aliases: ['extra virgin olive oil', 'evoo'], category: 'fat', contains: [] }),
  I({ id: 'canola-oil', name: 'canola oil', aliases: ['vegetable oil', 'rapeseed oil', 'neutral oil'], category: 'fat', contains: [] }),
  I({ id: 'coconut-oil', name: 'coconut oil', aliases: [], category: 'fat', contains: [] }),
  I({ id: 'dark-chocolate', name: 'dark chocolate (70–85% cacao)', aliases: ['dark chocolate', 'chocolate'], category: 'sweet', contains: [], mayContain: ['milk', 'soy', 'tree-nuts', 'peanuts'], packaged: true }),
  I({ id: 'chocolate-chips', name: 'semisweet chocolate chips', aliases: ['chocolate chips', 'choc chips', 'chocolate chip'], category: 'sweet', contains: [], mayContain: ['milk', 'soy', 'tree-nuts', 'peanuts'], packaged: true }),
  I({ id: 'cocoa-powder', name: 'unsweetened cocoa powder', aliases: ['cocoa', 'cocoa powder', 'cacao powder'], category: 'sweet', contains: [] }),
  I({ id: 'sugar', name: 'granulated sugar', aliases: ['sugar', 'white sugar'], category: 'sweet', contains: [] }),
  I({ id: 'brown-sugar', name: 'brown sugar', aliases: [], category: 'sweet', contains: [] }),
  I({ id: 'honey', name: 'honey', aliases: [], category: 'sweet', contains: [], flags: ['honey'] }),
  I({ id: 'maple-syrup', name: 'maple syrup', aliases: ['syrup'], category: 'sweet', contains: [] }),
  I({ id: 'vanilla', name: 'vanilla extract', aliases: ['vanilla'], category: 'baking', contains: [], staple: true }),
  I({ id: 'baking-soda', name: 'baking soda', aliases: ['bicarbonate of soda', 'bicarb'], category: 'baking', contains: [], staple: true }),
  I({ id: 'baking-powder', name: 'baking powder', aliases: [], category: 'baking', contains: [], staple: true }),
  I({ id: 'cinnamon', name: 'ground cinnamon', aliases: ['cinnamon'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'salt', name: 'salt', aliases: ['sea salt'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'black-pepper', name: 'black pepper', aliases: [], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'chili-powder', name: 'chili powder', aliases: ['chilli powder'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'cumin', name: 'cumin', aliases: ['ground cumin'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'paprika', name: 'paprika', aliases: ['smoked paprika'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'oregano', name: 'dried oregano', aliases: ['oregano'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'applesauce', name: 'unsweetened applesauce', aliases: ['applesauce', 'apple sauce'], category: 'fruit', contains: [], packaged: true }),
  I({ id: 'soy-sauce', name: 'low-sodium soy sauce', aliases: ['soy sauce', 'tamari'], category: 'sauce', contains: ['soy', 'wheat'], gluten: true, packaged: true }),
  I({ id: 'vegetable-broth', name: 'vegetable broth', aliases: ['veggie broth', 'vegetable stock', 'stock', 'broth'], category: 'sauce', contains: [], mayContain: ['wheat', 'soy'], packaged: true }),
  I({ id: 'marinara', name: 'marinara sauce', aliases: ['pasta sauce', 'tomato sauce', 'marinara'], category: 'sauce', contains: [], mayContain: ['milk'], packaged: true }),
  // ---- Added in the quality sprint (cuisine and pantry coverage) ----
  I({ id: 'corn-tortilla', name: 'corn tortilla', aliases: ['corn tortillas'], category: 'grain', contains: [], packaged: true }),
  I({ id: 'corn', name: 'frozen corn kernels', aliases: ['corn', 'sweet corn', 'corn kernels'], category: 'vegetable', contains: [] }),
  I({ id: 'romaine', name: 'romaine lettuce', aliases: ['lettuce', 'romaine'], category: 'vegetable', contains: [] }),
  I({ id: 'whole-wheat-pita', name: 'whole-wheat pita', aliases: ['pita', 'pitas', 'pita bread'], category: 'grain', contains: ['wheat'], mayContain: ['soy', 'sesame'], gluten: true, packaged: true }),
  I({ id: 'mushrooms', name: 'mushrooms', aliases: ['mushroom', 'white mushrooms', 'button mushrooms'], category: 'vegetable', contains: [] }),
  I({ id: 'zucchini', name: 'zucchini', aliases: ['courgette', 'courgettes', 'zucchinis'], category: 'vegetable', contains: [] }),
  I({ id: 'celery', name: 'celery', aliases: ['celery stalk', 'celery stalks'], category: 'vegetable', contains: [] }),
  I({ id: 'green-onion', name: 'green onion', aliases: ['green onions', 'scallion', 'scallions', 'spring onion', 'spring onions'], category: 'vegetable', contains: [] }),
  I({ id: 'ginger', name: 'fresh ginger', aliases: ['ginger', 'ginger root'], category: 'seasoning', contains: [] }),
  I({ id: 'curry-powder', name: 'curry powder', aliases: ['curry'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'turmeric', name: 'ground turmeric', aliases: ['turmeric'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'feta', name: 'feta cheese', aliases: ['feta'], category: 'dairy', contains: ['milk'], flags: ['dairy'] }),
  I({ id: 'olives', name: 'black olives', aliases: ['olives', 'olive', 'kalamata olives'], category: 'fat', contains: [], packaged: true }),
  I({ id: 'whole-wheat-bun', name: 'whole-wheat bun', aliases: ['bun', 'buns', 'burger bun', 'burger buns', 'hamburger bun'], category: 'grain', contains: ['wheat'], mayContain: ['soy', 'sesame', 'milk'], gluten: true, packaged: true }),
  I({ id: 'raw-chicken-breast', name: 'boneless, skinless chicken breast', aliases: ['raw chicken', 'chicken breasts', 'boneless chicken'], category: 'protein', contains: [], flags: ['poultry', 'meat'] }),
  I({ id: 'red-potato', name: 'red potato', aliases: ['potato', 'potatoes', 'red potatoes', 'baby potatoes'], category: 'vegetable', contains: [] }),
  I({ id: 'basil', name: 'fresh basil', aliases: ['basil'], category: 'seasoning', contains: [] }),
  I({ id: 'cilantro', name: 'fresh cilantro', aliases: ['cilantro', 'coriander leaves'], category: 'seasoning', contains: [] }),
  I({ id: 'cauliflower', name: 'cauliflower', aliases: ['cauliflower florets'], category: 'vegetable', contains: [] }),
  I({ id: 'whole-wheat-crackers', name: 'whole-wheat crackers', aliases: ['crackers', 'cracker', 'whole grain crackers'], category: 'grain', contains: ['wheat'], mayContain: ['soy', 'sesame', 'milk'], gluten: true, packaged: true }),
  I({ id: 'grapes', name: 'grapes', aliases: ['grape', 'red grapes', 'green grapes'], category: 'fruit', contains: [] }),
  I({ id: 'pear', name: 'pear', aliases: ['pears'], category: 'fruit', contains: [] }),
  I({ id: 'sesame-oil', name: 'toasted sesame oil', aliases: ['sesame oil'], category: 'fat', contains: ['sesame'] }),
  I({ id: 'breadcrumbs', name: 'dry breadcrumbs', aliases: ['breadcrumbs', 'bread crumbs', 'panko'], category: 'grain', contains: ['wheat'], mayContain: ['milk', 'soy', 'eggs'], gluten: true, packaged: true }),
  I({ id: 'cayenne', name: 'cayenne pepper', aliases: ['cayenne', 'red pepper flakes', 'chili flakes', 'crushed red pepper'], category: 'seasoning', contains: [], staple: true }),
  I({ id: 'balsamic-vinegar', name: 'balsamic vinegar', aliases: ['balsamic', 'vinegar'], category: 'sauce', contains: [] }),
  I({ id: 'cod', name: 'cod fillet', aliases: ['cod', 'white fish', 'whitefish'], category: 'protein', contains: ['fish'], flags: ['fish'] }),
  I({ id: 'green-beans', name: 'green beans', aliases: ['string beans', 'french beans'], category: 'vegetable', contains: [] }),
  // Added 2026-12-04 for the around-the-world recipes.
  I({ id: 'bok-choy', name: 'bok choy', aliases: ['pak choi', 'bok choi', 'baby bok choy'], category: 'vegetable', contains: [] }),
  I({ id: 'millet', name: 'cooked millet', aliases: ['millet'], category: 'grain', contains: [] }),
  I({ id: 'nori', name: 'nori', aliases: ['seaweed', 'nori sheets', 'laver'], category: 'vegetable', contains: [], packaged: true }),
  I({ id: 'miso', name: 'miso paste', aliases: ['miso'], category: 'sauce', contains: ['soy'], packaged: true }),
  I({ id: 'soba', name: 'cooked soba noodles', aliases: ['soba', 'buckwheat noodles'], category: 'grain', contains: ['wheat'], gluten: true, packaged: true }),
  I({ id: 'bean-sprouts', name: 'bean sprouts', aliases: ['mung bean sprouts', 'beansprouts'], category: 'vegetable', contains: [] }),
  I({ id: 'eggplant', name: 'eggplant', aliases: ['eggplants', 'aubergine', 'aubergines'], category: 'vegetable', contains: [] }),
  I({ id: 'buckwheat-flour', name: 'buckwheat flour', aliases: [], category: 'grain', contains: [] }),
  I({ id: 'buckwheat', name: 'cooked buckwheat', aliases: ['buckwheat groats', 'kasha', 'groats'], category: 'grain', contains: [] }),
  I({ id: 'beets', name: 'beets', aliases: ['beet', 'beetroot', 'beetroots'], category: 'vegetable', contains: [] }),
  I({ id: 'cabbage', name: 'cabbage', aliases: ['green cabbage', 'white cabbage'], category: 'vegetable', contains: [] }),
  I({ id: 'dill', name: 'fresh dill', aliases: ['dill'], category: 'seasoning', contains: [] }),
  I({ id: 'water', name: 'water', aliases: [], category: 'sauce', contains: [], staple: true }),
  I({ id: 'mango', name: 'mango', aliases: ['mangoes', 'mangos'], category: 'fruit', contains: [] }),
  I({ id: 'garlic-powder', name: 'garlic powder', aliases: [], category: 'seasoning', contains: [], staple: true }),
];

export const INGREDIENT_BY_ID: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

export function ingredientName(id: string): string {
  return INGREDIENT_BY_ID[id]?.name ?? id;
}
