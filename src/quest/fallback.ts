import { POWERS, QUEST_FOODS, THEMES } from './options';
import type { Quest, QuestChoices } from './types';

type Q = { question: string; right: [string, string]; wrong: [string, string][] };

/**
 * Quests written ahead of time, one per power: played when the AI can't be reached (offline, busy, or a reply that
 * failed its checks), and in tests. They still use the child's theme and favourite foods.
 */
const QUESTIONS: Record<string, Q[]> = {
  energy: [
    { question: 'Which nutrient is your body’s main fuel for running and playing?', right: ['Carbohydrates', 'Right! Carbs from grains, fruit and starchy vegetables are your body’s main fuel.'], wrong: [['Water', 'Water is very important, but it doesn’t give energy. Carbs do.'], ['Vitamin C', 'Vitamin C helps your body heal. Energy mostly comes from carbs.']] },
    { question: 'Why does oatmeal keep you going for a long time?', right: ['Its fiber makes the energy last', 'Right! Whole grains have fiber, so their energy comes out slowly and lasts.'], wrong: [['It is very cold', 'Temperature isn’t the reason. The fiber in whole grains makes the energy last.'], ['It has no carbs', 'Oatmeal has lots of carbs. Its fiber makes their energy last longer.']] },
    { question: 'Which snack gives quick energy before a race?', right: ['A banana', 'Right! A banana’s carbs give quick fuel for your muscles.'], wrong: [['A glass of water only', 'Water helps, but it has no energy. A banana brings carbs.'], ['Nothing at all', 'Your muscles need fuel to race. A banana gives quick energy.']] },
  ],
  muscles: [
    { question: 'Which nutrient is the building material for muscles?', right: ['Protein', 'Right! Protein is the building material your body uses for muscles.'], wrong: [['Sugar', 'Sugar gives quick energy, but protein builds muscles.'], ['Water', 'Water fills your muscles, but protein builds them.']] },
    { question: 'Which food brings lots of protein?', right: ['Black beans', 'Right! Beans are a protein food, just like eggs, fish and tofu.'], wrong: [['Apple', 'Apples bring vitamins and fiber, but only a little protein.'], ['Rice', 'Rice brings energy. Beans bring much more protein.']] },
    { question: 'What makes muscles grow stronger?', right: ['Protein and moving them', 'Right! Muscles grow stronger when you use them and give them protein.'], wrong: [['Sitting very still', 'Muscles get stronger when you move them.'], ['Only drinking juice', 'Juice has no building material. Protein and moving build muscles.']] },
  ],
  bones: [
    { question: 'Which mineral builds strong bones and teeth?', right: ['Calcium', 'Right! Calcium is the mineral your bones and teeth are built from.'], wrong: [['Salt', 'Salt doesn’t build bones. Calcium does.'], ['Sugar', 'Sugar doesn’t build bones. Calcium does.']] },
    { question: 'Which food brings lots of calcium?', right: ['Yogurt', 'Right! Milk, yogurt and cheese bring lots of calcium.'], wrong: [['Pasta', 'Pasta gives energy, but only a little calcium.'], ['Grapes', 'Grapes bring vitamins and water, not much calcium.']] },
    { question: 'Which vitamin helps your body use calcium?', right: ['Vitamin D', 'Right! Vitamin D helps your body take in calcium for your bones.'], wrong: [['Vitamin Z', 'There is no vitamin Z! Vitamin D helps with calcium.'], ['Vitamin sugar', 'Sugar isn’t a vitamin. Vitamin D helps with calcium.']] },
  ],
  eyes: [
    { question: 'Which vitamin helps your eyes see in dim light?', right: ['Vitamin A', 'Right! Vitamin A helps your eyes see when it’s dim.'], wrong: [['Vitamin C', 'Vitamin C helps healing. Vitamin A helps your eyes.'], ['Calcium', 'Calcium builds bones. Vitamin A helps your eyes.']] },
    { question: 'Which food’s orange color can become vitamin A?', right: ['Carrot', 'Right! The orange color in carrots becomes vitamin A in your body.'], wrong: [['White bread', 'Bread brings energy, but no orange color for vitamin A.'], ['Milk', 'Milk brings calcium. Carrots bring the orange color for vitamin A.']] },
    { question: 'Which plate has more vitamin A helpers?', right: ['Sweet potato and spinach', 'Right! Orange vegetables and leafy greens bring vitamin A helpers.'], wrong: [['Rice and bread', 'Rice and bread bring energy, but few vitamin A helpers.'], ['Chicken and pasta', 'These bring protein and energy, but few vitamin A helpers.']] },
  ],
  tummy: [
    { question: 'What keeps food moving through your gut?', right: ['Fiber and water', 'Right! Fiber and water help food move along and feed helpful gut bacteria.'], wrong: [['Sugar', 'Sugar doesn’t help food move. Fiber and water do.'], ['Salt', 'Salt doesn’t help food move. Fiber and water do.']] },
    { question: 'Which food brings lots of fiber?', right: ['Black beans', 'Right! Beans, fruit, vegetables and whole grains bring fiber.'], wrong: [['Milk', 'Milk brings calcium, but no fiber.'], ['Egg', 'Eggs bring protein, but no fiber.']] },
    { question: 'Where do tiny helpful bacteria live?', right: ['In your large intestine', 'Right! Helpful bacteria live in your gut, and fiber is their food.'], wrong: [['In your teeth only', 'Most helpful bacteria live in your large intestine.'], ['In your bones', 'They live in your gut, not your bones.']] },
  ],
  brain: [
    { question: 'What does your brain mostly run on?', right: ['Glucose from carbs', 'Right! Your brain uses glucose, which comes from carbs.'], wrong: [['Salt', 'Salt isn’t brain fuel. Glucose from carbs is.'], ['Air only', 'Your brain needs oxygen, but its fuel is glucose from carbs.']] },
    { question: 'Which mineral helps blood carry oxygen to your brain?', right: ['Iron', 'Right! Iron helps your blood carry oxygen all around your body.'], wrong: [['Calcium', 'Calcium builds bones. Iron carries oxygen.'], ['Sugar', 'Sugar isn’t a mineral. Iron carries oxygen.']] },
    { question: 'What can help you think when you feel thirsty?', right: ['A drink of water', 'Right! Your brain needs water to work well.'], wrong: [['Skipping drinks', 'Your brain needs water. A drink helps.'], ['Only salty snacks', 'Salty snacks make you thirstier. Water helps.']] },
  ],
};

