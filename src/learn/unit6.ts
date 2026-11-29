import { UNIT_THEMES } from '../brand/unitThemes';
import type { Unit } from './types';

/**
 * Unit 6: Meal Makers. Labels, serving sizes, %DV, balanced meals, cooking steps and respecting different needs.
 * Allergy content teaches that an allergen must be avoided entirely, including cross-contact, and that a
 * grown-up checks: it never suggests a child can make food safe by removing the allergen.
 */
export const UNIT_6: Unit = {
  id: 'meal',
  number: 6,
  title: 'Meal Makers',
  about: 'Reading labels, planning meals and cooking together.',
  color: UNIT_THEMES.meal.primary,
  deep: UNIT_THEMES.meal.deep,
  rewards: [
    { id: 'meal-chest', kind: 'chest', title: 'Halfway treat', after: 'meal-dv', sticker: { id: 'sticker-meal-halfway', art: 'book', label: 'Label reader' } },
    { id: 'meal-trophy', kind: 'trophy', title: 'Grand trophy', after: 'meal-final', sticker: { id: 'sticker-meal-trophy', art: 'trophy', label: 'Meal Maker' }, unlocks: ['cafe:unit6', 'grocery:unit6'] },
  ],
  lessons: [
    {
      id: 'meal-label',
      title: 'Reading a label',
      icon: 'book',
      objective: 'Find the serving size and nutrient amounts on a Nutrition Facts label built from USDA data; every amount is for one serving.',
      takeaway: 'Every amount on a label is for one serving.',
      learned: ['The serving size is at the top.', 'All amounts are for one serving.', 'Labels list fat, sodium, carbs, sugars, protein and more.'],
      sources: ['labelUse', 'usda'],
      screens: [
        {
          kind: 'label',
          title: 'A label for milk',
          prompt: 'Tap the glowing parts.',
          food: 'milk',
          spots: [
            { id: 'serving', text: 'The serving size. Every amount below is for this much.' },
            { id: 'calcium', text: 'Calcium: lots for bones and teeth.' },
            { id: 'totalSugars', text: 'Total sugars. In plain milk, it’s all natural milk sugar.' },
          ],
          guide: 'Built from USDA data for 1 cup of milk.',
        },
        {
          kind: 'choose',
          title: 'The amounts on a label are for…',
          choices: [
            { label: 'One serving', art: 'milk', correct: true, why: 'Yes. Every amount is for the serving size at the top.' },
            { label: 'The whole package', art: 'chest', correct: false, why: 'They’re for one serving. A package may hold several.' },
          ],
        },
        { kind: 'learn', title: 'Servings per container', body: 'Labels also say how many servings are in the package. A big bag may hold several servings.', art: 'potato-chips' },
        {
          kind: 'choose',
          title: 'Max eats a whole bag of chips. The bag holds 3 servings.',
          prompt: 'One serving has 149 milligrams of sodium. About how much did Max get?',
          concept: 'labels',
          choices: [
            { label: 'About 450 milligrams', art: 'potato-chips', correct: true, why: 'Yes. Three servings means three times every amount: about 448 milligrams.' },
            { label: '149 milligrams', art: 'label', correct: false, why: 'That’s for one serving. The whole bag is three servings.', mis: 'label-whole-package' },
            { label: '50 milligrams', art: 'magnifier', correct: false, why: 'Eating more servings means more, not less.' },
          ],
        },
      ],
    },
    {
      id: 'meal-serving',
      title: 'Serving sizes',
      icon: 'potato-chips',
      objective: 'Servings differ between foods; eating two servings doubles every amount.',
      takeaway: 'Eat two servings and you get twice as much of everything.',
      learned: ['Servings are different for each food.', 'Two servings means double the amounts.', 'A package can hold more than one serving.'],
      sources: ['labelUse', 'usda'],
      screens: [
        { kind: 'label', title: 'A label for chips', prompt: 'Tap the glowing parts.', food: 'potato-chips', spots: [{ id: 'serving', text: 'One serving is 1 ounce of chips.' }, { id: 'sodium', text: 'Sodium for one serving.' }], guide: 'Built from USDA data for 1 ounce of plain salted chips.' },
        { kind: 'learn', title: 'One serving of chips', body: 'This bag’s serving is 1 ounce of chips, with 149.4 milligrams of sodium. If you ate 2 ounces, you’d get 298.8 milligrams.', art: 'potato-chips' },
        {
          kind: 'choose',
          title: 'One tablespoon of peanut butter has 3.6 grams of protein.',
          prompt: 'How much is in 2 tablespoons?',
          choices: [
            { label: 'About 7 grams', art: 'peanut-butter', correct: true, why: 'Yes! Two servings, double the protein: 7.1 grams.' },
            { label: 'Still 3.6 grams', art: 'peanut-butter', correct: false, why: 'Twice as much food means twice the protein.' },
          ],
        },
        {
          kind: 'choose',
          title: 'A bag holds 3 servings.',
          prompt: 'If you eat the whole bag, how many servings is that?',
          choices: [
            { label: '3 servings', art: 'chest', correct: true, why: 'Right. Multiply each amount by 3.' },
            { label: '1 serving', art: 'potato-chips', correct: false, why: 'The whole bag is all 3 servings.' },
          ],
        },
      ],
    },
    {
      id: 'meal-dv',
      title: 'Percent Daily Value',
      icon: 'magnifier',
      objective: '%DV shows how much of a day’s amount one serving gives: 5% or less is low and 20% or more is high.',
      takeaway: '5% Daily Value or less is low. 20% or more is high.',
      learned: ['%DV compares one serving to a day’s amount.', '5% or less is low.', '20% or more is high.'],
      sources: ['labelUse', 'dailyValues', 'usda'],
      screens: [
        { kind: 'label', title: 'Find the %DV', prompt: 'Tap the glowing parts.', food: 'cheese', spots: [{ id: 'dv', text: '%DV shows how much of a day’s amount one serving gives.' }, { id: 'calcium', text: 'One ounce of cheese has 15% of the Daily Value for calcium.' }], guide: 'Built from USDA data for 1 ounce of cheddar.' },
        { kind: 'learn', title: 'The 5 and 20 rule', body: 'A quick guide: 5% Daily Value or less is low. 20% or more is high. Daily Values are general reference amounts for comparing foods, not goals for one person.', art: 'magnifier' },
        {
          kind: 'choose',
          title: 'Tiko’s cereal box says 10% Daily Value of iron.',
          speaker: 'tiko',
          claim: '“I have to reach exactly 100% of every Daily Value every day, or I’m doing it wrong.”',
          prompt: 'What is %DV really for?',
          concept: 'percent-dv',
          choices: [
            { label: 'Comparing foods', art: 'magnifier', correct: true, why: 'Right. %DV helps you compare foods: is this a little or a lot? It isn’t a personal target.' },
            { label: 'A daily score to hit', art: 'trophy', correct: false, why: 'Daily Values are general reference amounts, not a score or a personal goal.', mis: 'dv-is-a-target' },
          ],
        },
        {
          kind: 'choose',
          title: 'Milk has 21% of the Daily Value for calcium.',
          prompt: 'Is that low or high?',
          concept: 'percent-dv',
          choices: [
            { label: 'High', art: 'milk', correct: true, why: 'Yes. 21% is more than 20%.' },
            { label: 'Low', art: 'magnifier', correct: false, why: 'Low is 5% or less. 21% is high.' },
          ],
        },
        {
          kind: 'sort',
          title: 'Low or high?',
          prompt: 'Sort each %DV.',
          bins: [
            { id: 'low', label: 'Low (5% or less)', art: 'magnifier' },
            { id: 'high', label: 'High (20% or more)', art: 'star' },
          ],
          items: [
            { art: 'milk', label: 'Milk: calcium 21%', bins: ['high'], why: '21% is more than 20%, so it’s high.' },
            { art: 'apple', label: 'Apple: calcium 1%', bins: ['low'], why: '1% is low.' },
            { art: 'cheese', label: 'Cheese: saturated fat 27%', bins: ['high'], why: '27% is high.' },
            { art: 'water', label: 'Water: sodium 0%', bins: ['low'], why: 'Almost no sodium.' },
            { art: 'lentils', label: 'Lentils: fiber 28%', bins: ['high'], why: '28% is high.' },
          ],
        },
      ],
    },
    {
      id: 'meal-plate',
      title: 'Build a balanced plate',
      icon: 'group:vegetable',
      objective: 'Use the Kid’s Healthy Eating Plate (half vegetables and fruits, half grains and protein, dairy and water on the side) as a guide, not a rule.',
      takeaway: 'The plate is a guide for meals with many food groups.',
      learned: ['Half the plate: vegetables and fruits.', 'The other half: grains and protein.', 'Water is the drink of choice.'],
      sources: ['healthyPlate', 'groups'],
      screens: [
        { kind: 'learn', title: 'A guide, not a rule', body: 'Harvard’s Kid’s Healthy Eating Plate fills half the plate with vegetables and fruits, and shares the other half between grains and protein. Not every meal has to match.', art: 'group:vegetable+group:fruit+group:grain+group:protein' },
        {
          kind: 'sort',
          title: 'Which half of the plate?',
          prompt: 'Sort each food.',
          bins: [
            { id: 'produce', label: 'Vegetables and fruits half', art: 'group:vegetable' },
            { id: 'other', label: 'Grains and protein half', art: 'group:grain' },
          ],
          items: [
            { art: 'broccoli', label: 'Broccoli', bins: ['produce'], why: 'Broccoli is a vegetable.' },
            { art: 'rice', label: 'Rice', bins: ['other'], why: 'Rice is a grain.' },
            { art: 'apple', label: 'Apple', bins: ['produce'], why: 'Apples are fruit.' },
            { art: 'chicken', label: 'Chicken', bins: ['other'], why: 'Chicken is a protein food.' },
          ],
        },
        { kind: 'plate', title: 'Make a dinner plate', prompt: 'Use at least four food groups.', foods: ['broccoli', 'carrot', 'peas', 'corn', 'spinach', 'apple', 'watermelon', 'rice', 'quinoa', 'pasta', 'chicken', 'salmon', 'tofu', 'black-beans', 'milk', 'yogurt'], groups: 4 },
        {
          kind: 'choose',
          title: 'Which drink does the plate guide suggest most?',
          choices: [
            { label: 'Water', art: 'water', correct: true, why: 'Yes. Water is the drink of choice.' },
            { label: 'Cola', art: 'cola', correct: false, why: 'The guide suggests water most often.' },
          ],
        },
      ],
    },
    {
      id: 'meal-recipe',
      title: 'Cooking together',
      icon: 'pot',
      objective: 'Plan the safe steps of cooking with a grown-up: wash hands, wash produce, grown-up handles knives and heat, check meat with a thermometer.',
      takeaway: 'Cook with a grown-up, wash first, and check meat with a thermometer.',
      learned: ['Wash hands before cooking.', 'Grown-ups handle sharp knives and hot stoves.', 'Only a thermometer shows meat is cooked safely.'],
      sources: ['thermometer'],
      screens: [
        { kind: 'learn', title: 'Kitchen jobs', body: 'Kids can wash, stir, mix and build. Grown-ups handle sharp knives, hot stoves, and checking that meat is cooked.', art: 'pot+carrot' },
        {
          kind: 'choose',
          title: 'Which job is a great one for a kid helper?',
          concept: 'food-safety',
          choices: [
            { label: 'Rinsing the vegetables', art: 'carrot+water', correct: true, why: 'Yes. Rinsing is a great kid job.' },
            { label: 'Taking the pan out of the hot oven', art: 'pot', correct: false, why: 'Hot pans can burn. That’s a grown-up job.' },
            { label: 'Slicing with the sharp knife', art: 'thermometer', correct: false, why: 'Sharp knives are a grown-up job.' },
          ],
        },
        {
          kind: 'order',
          title: 'Chicken and veggie wraps',
          prompt: 'Tap the steps in order.',
          steps: [
            { art: 'water', label: 'Wash hands', text: 'Wash your hands with soap and water.' },
            { art: 'carrot+cucumber', label: 'Rinse the vegetables', text: 'Rinse vegetables under running water.' },
            { art: 'chicken', label: 'Grown-up cooks chicken', text: 'A grown-up cooks the chicken on the stove.' },
            { art: 'thermometer', label: 'Check 165°F', text: 'A thermometer shows the chicken reached 165°F.' },
            { art: 'tortilla', label: 'Build the wraps', text: 'Fill tortillas and enjoy!' },
          ],
        },
        { kind: 'learn', title: 'Games are not recipes', body: 'In our cooking game, a bar fills up to show food is done. Real kitchens are different: a grown-up checks meat with a food thermometer.', art: 'thermometer' },
      ],
    },
    {
      id: 'meal-needs',
      title: 'Different needs',
      icon: 'heart',
      objective: 'Some people avoid foods because of allergies, beliefs or tastes; an allergy means avoiding the food entirely, including cross-contact; respect differences and let a grown-up check.',
      takeaway: 'Respect what others can’t or don’t eat, and let grown-ups check for allergies.',
      learned: ['A food allergy means avoiding that food completely.', 'Even a tiny bit left behind can matter.', 'Ask, respect and let a grown-up check.'],
      sources: ['allergies'],
      screens: [
        { kind: 'learn', title: 'What is a food allergy?', body: 'With a food allergy, the body’s immune system treats a food as an invader. People with an allergy must avoid that food entirely.', art: 'heart' },
        {
          kind: 'choose',
          title: 'Jo is allergic to nuts. Can you pick the nuts off a cookie for Jo?',
          concept: 'different-needs',
          choices: [
            { label: 'No, ask a grown-up', art: 'heart', correct: true, why: 'Right. Tiny bits of nut can stay behind. A grown-up checks labels and keeps foods apart.' },
            { label: 'Yes, that makes it safe', art: 'cookie', correct: false, why: 'Picking nuts off doesn’t remove every bit. Jo must avoid it.', mis: 'pick-off-allergen' },
          ],
        },
        {
          kind: 'reveal',
          title: 'Reasons people skip foods',
          body: 'Tap each card.',
          cards: [
            { art: 'heart', label: 'Allergies', text: 'Their body reacts to a food.' },
            { art: 'book', label: 'Beliefs', text: 'Some families don’t eat certain foods because of their beliefs.' },
            { art: 'star', label: 'Tastes', text: 'Everybody likes different things!' },
          ],
        },
        {
          kind: 'choose',
          title: 'Your friend doesn’t eat meat. You’re sharing snacks.',
          prompt: 'Which could you offer? Pick every one.',
          multi: true,
          concept: 'different-needs',
          choices: [
            { label: 'Hummus and pita', art: 'hummus+pita', correct: true, why: 'Hummus is made from chickpeas, and pita from wheat. No meat.' },
            { label: 'Apple slices', art: 'apple', correct: true, why: 'Fruit has no meat.' },
            { label: 'Chicken wrap', art: 'chicken', correct: false, why: 'Chicken is meat. Respecting your friend means offering something else.' },
          ],
        },
      ],
    },
    {
      id: 'meal-final',
      title: 'Grand challenge',
      icon: 'trophy',
      objective: 'Review all six units: nutrients and their jobs, comparing real amounts, %DV and building a meal.',
      takeaway: 'You finished the whole adventure. You’re a Meal Maker!',
      learned: ['Food fuels and builds your body.', 'Real numbers help you compare.', 'Cook carefully, explore kindly and respect others.'],
      sources: ['labelUse', 'healthyPlate', 'allergies', 'thermometer', 'usda'],
      screens: [
        {
          kind: 'match',
          title: 'Match it up',
          prompt: 'Tap one on the left, then its match.',
          pairs: [
            { left: 'Calcium', leftArt: 'milk', right: 'Bones', rightArt: 'bone', why: 'Calcium builds bones.' },
            { left: 'Iron', leftArt: 'lentils', right: 'Oxygen', rightArt: 'oxygen', why: 'Iron helps carry oxygen.' },
            { left: 'Fiber', leftArt: 'apple', right: 'Moving food along', rightArt: 'tummy', why: 'Fiber keeps food moving.' },
            { left: 'Protein', leftArt: 'chicken', right: 'Building muscles', rightArt: 'muscle', why: 'Protein builds and repairs.' },
          ],
        },
        { kind: 'compare', title: 'Which has more vitamin C?', prompt: 'Strawberries or banana?', foods: ['strawberries', 'banana'], nutrient: 'vitaminC', why: 'A cup of strawberries has 89.4 milligrams. A banana has 10.3.' },
        {
          kind: 'choose',
          title: '20% Daily Value or more is…',
          choices: [
            { label: 'High', art: 'star', correct: true, why: 'Yes. 20% or more is high.' },
            { label: 'Low', art: 'magnifier', correct: false, why: '5% or less is low; 20% or more is high.' },
          ],
        },
        { kind: 'plate', title: 'Your final meal', prompt: 'Make any meal with three food groups or more.', foods: ['potato', 'broccoli', 'spinach', 'grapes', 'pineapple', 'pita', 'quinoa', 'edamame', 'egg', 'hummus', 'cheese', 'milk'], groups: 3 },
      ],
    },
  ],
};
