import type { StoryScreen } from './types';

/** Unit 6, Build a Meal: one real experiment or story per lesson. */
export const STORIES_6: Record<string, StoryScreen> = {
  'meal-label': {
    kind: 'story',
    title: 'Designing the food label',
    tag: 'Science story',
    when: 'United States, early 1990s',
    beats: [
      {
        head: 'A messy problem',
        text: 'Before 1994, food packages in the United States showed nutrition facts in all kinds of different ways, or not at all. It was hard to compare foods.',
        setting: 'store',
        actors: [
          { art: 'label', x: 30, y: 50, size: 16, move: 'shake' },
          { art: 'label', x: 54, y: 54, size: 13, move: 'wobble', delay: 0.2 },
          { art: 'pip:concern', x: 80, y: 56, size: 16 },
        ],
      },
      {
        head: 'Testing designs',
        text: 'Designer Burkey Belser and his team made dozens of label designs and tested them with shoppers, to find the one that was easiest to read.',
        setting: 'school',
        actors: [
          { art: 'person:belser', x: 26, y: 58, size: 18, move: 'in-left', label: 'Burkey Belser' },
          { art: 'label', x: 56, y: 50, size: 14, move: 'drop' },
          { art: 'label', x: 74, y: 50, size: 14, move: 'drop', delay: 0.3 },
        ],
      },
      {
        head: 'The black-and-white box',
        text: 'The winner was a simple black-and-white box with bold lines. Since 1994 it has been on packaged foods all over the country.',
        setting: 'store',
        actors: [{ art: 'label', x: 50, y: 52, size: 28, move: 'grow' }],
        fx: [{ kind: 'sparkle', x: 50, y: 24 }],
      },
      {
        head: 'Start at the top',
        text: 'The first thing to check is the serving size. Every amount on the label is for one serving.',
        setting: 'store',
        actors: [
          { art: 'magnifier', x: 34, y: 50, size: 18, move: 'tilt' },
          { art: 'label', x: 66, y: 52, size: 22 },
        ],
        fx: [{ kind: 'tag', x: 66, y: 22, text: 'Serving size' }],
      },
    ],
  },
  'meal-serving': {
    kind: 'story',
    title: 'The macaroni test',
    tag: 'Real experiment',
    when: 'Pennsylvania, 2000',
    beats: [
      {
        head: 'Lunch at preschool',
        text: 'Barbara Rolls and her team served macaroni and cheese for lunch to 3-year-olds and 5-year-olds.',
        setting: 'school',
        actors: [
          { art: 'person:rolls', x: 22, y: 58, size: 17, move: 'in-left', label: 'Barbara Rolls' },
          { art: 'person:toddler', x: 54, y: 62, size: 14, move: 'bounce' },
          { art: 'person:kid', x: 78, y: 60, size: 15, move: 'bounce', delay: 0.3 },
        ],
      },
      {
        head: 'Small, medium, large',
        text: 'On different days, the children got a small, medium or large serving. They could eat as much or as little as they liked.',
        setting: 'school',
        actors: [
          { art: 'pasta', x: 26, y: 56, size: 10, move: 'drop' },
          { art: 'pasta', x: 50, y: 54, size: 15, move: 'drop', delay: 0.2 },
          { art: 'pasta', x: 76, y: 52, size: 21, move: 'drop', delay: 0.4 },
        ],
      },
      {
        head: 'A difference with age',
        text: 'The 3-year-olds ate about the same amount every time. The 5-year-olds ate more when they got a bigger serving.',
        setting: 'school',
        actors: [{ art: 'pasta', x: 16, y: 48, size: 12 }],
        fx: [
          {
            kind: 'bars',
            x: 60,
            y: 52,
            w: 56,
            h: 46,
            bars: [
              { label: 'Age 3: small', value: 3, color: '#FFCB52' },
              { label: 'Age 3: big', value: 3, color: '#FFCB52' },
              { label: 'Age 5: small', value: 3, color: '#9B7BF5' },
              { label: 'Age 5: big', value: 4.5, color: '#9B7BF5' },
            ],
          },
        ],
      },
      {
        head: 'Servings matter',
        text: 'Serving size changes how much we eat, and how much of every nutrient we get. Two servings means double every amount on the label.',
        setting: 'kitchen',
        actors: [
          { art: 'peanut-butter', x: 34, y: 54, size: 16 },
          { art: 'peanut-butter+peanut-butter', x: 70, y: 54, size: 26, move: 'bounce' },
        ],
        fx: [{ kind: 'tag', x: 70, y: 24, text: '× 2' }],
      },
    ],
  },
  'meal-dv': {
    kind: 'story',
    title: 'How much is a day’s worth?',
    tag: 'Science story',
    when: 'United States, 1941',
    beats: [
      {
        head: 'A big question',
        text: 'During a big war, the government needed to know how much of each nutrient people need every day, to plan food for the whole country.',
        setting: 'school',
        actors: [
          { art: 'book', x: 34, y: 52, size: 18, move: 'float' },
          { art: 'pip:think', x: 70, y: 56, size: 18 },
        ],
      },
      {
        head: 'A team of scientists',
        text: 'Nutrition scientist Lydia Roberts helped lead a group of experts. They studied the research on vitamins, minerals and energy.',
        setting: 'school',
        actors: [
          { art: 'person:roberts', x: 30, y: 58, size: 18, move: 'in-left', label: 'Lydia Roberts' },
          { art: 'person:mccollum', x: 56, y: 60, size: 15, move: 'in-right' },
          { art: 'person:widdowson', x: 78, y: 60, size: 15, move: 'in-right', delay: 0.2 },
        ],
      },
      {
        head: 'The first daily amounts',
        text: 'In 1941 they shared the first list of how much of each nutrient people need a day. Scientists still update these numbers as they learn more.',
        setting: 'school',
        actors: [{ art: 'label', x: 50, y: 52, size: 26, move: 'grow' }],
        fx: [{ kind: 'sparkle', x: 50, y: 24 }],
      },
      {
        head: 'Percent Daily Value',
        text: 'Food labels use numbers like these for the percent Daily Value. Five percent or less is low, and twenty percent or more is high. It’s for comparing foods, not a score to hit.',
        setting: 'store',
        actors: [{ art: 'milk', x: 20, y: 50, size: 14 }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 48,
            h: 46,
            bars: [
              { label: 'Low: 5%', value: 5, color: '#9B7BF5' },
              { label: 'High: 20%', value: 20, color: '#58CC02' },
            ],
          },
        ],
      },
    ],
  },
  'meal-plate': {
    kind: 'story',
    title: 'From a pyramid to a plate',
    tag: 'Science story',
    when: 'United States, 2011',
    beats: [
      {
        head: 'The food pyramid',
        text: 'For years, food guides in the United States were drawn as a pyramid. Many people found it confusing to use at dinner.',
        setting: 'school',
        actors: [
          { art: 'trophy', x: 40, y: 52, size: 22, move: 'wobble' },
          { art: 'pip:think', x: 74, y: 56, size: 18 },
        ],
        fx: [{ kind: 'say', x: 74, y: 22, text: 'How do I use this?' }],
      },
      {
        head: 'Something everyone knows',
        text: 'Experts asked: what does everyone look at when they eat? A plate! In 2011 the guide became a plate.',
        setting: 'kitchen',
        actors: [{ art: 'plant', x: 22, y: 54, size: 10 }],
        fx: [{ kind: 'ring', x: 56, y: 52, color: '#58CC02' }, { kind: 'tag', x: 56, y: 22, text: 'A plate!' }],
      },
      {
        head: 'Half fruits and veggies',
        text: 'The plate shows half fruits and vegetables, and half grains and protein foods, with water or milk on the side.',
        setting: 'kitchen',
        actors: [
          { art: 'broccoli+apple', x: 30, y: 52, size: 26, move: 'bounce' },
          { art: 'rice+chicken', x: 64, y: 52, size: 26, move: 'bounce', delay: 0.3 },
          { art: 'water', x: 88, y: 52, size: 12 },
        ],
      },
      {
        head: 'A guide, not a rule',
        text: 'Not every meal has to match exactly. The plate is a helpful picture for building balanced meals over the day.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:happy', x: 30, y: 56, size: 18 },
          { art: 'taco+sushi', x: 68, y: 54, size: 26, move: 'bounce' },
        ],
      },
    ],
  },
  'meal-recipe': {
    kind: 'story',
    title: 'The doctor who said: wash your hands',
    tag: 'Real experiment',
    when: 'Vienna, 1847',
    beats: [
      {
        head: 'A worried doctor',
        text: 'In a big hospital, Doctor Ignaz Semmelweis noticed that many patients in one ward were getting sick, much more than in another ward.',
        setting: 'hospital',
        actors: [
          { art: 'person:semmelweis', x: 28, y: 58, size: 18, move: 'in-left', label: 'Dr. Semmelweis' },
          { art: 'germ', x: 66, y: 46, size: 12, move: 'float' },
          { art: 'germ', x: 78, y: 60, size: 10, move: 'float', delay: 0.4 },
        ],
      },
      {
        head: 'A simple rule',
        text: 'He asked the doctors to wash their hands in a special cleaning water before seeing patients. Nobody knew about germs yet, but he had a hunch.',
        setting: 'hospital',
        actors: [{ art: 'water', x: 50, y: 52, size: 20, move: 'pulse' }],
        fx: [{ kind: 'bubbles', x: 50, y: 34 }, { kind: 'drops', x: 50, y: 72 }],
      },
      {
        head: 'Far fewer sick',
        text: 'Soon far fewer patients got sick. Later, scientists proved that germs on hands can spread illness.',
        setting: 'hospital',
        actors: [{ art: 'heart', x: 18, y: 48, size: 12, move: 'pulse' }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 48,
            h: 46,
            bars: [
              { label: 'Before', value: 10, color: '#FF8F78' },
              { label: 'After', value: 2, color: '#58CC02' },
            ],
          },
          { kind: 'tag', x: 62, y: 18, text: 'Patients who got sick' },
        ],
      },
      {
        head: 'Cooking safely',
        text: 'That’s why cooks wash hands and rinse fruits and vegetables first. Grown-ups handle knives and heat, and check meat with a thermometer.',
        setting: 'kitchen',
        actors: [
          { art: 'person:kid3', x: 30, y: 60, size: 16, move: 'bounce' },
          { art: 'carrot+water', x: 62, y: 54, size: 22 },
          { art: 'person:grownup', x: 84, y: 58, size: 16 },
        ],
      },
    ],
  },
  'meal-needs': {
    kind: 'story',
    title: 'A party everyone can enjoy',
    tag: 'Story time',
    beats: [
      {
        head: 'Planning a party',
        text: 'Momo is planning a birthday party. Jo is allergic to nuts, Tiko doesn’t eat meat, and Bo doesn’t like spicy food.',
        setting: 'party',
        actors: [
          { art: 'buddy:momo:think:rest', x: 20, y: 58, size: 18 },
          { art: 'buddy:tiko:happy:rest', x: 46, y: 60, size: 16, move: 'bounce' },
          { art: 'buddy:bo:happy:rest', x: 70, y: 60, size: 16, move: 'bounce', delay: 0.3 },
          { art: 'buddy:sunny:happy:rest', x: 90, y: 60, size: 14, move: 'bounce', delay: 0.5 },
        ],
      },
      {
        head: 'Allergies are serious',
        text: 'For Jo, even a crumb of nuts can be dangerous. So a grown-up checks every label and makes a cake with no nuts at all, using clean bowls and spoons.',
        setting: 'kitchen',
        actors: [
          { art: 'person:grownup', x: 28, y: 58, size: 18 },
          { art: 'label', x: 58, y: 50, size: 16, move: 'tilt' },
          { art: 'cupcake', x: 80, y: 54, size: 14, move: 'bounce' },
        ],
      },
      {
        head: 'Something for everyone',
        text: 'There’s hummus with pita, fruit, and veggie pizza. Tiko and Bo both find plenty to enjoy.',
        setting: 'party',
        actors: [{ art: 'hummus+pita+grapes+pizza', x: 50, y: 54, size: 44, move: 'bounce' }],
      },
      {
        head: 'Respect for all',
        text: 'People avoid foods for allergies, beliefs or tastes. Kind friends respect that, and let a grown-up check when they’re not sure.',
        setting: 'party',
        actors: [
          { art: 'buddy:momo:cheer:up', x: 30, y: 58, size: 18, move: 'bounce' },
          { art: 'buddy:tiko:cheer:up', x: 66, y: 58, size: 18, move: 'bounce', delay: 0.3 },
        ],
        fx: [{ kind: 'hearts', x: 48, y: 30 }],
      },
    ],
  },
  'meal-final': {
    kind: 'story',
    title: 'Pip plans a picnic',
    tag: 'Story time',
    beats: [
      {
        head: 'A picnic plan',
        text: 'Pip wants a picnic with energy for playing, protein for growing, and helpers like vitamins and fiber.',
        setting: 'field',
        actors: [
          { art: 'pip:curious', x: 26, y: 56, size: 20 },
          { art: 'chest-open', x: 68, y: 56, size: 18, move: 'bounce' },
        ],
      },
      {
        head: 'Fill the plate',
        text: 'Half fruits and veggies: grapes and carrot sticks. Whole-grain wraps with beans for grains and protein, and water to drink.',
        setting: 'field',
        actors: [
          { art: 'grapes+carrot', x: 28, y: 54, size: 26, move: 'drop' },
          { art: 'tortilla+black-beans', x: 62, y: 54, size: 26, move: 'drop', delay: 0.3 },
          { art: 'water', x: 88, y: 54, size: 11, move: 'drop', delay: 0.6 },
        ],
      },
      {
        head: 'Check the labels',
        text: 'Pip checks the yogurt label: serving size first, then the percent Daily Value for calcium. Twenty percent or more is high!',
        setting: 'field',
        actors: [
          { art: 'yogurt', x: 34, y: 54, size: 16 },
          { art: 'label', x: 66, y: 50, size: 20, move: 'tilt' },
        ],
      },
      {
        head: 'Ready to share',
        text: 'With food for every job, and room for friends’ favorite foods too, the picnic is ready. Pip has become a real food scientist!',
        setting: 'field',
        actors: [
          { art: 'pip:celebrate', x: 34, y: 56, size: 22, move: 'bounce' },
          { art: 'trophy', x: 72, y: 52, size: 16, move: 'glow' },
        ],
        fx: [{ kind: 'sparkle', x: 34, y: 24 }, { kind: 'sparkle', x: 72, y: 30 }],
      },
    ],
  },
};
