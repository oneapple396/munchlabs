# Lesson audit (Milestone 2C)

Every lesson was reviewed against these questions:
- What concept does it teach?
- Does it explain, or only state?
- Does the learner have to think?
- Is it accurate, sourced and age-appropriate?
- Does it repeat something?

**Findings that applied across lessons:**
- **Immediate recall.** Many questions repeated a sentence shown seconds earlier, such as "Fat gives energy" followed by "What does fat do?". These were replaced with predictions, claims to judge, transfer to new situations, and delayed retrieval from earlier lessons.
- **Decorative tap-to-reveal cards.** Several reveal screens only made the learner tap to read. They were replaced with stepped science stories (`steps`) that show a process in order, or removed.
- **Shallow depth.** Protein was "builds muscles", fat was "gives energy", and vitamins were one job each. Each major topic now covers what it is, how the body uses it, why it's needed, and what happens with too little over a long time (said gently: one meal never causes it). Food comparisons now use verified USDA numbers.
- **Tags for the engine.** Every question now carries the concept it measures. Wrong answers carry the misconception they reveal, so the Misconception Engine gets real evidence. Tests check that every misconception in `src/learn/concepts.ts` is tested by at least one question.

## Unit 1: Fuel Your Body (8 → 9 lessons)
| Lesson | Before | After |
|---|---|---|
| Why do we eat? | Body map, then a multi-choice listing activities that use energy, then the same idea asked again | Prediction first ("only when I play?"), body map, a short explanation, then Momo's claim to judge (misconception `energy-only-exercise`) |
| **The food journey** (new) | Digestion was squeezed into lesson 1 | A full lesson: predict where nutrients enter the blood. Stops include saliva's enzyme, stomach acid and enzymes, and pancreatic juice and bile. The large intestine absorbs water. Transfer question: why a cracker tastes sweeter as you chew. Then order the steps. |
| Food groups | Plate, sort, recall | Plate, sort with two-group beans and fortified soy drink, Sunny's claim (`every-meal-all-groups`), and *why* groups exist |
| Carbs | Learn, glucose, reveal cards, sort, jobs, hike | Prediction (which foods are carb-rich; none are sweet), a 3-step story of sugars, starches and fiber, glucose flow, Leo's claim (`carbs-are-sugar`), data sort, and the hike scenario |
| Protein | "Protein helps you grow", bead chain, plant/animal sort | Amino acid chain with its job shaped by folding; prediction "egg protein goes straight to muscles?" (`food-protein-used-whole`); a 5-step story from plate to amino acids to the body's own proteins (enzymes, antibodies, muscle); multi-select of proteins the body builds (`protein-only-muscles`); essential amino acids; lentils compared with rice |
| Different jobs | Reveal team, body map, match recall, recall question | Body map; Mia's healing knee (transfer); Tiko's "magic food" claim (`one-food-all-vitamins`); delayed retrieval about digestion |
| Food detective | Kept: data-based detection and comparisons | Tagged, and the "one food has all" recall was removed (moved to a claim) |
| Make a meal | Reveal cards removed | The plate and several valid meal solutions kept |
| Challenge | Recall | Retrieval with new examples: sleeping baby, what digestion turns food into, which carb isn't sweet |

## Unit 2: Build and Move
- **Muscles.** "How does a muscle move a bone?" was asked right after the answer. It became a prediction before teaching. Recall of "what do muscles get from food" became a recovery scenario (plant and animal protein) and a question on energy versus protein.
- **Protein all around.** Added Tiko's "no meat, no protein" claim (`protein-only-animals`).
- **Carbs for go.** The duplicate reveal cards became a delayed retrieval question from Unit 1: which carb can't be broken down (`fiber-is-digested`).
- **Fiber.** Starts with a prediction (`fiber-is-digested`). Constipation is added (AAP source). The "where does fiber come from" recall became Momo's cheese claim (`fiber-in-meat`).
- **Fats.** Starts with a prediction (`fat-useless`), then a 4-step story: energy, vitamin absorption, cell walls, brain and nerves (KidsHealth). Transfer question: why oil on a carrot salad helps vitamin A.

## Unit 3: Colorful Helpers
- **Vitamins and minerals.** The vitamin-or-mineral match recall became a color prediction (`color-tells-all`) and Kai's three-foods scenario (`one-food-all-vitamins`).
- **Calcium.** "Which vitamin helps calcium" recall became Sunny's dairy-only claim (`calcium-only-dairy`), checked against the chart. Rickets is explained gently (MedlinePlus).
- **Iron.** Added a prediction about too little iron (anemia, MedlinePlus) and a transfer question: peppers in lentil soup.
- **Vitamin C.** The decorative reveal became a prediction (yellow pepper versus orange, `orange-most-vitamin-c`). Scurvy is explained (MedlinePlus). Raw versus long-boiled broccoli.
- **Vitamin A.** Night blindness added (MedlinePlus); the color question is tagged.
- **Water.** A 4-step story (cells, sweat, joints, circulation), a prediction (`water-only-drinks`), the chart, and Bo's watermelon claim.