const name = (id: string) => QUEST_FOODS.find((f) => f.id === id)?.name ?? id;
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

const SCENES: Record<string, string[]> = {
  space: ['Your rocket blasts off toward the food planets!', 'A friendly robot blocks the moon bridge with a riddle.', 'The stars go dim, and the map needs your answer.'],
  jungle: ['You and Pip push through giant leaves toward the fruit temple.', 'A parrot guards the rope bridge with a question.', 'The temple door has a puzzle carved in stone.'],
  ocean: ['You dive down with a friendly fish beside you.', 'A wise old turtle asks a question before you swim on.', 'The treasure chest opens only for the right answer.'],
  dragon: ['A hungry dragon waves at you from the castle tower.', 'The castle gate asks a riddle before it opens.', 'The dragon needs one more answer to fly again.'],
  sports: ['The big race is about to start, and the crowd cheers!', 'Your coach has a question at the first stop.', 'One last question before the finish line!'],
};

export function fallbackQuest(choices: QuestChoices): Quest {
  const theme = THEMES.find((t) => t.id === choices.theme) ?? THEMES[0]!;
  const power = POWERS.find((p) => p.id === choices.power) ?? POWERS[0]!;
  const loves = choices.loves.map(name);
  const scenes = SCENES[theme.id] ?? SCENES.space!;
  return {
    title: `${theme.name}: the ${power.short.toLowerCase()} quest`,
    intro: `${scenes[0]} Your mission: grow your power of ${power.name.toLowerCase()}.`,
    rounds: (QUESTIONS[power.id] ?? QUESTIONS.energy!).map((q, i) => ({
      scene: scenes[i] ?? scenes[0]!,
      question: q.question,
      choices: [{ text: q.right[0], right: true, why: q.right[1] }, ...q.wrong.map(([text, why]) => ({ text, right: false, why }))],
    })),
    finale: {
      badge: `${power.short} hero of the ${theme.name.toLowerCase()}`,
      plate: `Tonight’s power plate could start with ${list(loves)}. Add a fruit or vegetable to fill about half the plate, and a grain and a protein food for the rest, and your body gets what it needs for ${power.name.toLowerCase()}.`,
      tryIt: choices.unsure ? `Explorer challenge: with a grown-up, try one tiny explorer bite of ${name(choices.unsure).toLowerCase()}. It’s okay not to like it yet; tasting a food many times helps.` : '',
    },
  };
}
