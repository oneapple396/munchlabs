import type { StoryScreen } from './types';

/** Unit 4, Food Detectives: one real experiment or story per lesson. */
export const STORIES_4: Record<string, StoryScreen> = {
  'detect-sugar': {
    kind: 'story',
    title: 'Sugar hiding in a beet',
    tag: 'Real experiment',
    when: 'Berlin, 1747',
    beats: [
      {
        head: 'Sugar from far away',
        text: 'Long ago, sugar in Europe came from sugar cane grown in hot places far away. Chemist Andreas Marggraf wondered if plants nearby had sugar too.',
        setting: 'lab',
        actors: [
          { art: 'person:marggraf', x: 28, y: 58, size: 18, move: 'in-left', label: 'Andreas Marggraf' },
          { art: 'plant', x: 70, y: 54, size: 18, move: 'wobble' },
        ],
      },
      {
        head: 'Testing roots',
        text: 'He chopped up beet roots, soaked them, and let the liquid dry slowly. Tiny crystals appeared.',
        setting: 'lab',
        actors: [
          { art: 'pot', x: 36, y: 54, size: 18 },
          { art: 'magnifier', x: 70, y: 48, size: 18, move: 'tilt' },
        ],
        fx: [{ kind: 'steam', x: 36, y: 34 }, { kind: 'sparkle', x: 70, y: 32 }],
      },
      {
        head: 'The very same sugar',
        text: 'Under his microscope, the beet crystals looked just like cane sugar. They were the same sugar! Today, lots of the world’s sugar comes from sugar beets.',
        setting: 'farm',
        actors: [
          { art: 'candy', x: 34, y: 52, size: 14, move: 'glow' },
          { art: 'plant', x: 66, y: 54, size: 18, move: 'bounce' },
        ],
      },
      {
        head: 'Natural and added',
        text: 'Some sugar is naturally in foods, like in fruit and milk. Added sugar is put in while drinks and foods are made. Labels help you find out how much.',
        setting: 'store',
        actors: [
          { art: 'milk+orange', x: 28, y: 54, size: 24, move: 'bounce' },
          { art: 'cola', x: 70, y: 54, size: 16, move: 'bounce', delay: 0.3 },
        ],
        fx: [
          { kind: 'tag', x: 28, y: 22, text: 'natural' },
          { kind: 'tag', x: 70, y: 22, text: 'added' },
        ],
      },
    ],
  },
  'detect-salt': {
    kind: 'story',
    title: 'The salt-free week',
    tag: 'Real experiment',
    when: 'London, 1936',
    beats: [
      {
        head: 'Does a body need salt?',
        text: 'Doctor Robert McCance wanted to find out what happens when a body gets very little salt. He and a few volunteers tried it on themselves.',
        setting: 'hospital',
        actors: [
          { art: 'person:mccance', x: 30, y: 58, size: 18, move: 'in-left', label: 'Dr. McCance' },
          { art: 'person:volunteer', x: 68, y: 58, size: 17, move: 'in-right' },
        ],
      },
      {
        head: 'Very little salt',
        text: 'For days they ate food with almost no salt, and sat in hot baths to sweat, because sweat carries salt out of the body.',
        setting: 'hospital',
        actors: [{ art: 'person:volunteer', x: 50, y: 56, size: 18, move: 'shake' }],
        fx: [{ kind: 'drops', x: 50, y: 26 }, { kind: 'heat', x: 30, y: 60 }],
      },
      {
        head: 'Tired and crampy',
        text: 'They felt weak and tired, their muscles cramped, and food tasted dull. When they ate salt again, they felt better quickly.',
        setting: 'hospital',
        actors: [
          { art: 'muscle', x: 34, y: 50, size: 18, move: 'shake' },
          { art: 'person:volunteer', x: 70, y: 56, size: 16, move: 'bounce', delay: 1.4 },
        ],
      },
      {
        head: 'Some sodium is needed',
        text: 'Salt is sodium chloride, and the body needs some sodium for muscles and nerves. Most people get plenty, because so much is added to prepared foods and snacks.',
        setting: 'store',
        actors: [
          { art: 'pretzels+potato-chips', x: 36, y: 54, size: 30, move: 'bounce' },
          { art: 'label', x: 76, y: 52, size: 18, move: 'float' },
        ],
      },
    ],
  },
  'detect-fats': {
    kind: 'story',
    title: 'What fats are made of',
    tag: 'Real experiment',
    when: 'Paris, 1810s',
    beats: [
      {
        head: 'A chemist and some soap',
        text: 'Michel Chevreul studied how soap is made from fats. He wanted to know what fats are really made of.',
        setting: 'lab',
        actors: [
          { art: 'person:chevreul', x: 30, y: 58, size: 18, move: 'in-left', label: 'Michel Chevreul' },
          { art: 'pot', x: 70, y: 54, size: 18 },
        ],
        fx: [{ kind: 'bubbles', x: 70, y: 36 }],
      },
      {
        head: 'Smaller pieces',
        text: 'He found that fats break apart into smaller pieces called fatty acids. Different fats are made of different fatty acids.',
        setting: 'lab',
        actors: [
          { art: 'avocado', x: 22, y: 52, size: 16 },
          { art: 'bead-yellow+bead-mint+bead-blue', x: 62, y: 50, size: 30, move: 'float' },
        ],
        fx: [{ kind: 'arrow', from: [30, 52], to: [46, 50] }],
      },
      {
        head: 'Try it: the fridge test',
        text: 'With a grown-up, put a spoon of butter and a spoon of olive oil in the fridge. The butter stays hard. The oil stays runny.',
        setting: 'kitchen',
        actors: [
          { art: 'brick', x: 34, y: 54, size: 16, move: 'none', label: 'butter' },
          { art: 'water', x: 66, y: 54, size: 16, move: 'wobble', label: 'olive oil' },
        ],
        fx: [{ kind: 'tag', x: 50, y: 20, text: 'Cold fridge' }],
      },
      {
        head: 'Two kinds of fat',
        text: 'Fats that stay hard, like butter, have lots of saturated fat. Runny plant oils are mostly unsaturated. So total fat doesn’t tell you which kind.',
        setting: 'kitchen',
        actors: [
          { art: 'cheese', x: 30, y: 54, size: 18, move: 'bounce' },
          { art: 'almonds+avocado', x: 70, y: 54, size: 24, move: 'bounce', delay: 0.3 },
        ],
      },
    ],
  },
  'detect-potato': {
    kind: 'story',
    title: 'The paper bag test',
    tag: 'Try it with a grown-up',
    beats: [
      {
        head: 'Three potatoes',
        text: 'Pip has a piece of baked potato, a french fry and a potato chip. They all started as potatoes. What’s different now?',
        setting: 'kitchen',
        actors: [
          { art: 'potato', x: 26, y: 54, size: 16, move: 'drop' },
          { art: 'french-fries', x: 50, y: 54, size: 16, move: 'drop', delay: 0.2 },
          { art: 'potato-chips', x: 74, y: 54, size: 16, move: 'drop', delay: 0.4 },
        ],
      },
      {
        head: 'Rub on paper',
        text: 'Rub each one on a brown paper bag, then hold the paper up to a window.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:curious', x: 24, y: 56, size: 18 },
          { art: 'label', x: 62, y: 50, size: 26, move: 'tilt' },
        ],
      },
      {
        head: 'See-through spots',
        text: 'Oil makes a see-through spot. The chip leaves the biggest spot, the fry leaves some, and the baked potato leaves almost none.',
        setting: 'kitchen',
        actors: [{ art: 'magnifier', x: 18, y: 50, size: 14, move: 'tilt' }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 54,
            h: 46,
            bars: [
              { label: 'Baked', value: 0.3, color: '#FFCB52' },
              { label: 'Fries', value: 3, color: '#FF9600' },
              { label: 'Chips', value: 7, color: '#FF5A5F' },
            ],
          },
        ],
      },
      {
        head: 'Cooking changes food',
        text: 'Frying adds oil, and chips get salt sprinkled on. Comparing the same amount, like 100 grams, keeps the test fair.',
        setting: 'kitchen',
        actors: [
          { art: 'pot', x: 36, y: 54, size: 18 },
          { art: 'potato-chips', x: 70, y: 54, size: 16, move: 'bounce' },
        ],
        fx: [{ kind: 'bubbles', x: 36, y: 34 }],
      },
    ],
  },
  'detect-juice': {
    kind: 'story',
    title: 'Apple, applesauce or juice?',
    tag: 'Real experiment',
    when: 'Pennsylvania, 2009',
    beats: [
      {
        head: 'A snack before lunch',
        text: 'Scientist Barbara Rolls and her team gave grown-up volunteers an apple snack before lunch. Some days it was a whole apple, some days applesauce, some days apple juice.',
        setting: 'school',
        actors: [
          { art: 'person:rolls', x: 22, y: 58, size: 17, move: 'in-left', label: 'Barbara Rolls' },
          { art: 'apple', x: 50, y: 54, size: 14, move: 'drop' },
          { art: 'yogurt', x: 66, y: 54, size: 14, move: 'drop', delay: 0.2 },
          { art: 'orange-juice', x: 82, y: 54, size: 14, move: 'drop', delay: 0.4 },
        ],
      },
      {
        head: 'How full?',
        text: 'Each snack had about the same amount of apple. Then the volunteers ate as much lunch as they wanted.',
        setting: 'school',
        actors: [
          { art: 'person:volunteer2', x: 36, y: 58, size: 17 },
          { art: 'pasta', x: 70, y: 54, size: 16, move: 'bounce' },
        ],
      },
      {
        head: 'The whole apple won',
        text: 'After the whole apple, people felt fuller and ate less lunch. Chewing, and the fiber in the whole fruit, made a difference.',
        setting: 'school',
        actors: [{ art: 'apple', x: 18, y: 48, size: 14, move: 'glow' }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 54,
            h: 46,
            bars: [
              { label: 'Apple', value: 5, color: '#58CC02' },
              { label: 'Sauce', value: 4, color: '#FFCB52' },
              { label: 'Juice', value: 2.5, color: '#FF9600' },
            ],
          },
          { kind: 'tag', x: 62, y: 18, text: 'How full' },
        ],
      },
      {
        head: 'Fruit keeps its fiber',
        text: 'When fruit becomes juice, most of the fiber is left behind. An orange has about six times the fiber of a cup of orange juice.',
        setting: 'kitchen',
        actors: [
          { art: 'orange', x: 32, y: 54, size: 18, move: 'bounce' },
          { art: 'orange-juice', x: 68, y: 54, size: 16 },
        ],
        fx: [{ kind: 'tag', x: 32, y: 26, text: 'fiber!' }],
      },
    ],
  },
  'detect-yogurt': {
    kind: 'story',
    title: 'The tiny helpers in yogurt',
    tag: 'Science story',
    when: 'Geneva, 1905',
    beats: [
      {
        head: 'Yogurt from home',
        text: 'Stamen Grigorov was a medical student from Bulgaria, where people have eaten yogurt for hundreds of years. He brought some yogurt to his lab to study.',
        setting: 'lab',
        actors: [
          { art: 'person:grigorov', x: 28, y: 58, size: 18, move: 'in-left', label: 'Stamen Grigorov' },
          { art: 'yogurt', x: 68, y: 52, size: 18, move: 'bounce' },
        ],
      },
      {
        head: 'Under the microscope',
        text: 'He found tiny living bacteria in it. These friendly helpers eat some of milk’s natural sugar and make it thick and tangy. That’s how milk becomes yogurt!',
        setting: 'lab',
        actors: [
          { art: 'magnifier', x: 30, y: 50, size: 20, move: 'tilt' },
          { art: 'germ', x: 64, y: 44, size: 10, move: 'float' },
          { art: 'germ', x: 74, y: 58, size: 9, move: 'float', delay: 0.4 },
          { art: 'milk', x: 84, y: 44, size: 12 },
        ],
      },
      {
        head: 'Plain or fruit?',
        text: 'Plain yogurt has only milk’s natural sugar. Many fruit yogurts also have sugar added, even in a smaller cup.',
        setting: 'store',
        actors: [
          { art: 'yogurt', x: 34, y: 54, size: 18 },
          { art: 'fruit-yogurt', x: 68, y: 54, size: 16, move: 'bounce' },
        ],
      },
      {
        head: 'Check both ways',
        text: 'Detectives compare per 100 grams and per serving. A smaller cup can still have more sugar.',
        setting: 'store',
        actors: [
          { art: 'pip:think', x: 26, y: 56, size: 18 },
          { art: 'label', x: 66, y: 52, size: 22, move: 'float' },
        ],
      },
    ],
  },
  'detect-challenge': {
    kind: 'story',
    title: 'The case of the mystery snack',
    tag: 'Story time',
    beats: [
      {
        head: 'A new case',
        text: 'Detective Pip finds two snacks on the table: a bottle of fruit punch and a fresh orange. Which one has more fiber?',
        setting: 'kitchen',
        actors: [
          { art: 'pip:think', x: 20, y: 56, size: 18 },
          { art: 'cola', x: 52, y: 54, size: 14, move: 'drop' },
          { art: 'orange', x: 76, y: 54, size: 16, move: 'drop', delay: 0.3 },
        ],
      },
      {
        head: 'Clue one: the label',
        text: 'The punch label shows lots of added sugar and no fiber at all.',
        setting: 'kitchen',
        actors: [{ art: 'label', x: 50, y: 50, size: 26, move: 'tilt' }],
        fx: [{ kind: 'tag', x: 50, y: 20, text: 'Added sugar' }],
      },
      {
        head: 'Clue two: whole fruit',
        text: 'The orange has natural sugar, and its fiber is still inside, because it’s whole.',
        setting: 'kitchen',
        actors: [
          { art: 'orange', x: 50, y: 52, size: 22, move: 'glow' },
          { art: 'magnifier', x: 78, y: 48, size: 14, move: 'tilt' },
        ],
      },
      {
        head: 'Case closed',
        text: 'The orange wins on fiber! Detectives compare fair amounts, check the kind of fat and sugar, and read the label.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:celebrate', x: 34, y: 56, size: 20, move: 'bounce' },
          { art: 'trophy', x: 72, y: 52, size: 16, move: 'glow' },
        ],
        fx: [{ kind: 'sparkle', x: 34, y: 26 }],
      },
    ],
  },
};
