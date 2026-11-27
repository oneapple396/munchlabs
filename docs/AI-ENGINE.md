# The Misconception Engine

The engine is a local, explainable learner model. It notices when a child's answers repeatedly match a known misconception, and offers a short, optional practice session that explains the idea another way. Nothing leaves the browser: there are no accounts, servers, paid APIs or language models. It never writes nutrition facts; all practice content is written and verified by hand (`src/learn/practice.ts`).

## Knowledge model (`src/learn/concepts.ts`)
- **28 concepts** with prerequisite links, for example `protein-structure` → `protein-jobs`.
- **27 misconceptions**, each tied to one concept. Each stores the belief in a child's words and the replacement idea.
- **Coverage:** every misconception is tested by at least one lesson question; a test enforces this.
- **Tagging:** every question carries the `concept` it measures. A wrong answer carries `mis` when it was written to reveal that misconception, so wrong answers are designed, plausible distractors.

## Learner model (`src/learn/learner.ts`)
Only the **first attempt** at each tagged question counts (`src/learn/observe.ts`). Retries after a hint are learning, not evidence.

1. **Concept mastery: Bayesian Knowledge Tracing** (Corbett & Anderson, 1994).
   - P(known) starts at 0.25.
   - Slip 0.10. Guess = 1 ÷ number of options, kept between 0.1 and 0.5. Learning rate 0.12.
   - Mastery needs at least 2 observations and P ≥ 0.85.
2. **Misconceptions: Bayesian log-odds per misconception.**
   - Prior 0.15.
   - **Choosing the misconception's answer.** Likelihood ratio = P(choose it | holds it) ÷ P(choose it | doesn't). These are 0.75 and 0.35 ÷ (number of wrong options). With 3 options that's about 4.3×.
   - **Answering a diagnostic question correctly.** Ratio 0.15 ÷ 0.65 ≈ 0.23×.
   - **Choosing a different wrong answer.** Weak evidence against.
   - **Predictions made before teaching** count at half strength, because predicting is meant to be a guess.
   - **Status:**
     - *suspected* when the posterior ≥ 0.6 **and** at least 2 matching answers, so a single slip can never flag anything;
     - *unlikely* below 0.25;
     - otherwise *uncertain*.

**Inputs:** concept id, the misconceptions tested, whether the answer was correct, the misconception behind the chosen answer, the number of options, and whether it was a prediction. **Outputs:** P(known) per concept and the status of each misconception.

**Initialization:** the parameters are set by hand from the item design (3-option questions with one distractor per misconception). No children's data exists to train on, and none was collected.

**Limitations:**
- The parameters are not fitted to real learners.
- Items are assumed independent.
- Reading difficulty can look like a misconception.
- Results apply to the item design used here.

## How it is used
- **Practice offers.** When a misconception is *suspected*, the Adventure shows an optional practice stop on the path. Practice is never a pop-up and never required.
- **Quick checks (added in the final 2C pass).** When the evidence is *uncertain* (at least one matching answer, not yet enough to suspect), the Adventure shows an optional "Quick check" stop: one question on a new example, with no explanation first, so the answer is real evidence. Each misconception is checked at most once. A matching answer usually confirms it (and practice is then offered); a right answer makes it unlikely. Up to two practice stops and one quick check show at a time, only in the current unit.
- **Practice sessions.** One new explanation from a different angle (an analogy or another example), then two questions on examples not used in the lessons.
- **Reassessment.** Correct answers lower the posterior; two correct answers after a flag typically clear it (tested).
- **XP is separate.** Practice gives a little XP for taking part, never for being right.

## Evaluation (`src/test/engine.test.ts`)
**Assumptions for the simulated learners** (these are assumptions, not measurements of children):
- 30% hold the misconception. They choose its answer 75% of the time, the right answer 15%, another wrong answer 10%.
- The others answer correctly 80% of the time, choose the misconception's answer 10% (careless slips) and another wrong answer 10%.
- Each learner meets 2 to 4 diagnostic questions in lessons (3 options each). With the quick check, a learner whose evidence is uncertain answers one more question, and the simulation assumes they take it (in the app it is optional).
- Baseline: flag on the first matching wrong answer, which is what most simple adaptive quizzes do.

