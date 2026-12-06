import type { StoryScreen } from './types';

/** Unit 5, Food Explorers: one real experiment or story per lesson. */
export const STORIES_5: Record<string, StoryScreen> = {
  'explore-senses': {
    kind: 'story',
    title: 'Supertasters',
    tag: 'Real experiment',
    when: 'United States, 1990s',
    beats: [
      {
        head: 'A tiny paper strip',
        text: 'Scientist Linda Bartoshuk gave people a tiny paper strip to put on their tongue. It had a harmless test chemical on it.',
        setting: 'lab',
        actors: [
          { art: 'person:bartoshuk', x: 28, y: 58, size: 18, move: 'in-left', label: 'Linda Bartoshuk' },
          { art: 'label', x: 68, y: 50, size: 16, move: 'float' },
        ],
      },
      {
        head: 'Three answers',
        text: 'Some people tasted nothing at all. Some tasted it a little bitter. And some made a face: super bitter!',
        setting: 'lab',
        actors: [
          { art: 'person:kid', x: 22, y: 60, size: 15, move: 'none' },
          { art: 'person:kid2', x: 50, y: 60, size: 15, move: 'tilt' },
          { art: 'person:kid3', x: 78, y: 60, size: 15, move: 'shake' },
        ],
        fx: [
          { kind: 'say', x: 22, y: 20, text: 'Nothing?' },
          { kind: 'say', x: 50, y: 20, text: 'A bit bitter' },
          { kind: 'say', x: 78, y: 20, text: 'Yuck! So strong!' },
        ],
      },
      {
        head: 'Supertasters',
        text: 'She called the third group supertasters. They often have more taste buds, so strong flavors like bitter greens taste stronger to them.',
        setting: 'body',
        actors: [{ art: 'mouth', x: 50, y: 50, size: 26, move: 'pulse' }],
        fx: [{ kind: 'sparkle', x: 50, y: 28 }],
      },
      {
        head: 'Try it: hold your nose',
        text: 'With a grown-up, hold your nose and taste a jelly bean or a strawberry, then let go. The flavor rushes in, because much of flavor comes from your nose!',
        setting: 'kitchen',
        actors: [
          { art: 'nose', x: 34, y: 50, size: 18, move: 'pulse' },
          { art: 'strawberries', x: 68, y: 54, size: 18, move: 'bounce' },
        ],
        fx: [{ kind: 'flow', from: [62, 50], to: [42, 46], color: '#FF5A7A' }],
      },
    ],
  },
  'explore-texture': {
    kind: 'story',
    title: 'The sound of crunch',
    tag: 'Real experiment',
    when: 'Oxford, 2004',
    beats: [
      {
        head: 'Chips and headphones',
        text: 'Scientists Charles Spence and Massimiliano Zampini asked volunteers to bite potato chips while wearing headphones.',
        setting: 'lab',
        actors: [
          { art: 'person:spence', x: 26, y: 58, size: 17, move: 'in-left', label: 'Charles Spence' },
          { art: 'person:volunteer', x: 62, y: 58, size: 17, move: 'in-right' },
          { art: 'potato-chips', x: 84, y: 54, size: 12, move: 'bounce' },
        ],
      },
      {
        head: 'A sneaky trick',
        text: 'The headphones played back the sound of each crunch. Sometimes the scientists made it louder, sometimes quieter.',
        setting: 'lab',
        actors: [{ art: 'person:volunteer', x: 40, y: 58, size: 18, move: 'none' }],
        fx: [
          { kind: 'ring', x: 40, y: 36 },
          { kind: 'say', x: 72, y: 26, text: 'CRUNCH!' },
        ],
      },
      {
        head: 'Louder tasted fresher',
        text: 'The chips were all the same, but when the crunch sounded louder, people said the chips felt crispier and fresher. Your ears help you taste!',
        setting: 'lab',
        actors: [{ art: 'potato-chips', x: 20, y: 48, size: 14, move: 'pulse' }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 46,
            h: 46,
            bars: [
              { label: 'Quiet', value: 2, color: '#9B7BF5' },
              { label: 'Loud', value: 5, color: '#FF9600' },
            ],
          },
          { kind: 'tag', x: 62, y: 18, text: 'How crispy' },
        ],
      },
      {
        head: 'Crunchy, creamy, juicy',
        text: 'Texture is part of flavor. Juicy foods like watermelon and cucumber are full of water, while crunchy carrots snap.',
        setting: 'kitchen',
        actors: [{ art: 'watermelon+carrot+yogurt', x: 50, y: 54, size: 40, move: 'bounce' }],
      },
    ],
  },
  'explore-cooking': {
    kind: 'story',
    title: 'Why toast turns brown',
    tag: 'Science story',
    when: 'France, 1912',
    beats: [
      {
        head: 'A browning mystery',
        text: 'Louis-Camille Maillard was a French chemist. He heated tiny bits of sugar with the building blocks of protein, to see what happened.',
        setting: 'lab',
        actors: [
          { art: 'person:maillard', x: 28, y: 58, size: 18, move: 'in-left', label: 'Louis-Camille Maillard' },
          { art: 'glucose+amino-acids', x: 68, y: 50, size: 26, move: 'float' },
        ],
      },
      {
        head: 'Brown and tasty',
        text: 'They turned brown and made new smells. This change, now called the Maillard reaction, is why toast, roasted veggies and grilled foods turn brown and smell so good.',
        setting: 'kitchen',
        actors: [
          { art: 'bread', x: 34, y: 54, size: 18, move: 'pulse' },
          { art: 'pot', x: 68, y: 56, size: 18 },
        ],
        fx: [{ kind: 'steam', x: 68, y: 36 }, { kind: 'heat', x: 34, y: 34 }],
      },
      {
        head: 'Heat changes food',
        text: 'Heat changes color and texture. It can also lower vitamin C, so raw or lightly cooked veggies keep more.',
        setting: 'kitchen',
        actors: [
          { art: 'broccoli', x: 34, y: 54, size: 18, move: 'bounce' },
          { art: 'pot', x: 68, y: 56, size: 18, move: 'shake' },
        ],
      },
      {
        head: 'Color can’t tell you everything',
        text: 'Brown on the outside doesn’t mean meat is cooked safely inside. Grown-up cooks use a food thermometer to check.',
        setting: 'kitchen',
        actors: [
          { art: 'person:cook', x: 28, y: 58, size: 18 },
          { art: 'thermometer', x: 62, y: 50, size: 16, move: 'tilt' },
          { art: 'chicken', x: 80, y: 56, size: 14 },
        ],
      },
    ],
  },
  'explore-origin': {
    kind: 'story',
    title: 'The seed explorer',
    tag: 'Science story',
    when: 'Russia and the world, 1920s',
    beats: [
      {
        head: 'Where did crops come from?',
        text: 'Nikolai Vavilov wanted to know where wheat, beans, apples and other food plants first grew wild.',
        setting: 'farm',
        actors: [
          { art: 'person:vavilov', x: 28, y: 58, size: 18, move: 'in-left', label: 'Nikolai Vavilov' },
          { art: 'wheat', x: 68, y: 54, size: 18, move: 'wobble' },
        ],
      },
      {
        head: 'Around the world',
        text: 'He traveled to dozens of countries, across mountains and deserts, collecting seeds from farms and wild plants.',
        setting: 'world',
        actors: [{ art: 'person:vavilov', x: 30, y: 50, size: 13, move: 'walk' }],
        fx: [
          { kind: 'arrow', from: [20, 40], to: [50, 30] },
          { kind: 'arrow', from: [50, 30], to: [76, 64] },
        ],
      },
      {
        head: 'A giant seed bank',
        text: 'He found the places where many crops first came from, and his team built one of the world’s first big seed banks to keep seeds safe.',
        setting: 'lab',
        actors: [
          { art: 'chest', x: 50, y: 54, size: 22, move: 'grow' },
          { art: 'plant', x: 22, y: 54, size: 13, move: 'bounce' },
          { art: 'wheat', x: 78, y: 54, size: 13, move: 'bounce', delay: 0.3 },
        ],
      },
      {
        head: 'Every food has a start',
        text: 'Every food starts as a plant or an animal. Wheat becomes flour and then bread, cows give milk, and hens lay eggs.',
        setting: 'farm',
        actors: [
          { art: 'wheat', x: 18, y: 54, size: 12 },
          { art: 'mill', x: 36, y: 52, size: 14 },
          { art: 'bread', x: 54, y: 54, size: 12, move: 'bounce' },
          { art: 'cow', x: 78, y: 56, size: 16 },
        ],
        fx: [{ kind: 'arrow', from: [24, 54], to: [30, 54] }, { kind: 'arrow', from: [42, 54], to: [48, 54] }],
      },
    ],
  },
  'explore-many': {
    kind: 'story',
    title: 'Three hundred peanut ideas',
    tag: 'Science story',
    when: 'Alabama, early 1900s',
    beats: [
      {
        head: 'Tired soil',
        text: 'George Washington Carver was a scientist and teacher. Farmers near him grew cotton year after year, and their soil was getting worn out.',
        setting: 'farm',
        actors: [
          { art: 'person:carver', x: 28, y: 58, size: 18, move: 'in-left', label: 'George Washington Carver' },
          { art: 'plant', x: 70, y: 58, size: 16, move: 'shrink' },
        ],
      },
      {
        head: 'Plant peanuts!',
        text: 'He showed that growing peanuts and sweet potatoes could help the soil. But then farmers had lots of peanuts. What could they do with them all?',
        setting: 'farm',
        actors: [
          { art: 'peanut-butter', x: 36, y: 54, size: 16, move: 'drop' },
          { art: 'sweet-potato', x: 66, y: 54, size: 16, move: 'drop', delay: 0.3 },
        ],
        fx: [{ kind: 'say', x: 50, y: 22, text: 'So many peanuts!' }],
      },
      {
        head: 'So many ideas',
        text: 'In his lab, he came up with about three hundred uses for peanuts, and many for sweet potatoes, from foods to dyes and more.',
        setting: 'lab',
        actors: [{ art: 'person:carver', x: 24, y: 58, size: 16 }],
        fx: [
          { kind: 'tag', x: 60, y: 30, text: 'about 300 ideas!' },
          { kind: 'sparkle', x: 72, y: 50 },
          { kind: 'sparkle', x: 52, y: 60 },
        ],
      },
      {
        head: 'One food, many dishes',
        text: 'One ingredient can become many foods. Milk becomes cheese and yogurt. Wheat becomes bread and pasta. Soybeans become tofu and soy drink.',
        setting: 'kitchen',
        actors: [
          { art: 'milk', x: 18, y: 54, size: 12 },
          { art: 'cheese+yogurt', x: 40, y: 54, size: 20, move: 'bounce' },
          { art: 'wheat', x: 62, y: 54, size: 12 },
          { art: 'bread+pasta', x: 84, y: 54, size: 20, move: 'bounce', delay: 0.3 },
        ],
      },
    ],
  },
  'explore-world': {
    kind: 'story',
    title: 'When foods crossed the ocean',
    tag: 'Science story',
    when: 'After 1492',
    beats: [
      {
        head: 'Two halves of the world',
        text: 'Long ago, some foods grew only in the Americas, like tomatoes, potatoes, corn, chili peppers and chocolate. Others grew only in Europe, Africa and Asia.',
        setting: 'world',
        actors: [
          { art: 'tomato+potato+corn', x: 24, y: 50, size: 28, move: 'bounce' },
          { art: 'wheat+orange+rice', x: 76, y: 50, size: 28, move: 'bounce', delay: 0.3 },
        ],
      },
      {
        head: 'Ships carried seeds',
        text: 'When ships began sailing across the Atlantic Ocean, they carried seeds, plants and animals both ways.',
        setting: 'ship',
        actors: [{ art: 'chest-open', x: 50, y: 70, size: 16, move: 'bounce' }],
        fx: [
          { kind: 'arrow', from: [14, 40], to: [86, 40] },
          { kind: 'arrow', from: [86, 52], to: [14, 52] },
        ],
      },
      {
        head: 'New favorite foods',
        text: 'Tomatoes went to Italy and became pasta sauce. Chili peppers went to India and Thailand. Wheat, oranges and cows came to the Americas.',
        setting: 'world',
        actors: [
          { art: 'tomato', x: 54, y: 30, size: 12, move: 'float' },
          { art: 'pasta', x: 66, y: 44, size: 14, move: 'grow', delay: 0.5 },
          { art: 'cow', x: 24, y: 66, size: 14, move: 'in-right' },
        ],
      },
      {
        head: 'Food travels',
        text: 'Every food has a home place, and many traveled the world. Every food culture is worth exploring, one curious bite at a time.',
        setting: 'party',
        actors: [
          { art: 'taco', x: 24, y: 54, size: 14, move: 'bounce' },
          { art: 'sushi', x: 44, y: 54, size: 14, move: 'bounce', delay: 0.2 },
          { art: 'pizza', x: 64, y: 54, size: 14, move: 'bounce', delay: 0.4 },
          { art: 'hummus', x: 84, y: 54, size: 14, move: 'bounce', delay: 0.6 },
        ],
      },
    ],
  },
  'explore-challenge': {
    kind: 'story',
    title: 'Pip’s tasting adventure',
    tag: 'Story time',
    beats: [
      {
        head: 'Something new',
        text: 'At a friend’s house, Pip sees a fruit never seen before: a spiky pineapple!',
        setting: 'kitchen',
        actors: [
          { art: 'pip:wow', x: 30, y: 56, size: 20 },
          { art: 'pineapple', x: 68, y: 52, size: 20, move: 'wobble' },
        ],
      },
      {
        head: 'Explore first',
        text: 'Pip looks closely, touches the rough skin and smells the sweet smell. Exploring counts, even before tasting.',
        setting: 'kitchen',
        actors: [
          { art: 'eye', x: 26, y: 46, size: 12, move: 'pulse' },
          { art: 'nose', x: 46, y: 50, size: 12, move: 'pulse', delay: 0.3 },
          { art: 'pineapple', x: 74, y: 52, size: 18 },
        ],
      },
      {
        head: 'Ask questions',
        text: 'Pip asks where it grows and how it’s eaten. Pineapples grow on low plants, not trees!',
        setting: 'farm',
        actors: [
          { art: 'pip:curious', x: 30, y: 56, size: 18 },
          { art: 'plant', x: 70, y: 58, size: 18, move: 'bounce' },
        ],
        fx: [{ kind: 'say', x: 30, y: 22, text: 'Where does it grow?' }],
      },
      {
        head: 'A tiny explorer bite',
        text: 'Pip decides to try a tiny bite. Juicy and tangy! It’s always okay to say “not today” too.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:celebrate', x: 40, y: 56, size: 20, move: 'bounce' },
          { art: 'pineapple', x: 74, y: 54, size: 14 },
        ],
        fx: [{ kind: 'sparkle', x: 40, y: 26 }],
      },
    ],
  },
};
