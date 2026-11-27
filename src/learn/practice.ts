import type { ConceptId, MisconceptionId } from './concepts';
import { misconceptionById } from './concepts';
import type { Choice, Lesson, Screen } from './types';

/**
 * Targeted practice, one short session per misconception. Each explains the idea from a different angle than the
 * lesson did, then asks two questions about examples the learner has not seen in that lesson, so a right
 * answer is real evidence. Every fact here is already in the verified curriculum (see the lesson sources).
 */
interface Practice {
  title: string;
  explain: { title: string; body: string; art: string };
  questions: { title: string; prompt?: string; choices: Choice[]; multi?: boolean }[];
}

const P: Record<MisconceptionId, Practice> = {
  'energy-only-exercise': {
    title: 'Energy all day',
    explain: { title: 'Think of a fridge', body: 'A fridge uses electricity all night, even when nobody opens it. Your body is like that: your heart, lungs and brain use energy every moment. Moving just uses more.', art: 'heart+moon' },
    questions: [
      { title: 'You are watching a movie, sitting very still.', prompt: 'Which parts of you are using energy?', multi: true, choices: [{ label: 'Heart', art: 'heart', correct: true, why: 'Your heart never stops beating.' }, { label: 'Brain', art: 'brain', correct: true, why: 'Watching and thinking use energy.' }, { label: 'Breathing muscles', art: 'lungs', correct: true, why: 'You keep breathing all the time.' }] },
      { title: 'Who needs food today?', choices: [{ label: 'Everybody, active or not', art: 'apple+bread+egg', correct: true, why: 'Every body uses energy all day, so everyone needs food.' }, { label: 'Only kids who play sports', art: 'ball', correct: false, why: 'Bodies use energy even at rest.', mis: 'energy-only-exercise' }] },
    ],
  },
  'stomach-absorbs-all': {
    title: 'Where nutrients go in',
    explain: { title: 'A long, folded tube', body: 'The small intestine is a long, folded tube. Its walls have a huge surface, which is why most nutrients pass into the blood there, after the stomach has mixed and broken food down.', art: 'intestine+blood' },
    questions: [
      { title: 'Nutrients from your lunch reach your legs.', prompt: 'Where did they enter your blood?', choices: [{ label: 'The small intestine', art: 'intestine', correct: true, why: 'Yes, most nutrients pass into the blood there.' }, { label: 'The stomach', art: 'stomach', correct: false, why: 'The stomach mixes and breaks food down. Most nutrients pass in later.', mis: 'stomach-absorbs-all' }] },
      { title: 'What is the stomach’s main job?', choices: [{ label: 'Mixing food with acid and enzymes', art: 'stomach', correct: true, why: 'Right. It breaks food down so the small intestine can finish.' }, { label: 'Sending all nutrients into the blood', art: 'blood', correct: false, why: 'That mostly happens in the small intestine.', mis: 'stomach-absorbs-all' }] },
    ],
  },
  'every-meal-all-groups': {
    title: 'Variety over a day',
    explain: { title: 'Think of a whole day', body: 'Picture breakfast, lunch, snack and dinner side by side. Together they can cover all five groups, even if each meal only has two or three.', art: 'group:fruit+group:grain+group:protein' },
    questions: [
      { title: 'Lunch was a cheese sandwich. Dinner will be rice, beans and broccoli.', prompt: 'Did lunch need all five groups?', choices: [{ label: 'No, the day brings variety', art: 'bread+cheese', correct: true, why: 'Right. Lunch and dinner together cover lots of groups.' }, { label: 'Yes, every meal needs all five', art: 'group:dairy', correct: false, why: 'Variety across the day is what counts.', mis: 'every-meal-all-groups' }] },
      { title: 'A snack of apple slices. Is that okay?', choices: [{ label: 'Yes, snacks can be one food', art: 'apple', correct: true, why: 'Yes. A single fruit is a fine snack.' }, { label: 'No, it needs every group', art: 'clock', correct: false, why: 'A snack doesn’t need every group.', mis: 'every-meal-all-groups' }] },
    ],
  },
  'carbs-are-sugar': {
    title: 'Carbs come in kinds',
    explain: { title: 'Beads on a string', body: 'Sugars are like single beads. Starch is a long string of the same beads. Fiber is a string your body can’t untie. All three are carbohydrates, but they are not the same thing.', art: 'grapes+potato+peas' },
    questions: [
      { title: 'Which carb food is mostly starch?', choices: [{ label: 'Pasta', art: 'pasta', correct: true, why: 'Yes. Pasta is mostly starch.' }, { label: 'A can of cola', art: 'cola', correct: false, why: 'Cola’s carbs are added sugar.' }] },
      { title: 'Beans are full of carbs.', prompt: 'Does that mean beans are mostly sugar?', choices: [{ label: 'No, mostly starch and fiber', art: 'black-beans', correct: true, why: 'Right. Beans have only a tiny amount of sugar.' }, { label: 'Yes, carbs are sugar', art: 'cookie', correct: false, why: 'Sugar is only one kind of carb.', mis: 'carbs-are-sugar' }] },
    ],
  },
  'protein-only-animals': {
    title: 'Plant protein',
    explain: { title: 'Plants build proteins too', body: 'Every living thing builds proteins, plants included. Beans, lentils, edamame, tofu, nuts and seeds all bring protein. Over a whole day, plant foods can supply plenty.', art: 'edamame+lentils+tofu' },
    questions: [
      { title: 'Which serving has more protein?', choices: [{ label: 'Half a cup of edamame', art: 'edamame', correct: true, why: 'Edamame have 9.2 grams, more than a large egg’s 6.3.' }, { label: 'One large egg', art: 'egg', correct: false, why: 'The egg has 6.3 grams; the edamame have 9.2.', mis: 'protein-only-animals' }] },
      { title: 'A family eats no meat at all.', prompt: 'Where can their protein come from?', multi: true, choices: [{ label: 'Lentils', art: 'lentils', correct: true, why: 'Lentils have 8.9 grams per half cup.' }, { label: 'Tofu', art: 'tofu', correct: true, why: 'Tofu has 11.4 grams per half cup.' }, { label: 'Peanut butter', art: 'peanut-butter', correct: true, why: 'Peanut butter has 3.6 grams per tablespoon.' }] },
    ],
  },
  'protein-only-muscles': {
    title: 'Proteins everywhere',
    explain: { title: 'Protein machines', body: 'Your body is full of protein machines. Enzymes run chemical reactions like digesting food. Antibodies grab germs. Hemoglobin carries oxygen. Muscle is only one of many.', art: 'enzyme+antibody+blood' },
    questions: [
      { title: 'You have a cold, and your body is fighting the germs.', prompt: 'Which proteins help?', choices: [{ label: 'Antibodies', art: 'antibody+germ', correct: true, why: 'Antibodies are proteins that bind to viruses and bacteria.' }, { label: 'Only muscles', art: 'muscle', correct: false, why: 'Antibodies, which are proteins, fight germs.', mis: 'protein-only-muscles' }] },
      { title: 'What carries oxygen in red blood cells?', choices: [{ label: 'Hemoglobin, a protein', art: 'blood', correct: true, why: 'Yes. Hemoglobin is a protein, and it needs iron.' }, { label: 'Glucose, a sugar', art: 'glucose', correct: false, why: 'Blood carries glucose too, but oxygen rides on hemoglobin.' }] },
    ],
  },
  'food-protein-used-whole': {
    title: 'Taken apart, built again',
    explain: { title: 'Like building blocks', body: 'Imagine a toy built from blocks. To build your own toy, you take it apart into blocks and build something new. Digestion takes food protein apart into amino acids; your cells build your own proteins.', art: 'chain+amino-acids+cell' },
    questions: [
      { title: 'You eat tofu. What reaches your blood?', choices: [{ label: 'Amino acids', art: 'amino-acids', correct: true, why: 'Yes. Digestion breaks tofu protein into amino acids.' }, { label: 'Whole tofu protein', art: 'tofu', correct: false, why: 'Food proteins are taken apart first.', mis: 'food-protein-used-whole' }] },
      { title: 'Who decides which proteins get built?', choices: [{ label: 'Your own cells', art: 'cell', correct: true, why: 'Right. Your cells link amino acids into the proteins you need.' }, { label: 'The food you ate', art: 'egg', correct: false, why: 'The food supplies amino acids. Your cells build your own proteins.', mis: 'food-protein-used-whole' }] },
    ],
  },
  'fat-useless': {
    title: 'What fat does',
    explain: { title: 'Every cell has a fat wall', body: 'Around every one of your cells is a thin wall, and fat helps build it. Fat also helps you absorb vitamins A, D, E and K, and it is a backup energy store.', art: 'cell+avocado' },
    questions: [
      { title: 'Which vitamin needs fat to be absorbed?', choices: [{ label: 'Vitamin A', art: 'carrot', correct: true, why: 'Yes. Vitamins A, D, E and K need fat.' }, { label: 'None of them', art: 'magnifier', correct: false, why: 'Vitamins A, D, E and K need fat.', mis: 'fat-useless' }] },
      { title: 'Which part of your body does fat help build?', choices: [{ label: 'Cell walls and the brain', art: 'cell+brain', correct: true, why: 'Right. Fat helps build cell membranes and nerve tissue.' }, { label: 'Nothing, fat just sits there', art: 'stomach', correct: false, why: 'Fat has real building jobs.', mis: 'fat-useless' }] },
    ],
  },
  'more-fat-more-saturated': {
    title: 'Kinds of fat',
    explain: { title: 'Total fat is a mix', body: 'A food’s total fat is a mix of different kinds. Two foods can have the same total and very different amounts of saturated fat. You have to look at the kind, not just the total.', art: 'almonds+cheese' },
    questions: [
      { title: 'Salmon has 10.5 grams of fat. Milk has 7.9 grams.', prompt: 'Does that tell you which has more saturated fat?', choices: [{ label: 'No, you need the saturated line', art: 'label', correct: true, why: 'Right. Here milk has more saturated fat (4.6 g) than salmon (2.0 g).' }, { label: 'Yes, salmon has more', art: 'salmon', correct: false, why: 'More total fat doesn’t mean more saturated fat.', mis: 'more-fat-more-saturated' }] },
      { title: 'Which fats do experts say to choose more often?', choices: [{ label: 'Fats from plants', art: 'avocado', correct: true, why: 'Plant oils have mostly unsaturated fat.' }, { label: 'Butter', art: 'cheese', correct: false, why: 'Butter has lots of saturated fat.' }] },
    ],
  },
  'fiber-is-digested': {
    title: 'Fiber stays whole',
    explain: { title: 'A broom for your gut', body: 'Your body has no tools to break most fiber apart, so fiber travels all the way through. That is how it helps food keep moving.', art: 'peas+intestine' },
    questions: [
      { title: 'What happens to most of the fiber in an apple?', choices: [{ label: 'It travels through whole', art: 'intestine', correct: true, why: 'Yes. Most fiber isn’t broken down.' }, { label: 'It becomes glucose', art: 'glucose', correct: false, why: 'Starch becomes glucose. Fiber mostly doesn’t.', mis: 'fiber-is-digested' }] },
      { title: 'Why does fiber help prevent constipation?', choices: [{ label: 'It keeps food moving', art: 'tummy', correct: true, why: 'Right. Fiber helps food move along through the gut.' }, { label: 'It turns into energy', art: 'bolt', correct: false, why: 'Most fiber isn’t used for energy.', mis: 'fiber-is-digested' }] },
    ],
  },
  'fiber-in-meat': {
    title: 'Fiber means plants',
    explain: { title: 'Fiber is a plant part', body: 'Fiber is part of the walls of plant cells. Animals don’t have it, so meat, eggs, milk and cheese have no fiber at all.', art: 'plant+peas' },
    questions: [
      { title: 'Which has fiber?', choices: [{ label: 'Popcorn', art: 'popcorn', correct: true, why: 'Popcorn is a whole grain with 3.5 grams of fiber.' }, { label: 'Salmon', art: 'salmon', correct: false, why: 'Fish has no fiber.', mis: 'fiber-in-meat' }] },
      { title: 'Which has no fiber?', choices: [{ label: 'Yogurt', art: 'yogurt', correct: true, why: 'Yogurt comes from milk, so it has no fiber.' }, { label: 'Lentils', art: 'lentils', correct: false, why: 'Lentils have lots of fiber.' }] },
    ],
  },
  'water-only-drinks': {
    title: 'Water in food',
    explain: { title: 'Squeeze a fruit', body: 'Squeeze an orange or bite a cucumber and you see the water. Many fruits and vegetables are mostly water, so food gives you some of the water you need.', art: 'cucumber+watermelon' },
    questions: [
      { title: 'Which is the most water by weight?', choices: [{ label: 'Cucumber', art: 'cucumber', correct: true, why: 'Cucumber is about 95% water.' }, { label: 'Bread', art: 'bread', correct: false, why: 'Bread is about 39% water.' }] },
      { title: 'Can a lunch with no drink still give you water?', choices: [{ label: 'Yes, from juicy foods', art: 'watermelon', correct: true, why: 'Right. Foods like watermelon hold lots of water.' }, { label: 'No, only drinks have water', art: 'water', correct: false, why: 'Many foods are mostly water.', mis: 'water-only-drinks' }] },
    ],
  },
  'one-food-all-vitamins': {
    title: 'Why variety works',
    explain: { title: 'A team of specialists', body: 'Peppers are great for vitamin C, sweet potatoes for vitamin A, lentils for iron, milk for calcium. Each food is good at some things. Mixing foods covers more of them.', art: 'yellow-pepper+sweet-potato+lentils+milk' },
    questions: [
      { title: 'Which pair covers more vitamins and minerals?', choices: [{ label: 'Lentils and a yellow pepper', art: 'lentils+yellow-pepper', correct: true, why: 'Lentils bring iron; the pepper brings vitamin C.' }, { label: 'Lentils and more lentils', art: 'lentils', correct: false, why: 'Two of the same food covers the same things.', mis: 'one-food-all-vitamins' }] },
      { title: 'An ad says one drink has “everything you need”.', prompt: 'What do you think?', choices: [{ label: 'No one food has everything', art: 'magnifier', correct: true, why: 'Right. Variety covers what single foods can’t.' }, { label: 'It’s true if the ad says so', art: 'star', correct: false, why: 'No single food has every nutrient.', mis: 'one-food-all-vitamins' }] },
    ],
  },
  'color-tells-all': {
    title: 'Color is a clue',
    explain: { title: 'You can’t see vitamins', body: 'Orange foods often have vitamin A, but white milk has calcium, green spinach has vitamin A, and pale potatoes have vitamin C. Color can hint, but numbers tell.', art: 'milk+spinach+potato' },
    questions: [
      { title: 'Which white food has lots of calcium?', choices: [{ label: 'Milk', art: 'milk', correct: true, why: 'A cup of milk has 275.7 milligrams of calcium.' }, { label: 'None, only colorful foods', art: 'magnifier', correct: false, why: 'Color doesn’t show calcium.', mis: 'color-tells-all' }] },
      { title: 'How can you be sure what is in a food?', choices: [{ label: 'Look at real numbers', art: 'label', correct: true, why: 'Right. Labels and food data tell you.' }, { label: 'Look at its color', art: 'eye', correct: false, why: 'Color is only a clue.', mis: 'color-tells-all' }] },
    ],
  },
  'calcium-only-dairy': {
    title: 'Calcium beyond milk',
    explain: { title: 'Check the numbers', body: 'Calcium is added to many soy drinks, and some tofu is made with calcium. A cup of fortified soy drink can have as much calcium as a cup of milk.', art: 'soy-drink+tofu' },
    questions: [
      { title: 'Which has more calcium per serving?', choices: [{ label: 'Fortified soy drink', art: 'soy-drink', correct: true, why: '298.9 milligrams per cup, a little more than milk.' }, { label: 'Milk, always', art: 'milk', correct: false, why: 'Milk has 275.7; this soy drink has 298.9.', mis: 'calcium-only-dairy' }] },
      { title: 'A friend doesn’t eat dairy.', prompt: 'Can they get calcium?', choices: [{ label: 'Yes, from tofu or soy drink', art: 'tofu', correct: true, why: 'Right. Both can be full of calcium.' }, { label: 'No, only dairy has calcium', art: 'cow', correct: false, why: 'Other foods have calcium too.', mis: 'calcium-only-dairy' }] },
    ],
  },
  'orange-most-vitamin-c': {
    title: 'Vitamin C surprises',
    explain: { title: 'Famous isn’t always most', body: 'Oranges are famous for vitamin C, but half a yellow pepper has more than twice as much, and a cup of strawberries has more too.', art: 'yellow-pepper+strawberries+orange' },
    questions: [
      { title: 'Which has more vitamin C?', choices: [{ label: 'A cup of strawberries', art: 'strawberries', correct: true, why: '89.4 milligrams versus the orange’s 69.7.' }, { label: 'An orange', art: 'orange', correct: false, why: 'The strawberries have 89.4; the orange has 69.7.', mis: 'orange-most-vitamin-c' }] },
      { title: 'How can you find the food with the most vitamin C?', choices: [{ label: 'Compare real numbers', art: 'magnifier', correct: true, why: 'Right. Data beats reputation.' }, { label: 'Pick the most famous one', art: 'star', correct: false, why: 'Famous foods aren’t always the highest.', mis: 'orange-most-vitamin-c' }] },
    ],
  },
  'natural-same-as-added': {
    title: 'Natural and added sugar',
    explain: { title: 'Already there, or put in?', body: 'Milk and fruit have sugar in them naturally. Added sugar is put in while a food is made. Labels list Total Sugars, with Added Sugars underneath.', art: 'milk+cola' },
    questions: [
      { title: 'Plain milk has 12.3 grams of sugar.', prompt: 'Where does it come from?', choices: [{ label: 'It is natural milk sugar', art: 'milk', correct: true, why: 'Yes. Plain milk’s sugar is natural.' }, { label: 'It was added to sweeten it', art: 'pot', correct: false, why: 'Nothing is added to plain milk.', mis: 'natural-same-as-added' }] },
      { title: 'Which label line shows sugar put in while making a food?', choices: [{ label: 'Added Sugars', art: 'label', correct: true, why: 'Right. It sits under Total Sugars.' }, { label: 'Total Sugars only', art: 'label', correct: false, why: 'Total Sugars counts natural and added together.', mis: 'natural-same-as-added' }] },
    ],
  },
  'sodium-none-needed': {
    title: 'A little sodium',
    explain: { title: 'Some is needed', body: 'Nerves and muscles use sodium to send signals. Your body needs some. Many prepared foods already have a lot added, which is why labels show it.', art: 'muscle+brain' },
    questions: [
      { title: 'Why does your body need some sodium?', choices: [{ label: 'For nerves and muscles', art: 'muscle', correct: true, why: 'Yes.' }, { label: 'It doesn’t need any', art: 'brain', correct: false, why: 'Some sodium is needed.', mis: 'sodium-none-needed' }] },
      { title: 'Which has more sodium per serving?', choices: [{ label: 'Pretzels', art: 'pretzels', correct: true, why: 'An ounce of pretzels has 351.5 milligrams.' }, { label: 'A baked potato', art: 'potato', correct: false, why: 'The potato has 17.3 milligrams.' }] },
    ],
  },
  'juice-same-as-fruit': {
    title: 'Fruit versus juice',
    explain: { title: 'What gets left behind', body: 'Juicing squeezes out the liquid and leaves most of the fiber behind in the pulp and skin. That is why an orange has about 6 times the fiber of a cup of juice.', art: 'orange+orange-juice' },
    questions: [
      { title: 'Which has more fiber?', choices: [{ label: 'An orange', art: 'orange', correct: true, why: '3.1 grams versus 0.5 in a cup of juice.' }, { label: 'A cup of orange juice', art: 'orange-juice', correct: false, why: 'Juice leaves most fiber behind.', mis: 'juice-same-as-fruit' }] },
      { title: 'Why do experts favor whole fruit?', choices: [{ label: 'It keeps its fiber', art: 'apple', correct: true, why: 'Right.' }, { label: 'Juice and fruit are identical', art: 'orange-juice', correct: false, why: 'Juice is missing most of the fiber.', mis: 'juice-same-as-fruit' }] },
    ],
  },
  'smaller-serving-less': {
    title: 'Compare amounts, not sizes',
    explain: { title: 'Small can still be a lot', body: 'A small cup can hold more of something than a big bowl. To compare, look at the amounts, or compare the same weight of each food.', art: 'fruit-yogurt+yogurt' },
    questions: [
      { title: 'A 4 oz cup of fruit yogurt vs ¾ cup of plain yogurt.', prompt: 'Which has more sugar?', choices: [{ label: 'The small fruit yogurt cup', art: 'fruit-yogurt', correct: true, why: '21.1 grams versus 8.6.' }, { label: 'The bigger bowl', art: 'yogurt', correct: false, why: 'Bigger isn’t always more. Check the amounts.', mis: 'smaller-serving-less' }] },
      { title: 'What is a fair way to compare two foods?', choices: [{ label: 'The same weight of each', art: 'magnifier', correct: true, why: 'Right, like 100 grams each.' }, { label: 'Whichever package is smaller', art: 'chest', correct: false, why: 'Package size doesn’t tell you the amounts.', mis: 'smaller-serving-less' }] },
    ],
  },
  'label-whole-package': {
    title: 'One serving at a time',
    explain: { title: 'Labels count one serving', body: 'Every number on a Nutrition Facts label is for one serving. If a package has 3 servings and you eat it all, multiply every number by 3.', art: 'label+potato-chips' },
    questions: [
      { title: 'A label says 8 grams of sugar. The box holds 2 servings.', prompt: 'How much is in the whole box?', choices: [{ label: '16 grams', art: 'label', correct: true, why: 'Two servings: 2 × 8 = 16.' }, { label: '8 grams', art: 'label', correct: false, why: 'That is one serving.', mis: 'label-whole-package' }] },
      { title: 'Where should you look first on a label?', choices: [{ label: 'The serving size', art: 'label', correct: true, why: 'Right. Every amount depends on it.' }, { label: 'The bottom line', art: 'magnifier', correct: false, why: 'Start at the serving size.' }] },
    ],
  },
  'dv-is-a-target': {
    title: 'What %DV is for',
    explain: { title: 'A ruler, not a goal', body: '%DV is like a ruler for comparing foods: 5% or less is low, 20% or more is high. Daily Values are general reference amounts, not a personal score.', art: 'label+magnifier' },
    questions: [
      { title: 'Cereal A has 25% DV of iron, cereal B has 5%.', prompt: 'What does that tell you?', choices: [{ label: 'A is high in iron, B is low', art: 'magnifier', correct: true, why: 'Right. %DV is for comparing.' }, { label: 'You must eat exactly 4 bowls of A', art: 'trophy', correct: false, why: '%DV isn’t a target to hit.', mis: 'dv-is-a-target' }] },
      { title: 'Is %DV a goal set just for you?', choices: [{ label: 'No, it’s a general reference', art: 'label', correct: true, why: 'Right.' }, { label: 'Yes, a daily score', art: 'trophy', correct: false, why: 'Daily Values are general reference amounts.', mis: 'dv-is-a-target' }] },
    ],
  },
  'color-means-cooked': {
    title: 'How cooks check',
    explain: { title: 'Look inside with a thermometer', body: 'Food can look done on the outside before it is hot enough inside. Grown-ups use a food thermometer: chicken needs 165°F. Color and timers can’t check the inside.', art: 'thermometer+chicken' },
    questions: [
      { title: 'The timer just went off for the chicken.', prompt: 'Is it safe to eat now?', choices: [{ label: 'Check with a thermometer', art: 'thermometer', correct: true, why: 'Right. Only a thermometer checks the inside.' }, { label: 'Yes, the timer says so', art: 'clock', correct: false, why: 'Timers remind; thermometers check.', mis: 'color-means-cooked' }] },
      { title: 'What temperature does chicken need to reach?', choices: [{ label: '165°F', art: 'thermometer', correct: true, why: 'Yes.' }, { label: 'Whatever makes it brown', art: 'chicken', correct: false, why: 'Color can’t tell you.', mis: 'color-means-cooked' }] },
    ],
  },
  'pick-off-allergen': {
    title: 'Allergies need avoiding',
    explain: { title: 'Tiny bits matter', body: 'For someone with an allergy, even tiny bits of the food can cause a reaction. Picking pieces off leaves bits behind, so the food must be avoided, and a grown-up checks.', art: 'heart+lock' },
    questions: [
      { title: 'A friend is allergic to sesame. A bun has sesame seeds on top.', prompt: 'What should happen?', choices: [{ label: 'Avoid the bun, ask a grown-up', art: 'heart', correct: true, why: 'Right. Brushing seeds off leaves bits behind.' }, { label: 'Brush the seeds off', art: 'bread', correct: false, why: 'Bits stay behind.', mis: 'pick-off-allergen' }] },
      { title: 'Who should check food for an allergy?', choices: [{ label: 'A grown-up', art: 'heart', correct: true, why: 'Yes. They read labels and keep foods apart.' }, { label: 'Anyone, by looking', art: 'eye', correct: false, why: 'You can’t always see allergens.', mis: 'pick-off-allergen' }] },
    ],
  },
  'flavor-tongue-only': {
    title: 'Flavor needs your nose',
    explain: { title: 'Two senses in one bite', body: 'Your tongue senses five basic tastes. When you chew, aromas drift up the back of your mouth into your nose. Your brain mixes both into flavor. That is why food tastes bland with a cold.', art: 'mouth+brain' },
    questions: [
      { title: 'Strawberries and grapes are both sweet.', prompt: 'How can you tell them apart with your eyes closed?', choices: [{ label: 'Their different smells', art: 'strawberries+grapes', correct: true, why: 'Right. Both taste sweet; their aromas are what make them different.' }, { label: 'The tongue tastes "strawberry"', art: 'mouth', correct: false, why: 'The tongue senses sweet. The strawberry part comes from smell.', mis: 'flavor-tongue-only' }] },
      { title: 'Why does food taste bland when your nose is stuffed up?', choices: [{ label: 'Aromas can’t reach your nose', art: 'nose', correct: true, why: 'Yes. Without smell, foods taste bland.' }, { label: 'Your taste buds stop working', art: 'mouth', correct: false, why: 'Your taste buds still work. Smell is what’s missing.', mis: 'flavor-tongue-only' }] },
    ],
  },
  'tongue-map': {
    title: 'The tongue map myth',
    explain: { title: 'Taste cells everywhere', body: 'An old picture split the tongue into sweet, salty, sour and bitter areas. Scientists found that taste cells for every basic taste are spread all over the tongue.', art: 'mouth' },
    questions: [
      { title: 'You put a grape on the back of your tongue.', prompt: 'Can you taste that it’s sweet?', choices: [{ label: 'Yes', art: 'grapes', correct: true, why: 'Right. Sweet-sensing cells are all over the tongue.' }, { label: 'No, only the tip tastes sweet', art: 'mouth', correct: false, why: 'That’s the tongue map myth.', mis: 'tongue-map' }] },
      { title: 'How many basic tastes can taste cells detect?', choices: [{ label: 'Five: sweet, salty, sour, bitter, umami', art: 'mouth', correct: true, why: 'Yes. Umami is a savory taste.' }, { label: 'Two: just sweet and salty', art: 'pretzels', correct: false, why: 'There are at least five basic tastes.' }] },
    ],
  },
  'processing-same': {
    title: 'How food is made matters',
    explain: { title: 'Same potato, different snack', body: 'A baked potato, fries and chips all start as potatoes. Frying adds fat and salting adds sodium, so the finished foods are very different.', art: 'potato+french-fries+potato-chips' },
    questions: [
      { title: 'Per 100 grams, which has the most fat?', choices: [{ label: 'Potato chips', art: 'potato-chips', correct: true, why: 'About 34 grams, versus 0.1 in a baked potato.' }, { label: 'They’re all the same: potato', art: 'potato', correct: false, why: 'Frying changes them a lot.', mis: 'processing-same' }] },
      { title: 'Why do pretzels have so much sodium?', choices: [{ label: 'Salt is added when they’re made', art: 'pretzels', correct: true, why: 'Right.' }, { label: 'Wheat is naturally salty', art: 'wheat', correct: false, why: 'The salt is added during making.', mis: 'processing-same' }] },
    ],
  },
};

