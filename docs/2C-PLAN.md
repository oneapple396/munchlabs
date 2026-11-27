# Milestone 2C: plan, requirements and resume notes

Branch `milestone-2c`. Rollback: tag `2b-beta-checkpoint` (= live beta `f356238`). Do not merge to main or deploy without the Project Director's approval. If work stops, update the Status section below before stopping.

## Priorities (in order)
1. Exceptional educational content.
2. Genuinely enjoyable arcade games.
3. Everything else supports these two: the AI, XP, sound, narration and visuals.

## Requirements checklist
- [ ] **Lesson audit.** Audit every lesson and screen; record findings in `docs/LESSON-AUDIT.md`. Remove, merge or redesign weak content. Lesson counts can change. Keep the 6 units.
- [ ] **Depth.** Major topics cover:
  - what it is and where it comes from
  - how the body processes and uses it, and why it's needed
  - what happens with consistently too little, explained without fear
  - food comparisons, links to other concepts, and everyday use
  - Topics: protein (amino acids, chains, digestion, the body's own proteins, enzymes, immunity), carbs, fats, fiber, water, vitamins, minerals, digestion, energy, labels.
- [ ] **Science.**
  - Verified sources, documented.
  - Serving vs per 100 g kept distinct.
  - Adult Daily Values never shown as a child's personal target.
  - No restriction, calories or morality; respect culture, preferences and allergies.
- [ ] **Questions.**
  - Remove immediate-recall questions.
  - Use prediction, comparison, reasoning, transfer to new examples, diagram reading, misconceptions, realistic decisions, cross-lesson links and delayed retrieval.
  - Distractors must be plausible; scaffolding stays.
- [ ] **Interactions.** Each one teaches what text alone can't: clear objective, visible consequences, accurate labels. Remove decorative clicking.
- [ ] **AI Misconception Engine.**
  - Concept and misconception taxonomy.
  - Probabilistic learner model (BKT-style), documented.
  - Never infer a misconception from one wrong answer; diagnostic follow-ups; targeted optional practice with a different explanation; reassess with new examples.
  - Local only.
  - Evaluation: synthetic sequences (development set separate from evaluation set) compared with a non-adaptive baseline. Human evaluation plan.
- [ ] **Two identities.** Adventure is calm and curious; Arcade is energetic. Same brand.
- [ ] **Launch screens.** Each game gets: big artwork, title, a one-line goal, large visual difficulty choices (Easy, Normal, Hard), and a big Play button. Missions and settings move out of the main flow.
- [ ] **All 3 games unlocked from the start.** Progression adds content and never blocks the core games.
- [ ] **VPM tests for every game.** Five-second, thirty-second, replay, educational integration and progression tests.
- [ ] **Restaurant Rush overhaul.** A physical kitchen:
  - stations, plus dragging, chopping, stirring, flipping and pouring
  - visible cooking, appealing dishes, customer preferences, several valid combinations
  - simultaneous orders at harder levels, and a real relaxed mode
  - food-safety note kept
- [ ] **Snack Blaster overhaul.** Formations, impact effects, aiming, combos, interesting power-ups, changing objectives, challenge waves, distinct difficulties, endless mode, a better first 30 seconds, and touch, keyboard and accessibility support.
- [ ] **Grocery Quest refinement.** No regressions. Add customer requests, flexible missions with many solutions, discoveries, environment interactions, better feedback and first-time guidance.
- [ ] **Sound.** Replace the harsh sounds with a cohesive, pleasant library, with separate sound and narration controls. Listen to them for real.
- [ ] **Narration.** Evaluate Kokoro, Piper and local voices; prefer pregenerated, licensed, compressed audio loaded on demand, with a fallback. Report honestly.
- [ ] **XP and permanent levels.** No streaks, dailies or new achievements. Document the XP curve; keep XP separate from understanding.
- [ ] **One concise completion screen.** Completion, XP, level progress and sticker together, with one button. Arcade results follow the same rule.
- [ ] **Technical.**
  - Save migration (v3) and old restore codes still work.
  - No accounts, tracking or paid services; lazy-load assets.
  - Responsive, accessible, reduced motion.
- [ ] **QA.**
  - Play every game for real.
  - Screenshots, performance, console and network checks.
  - A playtest plan for Michael.
- [ ] **Report.** Covers all the sections listed in the 2C brief, section 20.

## Supplement: Study Duolingo (sections 21–23)
- [ ] **Design research.** Study design.duolingo.com, the blog, the handbook and duolingo.com (chess if accessible). Write `docs/DESIGN-RESEARCH.md`: what they do well, how components are built, what to adopt or not, and how it translates. Report any screens I couldn't access.
- [ ] **Original design system.**
  - Tokens for color roles, type, spacing, radii, borders, depth, durations, easing, states, focus and sizes.
  - Tactile buttons with a 3–5 px solid bottom edge that presses down.
  - Nunito-style type. An original palette.
  - A dev-only showcase page, inspected in the browser.
- [ ] **Adventure world redesign.**
  - A winding, organic path that uses the full width.
  - Varied node positions with no repetitive zigzag; next lesson obvious.
  - Unit environments (gardens, orchards, farm, kitchen, market, lab, waterways) without clutter.
  - Raised nodes with press, done, current, locked and focus states. Practice nodes fit the path.
  - Responsive at 360, 390, 768, 1024, 1440 and 1920 px: no overflow, overlap, clipping or empty desktop.
- [ ] **Pixel-level audit.** Before and after screenshots of the Adventure (desktop and mobile), environments, node states, lessons, diagrams, feedback, completion, Arcade navigation and the 3 launch screens. Explain how the research shaped each decision.
- Do not copy Duolingo's characters, logo, fonts, illustrations, branding, monetization, streaks or reward clutter.

## Status (update before stopping)
- [x] Phase 0: branch, checkpoint and this document.
- [x] Education: units rewritten and the audit recorded (docs/LESSON-AUDIT.md); 10 new verified sources; science art; steps, predict and claim screens.
- [x] Engine: concepts.ts, learner.ts (BKT plus log-odds), observe.ts, practice for all 25 misconceptions, the #/practice route, evaluation tests, docs/AI-ENGINE.md.
- [x] Save v3 (xp, learner) with migration; XP curve in progress/xp.ts.
- [x] Design tokens, tactile buttons and choices (based on duolingo.com measurements).
- [x] Arcade hall: all games open; launch screens; separate identities.
- [x] Snack Blaster: waves, formations, rotating targets, golden waves, Easy/Normal/Hard.
- [x] Restaurant Rush: pot, flips, swipe-to-chop, dish names, Easy/Normal/Hard.
- [x] Grocery Quest: customer requests, guide arrows, closing time, discoveries.
- [x] Sound library rewritten.
- [x] Narration: 517 Kokoro clips (48 kbps) with device-voice fallback. Voice choice waits on a human listening test.
- [x] One-screen completion with XP and level; level chip on the Adventure.
- [x] Adventure world: full-width organic path, scenery, practice stops.
- [x] Design research doc, component showcase, screenshots (docs/screenshots-2c).
- [x] Tests: 210 passing; production build passes.
- [x] **Final quality pass (26 November 2026)**, details in docs/LESSON-AUDIT.md, docs/AI-ENGINE.md and docs/AUDIO.md:
  - Unit 5 "How flavor works" lesson with a nose-pinch demonstration; obvious distractors replaced; 27 misconceptions, each with practice.
  - Engine: one-question diagnostic **quick check** when the evidence is uncertain. On fresh held-out simulated learners, recall rose from 63% to 76% while false alarms stayed at 0.6%. Earlier held-out seeds were retired because they had been seen.
  - Fixed: the right answer was usually listed first, and padlock pictures marked wrong answers. Choices are now shuffled per question.
  - Fixed: quick checks could never confirm a misconception (the question had no tagged answer).
  - Fixed: **every narration clip was silent.** lamejs at 24 kHz and 32 kbps writes empty frames for speech. All 517 clips were re-made at 48 kbps and checked by decoding the waveforms.
  - Fixed: umami, edamame and quinoa are respelled for the voice; 13 orphan clips removed.
  - Fixed: sideways scroll and cut-off content at 360 px (Adventure, café), and a 15 px sideways scroll on desktops with visible scrollbars.
  - Fixed: Snack Blaster waited too long between waves (empty screen up to 6.3 s; now under 1.8 s).
  - Fixed: Restaurant Rush hints now say when food is ready to plate.
  - Fixed: a game that fails to download shows "Try again" instead of a blank page.
  - Fixed: the quietest sound cues (stir, flip, whoosh) were made audible.
  - Restaurant Rush is code-split like the other games: main bundle 166.5 → 156.4 KB gzipped.
  - Playtest checklists for the Project Director and Michael (docs/PLAYTEST.md); before/after screenshots (docs/screenshots-2c-final).
- [x] **Released 27 November 2026.** The Project Director approved after listening. Merged into main (a73a6b8) and deployed to munchlabs.vercel.app; rollback tag `pre-2c`. Live check: all three games and the grown-ups page load; 517 clips are served and decode; no outside requests; no console errors; a real beta save upgraded with all 43 lessons kept; no sideways scroll at 390 px.
- [x] **Project Director changes (27 November 2026):** read-aloud for every screen; 0.2 s clip starts; five-group meal slides; age-based needs screens (NIH and DRI); protein-needs page; 20-foods challenge; red meats and 10 more foods; a judges page with a one-click demo of the AI.
  - New lesson **Highly processed foods** (Unit 1, before Carbs): explains calories, gives 25 examples, and uses USDA numbers to show good and not-so-good parts. Using the words “calories” and “junk food” in this one lesson was the Project Director’s decision, overriding the earlier no-calories rule. The wording stays non-judgmental (“sometimes foods”), and a test keeps the other unwanted words out.
- [ ] Still open: testing on a real phone; the session with Michael (docs/PLAYTEST.md); the rest of the 12-clip listening test, clip by clip.
