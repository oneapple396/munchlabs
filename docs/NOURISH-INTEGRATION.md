# Nourish in MunchLabs

MunchLabs is the primary app. Nourish's best parts are brought in here and reworked for children. Nourish itself stays an independent app with its own deployment. This file records what has been brought over, from where, and what comes next.

## Source

- Nourish lives at `C:\Users\shan wu\Projects\nourish` (private backup `oneapple396/nourish-backup`). Treat it as read-only.
- Everything under `src/nourish/` was copied from git tag **`munchlabs-integration-source`** (commit `2d7bc6e`). That tag's code is the same as live Nourish commit `1cc6a00`.
- The handover with full documentation is `C:\Users\shan wu\Projects\nourish\NOURISH_HANDOVER.md`.

## Step 1 (done): the Kitchen

**Copied unchanged into `src/nourish/`.** These are 35 files, keeping Nourish's own folder layout so their imports work as they are:
- the recipe and ingredient data, and the USDA nutrition calculator
- allergy and diet checks, and substitution rules
- the cooking-guide compiler, the scene schema, the hand-drawn ingredient and tool art, and the SVG scene renderer

Four of Nourish's own test files came too (recipe quality, nutrition audit, substitutions, step-text adaptation), 101 tests, and they pass here.

To refresh one file from the tag:
```powershell
git -C "C:\Users\shan wu\Projects\nourish" show munchlabs-integration-source:src/kitchen/render/SceneView.tsx > src\nourish\kitchen\render\SceneView.tsx
```

**New for MunchLabs.** The Kitchen tab (`#/kitchen`), loaded only when opened:

| File | What it does |
|---|---|
| `src/kitchen/kidKitchen.ts` | Picks the recipes children can cook, words safety for children, lists allergens, filters adult tips, and joins step fragments |
| `src/pages/Kitchen.tsx` | The recipe list, the cook-along (get ready, steps with animated scenes, cooking-word meanings, timers), the grown-up gate and the finish screen |
| `src/styles/kitchen.css` | Its styles, in MunchLabs's design tokens |
| `src/test/kitchen.test.tsx` | 10 tests |

**Children's rules applied**

- **Which recipes:** only recipes with at most one grown-up step, and never raw meat, the oven, boiling water or a can opener. That leaves 23 of Nourish's 82.
- **Grown-up steps:** knife, stove, blender and grater steps are grown-up steps. The child must tick "A grown-up is helping me" before going on. A test checks that the Next button stays disabled until then.
- **Nothing adult-oriented:** no calories, calorie targets, saturated fat, cholesterol or dieting anywhere. A test scans every step, tip and safety note.
- **Allergens:** listed for every recipe, with "check with a grown-up" and "read the labels" wording.
- **Not used yet:** the chat, swaps, meal plans and goal progress. Their code is partly present, because the compiler imports it, but no screen uses it.

## Next steps (from the handover's integration classes)

1. **Kid-voice chat ("Ask Pip what to cook").**
   - Port `engine/nlp/*`, `understand.ts` and the `respond()` pipeline.
   - Rewrite the answer templates for children, with Pip as the face.
   - Add kid phrasings to the classifier's training data and re-run cross-validation.
   - Write a new kid-specific holdout before claiming any accuracy.
2. **Kid safety screen.** Port `nlp/safety.ts`:
   - send children to "a parent or trusted adult" first
   - refuse any weight-loss or dieting request
   - keep crisis routing
3. **Swaps for kids.** Offer only the "more fiber" and "more plants" goals, never saturated-fat goals.
4. **Optional:** a "made it" log feeding a sticker. Never streaks or calories.
5. **Keep in Nourish only:** calorie targets, cholesterol/LDL/heart guidance, adult boundary texts, and the Nourish brand and UI.