const made = new Map<MisconceptionId, Lesson>();

/**
 * The practice session for a misconception, shaped like a lesson so the lesson runner can play it.
 * Built once and kept: the runner treats a new lesson object as a new screen and would clear its feedback.
 */
export function practiceLesson(id: MisconceptionId): Lesson {
  const cached = made.get(id);
  if (cached) return cached;
  const p = P[id];
  const m = misconceptionById(id)!;
  const concept = m.concept as ConceptId;
  const screens: Screen[] = [
    { kind: 'learn', title: p.explain.title, body: p.explain.body, art: p.explain.art },
    ...p.questions.map((q): Screen => ({ kind: 'choose', title: q.title, prompt: q.prompt, multi: q.multi, choices: q.choices, concept, tests: [id] })),
  ];
  const lesson: Lesson = { id: `practice-${id}`, title: p.title, icon: 'magnifier', objective: m.fix, takeaway: m.fix, learned: [m.fix], sources: ['usda'], screens };
  made.set(id, lesson);
  return lesson;
}

const checks = new Map<MisconceptionId, Lesson>();
/** A one-question diagnostic follow-up: a new example, no explanation first, so the answer is real evidence. */
export function checkLesson(id: MisconceptionId): Lesson {
  const cached = checks.get(id);
  if (cached) return cached;
  const full = practiceLesson(id);
  // The last question with an answer written for this misconception, so a matching answer is real evidence for it.
  const asks = full.screens.slice(1).filter((s) => s.kind === 'choose' && s.choices.some((c) => c.mis === id));
  const lesson: Lesson = { ...full, id: `check-${id}`, title: 'Quick check', screens: [asks[asks.length - 1]!] };
  checks.set(id, lesson);
  return lesson;
}

export const PRACTICE_IDS = Object.keys(P) as MisconceptionId[];
