# Nourish in MunchLabs

MunchLabs is the primary app. Nourish's best parts are brought in here and reworked for children. Nourish itself stays an independent app with its own deployment. This file records what has been brought over, from where, how it is wired in, how it was verified, and what is still missing.

## Source

- Nourish lives at `C:\Users\shan wu\Projects\nourish` (private backup `oneapple396/nourish-backup`). Treat it as read-only. It has not been changed.
- Everything under `src/nourish/` is copied **unchanged** from git tag **`munchlabs-integration-source`** (commit `2d7bc6e`). That tag's code is the same as live Nourish commit `1cc6a00`.
- The full handover is `C:\Users\shan wu\Projects\nourish\NOURISH_HANDOVER.md`.

To refresh a file from the tag:

```powershell
git -C "C:\Users\shan wu\Projects\nourish" show munchlabs-integration-source:src/engine/index.ts > src\nourish\engine\index.ts
```

## Milestone 3A: what is imported (50 source files, 10 test files)

| Nourish part | Kind | Files in `src/nourish/` | Status here |
|---|---|---|---|
| **Food-intent classifier** | **Trained AI** (multinomial Naive Bayes, Laplace 0.5, 277 labelled requests, concept features) | `engine/nlp/classifier.ts`, `engine/nlp/trainingData.ts` | Running. Trained in the browser on the first request (≈0.3 s), then cached. There are no separate model files: the model is the training set. |
| Understanding (rule overrides, slots, spelling) | Rules | `engine/understand.ts`, `engine/nlp/slots.ts`, `engine/nlp/spell.ts`, `engine/nlp/text.ts` | Running |
| Safety screen | Rules | `engine/nlp/safety.ts` | Running, with a stricter children's layer on top (below) |
| Full pipeline `respond()` | Rules around the classifier | `engine/index.ts`, `engine/smalltalk.ts`, `engine/impossible.ts`, `engine/cooking.ts`, `ai/engine.ts`, `ai/types.ts`, `ai/context.ts`, `ai/limits.ts` | Running |
| Recommendation engine | Rules (scored, relaxable filters) | `engine/rank.ts` | Running |
| Ingredient substitution | Rules plus USDA effects | `engine/data/substitutions.ts`, `engine/modify.ts`, `engine/adapt.ts` | Running |
| Food and ingredient knowledge | Data | `engine/data/ingredients.ts` (120), `recipes.ts` + `recipes-more.ts` (82), `knowledge.ts` (13 sourced explainers), `usda.generated.ts` | Running |
| Nutrition | Rules (USDA arithmetic) | `engine/nutrition/*`, `engine/format.ts` | Running (calorie figures are not shown to children) |
| Allergies and diets | Rules | `engine/constraints.ts`, `engine/allergens.ts` | Running |
| Personalization | Rules | `ai/context.ts` (`PreferenceContext`), `ConversationState` | **Partly.** Conversation memory works: allergies said in chat, "another option", turned-down recipes, servings and kitchen items. Saved preferences (goals, diets, favourites, calorie target) are not used, because the app has no child preference profile and collects no personal data. |
| Confidence and unsupported requests | Rules on the classifier's confidence | in `respond()`: below 0.5 confidence with food words → food request; otherwise clarify or an honest off-topic reply; `impossible.ts` for things it can't do | Running |
| Kitchen scene engine | Rules plus art | `kitchen/guide`, `kitchen/scene`, `kitchen/assets`, `kitchen/render` | Running (step 1) |
| Plans and goal progress | Rules | `engine/plan.ts` (imported as a dependency); `progress.ts` not imported | Not used: parent-oriented features for later |
| Evaluation sets | Test data | `engine/evaluation/{dev,holdout,score,types}.ts` | Run in the comparison below |

## Integration points

- **`src/kitchen/askKitchen.ts` (the Kitchen helper).** `askKitchen(message, state)` runs, in order:
  1. The children's safety layer: a weight, dieting or calorie-cutting request, or any Nourish safety flag, gets a child-worded reply that points to a trusted grown-up. Crisis lines (988, 911) are kept. Calorie questions get a gentle reply with no target number.
  2. Nourish's real `respond()` pipeline, with an empty child preference context. Raw-meat recipes are passed in as already turned down, so the ranking never offers them.
  3. Wording cleanup: sentences, notes and follow-ups about calories, saturated fat, cholesterol or heart health are dropped.

  It also reports, with every answer:
  - the classifier's own prediction, confidence and runner-up
  - the final intent after the rules
  - spelling fixes
  - the time taken
- **`src/kitchen/kidKitchen.ts`.**
  - The Kitchen's 71 recipes: every Nourish recipe except the 11 with raw meat, chicken or fish.
  - Every knife, heat, blender, grater and can step is a grown-up step.
  - Also: groups (breakfast, meals, snacks, treats), allergens, children's safety wording, and swapped versions (`kidGuide(id, ruleIds)`).
