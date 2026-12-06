import type { Choice } from './types';

const no = (label: string, art: string, why: string): Choice => ({ label, art, correct: false, why });

/**
 * Extra answers so every question has at least four to choose from, keyed by the question's title. They are added
 * after the lesson's own answers (src/learn/units.ts); the order on screen is shuffled anyway (choiceOrder).
 */
export const MORE_CHOICES: Record<string, Choice[]> = {
  // Unit 1
  'When is your body using energy?': [
    no('Only when I’m awake', 'clock', 'Being awake uses energy, but your body keeps using it while you sleep too.'),
    no('Only right after I eat', 'pot', 'Eating gives energy, but your body uses energy all the time, not just after meals.'),
  ],
  'Momo had a quiet day reading books.': [
    no('Only a little, for reading', 'book', 'Reading uses some energy, but breathing, a beating heart and growing use energy too.'),
    no('Momo only needs water today', 'water', 'Water is important, but Momo’s body still needs energy and building materials from food.'),
  ],
  'Where do most nutrients get into your blood?': [no('The large intestine', 'intestine', 'The large intestine mostly soaks up water. Most nutrients get in earlier, in the small intestine.')],
  'A cracker starts to taste a little sweet if you chew it for a long time.': [no('Chewing adds salt to it', 'mouth', 'Chewing doesn’t add salt. Saliva starts breaking the starch into smaller, sweeter pieces.')],
  'Ana had toast and a banana for breakfast.': [
    no('Ana should skip breakfast', 'clock', 'Breakfast gives energy for the morning. Ana’s choice is fine.'),
    no('Ana needs to add meat', 'beef', 'Not every meal needs every group. Variety across the whole day is what counts.'),
  ],
  'Why do people put foods into groups at all?': [no('So stores can sell more food', 'chest', 'Groups were made to help people eat a variety, not to sell food.')],
  'Which gives your body more calories?': [
    no('They are exactly the same', 'magnifier', 'Different foods have different calories per serving. Here the pizza slice has more.'),
    no('A cup of water', 'water', 'Water has no calories at all. It gives no energy, but your body needs it for other jobs.'),
  ],
  'Sam had a cupcake at a birthday party.': [no('Never go to a party again', 'cupcake', 'Parties and treats are part of life. What matters is the pattern over many days.')],
  'Leo is looking at his dinner plate.': [
    no('Rice has no carbs at all', 'rice', 'Rice is full of carbs, mostly starch. Starch is a carb, but it isn’t the same as sugar.'),
    no('Only sweet foods have carbs', 'candy', 'Many carb foods aren’t sweet at all, like rice, bread and potatoes.'),
  ],
  'You eat an egg. What happens to its protein?': [
    no('It turns into fat right away', 'avocado', 'Protein gets taken apart into amino acids first, then used to build.'),
    no('It leaves the body unused', 'intestine', 'Your body takes protein apart and uses the pieces. It doesn’t just pass through.'),
  ],
  'Mia is 7. Today she had an egg and a cup of milk for breakfast, and half a cup of beans at lunch.': [no('Too much, she should stop eating protein', 'egg', 'About 22 grams is just right for the day. Her body uses protein to grow.')],
  'Mia scraped her knee. It is healing.': [no('Sugar', 'candy', 'Sugar gives energy, but protein and vitamin C are the healing helpers here.')],
  'Tiko found a snack bar with a shiny label.': [
    no('Shiny labels mean extra vitamins', 'label', 'A shiny label is just packaging. Only the facts on the label tell what’s inside.'),
    no('Eating two bars covers everything', 'cookie', 'No single food, even two of it, can do every job. Variety covers them.'),
  ],
  'Remember the food journey?': [
    no('Through the lungs', 'lungs', 'Lungs bring in air, not food nutrients. Vitamin C gets into blood in the small intestine.'),
    no('It stays in the mouth', 'mouth', 'Digestion starts in the mouth, but nutrients reach the blood much later, in the small intestine.'),
  ],
  'A baby is sleeping in a stroller.': [
    no('Only the brain uses energy', 'brain', 'The brain uses lots, but the heart, lungs and growing body use energy too.'),
    no('Only when the baby wakes up', 'clock', 'A sleeping body still uses energy every moment.'),
  ],
  'Which carb food is NOT sweet at all?': [no('A glass of orange juice', 'orange-juice', 'Orange juice tastes sweet. It has natural sugar from oranges.')],
  // Unit 2
  'You bend your arm. What does the muscle on top do?': [
    no('It stays still', 'brick', 'A muscle has to work to move a bone. It pulls by getting shorter.'),
    no('The bone moves by itself', 'bone', 'Bones can’t move on their own. Muscles pull them.'),
  ],
  'Which does a muscle need to keep moving during the game?': [
    no('Nothing, muscles never get tired', 'muscle', 'Muscles use up fuel as they work, so they need energy from food.'),
    no('Only water', 'water', 'Water helps, but muscles run on energy from food, like glucose.'),
  ],
  'Tiko doesn’t eat meat.': [
    no('Only milk has protein', 'milk', 'Milk has protein, but so do beans, tofu, nuts, eggs and grains.'),
    no('Tiko should stop growing', 'bone', 'Tiko can get plenty of protein from plants to grow well.'),
  ],
  'Think back to Unit 1.': [no('Lactose, the sugar in milk', 'milk', 'Lactose is a sugar that most bodies can break down. Fiber is the carb we can’t break down.')],
  'Sam has a soccer game soon.': [
    no('A cup of water', 'water', 'Water is great for the game, but it has no carbs for energy.'),
    no('A hard-boiled egg', 'egg', 'Eggs bring protein, but almost no carbs.'),
  ],
  'You eat some beans. What do you think happens to their fiber?': [
    no('It turns into protein', 'amino-acids', 'Fiber doesn’t become protein. It travels through mostly whole.'),
    no('It disappears in the mouth', 'mouth', 'Chewing breaks beans into pieces, but the fiber travels all the way through.'),
  ],
  'Momo is choosing a snack.': [
    no('Yes, cheese is a plant', 'plant', 'Cheese is made from milk, not plants. Fiber only comes from plant foods.'),
    no('Yes, all snacks have fiber', 'cookie', 'Many snacks have little or none. Fiber comes from plant foods.'),
  ],
  'Does the fat in food do anything useful?': [
    no('It only makes food shiny', 'star', 'Fat does much more: energy, vitamins and building cells.'),
    no('No, bodies don’t need fat', 'brain', 'Bodies need some fat, including fats they can only get from food.'),
  ],
  'A carrot salad has a little olive oil on it.': [no('It makes the carrot sweeter', 'candy', 'Oil doesn’t add sugar. It helps your body absorb the carrot’s vitamin A.')],
  'Which part of you is made of muscle?': [
    no('Your teeth', 'mouth', 'Teeth are hard and bony, not muscle. Your heart is a muscle.'),
    no('Your bones', 'bone', 'Bones are pulled by muscles, but they aren’t muscle themselves.'),
  ],
  // Unit 3
  'Spinach is green and milk is white. Which one has vitamin A?': [no('Neither of them', 'magnifier', 'Both have vitamin A. Color can’t tell you everything.')],
  'Which one is a mineral?': [
    no('Vitamin C', 'orange', 'Vitamin C is a vitamin. Iron is the mineral here.'),
    no('Protein', 'egg', 'Protein is a nutrient, but not a mineral. Iron is a mineral.'),
  ],
  'Kai eats the same three foods every day.': [
    no('Only sugar', 'candy', 'It’s not about sugar. Different foods bring different vitamins and minerals.'),
    no('Only water', 'water', 'Water matters, but eating more kinds of food brings more helpers.'),
  ],
  'Priya doesn’t drink milk.': [
    no('Only bread has calcium', 'bread', 'Bread has a little, but soy drink and tofu made with calcium have lots.'),
    no('Calcium comes from sunlight', 'star', 'Sunlight helps make vitamin D, not calcium. Calcium comes from food.'),
  ],
  'What do you think happens if a body has too little iron for a long time?': [
    no('Hair turns green', 'leaf', 'Iron doesn’t change hair color. Low iron means blood carries less oxygen.'),
    no('Nothing at all', 'star', 'Iron has an important job. Without enough, blood carries less oxygen.'),
  ],
  'A cook adds yellow peppers to lentil soup.': [
    no('They turn the iron into sugar', 'candy', 'Iron stays iron. Vitamin C in peppers helps your body absorb it.'),
    no('They make the soup spicy', 'yellow-pepper', 'Yellow peppers are sweet, not spicy. Their vitamin C helps with iron.'),
  ],
  'Which do you think has more vitamin C?': [
    no('A slice of bread', 'bread', 'Bread has almost no vitamin C. Half a yellow pepper has the most here.'),
    no('A glass of milk', 'milk', 'Milk has very little vitamin C. The yellow pepper has the most.'),
  ],
  'Which broccoli may have more vitamin C?': [
    no('Broccoli left out for a week', 'clock', 'Vitamin C drops during long storage. Fresh broccoli keeps more.'),
    no('They are always the same', 'magnifier', 'Cooking and storage lower vitamin C, so fresh and raw may have more.'),
  ],
  'Do only orange foods have vitamin A?': [
    no('Only red foods', 'tomato', 'Red foods can have some, but so can green spinach and white milk.'),
    no('No foods have vitamin A', 'magnifier', 'Lots of foods do, like carrots, spinach, milk and eggs.'),
  ],
  'Where can your body get water from?': [
    no('Only from sunlight', 'star', 'Sunlight doesn’t give water. Drinks and juicy foods do.'),
    no('Only from milk', 'milk', 'Milk has water, but so do other drinks and many foods.'),
  ],
  'Bo ate a big bowl of watermelon at the picnic.': [
    no('Watermelon takes water away', 'sweat', 'Watermelon adds water, it doesn’t take it away.'),
    no('Only the seeds have water', 'watermelon', 'The juicy red part is mostly water.'),
  ],
  'Can a food’s color tell you everything inside it?': [
    no('Only for vegetables', 'carrot', 'Color is a clue for every food, but it never tells everything.'),
    no('Only bright colors tell', 'tomato', 'Even bright colors are just a clue. Food facts tell the rest.'),
  ],
  // Unit 4
  'Momo read that lots of snacks have added salt.': [
    no('Only athletes need sodium', 'ball', 'Every body needs some sodium, not only athletes.'),
    no('Sodium is only for taste', 'mouth', 'Sodium has real jobs in muscles and nerves.'),
  ],
  'Almonds have more fat than cheese. Which has more saturated fat?': [
    no('They have the same', 'magnifier', 'Total fat doesn’t tell which kind. Cheese has more saturated fat.'),
    no('Neither has any fat', 'leaf', 'Both have fat. Cheese has more of the saturated kind.'),
  ],
  'Why do chips have so much more fat?': [
    no('Chips are a different plant', 'plant', 'Chips are made from potatoes too. Frying in oil adds the fat.'),
    no('Salt turns into fat', 'pretzels', 'Salt doesn’t become fat. The oil from frying does.'),
  ],
  'Sunny is packing a snack.': [
    no('Juice has more fiber', 'orange-juice', 'Most of the fiber stays behind when fruit is squeezed. The orange has more.'),
    no('Neither has any fiber', 'leaf', 'The whole orange has fiber. The juice has very little.'),
  ],
  'Pat wants a snack with fiber.': [
    no('A glass of milk', 'milk', 'Milk has no fiber. Fiber comes from plant foods, like apples.'),
    no('A slice of cheese', 'cheese', 'Cheese is made from milk, so it has no fiber.'),
  ],
  // Unit 5
  'Where does most of a strawberry’s flavor come from?': [
    no('My eyes', 'eye', 'Eyes help us expect a flavor, but tongue and nose do most of the tasting.'),
    no('My ears', 'mouth', 'Ears can change how crunchy food seems, but flavor is mostly tongue and nose.'),
  ],
  'Momo read an old book about tongues.': [
    no('Only the middle tastes', 'mouth', 'Taste buds are all over your tongue, not just the middle.'),
    no('Tongues can’t taste at all', 'book', 'Your tongue’s taste buds sense five basic tastes.'),
  ],
  'Kai has a cold and a stuffy nose. Lunch tastes bland.': [no('Kai’s tongue fell asleep', 'moon', 'Tongues don’t fall asleep. The aromas just can’t reach Kai’s nose.')],
  'Bitter greens taste strong to Alex but mild to Alex’s dad.': [no('Grown-ups can’t taste bitter', 'spinach', 'Grown-ups can taste bitter too. People just sense tastes differently.')],
  'Dad’s chicken looks white all the way through.': [
    no('Cut it open and smell it', 'nose', 'Smell can’t show if chicken is cooked safely. A thermometer can.'),
    no('Cook it until it’s black', 'pot', 'Burning it isn’t the answer. A thermometer shows when it’s safe.'),
  ],
  'Which food started as a plant?': [
    no('Cheese', 'cheese', 'Cheese is made from milk, which comes from animals. Pasta comes from wheat.'),
    no('Chicken', 'chicken', 'Chicken comes from a bird. Pasta comes from wheat, a plant.'),
  ],
  'Which one is not made from milk?': [no('Butter', 'brick', 'Butter is made from milk cream. Tofu comes from soybeans.')],
  'A friend brings a lunch you’ve never seen.': [no('Say “ew, that’s gross!”', 'mouth', 'That could hurt your friend’s feelings. It’s kind to be curious instead.')],
  'What counts as exploring a new food?': [no('Throwing it away', 'pot', 'Throwing food away isn’t exploring. Looking, smelling and asking all count.')],
  'Which tells you chicken is cooked safely?': [
    no('The smell of the kitchen', 'nose', 'A good smell can’t show it’s safe inside. Use a thermometer.'),
    no('The color of the outside', 'chicken', 'Brown outside doesn’t mean safe inside. A thermometer tells you.'),
  ],
  // Unit 6
  'The amounts on a label are for…': [
    no('One bite', 'mouth', 'Not one bite: label amounts are for one serving.'),
    no('A whole day', 'clock', 'The amounts are for one serving, not a whole day.'),
  ],
  'Max eats a whole bag of chips. The bag holds 3 servings.': [no('About 1,000 milligrams', 'potato-chips', 'That’s too much. 3 servings of 149 milligrams is about 450.')],
  'One tablespoon of peanut butter has 3.6 grams of protein.': [
    no('About 1.8 grams', 'peanut-butter', 'That’s half. Two tablespoons means double: about 7 grams.'),
    no('About 36 grams', 'peanut-butter', 'That’s ten times as much. Double 3.6 is about 7 grams.'),
  ],
  'A bag holds 3 servings.': [
    no('6 servings', 'chest', 'The whole bag is 3 servings, not 6.'),
    no('Half a serving', 'potato-chips', 'The whole bag is 3 servings.'),
  ],
  'Tiko’s cereal box says 10% Daily Value of iron.': [
    no('A grade for the cereal', 'trophy', '%DV isn’t a grade. It helps compare foods.'),
    no('How much to eat at once', 'pot', '%DV shows how much one serving gives, to help compare foods.'),
  ],
  'Milk has 21% of the Daily Value for calcium.': [
    no('Zero', 'magnifier', '21% isn’t zero. 20% or more is high.'),
    no('Too much to drink', 'milk', '21% is high, which is a good amount of calcium, not too much.'),
  ],
  'Which drink does the plate guide suggest most?': [
    no('Fruit punch', 'cola', 'Fruit punch has lots of added sugar. The plate suggests water.'),
    no('Chocolate milk', 'chocolate-milk', 'Milk is on the side, but water is the main drink.'),
  ],
  'Which job is a great one for a kid helper?': [no('Lighting the stove', 'pot', 'A grown-up handles heat. Rinsing vegetables is a great kid job.')],
  'Jo is allergic to nuts. Can you pick the nuts off a cookie for Jo?': [
    no('Yes, if you’re careful', 'cookie', 'Even tiny crumbs can be dangerous. Ask a grown-up.'),
    no('Yes, just give Jo half', 'cookie', 'Half a cookie still has nuts. Ask a grown-up.'),
  ],
  'Your friend doesn’t eat meat. You’re sharing snacks.': [no('Ham sandwich', 'bread', 'Ham is meat. Hummus and pita or apple slices would work.')],
  '20% Daily Value or more is…': [
    no('Exactly right for everyone', 'trophy', '20% or more is high. It’s for comparing, not a target.'),
    no('Too low to matter', 'magnifier', '20% or more is high.'),
  ],
};
