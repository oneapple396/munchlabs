import { UNIT_THEMES } from '../brand/unitThemes';
import type { Unit } from './types';

/**
 * Unit 5: Food Explorers. Curiosity about new foods, where food comes from and how cooking changes it.
 * Nobody is pushed to eat anything: exploring with any sense counts.
 */
export const UNIT_5: Unit = {
  id: 'explore',
  number: 5,
  title: 'Food Explorers',
  about: 'New foods, where food comes from and how cooking changes it.',
  color: UNIT_THEMES.explore.primary,
  deep: UNIT_THEMES.explore.deep,
  rewards: [
    { id: 'explore-chest', kind: 'chest', title: 'Halfway treat', after: 'explore-origin', sticker: { id: 'sticker-explore-halfway', art: 'tree', label: 'Trail finder' } },
    { id: 'explore-trophy', kind: 'trophy', title: 'Unit 5 trophy', after: 'explore-challenge', sticker: { id: 'sticker-explore-trophy', art: 'trophy', label: 'Explorer trophy' }, unlocks: ['grocery:unit5'] },
  ],
  lessons: [
    {
      id: 'explore-senses',
      title: 'How flavor works',
      icon: 'eye',
      objective: 'Taste cells in taste buds detect five basic tastes and send signals by nerves to the brain; much of flavor comes from aromas reaching the nose from the back of the mouth; the brain combines taste, smell, texture and temperature; people sense tastes differently, so preferences differ; exploring a food never requires eating it.',
      takeaway: 'Flavor is taste plus smell plus touch, put together by your brain, and everyone’s senses are a little different.',
      learned: ['Taste cells detect sweet, salty, sour, bitter and umami.', 'Much of flavor comes from smell.', 'People sense tastes differently, so it’s fine to like different foods.'],
      sources: ['taste', 'smell', 'tongue', 'newFoods'],
      screens: [
        {
          kind: 'choose',
          predict: true,
          title: 'Where does most of a strawberry’s flavor come from?',
          concept: 'flavor',
          choices: [
            { label: 'Just my tongue', art: 'mouth', correct: false, why: 'Your tongue is part of it.', mis: 'flavor-tongue-only' },
            { label: 'My tongue and my nose', art: 'mouth+strawberries', correct: true, why: 'Yes!' },
          ],
          reveal: 'Your tongue senses the sweetness, but the “strawberry” part comes from smell. Try it on the next screen.',
        },
        {
          kind: 'flavor',
          title: 'Pinch your nose',
          prompt: 'Tap the button to block the nose, then let go. Watch what reaches the brain.',
          food: 'strawberries',
          taste: 'sweet, a little sour',
          aroma: 'strawberry',
          open: 'Flavor: strawberry!',
          blocked: 'Flavor: just sweet and a little sour',
        },
        {
          kind: 'steps',
          title: 'How you taste',
          steps: [
            { art: 'mouth', title: 'Taste buds', text: 'Your tongue is covered with taste buds. Each one holds taste cells.' },
            { art: 'grapes+pretzels', title: 'Five basic tastes', text: 'Taste cells detect sweet, salty, sour, bitter and umami, a savory taste.' },
            { art: 'brain', title: 'Signals to the brain', text: 'Taste nerves carry signals to your brain.' },
            { art: 'nose', title: 'Smell joins in', text: 'Chewing releases aromas that travel up the back of your mouth into your nose.' },
            { art: 'popcorn+water', title: 'Touch and temperature', text: 'Crunchy or creamy, cold or warm: your brain adds these too. Together they make flavor.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Momo read an old book about tongues.',
          speaker: 'momo',
          claim: '“The tip of your tongue tastes sweet and the back tastes bitter. Each part tastes one thing.”',
          prompt: 'Is that right?',
          concept: 'flavor',
          choices: [
            { label: 'No, every part senses every taste', art: 'mouth', correct: true, why: 'Right. That tongue map is a myth. Taste cells for each taste are spread all over the tongue.' },
            { label: 'Yes, each part has one taste', art: 'book', correct: false, why: 'Scientists found taste cells for every taste all over the tongue.', mis: 'tongue-map' },
          ],
        },
        {
          kind: 'choose',
          title: 'Kai has a cold and a stuffy nose. Lunch tastes bland.',
          prompt: 'Why?',
          concept: 'flavor',
          choices: [
            { label: 'The aromas can’t reach Kai’s nose', art: 'nose', correct: true, why: 'Yes. Without smell, foods taste bland.' },
            { label: 'Colds turn off taste buds', art: 'mouth', correct: false, why: 'Kai can still taste sweet and salty. Smell is what’s missing.', mis: 'flavor-tongue-only' },
            { label: 'The lunch changed', art: 'bread', correct: false, why: 'The food is the same. Kai’s smell is blocked.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Bitter greens taste strong to Alex but mild to Alex’s dad.',
          prompt: 'What’s the best explanation?',
          concept: 'flavor',
          choices: [
            { label: 'People sense tastes differently', art: 'brain', correct: true, why: 'Right. Small differences in our bodies change how strong tastes seem, and some foods taste stronger to kids.' },
            { label: 'Alex is being picky', art: 'mouth', correct: false, why: 'Tasting things more strongly is real, not pickiness.' },
            { label: 'The greens are different', art: 'spinach', correct: false, why: 'Same greens. Their senses are different.' },
          ],
        },
        { kind: 'learn', title: 'Exploring is your choice', body: 'You can explore a new food by looking, smelling and touching. Tasting is up to you, and some foods may take a few tries to like. Never taste a food you’re allergic to or that your family doesn’t eat.', art: 'eye+strawberries' },
      ],
    },
    {
      id: 'explore-texture',
      title: 'Crunchy, creamy, juicy',
      icon: 'watermelon',
      objective: 'Describe foods by texture and link juiciness to water content measured by USDA.',
      takeaway: 'Juicy foods are full of water; crunchy dry snacks have very little.',
      learned: ['Foods have different textures.', 'Watermelon is about 91% water.', 'Crunchy almonds and popcorn have very little water.'],
      sources: ['water', 'usda'],
      screens: [
        { kind: 'learn', title: 'What is texture?', body: 'Texture is how food feels: crunchy, creamy, chewy or juicy. Juicy foods hold lots of water.', art: 'popcorn+yogurt+watermelon' },
        {
          kind: 'sort',
          title: 'How does it feel?',
          prompt: 'Sort by texture.',
          bins: [
            { id: 'crunchy', label: 'Crunchy', art: 'popcorn' },
            { id: 'creamy', label: 'Creamy', art: 'yogurt' },
            { id: 'juicy', label: 'Juicy', art: 'watermelon' },
          ],
          items: [
            { art: 'cucumber', label: 'Cucumber', bins: ['crunchy', 'juicy'], why: 'Cucumber is crunchy and juicy!' },
            { art: 'hummus', label: 'Hummus', bins: ['creamy'], why: 'Hummus is smooth and creamy.' },
            { art: 'pineapple', label: 'Pineapple', bins: ['juicy'], why: 'Pineapple drips with juice.' },
            { art: 'almonds', label: 'Almonds', bins: ['crunchy'], why: 'Almonds crunch.' },
            { art: 'avocado', label: 'Avocado', bins: ['creamy'], why: 'Ripe avocado is soft and creamy.' },
            { art: 'pretzels', label: 'Pretzels', bins: ['crunchy'], why: 'Pretzels crunch.' },
          ],
        },
        { kind: 'chart', title: 'Water in 100 grams', prompt: 'Which food is the juiciest?', nutrient: 'water', basis: '100g', foods: ['popcorn', 'almonds', 'pineapple', 'watermelon'], guess: 'Tap your guess.', why: 'Watermelon is about 91% water by weight. Popcorn and almonds have very little.' },
        { kind: 'compare', title: 'Which holds more water?', prompt: 'A cup of watermelon or 3 cups of popcorn?', foods: ['watermelon', 'popcorn'], nutrient: 'water', why: 'The cup of watermelon holds 139 grams of water. The popcorn holds less than 1 gram.' },
      ],
    },
    {
      id: 'explore-cooking',
      title: 'Cooking changes food',
      icon: 'pot',
      objective: 'Heat changes texture and color; cooking can lower vitamin C; a food thermometer, not color, shows when meat is cooked safely.',
      takeaway: 'Cooking changes food, and only a thermometer tells you meat is cooked safely.',
      learned: ['Heat makes foods softer or firmer.', 'Cooking can lower vitamin C.', 'Grown-ups use a thermometer to check meat; color can’t tell you.'],
      sources: ['vitaminC', 'thermometer'],
      screens: [
        {
          kind: 'reveal',
          title: 'Before and after',
          body: 'Tap each card.',
          cards: [
            { art: 'carrot', label: 'Carrot', text: 'Raw carrots crunch. Cooked carrots turn soft.' },
            { art: 'egg', label: 'Egg', text: 'A raw egg is runny. Heat makes it firm.' },
            { art: 'bread', label: 'Bread', text: 'Toasting turns bread brown and crisp.' },
          ],
        },
        { kind: 'learn', title: 'Heat and vitamin C', body: 'Cooking and long storage can lower the vitamin C in foods.', art: 'broccoli+pot' },
        {
          kind: 'choose',
          title: 'Which broccoli may have more vitamin C?',
          choices: [
            { label: 'Fresh and raw', art: 'broccoli', correct: true, why: 'Right. Cooking and long storage can lower vitamin C.' },
            { label: 'Cooked a long time', art: 'pot', correct: false, why: 'Cooking can lower vitamin C, so the raw broccoli may have more.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Dad’s chicken looks white all the way through.',
          speaker: 'bo',
          claim: '“It’s white inside, so it’s definitely cooked safely.”',
          prompt: 'What does a careful cook do?',
          concept: 'food-safety',
          choices: [
            { label: 'Check it with a food thermometer', art: 'thermometer', correct: true, why: 'Yes. Experts say a thermometer is the only way to tell. Chicken must reach 165°F.' },
            { label: 'Look for white meat inside', art: 'chicken', correct: false, why: 'Color and texture can’t tell you. A thermometer can.', mis: 'color-means-cooked' },
          ],
        },
      ],
    },
    {
      id: 'explore-origin',
      title: 'Where food comes from',
      icon: 'tree',
      objective: 'Trace foods back to plants and animals: wheat to flour to bread, cows to milk, hens to eggs, trees to apples, soybeans to tofu.',
      takeaway: 'Every food starts with a plant or an animal.',
      learned: ['Bread starts as wheat.', 'Tofu starts as soybeans.', 'Milk comes from cows, and eggs from hens.'],
      sources: ['groups', 'pasteurize', 'tofu'],
      screens: [
        {
          kind: 'origin',
          title: 'Follow the trail',
          prompt: 'Pick a food to see where it comes from.',
          need: 3,
          trails: [
            { food: 'bread', steps: [{ art: 'wheat', label: 'Wheat', text: 'Wheat grows in fields.' }, { art: 'mill', label: 'Mill', text: 'A mill grinds the grain into flour.' }, { art: 'bread', label: 'Bread', text: 'Bakers mix flour, water and yeast and bake it.' }] },
            { food: 'milk', steps: [{ art: 'cow', label: 'Cow', text: 'Dairy cows make milk.' }, { art: 'milk', label: 'Milk', text: 'The milk is cooled, heated to make it safe, and bottled.' }] },
            { food: 'egg', steps: [{ art: 'hen', label: 'Hen', text: 'Hens lay eggs.' }, { art: 'egg', label: 'Egg', text: 'Eggs are washed and packed.' }] },
            { food: 'apple', steps: [{ art: 'tree', label: 'Apple tree', text: 'Apples grow on trees.' }, { art: 'apple', label: 'Apple', text: 'They’re picked when ripe.' }] },
            { food: 'tofu', steps: [{ art: 'plant', label: 'Soybean plant', text: 'Soybeans grow in pods.' }, { art: 'pot', label: 'Soy milk', text: 'Soaked soybeans are ground and cooked into soy milk.' }, { art: 'tofu', label: 'Tofu', text: 'The soy milk is set into blocks of tofu.' }] },
          ],
        },
        { kind: 'learn', title: 'Farm to table', body: 'Farms grow plants and raise animals. Mills, dairies and kitchens turn them into the foods we eat.', art: 'wheat+cow+tree' },
        {
          kind: 'choose',
          title: 'Which food started as a plant?',
          choices: [
            { label: 'Pasta', art: 'pasta', correct: true, why: 'Yes! Pasta is made from wheat.' },
            { label: 'Egg', art: 'egg', correct: false, why: 'Eggs come from hens. Pasta started as wheat.' },
          ],
        },
        {
          kind: 'sort',
          title: 'Plant or animal?',
          prompt: 'Where did each food start?',
          bins: [
            { id: 'plant', label: 'A plant', art: 'plant' },
            { id: 'animal', label: 'An animal', art: 'cow' },
          ],
          items: [
            { art: 'pasta', label: 'Pasta', bins: ['plant'], why: 'Pasta is made from wheat flour.' },
            { art: 'cheese', label: 'Cheese', bins: ['animal'], why: 'Cheese is made from milk.' },
            { art: 'popcorn', label: 'Popcorn', bins: ['plant'], why: 'Popcorn is a kind of corn.' },
            { art: 'yogurt', label: 'Yogurt', bins: ['animal'], why: 'Yogurt is made from milk.' },
            { art: 'hummus', label: 'Hummus', bins: ['plant'], why: 'Hummus is made from chickpeas.' },
          ],
        },
      ],
    },
    {
      id: 'explore-many',
      title: 'One food, many dishes',
      icon: 'corn',
      objective: 'One ingredient becomes many foods: wheat, corn, soybeans, milk and potatoes.',
      takeaway: 'One plant or animal food can become lots of different dishes.',
      learned: ['Wheat becomes bread, pasta and pita.', 'Soybeans become tofu, edamame and soy drink.', 'Corn becomes tortillas and popcorn.'],
      sources: ['groups', 'pasteurize', 'tofu'],
      screens: [
        { kind: 'learn', title: 'One food, many forms', body: 'One crop or one animal food can become lots of different dishes.', art: 'wheat+bread+pasta' },
        {
          kind: 'match',
          title: 'What was it made from?',
          prompt: 'Tap a food, then where it started.',
          pairs: [
            { left: 'Pita', leftArt: 'pita', right: 'Wheat', rightArt: 'wheat', why: 'Pita bread is made from wheat flour.' },
            { left: 'Tofu', leftArt: 'tofu', right: 'Soybeans', rightArt: 'edamame', why: 'Tofu is made from soybeans.' },
            { left: 'Corn tortilla', leftArt: 'tortilla', right: 'Corn', rightArt: 'corn', why: 'Corn tortillas are made from corn.' },
            { left: 'Yogurt', leftArt: 'yogurt', right: 'Milk', rightArt: 'milk', why: 'Yogurt is made from milk.' },
          ],
        },
        {
          kind: 'reveal',
          title: 'Potato’s many forms',
          body: 'Tap each card.',
          cards: [
            { art: 'potato', label: 'Baked', text: 'A whole potato, baked in its skin.' },
            { art: 'french-fries', label: 'Fries', text: 'Cut into sticks and cooked in oil or an oven.' },
            { art: 'potato-chips', label: 'Chips', text: 'Sliced very finely and fried until crisp.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Which one is not made from milk?',
          choices: [
            { label: 'Tofu', art: 'tofu', correct: true, why: 'Right! Tofu is made from soybeans.' },
            { label: 'Cheese', art: 'cheese', correct: false, why: 'Cheese is made from milk. Tofu is made from soybeans.' },
            { label: 'Yogurt', art: 'yogurt', correct: false, why: 'Yogurt is made from milk. Tofu is made from soybeans.' },
          ],
        },
      ],
    },
    {
      id: 'explore-world',
      title: 'Meals around the world',
      icon: 'sushi',
      objective: 'Foods have home places and travel the world; every food culture is worth exploring.',
      takeaway: 'Foods come from all over the world, and every one has a story.',
      learned: ['Sushi comes from Japan.', 'Tacos come from Mexico.', 'Pizza comes from Italy.'],
      sources: ['newFoods'],
      screens: [
        { kind: 'learn', title: 'Foods travel', body: 'Today, people around the world cook foods that started far away. Trying a dish from another place is a way to explore.', art: 'sushi+taco+pizza' },
        {
          kind: 'reveal',
          title: 'What’s in it?',
          body: 'Tap each card.',
          cards: [
            { art: 'sushi', label: 'Sushi', text: 'Rice seasoned with vinegar, rolled or topped with fish or vegetables.' },
            { art: 'taco', label: 'Taco', text: 'A tortilla folded around a filling.' },
            { art: 'hummus', label: 'Hummus', text: 'A dip made from chickpeas.' },
          ],
        },
        {
          kind: 'match',
          title: 'Where did it start?',
          prompt: 'Tap a food, then its home place.',
          pairs: [
            { left: 'Sushi', leftArt: 'sushi', right: 'Japan', why: 'Sushi comes from Japan.' },
            { left: 'Taco', leftArt: 'taco', right: 'Mexico', why: 'Tacos come from Mexico.' },
            { left: 'Pizza', leftArt: 'pizza', right: 'Italy', why: 'Pizza comes from Italy.' },
          ],
        },
        {
          kind: 'choose',
          title: 'A friend brings a lunch you’ve never seen.',
          prompt: 'What could you do? Pick every one.',
          multi: true,
          choices: [
            { label: 'Ask what it’s called', art: 'magnifier', correct: true, why: 'Being curious is kind, and you learn something.' },
            { label: 'Notice how it smells and looks', art: 'eye', correct: true, why: 'Looking and smelling are real ways to explore.' },
            { label: 'Take a bite without asking', art: 'mouth', correct: false, why: 'Always ask first. It’s their lunch, and you need to know what’s in it.' },
          ],
        },
      ],
    },
    {
      id: 'explore-challenge',
      title: 'Explorer challenge',
      icon: 'trophy',
      objective: 'Review Unit 5: senses, texture and water, cooking changes, food origins.',
      takeaway: 'You’re a food explorer: curious, kind and careful.',
      learned: ['Explore with every sense.', 'Cooking changes food.', 'Every food starts with a plant or an animal.'],
      sources: ['newFoods', 'thermometer', 'water', 'usda'],
      screens: [
        {
          kind: 'order',
          title: 'From field to sandwich',
          prompt: 'Tap the steps in order.',
          steps: [
            { art: 'wheat', label: 'Wheat grows', text: 'Wheat grows in a field.' },
            { art: 'mill', label: 'Ground into flour', text: 'A mill grinds the grain.' },
            { art: 'bread', label: 'Baked into bread', text: 'Bakers make bread.' },
          ],
        },
        { kind: 'compare', title: 'Which holds more water?', prompt: 'A cup of cucumber or an ounce of pretzels?', foods: ['cucumber', 'pretzels'], nutrient: 'water', why: 'The cup of cucumber holds 99 grams of water. The pretzels hold less than 1 gram.' },
        {
          kind: 'choose',
          title: 'What counts as exploring a new food?',
          prompt: 'Pick every one.',
          multi: true,
          choices: [
            { label: 'Smelling it', art: 'pineapple', correct: true, why: 'Yes! Every sense counts.' },
            { label: 'Looking closely', art: 'eye', correct: true, why: 'Yes! Looking counts too.' },
            { label: 'Eating it even if you don’t want to', art: 'mouth', correct: false, why: 'Exploring never means you have to eat it. Looking and smelling count.' },
          ],
        },
        {
          kind: 'choose',
          title: 'Which tells you chicken is cooked safely?',
          concept: 'food-safety',
          choices: [
            { label: 'A food thermometer', art: 'thermometer', correct: true, why: 'Right! 165°F for chicken.' },
            { label: 'A timer going off', art: 'clock', correct: false, why: 'A timer helps you remember, but only a thermometer checks the inside.', mis: 'color-means-cooked' },
          ],
        },
      ],
    },
  ],
};
