import type { StoryScreen } from './types';

/** Unit 2, Move and Grow: one real experiment or story per lesson. */
export const STORIES_2: Record<string, StoryScreen> = {
  'move-muscles': {
    kind: 'story',
    title: 'How muscles really pull',
    tag: 'Real experiment',
    when: 'England, 1954',
    beats: [
      {
        head: 'Two Huxleys',
        text: 'In 1954, two scientists named Huxley looked at muscles with powerful new microscopes. They had the same last name, but they were not related!',
        setting: 'lab',
        actors: [
          { art: 'person:huxleyA', x: 30, y: 58, size: 18, move: 'in-left', label: 'Andrew Huxley' },
          { art: 'person:huxleyH', x: 70, y: 58, size: 18, move: 'in-right', label: 'Hugh Huxley' },
        ],
        fx: [{ kind: 'say', x: 50, y: 20, text: 'Same name!' }],
      },
      {
        head: 'Tiny threads',
        text: 'Inside each muscle they saw rows of tiny threads lying side by side, some thick and some very fine.',
        setting: 'body',
        actors: [{ art: 'magnifier', x: 22, y: 50, size: 18, move: 'tilt' }],
        fx: [
          { kind: 'flow', from: [40, 40], to: [90, 40], color: '#E0614A' },
          { kind: 'flow', from: [40, 52], to: [90, 52], color: '#9B7BF5' },
          { kind: 'flow', from: [40, 64], to: [90, 64], color: '#E0614A' },
        ],
      },
      {
        head: 'Sliding together',
        text: 'When a muscle worked, the threads did not get shorter. They slid past each other, like fingers sliding together, and that made the whole muscle shorter. It pulls!',
        setting: 'body',
        actors: [
          { art: 'muscle', x: 50, y: 50, size: 26, move: 'pulse' },
          { art: 'bone', x: 16, y: 50, size: 14 },
          { art: 'bone', x: 84, y: 50, size: 14, flip: true },
        ],
        fx: [
          { kind: 'arrow', from: [72, 30], to: [60, 34], label: 'pull' },
          { kind: 'arrow', from: [28, 30], to: [40, 34] },
        ],
      },
      {
        head: 'Fuel for the slide',
        text: 'Sliding uses energy, which comes from the food you eat. And protein from food builds and repairs the threads.',
        setting: 'field',
        actors: [
          { art: 'person:kid2', x: 34, y: 58, size: 17, move: 'walk' },
          { art: 'banana+egg', x: 74, y: 52, size: 24, move: 'bounce' },
        ],
      },
    ],
  },
  'move-protein': {
    kind: 'story',
    title: 'Protein in plants and animals',
    tag: 'Science story',
    when: 'Netherlands, 1838',
    beats: [
      {
        head: 'A chemist’s question',
        text: 'Gerardus Mulder was a Dutch chemist. He tested stuff from egg white, from blood and from wheat plants to see what they were made of.',
        setting: 'lab',
        actors: [
          { art: 'person:mulder', x: 24, y: 58, size: 18, move: 'in-left', label: 'Gerardus Mulder' },
          { art: 'egg', x: 54, y: 52, size: 13, move: 'drop' },
          { art: 'blood', x: 70, y: 52, size: 12, move: 'drop', delay: 0.2 },
          { art: 'wheat', x: 86, y: 52, size: 13, move: 'drop', delay: 0.4 },
        ],
      },
      {
        head: 'The same building stuff',
        text: 'Plant or animal, he found the same kind of building material in all of them. Plants and animals both make protein.',
        setting: 'lab',
        actors: [
          { art: 'wheat', x: 22, y: 50, size: 15 },
          { art: 'egg', x: 78, y: 50, size: 15 },
          { art: 'chain', x: 50, y: 50, size: 20, move: 'glow' },
        ],
        fx: [
          { kind: 'arrow', from: [30, 50], to: [42, 50] },
          { kind: 'arrow', from: [70, 50], to: [58, 50] },
        ],
      },
      {
        head: 'A name meaning “first”',
        text: 'A friend suggested the name protein, from a Greek word meaning first, or most important. The name stuck!',
        setting: 'school',
        actors: [{ art: 'book', x: 50, y: 54, size: 20, move: 'grow' }],
        fx: [
          { kind: 'tag', x: 50, y: 24, text: 'protein = “first”' },
          { kind: 'sparkle', x: 50, y: 40 },
        ],
      },
      {
        head: 'Protein on your plate',
        text: 'Today we know beans, tofu, nuts and grains have protein, just like eggs, fish and meat. Serving size changes how much you get.',
        setting: 'kitchen',
        actors: [
          { art: 'black-beans+tofu+almonds', x: 34, y: 54, size: 34, move: 'bounce' },
          { art: 'egg+salmon', x: 76, y: 54, size: 24, move: 'bounce', delay: 0.3 },
        ],
      },
    ],
  },
  'move-carbs': {
    kind: 'story',
    title: 'The bike test',
    tag: 'Real experiment',
    when: 'Sweden, 1960s',
    beats: [
      {
        head: 'Fuel stored in muscles',
        text: 'Jonas Bergström and his team in Sweden wanted to know how muscles store fuel. With a tiny needle, they took very small samples of muscle to look inside.',
        setting: 'lab',
        actors: [
          { art: 'person:bergstrom', x: 28, y: 58, size: 18, move: 'in-left', label: 'Jonas Bergström' },
          { art: 'muscle', x: 68, y: 50, size: 20, move: 'pulse' },
        ],
      },
      {
        head: 'Three kinds of meals',
        text: 'Volunteers ate meals with almost no carbs, some carbs, or lots of carbs for a few days. Then each one rode an exercise bike for as long as they could.',
        setting: 'lab',
        actors: [
          { art: 'person:volunteer', x: 50, y: 56, size: 18, move: 'bounce' },
          { art: 'pasta+bread+potato', x: 18, y: 52, size: 26 },
        ],
        fx: [{ kind: 'heat', x: 50, y: 28 }],
      },
      {
        head: 'Much, much longer',
        text: 'After lots of carbs, their muscles held much more stored glucose, and they could pedal about three times as long as after almost no carbs.',
        setting: 'lab',
        actors: [{ art: 'clock', x: 16, y: 46, size: 14, move: 'spin' }],
        fx: [
          {
            kind: 'bars',
            x: 60,
            y: 52,
            w: 54,
            h: 46,
            bars: [
              { label: 'Few carbs', value: 1, color: '#FF8F78' },
              { label: 'Some', value: 2, color: '#FFCB52' },
              { label: 'Lots', value: 3, color: '#58CC02' },
            ],
          },
        ],
      },
      {
        head: 'Carbs for go',
        text: 'Carbs like rice, bread, fruit and potatoes become glucose, the fuel your muscles use most when you run and play.',
        setting: 'field',
        actors: [
          { art: 'person:kid3', x: 36, y: 58, size: 17, move: 'walk' },
          { art: 'glucose', x: 72, y: 46, size: 14, move: 'float' },
        ],
      },
    ],
  },
  'move-fiber': {
    kind: 'story',
    title: 'The great poop timer',
    tag: 'Real experiment',
    when: 'Uganda and England, 1970s',
    beats: [
      {
        head: 'A curious doctor',
        text: 'Doctor Denis Burkitt worked in Uganda for many years. He noticed that people in the villages there ate lots of beans, grains and vegetables, full of fiber.',
        setting: 'farm',
        actors: [
          { art: 'person:burkitt', x: 28, y: 58, size: 18, move: 'in-left', label: 'Dr. Burkitt' },
          { art: 'black-beans+corn+sweet-potato', x: 68, y: 54, size: 32, move: 'bounce' },
        ],
      },
      {
        head: 'Timing the journey',
        text: 'Volunteers swallowed tiny, harmless markers with a meal. Then the team timed how long the markers took to come out the other end, in the poop!',
        setting: 'hospital',
        actors: [
          { art: 'intestine', x: 48, y: 50, size: 26, move: 'pulse' },
          { art: 'clock', x: 82, y: 44, size: 14, move: 'spin' },
        ],
        fx: [{ kind: 'flow', from: [30, 30], to: [66, 70], color: '#FF9600' }],
      },
      {
        head: 'Fiber speeds things up',
        text: 'With lots of fiber, the trip took about a day and a half. With little fiber, food took about three days, and poop was small and hard.',
        setting: 'hospital',
        actors: [{ art: 'leaf', x: 16, y: 46, size: 12, move: 'float' }],
        fx: [
          {
            kind: 'bars',
            x: 60,
            y: 52,
            w: 48,
            h: 46,
            bars: [
              { label: 'Lots of fiber', value: 1.5, color: '#58CC02' },
              { label: 'Little fiber', value: 3, color: '#FF8F78' },
            ],
          },
          { kind: 'tag', x: 60, y: 18, text: 'Days for the trip' },
        ],
      },
      {
        head: 'Fiber’s job',
        text: 'Your body can’t break fiber down, so it travels all the way through, holding water and helping food keep moving. It only comes from plant foods.',
        setting: 'body',
        actors: [
          { art: 'peas+apple', x: 24, y: 52, size: 22 },
          { art: 'intestine', x: 62, y: 52, size: 24, move: 'pulse' },
        ],
        fx: [{ kind: 'flow', from: [34, 52], to: [52, 52], color: '#58CC02' }, { kind: 'drops', x: 62, y: 30 }],
      },
    ],
  },
  'move-fats': {
    kind: 'story',
    title: 'The fat that bodies must eat',
    tag: 'Real experiment',
    when: 'Minnesota, 1929',
    beats: [
      {
        head: 'Is fat needed at all?',
        text: 'Back then, many scientists thought fat was only extra energy. George and Mildred Burr decided to test that idea.',
        setting: 'lab',
        actors: [
          { art: 'person:burr', x: 30, y: 58, size: 18, move: 'in-left', label: 'George Burr' },
          { art: 'person:burrs', x: 70, y: 58, size: 18, move: 'in-right', label: 'Mildred Burr' },
        ],
      },
      {
        head: 'Meals with no fat',
        text: 'They fed young rats meals with every nutrient except fat. After a while the rats grew slowly, and their skin became dry and scaly.',
        setting: 'lab',
        actors: [{ art: 'buddy:bo:think:rest', x: 50, y: 56, size: 22, move: 'shake' }],
        fx: [{ kind: 'say', x: 50, y: 22, text: 'Something is missing' }],
      },
      {
        head: 'A tiny bit fixed it',
        text: 'Adding a little of certain fats, from plant oils, made the rats well again. These are called essential fatty acids: the body can’t make them, so they must come from food.',
        setting: 'lab',
        actors: [
          { art: 'avocado+almonds', x: 28, y: 52, size: 24, move: 'drop' },
          { art: 'buddy:bo:cheer:up', x: 70, y: 56, size: 22, move: 'bounce' },
        ],
        fx: [{ kind: 'hearts', x: 70, y: 30 }],
      },
      {
        head: 'Fat’s many jobs',
        text: 'Fats give energy, help you absorb vitamins A, D, E and K, and help build cells and the brain. A little oil on a salad does real work.',
        setting: 'kitchen',
        actors: [
          { art: 'carrot+avocado', x: 30, y: 54, size: 26, move: 'bounce' },
          { art: 'cell', x: 60, y: 50, size: 14, move: 'pulse' },
          { art: 'brain', x: 82, y: 50, size: 14, move: 'pulse', delay: 0.4 },
        ],
      },
    ],
  },
  'move-snack': {
    kind: 'story',
    title: 'Sam plans a game-day snack',
    tag: 'Story time',
    beats: [
      {
        head: 'Big game tomorrow',
        text: 'Sam has a soccer game tomorrow morning. Sam wants a snack that gives energy for running and helps muscles afterwards.',
        setting: 'field',
        actors: [
          { art: 'buddy:sunny:think:rest', x: 34, y: 58, size: 22 },
          { art: 'ball', x: 70, y: 66, size: 12, move: 'bounce' },
        ],
      },
      {
        head: 'Carbs for go',
        text: 'Before the game, Sam picks a banana and some crackers. Their carbs become glucose, ready for the muscles to use.',
        setting: 'kitchen',
        actors: [
          { art: 'banana+bread', x: 34, y: 54, size: 26, move: 'drop' },
          { art: 'glucose', x: 72, y: 50, size: 13, move: 'float' },
        ],
        fx: [{ kind: 'arrow', from: [48, 52], to: [64, 50] }],
      },
      {
        head: 'Protein to rebuild',
        text: 'After the game, yogurt or a handful of nuts bring protein to help muscles repair and grow.',
        setting: 'field',
        actors: [
          { art: 'yogurt+almonds', x: 34, y: 54, size: 24, move: 'drop' },
          { art: 'muscle', x: 72, y: 52, size: 16, move: 'pulse' },
        ],
      },
      {
        head: 'And water!',
        text: 'Sam fills a water bottle too, because running makes you sweat. There’s more than one good snack plan, and Sam found one that works.',
        setting: 'field',
        actors: [
          { art: 'buddy:sunny:cheer:up', x: 36, y: 58, size: 22, move: 'bounce' },
          { art: 'water', x: 72, y: 54, size: 14, move: 'pulse' },
        ],
        fx: [{ kind: 'sparkle', x: 36, y: 28 }],
      },
    ],
  },
  'move-challenge': {
    kind: 'story',
    title: 'The body’s relay race',
    tag: 'Story time',
    beats: [
      {
        head: 'On your marks',
        text: 'Pip runs a relay race. Muscles pull on bones to move Pip’s legs, and the heart, a muscle too, pumps faster.',
        setting: 'field',
        actors: [
          { art: 'pip:celebrate', x: 36, y: 56, size: 20, move: 'walk' },
          { art: 'heart', x: 74, y: 46, size: 13, move: 'pulse' },
        ],
      },
      {
        head: 'Carbs pass the baton',
        text: 'Glucose from breakfast carbs is the main fuel. Stored glucose in the muscles keeps Pip going.',
        setting: 'field',
        actors: [
          { art: 'oatmeal', x: 22, y: 52, size: 16 },
          { art: 'glucose', x: 50, y: 50, size: 13, move: 'float' },
          { art: 'muscle', x: 78, y: 52, size: 16, move: 'pulse' },
        ],
        fx: [{ kind: 'flow', from: [28, 52], to: [72, 52], color: '#FFB300' }],
      },
      {
        head: 'Fats and fiber help out',
        text: 'Fats are backup energy and help absorb vitamins. Fiber from lunch keeps Pip’s gut moving along.',
        setting: 'body',
        actors: [
          { art: 'avocado', x: 30, y: 52, size: 18, move: 'bounce' },
          { art: 'peas', x: 70, y: 52, size: 18, move: 'bounce', delay: 0.3 },
        ],
      },
      {
        head: 'Protein at the finish',
        text: 'After the race, protein helps rebuild the muscles that worked so hard. Every nutrient has its part in the team.',
        setting: 'field',
        actors: [
          { art: 'pip:happy', x: 34, y: 56, size: 20 },
          { art: 'egg+milk', x: 72, y: 54, size: 22, move: 'bounce' },
        ],
        fx: [{ kind: 'sparkle', x: 34, y: 28 }],
      },
    ],
  },
};
