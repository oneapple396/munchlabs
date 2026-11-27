/**
 * The knowledge model behind the Misconception Engine: the ideas the curriculum teaches, how they depend on
 * each other, and the specific wrong ideas children commonly hold about them.
 * Ids are stable forever: the learner model is saved against them.
 */

export interface Concept {
  id: string;
  name: string;
  /** Ideas that should come first. Used to explain, not to lock anything. */
  needs: string[];
}

export const CONCEPTS = [
  { id: 'energy-always', name: 'Your body uses energy all the time', needs: [] },
  { id: 'digestion', name: 'How digestion breaks food into nutrients', needs: [] },
  { id: 'food-groups', name: 'Food groups and variety', needs: [] },
  { id: 'carbs-fuel', name: 'Carbohydrates become glucose for energy', needs: ['digestion'] },
  { id: 'carb-kinds', name: 'Sugars, starches and fiber are all carbohydrates', needs: ['carbs-fuel'] },
  { id: 'protein-structure', name: 'Proteins are chains of amino acids', needs: ['digestion'] },
  { id: 'protein-jobs', name: 'What the body builds from protein', needs: ['protein-structure'] },
  { id: 'protein-sources', name: 'Protein comes from plants and animals', needs: [] },
  { id: 'fat-jobs', name: 'What fat does in the body', needs: [] },
  { id: 'fat-kinds', name: 'Saturated and unsaturated fat', needs: ['fat-jobs'] },
  { id: 'fiber', name: 'Fiber and the gut', needs: ['carb-kinds', 'digestion'] },
  { id: 'water', name: 'Water in the body and in food', needs: [] },
  { id: 'micronutrients', name: 'Vitamins and minerals, and why variety matters', needs: ['food-groups'] },
  { id: 'calcium-bones', name: 'Calcium, vitamin D and bones', needs: ['micronutrients'] },
  { id: 'iron-oxygen', name: 'Iron and oxygen transport', needs: ['micronutrients'] },
  { id: 'vitamin-c', name: 'Vitamin C', needs: ['micronutrients'] },
  { id: 'vitamin-a', name: 'Vitamin A and eyesight', needs: ['micronutrients'] },
  { id: 'sugars', name: 'Natural and added sugar', needs: ['carb-kinds'] },
  { id: 'sodium', name: 'Sodium', needs: [] },
  { id: 'fair-compare', name: 'Comparing foods fairly: serving vs 100 grams', needs: [] },
  { id: 'labels', name: 'Reading a Nutrition Facts label', needs: ['fair-compare'] },
  { id: 'percent-dv', name: 'What % Daily Value means', needs: ['labels'] },
  { id: 'processing', name: 'How cooking and processing change food', needs: [] },
  { id: 'origins', name: 'Where food comes from', needs: [] },
  { id: 'food-safety', name: 'Cooking safely', needs: [] },
  { id: 'different-needs', name: 'Allergies and different food choices', needs: [] },
  { id: 'meal-building', name: 'Building a varied meal', needs: ['food-groups'] },
  { id: 'flavor', name: 'How taste and smell make flavor', needs: [] },
] as const satisfies readonly Concept[];

export type ConceptId = (typeof CONCEPTS)[number]['id'];

export interface Misconception {
  id: string;
  concept: ConceptId;
  /** The wrong idea, said the way a child might think it. */
  belief: string;
  /** The idea that replaces it. */
  fix: string;
}

