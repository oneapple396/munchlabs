import { UNIT_THEMES } from '../brand/unitThemes';
import type { Unit } from './types';

/**
 * Unit 4: Snack Detectives. Comparing snacks and drinks with real numbers.
 * No food is called good or bad: lessons compare amounts and explain what they mean.
 */
export const UNIT_4: Unit = {
  id: 'detect',
  number: 4,
  title: 'Snack Detectives',
  about: 'Sugar, salt, fats and drinks, compared with real numbers.',
  color: UNIT_THEMES.detect.primary,
  deep: UNIT_THEMES.detect.deep,
  rewards: [
    { id: 'detect-chest', kind: 'chest', title: 'Halfway treat', after: 'detect-fats', sticker: { id: 'sticker-detect-halfway', art: 'magnifier', label: 'Sharp eyes' } },
    { id: 'detect-trophy', kind: 'trophy', title: 'Unit 4 trophy', after: 'detect-challenge', sticker: { id: 'sticker-detect-trophy', art: 'trophy', label: 'Detective trophy' }, unlocks: ['blaster:unit4'] },
  ],
  lessons: [
    {
      id: 'detect-sugar',
      title: 'Sugar in drinks',
      icon: 'cola',
      objective: 'Compare total sugars in common drinks; sugar can be naturally in a food (milk, fruit) or added while it is made.',
      takeaway: 'Some sugar is in foods naturally, and some is added while foods are made.',
      learned: ['Milk and fruit have natural sugar.', 'Added sugar is put in while a food is made.', 'A can of cola has 36.8 grams of sugar, all added.'],
      sources: ['addedSugars', 'carbTypes', 'usda'],
      screens: [
        {
          kind: 'reveal',
          title: 'Two kinds of sugar',
          body: 'Tap each card.',
          cards: [
            { art: 'milk+orange', label: 'Natural sugar', text: 'Milk and fruit have sugar in them naturally.' },
            { art: 'cola', label: 'Added sugar', text: 'Added sugar is put in while a food or drink is made. All the sugar in cola is added.' },
            { art: 'chocolate-milk', label: 'Both', text: 'Chocolate milk has milk’s natural sugar plus sugar added for sweetness.' },
          ],
        },
        { kind: 'chart', title: 'Sugar in one serving of each drink', prompt: 'Which drink has the most sugar?', nutrient: 'totalSugars', basis: 'serving', foods: ['water', 'milk', 'orange-juice', 'chocolate-milk', 'cola'], guess: 'Tap your guess.', why: 'The can of cola has the most: 36.8 grams. Water has none.' },
        {
          kind: 'sort',
          title: 'Where does the sugar come from?',
          prompt: 'Sort each drink.',
          concept: 'sugars',
          tests: ['natural-same-as-added'],
          bins: [
            { id: 'natural', label: 'Only natural sugar', art: 'tree' },
            { id: 'added', label: 'Has added sugar', art: 'pot' },
          ],
          items: [
            { art: 'milk', label: 'Milk', bins: ['natural'], why: 'Plain milk’s sugar is natural.' },
            { art: 'cola', label: 'Cola', bins: ['added'], why: 'Cola’s sugar is added when it is made.' },
            { art: 'orange-juice', label: '100% orange juice', bins: ['natural'], why: '100% juice has the fruit’s natural sugar.' },
            { art: 'chocolate-milk', label: 'Chocolate milk', bins: ['added'], why: 'Sugar is added to make it sweet.' },
          ],
        },
        { kind: 'learn', title: 'Labels can tell you', body: 'Nutrition Facts labels list Total Sugars. Under it, an Added Sugars line shows how much was added.', art: 'magnifier' },
      ],
    },
    {
      id: 'detect-salt',
      title: 'Salt detectives',
      icon: 'pretzels',
      objective: 'Table salt is sodium chloride; the body needs some sodium; compare sodium across snacks and see how much is added in prepared foods.',
      takeaway: 'Your body needs a little sodium, and many prepared foods have a lot added.',
      learned: ['Table salt is made of sodium and chloride.', 'Your muscles and nerves need some sodium.', 'Pretzels and fries have much more sodium than a potato.'],
      sources: ['sodium', 'usda'],
      screens: [
        { kind: 'learn', title: 'Salt and sodium', body: 'Table salt is called sodium chloride. Your body needs some sodium for your muscles and nerves to work.', art: 'pretzels' },
        { kind: 'chart', title: 'Sodium per serving', prompt: 'Which serving has the most sodium?', nutrient: 'sodium', basis: 'serving', foods: ['apple', 'potato', 'bread', 'potato-chips', 'french-fries', 'pretzels'], guess: 'Tap your guess.', why: 'One ounce of pretzels has 351.5 milligrams. A whole baked potato has just 17.3.' },
        { kind: 'compare', title: 'Which has more sodium?', prompt: 'A slice of pizza or a slice of bread?', foods: ['pizza', 'bread'], nutrient: 'sodium', why: 'The cheese pizza slice has 639.9 milligrams; the bread has 145.6. Fast foods often have lots of added sodium.' },
        {
          kind: 'choose',
          title: 'Momo read that lots of snacks have added salt.',
          speaker: 'momo',
          claim: '“So the body doesn’t need any sodium at all!”',
          prompt: 'Is that right?',
          concept: 'sodium',
          choices: [
            { label: 'The body needs some sodium', art: 'muscle', correct: true, why: 'Right. Muscles and nerves need some sodium to work. Many prepared foods just have a lot added.' },
            { label: 'Yes, the body needs none', art: 'brain', correct: false, why: 'Your body does need some sodium for muscles and nerves.', mis: 'sodium-none-needed' },
          ],
        },
      ],
    },
    {
      id: 'detect-fats',
      title: 'Kinds of fat',
      icon: 'cheese',
      objective: 'Saturated fat is high in animal foods like butter and cheese; plant oils are mostly unsaturated; a food’s total fat does not tell you which kind.',
      takeaway: 'Fats from plants are good choices more often; total fat doesn’t tell you the kind.',
      learned: ['Butter and cheese have lots of saturated fat.', 'Plant oils have mostly unsaturated fat.', 'Almonds have more fat than cheese, but less saturated fat.'],
      sources: ['fatTypes', 'usda'],
      screens: [
        {
          kind: 'reveal',
          title: 'Two big kinds of fat',
          body: 'Tap each card.',
          cards: [
            { art: 'cheese+milk', label: 'Saturated fat', text: 'Animal foods like butter and cheese have a lot of saturated fat.' },
            { art: 'avocado+almonds', label: 'Unsaturated fat', text: 'Plant oils have mostly unsaturated fat. Experts say to choose fats from plants more often.' },
          ],
        },
        { kind: 'chart', title: 'Total fat per serving', prompt: 'Which has more fat: almonds or cheese?', nutrient: 'fat', basis: 'serving', foods: ['cheese', 'almonds'], guess: 'Tap your guess.', why: 'One ounce of almonds has 14.9 grams of fat. One ounce of cheese has 9.4.' },
        {
          kind: 'choose',
          predict: true,
          title: 'Almonds have more fat than cheese. Which has more saturated fat?',
          concept: 'fat-kinds',
          choices: [
            { label: 'Almonds, because more fat', art: 'almonds', correct: false, why: 'That seems logical.', mis: 'more-fat-more-saturated' },
            { label: 'Cheese', art: 'cheese', correct: true, why: 'Yes!' },
          ],
          reveal: 'The kind of fat matters. Let’s check the numbers.',
        },
        { kind: 'compare', concept: 'fat-kinds', tests: ['more-fat-more-saturated'], title: 'Now: which has more saturated fat?', prompt: 'Cheese or almonds?', foods: ['cheese', 'almonds'], nutrient: 'saturatedFat', why: 'Surprise! Cheese has 5.4 grams of saturated fat; the almonds have 1.2. More fat does not mean more saturated fat.' },
      ],
    },
    {
      id: 'detect-potato',
      title: 'One potato, three ways',
      icon: 'potato',
      objective: 'Compare a baked potato, fries and potato chips per 100 grams so the comparison is fair, and see how cooking method and salt change fat and sodium.',
      takeaway: 'The same food can change a lot depending on how it is made.',
      learned: ['Comparing 100 grams of each is fair.', 'Frying adds fat.', 'Chips have much more fat and sodium than a baked potato.'],
      sources: ['usda', 'sodium'],
      screens: [
        { kind: 'learn', title: 'A fair test', body: 'Servings are different sizes. To compare fairly, we look at the same weight of each food: 100 grams.', art: 'potato+french-fries+potato-chips' },
        { kind: 'chart', title: 'Fat in 100 grams', prompt: 'Which has the most fat?', nutrient: 'fat', basis: '100g', foods: ['potato', 'french-fries', 'potato-chips'], guess: 'Tap your guess.', why: '100 grams of chips have 34 grams of fat. A baked potato has 0.1 grams.' },
        { kind: 'chart', title: 'Sodium in 100 grams', prompt: 'Which has the most sodium?', nutrient: 'sodium', basis: '100g', foods: ['potato', 'french-fries', 'potato-chips'], guess: 'Tap your guess.', why: 'Chips have 527 milligrams in 100 grams, fries 391, and the baked potato 10.' },
        {
          kind: 'choose',
          title: 'Why do chips have so much more fat?',
          concept: 'processing',
          tests: ['processing-same'],
          choices: [
            { label: 'They’re fried in oil', art: 'potato-chips', correct: true, why: 'Yes! Frying soaks oil into the slices.' },
            { label: 'Potatoes are full of fat', art: 'potato', correct: false, why: 'A baked potato has almost no fat. The oil comes from frying.' },
          ],
        },
      ],
    },
    {
      id: 'detect-juice',
      title: 'Fruit or juice?',
      icon: 'orange-juice',
      objective: 'Whole fruit keeps its fiber while juice has little; compare an orange with a cup of orange juice.',
      takeaway: 'Whole fruit has fiber that juice mostly leaves behind.',
      learned: ['An orange has 3.1 grams of fiber.', 'A cup of orange juice has 0.5 grams.', 'Experts favor whole fruit over juice.'],
      sources: ['juice', 'usda'],
      screens: [
        { kind: 'learn', title: 'Fruit and juice', body: 'Juice is the liquid squeezed out of fruit. A whole fruit is the whole thing, and it brings fiber.', art: 'orange+orange-juice' },
        { kind: 'compare', concept: 'fair-compare', tests: ['juice-same-as-fruit'], title: 'Which has more fiber?', prompt: 'An orange or a cup of orange juice?', foods: ['orange', 'orange-juice'], nutrient: 'fiber', why: 'The whole orange has 3.1 grams of fiber. The cup of juice has 0.5.' },
        { kind: 'chart', title: 'Sugar in each serving', prompt: 'Which has more sugar?', nutrient: 'totalSugars', basis: 'serving', foods: ['orange', 'orange-juice'], guess: 'Tap your guess.', why: 'A cup of orange juice has 20.8 grams of sugar..' },
        {
          kind: 'choose',
          title: 'Sunny is packing a snack.',
          speaker: 'sunny',
          claim: '“A cup of orange juice is the same as eating an orange.”',
          prompt: 'What do the numbers say?',
          concept: 'fair-compare',
          choices: [
            { label: 'The orange has about 6 times the fiber', art: 'orange', correct: true, why: 'Right: 3.1 grams versus 0.5. Juice is fine sometimes, but whole fruit keeps its fiber.' },
            { label: 'The same: juice is squeezed fruit', art: 'orange-juice', correct: false, why: 'Juice leaves most of the fiber behind.', mis: 'juice-same-as-fruit' },
          ],
        },
      ],
    },
    {
      id: 'detect-yogurt',
      title: 'Yogurt mystery',
      icon: 'fruit-yogurt',
      objective: 'Compare plain yogurt and fruit yogurt per 100 grams and per serving; a smaller serving can still have more sugar.',
      takeaway: 'Check the amounts: a smaller cup can still have more sugar.',
      learned: ['Fruit yogurt had more sugar per 100 grams.', 'Its small cup still had more sugar than a bigger bowl of plain yogurt.', 'Both bring calcium.'],
      sources: ['addedSugars', 'usda', 'calcium'],
      screens: [
        { kind: 'learn', title: 'Two fair ways to compare', body: 'You can compare the same weight of each food, like 100 grams. Or you can compare the servings people really eat. Let’s try both.', art: 'yogurt+fruit-yogurt' },
        { kind: 'chart', title: 'Sugar in 100 grams', prompt: 'Plain yogurt or fruit yogurt?', nutrient: 'totalSugars', basis: '100g', foods: ['yogurt', 'fruit-yogurt'], guess: 'Tap your guess.', why: 'Fruit yogurt has 18.6 grams in 100 grams. Plain yogurt has 4.7.' },
        { kind: 'compare', concept: 'fair-compare', tests: ['smaller-serving-less'], title: 'Now compare the servings', prompt: 'A 4 oz cup of fruit yogurt or ¾ cup of plain yogurt?', foods: ['fruit-yogurt', 'yogurt'], nutrient: 'totalSugars', why: 'Even though the cup is smaller, the fruit yogurt has 21.1 grams of sugar. The bigger bowl of plain yogurt has 8.6.' },
        { kind: 'chart', title: 'Calcium per serving', prompt: 'Do both bring calcium?', nutrient: 'calcium', basis: 'serving', foods: ['yogurt', 'fruit-yogurt'], why: 'Yes. Plain yogurt: 222.3 milligrams. Fruit yogurt: 155.9 milligrams. Both help bones.' },
      ],
    },
    {
      id: 'detect-challenge',
      title: 'Detective challenge',
      icon: 'trophy',
      objective: 'Review Unit 4: natural and added sugar, sodium, kinds of fat, fair comparisons and whole fruit.',
      takeaway: 'Real numbers beat guesses. You’re a snack detective!',
      learned: ['Compare the same amounts to be fair.', 'Sugar can be natural or added.', 'How food is made changes what’s in it.'],
      sources: ['addedSugars', 'sodium', 'fatTypes', 'juice', 'usda'],
      screens: [
        {
          kind: 'match',
          title: 'Match the clue',
          prompt: 'Tap a clue, then what it means.',
          pairs: [
            { left: 'Added sugar', leftArt: 'cola', right: 'Put in while it’s made', rightArt: 'pot', why: 'Added sugar is put in while food is made.' },
            { left: 'Per 100 grams', leftArt: 'potato', right: 'A fair comparison', rightArt: 'magnifier', why: 'The same weight of each food makes a fair test.' },
            { left: 'Sodium', leftArt: 'pretzels', right: 'Part of table salt', rightArt: 'muscle', why: 'Table salt is sodium chloride.' },
          ],
        },
        { kind: 'compare', title: 'Which has more sugar?', prompt: 'A cup of milk or a can of cola?', foods: ['milk', 'cola'], nutrient: 'totalSugars', why: 'The cola has 36.8 grams, all added. The milk has 12.3, all natural.' },
        { kind: 'compare', title: 'Which has more sodium?', prompt: 'Pretzels or popcorn?', foods: ['pretzels', 'popcorn'], nutrient: 'sodium', why: 'The pretzels have 351.5 milligrams. This air-popped popcorn has 1.9.' },
        {
          kind: 'choose',
          title: 'Pat wants a snack with fiber.',
          prompt: 'Which one?',
          choices: [
            { label: 'An apple', art: 'apple', correct: true, why: 'An apple has 4.4 grams of fiber.' },
            { label: 'A can of cola', art: 'cola', correct: false, why: 'Cola has no fiber.' },
          ],
        },
      ],
    },
  ],
};
