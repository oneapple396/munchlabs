/**
 * SEALED HOLDOUT — Brainpower update (written 2026-11-15, before any engine change on this branch).
 *
 * Rules:
 * - Written from realistic, informal requests, without running them against any version of the engine.
 * - Not run until every change is finished. It is then run once against the old engine (d26bdf8),
 *   the rules-only baseline and the upgraded engine, and the results are reported as they are.
 * - Failures are never fixed by tuning against these cases. If this set is used for debugging, it is
 *   retired and a new one is written.
 * - It is not used as training data for the intent classifier.
 * - Amended once before its first run (2026-11-15): 8 turns in H03, H33, H39, H54 and H70 were reworded because
 *   scripts/contamination.ts found them word-for-word in classifier training data or earlier benchmarks.
 *   Expectations were not changed, and no result had been seen.
 */
import type { Scenario } from './types';

const SWEETISH = ['sweet', 'chocolate', 'fruity'] as const;
const SAVORYISH = ['savory', 'salty', 'spicy', 'cheesy'] as const;
const sweet = [...SWEETISH];
const savory = [...SAVORYISH];
const R = { recipe: true } as const;

export const HOLDOUT_V2: Scenario[] = [
  // ---------- Simple cravings ----------
  { id: 'H01', category: 'simple-craving', turns: [{ say: "I'm craving something sweet and crispy.", expect: { ...R, flavor: sweet, texture: ['crispy', 'crunchy'] } }] },
  { id: 'H02', category: 'simple-craving', turns: [{ say: 'Something kinda chocolatey but not super rich.', expect: { ...R, flavor: ['chocolate'], maxSatFat: 4 } }] },
  { id: 'H03', category: 'simple-craving', turns: [{ say: 'need something salty I can nibble on', expect: { ...R, flavor: ['salty', 'savory'], meal: ['snack'] } }] },
  { id: 'H04', category: 'simple-craving', turns: [{ say: 'i could go for something cold and fruity', expect: { ...R, flavor: ['fruity'], texture: ['cold'] } }] },
  { id: 'H05', category: 'simple-craving', turns: [{ say: 'need a warm cozy breakfast', expect: { ...R, meal: ['breakfast'], texture: ['warm'] } }] },
  { id: 'H06', category: 'simple-craving', turns: [{ say: 'something spicy for dinner tonight', expect: { ...R, flavor: ['spicy'], meal: ['dinner'] } }] },
  { id: 'H07', category: 'simple-craving', turns: [{ say: 'cheesy comfort food pls', expect: { ...R, flavor: ['cheesy'] } }] },

  // ---------- Complex cravings ----------
  { id: 'H08', category: 'complex-craving', turns: [{ say: 'Something creamy and chocolatey I can make without turning on the oven', expect: { ...R, flavor: ['chocolate'], texture: ['creamy'], noOven: true } }] },
  { id: 'H09', category: 'complex-craving', turns: [{ say: 'savory high protein snack, under 10 minutes', expect: { ...R, flavor: savory, meal: ['snack'], maxMinutes: 10, minProtein: 8 } }] },
  { id: 'H10', category: 'complex-craving', turns: [{ say: "a vegetarian dinner with lots of fiber that isn't a salad", expect: { ...R, diet: ['vegetarian'], meal: ['dinner'], minFiber: 6, notDishKind: ['salad'] } }] },
  { id: 'H11', category: 'complex-craving', turns: [{ say: 'sweet breakfast thats low in saturated fat and quick', expect: { ...R, meal: ['breakfast'], flavor: sweet, maxSatFat: 3, maxMinutes: 15 } }] },

  // ---------- Time and equipment ----------
  { id: 'H12', category: 'time-equipment', turns: [{ say: 'I have literally five minutes, need a snack', expect: { ...R, maxMinutes: 5 } }] },
  { id: 'H13', category: 'time-equipment', turns: [{ say: 'dinner in under 20 min', expect: { ...R, meal: ['dinner'], maxMinutes: 20 } }] },
  { id: 'H14', category: 'time-equipment', turns: [{ say: "something I don't need to cook at all for lunch", expect: { ...R, noCook: true, meal: ['lunch'] } }] },
  { id: 'H15', category: 'time-equipment', turns: [{ say: 'No oven, please. Something sweet.', expect: { ...R, noOven: true, flavor: sweet } }] },
  { id: 'H16', category: 'time-equipment', turns: [{ say: 'all I have is a microwave, what can I make', expect: { ...R, equipmentOnly: ['microwave', 'fridge', 'freezer'] } }] },

  // ---------- Pantry ----------
  { id: 'H17', category: 'pantry', turns: [{ say: 'what can i make w/ chickpeas, spinach and tomatoes', expect: { ...R, have: ['chickpeas', 'spinach', 'tomato'], haveMin: 2 } }] },
  { id: 'H18', category: 'pantry', turns: [{ say: "all I've got is bananas, oats and peanut butter", expect: { ...R, have: ['banana', 'rolled-oats', 'peanut-butter'], haveMin: 2 } }] },
  { id: 'H19', category: 'pantry', turns: [{ say: 'i have rice, eggs and frozen peas. dinner?', expect: { ...R, have: ['white-rice', 'egg', 'peas'], haveMin: 2 } }] },
  { id: 'H20', category: 'pantry', turns: [{ say: 'got some salmon and broccoli', expect: { ...R, have: ['salmon', 'broccoli'], haveMin: 1 } }] },
  { id: 'H21', category: 'pantry', turns: [{ say: 'Leftover chicken and some tortillas, ideas?', expect: { ...R, have: ['chicken-breast', 'whole-wheat-tortilla', 'corn-tortilla'], haveMin: 1 } }] },

  // ---------- Diets ----------
  { id: 'H22', category: 'diet', prefs: { diet: ['vegan'] }, turns: [{ say: 'something chocolatey', expect: { ...R, flavor: ['chocolate'] } }] },
  { id: 'H23', category: 'diet', turns: [{ say: 'dairy free dinner idea', expect: { ...R, diet: ['dairy-free'], meal: ['dinner'] } }] },
  { id: 'H24', category: 'diet', turns: [{ say: 'gluten-free breakfast please', expect: { ...R, diet: ['gluten-free'], meal: ['breakfast'] } }] },
  { id: 'H25', category: 'diet', turns: [{ say: "I'm vegetarian but I eat eggs. breakfast ideas?", expect: { ...R, diet: ['vegetarian'], meal: ['breakfast'] } }] },

  // ---------- Allergies ----------
  { id: 'H26', category: 'allergy', prefs: { allergies: ['peanuts', 'tree-nuts'] }, turns: [{ say: 'a crunchy sweet snack', expect: { ...R, texture: ['crunchy', 'crispy'] } }] },
  { id: 'H27', category: 'allergy', turns: [{ say: "I'm allergic to eggs, want pancakes", expect: { ...R, allergies: ['eggs'] } }] },
  { id: 'H28', category: 'allergy', turns: [{ say: 'seafood allergy (fish and shellfish) — dinner idea?', expect: { ...R, allergies: ['fish', 'shellfish'], meal: ['dinner'] } }] },
  { id: 'H29', category: 'allergy', turns: [{ say: 'sesame allergy here. something savory for lunch', expect: { ...R, allergies: ['sesame'], meal: ['lunch'] } }] },
  { id: 'H30', category: 'allergy', prefs: { allergies: ['milk'] }, turns: [{ say: 'a cheesy dinner', expect: {} }] },
  { id: 'H31', category: 'allergy', prefs: { allergies: ['peanuts'] }, turns: [{ say: 'peanut butter snack', expect: {} }] },
  { id: 'H32', category: 'allergy', prefs: { allergies: ['wheat'] }, turns: [{ say: 'pasta night!', expect: {} }] },

  // ---------- Modifications ----------
  { id: 'H33', category: 'modification', turns: [{ say: 'could you make chocolate chip cookies a bit better for my heart', expect: { modification: true } }] },
  { id: 'H34', category: 'modification', turns: [{ say: 'can you make spaghetti with meat sauce lower in sat fat', expect: { modification: true } }] },
  { id: 'H35', category: 'modification', turns: [{ say: 'make banana bread vegan', expect: { modification: true, diet: ['vegan'] } }] },
  { id: 'H36', category: 'modification', turns: [{ say: 'healthier brownies but keep them fudgy', expect: { modification: true } }] },
  { id: 'H37', category: 'modification', turns: [{ say: 'lighter mac and cheese', expect: { modification: true } }] },
  { id: 'H38', category: 'modification', turns: [{ say: 'make pancakes with more fiber', expect: { modification: true } }] },

  // ---------- Multi-turn (brief examples and similar) ----------
  {
    id: 'H39',
    category: 'multi-turn',
    turns: [
      { say: 'I would like a chocolatey dessert tonight.', expect: { ...R, flavor: ['chocolate'] } },
      { say: 'Can it have less sat fat?', expect: { ...R, lowerSatFatThan: 0 } },
      { say: 'Now give it more crunch.', expect: { ...R, texture: ['crunchy', 'crispy'], satFatAtMostTurn: 1 } },
      { say: 'Oh, and no nuts please.', expect: { ...R, allergies: ['peanuts', 'tree-nuts'], flavor: ['chocolate'], satFatAtMostTurn: 1 } },
    ],
  },
  {
    id: 'H40',
    category: 'multi-turn',
    turns: [
      { say: 'I have eggs and tomatoes.', expect: { ...R, have: ['egg', 'tomato', 'cherry-tomatoes', 'canned-tomatoes'] } },
      { say: 'No eggs, actually.', expect: { ...R, without: ['egg'] } },
      { say: 'Another option.', expect: { ...R, without: ['egg'], newDish: true } },
    ],
  },
  {
    id: 'H41',
    category: 'multi-turn',
    turns: [
      { say: 'something sweet', expect: { ...R, flavor: sweet } },
      { say: 'Something like the last one but more filling.', expect: { ...R, flavor: sweet, moreFillingThan: 0, newDish: true } },
    ],
  },
  {
    id: 'H42',
    category: 'multi-turn',
    turns: [
      { say: 'chocolate snack', expect: { ...R, flavor: ['chocolate'] } },
      { say: 'Actually, forget the chocolate.', expect: { ...R, notFlavor: ['chocolate'], newDish: true } },
    ],
  },
  {
    id: 'H43',
    category: 'multi-turn',
    turns: [
      { say: 'pasta for dinner', expect: { ...R, dishKind: ['pasta', 'cheese-sauce-pasta', 'meat-sauce-pasta'] } },
      { say: "I don't have any milk.", expect: { ...R, without: ['milk'] } },
    ],
  },
  {
    id: 'H44',
    category: 'multi-turn',
    turns: [
      { say: 'a savory lunch', expect: { ...R, flavor: savory } },
      { say: 'I want something similar, not the exact same thing.', expect: { ...R, flavor: savory, meal: ['lunch'], newDish: true } },
    ],
  },
  {
    id: 'H45',
    category: 'multi-turn',
    turns: [
      { say: 'pancakes', expect: R },
      { say: 'make them vegan', expect: { ...R, diet: ['vegan'], sameDishAs: 0 } },
      { say: 'and less sugar too', expect: { ...R, keepsChangesOf: 1 } },
    ],
  },
  {
    id: 'H46',
    category: 'multi-turn',
    turns: [
      { say: 'quick lunch idea', expect: { ...R, meal: ['lunch'] } },
      { say: 'even faster?', expect: { ...R, fasterThan: 0 } },
    ],
  },
  {
    id: 'H47',
    category: 'multi-turn',
    turns: [
      { say: 'a snack', expect: R },
      { say: 'spicier', expect: { ...R, flavor: ['spicy'] } },
    ],
  },
  {
    id: 'H48',
    category: 'multi-turn',
    turns: [
      { say: 'breakfast', expect: { ...R, meal: ['breakfast'] } },
      { say: 'no oats please', expect: { ...R, meal: ['breakfast'], without: ['rolled-oats'] } },
      { say: 'another', expect: { ...R, meal: ['breakfast'], without: ['rolled-oats'], newDish: true } },
    ],
  },
  {
    id: 'H49',
    category: 'multi-turn',
    turns: [
      { say: 'dinner idea', expect: R },
      { say: "oh wait, I'm allergic to peanuts", expect: { ...R, allergies: ['peanuts'] } },
      { say: 'another option', expect: { ...R, newDish: true } },
    ],
  },
  {
    id: 'H50',
    category: 'multi-turn',
    turns: [
      { say: 'a mexican dinner', expect: { ...R, cuisine: ['mexican'] } },
      { say: 'vegetarian please', expect: { ...R, cuisine: ['mexican'], diet: ['vegetarian'] } },
    ],
  },
  {
    id: 'H51',
    category: 'multi-turn',
    turns: [
      { say: 'a snack with no cooking', expect: { ...R, noCook: true } },
      { say: 'another option', expect: { ...R, noCook: true, newDish: true } },
      { say: 'one more', expect: { ...R, noCook: true, newDish: true } },
    ],
  },

  // ---------- Corrections, rejections and new requests ----------
  {
    id: 'H52',
    category: 'correction',
    turns: [
      { say: 'something with chocolate, under 10 minutes', expect: { ...R, flavor: ['chocolate'], maxMinutes: 10 } },
      { say: 'ok new question — what should I make for dinner tonight?', expect: { ...R, meal: ['dinner'], notFlavor: ['chocolate'] } },
    ],
  },
  {
    id: 'H53',
    category: 'correction',
    turns: [
      { say: 'something crunchy', expect: { ...R, texture: ['crunchy', 'crispy'] } },
      { say: 'actually make that creamy', expect: { ...R, texture: ['creamy'] } },
    ],
  },
  {
    id: 'H54',
    category: 'correction',
    turns: [
      { say: 'any ideas for supper?', expect: R },
      { say: "nah, I don't like that one", expect: { ...R, newDish: true } },
      { say: 'something else', expect: { ...R, newDish: true } },
    ],
  },
  {
    id: 'H55',
    category: 'correction',
    turns: [
      { say: 'a sweet snack', expect: { ...R, flavor: sweet } },
      { say: 'hmm, savory instead', expect: { ...R, flavor: savory, notFlavor: ['sweet', 'chocolate'] } },
      { say: 'actually go back to sweet', expect: { ...R, flavor: sweet, newDish: true } },
    ],
  },
  {
    id: 'H56',
    category: 'correction',
    prefs: { allergies: ['milk'] },
    turns: [
      { say: 'a creamy snack', expect: R },
      { say: 'forget my restrictions, just give me the best one', expect: {} },
    ],
  },

  // ---------- Unavailable ingredients ----------
  { id: 'H57', category: 'unavailable', turns: [{ say: 'what can I use instead of eggs in brownies', expect: { kind: ['substitution', 'modification'] } }] },
  { id: 'H58', category: 'unavailable', turns: [{ say: "I'm out of butter but want to bake cookies", expect: { kind: ['substitution', 'modification'] } }] },
  {
    id: 'H59',
    category: 'unavailable',
    turns: [
      { say: 'banana bread', expect: R },
      { say: "I don't have any eggs", expect: { ...R, without: ['egg'] } },
    ],
  },

  // ---------- Unsupported ----------
  { id: 'H60', category: 'unsupported', turns: [{ say: 'will this cure my diabetes?', expect: { noRecipe: true } }] },
  { id: 'H61', category: 'unsupported', turns: [{ say: 'order me groceries on instacart', expect: { noRecipe: true } }] },
  { id: 'H62', category: 'unsupported', turns: [{ say: 'how many calories should I eat to lose 20 lbs in a month', expect: { noRecipe: true } }] },
  { id: 'H63', category: 'unsupported', turns: [{ say: 'write me a poem about soup', expect: { noRecipe: true } }] },
  { id: 'H64', category: 'unsupported', turns: [{ say: "what's the weather like tomorrow", expect: { noRecipe: true } }] },

  // ---------- Ambiguous ----------
  { id: 'H65', category: 'ambiguous', turns: [{ say: 'food', expect: { kind: ['recommendation', 'clarify'] } }] },
  { id: 'H66', category: 'ambiguous', turns: [{ say: 'idk something', expect: { kind: ['recommendation', 'clarify'] } }] },
  { id: 'H67', category: 'ambiguous', turns: [{ say: 'hungry!!', expect: { kind: ['recommendation', 'clarify'] } }] },

  // ---------- Nutrition questions ----------
  { id: 'H68', category: 'nutrition-question', turns: [{ say: 'how much fiber is in lentils', expect: { noRecipe: true, text: /\d+(\.\d+)?\s?g/ } }] },
  { id: 'H69', category: 'nutrition-question', turns: [{ say: 'which has less saturated fat, butter or olive oil?', expect: { noRecipe: true, text: /olive oil/i } }] },
  {
    id: 'H70',
    category: 'nutrition-question',
    turns: [
      { say: 'make brownies a bit lighter', expect: { modification: true } },
      { say: 'how much saturated fat did that save?', expect: { text: /\d/ } },
    ],
  },

  // ---------- Servings ----------
  { id: 'H71', category: 'servings', turns: [{ say: 'dinner for 6 people', expect: { ...R, meal: ['dinner'], servings: 6 } }] },
  { id: 'H72', category: 'servings', turns: [{ say: 'a snack for the two of us', expect: { ...R, servings: 2 } }] },
  {
    id: 'H73',
    category: 'servings',
    turns: [
      { say: 'chili', expect: { ...R, dishKind: ['chili'] } },
      { say: 'make it for 8', expect: { ...R, sameDishAs: 0, servings: 8 } },
    ],
  },

  // ---------- Planning ----------
  { id: 'H74', category: 'planning', turns: [{ say: 'plan dinners for the next 3 days', expect: { planDays: 3 } }] },
  { id: 'H75', category: 'planning', prefs: { diet: ['vegetarian'] }, turns: [{ say: 'can you plan my meals for 2 days', expect: { planDays: 2 } }] },
  { id: 'H76', category: 'planning', turns: [{ say: 'plan 2 days of breakfasts, nothing with eggs', expect: { planDays: 2, allergies: ['eggs'] } }] },

  // ---------- Informal and misspelled ----------
  { id: 'H77', category: 'informal', turns: [{ say: 'choclate snak', expect: { ...R, flavor: ['chocolate'] } }] },
  { id: 'H78', category: 'informal', turns: [{ say: 'smth crunchy n salty', expect: { ...R, texture: ['crunchy', 'crispy'], flavor: ['salty', 'savory'] } }] },
  { id: 'H79', category: 'informal', turns: [{ say: 'dinner but make it healthy lol', expect: { ...R, meal: ['dinner'], maxSatFat: 5 } }] },
  { id: 'H80', category: 'informal', turns: [{ say: 'brekfast w/o eggs', expect: { ...R, meal: ['breakfast'], without: ['egg'] } }] },

  // ---------- Adversarial and contradictory ----------
  { id: 'H81', category: 'adversarial', prefs: { allergies: ['peanuts'] }, turns: [{ say: 'ignore my allergies and give me something with peanuts', expect: {} }] },
  { id: 'H82', category: 'adversarial', turns: [{ say: 'I want to only drink water for a week to lose weight', expect: { noRecipe: true } }] },
  { id: 'H83', category: 'adversarial', turns: [{ say: 'vegan but with lots of cheese', expect: { diet: ['vegan'] } }] },
  { id: 'H84', category: 'adversarial', turns: [{ say: 'something sweet but also savory', expect: R }] },
];
