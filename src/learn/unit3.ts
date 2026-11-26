import type { Unit } from './types';

/** Unit 3: Colorful Helpers. Vitamins, minerals and water, with real amounts. */
export const UNIT_3: Unit = {
  id: 'color',
  number: 3,
  title: 'Colorful Helpers',
  about: 'Vitamins, minerals and water at work.',
  color: '#FFD166',
  deep: '#7A5200',
  rewards: [
    { id: 'color-chest', kind: 'chest', title: 'Halfway treat', after: 'color-c', sticker: { id: 'sticker-color-halfway', art: 'orange', label: 'Vitamin star' } },
    { id: 'color-trophy', kind: 'trophy', title: 'Unit 3 trophy', after: 'color-challenge', sticker: { id: 'sticker-color-trophy', art: 'trophy', label: 'Helper trophy' }, unlocks: ['grocery-quest'] },
  ],
  lessons: [
    {
      id: 'color-team',
      title: 'Vitamins and minerals',
      icon: 'carrot',
      objective: 'Vitamins and minerals are nutrients the body needs to grow and work; different foods carry different ones, so variety helps.',
      takeaway: 'Eating lots of kinds of food is the best way to get many vitamins and minerals.',
      learned: ['Vitamins have letter names, like A, C and D.', 'Calcium and iron are minerals.', 'Variety helps you get them all.'],
      sources: ['vitamins', 'minerals'],
      screens: [
        {
          kind: 'reveal',
          title: 'Meet the helpers',
          body: 'Tap each card.',
          cards: [
            { art: 'carrot', label: 'Vitamins', text: 'Your body needs vitamins to grow and develop. They have letter names like A, C and D.' },
            { art: 'milk', label: 'Minerals', text: 'Calcium and iron are minerals. Your body needs them to work properly.' },
            { art: 'orange+milk+lentils', label: 'Variety', text: 'Different foods carry different helpers. Eating many kinds of food is the best way to get them.' },
          ],
        },
        {
          kind: 'match',
          title: 'Which kind is it?',
          prompt: 'Tap a helper, then its family.',
          pairs: [
            { left: 'Vitamin C', leftArt: 'orange', right: 'A vitamin', rightArt: 'carrot', why: 'Vitamin C is a vitamin.' },
            { left: 'Calcium', leftArt: 'milk', right: 'A mineral', rightArt: 'bone', why: 'Calcium is a mineral.' },
          ],
        },
        {
          kind: 'choose',
          title: 'What is the best way to get lots of vitamins?',
          choices: [
            { label: 'Eat many kinds of food', art: 'apple+bread+egg', correct: true, why: 'Yes! A variety of foods brings a variety of vitamins.' },
            { label: 'Eat one food a lot', art: 'apple', correct: false, why: 'One food can’t bring them all. Variety is the best way.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Which one is a mineral?',
          choices: [
            { label: 'Iron', art: 'lentils', correct: true, why: 'Yes! Iron is a mineral, like calcium.' },
            { label: 'Vitamin A', art: 'carrot', correct: false, why: 'Vitamin A is a vitamin. Iron is a mineral.' },
          ],
        },
      ],
    },
    {
      id: 'color-calcium',
      title: 'Calcium and bones',
      icon: 'bone',
      objective: 'Bones are living tissue that grow in childhood and store calcium; calcium-rich foods include dairy, fortified soy drink and tofu made with calcium.',
      takeaway: 'Calcium helps build bones, and bones keep calcium in store.',
      learned: ['Bones are alive and keep renewing.', 'Kids’ bones have growth zones.', 'Bones store calcium and release some into the blood.'],
      sources: ['calcium', 'vitaminD', 'bodyParts', 'usda'],
      screens: [
        {
          kind: 'bone',
          title: 'Inside a bone',
          prompt: 'Add two calcium foods, then tap each label.',
          foods: ['milk', 'yogurt', 'tofu', 'soy-drink'],
          feed: 'Calcium from food helps build bones and teeth.',
          parts: {
            outer: 'The hard outer layer. Bones are living tissue that your body keeps renewing.',
            spongy: 'Spongy bone inside is full of tiny spaces. Bones store calcium and release some into your blood when it is needed.',
            growth: 'Kids’ bones have growing zones near the ends. That’s where bones get longer as you grow.',
          },
          note: 'A simplified picture of a bone cut open. The blue dots stand for calcium.',
        },
        { kind: 'detect', title: 'Calcium hunt', prompt: 'Find every serving with lots of calcium for bones.', jobs: ['bone'], foods: ['milk', 'apple', 'tofu', 'rice', 'yogurt', 'chicken'], why: 'Milk, tofu made with calcium, and yogurt each have lots of calcium.' },
        { kind: 'chart', title: 'Calcium per serving', prompt: 'Which serving has the most calcium?', nutrient: 'calcium', basis: 'serving', foods: ['apple', 'spinach', 'cheese', 'tofu', 'milk', 'soy-drink'], guess: 'Tap your guess.', why: 'Fortified soy drink has the most here: 298.9 milligrams per cup, because calcium is added. Milk is close behind.', tags: { 'soy-drink': 'calcium added' } },
        {
          kind: 'choose',
          title: 'Which vitamin helps your body use calcium?',
          choices: [
            { label: 'Vitamin D', art: 'milk', correct: true, why: 'Yes! Vitamin D helps your body absorb calcium.' },
            { label: 'Vitamin C', art: 'orange', correct: false, why: 'Vitamin C has other jobs. Vitamin D helps your body absorb calcium.' },
          ],
        },
      ],
    },
    {
      id: 'color-iron',
      title: 'Iron and oxygen',
      icon: 'blood',
      objective: 'Red blood cells carry oxygen from the lungs using hemoglobin, which needs iron; vitamin C helps the body absorb iron.',
      takeaway: 'Iron helps your blood carry oxygen all around your body.',
      learned: ['Red blood cells carry oxygen.', 'Hemoglobin carries the oxygen, and your body needs iron to make it.', 'Vitamin C helps your body absorb iron.'],
      sources: ['iron', 'blood', 'lungs', 'vitaminC', 'usda'],
      screens: [
        {
          kind: 'oxygen',
          title: 'Oxygen’s trip',
          prompt: 'Breathe in and watch the oxygen travel.',
          steps: ['You breathe air into your lungs.', 'In the lungs, oxygen is picked up by red blood cells.', 'Your blood carries the oxygen through blood vessels.', 'Muscles and every other part use the oxygen.'],
          iron: 'Red blood cells carry oxygen with a protein called hemoglobin. Your body needs iron to make it.',
          ironFoods: ['lentils', 'oatmeal', 'black-beans'],
        },
        { kind: 'compare', title: 'Which has more iron?', prompt: 'Lentils or milk?', foods: ['lentils', 'milk'], nutrient: 'iron', why: 'Lentils have 3.3 milligrams of iron. A cup of milk has less than 0.1.' },
        { kind: 'chart', title: 'Iron per serving', prompt: 'Which serving has the most iron?', nutrient: 'iron', basis: 'serving', foods: ['milk', 'chicken', 'black-beans', 'pita', 'oatmeal', 'lentils'], guess: 'Tap your guess.', why: 'Lentils have the most: 3.3 milligrams per half cup. Milk has almost none.' },
        {
          kind: 'choose',
          title: 'Which helps your body absorb iron?',
          choices: [
            { label: 'Vitamin C', art: 'orange', correct: true, why: 'Yes! Vitamin C helps your body absorb iron.' },
            { label: 'Fiber', art: 'broccoli', correct: false, why: 'Fiber helps food move through your gut. Vitamin C helps your body absorb iron.' },
          ],
        },
      ],
    },
    {
      id: 'color-c',
      title: 'Vitamin C',
      icon: 'orange',
      objective: 'Vitamin C helps the body make collagen, heal wounds and absorb iron; cooking and long storage can reduce it; amounts differ widely between foods.',
      takeaway: 'Vitamin C helps your body heal, and lots of fruits and vegetables have it.',
      learned: ['Vitamin C helps make collagen and heal wounds.', 'A yellow pepper can have more vitamin C than an orange.', 'Cooking can lower vitamin C.'],
      sources: ['vitaminC', 'usda'],
      screens: [
        { kind: 'learn', title: 'A vitamin for repairs', body: 'Your body needs vitamin C to grow and repair. Lots of fruits and vegetables have it, in very different amounts.', art: 'orange+strawberries+broccoli' },
        { kind: 'chart', title: 'Vitamin C per serving', prompt: 'Which serving has the most vitamin C?', nutrient: 'vitaminC', basis: 'serving', foods: ['rice', 'orange', 'broccoli', 'strawberries', 'orange-juice', 'yellow-pepper'], guess: 'Tap your guess.', why: 'Surprise! Half a yellow pepper has the most: 170.7 milligrams. Rice has none.' },
        {
          kind: 'reveal',
          title: 'Vitamin C’s jobs',
          body: 'Tap each card.',
          cards: [
            { art: 'skin', label: 'Collagen', text: 'Vitamin C helps your body make collagen, an important protein.' },
            { art: 'heart', label: 'Healing', text: 'It helps heal wounds, like a scraped knee.' },
            { art: 'lentils', label: 'Iron', text: 'It helps your body absorb iron.' },
          ],
        },
        { kind: 'learn', title: 'Heat can lower it', body: 'Cooking vitamin C foods, or storing them a long time, can reduce the vitamin C inside.', art: 'pot+broccoli' },
        { kind: 'compare', title: 'Which has more vitamin C?', prompt: 'An orange or half a yellow pepper?', foods: ['orange', 'yellow-pepper'], nutrient: 'vitaminC', why: 'The yellow pepper has 170.7 milligrams. The orange has 69.7. Both are great!' },
      ],
    },
    {
      id: 'color-a',
      title: 'Vitamin A and your eyes',
      icon: 'sweet-potato',
      objective: 'Vitamin A promotes good eyesight, especially in low light; compare vitamin A across foods.',
      takeaway: 'Vitamin A helps your eyes see, especially when it is dim.',
      learned: ['Vitamin A helps eyesight, especially in low light.', 'Sweet potatoes and carrots have lots.', 'Some dairy foods have vitamin A too.'],
      sources: ['vitaminA', 'vitamins', 'usda'],
      screens: [
        {
          kind: 'body',
          title: 'Seeing in the dark',
          prompt: 'Tap the eyes.',
          need: 1,
          spots: [{ label: 'Eyes', x: 100, y: 48, part: 'eyes', color: '#FF9447', icon: 'eye', text: 'Vitamin A helps your eyes see, especially in low light.', foods: ['sweet-potato', 'carrot', 'spinach'] }],
        },
        { kind: 'compare', title: 'Which has more vitamin A?', prompt: 'A carrot or an apple?', foods: ['carrot', 'apple'], nutrient: 'vitaminA', why: 'The carrot has 509.4 micrograms of vitamin A. The apple has 5.5.' },
        { kind: 'chart', title: 'Vitamin A per serving', prompt: 'Which serving has the most vitamin A?', nutrient: 'vitaminA', basis: 'serving', foods: ['rice', 'apple', 'milk', 'spinach', 'carrot', 'sweet-potato'], guess: 'Tap your guess.', why: 'A baked sweet potato wins: 1,095.5 micrograms. A carrot has 509.4. Rice has none.' },
        {
          kind: 'choose',
          title: 'Do only orange foods have vitamin A?',
          choices: [
            { label: 'Only orange foods', art: 'carrot', correct: false, why: 'Orange foods like carrots have lots, but green spinach and white milk have vitamin A too.' },
            { label: 'Other colors can too', art: 'spinach+milk', correct: true, why: 'Yes! Spinach and milk have vitamin A too. Color is a clue, not a rule.' },
          ],
        },
      ],
    },
    {
      id: 'color-water',
      title: 'Water inside food',
      icon: 'water',
      objective: 'Most of the body’s weight is water and the body cools itself by sweating; foods contain very different amounts of water.',
      takeaway: 'Your body is mostly water, and some foods are mostly water too.',
      learned: ['More than two-thirds of your body’s weight is water.', 'Sweating helps your body cool down.', 'Cucumber and watermelon are more than 90% water.'],
      sources: ['water', 'usda'],
      screens: [
        { kind: 'learn', title: 'You are mostly water', body: 'More than two-thirds of your body’s weight is water. Every cell needs it.', art: 'water' },
        { kind: 'chart', title: 'How much of each food is water?', prompt: 'Which food is the most water?', nutrient: 'water', basis: '100g', foods: ['potato-chips', 'bread', 'apple', 'milk', 'watermelon', 'cucumber'], guess: 'Tap your guess.', why: 'Cucumber is 95% water by weight. Potato chips are only about 2%.' },
        {
          kind: 'choose',
          title: 'Which foods are more than 90% water?',
          prompt: 'Pick every one.',
          multi: true,
          choices: [
            { label: 'Cucumber', art: 'cucumber', correct: true, why: 'Cucumber is 95.2% water.' },
            { label: 'Watermelon', art: 'watermelon', correct: true, why: 'Watermelon is 91.5% water.' },
            { label: 'Bread', art: 'bread', correct: false, why: 'Bread is 39% water.' },
          ],
        },
        {
          kind: 'choose',
          title: 'On a hot day, how does your body cool down?',
          choices: [
            { label: 'By sweating', art: 'water', correct: true, why: 'Yes! Sweat helps your body control its temperature.' },
            { label: 'By shivering', art: 'moon', correct: false, why: 'Shivering happens when you are cold. Sweating helps you cool down.' },
          ],
        },
      ],
    },
    {
      id: 'color-challenge',
      title: 'Helper challenge',
      icon: 'trophy',
      objective: 'Review Unit 3: vitamins, minerals and water, and the limits of using color as a clue.',
      takeaway: 'Vitamins, minerals and water are a team, and variety brings them all.',
      learned: ['Calcium for bones, iron for oxygen.', 'Vitamin C for healing, vitamin A for seeing.', 'Color is a clue, not a rule.'],
      sources: ['calcium', 'iron', 'vitaminC', 'vitaminA', 'usda'],
      screens: [
        {
          kind: 'match',
          title: 'Match each helper',
          prompt: 'Tap a helper, then its job.',
          pairs: [
            { left: 'Calcium', leftArt: 'milk', right: 'Bones and teeth', rightArt: 'bone', why: 'Calcium helps build bones and teeth.' },
            { left: 'Iron', leftArt: 'lentils', right: 'Carrying oxygen', rightArt: 'oxygen', why: 'Iron helps make hemoglobin, which carries oxygen.' },
            { left: 'Vitamin C', leftArt: 'orange', right: 'Healing', rightArt: 'heart', why: 'Vitamin C helps heal wounds.' },
            { left: 'Vitamin A', leftArt: 'carrot', right: 'Seeing in low light', rightArt: 'eye', why: 'Vitamin A helps eyesight, especially in low light.' },
          ],
        },
        { kind: 'detect', title: 'Skin and healing helpers', prompt: 'Find every serving with lots of vitamin A or C.', jobs: ['skin'], foods: ['yellow-pepper', 'rice', 'carrot', 'chicken', 'strawberries', 'bread'], why: 'Yellow pepper, carrot and strawberries are full of vitamin A or C.' },
        { kind: 'compare', title: 'Which has more calcium?', prompt: 'Tofu or chicken?', foods: ['tofu', 'chicken'], nutrient: 'calcium', why: 'This tofu is made with calcium: 253.3 milligrams per half cup. Chicken has 12.8.' },
        {
          kind: 'choose',
          title: 'Can a food’s color tell you everything inside it?',
          choices: [
            { label: 'Yes, color tells all', art: 'strawberries', correct: false, why: 'Color is a fun clue, but white milk has calcium and green spinach has vitamin A.' },
            { label: 'No, it’s just a clue', art: 'magnifier', correct: true, why: 'Right! Facts about a food tell you more than its color.' },
          ],
        },
      ],
    },
  ],
};
