# Game redesigns: concepts for approval

- **Mockups:** `concept-rush.png`, `concept-blaster.png` and `concept-grocery.png`. Each is a real 1280 × 800 game screen, built from the app's own art and characters, so the art can become the actual game backgrounds.
- **Comparison:** `compare-games.png` shows each game as it is today beside its concept.
- **Status:** these are designs. **Nothing in the playable games has changed yet.**

Rules that still apply:
- no new currencies, ads, accounts, timers that punish or "game over" screens;
- missions, stars, saves and the nutrition content stay as they are;
- the same foods are used, with USDA numbers.

## What makes the games feel generic today

| Problem | Today | In the concepts |
|---|---|---|
| No sense of place | A beige wall (Rush), a blue gradient (Blaster), a checkerboard with grey blocks (Grocery) | A café with a street window, specials board and kitchen line; a galaxy with food-planets; a market with a bakery, fridges and a produce island |
| Things float in space | Foods in identical white circles and plain tiles | Foods sit somewhere: crates, shelves, fridges, pans, glass bubbles |
| Little feedback | A small toast message | Bursts in each food's own colours, points flying to a meter, guests reacting, a "Balanced plate!" stamp, kind misses that explain why |
| Generic UI | Big pills and labels over the play area | Quiet frosted HUD in the corners; information appears where you look (tickets, scanner, food label) |
| Learning is a text line | The mission sentence | The numbers are part of play: the plate-balance meter, the scanner showing grams and % DV, the label card highlighting the nutrient on the list |

## 1. Restaurant Rush: the Munch Café

**Fantasy.** You run a cozy neighbourhood café. Regulars come back day after day, and you learn what they like.

**Screen, in three layers.**
1. **Dining room (back):** street window, chalkboard specials and jar shelves. The pendant lamps change with the time of day as the shift goes on (morning, lunch, evening).
2. **Counter (middle):** up to three guests. Each has a pinned order ticket with the foods needed, ticks for what's done, and a calm patience bar. In Relaxed mode the bar never runs out.
3. **Kitchen line (front), left to right:**
   - **Pantry:** produce crates and a fridge.
   - **Chop board:** tap to chop, with slices flying and a progress bar.
   - **Stove:** a sizzling pan with steam and a cook timer.
   - **Plate & serve:** plates, a serving bell, and the **plate-balance meter** showing the five food groups as you build.

**Core loop.** Read the ticket. Pick the foods. Chop or cook if needed. Build the plate. Ring the bell and hand it over.

**Fun.**
- Guests react: hearts, a little bounce, a happy chew.
- A **"Balanced plate!"** stamp appears when a plate covers 4 or more food groups.
- Combo sparkles for quick serves.
- The kitchen gets visibly busier as days go on: more guests, more stations in use.

**Learning.**
- The balance meter teaches the five groups visually on every plate.
- The specials board shows that day's balanced recipes.
- Guests' preferences stay preference-only; allergies are never a game mechanic, as now.

**Progression (uses existing stars).**
- New days add stations (stove on day 2, a second burner later) and new recipes.
- Optional cosmetic café upgrades unlock with stars already earned, such as a plant, a new lamp or a tablecloth. Nothing is bought.

**Build.**
- The art is ready: this concept is it.
- The game logic (`cafe/model.ts`) already handles tickets, chopping and cooking.
- The work is the new layout, station animations and reaction effects. **About 1–1.5 days.**

## 2. Snack Blaster: Pip Pod patrol

**Fantasy.** Pip flies the Pip Pod through a galaxy of snacks, scanning and collecting the foods each mission needs.

**Screen.**
- Wide space with layered nebulae, twinkling stars and food-planets in the distance (a ringed cantaloupe planet, an orange moon).
- Foods drift in formations inside glass bubbles that bob gently.

**Core loop.**
1. Steer the Pip Pod and aim.
2. The **scanner** locks onto the food under the crosshair and shows its real numbers, for example "Lentils, ½ cup: protein 9 g, 18% DV, target!"
3. Blast the targets.
4. A food that matches bursts into its own colours, and its nutrient particles (little protein cubes) fly into the mission meter.

**Fun.**
- Satisfying bursts and combo chains.
- Formations that weave and spiral.
- A ×3 combo badge and a big score.
- Power-up capsules: a **Fiber shield** and a **Wide beam**.
- A "mystery crate" at the end of each wave: scan it to reveal the food inside.

**Kind misses.** A wrong food bounces off with its reason ("Banana: 1 g protein · 3% DV. Not a target."). Your shields dip, but nothing is lost for good. Foods still never become enemies, as you decided.

**Learning.** Every target comes with a number, so children see that "lots of protein" means a real amount, compared with the 10% DV line on the scanner bar.

**Build.**
- The mission and scoring logic (`blaster/model.ts`) stays.
- New: a parallax background, bubble and burst rendering on the canvas, the scanner card, power-ups and the ship.
- **About 1.5–2 days.**

## 3. Grocery Quest: Market Street

**Fantasy.** You shop for a real plan (Pip's picnic, a family breakfast) in a lively neighbourhood market.

**Screen.**
- A three-quarter view of a detailed store:
  - a bakery with bread baskets;
  - a "Grains & beans" wall of cans, boxes and jars with price tags;
  - glowing dairy fridges with glass doors;
  - a produce island with tilted crates, price signs and a mist sprayer;
  - aisles with hanging signs.
- Other shoppers browse.
- You push a shopping cart that fills up visibly.

**Core loop.**
1. Read the clipboard list.
2. Walk to a section.
3. Pick up a product. Its **label card** opens with the Nutrition Facts, and the line that matters for your list is highlighted.
4. Choose "Add to cart" or "Put back".
5. Tick off the list and check out at the conveyor belt.

**Fun.**
- The store is worth exploring, with each section looking and sounding different.
- Items appear in the cart.
- Satisfying ticks on the list.
- A checkout receipt that summarises food groups and key nutrients.
- A mini-map so you never feel lost.

**Learning.** Label reading is the main action, not a side screen: fiber, calcium and added sugars, with % DV highlighted.

**Build.**
- The store layout data (`grocery/layout.ts`) and missions stay.
- The canvas renderer gets new section art, packaging, fridges, crates and a cart, plus the new label card.
- **The largest piece: about 2–3 days.**

## Shared feel

- Sound effects matched to each place (café bell and sizzle, space whoosh and burst, market chime and till).
- Motion stops under reduced-motion settings.
- Big touch targets, keyboard controls and read-aloud for tickets, scanner cards and labels.

## Suggested order

1. **Restaurant Rush.** It's the first game children unlock, and the concept is closest to the existing logic.
2. **Snack Blaster.**
3. **Grocery Quest.**

Each game would get its own checkpoint (screenshots of real play), and nothing ships without your approval.
