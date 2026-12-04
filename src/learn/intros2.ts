import type { Intro } from './intros';

/** The explainers for Units 4 to 6 (see intros.ts). */
export const INTROS_2: Record<string, Intro> = {
  /* ---------------------------------------------------------------- Unit 4: Snack Detectives */
  'detect-sugar': {
    title: 'Sugar in drinks',
    art: 'cola',
    sections: [
      {
        head: 'Sugar that comes with a team',
        text: 'Sugar is a kind of carb that tastes sweet. Some sugar is already in foods when they grow or come from animals: fruit has natural sugar, and so does milk. These foods bring other nutrients along with their sugar, like vitamins, fiber or calcium.',
      },
      {
        head: 'Added sugar',
        text: 'Other sugar is added while a food or drink is made. This is called added sugar. Soda, sports drinks, sweet tea and many fruit drinks have lots of it, and it comes on its own, with no team of nutrients.',
      },
      {
        head: 'How much is in a can?',
        text: 'A single can of cola has about 37 grams of sugar, and all of it is added. A teaspoon of sugar is about 4 grams, so that’s about nine teaspoons in one can!',
      },
      {
        head: 'Detective time',
        text: 'Health experts suggest keeping added sugar low, because a lot of it over time can be hard on your teeth and body. In this lesson you’ll compare the real sugar in different drinks, and water wins the zero-sugar prize.',
      },
    ],
    words: [
      { term: 'Natural sugar', text: 'Sugar that is already in a food, like the sugar in fruit or milk.' },
      { term: 'Added sugar', text: 'Sugar put into a food or drink while it is made.' },
      { term: 'Gram', text: 'A tiny unit of weight. A teaspoon of sugar is about 4 grams.' },
    ],
  },
  'detect-salt': {
    title: 'Salt detectives',
    art: 'pretzels',
    sections: [
      {
        head: 'Salt is two parts',
        text: 'Table salt is made of two things joined together: sodium and chloride. Your body needs a little sodium. It helps your nerves send messages and your muscles move, and it helps keep the right amount of water in your body.',
      },
      {
        head: 'Where the salt hides',
        text: 'Most people get much more sodium than they need, and very little of it comes from the salt shaker at the table. Most of it is added to foods while they’re made, like chips, pretzels, canned soups, fries and some breads.',
      },
      {
        head: 'Same food, more salt',
        text: 'A plain potato has almost no sodium, but fries and chips made from potatoes can have lots. In this lesson you’ll compare real sodium numbers and find where the salt is hiding.',
      },
    ],
    words: [
      { term: 'Sodium', text: 'Part of salt. Your nerves and muscles need a little of it.' },
      { term: 'Salt', text: 'A mix of sodium and chloride that makes food taste salty.' },
      { term: 'Milligram', text: 'A tiny unit of weight: one thousandth of a gram. Sodium is measured in milligrams.' },
    ],
  },
  'detect-fats': {
    title: 'Kinds of fat',
    art: 'cheese',
    sections: [
      {
        head: 'Straight or bendy',
        text: 'Not all fats are the same. Scientists sort them by the shape of their tiny molecules. Saturated fats are straight, so they stack together tightly and are often solid at room temperature, like butter. Unsaturated fats have bends, so they can’t stack and stay liquid, like olive oil.',
      },
      {
        head: 'Which foods have which',
        text: 'Butter, cheese, fatty meat and coconut oil have lots of saturated fat. Plant oils like olive and canola oil, nuts, seeds, avocados and fish have mostly unsaturated fat. Experts suggest choosing unsaturated fats most of the time.',
      },
      {
        head: 'Look past the total',
        text: 'Here’s a detective tip: a food’s total fat doesn’t tell you which kind it has. Almonds have more fat than cheese, but much less saturated fat. You have to look at the kinds, not just the total.',
      },
    ],
    words: [
      { term: 'Saturated fat', text: 'A kind of fat that is often solid at room temperature, like butter.' },
      { term: 'Unsaturated fat', text: 'A kind of fat that is usually liquid, like olive oil.' },
      { term: 'Total fat', text: 'All the fat in a food added together, of every kind.' },
    ],
  },
  'detect-potato': {
    title: 'One potato, three ways',
    art: 'potato',
    sections: [
      {
        head: 'One potato, three foods',
        text: 'A potato is a potato… or is it? The same potato can become a baked potato, fries or potato chips, and the way it’s cooked changes what’s inside. A plain baked potato has very little fat and almost no sodium.',
      },
      {
        head: 'Oil soaks in',
        text: 'Frying cooks food in hot oil. As the water in the potato bubbles out, some of the oil soaks in, so fries and chips have much more fat. Chips are very flat and crispy, so they soak up the most, and salt is usually added on top.',
      },
      {
        head: 'A fair test',
        text: 'To compare fairly, scientists use the same amount of each food, like 100 grams. That way you’re comparing the foods, not the serving sizes. In this lesson you’ll be the scientist.',
      },
    ],
    words: [
      { term: 'Fair test', text: 'A comparison where everything is the same except the thing you are testing.' },
      { term: 'Frying', text: 'Cooking food in hot oil. Some of the oil soaks into the food.' },
      { term: '100 grams', text: 'About the weight of a small apple. Comparing 100 grams of each food is fair.' },
    ],
  },
  'detect-juice': {
    title: 'Fruit or juice?',
    art: 'orange',
    sections: [
      {
        head: 'Squeezing leaves fiber behind',
        text: 'An orange and a glass of orange juice come from the same fruit, but they’re not the same. When fruit is squeezed into juice, most of the fiber is left behind in the pulp and peel.',
      },
      {
        head: 'Counting the fiber',
        text: 'A whole orange has about 3 grams of fiber. A cup of orange juice has about half a gram. And it takes two or three oranges to make one cup of juice!',
      },
      {
        head: 'Fast sugar, slow sugar',
        text: 'The fiber in whole fruit fills you up and slows things down, so its natural sugar reaches your blood bit by bit. Without the fiber, juice’s sugar reaches your blood faster. Juice still brings vitamins like vitamin C, but experts suggest eating whole fruit most of the time.',
      },
    ],
    words: [
      { term: 'Juice', text: 'The liquid squeezed out of fruit. Most of the fiber stays behind.' },
      { term: 'Pulp', text: 'The soft, stringy part of fruit, which holds some of the fiber.' },
      { term: 'Whole fruit', text: 'Fruit eaten as it grows, with its fiber still inside.' },
    ],
  },
  'detect-yogurt': {
    title: 'Yogurt mystery',
    art: 'yogurt',
    sections: [
      {
        head: 'From milk to yogurt',
        text: 'Yogurt is made by adding helpful bacteria to milk. They make it thick and tangy. Yogurt brings calcium and protein, and because milk has some natural sugar, plain yogurt has a little sugar too. Many flavored yogurts have sugar added as well.',
      },
      {
        head: 'The mystery',
        text: 'Here’s the mystery: which has more sugar, a small cup of fruit yogurt or a bigger bowl of plain yogurt? To solve it, detectives look at two things: how much sugar is in each 100 grams, and how big each serving really is.',
      },
      {
        head: 'Cracking the case',
        text: 'Sometimes a smaller serving can still have more sugar, because each spoonful is sweeter. In this lesson you’ll use the real numbers to crack the case.',
      },
    ],
    words: [
      { term: 'Yogurt', text: 'A food made by adding helpful bacteria to milk, which makes it thick and tangy.' },
      { term: 'Per 100 grams', text: 'How much is in 100 grams of a food, so different foods can be compared fairly.' },
      { term: 'Serving', text: 'The amount you actually eat, like one cup.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 5: Food Explorers */
  'explore-senses': {
    title: 'How flavor works',
    art: 'nose',
    sections: [
      {
        head: 'Five tastes on your tongue',
        text: 'Your tongue is covered in tiny bumps that hold taste buds, and inside the taste buds are taste cells. They can sense five basic tastes: sweet, salty, sour, bitter and umami, a savory taste found in foods like tomatoes, cheese and mushrooms.',
      },
      {
        head: 'Messages to your brain',
        text: 'When a taste cell senses something, it sends a signal along a nerve to your brain, super fast. Your brain reads the signals and decides: that’s sweet, that’s sour!',
      },
      {
        head: 'Your nose does a lot of tasting',
        text: 'Taste is only part of flavor. When you chew, smells float from the back of your mouth up into your nose. Much of what you call flavor is really smell! That’s why food tastes plain when you have a blocked nose. Your brain also mixes in texture and temperature.',
      },
      {
        head: 'Explore like a scientist',
        text: 'Everybody’s taste is a little different, so it’s fine to like different foods. You can explore a new food with your eyes, nose and fingers first. Exploring never means you have to eat it.',
      },
    ],
    words: [
      { term: 'Taste buds', text: 'Tiny groups of taste cells, mostly on your tongue.' },
      { term: 'Umami', text: 'A savory taste, found in foods like tomatoes, cheese and mushrooms.' },
      { term: 'Flavor', text: 'Taste, smell, texture and temperature, all mixed together by your brain.' },
    ],
  },
  'explore-texture': {
    title: 'Crunchy, creamy, juicy',
    art: 'apple',
    sections: [
      {
        head: 'How food feels',
        text: 'Texture is how a food feels when you touch it and chew it. It can be crunchy, creamy, chewy, crispy, soft or juicy. Texture is a big part of why we like some foods, and why the same food can feel so different raw or cooked.',
      },
      {
        head: 'Water makes it juicy',
        text: 'A lot of texture comes from water. Juicy foods like watermelon and cucumber are mostly water: watermelon is about 91 percent water. Its cells are like tiny water balloons that burst when you bite.',
      },
      {
        head: 'Dry makes it crunchy',
        text: 'Crunchy foods like popcorn and almonds have very little water, which is part of why they snap and crackle. In this lesson you’ll describe foods by their texture and check real measurements to see how much water is inside.',
      },
    ],
    words: [
      { term: 'Texture', text: 'How a food feels when you touch and chew it.' },
      { term: 'Juicy', text: 'Full of liquid, like a ripe peach or watermelon.' },
      { term: 'Crunchy', text: 'Hard and dry so it snaps and crackles when you bite it.' },
    ],
  },
  'explore-cooking': {
    title: 'Cooking changes food',
    art: 'thermometer',
    sections: [
      {
        head: 'Heat changes food',
        text: 'Cooking is a kind of science. When you heat food, its tiny parts move faster and change shape. Vegetables turn softer, eggs turn firm, bread turns crispy and golden, and meat changes color.',
      },
      {
        head: 'Nutrients change too',
        text: 'Cooking can change nutrients. Some vitamins, like vitamin C, are delicate, and heat lowers them. Cooking can also make some foods easier to chew and digest.',
      },
      {
        head: 'Cooking keeps food safe',
        text: 'Heat kills many germs, which makes lots of foods safe to eat. But you can’t always tell by looking when food is cooked safely, so grown-ups use a food thermometer to check meat, because its color can trick you.',
      },
    ],
    words: [
      { term: 'Heat', text: 'Energy that makes things warmer. It changes food when you cook it.' },
      { term: 'Thermometer', text: 'A tool that measures how hot something is.' },
      { term: 'Germs', text: 'Tiny living things that can make you sick. Cooking kills many of them.' },
    ],
  },
  'explore-origin': {
    title: 'Where food comes from',
    art: 'wheat',
    sections: [
      {
        head: 'From field to bread',
        text: 'Every food starts as a plant or an animal. Bread doesn’t grow on trees: it starts as wheat, a grass that farmers grow in fields. The wheat seeds are ground into flour, mixed into dough, and baked into bread.',
      },
      {
        head: 'Short trips and long trips',
        text: 'An apple takes a short trip, from the tree to the store. Milk comes from cows and is heated to make it safe. Eggs come from hens. Tofu starts as soybeans, which are soaked, ground, and pressed into blocks.',
      },
      {
        head: 'Many hands',
        text: 'Farmers, bakers, drivers and shopkeepers all help food get to your plate. In this lesson you’ll follow foods back to where they started.',
      },
    ],
    words: [
      { term: 'Farm', text: 'A place where people grow plants or raise animals for food.' },
      { term: 'Flour', text: 'A powder made by grinding grains like wheat.' },
      { term: 'Pasteurize', text: 'To heat milk to make it safe to drink.' },
    ],
  },
  'explore-many': {
    title: 'One food, many dishes',
    art: 'corn',
    sections: [
      {
        head: 'One grain, lots of foods',
        text: 'One ingredient can turn into lots of different foods. Wheat becomes bread, pasta, pita, crackers and noodles. Corn becomes tortillas, popcorn and cornbread.',
      },
      {
        head: 'Shape-shifters',
        text: 'Soybeans are amazing shape-shifters: they can become tofu, soy drink, edamame and soy sauce. Milk can become cheese, yogurt and butter. Potatoes become mashed potatoes, baked potatoes and fries.',
      },
      {
        head: 'Clever cooks everywhere',
        text: 'Cooks all around the world have found clever ways to change one ingredient into many dishes. In this lesson you’ll match ingredients to the foods they become, and maybe discover some you didn’t know.',
      },
    ],
    words: [
      { term: 'Ingredient', text: 'One of the foods that go into a dish.' },
      { term: 'Dish', text: 'A food that has been prepared to eat, like pasta or a salad.' },
      { term: 'Edamame', text: 'Young green soybeans, often cooked in their pods.' },
    ],
  },
  'explore-world': {
    title: 'Meals around the world',
    art: 'sushi',
    sections: [
      {
        head: 'Foods have home places',
        text: 'Sushi comes from Japan, tacos come from Mexico, pizza comes from Italy, and curry comes from India. Each dish grew from the plants, animals and traditions of the people who first made it.',
      },
      {
        head: 'Foods travel',
        text: 'Today foods travel all around the world. You might eat tacos on Monday and noodles on Tuesday. When people move to new countries, they bring their favorite recipes, and new dishes are born by mixing them.',
      },
      {
        head: 'Every table is worth exploring',
        text: 'Every food culture is worth exploring, and there’s no right or wrong way for families to eat. In this lesson you’ll travel the world through food.',
      },
    ],
    words: [
      { term: 'Culture', text: 'The ways of life, foods and traditions shared by a group of people.' },
      { term: 'Tradition', text: 'A way of doing things that is passed down over time.' },
      { term: 'Recipe', text: 'Instructions for making a dish.' },
    ],
  },

  /* ---------------------------------------------------------------- Unit 6: Meal Makers */
  'meal-label': {
    title: 'Reading a label',
    art: 'label',
    sections: [
      {
        head: 'A report card for food',
        text: 'Most packaged foods have a Nutrition Facts label on the side or back. It’s like a report card for what’s inside: it shows how much of each nutrient one serving has, like fat, sodium, carbs, sugars, protein and some vitamins and minerals.',
      },
      {
        head: 'Start at the top: serving size',
        text: 'The most important line is at the top: the serving size. Every number on the label is for one serving, not the whole package. So if you eat two servings, you get double of everything.',
      },
      {
        head: 'The nutrient lines',
        text: 'Below that come the nutrients, each with an amount in grams or milligrams. Look for the things you want more of, like fiber, and the things to keep low, like added sugars and sodium.',
      },
      {
        head: 'Compare like a pro',
        text: 'Labels make it easy to compare two foods side by side. Put two labels together, check that the serving sizes match, and see which one has what you’re looking for.',
      },
    ],
    words: [
      { term: 'Nutrition Facts', text: 'The label on packaged food that shows what nutrients are inside.' },
      { term: 'Serving size', text: 'The amount of food that all the label’s numbers are for.' },
      { term: 'Ingredients list', text: 'The list of everything that went into a food, from most to least.' },
    ],
  },
  'meal-serving': {
    title: 'Serving sizes',
    art: 'label',
    sections: [
      {
        head: 'What is one serving?',
        text: 'A serving is a set amount of food, and every food has its own. A serving of milk is one cup, a serving of bread is one slice, and a serving of crackers might be a handful. The label tells you what one serving is.',
      },
      {
        head: 'More than one in a package',
        text: 'A package can hold more than one serving. A big bag of chips or a bottle of juice might be two or three servings. If you eat two servings, every number on the label doubles: double the fat, double the sodium, double the sugar.',
      },
      {
        head: 'A measuring tool',
        text: 'Serving sizes aren’t rules for how much you should eat. They’re a measuring tool, so you can compare foods and understand the numbers.',
      },
    ],
    words: [
      { term: 'Serving', text: 'A set amount of a food, like one cup or one slice.' },
      { term: 'Servings per container', text: 'How many servings are in the whole package.' },
      { term: 'Double', text: 'Two times as much.' },
    ],
  },
  'meal-dv': {
    title: 'Percent Daily Value',
    art: 'label',
    sections: [
      {
        head: 'A slice of the day',
        text: 'On a food label, next to each nutrient, there’s a number with a percent sign. That’s the Percent Daily Value, or %DV. It tells you how much of a whole day’s amount of a nutrient one serving gives you.',
      },
      {
        head: 'The 5 and 20 trick',
        text: 'There’s a quick trick for reading it: 5 percent or less is low, and 20 percent or more is high. So a cereal with 20% DV of fiber is a great source of fiber, and a snack with 5% DV of sodium is low in sodium.',
      },
      {
        head: 'A guide, not a goal',
        text: 'The Daily Values are set for grown-ups, so they’re a guide, not an exact amount for kids. But they make comparing foods quick and easy. In this lesson you’ll use them to compare foods.',
      },
    ],
    words: [
      { term: 'Percent Daily Value', text: 'How much of a day’s amount of a nutrient one serving gives.' },
      { term: '5% or less', text: 'Low in that nutrient.' },
      { term: '20% or more', text: 'High in that nutrient.' },
    ],
  },
  'meal-plate': {
    title: 'Build a balanced plate',
    art: 'pot',
    sections: [
      {
        head: 'Half fruits and vegetables',
        text: 'Scientists at Harvard made a picture called the Kid’s Healthy Eating Plate to help people put meals together. About half the plate is vegetables and fruits, with lots of different colors.',
      },
      {
        head: 'Grains and protein',
        text: 'A quarter of the plate is grains, best when they’re whole grains like brown rice or whole wheat bread. The other quarter is protein foods, like beans, fish, eggs or chicken.',
      },
      {
        head: 'Water, dairy and play',
        text: 'Next to the plate is a glass of water, the best everyday drink, and some dairy, like milk or yogurt. The picture also reminds you to stay active.',
      },
      {
        head: 'A guide, not a rule',
        text: 'The plate is a guide, not a rule. Real meals like soup, stir-fry or a sandwich mix everything together, and that works too. In this lesson you’ll build your own balanced plate.',
      },
    ],
    words: [
      { term: 'Balanced', text: 'Having a good mix of different parts, like different food groups.' },
      { term: 'Guide', text: 'Something that helps you choose, not a strict rule.' },
      { term: 'Quarter', text: 'One of four equal parts.' },
    ],
  },
  'meal-recipe': {
    title: 'Cooking together',
    art: 'pot',
    sections: [
      {
        head: 'Kids can help',
        text: 'Cooking with a grown-up is fun, and kids can do lots of jobs: washing fruit and vegetables, measuring, stirring, mixing and setting the table.',
      },
      {
        head: 'Clean hands first',
        text: 'Always wash your hands with soap for about 20 seconds before you start, and after touching raw eggs or meat. Rinse fruit and vegetables under running water. Grown-ups handle sharp knives, hot stoves and ovens.',
      },
      {
        head: 'Cooked all the way',
        text: 'Some foods, like chicken and burgers, must be cooked all the way through. Grown-ups use a food thermometer to check, because color can trick you. In this lesson you’ll plan the safe steps of cooking a recipe.',
      },
    ],
    words: [
      { term: 'Recipe', text: 'Instructions for making a dish, with ingredients and steps.' },
      { term: 'Raw', text: 'Not cooked yet.' },
      { term: 'Food thermometer', text: 'A tool grown-ups use to check that food is cooked safely.' },
    ],
  },
  'meal-needs': {
    title: 'Different needs',
    art: 'heart-icon',
    sections: [
      {
        head: 'Everyone eats differently',
        text: 'People eat in different ways, and that’s okay. Some people don’t eat certain foods because of their religion or beliefs, some because they don’t like them, and some because of an allergy.',
      },
      {
        head: 'What an allergy is',
        text: 'A food allergy is when someone’s body reacts to a food as if it were harmful, which can make them very sick. People with an allergy have to avoid that food completely, even a tiny crumb left on a spoon or a plate. Common allergies include peanuts, tree nuts, milk, eggs, wheat, soy, fish and shellfish.',
      },
      {
        head: 'Being a good friend',
        text: 'Being a good friend means asking, respecting and never teasing. If you’re sharing food, let a grown-up check first. In this lesson you’ll learn how to help everyone eat safely.',
      },
    ],
    words: [
      { term: 'Allergy', text: 'When your body reacts to a food as if it were harmful.' },
      { term: 'Cross-contact', text: 'When a tiny bit of one food gets onto another, like crumbs on a knife.' },
      { term: 'Respect', text: 'Treating other people’s choices and needs kindly.' },
    ],
  },
};