export const MISCONCEPTIONS = [
  { id: 'energy-only-exercise', concept: 'energy-always', belief: 'My body only uses energy when I move or play sports.', fix: 'Your body uses energy all day and night: to breathe, keep your heart beating, think and grow.' },
  { id: 'stomach-absorbs-all', concept: 'digestion', belief: 'Food is used up in the stomach.', fix: 'The stomach mixes and breaks food down. Most nutrients pass into the blood from the small intestine.' },
  { id: 'every-meal-all-groups', concept: 'meal-building', belief: 'Every single meal must have all five food groups.', fix: 'Variety over the whole day is what counts. A meal with two or three groups is fine.' },
  { id: 'carbs-are-sugar', concept: 'carb-kinds', belief: 'All carbs are just sugar.', fix: 'Carbohydrates include sugars, starches and fiber. Bread, beans and potatoes are carbs too.' },
  { id: 'protein-only-animals', concept: 'protein-sources', belief: 'Protein only comes from meat, eggs and milk.', fix: 'Beans, lentils, tofu, nuts and seeds have protein too.' },
  { id: 'protein-only-muscles', concept: 'protein-jobs', belief: 'Protein is only for big muscles.', fix: 'Your body builds many proteins: enzymes that run chemical reactions, antibodies that fight germs, skin, hair and more.' },
  { id: 'food-protein-used-whole', concept: 'protein-structure', belief: 'The protein in food goes straight into my muscles as it is.', fix: 'Digestion breaks food protein into amino acids. Your body links them into its own new proteins.' },
  { id: 'fat-useless', concept: 'fat-jobs', belief: 'Fat in food does nothing useful.', fix: 'Fat gives energy, helps you absorb vitamins A, D, E and K, and helps build cells and the brain.' },
  { id: 'more-fat-more-saturated', concept: 'fat-kinds', belief: 'A food with more fat always has more saturated fat.', fix: 'The kind of fat matters. Almonds have more fat than cheese but much less saturated fat.' },
  { id: 'fiber-is-digested', concept: 'fiber', belief: 'Fiber gets broken down like other carbs.', fix: 'Your body cannot break most fiber down. It keeps moving through the gut and helps food move along.' },
  { id: 'fiber-in-meat', concept: 'fiber', belief: 'Meat and milk have fiber.', fix: 'Fiber is only in foods from plants.' },
  { id: 'water-only-drinks', concept: 'water', belief: 'Water only comes from drinks.', fix: 'Many foods are mostly water. Cucumber is about 95% water by weight.' },
  { id: 'one-food-all-vitamins', concept: 'micronutrients', belief: 'One special food can give you every vitamin and mineral.', fix: 'Different foods carry different vitamins and minerals, so variety covers them.' },
  { id: 'color-tells-all', concept: 'micronutrients', belief: 'You can tell everything about a food from its color.', fix: 'Color is a clue, not a rule. White milk has calcium and green spinach has vitamin A.' },
  { id: 'calcium-only-dairy', concept: 'calcium-bones', belief: 'Only dairy has calcium.', fix: 'Fortified soy drink, tofu made with calcium, and some greens have calcium too.' },
  { id: 'orange-most-vitamin-c', concept: 'vitamin-c', belief: 'Oranges always have the most vitamin C.', fix: 'A yellow pepper can have more than twice as much vitamin C as an orange.' },
  { id: 'natural-same-as-added', concept: 'sugars', belief: 'The sugar in milk and fruit is the same thing as added sugar.', fix: 'Natural sugar is already in milk and fruit. Added sugar is put in while a food is made.' },
  { id: 'sodium-none-needed', concept: 'sodium', belief: 'The body needs no sodium at all.', fix: 'Your muscles and nerves need some sodium. Many prepared foods already have a lot added.' },
  { id: 'juice-same-as-fruit', concept: 'fair-compare', belief: 'Juice is the same as eating the whole fruit.', fix: 'Juice leaves most of the fiber behind. An orange has about 6 times the fiber of a cup of orange juice.' },
  { id: 'smaller-serving-less', concept: 'fair-compare', belief: 'A smaller serving always has less of everything.', fix: 'Compare amounts, not package sizes. A small cup of fruit yogurt has more sugar than a bigger bowl of plain yogurt.' },
  { id: 'label-whole-package', concept: 'labels', belief: 'The label tells you what is in the whole package.', fix: 'Every amount on a label is for one serving. A package can hold several.' },
  { id: 'dv-is-a-target', concept: 'percent-dv', belief: '%DV is a goal I have to reach every day.', fix: '%DV is a reference for comparing foods: 5% or less is low, 20% or more is high. It is not a personal target.' },
  { id: 'color-means-cooked', concept: 'food-safety', belief: 'You can tell meat is cooked safely by its color or a timer.', fix: 'Only a food thermometer shows that meat is safely cooked. Chicken needs 165°F.' },
  { id: 'pick-off-allergen', concept: 'different-needs', belief: 'Picking an allergen off food makes it safe.', fix: 'Tiny bits stay behind. People with allergies must avoid the food, and a grown-up checks.' },
  { id: 'flavor-tongue-only', concept: 'flavor', belief: 'All the flavor of food comes from the tongue.', fix: 'Your tongue senses five basic tastes, but much of flavor comes from smell. Chewing sends aromas up to your nose.' },
  { id: 'tongue-map', concept: 'flavor', belief: 'Each part of the tongue tastes only one taste.', fix: 'That tongue map is a myth. Taste cells for every basic taste are spread all over the tongue.' },
  { id: 'processing-same', concept: 'processing', belief: 'A food stays the same however it is made.', fix: 'Frying, salting and processing change what is in a food. Chips have far more fat and sodium than a baked potato.' },
] as const satisfies readonly Misconception[];

export type MisconceptionId = (typeof MISCONCEPTIONS)[number]['id'];

export const conceptById = (id: string) => CONCEPTS.find((c) => c.id === id);
export const misconceptionById = (id: string) => MISCONCEPTIONS.find((m) => m.id === id);
