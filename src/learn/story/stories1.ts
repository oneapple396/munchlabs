import type { StoryScreen } from './types';

/** Unit 1, Fuel Your Body: one real experiment or story per lesson. Facts checked against the history of science. */
export const STORIES_1: Record<string, StoryScreen> = {
  'fuel-why-eat': {
    kind: 'story',
    title: 'The guinea pig and the ice',
    tag: 'Real experiment',
    when: 'Paris, 1782',
    beats: [
      {
        head: 'A big question',
        text: 'Two scientists in France, Antoine Lavoisier and Pierre-Simon Laplace, wondered why a living body stays warm, even when it is resting.',
        setting: 'lab',
        actors: [
          { art: 'person:lavoisier', x: 30, y: 58, size: 18, move: 'in-left', label: 'Lavoisier' },
          { art: 'person:laplace', x: 70, y: 58, size: 18, move: 'in-right', label: 'Laplace' },
        ],
        fx: [{ kind: 'say', x: 50, y: 22, text: 'Why are we warm?' }],
      },
      {
        head: 'A box of ice',
        text: 'They built a box packed with ice and put a guinea pig in the middle, safe and comfy. Its body heat slowly melted some of the ice, and they caught the water that dripped out.',
        setting: 'lab',
        actors: [
          { art: 'water', x: 50, y: 50, size: 30, move: 'pulse' },
          { art: 'buddy:momo:sleep:rest', x: 50, y: 50, size: 14, move: 'float' },
        ],
        fx: [
          { kind: 'drops', x: 50, y: 82 },
          { kind: 'tag', x: 50, y: 14, text: 'Ice box' },
        ],
      },
      {
        head: 'Slow burning',
        text: 'The guinea pig was only resting, but it still made heat. They decided that breathing and using food is like a very slow, gentle fire inside the body.',
        setting: 'lab',
        actors: [
          { art: 'buddy:momo:happy:rest', x: 34, y: 56, size: 20, move: 'pulse' },
          { art: 'lungs', x: 66, y: 50, size: 18, move: 'pulse', delay: 0.4 },
        ],
        fx: [
          { kind: 'heat', x: 34, y: 30 },
          { kind: 'arrow', from: [44, 50], to: [58, 50], label: 'air in, heat out' },
        ],
      },
      {
        head: 'What it means for you',
        text: 'Your body works the same way. Even asleep, your heart, lungs and brain keep using energy from food. That is one big reason we eat every day.',
        setting: 'night',
        actors: [
          { art: 'person:kid', x: 40, y: 60, size: 18, move: 'float' },
          { art: 'heart', x: 66, y: 46, size: 13, move: 'pulse' },
          { art: 'brain', x: 80, y: 62, size: 12, move: 'pulse', delay: 0.5 },
        ],
        fx: [{ kind: 'zzz', x: 46, y: 28 }],
      },
    ],
  },
  'fuel-journey': {
    kind: 'story',
    title: 'The doctor who watched a stomach',
    tag: 'Real experiment',
    when: 'Michigan, 1820s',
    beats: [
      {
        head: 'An unusual patient',
        text: 'A young man named Alexis St. Martin was hurt in an accident. Doctor William Beaumont helped him heal, but a small opening into his stomach stayed, and it did not hurt.',
        setting: 'hospital',
        actors: [
          { art: 'person:beaumont', x: 32, y: 58, size: 18, move: 'in-left', label: 'Dr. Beaumont' },
          { art: 'person:volunteer', x: 66, y: 58, size: 18, move: 'in-right', label: 'Alexis' },
        ],
      },
      {
        head: 'Food on a string',
        text: 'With Alexis’s help, Beaumont tied little bits of food to a silk string and placed them in the stomach. Every hour or so, he pulled them out to look.',
        setting: 'hospital',
        actors: [
          { art: 'stomach', x: 42, y: 52, size: 26, move: 'wobble' },
          { art: 'bread', x: 72, y: 38, size: 11, move: 'bounce' },
          { art: 'beef', x: 72, y: 64, size: 11, move: 'bounce', delay: 0.4 },
        ],
        fx: [{ kind: 'arrow', from: [66, 40], to: [50, 48] }],
      },
      {
        head: 'Melting away',
        text: 'The food got smaller and softer over the hours. Beaumont also took some stomach juice out in a jar, and it slowly broke food down even outside the body.',
        setting: 'lab',
        actors: [
          { art: 'beef', x: 34, y: 54, size: 18, move: 'shrink' },
          { art: 'water', x: 66, y: 56, size: 20, move: 'pulse' },
        ],
        fx: [{ kind: 'bubbles', x: 66, y: 44 }],
      },
      {
        head: 'What we learned',
        text: 'Digestion is chemistry, not just squishing. Stomach juices start breaking food down, and then the small intestine finishes the job and passes the nutrients into your blood.',
        setting: 'body',
        actors: [
          { art: 'stomach', x: 26, y: 46, size: 20, move: 'wobble' },
          { art: 'intestine', x: 54, y: 58, size: 22, move: 'pulse' },
          { art: 'blood', x: 82, y: 46, size: 14, move: 'pulse', delay: 0.4 },
        ],
        fx: [
          { kind: 'flow', from: [32, 52], to: [48, 58], color: '#E0614A' },
          { kind: 'flow', from: [62, 56], to: [78, 48], color: '#E0614A' },
        ],
      },
    ],
  },
  'fuel-groups': {
    kind: 'story',
    title: 'The first food guide for kids',
    tag: 'Science story',
    when: 'United States, 1916',
    beats: [
      {
        head: 'A helper for families',
        text: 'Over a hundred years ago, a scientist named Caroline Hunt wanted to help families feed their children well. Back then, many people did not know what different foods do.',
        setting: 'school',
        actors: [{ art: 'person:hunt', x: 34, y: 58, size: 19, move: 'in-left', label: 'Caroline Hunt' }, { art: 'book', x: 68, y: 52, size: 16, move: 'float' }],
      },
      {
        head: 'Sorting foods',
        text: 'She wrote a booklet called Food for Young Children. In it, she sorted foods into five groups, putting together foods that help the body in similar ways.',
        setting: 'school',
        actors: [
          { art: 'group:fruit', x: 18, y: 54, size: 13, move: 'drop' },
          { art: 'group:vegetable', x: 34, y: 54, size: 13, move: 'drop', delay: 0.2 },
          { art: 'group:grain', x: 50, y: 54, size: 13, move: 'drop', delay: 0.4 },
          { art: 'group:protein', x: 66, y: 54, size: 13, move: 'drop', delay: 0.6 },
          { art: 'group:dairy', x: 82, y: 54, size: 13, move: 'drop', delay: 0.8 },
        ],
      },
      {
        head: 'Easier choices',
        text: 'Groups made it easy to check: did we have something from different groups today? Families could mix and match the foods they liked and could get.',
        setting: 'kitchen',
        actors: [
          { art: 'person:grownup', x: 26, y: 58, size: 18, move: 'in-left' },
          { art: 'apple+bread+egg', x: 64, y: 54, size: 30, move: 'bounce' },
        ],
      },
      {
        head: 'Still used today',
        text: 'Food guides have changed many times since then, but the big idea stayed: grouping foods helps you eat a variety across the day.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:happy', x: 26, y: 56, size: 20 },
          { art: 'carrot+rice+milk', x: 66, y: 54, size: 30, move: 'bounce' },
        ],
        fx: [{ kind: 'sparkle', x: 66, y: 32 }],
      },
    ],
  },
  'fuel-calories': {
    kind: 'story',
    title: 'The room that measured energy',
    tag: 'Real experiment',
    when: 'Connecticut, 1890s',
    beats: [
      {
        head: 'How much energy is in food?',
        text: 'Wilbur Atwater wanted to measure how much energy different foods give a body. He needed a very clever tool.',
        setting: 'lab',
        actors: [{ art: 'person:atwater', x: 30, y: 58, size: 19, move: 'in-left', label: 'Wilbur Atwater' }, { art: 'bread+cheese', x: 70, y: 54, size: 24, move: 'bounce' }],
        fx: [{ kind: 'say', x: 52, y: 22, text: 'How much energy?' }],
      },
      {
        head: 'A room with a bed',
        text: 'His team built a small room with a bed, a table and a chair, where a volunteer could live for a few days. Water pipes in the walls measured every bit of heat the body gave off.',
        setting: 'lab',
        actors: [
          { art: 'person:volunteer', x: 48, y: 58, size: 18, move: 'walk' },
          { art: 'thermometer', x: 82, y: 46, size: 12, move: 'pulse' },
        ],
        fx: [
          { kind: 'heat', x: 48, y: 30 },
          { kind: 'flow', from: [10, 20], to: [90, 20], color: '#4FA3D8' },
        ],
      },
      {
        head: 'Counting carefully',
        text: 'They measured all the food that went in, and the heat and air that came out. From this, Atwater worked out how much energy carbs, protein and fat give.',
        setting: 'lab',
        actors: [{ art: 'person:atwater', x: 22, y: 58, size: 17, move: 'none' }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 46,
            h: 46,
            bars: [
              { label: 'Carbs', value: 4, color: '#FFCB52' },
              { label: 'Protein', value: 4, color: '#9B7BF5' },
              { label: 'Fat', value: 9, color: '#FF8F78' },
            ],
          },
        ],
      },
      {
        head: 'Calories on labels today',
        text: 'His numbers are still used to work out the calories on food labels. A calorie is just a way to measure energy. More calories doesn’t make a food better or worse.',
        setting: 'store',
        actors: [
          { art: 'label', x: 40, y: 52, size: 22, move: 'float' },
          { art: 'pip:curious', x: 72, y: 56, size: 18 },
        ],
      },
    ],
  },
  'fuel-processed': {
    kind: 'story',
    title: 'Two menus, one experiment',
    tag: 'Real experiment',
    when: 'Maryland, 2019',
    beats: [
      {
        head: 'A fair test',
        text: 'Scientist Kevin Hall invited 20 grown-up volunteers to live at a research center for a month. Each person tried two menus, two weeks each.',
        setting: 'hospital',
        actors: [
          { art: 'person:hall', x: 24, y: 58, size: 17, move: 'in-left', label: 'Kevin Hall' },
          { art: 'person:volunteer', x: 54, y: 60, size: 15, move: 'in-right', delay: 0.2 },
          { art: 'person:volunteer2', x: 76, y: 60, size: 15, move: 'in-right', delay: 0.4 },
        ],
      },
      {
        head: 'Menu one, menu two',
        text: 'One menu was mostly highly processed foods. The other was mostly whole and lightly processed foods. Both menus offered the same amounts of sugar, salt, fat and fiber, and people could eat as much as they wanted.',
        setting: 'kitchen',
        actors: [
          { art: 'nuggets+french-fries', x: 30, y: 52, size: 30, move: 'drop' },
          { art: 'chicken+sweet-potato+broccoli', x: 72, y: 52, size: 32, move: 'drop', delay: 0.3 },
        ],
        fx: [
          { kind: 'tag', x: 30, y: 20, text: 'Menu 1' },
          { kind: 'tag', x: 72, y: 20, text: 'Menu 2' },
        ],
      },
      {
        head: 'A surprise',
        text: 'With the highly processed menu, people ate faster and ate more food each day, even though they did not feel hungrier. The food was soft and quick to eat.',
        setting: 'kitchen',
        actors: [{ art: 'clock', x: 24, y: 50, size: 16, move: 'spin' }],
        fx: [
          {
            kind: 'bars',
            x: 64,
            y: 52,
            w: 42,
            h: 46,
            bars: [
              { label: 'Menu 1', value: 12, color: '#FF8F78' },
              { label: 'Menu 2', value: 10, color: '#58CC02' },
            ],
          },
        ],
      },
      {
        head: 'What it means',
        text: 'Highly processed foods are fine sometimes. But a pattern of mostly whole and lightly processed foods helps your body over the years.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:happy', x: 28, y: 56, size: 18 },
          { art: 'apple+carrot+black-beans', x: 66, y: 54, size: 32, move: 'bounce' },
        ],
      },
    ],
  },
  'fuel-carbs': {
    kind: 'story',
    title: 'The sugar the liver keeps',
    tag: 'Real experiment',
    when: 'Paris, 1850s',
    beats: [
      {
        head: 'A puzzling finding',
        text: 'Claude Bernard was a French scientist who studied how the body works. He found glucose, a kind of sugar, in the blood, even when the animals had eaten no sugar at all.',
        setting: 'lab',
        actors: [{ art: 'person:bernard', x: 30, y: 58, size: 19, move: 'in-left', label: 'Claude Bernard' }, { art: 'blood', x: 70, y: 50, size: 16, move: 'pulse' }],
        fx: [{ kind: 'say', x: 52, y: 22, text: 'Where did it come from?' }],
      },
      {
        head: 'The liver’s secret',
        text: 'He discovered that the liver stores a kind of starch, which he called glycogen. When the body needs fuel, the liver turns some of it back into glucose and sends it into the blood.',
        setting: 'body',
        actors: [
          { art: 'brick', x: 32, y: 52, size: 18, move: 'pulse', label: 'liver store' },
          { art: 'glucose', x: 70, y: 48, size: 14, move: 'float' },
        ],
        fx: [{ kind: 'flow', from: [40, 52], to: [64, 48], color: '#FFB300' }],
      },
      {
        head: 'From your plate',
        text: 'Most of that glucose first comes from carbs you eat, like rice, bread and fruit. Digestion breaks starch and sugar into glucose.',
        setting: 'kitchen',
        actors: [
          { art: 'rice+bread+banana', x: 32, y: 54, size: 32, move: 'bounce' },
          { art: 'glucose', x: 74, y: 52, size: 14, move: 'pulse' },
        ],
        fx: [{ kind: 'arrow', from: [50, 52], to: [66, 52] }],
      },
      {
        head: 'Fuel for every cell',
        text: 'Your blood carries glucose to every cell, so your brain can think and your muscles can move, all day long.',
        setting: 'body',
        actors: [
          { art: 'glucose', x: 22, y: 50, size: 12, move: 'float' },
          { art: 'brain', x: 56, y: 36, size: 16, move: 'pulse' },
          { art: 'muscle', x: 78, y: 64, size: 16, move: 'pulse', delay: 0.4 },
        ],
        fx: [
          { kind: 'flow', from: [26, 48], to: [50, 38], color: '#FFB300' },
          { kind: 'flow', from: [26, 52], to: [72, 64], color: '#FFB300' },
        ],
      },
    ],
  },
  'fuel-building': {
    kind: 'story',
    title: 'The missing building block',
    tag: 'Real experiment',
    when: 'Illinois, 1930s',
    beats: [
      {
        head: 'Protein puzzles',
        text: 'William Rose knew protein is built from small pieces called amino acids. He wanted to find out which ones a body must get from food.',
        setting: 'lab',
        actors: [{ art: 'person:rose', x: 28, y: 58, size: 19, move: 'in-left', label: 'William Rose' }, { art: 'amino-acids', x: 68, y: 50, size: 24, move: 'float' }],
      },
      {
        head: 'Mix and test',
        text: 'His team made special meals with mixes of amino acids instead of whole protein. With some mixes, young animals did not grow, so a piece must be missing.',
        setting: 'lab',
        actors: [
          { art: 'bead-coral+bead-yellow+bead-mint', x: 34, y: 50, size: 30, move: 'wobble' },
          { art: 'buddy:tiko:think:rest', x: 72, y: 56, size: 18 },
        ],
        fx: [{ kind: 'say', x: 72, y: 26, text: 'Something is missing!' }],
      },
      {
        head: 'Found it!',
        text: 'In 1935 they found the missing piece and named it threonine. Later, volunteers helped show which amino acids people need. Today we know there are nine we must get from food.',
        setting: 'lab',
        actors: [
          { art: 'bead-violet', x: 50, y: 46, size: 16, move: 'glow' },
          { art: 'person:rose', x: 20, y: 58, size: 16 },
        ],
        fx: [{ kind: 'sparkle', x: 50, y: 30 }, { kind: 'tag', x: 50, y: 74, text: 'Threonine' }],
      },
      {
        head: 'Your body, the builder',
        text: 'When you eat eggs, beans or fish, your body takes their protein apart into amino acids, then links them into new proteins to grow and repair.',
        setting: 'body',
        actors: [
          { art: 'egg+black-beans', x: 22, y: 52, size: 24 },
          { art: 'amino-acids', x: 52, y: 50, size: 20, move: 'float' },
          { art: 'muscle', x: 82, y: 52, size: 16, move: 'pulse' },
        ],
        fx: [
          { kind: 'arrow', from: [34, 50], to: [44, 50] },
          { kind: 'arrow', from: [62, 50], to: [74, 50] },
        ],
      },
    ],
  },
  'fuel-jobs': {
    kind: 'story',
    title: 'The chickens and the rice',
    tag: 'Real experiment',
    when: 'Java, 1890s',
    beats: [
      {
        head: 'A sickness called beriberi',
        text: 'Doctor Christiaan Eijkman was studying beriberi, an illness that made people weak. Then the chickens at his lab started getting weak too.',
        setting: 'farm',
        actors: [{ art: 'person:eijkman', x: 28, y: 58, size: 18, move: 'in-left', label: 'Dr. Eijkman' }, { art: 'hen', x: 66, y: 62, size: 16, move: 'shake' }],
      },
      {
        head: 'A change in food',
        text: 'He noticed the chickens had been fed polished white rice, with the brown outer layer taken off. When they got brown rice again, they got better.',
        setting: 'farm',
        actors: [
          { art: 'rice', x: 30, y: 52, size: 18, move: 'drop' },
          { art: 'hen', x: 66, y: 60, size: 18, move: 'bounce' },
        ],
        fx: [{ kind: 'arrow', from: [40, 52], to: [56, 58], label: 'brown rice' }, { kind: 'hearts', x: 66, y: 36 }],
      },
      {
        head: 'A tiny helper',
        text: 'Later scientists found the brown layer has a vitamin, now called thiamin or vitamin B1. The body needs only a little, but it cannot work well without it.',
        setting: 'lab',
        actors: [
          { art: 'magnifier', x: 40, y: 50, size: 20, move: 'tilt' },
          { art: 'star', x: 66, y: 46, size: 12, move: 'glow' },
        ],
        fx: [{ kind: 'sparkle', x: 66, y: 30 }],
      },
      {
        head: 'Each food, its own jobs',
        text: 'This was one of the clues that led to finding vitamins. Different foods bring different helpers, so eating a variety covers more jobs.',
        setting: 'kitchen',
        actors: [
          { art: 'orange+spinach+egg+milk', x: 50, y: 54, size: 40, move: 'bounce' },
          { art: 'pip:wow', x: 86, y: 60, size: 14 },
        ],
      },
    ],
  },
  'fuel-detective': {
    kind: 'story',
    title: 'The food book that measured everything',
    tag: 'Science story',
    when: 'England, 1940',
    beats: [
      {
        head: 'Two food detectives',
        text: 'Elsie Widdowson and Robert McCance worked together for about sixty years. They wanted to know exactly what is inside everyday foods.',
        setting: 'lab',
        actors: [
          { art: 'person:widdowson', x: 32, y: 58, size: 18, move: 'in-left', label: 'Elsie Widdowson' },
          { art: 'person:mccance', x: 68, y: 58, size: 18, move: 'in-right', label: 'Robert McCance' },
        ],
      },
      {
        head: 'Testing hundreds of foods',
        text: 'They cooked and tested hundreds of foods, measuring the protein, sugar, fat and minerals in each one. It took years of careful work.',
        setting: 'lab',
        actors: [
          { art: 'potato', x: 24, y: 52, size: 14, move: 'drop' },
          { art: 'cheese', x: 42, y: 52, size: 14, move: 'drop', delay: 0.2 },
          { art: 'apple', x: 60, y: 52, size: 14, move: 'drop', delay: 0.4 },
          { art: 'magnifier', x: 80, y: 48, size: 16, move: 'tilt' },
        ],
      },
      {
        head: 'A famous book',
        text: 'In 1940 they printed it all in a book of food tables. Food scientists in Britain still use newer versions of it today.',
        setting: 'school',
        actors: [{ art: 'book', x: 50, y: 52, size: 24, move: 'grow' }],
        fx: [{ kind: 'sparkle', x: 50, y: 28 }],
      },
      {
        head: 'You can be a detective too',
        text: 'Today, food data like theirs lets you compare foods yourself. Every food has several nutrients, and some surprise you.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:curious', x: 26, y: 56, size: 18 },
          { art: 'label', x: 64, y: 52, size: 22, move: 'float' },
        ],
      },
    ],
  },
  'fuel-meal': {
    kind: 'story',
    title: 'The toddlers who chose their food',
    tag: 'Real experiment',
    when: 'Ohio, 1930s',
    beats: [
      {
        head: 'A tray of choices',
        text: 'Doctor Clara Davis wondered what young children would eat if they could choose. At every meal, toddlers got a tray of plain, whole foods, like fruit, vegetables, grains, meat, eggs and milk.',
        setting: 'kitchen',
        actors: [
          { art: 'person:davis', x: 20, y: 58, size: 17, move: 'in-left', label: 'Dr. Davis' },
          { art: 'apple+carrot+oatmeal+egg+milk', x: 62, y: 54, size: 44, move: 'drop' },
        ],
      },
      {
        head: 'Funny days',
        text: 'Some days a child ate lots of bananas. Other days, mostly eggs or potatoes. One meal on its own often looked strange.',
        setting: 'kitchen',
        actors: [
          { art: 'person:toddler', x: 34, y: 62, size: 15, move: 'bounce' },
          { art: 'banana', x: 62, y: 48, size: 14, move: 'drop' },
          { art: 'banana', x: 76, y: 56, size: 14, move: 'drop', delay: 0.3 },
        ],
      },
      {
        head: 'Over many days',
        text: 'But over weeks, each child ate a wide mix of foods and grew well. Variety across many days was what mattered, not every single meal.',
        setting: 'kitchen',
        actors: [{ art: 'person:toddler', x: 22, y: 62, size: 14 }],
        fx: [
          {
            kind: 'bars',
            x: 62,
            y: 52,
            w: 54,
            h: 44,
            bars: [
              { label: 'Fruit', value: 5, color: '#FF8F78' },
              { label: 'Veg', value: 4, color: '#58CC02' },
              { label: 'Grains', value: 5, color: '#FFCB52' },
              { label: 'Protein', value: 4, color: '#9B7BF5' },
              { label: 'Dairy', value: 4, color: '#5B9BF8' },
            ],
          },
        ],
      },
      {
        head: 'Many ways to make a meal',
        text: 'The foods on those trays were all simple, whole foods. With good choices around, there are many different meals that work.',
        setting: 'kitchen',
        actors: [
          { art: 'taco', x: 26, y: 54, size: 16, move: 'bounce' },
          { art: 'sushi', x: 50, y: 54, size: 16, move: 'bounce', delay: 0.2 },
          { art: 'pasta', x: 74, y: 54, size: 16, move: 'bounce', delay: 0.4 },
        ],
      },
    ],
  },
  'fuel-challenge': {
    kind: 'story',
    title: 'Pip’s busy day',
    tag: 'Story time',
    beats: [
      {
        head: 'Breakfast',
        text: 'Pip eats oatmeal with a banana. Teeth and saliva start the work, then the stomach and small intestine break it into glucose and other nutrients.',
        setting: 'kitchen',
        actors: [
          { art: 'pip:happy', x: 30, y: 56, size: 20 },
          { art: 'oatmeal+banana', x: 68, y: 54, size: 26, move: 'bounce' },
        ],
      },
      {
        head: 'Play time',
        text: 'At the park, Pip’s blood carries glucose to the muscles for running, and to the brain for planning the next game.',
        setting: 'field',
        actors: [
          { art: 'pip:celebrate', x: 40, y: 56, size: 20, move: 'walk' },
          { art: 'ball', x: 76, y: 66, size: 10, move: 'bounce' },
        ],
      },
      {
        head: 'Building and fixing',
        text: 'At lunch, beans and cheese bring protein. Pip’s body takes it apart into amino acids and builds new muscle and skin.',
        setting: 'kitchen',
        actors: [
          { art: 'black-beans+cheese', x: 34, y: 54, size: 26 },
          { art: 'amino-acids', x: 70, y: 50, size: 18, move: 'float' },
        ],
        fx: [{ kind: 'arrow', from: [48, 52], to: [62, 50] }],
      },
      {
        head: 'Sleepy time',
        text: 'At night Pip sleeps, but the heart beats, the lungs breathe and the body keeps growing. Energy is used all day and all night.',
        setting: 'night',
        actors: [
          { art: 'pip:calm', x: 40, y: 60, size: 20, move: 'float' },
          { art: 'heart', x: 70, y: 48, size: 12, move: 'pulse' },
        ],
        fx: [{ kind: 'zzz', x: 46, y: 30 }],
      },
    ],
  },
};
