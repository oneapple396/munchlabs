# Education notes

| # | Lesson | Objective | Main interactions |
|---|---|---|---|
| 1 | Why do we eat? | Food gives energy and building materials, all day; digestion turns food into nutrients | Body map, choose all, digestion journey, ordering |
| 2 | Meet the food groups | Five groups; beans fit two; not every meal needs every group | Interactive plate and cup, sorting, scenario |
| 3 | Your body's fuel | Carbs are a main energy source, broken into glucose; starch, sugar and fiber; energy is not the whole story | Food to glucose to cells animation, flip cards, data sort, job comparison |
| 4 | Building and growing | Protein is made of amino acids, helps growth and repair, and comes from plants and animals | Amino acid chain that folds, sorting, bar comparison |
| 5 | Different foods, different jobs | Fats, vitamins, minerals, fiber and water have different roles | Nutrient cards, body map, matching |
| 6 | Food detective | Every food has several nutrients; foods differ | Data detective rounds, bar comparisons |
| 7 | Make a meal | Meals combine foods in many ways and cultures; there is no one perfect meal | World meals, build a plate, choose all |
| 8 | Fuel challenge | Review of the unit | Mixed review; unlocks Restaurant Rush |

## Claims and sources

All pages were opened and read on 2026-11-25. The full list, with what each page supports, is in `src/foods/sources.ts` and on the For grown-ups page.

| Claim | Source |
|---|---|
| Energy is used for moving, thinking and growing, and less while sleeping | KidsHealth, Metabolism |
| Chewing starts digestion; the stomach mixes food with juices; the small intestine absorbs most nutrients; blood carries nutrients around the body; it takes hours | NIDDK; KidsHealth, Digestive System |
| Carbs are broken into glucose, the main energy source for cells | MedlinePlus, Carbohydrates |
| Three kinds of carbs: sugars, starches and fiber; starchy foods include bread, rice, pasta, potatoes and beans | MedlinePlus encyclopedia 002469 |
| Proteins are chains of amino acids; they help repair and make cells, and growth in children; they come from plants and animals | MedlinePlus 002467 and Dietary Proteins |
| Protein helps build and maintain bones, muscles and skin | MedlinePlus, Dietary Proteins |
| Fat gives energy and helps absorb vitamins A, D, E and K | MedlinePlus, Dietary Fats; KidsHealth, Fat |
| Vitamin A and dim light; variety helps get vitamins | MedlinePlus, Vitamins |
| Calcium for bones and teeth; vitamin D helps absorb calcium; iron for carrying oxygen | MedlinePlus |
| Fiber is found in plants and helps food move through the gut | MedlinePlus, Fiber |
| More than two-thirds of body weight is water | MedlinePlus, Water in diet |
| The five food groups | KidsHealth, Guide to Healthy Food |

Two claims were checked and left out. Vitamins being needed "in small amounts" is not stated by the source; it applies only to trace minerals. The calcium "teeth" wording is not on the KidsHealth calcium page, so it is sourced to MedlinePlus instead.

## Answers based on data

Comparisons, detective rounds, the carb sort and both "pick every one" food questions are checked by tests against the USDA amounts per serving. A test fails if a lesson's answer and the data disagree.

## Labeled pictures

The amino acid beads and the folding chain are labeled on screen as a picture, not literal biology. The digestion and body diagrams are simplified on purpose.

## Units 2 to 6 (Milestone 2B)

Every lesson lists its objective and sources in `src/learn/unitN.ts`. Sources added in 2B were opened and read on 2026-11-26. Claims a page did not state were dropped or reworded.

| Source id | Page | Used for |
|---|---|---|
| bodyParts | KidsHealth: Bones, Muscles & Joints | Tendons; muscles pull, they can’t push; heart muscle; growth plates; spongy bone; calcium store |
| blood, lungs | KidsHealth | Hemoglobin carries oxygen; oxygen enters blood in the lungs |
| addedSugars | FDA: Added Sugars | Added vs natural sugar; the Added Sugars line on labels |
| sodium | MedlinePlus: Sodium in diet | Table salt is sodium chloride; the body needs some; prepared foods add a lot |
| labelUse | FDA: Using the Nutrition Facts label | Amounts are per serving; servings per container; 5% DV low, 20% DV high |
| fatTypes | MedlinePlus: Dietary fats explained | Saturated fat in butter and cheese; plant oils mostly unsaturated; choose plant fats more often |
| allergies | KidsHealth: Food Allergies | Immune reaction; avoid the food entirely; cross-contamination through shared equipment |
| thermometer | CDC: Preventing Food Poisoning | Only a thermometer shows food is safely cooked; poultry 165°F |
| juice | AAP HealthyChildren: Fruit Juice | Whole fruit brings fiber; whole fruit is favored over juice |

**Data rules:**

- **Charts:** every chart and compare explanation is checked by tests. The named winner must be the real winner, and every number written must match USDA within rounding.
- **Per 100 g:** charts on a 100 g basis say so, as in the fair potato, fries and chips comparison.
- **Water %:** water is shown as grams per 100 g, which is the same as percent by weight.
- **Added sugar:** USDA SR Legacy has no added-sugar values, so added sugar is taught from ingredients and the label line, never as a number.

## Safety rules kept

- No calories, weights, restriction, or rewards for eating less.
- No good-food or bad-food words; a test checks the child-facing text.
- Café guests have preferences ("No almonds for me"), never allergies: picking a food off a plate does not make it safe for someone with an allergy. Unit 6 teaches allergies and cross-contact, and says to let a grown-up check.
- Game cooking is labeled as pretend. The café shows this note: "In a real kitchen, a grown-up checks meat with a food thermometer" (CDC). The game's cook ring is never presented as a safety check.
- Kitchen lessons give knives and stoves to grown-ups.
- Raw chicken, fish and eggs must be cooked before serving.
- The plate diagram says it is a guide to variety, not a rule for every meal.

## Open points

- The official 2025–2030 Dietary Guidelines and MyPlate could not be reached, so KidsHealth is the food group source.
- No nutrition educator has reviewed this content.
- No child has played it. The "Michael Test" (a younger playtester) has not been run; nothing here claims playtest results.
- Food origins ("pizza comes from Italy") and texture sorting are general knowledge, not tied to a single source.
