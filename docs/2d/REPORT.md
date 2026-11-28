# Milestone 2D: The Unification Update. Report

- **Branch:** `milestone-2d`.
- **Rollback point:** `main` at `9cc0cb0`, which is what is live now. Rolling back means not merging.
- **Status:** not merged and not deployed. It needs Project Director approval.

## 1. Education: consistency and accuracy (done)

| Area | Before | After |
|---|---|---|
| Calories: purpose | "Kids need about 1,000 to 2,600 calories a day" (reads as a target) | A calorie is an energy unit. More calories means more energy, not a better or worse food. Needs differ by age, growth, body size and activity. |
| Calories: ranges chart | "How many calories do kids need a day?" | "How much energy do growing bodies use?" The ranges are labeled as estimates for groups, "not numbers for kids to count", and hunger and fullness are mentioned. The data and the chart are unchanged. |
| Calories: pizza vs banana | Numbers only | Adds that calories show only energy; nutrients like fiber and vitamins matter too. |
| Processed foods: definition | "made in factories…", "junk food" | Processing means changing food from how it grew. "Highly processed" means many steps and added sugar, salt or fat. "Some people call them sometimes foods." |
| Processing vs quality | (missing) | New screen, **"Processed is not the same as unhealthy"**: frozen peas, canned beans, plain yogurt, milk, whole wheat bread, canned tuna, peanut butter, oatmeal. |
| Disease screen | "Why eating them often is a problem… can lead to serious health problems" | **"What matters is the pattern."** No single food makes you healthy or sick. Eating patterns high in added sugar, sodium and saturated fat, year after year, raise the *chances* of type 2 diabetes, high blood pressure, high cholesterol and heart disease. The same conditions you asked for are kept, framed as long-term risk. |
| Swaps | "Try to avoid them… aren't good for your body" | "Highly processed foods are sometimes foods, for special times… Most days, choose whole foods." All 20 swaps are kept. |
| Plate | Vegetables and fruit each labeled "½ with…", which a child could read as half each | Vegetables are drawn a little larger than fruit (as in the Kid's Healthy Eating Plate and MyPlate pictures). The wedges say "a bit more" and "a bit less". The ½ label appears once, for the whole left half. |
| Water | Plate: "about 7 / 9–10 cups (from drinks and food)" | These are **total-water** figures (DRI adequate intake: 1.7 L; 2.1–2.4 L). The plate now shows the **drinks** amounts a child can act on: about 5 cups (ages 4–8) and 7–8 cups (ages 9–13), "plus food". The water lesson gives both figures and says needs vary. |

**Rest of the content.** I scanned every lesson, practice and misconception for judgmental, frightening or restrictive language (junk, unhealthy, avoid, bad, poison, disease, weight, diet). Nothing else needed changing. The only uses of "avoid" are about allergies, where it is correct.

**A tension for you to decide.** You earlier asked to tell children to "try to avoid" highly processed foods, and not to make them sound fine to eat. The 2D brief asks for non-restrictive language. I kept your intent ("sometimes foods, for special times"; "most days, choose whole foods"; the swaps; the long-term health risks) and removed "avoid" and the fear framing. Please check this wording.

## 2. Pip as the face of the Misconception Engine (done)

**Files**
- `src/learn/coach.ts`: decision logic, all pure functions.
- `src/ui/PipCard.tsx`: the card.
- Store methods: `nudgeShown`, `nudgeDismissed`, `nudgeCelebrated`, `resetCoach`.

**When Pip appears**
- On the **lesson-complete screen**, which is the transition between lessons.
- When **returning to the Adventure**, as a card in the corner that never blocks the path.
- **Never** during a lesson explanation, a game or the Arcade.

**What Pip can suggest, in priority order**
1. **Celebrate:** after practice, the misconception has become "unlikely". This happens once per misconception, and only on the complete screen.
2. **Practice:** the misconception is "suspected", meaning at least two matching answers and a posterior of at least 0.6. A single slip never triggers it.
3. **Refresh:** the concept was mastered (P ≥ 0.85, 3 or more answers) and has slipped below 0.6.

**Limits on how often Pip speaks**
- Only one card at a time.
- A 10-minute pause on the Adventure after any suggestion.
- Nothing repeats within a visit.
- "Not now" snoozes a suggestion for 24 hours. After two "Not now"s, Pip stops suggesting it; the practice stop stays on the path.

**Honesty**
- Each card shows "Why Pip suggests this" with a count of answers ("two of your answers matched the same common mix-up").
- It never says what the child thinks.

**Everything stays local.**
- No external AI, no accounts and no network.
- The evidence log keeps the last 30 answers in this browser only, and they are not included in restore codes.

**Fixes found along the way**
- `observe()` was dropping the "already checked" flags for quick checks. This is fixed and tested.
- A celebration now names the challenge ("Since the "Plant protein" challenge…").

## 3. Pip redesign (done)

- I presented three concepts (`pip-concepts-v1.jpg`), and you chose **B · Flask**. It is in production as `src/art/Pip.tsx`.
- Expressions: calm, curious, wow, encourage, think, celebrate.
- Motions: none, idle, think, cheer.
- All motion stops under reduced motion. Inside lesson screens Pip stays still.

## 4–5. Visual unification (applied to the main screens)

**What was done**
- The reference study of Team Sync and Nourish is in `REFERENCE-STUDY.md`. **SkillArena was unavailable**, so it was not studied or guessed at.
- Design system: `tokens.css` plus `system.css`, documented in `DESIGN-SYSTEM.md`.
- Gallery at `#/gallery` covers type, colour, radii, buttons, surfaces, icons, Pip expressions and motions, all three AI interventions, lesson tiles, and Adventure vs Arcade.

**Changes to the screens**
- Adventure units went from coral slabs with 8 px edges to one white surface each, with the unit colour as a stripe.
- Unit tabs are quieter.
- Lessons sit on a plain white background with 3 px tile edges.
- Buttons use one blue for primary actions; violet is now reserved for the AI.
- Old fonts are removed everywhere, including canvas text in two games and the credits.

**The Arcade stays energetic**
- It keeps its navy stage and bold cards.
- It shares the type, radii, buttons and top bar with the rest of the app.

**Screenshots:** `shots/before-*` and `shots/after-*`. They cover Adventure, lesson, Arcade and judges at desktop, tablet and phone sizes: 24 images, on emulated devices.

**Not redone in detail:** the inner screens of the three games, the grown-ups page and the dialogs. They pick up the shared tokens, fonts and buttons, but I did not restyle them one by one.

## 6. Judges page (done)

The page now covers:
- **Three labeled kinds of evidence:** Simulated demo, Automated evaluation, and Real evidence from this browser. It also says that no real-child results exist yet.
- **Six steps of how the system works:** what it observes, how isolated slips differ from repeated patterns, how it picks practice, how answers update the model, how Pip communicates, and that everything is local.
- **A live view:** Pip's current suggestion and why, the misconception table, and the latest answers the model used (demo answers are marked).
- **A three-step demo:** answer like a child with the misconception, open the challenge, then answer right after practice to see the celebration. There is also a "Reset Pip's memory" link.

## 7–8. Verification

**Automated tests: 240 pass**
- 24 new tests cover:
  - interventions, thresholds and single-slip immunity;
  - priority;
  - the cooldown, the 24 h snooze and the two-dismissal stop;
  - celebrations: once only, and only on the complete screen;
  - learner-model integration;
  - saving and reloading Pip's memory, older saves without it, and broken values;
  - the card's UI.
- Simulated recommendation accuracy, run once on a new seed, with 3,000 simulated learners and three misconceptions:
  - 98% of practice suggestions targeted a misconception the learner really held;
  - 1.7% of learners with none got a suggestion.

  These are simulated results, not results with children.

**Type check and production build pass.**

**Narration**
- New and changed sentences were recorded with the same Kokoro voice.
- I found and fixed an **existing generator bug**: Kokoro silently cuts text after about 510 tokens. The long list clips were therefore truncated, including the live "Calories in 20 common foods". The generator now splits long text at sentences and commas.
- Four clips were re-recorded (the four longest list screens).
- The narration-coverage tests pass.
- Clip lengths were checked automatically. **Nobody has listened to them yet.**

## Limitations and proposed next steps (not done)

- **Pip's cards are not read aloud** by the narration voice; screen readers do announce them. Recording about 60 short clips would cover every variant. Proposed.
- On narrow phones, the "Optional · 1 minute" tag on a practice stop can overlap the "Next!" bubble below it. This is an existing path-layout issue. Proposed fix.
- The game screens and the grown-ups page were not individually restyled (see above).
- All device testing was emulated.

## Human testing checklist (about 10 minutes)

1. On a phone, open the Adventure. Do the calm white units feel right? Is the Pip card readable, and does it leave the path visible?
2. Play "Protein all around" and pick the "only meat has protein" answers twice. Does Pip appear on the complete screen, with a fair reason?
3. Tap "Not now", go back to the Adventure, and check that Pip does not nag.
4. Do the challenge and answer right afterwards. Does Pip celebrate once?
5. Read and **listen** to the Calories and Highly processed foods lessons. Are the tone and wording right for your child? Are the long list clips complete and pleasant?
6. Look at the plate: are the vegetable and fruit sizes and the water numbers clear?
7. Open the Arcade and play one game. Does it still feel exciting and part of the same app?
8. Open the judges page and run the three demo buttons.
