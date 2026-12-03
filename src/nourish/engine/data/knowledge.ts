/**
 * Curated nutrition knowledge for "question" requests. Answers are written for Nourish in plain
 * language and only state what the cited sources say. Every URL was checked on 2026-11-11.
 * Food-specific numbers are never stored here; they are calculated from USDA data at answer time.
 */

export interface Source {
  name: string;
  url: string;
}

export const SOURCES = {
  dga: { name: 'Dietary Guidelines for Americans, 2025–2030', url: 'https://www.dietaryguidelines.gov/' },
  satFat: { name: 'MedlinePlus: Facts about saturated fats', url: 'https://medlineplus.gov/ency/patientinstructions/000838.htm' },
  monoFat: { name: 'MedlinePlus: Facts about monounsaturated fats', url: 'https://medlineplus.gov/ency/patientinstructions/000785.htm' },
  fiber: { name: 'MedlinePlus: Soluble vs. insoluble fiber', url: 'https://medlineplus.gov/ency/article/002136.htm' },
  cholesterol: { name: 'MedlinePlus: Cholesterol', url: 'https://medlineplus.gov/cholesterol.html' },
  dash: { name: 'NHLBI: DASH Eating Plan', url: 'https://www.nhlbi.nih.gov/education/dash-eating-plan' },
  allergies: { name: 'FDA: Food Allergies', url: 'https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies' },
  eatingDisorders: { name: 'MedlinePlus: Eating Disorders', url: 'https://medlineplus.gov/eatingdisorders.html' },
  usda: { name: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov/' },
} satisfies Record<string, Source>;

export interface KnowledgeEntry {
  id: string;
  title: string;
  /** Words and phrases that indicate this topic (lower case). Used by the retrieval scorer. */
  keywords: string[];
  answer: string[];
  sources: Source[];
  /** Ingredient ids whose USDA numbers make a useful comparison for this topic. */
  compare?: string[];
}

export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'saturated-fat',
    title: 'Saturated fat and LDL cholesterol',
    keywords: ['saturated fat', 'saturated', 'sat fat', 'bad fat', 'ldl', 'raise cholesterol'],
    answer: [
      'Saturated fat is found mostly in foods like butter, cheese, fatty meats, cream and coconut and palm oils.',
      'MedlinePlus explains that saturated fat raises LDL (“bad”) cholesterol, and high LDL increases the risk of heart disease and stroke.',
      'The Dietary Guidelines say saturated fat should generally stay at or below 10% of daily calories — about 22 g on a 2,000-calorie day. A health care provider may suggest a lower limit for people with heart disease or high cholesterol.',
      'You don’t have to give up favourite foods: swapping some butter for olive or canola oil, or adding beans to a meat dish, are small changes that add up.',
    ],
    sources: [SOURCES.satFat, SOURCES.dga],
    compare: ['butter', 'olive-oil', 'canola-oil'],
  },
  {
    id: 'unsaturated-fat',
    title: 'Unsaturated (“healthy”) fats',
    keywords: ['unsaturated', 'monounsaturated', 'polyunsaturated', 'healthy fat', 'good fat', 'olive oil', 'avocado', 'omega'],
    answer: [
      'Monounsaturated and polyunsaturated fats are found in olive and canola oil, avocados, nuts, seeds and fish like salmon.',
      'According to MedlinePlus, monounsaturated fats can help lower LDL cholesterol, especially when they replace saturated fat.',
      'The 2025–2030 Dietary Guidelines suggest prioritizing oils such as olive oil when cooking, and note that more research is needed on which fats best support long-term health.',
    ],
    sources: [SOURCES.monoFat, SOURCES.dga],
    compare: ['olive-oil', 'avocado', 'walnuts'],
  },
  {
    id: 'soluble-fiber',
    title: 'Soluble fiber and cholesterol',
    keywords: ['soluble fiber', 'fiber', 'fibre', 'oats', 'oat', 'barley', 'beans', 'lentils', 'lower cholesterol', 'insoluble'],
    answer: [
      'Soluble fiber turns into a gel during digestion. MedlinePlus notes that research has shown soluble fiber helps lower cholesterol, which may help prevent heart disease.',
      'Good sources include oats, barley, beans, lentils, peas, nuts, seeds and some fruits and vegetables. Insoluble fiber (wheat bran, whole grains, vegetables) supports digestion.',
      'Easy ways to add more: oats at breakfast, beans in soups or salads, and a spoon of ground flaxseed in yogurt or baking. Increase fiber gradually and drink enough water.',
    ],
    sources: [SOURCES.fiber, SOURCES.dga],
    compare: ['rolled-oats', 'black-beans', 'lentils'],
  },
  {
    id: 'whole-grains',
    title: 'Whole grains',
    keywords: ['whole grain', 'whole grains', 'whole wheat', 'white bread', 'refined', 'brown rice', 'carbs', 'carbohydrates'],
    answer: [
      'The 2025–2030 Dietary Guidelines recommend prioritizing fiber-rich whole grains (about 2–4 servings a day, depending on your energy needs) and cutting back on highly processed refined carbohydrates.',
      'Simple swaps include whole-wheat pasta, brown rice, oats and whole-wheat bread — or replacing half the white flour in baking with whole-wheat flour.',
    ],
    sources: [SOURCES.dga],
    compare: ['pasta', 'whole-wheat-pasta'],
  },
  {
    id: 'added-sugar',
    title: 'Added sugars',
    keywords: ['added sugar', 'sugar', 'sugary', 'sweets', 'dessert', 'candy'],
    answer: [
      'The 2025–2030 Dietary Guidelines say no amount of added sugar is recommended as part of a healthy diet, and suggest a single meal contain no more than 10 g of added sugars.',
      'Sugars naturally present in whole fruit and plain dairy aren’t counted as added sugars.',
      'Nourish won’t tell you to give up desserts. Fruit-forward treats, dark chocolate in small amounts, or slightly less sugar in a favourite recipe are ways to enjoy sweetness with less added sugar.',
    ],
    sources: [SOURCES.dga],
  },
  {
    id: 'sodium',
    title: 'Sodium',
    keywords: ['sodium', 'salt', 'salty', 'blood pressure'],
    answer: [
      'The Dietary Guidelines recommend less than 2,300 mg of sodium a day for people aged 14 and over, with lower limits for younger children.',
      'Most sodium comes from processed and restaurant foods rather than the salt shaker. Cooking with herbs, spices, citrus and low-sodium canned goods helps.',
      'The DASH eating plan from NHLBI is a well-studied pattern for blood pressure and heart health.',
    ],
    sources: [SOURCES.dga, SOURCES.dash],
  },
  {
    id: 'lower-ldl-foods',
    title: 'Eating patterns for healthier cholesterol',
    keywords: ['lower cholesterol', 'lower my cholesterol', 'reduce cholesterol', 'cholesterol', 'heart healthy', 'heart-healthy', 'heart conscious', 'ldl', 'foods that lower'],
    answer: [
      'Patterns linked to healthier LDL cholesterol include eating less saturated fat, choosing unsaturated fats like olive and canola oil, and getting more soluble fiber from oats, beans, lentils and fruit.',
      'Eating plans such as DASH combine these ideas with plenty of vegetables, fruit and whole grains.',
      'How much any change affects your cholesterol varies from person to person, and Nourish can’t predict or promise a specific result. Your health care provider can tell you what’s right for you, including whether medication is needed.',
    ],
    sources: [SOURCES.cholesterol, SOURCES.satFat, SOURCES.fiber, SOURCES.dash],
  },
  {
    id: 'eggs-cholesterol',
    title: 'Eggs and dietary cholesterol',
    keywords: ['egg', 'eggs', 'dietary cholesterol', 'yolk', 'yolks'],
    answer: [
      'Eggs contain dietary cholesterol plus some saturated fat (Nourish shows USDA numbers below).',
      'Research and guidance on dietary cholesterol have changed over time, and how much it affects blood cholesterol differs between people. If you’ve been told to watch your cholesterol, ask your health care provider how eggs fit for you.',
    ],
    sources: [SOURCES.cholesterol, SOURCES.dga],
    compare: ['egg'],
  },
  {
    id: 'coconut-oil',
    title: 'Coconut oil',
    keywords: ['coconut oil', 'coconut'],
    answer: [
      'Coconut oil is very high in saturated fat — more, gram for gram, than butter (USDA numbers below).',
      'If you’re aiming for less saturated fat, liquid oils like olive or canola oil are easy swaps in most cooking.',
    ],
    sources: [SOURCES.satFat, SOURCES.usda],
    compare: ['coconut-oil', 'butter', 'olive-oil'],
  },
  {
    id: 'chocolate',
    title: 'Chocolate',
    keywords: ['chocolate', 'dark chocolate', 'cocoa', 'cacao'],
    answer: [
      'Chocolate can absolutely be part of how you enjoy food. Its fat comes from cocoa butter, which is high in saturated fat, so the amount matters more than avoiding it.',
      'Unsweetened cocoa powder gives deep chocolate flavor with very little fat, which is why many Nourish recipes use it.',
    ],
    sources: [SOURCES.usda],
    compare: ['dark-chocolate', 'chocolate-chips', 'cocoa-powder'],
  },
  {
    id: 'protein',
    title: 'Protein foods',
    keywords: ['protein', 'high protein', 'plant protein', 'vegetarian protein', 'vegan protein'],
    answer: [
      'The 2025–2030 Dietary Guidelines encourage including protein foods at every meal.',
      'Options lower in saturated fat include beans, lentils, tofu, edamame, fish, poultry and Greek yogurt.',
    ],
    sources: [SOURCES.dga],
    compare: ['lentils', 'tofu', 'greek-yogurt'],
  },
  {
    id: 'allergens',
    title: 'Food allergies and labels',
    keywords: ['allergy', 'allergies', 'allergen', 'allergic', 'label', 'cross contamination', 'cross-contact', 'safe for'],
    answer: [
      'In the U.S., the FDA requires labels to declare nine major allergens: milk, eggs, fish, shellfish, tree nuts, peanuts, wheat, soy and sesame.',
      'Nourish avoids recipes that contain your saved allergens, but it can’t check specific products or factories for cross-contact. Always read labels, and follow your allergist’s advice.',
    ],
    sources: [SOURCES.allergies],
  },
  {
    id: 'calories',
    title: 'Calories',
    keywords: ['calories', 'calorie', 'kcal', 'how many calories', 'calorie target', 'energy'],
    answer: [
      'Energy needs vary widely with age, body size, activity and health, so Nourish doesn’t set or suggest calorie targets.',
      'Nourish shows calories for recipes as information, not as a rule. If you’d like a personal target, a registered dietitian or your health care provider can help — and adults can save their own target in Preferences if that’s useful to them.',
    ],
    sources: [SOURCES.dga],
  },
];
