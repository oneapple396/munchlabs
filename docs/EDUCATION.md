# Education notes

## Chapter 1 objectives and scenes

| Scene | Objective | What the child does |
|---|---|---|
| Pip's big day | Bodies use energy all day, even asleep | Slides the sun through five times of day; finds ten objects |
| Food gives you energy | Food is broken down over hours and supplies energy | Feeds Pip any foods on a three-part hike |
| Meet the food groups | Five broad groups | Places 25 foods on stalls in four rounds; some fit two or more |
| Different foods, different jobs | Foods provide combinations of nutrients | Scans pairs of foods and compares what lights up |
| So many foods! | Variety is useful; color is not the whole story | Spins a wheel; uncovers mystery foods |
| Let's mix a meal | Foods combine into many meals | Spins three rows (96 mixes) |
| Pack Pip's picnic | Create a varied meal | Builds a plate, which becomes the game |

## Claims and sources

Full addresses and what each page supports are in `src/foods/sources.ts`, shown in For grown-ups. All were opened and read on 2026-11-25.

| Claim | Source |
|---|---|
| Moving, thinking and growing use energy; resting and sleeping use less | KidsHealth, Metabolism |
| The heart pumps during sleep | KidsHealth, Your Heart |
| Food is broken down and used for energy, growth and repair | NIDDK |
| Fully digesting food takes hours | KidsHealth, Your Digestive System |
| Carbohydrates and fats give energy | MedlinePlus |
| Five groups and their foods; beans count in two; fortified soy drink counts with dairy; choose variety | KidsHealth, Guide to Healthy Food & Eating Well (reviewed March 2026) |
| Protein: repair and new cells | MedlinePlus |
| Calcium: bones and teeth. Vitamin D: helps absorb calcium | MedlinePlus |
| Fiber helps move food through the digestive system | KidsHealth, Carbohydrates and Sugar |
| Vitamin A: skin. Vitamin C: growth and repair of tissues | MedlinePlus |
| New foods may need a few offers, without forcing | KidsHealth, Eating Tips |
| Nuts, popcorn and raw carrots: not for children under 4 | KidsHealth, Preventing Choking |

## Helper jobs

A job lights up when one listed serving has at least 10% of the FDA Daily Value for a nutrient tied to it (`src/foods/helpers.ts`). Energy lights up for every food. Nothing is hand-picked per food. Daily Values are for the general population and are used only to compare foods, never as goals for a child. "Not lit" means a smaller amount, not none.

## Simplifications on purpose

- Strawberry "seeds" are botanically tiny fruits.
- Mushrooms count with vegetables though they are not plants.
- Mixed foods bring every group among their main ingredients, whatever the amount.
- The five groups follow common US teaching. For grown-ups says so.

## Safety rules kept

No calories (not even stored), weight, scores for eating, restriction, or rewards for eating less. Any mission allows a treat. "New to me" marks are never saved. Two prompts tell children to ask a grown-up about trying a food.

## Open points

- The official 2025–2030 Dietary Guidelines document and MyPlate could not be opened on 2026-11-25. KidsHealth, a secondary source, is used for food groups. Nothing in Chapter 1 gives intake advice.
- A qualified nutrition educator has not reviewed the content.
- No child has tested it. No claim about enjoyment or learning is made.
