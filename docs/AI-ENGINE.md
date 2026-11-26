# The Misconception Engine

The engine is a local, explainable learner model. It notices when a child's answers repeatedly match a known misconception, and offers a short, optional practice session that explains the idea another way. Nothing leaves the browser: there are no accounts, servers, paid APIs or language models. It never writes nutrition facts; all practice content is written and verified by hand (`src/learn/practice.ts`).

## Knowledge model (`src/learn/concepts.ts`)
- **27 concepts** with prerequisite links, for example `protein-structure` → `protein-jobs`.
- **25 misconceptions**, each tied to one concept. Each stores the belief in a child's words and the replacement idea.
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
- **Practice sessions.** One new explanation from a different angle (an analogy or another example), then two questions on examples not used in the lessons.
- **Reassessment.** Correct answers lower the posterior; two correct answers after a flag typically clear it (tested).
- **XP is separate.** Practice gives a little XP for taking part, never for being right.

## Evaluation (`src/test/engine.test.ts`)
**Simulated learners:**
- 30% hold the misconception. They choose its answer 75% of the time and the right answer 15%.
- The others answer correctly 80% of the time and choose the misconception's answer 10% (careless slips).
- Each learner meets 2 to 4 diagnostic questions.

**Seeds and baseline:**
- Parameters were set while looking only at the **development** seed (1001).
- The **evaluation** seed (777777) was run afterwards, and no changes were made.
- The comparison baseline flags a misconception on the first matching wrong answer, which is what most simple adaptive quizzes do.

| Set | Engine: caught | Engine: false alarms | Baseline: caught | Baseline: false alarms |
|---|---|---|---|---|
| Development | 62% | 0.7% | 96% | 27% |
| Evaluation (held out) | 64% | 0.6% | 97% | 27% |

**Interpretation:**
- The baseline would wrongly offer remedial practice to about 1 in 4 children who don't hold the misconception. That is unkind, and it teaches children to tune it out.
- The engine wrongly flags fewer than 1 in 100. It misses some real cases when a child meets only 2 questions, because 2 matching answers are required (0.75² ≈ 0.56).
- Misses are cheap: the misconception is tested again later in the curriculum.
- Behavior tests also cover inconsistent answers, lucky guesses, half-strength predictions, and clearing after practice.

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
