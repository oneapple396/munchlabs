import type { Screen } from './types';
import { INTROS_2 } from './intros2';

type Read = Extract<Screen, { kind: 'read' }>;
export type Intro = Omit<Read, 'kind'>;

/**
 * Every lesson opens with an explainer that answers its big question in plain words, before any quiz: a few short
 * sections, each with a heading, and key words to tap. A live diagram drawn for the lesson (src/learn/live) follows
 * the sections as they are read. Facts come from each lesson's own sources (see the lesson's `sources`).
 * Review lessons (the challenges) skip it: they revisit what was already explained.
 * Everything here is read aloud, so it is part of the narration clips (scripts/narration-text.ts).
 */
const INTROS_1: Record<string, Intro> = {
  /* ---------------------------------------------------------------- Unit 1: Fuel Your Body */
  'fuel-why-eat': {
    title: 'Why do we eat?',
    art: 'apple',
    sections: [
      {
        head: 'The energy you can’t see',
        text: 'Your body is like a busy town that never closes. Even right now, while you sit still, your heart is pumping blood, your lungs are breathing and your brain is thinking. All of that work needs energy, and your energy comes from food. In fact, most of the energy you use each day goes to these hidden jobs, not to running and playing.',
      },
      {
        head: 'Building blocks for growing',
        text: 'Food also gives your body building materials. You are growing all the time: your bones get longer, your muscles get stronger, and a scraped knee grows brand new skin. Your body builds all of those new parts from the food you eat, a bit like building with blocks.',
      },
      {
        head: 'Different foods, different jobs',
        text: 'Foods help in different ways. Bread and rice bring lots of energy, beans and eggs bring building materials, and fruits and vegetables bring vitamins that help your eyes, skin and gut do their jobs. No single food does everything, so eating a mix of foods is a smart idea.',
      },
      {
        head: 'Your body sends signals',
        text: 'Your body even tells you what it needs. When your tummy rumbles and you feel hungry, your body is asking for more fuel. As you eat, your stomach stretches and sends a message to your brain, and after a while you feel full: that means you have had enough for now.',
      },
    ],
    words: [
      { term: 'Energy', text: 'The power your body uses to breathe, think, move and grow. It comes from food.' },
      { term: 'Nutrients', text: 'The useful parts of food that your body uses, like protein, vitamins and minerals.' },
      { term: 'Hunger', text: 'Your body’s signal that it needs food. Feeling full is the signal that you have had enough.' },
    ],
  },
  'fuel-journey': {
    title: 'The food journey',
    art: 'tummy',
    sections: [
      {
        head: 'Mouth: chomp and mix',
        text: 'When you take a bite, your food starts a long trip through your body. Your teeth chop and grind it into small pieces, and your tongue rolls it around. Your spit, called saliva, makes the food wet and slippery, and it starts breaking down starch right away.',
      },
      {
        head: 'Esophagus: the squeezing slide',
        text: 'When you swallow, the food goes down a stretchy tube called the esophagus. It doesn’t just fall! Rings of muscle squeeze behind the food, one after another, pushing it down to your stomach. That’s why you could even swallow while hanging upside down.',
      },
      {
        head: 'Stomach: the mixing bag',
        text: 'Your stomach is a stretchy, muscly bag. It squeezes and churns the food and mixes it with strong acid and enzymes, which are helpers that cut food into tiny pieces. After a few hours the food has turned into a thick, soupy mix.',
      },
      {
        head: 'Small intestine: into the blood',
        text: 'Next comes the small intestine, a long, coiled tube. Its walls are covered in millions of tiny finger shapes called villi. The tiny bits of nutrients pass through the villi into your blood, and your blood carries them all around your body.',
      },
      {
        head: 'Large intestine: the last stop',
        text: 'What your body can’t use moves into the large intestine, a wider tube. It soaks up water and makes the leftovers firmer. Finally, the rest leaves your body as poop. From bite to poop, the whole trip usually takes a day or more!',
      },
    ],
    words: [
      { term: 'Saliva', text: 'The spit in your mouth. It makes food wet and starts breaking down starch.' },
      { term: 'Enzymes', text: 'Helpers your body makes to cut food into tiny pieces.' },
      { term: 'Villi', text: 'Tiny finger shapes on the wall of the small intestine that let nutrients into your blood.' },
    ],
  },
  'fuel-groups': {
    title: 'Meet the food groups',
    art: 'broccoli',
    sections: [
      {
        head: 'Sorting thousands of foods',
        text: 'There are thousands of foods in the world, so scientists sort foods that are alike into food groups. In the United States there are five: fruits, vegetables, grains, protein foods, and dairy and soy. Foods in the same group bring similar nutrients.',
      },
      {
        head: 'What each group brings',
        text: 'Each group is good at something. Fruits and vegetables bring vitamins, minerals and fiber. Grains like bread, rice and oats bring energy. Protein foods like beans, eggs and fish bring building materials. Dairy and soy, like milk, yogurt and soy drink, bring calcium for your bones.',
      },
      {
        head: 'Tricky foods',
        text: 'Some foods are tricky! Beans and lentils can count as a vegetable or as a protein food, because they bring the nutrients of both. A food like a sandwich, a burrito or a pizza mixes several groups in one.',
      },
      {
        head: 'A mix across the week',
        text: 'You don’t need every group at every single meal. What helps most is eating lots of different foods across the day and the week. That way your body gets all the different things it needs, a little from here and a little from there.',
      },
    ],
    words: [
      { term: 'Food group', text: 'A set of foods that are alike and bring similar nutrients, like fruits or grains.' },
      { term: 'Variety', text: 'Eating lots of different foods, not the same ones every time.' },
      { term: 'Protein foods', text: 'Foods like beans, eggs, fish, meat, nuts and tofu that bring building materials.' },
    ],
  },
  'fuel-calories': {
    title: 'What is a calorie?',
    art: 'bolt',
    sections: [
      {
        head: 'A unit for energy',
        text: 'A calorie is a unit, like an inch or a minute. Inches measure length and minutes measure time; calories measure how much energy a food gives your body. When a label says a food has 100 calories, it is telling you how much energy is inside.',
      },
      {
        head: 'Some foods pack more',
        text: 'Different foods have different amounts. A handful of nuts has lots of calories, and a bowl of cucumber slices has very few. More calories means more energy. It does not make a food better or worse: a runner might need lots of energy, and a crunchy snack of cucumber is lovely too.',
      },
      {
        head: 'Every body is different',
        text: 'Everybody needs a different amount of energy. It depends on your age, how fast you are growing, your body size and how active you are, and it changes as you grow. The numbers you may see in books are rough guesses for big groups of people, not numbers for kids to count.',
      },
      {
        head: 'Listen to your body',
        text: 'You don’t need to count anything. Your hunger and fullness are better guides: they help your body take in about the energy it needs, day after day.',
      },
    ],
    words: [
      { term: 'Calorie', text: 'A unit that measures how much energy food gives your body.' },
      { term: 'Unit', text: 'A fixed amount used to measure things, like a meter, a minute or a calorie.' },
      { term: 'Estimate', text: 'A careful guess. Energy charts are estimates for groups, not exact numbers for you.' },
    ],
  },
  'fuel-processed': {
    title: 'What does processed mean?',
    art: 'peas',
    sections: [
      {
        head: 'Changing how food grew',
        text: 'Processing means changing a food from the way it grew. Washing and freezing peas, cooking beans and putting them in a can, or turning milk into plain yogurt are all kinds of processing. Many of these foods are full of nutrients, and they make cooking quicker and food last longer.',
      },
      {
        head: 'Many factory steps',
        text: 'Some foods go through many steps in a factory, with ingredients you wouldn’t find in a home kitchen, like colors and flavors made in a lab. These are called highly processed foods. Many of them, like some chips, candy and sweet cereals, have lots of added sugar, salt or saturated fat, and not much fiber.',
      },
      {
        head: 'What you eat most days',
        text: 'No single food decides how your body feels. What matters most is what you eat most days, over months and years. Scientists suggest eating mostly whole and lightly processed foods, like fruit, vegetables, beans and whole grains, and enjoying highly processed foods some of the time.',
      },
    ],
    words: [
      { term: 'Processing', text: 'Changing food from the way it grew, like freezing, cooking, canning or mixing.' },
      { term: 'Highly processed', text: 'Made in many factory steps, often with lots of added sugar, salt or saturated fat.' },
      { term: 'Whole food', text: 'A food close to the way it grew, like an apple, an egg or a bag of oats.' },
    ],
  },
  'fuel-carbs': {
    title: 'Carbs: your body’s fuel',
    art: 'bread',
    sections: [
      {
        head: 'Three kinds of carbs',
        text: 'Carbohydrates, or carbs for short, are one of your body’s main fuels. There are three kinds: sugars, like the natural sugar in fruit and milk; starches, found in bread, rice, pasta and potatoes; and fiber, the tough part of plants.',
      },
      {
        head: 'Snipped into glucose',
        text: 'A starch is a long chain of tiny sugars called glucose, joined together like beads. When you eat it, enzymes in your mouth and gut snip the chain apart into single glucose beads, small enough to pass into your blood.',
      },
      {
        head: 'Fuel for every cell',
        text: 'Your blood carries glucose to every cell, from your brain to your toes. Your cells burn it for energy, a bit like a car uses fuel. Your brain is a big glucose user: it runs on it all day long.',
      },
      {
        head: 'Fiber goes its own way',
        text: 'Fiber is different. Your body can’t snip most of it apart, so it travels all the way through your gut and helps food keep moving. And here’s a surprise: lots of carb foods don’t taste sweet at all. Potatoes, rice and pasta are full of starch.',
      },
    ],
    words: [
      { term: 'Carbohydrates', text: 'Sugars, starches and fiber. Sugars and starches are your body’s main fuel.' },
      { term: 'Glucose', text: 'A small sugar your blood carries to your cells for energy.' },
      { term: 'Starch', text: 'A carb made of lots of glucose joined together, found in bread, rice and potatoes.' },
    ],
  },
  'fuel-building': {
    title: 'Protein: the body’s builder',
    art: 'egg',
    sections: [
      {
        head: 'Chains of beads',
        text: 'Protein is your body’s building material. Every protein is a long chain made of small links called amino acids, a bit like a necklace made of beads. There are 20 kinds of amino acids, and your body joins them in different orders to make thousands of different proteins.',
      },
      {
        head: 'Taking the chains apart',
        text: 'When you eat foods with protein, like beans, eggs, fish, milk or tofu, your stomach and small intestine break the chains apart into single amino acids. Your blood carries the loose beads to your cells.',
      },
      {
        head: 'Building new chains',
        text: 'Inside your cells, the beads are linked into new chains in a new order: the exact proteins your body needs. Each chain then folds into its own shape, and its shape decides its job.',
      },
      {
        head: 'Proteins at work',
        text: 'Proteins do a huge number of jobs. They build muscle and skin, enzymes help digest food, antibodies fight germs, and some carry messages around your body. Some amino acids can only come from food, and kids need protein every day because they are growing.',
      },
    ],
    words: [
      { term: 'Protein', text: 'A building material made of chains of amino acids. It builds muscle, skin and much more.' },
      { term: 'Amino acids', text: 'The small links that join together to make proteins.' },
      { term: 'Antibodies', text: 'Proteins that help your body fight germs.' },
    ],
  },
  'fuel-jobs': {
    title: 'Different foods, different jobs',
    art: 'carrot',
    sections: [
      {
        head: 'A team of nutrients',
        text: 'Your body is like a team where every player has a job. The players are nutrients. Protein builds and repairs, calcium makes bones strong, and iron helps your blood carry oxygen. Vitamin A helps your eyes see in dim light, vitamin C helps cuts and scrapes heal, and fiber keeps your gut moving.',
      },
      {
        head: 'Every food has its own mix',
        text: 'Each food carries its own mix of nutrients. Milk brings lots of calcium but almost no fiber. Beans bring protein and fiber together. Oranges are packed with vitamin C. No single food has everything, not even the most famous ones.',
      },
      {
        head: 'Together they cover the team',
        text: 'That is why eating different kinds of foods matters. Each food covers some jobs, and together they cover the whole team. In this lesson you’ll find out which nutrient does which job.',
      },
    ],
    words: [
      { term: 'Vitamins', text: 'Nutrients with letter names, like A and C, that you need in small amounts.' },
      { term: 'Minerals', text: 'Nutrients like calcium and iron that come from the earth and end up in food.' },
      { term: 'Fiber', text: 'The part of plant foods your body can’t break down. It helps food move through your gut.' },
    ],
  },
  'fuel-detective': {
    title: 'Be a food detective',
    art: 'magnifier',
    sections: [
      {
        head: 'Scientists measure',
        text: 'Scientists don’t guess what’s inside food: they measure it. In the United States, a team at the Department of Agriculture tests thousands of foods in the lab and shares the results in a big free database, so anyone can look up how much protein, fiber or calcium a food has.',
      },
      {
        head: 'Surprises in the data',
        text: 'When detectives look at the real numbers, they find surprises. Every food has several nutrients, not just one. Some foods you might not expect turn out to be great sources of something, and some foods bring two or three helpers at once.',
      },
      {
        head: 'Your turn to investigate',
        text: 'In this lesson you’ll use that real food data to find clues. Look carefully, compare amounts, and don’t be surprised if a food breaks the pattern you expected.',
      },
    ],
    words: [
      { term: 'Data', text: 'Facts that have been measured or counted, like how much fiber is in an apple.' },
      { term: 'Database', text: 'A big, organized collection of data that you can search.' },
      { term: 'Good source', text: 'A food that gives a lot of a nutrient in one serving.' },
    ],
  },
  'fuel-meal': {
    title: 'Make a meal',
    art: 'pot',
    sections: [
      {
        head: 'A meal is a team',
        text: 'A meal is a team of foods. When you put foods from different groups together, the meal brings energy to run on, building materials to grow, and helpers like vitamins and minerals. A bowl of rice with beans and vegetables does a lot of jobs at once.',
      },
      {
        head: 'Many right answers',
        text: 'There isn’t one right meal. Pasta with tomato sauce and a salad, a tortilla with eggs and peppers, or soup with bread can all bring several food groups. You can mix and match foods you like.',
      },
      {
        head: 'Every family’s table',
        text: 'Families eat in many different ways, with different foods, times and traditions. All of them can make meals that work. In this lesson you’ll build your own and see what each food brings.',
      },
    ],
    words: [
      { term: 'Meal', text: 'A group of foods eaten together, like breakfast, lunch or dinner.' },
      { term: 'Food group', text: 'A set of foods that are alike and bring similar nutrients.' },
      { term: 'Tradition', text: 'A way of doing things that a family or culture passes down, including food.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 2: Build and Move */
  'move-muscles': {
    title: 'Muscles on the move',
    art: 'grow',
    sections: [
      {
        head: 'Muscles pull on bones',
        text: 'You have more than 600 muscles! The ones you use to move are joined to your bones by strong cords called tendons. When a muscle contracts, it gets shorter and fatter and pulls on the bone, and that’s how you lift your arm, kick a ball or smile.',
      },
      {
        head: 'Muscles work in pairs',
        text: 'Muscles can pull, but they can’t push. So they work in pairs. To bend your arm, the biceps on the front contracts and pulls. To straighten it again, the triceps on the back takes a turn, while the biceps relaxes.',
      },
      {
        head: 'The muscle that never rests',
        text: 'Your heart is a muscle too, and a very special one. It squeezes about once every second, pushing blood all around your body, and it never stops working, even when you sleep.',
      },
      {
        head: 'Fuel and repair from food',
        text: 'Muscles need two things from food. They need energy to work, mostly from carbs and fats. And they need protein to repair and grow, especially after you use them hard. That’s how you get stronger as you grow.',
      },
    ],
    words: [
      { term: 'Tendon', text: 'A strong cord that joins a muscle to a bone.' },
      { term: 'Contract', text: 'When a muscle tightens and gets shorter, pulling on a bone.' },
      { term: 'Heart muscle', text: 'A special muscle that pumps blood all day and night.' },
    ],
  },
  'move-protein': {
    title: 'Protein all around',
    art: 'lentils',
    sections: [
      {
        head: 'Plants and animals',
        text: 'Protein comes from both plants and animals. Chicken, fish, eggs and milk bring protein, and so do lentils, beans, tofu, nuts and seeds. Even bread and pasta have a little. So there are lots of ways to get the building materials your body needs.',
      },
      {
        head: 'Measure, don’t guess',
        text: 'Foods have very different amounts of protein, and the only way to know is to measure. A serving of lentils or tofu has a lot. An apple has almost none. In this lesson you’ll compare real numbers measured by scientists.',
      },
      {
        head: 'The serving-size trick',
        text: 'Watch out for one sneaky thing: serving size. A bigger serving has more of every nutrient, so two foods are only fair to compare when the amounts are the same. Keep your detective eyes on how much food each number is for.',
      },
    ],
    words: [
      { term: 'Plant protein', text: 'Protein from plants, like beans, lentils, tofu, nuts and seeds.' },
      { term: 'Serving', text: 'A set amount of food, like a cup of milk or a slice of bread.' },
      { term: 'Gram', text: 'A tiny unit of weight. A paper clip weighs about one gram.' },
    ],
  },
  'move-carbs': {
    title: 'Carbs for go',
    art: 'rice',
    sections: [
      {
        head: 'Quick fuel for muscles',
        text: 'When you run, jump or swim, your muscles need fuel fast. Their favorite quick fuel is glucose, which comes from the carbs you eat. Your blood brings glucose to your muscles while you play.',
      },
      {
        head: 'Saving fuel for later',
        text: 'Your body can store some glucose too, packed into your muscles and your liver like fuel in a tank. When you need a burst of energy, like a sprint at the end of a race, your body opens the tank.',
      },
      {
        head: 'Which foods bring carbs?',
        text: 'Pasta, rice, bread and potatoes are packed with starch, and fruit has natural sugars. Other foods, like chicken, eggs and cheese, have almost no carbs at all: they bring protein and fat instead.',
      },
      {
        head: 'Fiber, the carb that helps your gut',
        text: 'Remember fiber? It’s a carb too, but your body can’t break most of it down, so it doesn’t give you much energy. Instead it helps your gut. In this lesson you’ll compare real carb amounts in everyday foods.',
      },
    ],
    words: [
      { term: 'Glucose', text: 'A small sugar your muscles and brain use for energy.' },
      { term: 'Starch', text: 'A carb found in pasta, rice, bread and potatoes.' },
      { term: 'Fuel', text: 'Something that gives energy. Carbs are one of your body’s main fuels.' },
    ],
  },
  'move-fiber': {
    title: 'Fiber’s journey',
    art: 'broccoli',
    sections: [
      {
        head: 'The tough part of plants',
        text: 'Fiber is the tough part of plant foods, like the skin of an apple, the outside of a bean or the stringy bits in celery. Your body can’t break most of it down, so fiber doesn’t get taken into your blood like other nutrients.',
      },
      {
        head: 'Sponges and brooms',
        text: 'Instead, fiber goes on a journey all the way through your gut. Some kinds soak up water and turn soft and gooey, like a sponge. Other kinds add bulk, like a little broom. Together they help food move along smoothly and keep your poop soft.',
      },
      {
        head: 'Food for gut friends',
        text: 'Your large intestine is home to trillions of tiny helpful bacteria, and some fiber is their favorite food. When they eat it, they make things that help keep your gut lining strong.',
      },
      {
        head: 'Where to find fiber',
        text: 'You can only find fiber in plant foods: fruits, vegetables, beans, lentils, nuts and whole grains like oats. Meat, eggs and milk have none. Drinking water helps fiber do its job.',
      },
    ],
    words: [
      { term: 'Fiber', text: 'The part of plant foods your body can’t break down. It helps food move through your gut.' },
      { term: 'Constipation', text: 'When poop is hard and difficult to push out. Fiber and water help prevent it.' },
      { term: 'Whole grains', text: 'Grains that keep all their parts, like oats and brown rice, so they keep their fiber.' },
    ],
  },
  'move-fats': {
    title: 'Fats with jobs',
    art: 'avocado',
    sections: [
      {
        head: 'Energy and warmth',
        text: 'Fat is a nutrient your body really needs. It’s a rich source of energy, and your body stores some fat as backup energy, like a battery, and to help keep you warm.',
      },
      {
        head: 'A ride for vitamins',
        text: 'Fat also carries vitamins A, D, E and K into your body. These vitamins mix into fat, not water, so without fat in a meal, you couldn’t take them in.',
      },
      {
        head: 'Walls for every cell',
        text: 'Your body uses fat as a building material too. Every one of your cells has a wall made partly of fat, and your brain and nerves are full of it. Some fats your body can’t make on its own, so they have to come from food.',
      },
      {
        head: 'Where fats come from',
        text: 'Fats come from foods like olive oil, avocados, nuts, seeds, fish, milk and cheese. Different foods have different kinds of fat, and you’ll learn more about the kinds later. For now, remember: fat has important jobs to do.',
      },
    ],
    words: [
      { term: 'Fat', text: 'A nutrient that gives energy, helps you take in some vitamins and builds cell walls.' },
      { term: 'Cell', text: 'The tiny building block of every living thing. You are made of trillions of them.' },
      { term: 'Absorb', text: 'To take in. Fat helps your body absorb vitamins A, D, E and K.' },
    ],
  },
  'move-snack': {
    title: 'Game-day snack',
    art: 'banana',
    sections: [
      {
        head: 'Before the game: fuel up',
        text: 'Before a big game, your muscles need fuel. Carb foods like bananas, bread, crackers and oats give quick energy that your muscles can use.',
      },
      {
        head: 'After the game: repair',
        text: 'After the game, your muscles have work to do: repairing and growing, which needs protein. A snack that brings both is a great team. Yogurt with fruit, a peanut butter sandwich, cheese and crackers, or hummus with pita all bring some carbs and some protein.',
      },
      {
        head: 'Don’t forget water',
        text: 'When you play hard, you sweat, and your body loses water. Sip water before, during and after the game. There’s no single right snack: in this lesson you’ll put snacks together in more than one way.',
      },
    ],
    words: [
      { term: 'Snack', text: 'A small amount of food between meals.' },
      { term: 'Carbs', text: 'Sugars and starches that give your muscles quick energy.' },
      { term: 'Recover', text: 'To rest and repair after hard work. Protein helps muscles recover.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 3: Colorful Helpers */
  'color-team': {
    title: 'Vitamins and minerals',
    art: 'strawberries',
    sections: [
      {
        head: 'Tiny amounts, giant jobs',
        text: 'Vitamins and minerals are nutrients your body needs in very small amounts, but they do giant jobs. Your body can’t make most of them, so they have to come from food.',
      },
      {
        head: 'Minerals: from rocks to you',
        text: 'Minerals, like calcium and iron, start out in rocks. Rain and time turn rocks into soil, plant roots drink the minerals up with water, and they end up in the food you eat, either from the plants or from animals that ate the plants.',
      },
      {
        head: 'Vitamins: the letter team',
        text: 'Vitamins have letter names, and each has its own jobs. Vitamin A helps you see, vitamin C helps heal cuts, and vitamin D helps your bones. Calcium builds bones and teeth, and iron helps your blood carry oxygen.',
      },
      {
        head: 'Colors are clues',
        text: 'Different foods carry different vitamins and minerals. A food’s color can be a clue: orange foods like carrots often have vitamin A, and dark green leaves often have iron and calcium. But color is never the whole story, so the best plan is to eat lots of different foods.',
      },
    ],
    words: [
      { term: 'Vitamins', text: 'Nutrients with letter names, like A, C and D, needed in small amounts.' },
      { term: 'Minerals', text: 'Nutrients like calcium and iron that come from rocks and soil.' },
      { term: 'Clue', text: 'A hint. A food’s color is a clue about its vitamins, not a rule.' },
    ],
  },
  'color-calcium': {
    title: 'Calcium and bones',
    art: 'milk',
    sections: [
      {
        head: 'Bones are alive',
        text: 'Your bones are alive! They grow longer while you are a kid, they mend when they break, and they are always being rebuilt, a little at a time. Bones are made hard and strong by a mineral called calcium.',
      },
      {
        head: 'The calcium bank',
        text: 'Your bones also store calcium, like a bank. Your heart, nerves and muscles need a little calcium every moment, and if there isn’t enough in your blood, your body takes some out of the bank. Kids and teens fill the bank faster than at any other time of life.',
      },
      {
        head: 'Vitamin D opens the door',
        text: 'Vitamin D is calcium’s partner. It helps your body take the calcium from food into your blood, so it can reach your bones. Your skin makes some vitamin D in sunlight, and some comes from foods like milk and fish.',
      },
      {
        head: 'Where calcium comes from',
        text: 'Milk, cheese and yogurt have lots of calcium. If someone doesn’t drink milk, fortified soy drink and tofu made with calcium can have just as much. If a child goes without enough calcium or vitamin D for a long time, bones can become soft and weak.',
      },
    ],
    words: [
      { term: 'Calcium', text: 'A mineral that makes bones and teeth strong.' },
      { term: 'Vitamin D', text: 'A vitamin that helps your body take in calcium.' },
      { term: 'Fortified', text: 'With a nutrient added. Fortified soy drink has calcium added.' },
    ],
  },
  'color-iron': {
    title: 'Iron and oxygen',
    art: 'spinach',
    sections: [
      {
        head: 'Every cell needs oxygen',
        text: 'Every cell in your body needs oxygen, the gas you breathe in. Your red blood cells are the delivery trucks: they pick up oxygen in your lungs and carry it all around your body, then come back for more.',
      },
      {
        head: 'Hemoglobin holds on',
        text: 'Inside each red blood cell is a protein called hemoglobin, which grabs and holds the oxygen. Hemoglobin has iron at its center, and the iron is the part that holds on. Iron is even what makes blood red!',
      },
      {
        head: 'When iron runs low',
        text: 'Iron is found in foods like beans, lentils, meat, spinach and fortified cereals. If a body doesn’t get enough iron for a long time, it can’t make enough hemoglobin, so the blood carries less oxygen, and a person can feel very tired and weak.',
      },
      {
        head: 'A teamwork trick',
        text: 'Here’s a trick: vitamin C helps your body take in iron from plant foods. So beans with peppers, or cereal with strawberries, make a great pair.',
      },
    ],
    words: [
      { term: 'Oxygen', text: 'A gas in the air that every cell in your body needs.' },
      { term: 'Hemoglobin', text: 'A protein in red blood cells that carries oxygen. It needs iron.' },
      { term: 'Iron', text: 'A mineral your body uses to make hemoglobin.' },
    ],
  },
  'color-c': {
    title: 'Vitamin C',
    art: 'orange',
    sections: [
      {
        head: 'The healing helper',
        text: 'Vitamin C is a helper with lots of jobs. It helps your body make collagen, a strong protein that holds your skin together like stitches, so cuts and scrapes can heal. It also helps your body take in iron from plant foods.',
      },
      {
        head: 'Surprise champions',
        text: 'Many people think oranges have the most vitamin C, but real measurements show some surprises. A yellow bell pepper can have more than twice as much as an orange! Strawberries, kiwi and broccoli are full of it too.',
      },
      {
        head: 'A delicate vitamin',
        text: 'Vitamin C is a little delicate. Cooking with heat and storing food for a long time can lower it, so raw fruits and vegetables keep the most.',
      },
      {
        head: 'The sailors’ mystery',
        text: 'Long ago, sailors who went months at sea without fresh fruit got sick with scurvy: their gums bled and cuts wouldn’t heal. People finally learned that citrus fruit, like lemons and limes, could stop it, and much later scientists discovered why: vitamin C.',
      },
    ],
    words: [
      { term: 'Vitamin C', text: 'A vitamin that helps heal wounds and helps your body take in iron.' },
      { term: 'Collagen', text: 'A strong protein that holds your skin and other body parts together.' },
      { term: 'Scurvy', text: 'An illness from going a long time without vitamin C.' },
    ],
  },
  'color-a': {
    title: 'Vitamin A and your eyes',
    art: 'carrot',
    sections: [
      {
        head: 'How you see',
        text: 'Light comes into your eye through the black circle in the middle, called the pupil. At the back of your eye is the retina, covered in millions of cells that catch light and send signals to your brain.',
      },
      {
        head: 'Seeing in dim light',
        text: 'Some of those cells see in dim light, like at dusk or in a dark room. They use vitamin A to catch the light. Without enough vitamin A for a long time, a person can have trouble seeing when it’s dim.',
      },
      {
        head: 'Orange and green foods',
        text: 'Many orange foods, like sweet potatoes, carrots, pumpkin and cantaloupe, are packed with what your body uses to make vitamin A. Dark green leaves like spinach and kale have lots too, and milk and cheese bring vitamin A as well.',
      },
      {
        head: 'Stored for later',
        text: 'Your body stores vitamin A in your liver, so you don’t need a carrot every day. Eating different colorful foods across the week is an easy way to get plenty.',
      },
    ],
    words: [
      { term: 'Vitamin A', text: 'A vitamin that helps your eyes see, especially in dim light.' },
      { term: 'Retina', text: 'The back of your eye, where cells catch light and send signals to your brain.' },
      { term: 'Store', text: 'To keep for later. Your body stores vitamin A in your liver.' },
    ],
  },
  'color-water': {
    title: 'Water inside you',
    art: 'water',
    sections: [
      {
        head: 'You are mostly water',
        text: 'More than half of your body’s weight is water. It’s inside every cell, it makes up most of your blood, and it fills the spaces in between. Every part of you needs it to work.',
      },
      {
        head: 'Water’s big jobs',
        text: 'Water carries nutrients around your body and helps carry waste away. It cushions your brain and your joints. And when you get hot, you sweat: as the sweat dries on your skin, it carries heat away and cools you down.',
      },
      {
        head: 'Always refilling',
        text: 'You lose water all day when you breathe, sweat and go to the bathroom, so you need to keep refilling. Thirst is your body’s signal. Drink when you’re thirsty, and more when it’s hot or you’re playing hard.',
      },
      {
        head: 'Food has water too',
        text: 'Most of your water comes from drinks, but food helps too. Some foods are more than 90 percent water, like cucumber, watermelon and lettuce. Plain water is the best everyday drink.',
      },
    ],
    words: [
      { term: 'Sweat', text: 'Water your skin lets out when you are hot. As it dries, it cools you down.' },
      { term: 'Thirsty', text: 'Your body’s signal that it needs more water.' },
      { term: 'Percent', text: 'Out of 100. A food that is 90 percent water is 90 parts water out of 100.' },
    ],
  },
};

export const INTROS: Record<string, Read> = Object.fromEntries(Object.entries({ ...INTROS_1, ...INTROS_2 }).map(([id, x]) => [id, { kind: 'read', scene: id, ...x }]));