**Seeds and honesty about reuse.**
- Design choices were made by looking only at the **development** seeds 1001, 1002 and 1003 (4,000 learners each).
- On the development seeds, the first quick-check rule (exactly one matching answer) raised recall only from 62% to 66%. Looking at the misses showed most had two matching answers but a posterior under 0.6, so the rule became "at least one matching answer and still uncertain" (dev recall 75%).
- Earlier held-out seeds were each seen once with an earlier design: 777777 (Milestone 2C), then 424242, 515151 and 909090 (the first quick-check rule). Because a design change followed, they are **retired** and no longer reported as independent evidence.
- The final design was then run **once** on fresh held-out seeds 2718281, 3141592 and 1618033 (12,000 learners). No changes were made afterwards. The test's pass thresholds were set from the development results before that run.

**Held-out results (12,000 simulated learners, 3,581–3,613 holding the misconception):**

| Policy | Caught (recall) | Precision | False-positive rate | TP | FP | FN | TN |
|---|---|---|---|---|---|---|---|
| Engine, lessons only | 62.9% | 98.3% | 0.45% | 2,254 | 38 | 1,327 | 8,381 |
| **Engine + one quick check** | **76.3%** | **98.2%** | **0.61%** | 2,757 | 51 | 856 | 8,336 |
| Baseline (first wrong answer) | 97.1% | 60.9% | 26.5% | 3,476 | 2,233 | 105 | 6,186 |

Development seeds, for comparison: engine 62.4% recall / 0.58% FPR; engine + check 75.4% / 0.69%.

**Reassessment after practice** (seed 31337, 2,000 learners flagged after two matching answers; assumption: practice changes the idea for 60%):
- The flag clears for 80.2% of learners whose idea changed (n = 1,173), after two more questions.
- It stays for 93.8% of learners whose idea did not change (n = 827).
- The remaining 20% keep the flag because one slip right after practice is still evidence; they would clear on later questions.

**Interpretation:**
- The quick check raises sensitivity by about 13 points while adding about 0.15 points of false alarms. That is roughly 1 extra false alarm per 650 children without the misconception.
- The baseline wrongly offers remedial practice to about 1 in 4 children who don't hold the misconception. That is unkind, and it teaches children to ignore the offers.
- **Remaining misses:** about half are holders who also answered one question right. One matching answer and one right answer roughly cancel out, and one more question can't separate them. Misses are cheap: the idea comes up again later in the curriculum.
- Behavior tests also cover inconsistent answers, lucky guesses, half-strength predictions, persistence after a reload, and clearing after practice.

**Limitations:**
- Every number above depends on the assumed answer rates. Real children's rates are unknown, and the evidence model is calibrated to the same assumptions as the simulation, which flatters it.
- The simulation tests one misconception at a time. In the app, a single question can carry evidence about several.
- Practice repeats a question that the quick check may already have shown.

**These are synthetic results. They do not show that MunchLabs improves real children's understanding.**

## Human evaluation plan (Presidential AI Challenge)
Run only with parental permission and following the competition rules. Collect no names or personal information. Use a numbered participant code only.

1. **Design.** Within-child pre/post plus a comparison:
   - Each child takes a 10-question paper check on 5 target misconceptions before and after the units.
   - Half the children use the site with practice offers on; half have them off (a grown-ups setting is needed).
2. **Measures:**
   - Change in pre/post scores on the target misconceptions.
   - How many practice offers were accepted.
   - Whether children who accepted practice then answered new-example questions correctly.
   - How often an offer appeared for a child who answered the paper check correctly beforehand. This is the real-world false alarm rate.
3. **Observation.** A grown-up notes whether practice felt helpful or nagging, using the playtest notes in `docs/PLAYTEST.md`.
4. **Privacy.** All learner data stays in the child's browser. For the study, a grown-up writes down the scores by hand.