- **`src/pages/Kitchen.tsx`.**
  - "Ask the Kitchen helper": a typed box, example chips, the answer, "Cook it" (opening the exact swapped version), alternatives, follow-up chips, and a **"How the helper worked it out"** panel that separates the trained model from the rules.
  - The grouped recipe list and the cook-along, with a required "A grown-up is helping me" tick before every grown-up step.
- **Separate from the learning AI.** The Kitchen helper does not touch the learner model or the Misconception Engine. Their test suites still pass. Linking the two systems is Milestone 3C.
- **Voice.** The helper speaks as "the Kitchen helper", not as Pip. Pip's rule (Pip only claims the learner model and the Misconception Engine) is unchanged.

## Verification

**Tests:** 503 pass in total.

| Suite | Tests |
|---|---|
| Nourish's own suites, run here unchanged (engine, conversation, brainpower, holdout fixes, safety pipeline, kitchen and limits, adapt, recipe quality, substitutions, nutrition audit) | 225 |
| `src/test/kitchen.test.tsx` (Kitchen and helper) | 26 |
| The app's own suites, including the learner model and the Misconception Engine (`engine.test.ts`, `coach.test.tsx`) | the rest |

**Comparison with Nourish on identical requests** (2026-12-02):
- **How:** the same script (`parity.ts`) was run against Nourish's `src/` and against `src/nourish/`.
- **Requests:** 20 turns in 14 conversations, covering:
  - recommendations, "another option", allergies and pantry requests
  - "make it vegan", swaps, substitutions and questions
  - misspellings, ambiguous input, off-topic requests and impossible requests
  - unsafe requests, cooking help, servings and equipment
- **Result: all 20 identical** (intent, classifier confidence, answer kind, recipe, alternatives and wording).

| Evaluation set | Nourish | Here |
|---|---|---|
| Dev v2 (79 conversations / 110 turns) | 79/79, 110/110 | 79/79, 110/110 |
| Holdout v2 (84 / 114) | 84/84, 114/114 | 84/84, 114/114 |

The holdout has been seen during Nourish's development. Its honest first-run figure is **77/84**.

**Speed:** a request takes about 2–30 ms in Node. The first request in a browser takes about 380 ms, because the classifier trains then.

**Browser checks**
- The helper was used on the page (screenshots taken).
- All 71 recipes were played start to finish at 320, 390, 768 and 1280 px wide, with no errors, overflow or unnamed controls.
- The Kitchen's own code chunk is about 158 KB gzipped and loads only for the Kitchen. The main page did not grow.

### Intentional differences from Nourish (for children)

- **Weight and dieting:** any weight-loss, dieting or calorie-cutting request is declined by this layer before Nourish sees it. Nourish only declines extreme restriction.
- **Safety replies:** Nourish's safety replies are re-worded to say "a parent or another grown-up you trust" first.
- **Calories:** calorie questions get an energy-and-hunger answer with no number. Nourish gives adults a target range.
- **Raw meat:** raw-meat recipes (11 of 82) are never suggested. An answer that names one says it's for grown-up cooks and offers a kid recipe instead.
- **Adult wording:** sentences, notes and follow-ups about calories, saturated fat, cholesterol or heart health are dropped.
- **Saved preferences:** none are used (see Personalization above).

## Remaining limitations

- **Adult-voiced wording.** The classifier's training examples and Nourish's answer templates were written in an adult voice ("Here's another option: …"). They work for children's requests in the tests above, but no kid phrasings have been added and no kid-specific holdout has been written. **No accuracy claim for children can be made yet.**
- **The "peanuts" note.** Nourish's parser does not know "peanuts" as an ingredient word. So "no peanuts" gives the right allergy fit ("Fits nut-free") but also adds a note: "I don't recognise 'peanuts' as an ingredient yet". The engine is left unchanged to keep the comparison with Nourish exact.
- **"Lower saturated fat" requests** still work (the cookies get the lighter version), but the child never sees the saturated-fat wording.
- **No real children have used the helper.** All test sets were written by the developer.
- **Not yet built:** saved child preferences, goal progress and meal plans.

## Next (Milestone 3B/3C)

1. Kid phrasings in the training data, cross-validation re-run, and a new sealed kid holdout.
2. Kid-voice answer templates.
3. Milestone 3C: connect the Kitchen helper and the learner model, for example a lesson on fiber suggesting a high-fiber Kitchen recipe.

## Recipes are found, not listed (2026-12-02)

- The Kitchen no longer shows its recipe list. A child asks the helper, and each recipe it suggests is "found".
- Found recipes appear under "Recipes you've found" (n of 71). Opening a suggested alternative also counts.
- Storage: only recipe ids, in this browser (`localStorage` key `ml.kitchen-found`).

## Planned: swapping Nourish's AI for an API

The PD plans to replace Nourish's local AI with a hosted model reached through an API key (not yet).
- `askKitchen()` in `src/kitchen/askKitchen.ts` is the single place the page calls. Replacing what it calls inside keeps the page, the children's safety layer and the "found" recipes working.
- **Keep the safety layer in front of any API.**
- **Keep the key out of the browser code.** It would need a small server-side proxy, because anything shipped to the browser is public.
