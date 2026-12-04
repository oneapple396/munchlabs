import type { Screen } from './types';

type Read = Extract<Screen, { kind: 'read' }>;

/**
 * Every lesson opens with a short read that answers its big question in plain words, before any quiz: two or three
 * paragraphs and a few key words to tap. Facts come from each lesson's own sources (see the lesson's `sources`).
 * Review lessons (the challenges) skip it: they revisit what was already explained.
 * Everything here is read aloud, so it is part of the narration clips (scripts/narration-text.ts).
 */
export const INTROS: Record<string, Read> = {
  /* ---------------------------------------------------------------- Unit 1: Fuel Your Body */
  'fuel-why-eat': {
    kind: 'read',
    title: 'Why do we eat?',
    art: 'apple',
    paragraphs: [
      'Your body is like a busy town that never closes. Even right now, while you sit still, your heart is pumping blood, your lungs are breathing in air, and your brain is thinking. All of that work needs energy, and your energy comes from food. In fact, most of the energy you use each day goes to these hidden jobs, not to running and playing.',
      'Food also gives your body building materials. You are growing all the time: your bones get longer, your muscles get stronger, and a scraped knee grows new skin. Your body builds all of those new parts from the food you eat, a bit like building with blocks.',
      'Different foods help in different ways. Some give your body energy, some help you grow, and some help your eyes, skin and gut do their jobs, so eating a mix of foods is a smart idea. Your body even tells you what it needs: feeling hungry means it wants more food, and feeling full means you have had enough for now.',
    ],
    words: [
      { term: 'Energy', text: 'The power your body uses to breathe, think, move and grow. It comes from food.' },
      { term: 'Nutrients', text: 'The useful parts of food that your body uses, like protein, vitamins and minerals.' },
      { term: 'Hunger', text: 'Your body’s signal that it needs food. Feeling full is the signal that you have had enough.' },
    ],
  },
  'fuel-journey': {
    kind: 'read',
    title: 'The food journey',
    art: 'tummy',
    paragraphs: [
      'When you take a bite of food, it starts a long trip through your body. First your teeth chew it into small pieces, and your spit, called saliva, starts breaking down starch right away. Then you swallow, and a tube called the esophagus squeezes the food down to your stomach.',
      'Your stomach is a stretchy bag that churns the food and mixes it with strong acid and enzymes. Enzymes are helpers that cut food into tiny pieces. After a few hours the food is a thick, soupy mix, and it moves on to the small intestine, a long, coiled tube.',
      'The small intestine finishes the job. Its walls take the tiny nutrients into your blood, and your blood carries them all around your body. What is left goes to the large intestine, which soaks up water, and finally the rest leaves your body as waste.',
    ],
    words: [
      { term: 'Saliva', text: 'The spit in your mouth. It makes food wet and starts breaking down starch.' },
      { term: 'Enzymes', text: 'Helpers your body makes to cut food into tiny pieces.' },
      { term: 'Small intestine', text: 'A long, coiled tube where most nutrients pass into your blood.' },
    ],
  },
  'fuel-groups': {
    kind: 'read',
    title: 'Meet the food groups',
    art: 'broccoli',
    paragraphs: [
      'There are thousands of foods in the world, so scientists sort foods that are alike into food groups. In the United States there are five: fruits, vegetables, grains, protein foods, and dairy and soy. Foods in the same group bring similar nutrients, so the groups make it easier to eat a mix.',
      'Some foods are tricky! Beans and lentils can count as a vegetable or as a protein food, because they bring the nutrients of both. A food like a sandwich or a burrito mixes several groups in one.',
      'You don’t need every group at every single meal. What helps most is eating lots of different foods across the day and the week. That way your body gets all the different things it needs, a little from here and a little from there.',
    ],
    words: [
      { term: 'Food group', text: 'A set of foods that are alike and bring similar nutrients, like fruits or grains.' },
      { term: 'Variety', text: 'Eating lots of different foods, not the same ones every time.' },
      { term: 'Protein foods', text: 'Foods like beans, eggs, fish, meat, nuts and tofu that bring building materials.' },
    ],
  },
  'fuel-calories': {
    kind: 'read',
    title: 'What is a calorie?',
    art: 'bolt',
    paragraphs: [
      'A calorie is a unit, like an inch or a minute. Inches measure length and minutes measure time; calories measure how much energy a food gives your body. When a label says a food has 100 calories, it is telling you how much energy is inside.',
      'Different foods have different amounts. A handful of nuts has lots of calories, and a bowl of cucumber slices has very few. More calories means more energy. It does not make a food better or worse: a runner might need lots of energy, and a crunchy snack of cucumber is lovely too.',
      'Everybody needs a different amount of energy. It depends on your age, how fast you are growing, your body size and how active you are, and it changes as you grow. The numbers you may see in books are rough guesses for big groups of people, not numbers for kids to count. Your hunger and fullness are better guides.',
    ],
    words: [
      { term: 'Calorie', text: 'A unit that measures how much energy food gives your body.' },
      { term: 'Unit', text: 'A fixed amount used to measure things, like a meter, a minute or a calorie.' },
      { term: 'Estimate', text: 'A careful guess. Energy charts are estimates for groups, not exact numbers for you.' },
    ],
  },
  'fuel-processed': {
    kind: 'read',
    title: 'What does processed mean?',
    art: 'peas',
    paragraphs: [
      'Processing means changing a food from the way it grew. Washing and freezing peas, cooking beans and putting them in a can, or turning milk into plain yogurt are all kinds of processing. Many of these foods are full of nutrients, and they make cooking quicker and food last longer.',
      'Some foods go through many steps in a factory, with ingredients you wouldn’t find in a home kitchen. These are called highly processed foods. Many of them, like some chips, candy and sweet cereals, have lots of added sugar, salt or saturated fat, and not much fiber.',
      'No single food decides how your body feels. What matters most is what you eat most days, over months and years. Scientists suggest eating mostly whole and lightly processed foods, like fruit, vegetables, beans and whole grains, and enjoying highly processed foods some of the time.',
    ],
    words: [
      { term: 'Processing', text: 'Changing food from the way it grew, like freezing, cooking, canning or mixing.' },
      { term: 'Highly processed', text: 'Made in many factory steps, often with lots of added sugar, salt or saturated fat.' },
      { term: 'Whole food', text: 'A food close to the way it grew, like an apple, an egg or a bag of oats.' },
    ],
  },
  'fuel-carbs': {
    kind: 'read',
    title: 'Carbs: your body’s fuel',
    art: 'bread',
    paragraphs: [
      'Carbohydrates, or carbs for short, are one of your body’s main fuels. There are three kinds: sugars, like the natural sugar in fruit and milk; starches, found in bread, rice, pasta and potatoes; and fiber, the tough part of plants.',
      'When you eat sugars and starches, your digestion breaks them into a small sugar called glucose. Glucose goes into your blood, and your blood carries it to every cell, from your brain to your toes. Your cells burn glucose for energy, a bit like a car uses fuel.',
      'Fiber is different. Your body can’t break most of it down, so it travels all the way through your gut and helps food keep moving. And here’s a surprise: lots of carb foods don’t taste sweet at all. Potatoes, rice and pasta are full of starch.',
    ],
    words: [
      { term: 'Carbohydrates', text: 'Sugars, starches and fiber. Sugars and starches are your body’s main fuel.' },
      { term: 'Glucose', text: 'A small sugar your blood carries to your cells for energy.' },
      { term: 'Starch', text: 'A carb made of lots of glucose joined together, found in bread, rice and potatoes.' },
    ],
  },
  'fuel-building': {
    kind: 'read',
    title: 'Protein: the body’s builder',
    art: 'egg',
    paragraphs: [
      'Protein is your body’s building material. Every protein is a long chain made of small links called amino acids, a bit like a necklace made of beads. There are 20 kinds of amino acids, and your body joins them in different orders to make thousands of different proteins.',
      'When you eat foods with protein, like beans, eggs, fish, milk or tofu, your digestion breaks the chains apart into single amino acids. Your blood carries them to your cells, and your cells link them into new chains: the exact proteins your body needs.',
      'Those proteins do a huge number of jobs. They build muscle and skin, enzymes help digest food, antibodies fight germs, and some carry messages around your body. Some amino acids can only come from food, and kids need protein every day because they are growing.',
    ],
    words: [
      { term: 'Protein', text: 'A building material made of chains of amino acids. It builds muscle, skin and much more.' },
      { term: 'Amino acids', text: 'The small links that join together to make proteins.' },
      { term: 'Antibodies', text: 'Proteins that help your body fight germs.' },
    ],
  },
  'fuel-jobs': {
    kind: 'read',
    title: 'Different foods, different jobs',
    art: 'carrot',
    paragraphs: [
      'Your body is like a team where every player has a job. The players are nutrients. Protein builds and repairs, calcium makes bones strong, and iron helps your blood carry oxygen. Vitamin A helps your eyes see in dim light, vitamin C helps cuts and scrapes heal, and fiber keeps your gut moving.',
      'Each food carries its own mix of nutrients. Milk brings lots of calcium but almost no fiber. Beans bring protein and fiber together. Oranges are packed with vitamin C. No single food has everything, not even the most famous ones.',
      'That is why eating different kinds of foods matters. Each food covers some jobs, and together they cover the whole team. In this lesson you’ll find out which nutrient does which job.',
    ],
    words: [
      { term: 'Vitamins', text: 'Nutrients with letter names, like A and C, that you need in small amounts.' },
      { term: 'Minerals', text: 'Nutrients like calcium and iron that come from the earth and end up in food.' },
      { term: 'Fiber', text: 'The part of plant foods your body can’t break down. It helps food move through your gut.' },
    ],
  },
  'fuel-detective': {
    kind: 'read',
    title: 'Be a food detective',
    art: 'magnifier',
    paragraphs: [
      'Scientists don’t guess what’s inside food: they measure it. In the United States, a team at the Department of Agriculture tests thousands of foods and shares the results in a big free database, so anyone can look up how much protein, fiber or calcium a food has.',
      'When detectives look at the real numbers, they find surprises. Every food has several nutrients, not just one. Some foods you might not expect turn out to be great sources of something, and some foods bring two or three helpers at once.',
      'In this lesson you’ll use that real food data to find clues. Look carefully, compare amounts, and don’t be surprised if a food breaks the pattern you expected.',
    ],
    words: [
      { term: 'Data', text: 'Facts that have been measured or counted, like how much fiber is in an apple.' },
      { term: 'Database', text: 'A big, organized collection of data that you can search.' },
      { term: 'Good source', text: 'A food that gives a lot of a nutrient in one serving.' },
    ],
  },
  'fuel-meal': {
    kind: 'read',
    title: 'Make a meal',
    art: 'pot',
    paragraphs: [
      'A meal is a team of foods. When you put foods from different groups together, the meal brings energy to run on, building materials to grow, and helpers like vitamins and minerals. A bowl of rice with beans and vegetables, or a sandwich with fruit and milk, does a lot of jobs at once.',
      'There isn’t one right meal. Pasta with tomato sauce and a salad, a tortilla with eggs and peppers, or soup with bread can all bring several food groups. You can mix and match foods you like.',
      'Families eat in many different ways, with different foods, times and traditions. All of them can make meals that work. In this lesson you’ll build your own and see what each food brings.',
    ],
    words: [
      { term: 'Meal', text: 'A group of foods eaten together, like breakfast, lunch or dinner.' },
      { term: 'Food group', text: 'A set of foods that are alike and bring similar nutrients.' },
      { term: 'Tradition', text: 'A way of doing things that a family or culture passes down, including food.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 2: Build and Move */
  'move-muscles': {
    kind: 'read',
    title: 'Muscles on the move',
    art: 'grow',
    paragraphs: [
      'You have more than 600 muscles! The ones you use to move are attached to your bones by strong cords called tendons. When a muscle tightens, it gets shorter and pulls on the bone, and that’s how you lift your arm, kick a ball or smile.',
      'Muscles can pull, but they can’t push. So they work in pairs: one muscle pulls your arm up, and a different muscle pulls it back down. Your heart is a muscle too, and it never stops working, even when you sleep.',
      'Muscles need two things from food. They need energy to work, mostly from carbs and fats. And they need protein to repair and grow, especially after you use them hard. That’s how you get stronger as you grow.',
    ],
    words: [
      { term: 'Tendon', text: 'A strong cord that joins a muscle to a bone.' },
      { term: 'Contract', text: 'When a muscle tightens and gets shorter, pulling on a bone.' },
      { term: 'Heart muscle', text: 'A special muscle that pumps blood all day and night.' },
    ],
  },
  'move-protein': {
    kind: 'read',
    title: 'Protein all around',
    art: 'lentils',
    paragraphs: [
      'Protein comes from both plants and animals. Chicken, fish, eggs and milk bring protein, and so do lentils, beans, tofu, nuts and seeds. Even bread and pasta have a little. So there are lots of ways to get the building materials your body needs.',
      'Foods have very different amounts of protein, and the only way to know is to measure. A serving of lentils or tofu has a lot. An apple has almost none. In this lesson you’ll compare real numbers measured by scientists.',
      'Watch out for one sneaky thing: serving size. A bigger serving has more of every nutrient, so two foods are only fair to compare when the amounts are the same. Keep your detective eyes on how much food each number is for.',
    ],
    words: [
      { term: 'Plant protein', text: 'Protein from plants, like beans, lentils, tofu, nuts and seeds.' },
      { term: 'Serving', text: 'A set amount of food, like a cup of milk or a slice of bread.' },
      { term: 'Gram', text: 'A tiny unit of weight. A paper clip weighs about one gram.' },
    ],
  },
  'move-carbs': {
    kind: 'read',
    title: 'Carbs for go',
    art: 'rice',
    paragraphs: [
      'When you run, jump or swim, your muscles need fuel fast. Their favorite quick fuel is glucose, which comes from the carbs you eat. Your body can also store some glucose in your muscles and liver, saving it for when you need a burst of energy.',
      'Some foods are full of carbs. Pasta, rice, bread and potatoes are packed with starch, and fruit has natural sugars. Other foods, like chicken, eggs and cheese, have almost no carbs at all: they bring protein and fat instead.',
      'Remember fiber? It’s a carb too, but your body can’t break most of it down, so it doesn’t give you much energy. Instead it helps your gut. In this lesson you’ll compare real carb amounts in everyday foods.',
    ],
    words: [
      { term: 'Glucose', text: 'A small sugar your muscles and brain use for energy.' },
      { term: 'Starch', text: 'A carb found in pasta, rice, bread and potatoes.' },
      { term: 'Fuel', text: 'Something that gives energy. Carbs are one of your body’s main fuels.' },
    ],
  },
  'move-fiber': {
    kind: 'read',
    title: 'Fiber’s journey',
    art: 'broccoli',
    paragraphs: [
      'Fiber is the tough part of plant foods, like the skin of an apple, the outside of a bean or the stringy bits in celery. Your body can’t break most of it down, so fiber doesn’t get taken into your blood like other nutrients.',
      'Instead, fiber goes on a journey all the way through your gut. Some kinds soak up water and turn soft, and others add bulk, like a little broom. Together they help food move along smoothly and keep your poop soft, which helps prevent constipation.',
      'You can only find fiber in plant foods: fruits, vegetables, beans, lentils, nuts and whole grains like oats. Meat, eggs and milk have none. Drinking water helps fiber do its job.',
    ],
    words: [
      { term: 'Fiber', text: 'The part of plant foods your body can’t break down. It helps food move through your gut.' },
      { term: 'Constipation', text: 'When poop is hard and difficult to push out.' },
      { term: 'Whole grains', text: 'Grains that keep all their parts, like oats and brown rice, so they keep their fiber.' },
    ],
  },
  'move-fats': {
    kind: 'read',
    title: 'Fats with jobs',
    art: 'avocado',
    paragraphs: [
      'Fat is a nutrient your body really needs. It’s a rich source of energy, and your body stores some fat as backup energy and to help keep you warm. Fat also carries vitamins A, D, E and K into your body; without fat, you couldn’t take them in.',
      'Your body uses fat as a building material too. Every one of your cells has a wall made partly of fat, and your brain and nerves are full of it. Some fats your body can’t make on its own, so they have to come from food.',
      'Fats come from foods like olive oil, avocados, nuts, seeds, fish, milk and cheese. Different foods have different kinds of fat, and you’ll learn more about the kinds later. For now, remember: fat has important jobs to do.',
    ],
    words: [
      { term: 'Fat', text: 'A nutrient that gives energy, helps you take in some vitamins and builds cell walls.' },
      { term: 'Cell', text: 'The tiny building block of every living thing. You are made of trillions of them.' },
      { term: 'Absorb', text: 'To take in. Fat helps your body absorb vitamins A, D, E and K.' },
    ],
  },
  'move-snack': {
    kind: 'read',
    title: 'Game-day snack',
    art: 'banana',
    paragraphs: [
      'Before a big game, your muscles need fuel. Carb foods like bananas, bread, crackers and oats give quick energy that your muscles can use. After the game, your muscles have work to do: repairing and growing, which needs protein.',
      'A snack that brings both is a great team. Yogurt with fruit, a peanut butter sandwich, cheese and crackers, or hummus with pita all bring some carbs for energy and some protein for building.',
      'There’s no single right snack. In this lesson you’ll put together snacks in more than one way and see what each part brings. Don’t forget water: your body needs it even more when you play hard.',
    ],
    words: [
      { term: 'Snack', text: 'A small amount of food between meals.' },
      { term: 'Carbs', text: 'Sugars and starches that give your muscles quick energy.' },
      { term: 'Recover', text: 'To rest and repair after hard work. Protein helps muscles recover.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 3: Colorful Helpers */
  'color-team': {
    kind: 'read',
    title: 'Vitamins and minerals',
    art: 'strawberries',
    paragraphs: [
      'Vitamins and minerals are nutrients your body needs in very small amounts, but they do giant jobs. Vitamins have letter names, like A, C and D. Minerals, like calcium and iron, come from rocks and soil, travel into plants, and end up in the food you eat.',
      'Each one has its own jobs. Vitamin A helps you see, vitamin C helps heal cuts, vitamin D helps your bones, calcium builds bones and teeth, and iron helps your blood carry oxygen. Your body can’t make most of them, so they have to come from food.',
      'Different foods carry different vitamins and minerals. A food’s color can be a clue: orange foods like carrots often have vitamin A. But color is never the whole story, so the best plan is to eat lots of different foods.',
    ],
    words: [
      { term: 'Vitamins', text: 'Nutrients with letter names, like A, C and D, needed in small amounts.' },
      { term: 'Minerals', text: 'Nutrients like calcium and iron that come from rocks and soil.' },
      { term: 'Clue', text: 'A hint. A food’s color is a clue about its vitamins, not a rule.' },
    ],
  },
  'color-calcium': {
    kind: 'read',
    title: 'Calcium and bones',
    art: 'milk',
    paragraphs: [
      'Your bones are alive! They grow longer while you are a kid, they mend when they break, and they are always being rebuilt. Bones are made strong by a mineral called calcium. Your bones also store calcium, like a bank, for the rest of your body to use.',
      'Vitamin D is calcium’s partner. It helps your body take the calcium from food into your blood, so it can reach your bones. Your skin makes some vitamin D in sunlight, and some comes from foods like milk and fish.',
      'Milk, cheese and yogurt have lots of calcium. If someone doesn’t drink milk, fortified soy drink and tofu made with calcium can have just as much. If a child goes without enough calcium or vitamin D for a long time, bones can become soft and weak.',
    ],
    words: [
      { term: 'Calcium', text: 'A mineral that makes bones and teeth strong.' },
      { term: 'Vitamin D', text: 'A vitamin that helps your body take in calcium.' },
      { term: 'Fortified', text: 'With a nutrient added. Fortified soy drink has calcium added.' },
    ],
  },
  'color-iron': {
    kind: 'read',
    title: 'Iron and oxygen',
    art: 'spinach',
    paragraphs: [
      'Every cell in your body needs oxygen, the gas you breathe in. Your red blood cells are the delivery trucks: they pick up oxygen in your lungs and carry it all around your body. Inside each red blood cell is a protein called hemoglobin, which holds on to the oxygen.',
      'To make hemoglobin, your body needs iron. Iron is a mineral found in foods like beans, lentils, meat, spinach and fortified cereals. If a body doesn’t get enough iron for a long time, the blood carries less oxygen, and a person can feel very tired and weak.',
      'Here’s a teamwork trick: vitamin C helps your body take in iron from plant foods. So beans with peppers, or cereal with strawberries, make a great pair.',
    ],
    words: [
      { term: 'Oxygen', text: 'A gas in the air that every cell in your body needs.' },
      { term: 'Hemoglobin', text: 'A protein in red blood cells that carries oxygen. It needs iron.' },
      { term: 'Iron', text: 'A mineral your body uses to make hemoglobin.' },
    ],
  },
  'color-c': {
    kind: 'read',
    title: 'Vitamin C',
    art: 'orange',
    paragraphs: [
      'Vitamin C is a helper with lots of jobs. It helps your body make collagen, a protein that holds your skin together, so cuts and scrapes can heal. It also helps your body take in iron from plant foods.',
      'Many people think oranges have the most vitamin C, but real measurements show some surprises. A yellow bell pepper can have more than twice as much as an orange! Strawberries, kiwi and broccoli are full of it too.',
      'Vitamin C is a little delicate. Cooking with heat and storing food for a long time can lower it, so raw fruits and vegetables keep the most. Long ago, sailors who went months without fresh fruit got sick with scurvy, until people learned that citrus fruit could stop it.',
    ],
    words: [
      { term: 'Vitamin C', text: 'A vitamin that helps heal wounds and helps your body take in iron.' },
      { term: 'Collagen', text: 'A strong protein that holds your skin and other body parts together.' },
      { term: 'Scurvy', text: 'An illness from going a long time without vitamin C.' },
    ],
  },
  'color-a': {
    kind: 'read',
    title: 'Vitamin A and your eyes',
    art: 'carrot',
    paragraphs: [
      'Vitamin A helps your eyes work, especially when it’s dim. At the back of your eyes are special cells that catch light, and they use vitamin A to help you see in low light, like at dusk or in a dark room.',
      'Many orange foods, like sweet potatoes, carrots, pumpkin and cantaloupe, are packed with what your body uses to make vitamin A. Dark green leaves like spinach and kale have lots too, and some dairy foods, like milk and cheese, bring vitamin A as well.',
      'Your body stores vitamin A, so you don’t need a carrot every day. Going without enough for a long time can cause trouble seeing in dim light. Eating different colorful foods across the week is an easy way to get plenty.',
    ],
    words: [
      { term: 'Vitamin A', text: 'A vitamin that helps your eyes see, especially in dim light.' },
      { term: 'Dim light', text: 'Light that is low, like at dusk or in a dark room.' },
      { term: 'Store', text: 'To keep for later. Your body stores vitamin A.' },
    ],
  },
  'color-water': {
    kind: 'read',
    title: 'Water inside you',
    art: 'water',
    paragraphs: [
      'You are mostly water! More than two-thirds of your body’s weight is water. It’s inside every cell, it makes up most of your blood, and it fills the spaces in between. Every part of you needs it to work.',
      'Water has lots of jobs. When you get hot, you sweat, and as the sweat dries it cools you down. Water cushions your joints and brain, carries nutrients around your body, and helps carry waste away. You lose water all day when you breathe, sweat and go to the bathroom, so you need to keep refilling.',
      'Most of your water comes from drinks, but food helps too. Some foods are more than 90 percent water, like cucumber, watermelon and lettuce. Drinking water when you’re thirsty, and more when it’s hot or you’re playing hard, keeps you topped up.',
    ],
    words: [
      { term: 'Sweat', text: 'Water your skin lets out when you are hot. As it dries, it cools you down.' },
      { term: 'Thirsty', text: 'Your body’s signal that it needs more water.' },
      { term: 'Percent', text: 'Out of 100. A food that is 90 percent water is 90 parts water out of 100.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 4: Snack Detectives */
  'detect-sugar': {
    kind: 'read',
    title: 'Sugar in drinks',
    art: 'cola',
    paragraphs: [
      'Sugar is a kind of carb that tastes sweet. Some sugar is already in foods when they grow or are made by animals: fruit has natural sugar, and so does milk. These foods bring other nutrients along with their sugar, like vitamins, fiber or calcium.',
      'Other sugar is added while a food or drink is made. This is called added sugar. Soda, sports drinks, sweet tea and many fruit drinks have lots of it. A single can of cola has about 37 grams of sugar, and all of it is added.',
      'Health experts suggest keeping added sugar low, because a lot of it over time can be hard on your teeth and body. In this lesson you’ll be a detective and compare the real sugar in different drinks.',
    ],
    words: [
      { term: 'Natural sugar', text: 'Sugar that is already in a food, like the sugar in fruit or milk.' },
      { term: 'Added sugar', text: 'Sugar put into a food or drink while it is made.' },
      { term: 'Gram', text: 'A tiny unit of weight. A teaspoon of sugar is about 4 grams.' },
    ],
  },
  'detect-salt': {
    kind: 'read',
    title: 'Salt detectives',
    art: 'pretzels',
    paragraphs: [
      'Table salt is made of two things joined together: sodium and chloride. Your body needs a little sodium. It helps your nerves send messages and your muscles move, and it helps keep the right amount of water in your body.',
      'Most people get much more sodium than they need. Very little comes from the salt shaker at the table. Most of it is added to foods while they’re made, like chips, pretzels, canned soups, fries and some breads.',
      'A plain potato has almost no sodium, but fries and chips made from potatoes can have lots. In this lesson you’ll compare real sodium numbers and find where the salt is hiding.',
    ],
    words: [
      { term: 'Sodium', text: 'Part of salt. Your nerves and muscles need a little of it.' },
      { term: 'Salt', text: 'A mix of sodium and chloride that makes food taste salty.' },
      { term: 'Milligram', text: 'A tiny unit of weight: one thousandth of a gram. Sodium is measured in milligrams.' },
    ],
  },
  'detect-fats': {
    kind: 'read',
    title: 'Kinds of fat',
    art: 'cheese',
    paragraphs: [
      'Not all fats are the same. Scientists sort them into kinds by the shape of their tiny molecules. Saturated fats are often solid at room temperature, like butter. Unsaturated fats are usually liquid, like olive oil.',
      'Butter, cheese, fatty meat and coconut oil have lots of saturated fat. Plant oils like olive and canola oil, nuts, seeds, avocados and fish have mostly unsaturated fat. Experts suggest choosing unsaturated fats most of the time.',
      'Here’s a detective tip: a food’s total fat doesn’t tell you which kind it has. Almonds have more fat than cheese, but much less saturated fat. You have to look at the kinds, not just the total.',
    ],
    words: [
      { term: 'Saturated fat', text: 'A kind of fat that is often solid at room temperature, like butter.' },
      { term: 'Unsaturated fat', text: 'A kind of fat that is usually liquid, like olive oil.' },
      { term: 'Total fat', text: 'All the fat in a food added together, of every kind.' },
    ],
  },
  'detect-potato': {
    kind: 'read',
    title: 'One potato, three ways',
    art: 'potato',
    paragraphs: [
      'A potato is a potato… or is it? The same potato can become a baked potato, fries or potato chips, and the way it’s cooked changes what’s inside. A plain baked potato has very little fat and almost no sodium.',
      'Frying cooks food in hot oil, and some of the oil soaks in, so fries and chips have much more fat. Chips are also very flat and crispy, so they soak up lots of oil, and salt is usually added on top.',
      'To compare fairly, scientists use the same amount of each food, like 100 grams. That way you’re comparing the foods, not the serving sizes. In this lesson you’ll be the scientist.',
    ],
    words: [
      { term: 'Fair test', text: 'A comparison where everything is the same except the thing you are testing.' },
      { term: 'Frying', text: 'Cooking food in hot oil. Some of the oil soaks into the food.' },
      { term: '100 grams', text: 'About the weight of a small apple. Comparing 100 grams of each food is fair.' },
    ],
  },
  'detect-juice': {
    kind: 'read',
    title: 'Fruit or juice?',
    art: 'orange',
    paragraphs: [
      'An orange and a glass of orange juice come from the same fruit, but they’re not the same. When fruit is squeezed into juice, most of the fiber is left behind in the pulp and peel.',
      'A whole orange has about 3 grams of fiber. A cup of orange juice has about half a gram. The fiber in whole fruit fills you up and helps your gut, and the juice’s natural sugar reaches your blood faster without it.',
      'Juice still brings vitamins like vitamin C. But health experts suggest eating whole fruit most of the time, and drinking water when you’re thirsty. In this lesson you’ll compare the real numbers.',
    ],
    words: [
      { term: 'Juice', text: 'The liquid squeezed out of fruit. Most of the fiber stays behind.' },
      { term: 'Pulp', text: 'The soft, stringy part of fruit, which holds some of the fiber.' },
      { term: 'Whole fruit', text: 'Fruit eaten as it grows, with its fiber still inside.' },
    ],
  },
  'detect-yogurt': {
    kind: 'read',
    title: 'Yogurt mystery',
    art: 'yogurt',
    paragraphs: [
      'Yogurt is made from milk, so it brings calcium and protein for your bones and muscles. Milk has some natural sugar, so plain yogurt has a little sugar too. Many flavored yogurts also have sugar added to make them sweeter.',
      'Here’s the mystery: which has more sugar, a small cup of fruit yogurt or a bigger bowl of plain yogurt? To solve it, detectives look at two things: how much sugar is in each 100 grams, and how big each serving really is.',
      'Sometimes a smaller serving can still have more sugar. In this lesson you’ll use the real numbers to crack the case.',
    ],
    words: [
      { term: 'Yogurt', text: 'A food made by adding helpful bacteria to milk, which makes it thick and tangy.' },
      { term: 'Per 100 grams', text: 'How much is in 100 grams of a food, so different foods can be compared fairly.' },
      { term: 'Serving', text: 'The amount you actually eat, like one cup.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 5: Food Explorers */
  'explore-senses': {
    kind: 'read',
    title: 'How flavor works',
    art: 'nose',
    paragraphs: [
      'Your tongue is covered in tiny bumps that hold taste buds, and inside the taste buds are taste cells. They can sense five basic tastes: sweet, salty, sour, bitter and umami, a savory taste found in foods like tomatoes, cheese and mushrooms. Nerves carry the signals to your brain.',
      'But taste is only part of flavor. When you chew, smells travel from the back of your mouth up into your nose. Much of what you call flavor is really smell! That’s why food tastes plain when you have a blocked nose. Your brain also mixes in texture and temperature.',
      'Everybody’s taste is a little different, so it’s fine to like different foods. And you can explore a new food with your eyes, nose and fingers first. Exploring never means you have to eat it.',
    ],
    words: [
      { term: 'Taste buds', text: 'Tiny groups of taste cells, mostly on your tongue.' },
      { term: 'Umami', text: 'A savory taste, found in foods like tomatoes, cheese and mushrooms.' },
      { term: 'Flavor', text: 'Taste, smell, texture and temperature, all mixed together by your brain.' },
    ],
  },
  'explore-texture': {
    kind: 'read',
    title: 'Crunchy, creamy, juicy',
    art: 'apple',
    paragraphs: [
      'Texture is how a food feels when you touch it and chew it. It can be crunchy, creamy, chewy, crispy, soft or juicy. Texture is a big part of why we like some foods, and why the same food can feel so different raw or cooked.',
      'A lot of texture comes from water. Juicy foods like watermelon and cucumber are mostly water: watermelon is about 91 percent water. Crunchy foods like popcorn and almonds have very little, which is part of why they snap.',
      'In this lesson you’ll describe foods by their texture and check real measurements to see how much water is inside.',
    ],
    words: [
      { term: 'Texture', text: 'How a food feels when you touch and chew it.' },
      { term: 'Juicy', text: 'Full of liquid, like a ripe peach or watermelon.' },
      { term: 'Crunchy', text: 'Hard and dry so it snaps and crackles when you bite it.' },
    ],
  },
  'explore-cooking': {
    kind: 'read',
    title: 'Cooking changes food',
    art: 'thermometer',
    paragraphs: [
      'Cooking is a kind of science. When you heat food, it changes. Vegetables turn softer, eggs turn firm, bread turns crispy and golden, and meat changes color. Heat changes the tiny parts that food is made of.',
      'Cooking can change nutrients too. Some vitamins, like vitamin C, are delicate, and heat lowers them. Cooking can also make some foods easier to chew and digest, and it makes many foods safe to eat by killing germs.',
      'You can’t always tell by looking when food is cooked safely. Grown-ups use a food thermometer to check meat, because its color can trick you. In this lesson you’ll see what heat does.',
    ],
    words: [
      { term: 'Heat', text: 'Energy that makes things warmer. It changes food when you cook it.' },
      { term: 'Thermometer', text: 'A tool that measures how hot something is.' },
      { term: 'Germs', text: 'Tiny living things that can make you sick. Cooking kills many of them.' },
    ],
  },
  'explore-origin': {
    kind: 'read',
    title: 'Where food comes from',
    art: 'wheat',
    paragraphs: [
      'Every food starts as a plant or an animal. Bread doesn’t grow on trees: it starts as wheat, a grass that farmers grow in fields. The wheat seeds are ground into flour, mixed into dough, and baked into bread.',
      'Some foods take a short trip and some take a long one. An apple goes from the tree to the store. Milk comes from cows and is heated to make it safe. Eggs come from hens. Tofu starts as soybeans, which are soaked, ground, and pressed into blocks.',
      'Farmers, bakers, drivers and shopkeepers all help food get to your plate. In this lesson you’ll follow foods back to where they started.',
    ],
    words: [
      { term: 'Farm', text: 'A place where people grow plants or raise animals for food.' },
      { term: 'Flour', text: 'A powder made by grinding grains like wheat.' },
      { term: 'Pasteurize', text: 'To heat milk to make it safe to drink.' },
    ],
  },
  'explore-many': {
    kind: 'read',
    title: 'One food, many dishes',
    art: 'corn',
    paragraphs: [
      'One ingredient can turn into lots of different foods. Wheat becomes bread, pasta, pita, crackers and noodles. Corn becomes tortillas, popcorn and cornbread. Potatoes become mashed potatoes, baked potatoes and fries.',
      'Soybeans are amazing shape-shifters: they can become tofu, soy drink, edamame and soy sauce. Milk can become cheese, yogurt and butter. Cooks all around the world have found clever ways to change one ingredient into many dishes.',
      'In this lesson you’ll match ingredients to the foods they become, and maybe discover some you didn’t know.',
    ],
    words: [
      { term: 'Ingredient', text: 'One of the foods that go into a dish.' },
      { term: 'Dish', text: 'A food that has been prepared to eat, like pasta or a salad.' },
      { term: 'Edamame', text: 'Young green soybeans, often cooked in their pods.' },
    ],
  },
  'explore-world': {
    kind: 'read',
    title: 'Meals around the world',
    art: 'sushi',
    paragraphs: [
      'Foods have home places. Sushi comes from Japan, tacos come from Mexico, pizza comes from Italy, and curry comes from India. Each dish grew from the plants, animals and traditions of the people who first made it.',
      'Today foods travel all around the world. You might eat Mexican tacos on Monday and Japanese noodles on Tuesday. When people move to new countries, they bring their favorite recipes, and new dishes are born by mixing them.',
      'Every food culture is worth exploring, and there’s no right or wrong way for families to eat. In this lesson you’ll travel the world through food.',
    ],
    words: [
      { term: 'Culture', text: 'The ways of life, foods and traditions shared by a group of people.' },
      { term: 'Tradition', text: 'A way of doing things that is passed down over time.' },
      { term: 'Recipe', text: 'Instructions for making a dish.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 6: Meal Makers */
  'meal-label': {
    kind: 'read',
    title: 'Reading a label',
    art: 'label',
    paragraphs: [
      'Most packaged foods have a Nutrition Facts label on the side or back. It’s like an ingredient report card: it shows how much of each nutrient is inside, like fat, sodium, carbs, sugars, protein and some vitamins and minerals.',
      'The most important line is at the top: the serving size. Every number on the label is for one serving, not the whole package. So if you eat two servings, you get double of everything.',
      'Labels make it easy to compare two foods and find what you’re looking for, like more fiber or less added sugar. In this lesson you’ll learn to read one like a pro.',
    ],
    words: [
      { term: 'Nutrition Facts', text: 'The label on packaged food that shows what nutrients are inside.' },
      { term: 'Serving size', text: 'The amount of food that all the label’s numbers are for.' },
      { term: 'Ingredients list', text: 'The list of everything that went into a food, from most to least.' },
    ],
  },
  'meal-serving': {
    kind: 'read',
    title: 'Serving sizes',
    art: 'label',
    paragraphs: [
      'A serving is a set amount of food, and every food has its own. A serving of milk is one cup, a serving of bread is one slice, and a serving of crackers might be a handful. The label tells you what one serving is.',
      'A package can hold more than one serving. A big bag of chips or a bottle of juice might be two or three servings. If you eat two servings, every number on the label doubles: double the fat, double the sodium, double the sugar.',
      'Serving sizes aren’t rules for how much you should eat. They’re a measuring tool, so you can compare foods and understand the numbers.',
    ],
    words: [
      { term: 'Serving', text: 'A set amount of a food, like one cup or one slice.' },
      { term: 'Servings per container', text: 'How many servings are in the whole package.' },
      { term: 'Double', text: 'Two times as much.' },
    ],
  },
  'meal-dv': {
    kind: 'read',
    title: 'Percent Daily Value',
    art: 'label',
    paragraphs: [
      'On a food label, next to each nutrient, there’s a number with a percent sign. That’s the Percent Daily Value, or %DV. It tells you how much of a whole day’s amount of a nutrient one serving gives you.',
      'There’s a quick trick for reading it: 5 percent or less is low, and 20 percent or more is high. So a cereal with 20% DV of fiber is a great source of fiber, and a snack with 5% DV of sodium is low in sodium.',
      'The Daily Values are set for grown-ups, so they’re a guide, not an exact amount for kids. But they make comparing foods quick and easy. In this lesson you’ll use them to compare foods.',
    ],
    words: [
      { term: 'Percent Daily Value', text: 'How much of a day’s amount of a nutrient one serving gives.' },
      { term: '5% or less', text: 'Low in that nutrient.' },
      { term: '20% or more', text: 'High in that nutrient.' },
    ],
  },
  'meal-plate': {
    kind: 'read',
    title: 'Build a balanced plate',
    art: 'pot',
    paragraphs: [
      'Scientists at Harvard made a picture called the Kid’s Healthy Eating Plate to help people put meals together. It shows a plate split into parts. About half the plate is vegetables and fruits, a quarter is grains, and a quarter is protein foods.',
      'Next to the plate is a glass of water, the best everyday drink, and some dairy, like milk or yogurt. The picture also reminds you to stay active.',
      'The plate is a guide, not a rule. Real meals like soup, stir-fry or a sandwich mix everything together, and that works too. In this lesson you’ll build your own balanced plate.',
    ],
    words: [
      { term: 'Balanced', text: 'Having a good mix of different parts, like different food groups.' },
      { term: 'Guide', text: 'Something that helps you choose, not a strict rule.' },
      { term: 'Quarter', text: 'One of four equal parts.' },
    ],
  },
  'meal-recipe': {
    kind: 'read',
    title: 'Cooking together',
    art: 'pot',
    paragraphs: [
      'Cooking with a grown-up is fun, and kids can do lots of jobs: washing fruit and vegetables, measuring, stirring, mixing and setting the table. Real cooks follow safety steps, so the food is safe and nobody gets hurt.',
      'First, always wash your hands with soap before you start, and after touching raw eggs or meat. Rinse fruit and vegetables under running water. Grown-ups handle sharp knives, hot stoves and ovens.',
      'Some foods, like chicken and burgers, must be cooked all the way through. Grown-ups use a food thermometer to check, because color can trick you. In this lesson you’ll plan the safe steps of cooking a recipe.',
    ],
    words: [
      { term: 'Recipe', text: 'Instructions for making a dish, with ingredients and steps.' },
      { term: 'Raw', text: 'Not cooked yet.' },
      { term: 'Food thermometer', text: 'A tool grown-ups use to check that food is cooked safely.' },
    ],
  },
  'meal-needs': {
    kind: 'read',
    title: 'Different needs',
    art: 'heart-icon',
    paragraphs: [
      'People eat in different ways, and that’s okay. Some people don’t eat certain foods because of their religion or beliefs, some because they don’t like them, and some because of an allergy.',
      'A food allergy is when someone’s body reacts to a food as if it were harmful, which can make them very sick. People with an allergy have to avoid that food completely, even a tiny crumb left on a spoon or a plate. Common allergies include peanuts, tree nuts, milk, eggs, wheat, soy, fish and shellfish.',
      'Being a good friend means asking, respecting and never teasing. If you’re sharing food, let a grown-up check first. In this lesson you’ll learn how to help everyone eat safely.',
    ],
    words: [
      { term: 'Allergy', text: 'When your body reacts to a food as if it were harmful.' },
      { term: 'Cross-contact', text: 'When a tiny bit of one food gets onto another, like crumbs on a knife.' },
      { term: 'Respect', text: 'Treating other people’s choices and needs kindly.' },
    ],
  },
};