## Unit 4: Snack Detectives
Already built on comparing real numbers. Three recall questions became claims:
- `sodium-none-needed`
- `juice-same-as-fruit`, with "about 6 times the fiber" checked against the data
- `more-fat-more-saturated`, asked as a prediction before the comparison

Fair-comparison screens are tagged `smaller-serving-less` and `processing-same`.

## Unit 5: Food Explorers
- The cooking safety questions became Bo's "white means cooked" claim (`color-means-cooked`). The timer question is tagged.
- **Remaining weakness:** the senses lesson's match activity is still light. Kept because exploring with the senses is the actual skill being taught.

## Unit 6: Meal Makers
- "Where is the serving size?" recall became a calculation with a new example: 3 servings of chips (`label-whole-package`).
- Added Tiko's "%DV is a score to hit" claim (`dv-is-a-target`) and the FDA note that Daily Values are general reference amounts.
- The allergen question is tagged `pick-off-allergen`.

## Claims removed because they couldn't be verified
- Glucose stored as glycogen: no reachable source confirmed it.
- Gut bacteria feeding on fiber: NIDDK says bacteria break down remaining nutrients, but doesn't name fiber.
- The brain relying mainly on glucose.

## Final quality pass (26 November 2026)
- **Unit 5 "How flavor works"** (replaces the light senses lesson). It now explains:
  - **Taste.** Taste buds hold taste cells that detect five basic tastes, including umami, which is explained. Nerves carry the signals to the brain.
  - **Smell.** Aromas rise from the back of the mouth to the nose. Flavor is taste plus smell plus texture and temperature.
  - **The tongue map is a myth.**
  - **People sense tastes differently.** Children may taste some foods more strongly, so this isn't pickiness.
  - **Interactions:** a new **flavor demonstration** (pinch the nose: strawberry becomes "just sweet and a little sour"), a stepped story, two misconception checks (`flavor-tongue-only`, `tongue-map`, each with a practice session), and a transfer question (a stuffy nose).
  - **Exploring is a choice.** Tasting is never required, and children never taste allergens or foods their family doesn't eat.
  - **Sources:** NIDCD taste and smell pages, and KidsHealth "Your Tongue".
- **Obvious distractors replaced:**
  - "Sam's soccer snack": water → cheese (filling, but few carbs).
  - "Why group foods": "only eat one group at a time" → "foods in a group are identical".
  - "Kind thing to say": "Ew, that's weird" → a multi-select including "take a bite without asking".
  - "Who uses the knife": "anyone" → "which job suits a kid helper" (rinsing, versus the hot oven or the sharp knife).
  - "Friend doesn't eat meat": respect it / "tell them they should" → which snacks could you share (hummus and pita, apple slices, but not the chicken wrap).
  - Removed two throwaway third options ("Nothing changes", "They don't help at all") and replaced "Saying 'yuck' first" with "Eating it even if you don't want to".
- **Giveaways removed (found by an automated scan):**
  - The right answer was listed first in 81 of 98 two-choice questions and 10 of 12 three-choice ones, and choices were never shuffled. Each question now shows its choices in a fixed shuffled order (`choiceOrder` in screens.tsx): the right answer is first 47 times and second 51 times. A test keeps the split between 35% and 65%.
  - 14 wrong answers (and 2 right ones) used the padlock picture, which means "locked" everywhere else in the app. They now use relevant pictures, and a test forbids the padlock on answers.
  - **Length giveaways.** The right answer was the longest option in 60 of 110 single-answer questions, close to chance. But 12 questions paired a full explanation with a bare "Sunny is right" or "Fiber". Those wrong answers now state the idea too, for example "Sunny is right: only dairy has calcium", "Glucose, a sugar" and "Look for white meat inside".
- **Art:** the flavor lesson had used the lungs picture for the nose. A simple nose picture was added and used instead.
- **Remaining, known:**
  - Some reveal-card screens (Unit 3 "Meet the helpers", Unit 4 "Two kinds of sugar") still show short facts by tapping. They're kept because each card introduces a term that the next activity uses.
  - Unit 5 food-origin facts: pasteurization (FDA) and tofu from soymilk (a peer-reviewed article on PubMed Central) are now sourced. The rest (wheat to flour, hens lay eggs) is everyday knowledge.
