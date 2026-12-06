import type { StoryScreen } from './types';

/** Unit 3, Color and Helpers: one real experiment or story per lesson. */
export const STORIES_3: Record<string, StoryScreen> = {
  'color-team': {
    kind: 'story',
    title: 'Butter, lard and vitamin A',
    tag: 'Real experiment',
    when: 'Wisconsin, 1913',
    beats: [
      {
        head: 'A lab full of rats',
        text: 'Elmer McCollum and Marguerite Davis kept a colony of rats to learn what foods a body really needs. Rats grow fast, so changes show up quickly.',
        setting: 'lab',
        actors: [
          { art: 'person:mccollum', x: 26, y: 58, size: 17, move: 'in-left', label: 'Elmer McCollum' },
          { art: 'person:mdavis', x: 74, y: 58, size: 17, move: 'in-right', label: 'Marguerite Davis' },
          { art: 'buddy:bo:happy:rest', x: 50, y: 66, size: 13, move: 'bounce' },
        ],
      },
      {
        head: 'Two kinds of fat',
        text: 'Some young rats got meals made with lard, a pig fat. Others got meals with butter or egg yolk. Everything else was the same.',
        setting: 'lab',
        actors: [
          { art: 'brick', x: 30, y: 52, size: 16, move: 'drop', label: 'lard' },
          { art: 'cheese+egg', x: 70, y: 52, size: 24, move: 'drop', delay: 0.3 },
        ],
        fx: [{ kind: 'tag', x: 50, y: 18, text: 'A fair test' }],
      },
      {
        head: 'A hidden helper',
        text: 'The rats with lard stopped growing well. With butter or egg yolk, they grew again. Something tiny was hiding in those fats. They called it fat-soluble A, now vitamin A.',
        setting: 'lab',
        actors: [
          { art: 'buddy:bo:cheer:up', x: 66, y: 56, size: 20, move: 'bounce' },
          { art: 'star', x: 36, y: 46, size: 14, move: 'glow' },
        ],
        fx: [{ kind: 'sparkle', x: 36, y: 30 }],
      },
      {
        head: 'Vitamins and minerals',
        text: 'Scientists found more vitamins after that. Your body needs only small amounts of vitamins and minerals, but each one has important jobs, and different foods carry different ones.',
        setting: 'kitchen',
        actors: [{ art: 'carrot+milk+spinach+orange', x: 50, y: 54, size: 44, move: 'bounce' }],
      },
    ],
  },
  'color-calcium': {
    kind: 'story',
    title: 'Sunshine for strong bones',
    tag: 'Real experiment',
    when: 'Vienna, 1919',
    beats: [
      {
        head: 'Soft bones',
        text: 'After a big war, many children in Vienna had rickets, a sickness where growing bones get soft and bend. Doctor Harriette Chick came from England to help.',
        setting: 'hospital',
        actors: [
          { art: 'person:chick', x: 30, y: 58, size: 18, move: 'in-left', label: 'Dr. Harriette Chick' },
          { art: 'bone', x: 70, y: 52, size: 18, move: 'wobble' },
        ],
      },
      {
        head: 'Two ways that worked',
        text: 'Her team gave some children cod liver oil. Others sat in sunlight or under special lamps. Both groups got better, and their bones grew strong again.',
        setting: 'hospital',
        actors: [
          { art: 'sardines', x: 26, y: 52, size: 16, move: 'drop' },
          { art: 'person:toddler', x: 54, y: 60, size: 15, move: 'bounce' },
          { art: 'star', x: 80, y: 30, size: 14, move: 'glow' },
        ],
        fx: [{ kind: 'ring', x: 80, y: 30, color: '#FFC800' }],
      },
      {
        head: 'Vitamin D helps calcium in',
        text: 'Now we know why. Sunlight helps skin make vitamin D, and fish oil has it too. Vitamin D helps your body absorb calcium to build bones.',
        setting: 'body',
        actors: [
          { art: 'milk', x: 22, y: 52, size: 14 },
          { art: 'bone', x: 70, y: 52, size: 20, move: 'pulse' },
        ],
        fx: [{ kind: 'flow', from: [30, 52], to: [60, 52], color: '#5B9BF8' }, { kind: 'tag', x: 45, y: 30, text: 'vitamin D helps' }],
      },
      {
        head: 'Bones are alive',
        text: 'Your bones are living and growing. Milk, yogurt, cheese, fortified soy drink and tofu made with calcium all help build them.',
        setting: 'kitchen',
        actors: [{ art: 'milk+yogurt+soy-drink+tofu', x: 50, y: 54, size: 44, move: 'bounce' }],
      },
    ],
  },
  'color-iron': {
    kind: 'story',
    title: 'The shape of the oxygen carrier',
    tag: 'Science story',
    when: 'Cambridge, 1937 to 1959',
    beats: [
      {
        head: 'A huge puzzle',
        text: 'Max Perutz wanted to see the shape of hemoglobin, the protein in red blood cells that carries oxygen. It was much too small to see, even with a microscope.',
        setting: 'lab',
        actors: [
          { art: 'person:perutz', x: 28, y: 58, size: 18, move: 'in-left', label: 'Max Perutz' },
          { art: 'blood', x: 68, y: 50, size: 18, move: 'pulse' },
        ],
      },
      {
        head: 'Twenty-two years',
        text: 'He shone X-rays through hemoglobin crystals and measured the patterns, again and again. It took him twenty-two years to work out its shape!',
        setting: 'lab',
        actors: [
          { art: 'clock', x: 30, y: 48, size: 16, move: 'spin' },
          { art: 'person:perutz', x: 68, y: 58, size: 16 },
        ],
        fx: [{ kind: 'tag', x: 30, y: 74, text: '22 years' }],
      },
      {
        head: 'Iron in the middle',
        text: 'Hemoglobin has four parts, and each one holds an iron atom right in the middle. That iron is where the oxygen hooks on.',
        setting: 'body',
        actors: [
          { art: 'bead-coral', x: 38, y: 38, size: 14, move: 'pulse' },
          { art: 'bead-coral', x: 62, y: 38, size: 14, move: 'pulse', delay: 0.2 },
          { art: 'bead-coral', x: 38, y: 64, size: 14, move: 'pulse', delay: 0.4 },
          { art: 'bead-coral', x: 62, y: 64, size: 14, move: 'pulse', delay: 0.6 },
          { art: 'oxygen', x: 84, y: 50, size: 12, move: 'float' },
        ],
        fx: [{ kind: 'arrow', from: [80, 48], to: [66, 40] }],
      },
      {
        head: 'Why you need iron',
        text: 'Without enough iron, blood carries less oxygen and you may feel tired. Lentils, beans, meat and spinach have iron, and vitamin C helps you absorb it.',
        setting: 'kitchen',
        actors: [
          { art: 'lentils+beef+spinach', x: 36, y: 54, size: 34, move: 'bounce' },
          { art: 'yellow-pepper', x: 78, y: 52, size: 16, move: 'pulse' },
        ],
      },
    ],
  },
  'color-c': {
    kind: 'story',
    title: 'The sailors and the lemons',
    tag: 'Real experiment',
    when: 'At sea, 1747',
    beats: [
      {
        head: 'Sick sailors',
        text: 'On long sea voyages, many sailors got scurvy. Their gums bled, cuts would not heal, and they felt very weak. Ship doctor James Lind wanted to find a cure.',
        setting: 'ship',
        actors: [
          { art: 'person:lind', x: 28, y: 66, size: 17, move: 'in-left', label: 'Dr. James Lind' },
          { art: 'person:sailor', x: 66, y: 68, size: 16, move: 'shake' },
        ],
      },
      {
        head: 'Six pairs',
        text: 'He chose twelve sick sailors and put them in six pairs. Each pair got a different extra food or drink, like cider, vinegar, sea water, or two oranges and a lemon.',
        setting: 'ship',
        actors: [
          { art: 'water', x: 18, y: 64, size: 12, move: 'drop' },
          { art: 'pot', x: 34, y: 64, size: 12, move: 'drop', delay: 0.15 },
          { art: 'apple', x: 50, y: 64, size: 12, move: 'drop', delay: 0.3 },
          { art: 'orange', x: 66, y: 64, size: 12, move: 'drop', delay: 0.45 },
          { art: 'bread', x: 82, y: 64, size: 12, move: 'drop', delay: 0.6 },
        ],
        fx: [{ kind: 'tag', x: 50, y: 20, text: 'A fair test' }],
      },
      {
        head: 'A fast recovery',
        text: 'The pair eating oranges and lemons got better fastest. One was well enough to work again in about a week!',
        setting: 'ship',
        actors: [
          { art: 'person:sailor', x: 44, y: 68, size: 16, move: 'bounce' },
          { art: 'orange', x: 72, y: 62, size: 14, move: 'glow' },
        ],
        fx: [{ kind: 'sparkle', x: 44, y: 24 }],
      },
      {
        head: 'Vitamin C',
        text: 'Much later, scientists found the reason: vitamin C. It helps heal cuts and build strong skin and gums. A yellow pepper has even more than an orange!',
        setting: 'kitchen',
        actors: [
          { art: 'orange', x: 34, y: 54, size: 16, move: 'bounce' },
          { art: 'yellow-pepper', x: 64, y: 54, size: 20, move: 'pulse' },
        ],
      },
    ],
  },
  'color-a': {
    kind: 'story',
    title: 'Seeing in the dark',
    tag: 'Science story',
    when: 'Egypt long ago, and the 1930s',
    beats: [
      {
        head: 'An old cure',
        text: 'Over 3,000 years ago, doctors in ancient Egypt wrote about night blindness, when people can’t see well in dim light. They treated it with liver.',
        setting: 'night',
        actors: [
          { art: 'book', x: 34, y: 54, size: 20, move: 'grow' },
          { art: 'eye', x: 70, y: 48, size: 14, move: 'pulse' },
        ],
      },
      {
        head: 'Looking inside the eye',
        text: 'In the 1930s, George Wald studied the back of the eye. He found vitamin A there, in the cells that help you see in dim light.',
        setting: 'lab',
        actors: [
          { art: 'person:wald', x: 28, y: 58, size: 18, move: 'in-left', label: 'George Wald' },
          { art: 'eye', x: 68, y: 48, size: 18, move: 'pulse' },
        ],
        fx: [{ kind: 'sparkle', x: 68, y: 30 }],
      },
      {
        head: 'Why liver worked',
        text: 'Liver is full of vitamin A! The ancient doctors had found something that really worked, long before anyone knew why.',
        setting: 'body',
        actors: [
          { art: 'eye', x: 50, y: 48, size: 20, move: 'glow' },
          { art: 'star', x: 24, y: 40, size: 10, move: 'pulse' },
        ],
        fx: [{ kind: 'ring', x: 50, y: 48 }],
      },
      {
        head: 'Many colors bring A',
        text: 'Today we get vitamin A from carrots, sweet potatoes, spinach, milk and eggs. Orange foods are a clue, but other colors can have it too.',
        setting: 'kitchen',
        actors: [{ art: 'carrot+sweet-potato+spinach+milk', x: 50, y: 54, size: 44, move: 'bounce' }],
      },
    ],
  },
  'color-water': {
    kind: 'story',
    title: 'The scientist on a scale',
    tag: 'Real experiment',
    when: 'Italy, early 1600s',
    beats: [
      {
        head: 'Weighing everything',
        text: 'Santorio Santorio built a giant scale with a chair on it. For years he sat on it to weigh everything he ate and drank, and everything that came out.',
        setting: 'lab',
        actors: [
          { art: 'person:santorio', x: 44, y: 54, size: 18, move: 'tilt', label: 'Santorio Santorio' },
          { art: 'bread+water', x: 78, y: 54, size: 22 },
        ],
      },
      {
        head: 'Something was missing',
        text: 'The numbers didn’t add up. Less came out than went in, as if some of it had vanished.',
        setting: 'lab',
        actors: [{ art: 'person:santorio', x: 30, y: 56, size: 16 }],
        fx: [
          {
            kind: 'bars',
            x: 66,
            y: 52,
            w: 44,
            h: 44,
            bars: [
              { label: 'In', value: 8, color: '#5B9BF8' },
              { label: 'Out you see', value: 5, color: '#9B7BF5' },
            ],
          },
          { kind: 'say', x: 32, y: 22, text: 'Where did it go?' },
        ],
      },
      {
        head: 'Invisible water',
        text: 'He worked out that the body loses water you can’t see, in your breath and through your skin. Breathe on a cold window and you’ll see some of it!',
        setting: 'body',
        actors: [{ art: 'lungs', x: 40, y: 52, size: 20, move: 'pulse' }],
        fx: [
          { kind: 'steam', x: 62, y: 40 },
          { kind: 'drops', x: 76, y: 44 },
        ],
      },
      {
        head: 'Keep filling up',
        text: 'Water leaves all day, so you need to keep filling up. Drinks and juicy foods like watermelon and cucumber both count.',
        setting: 'kitchen',
        actors: [
          { art: 'water', x: 30, y: 54, size: 16, move: 'bounce' },
          { art: 'watermelon+cucumber', x: 68, y: 54, size: 26, move: 'bounce', delay: 0.3 },
        ],
      },
    ],
  },
  'color-challenge': {
    kind: 'story',
    title: 'Pip’s color mystery',
    tag: 'Story time',
    beats: [
      {
        head: 'A rainbow lunch',
        text: 'Pip lines up foods by color: red tomatoes, orange carrots, green spinach and a glass of white milk.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:curious', x: 18, y: 56, size: 18 },
          { art: 'tomato+carrot+spinach+milk', x: 62, y: 54, size: 44, move: 'bounce' },
        ],
      },
      {
        head: 'A surprise',
        text: 'Pip checks the facts. White milk has vitamin A, just like orange carrots! And plain white potatoes have vitamin C.',
        setting: 'kitchen',
        actors: [
          { art: 'milk', x: 34, y: 52, size: 18, move: 'glow' },
          { art: 'potato', x: 66, y: 52, size: 18, move: 'glow', delay: 0.4 },
        ],
        fx: [{ kind: 'sparkle', x: 50, y: 30 }],
      },
      {
        head: 'Color is a clue',
        text: 'Color can give hints, but it can’t tell you everything inside a food. Food facts tell the rest.',
        setting: 'school',
        actors: [
          { art: 'magnifier', x: 36, y: 52, size: 20, move: 'tilt' },
          { art: 'label', x: 68, y: 52, size: 20, move: 'float' },
        ],
      },
      {
        head: 'Water counts too',
        text: 'Pip finishes with juicy watermelon. Vitamins, minerals and water all help, and variety brings them all.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:happy', x: 30, y: 56, size: 18 },
          { art: 'watermelon', x: 68, y: 54, size: 20, move: 'bounce' },
        ],
      },
    ],
  },
};
