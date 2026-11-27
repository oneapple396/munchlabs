# Playtest checklists (Milestone 2C)

Two checklists: one for the Project Director, one for a session with Michael. Nothing here has been done yet. These are plans, not results. Write down only what you actually see.

Run the build with `npm run dev` (or `npm run preview` after `npm run build`), then open the address it prints. Use a real phone or tablet if you can: all testing so far was in an emulated desktop browser.

---

## A. Project Director review (about 45 minutes)

Tick each box, or write what went wrong and on which screen. "Not sure" is a useful answer.

### 1. First look
- [ ] Open the site on a **phone** and on a **computer**. Nothing is cut off at the right edge, and the page never scrolls sideways.
- [ ] The Adventure path, unit cards and scenery look finished, not like a prototype.
- [ ] Buttons look pressable, and press down when tapped.

### 2. Lessons (try at least one per unit)
- [ ] **Unit 5, "How flavor works":** the nose-pinch demo makes sense. You have to try both states before continuing.
- [ ] Explanations say *how* or *why*, not only *what*.
- [ ] Wrong answers are believable. You can't guess the answer just because the others are silly.
- [ ] No question just repeats a sentence shown a moment earlier.
- [ ] Nothing pressures a child to taste food. Allergies and family choices are respected.
- [ ] Anything that sounds wrong or too advanced for ages 5–10 (write down the screen):

### 3. The Misconception Engine
- [ ] Answer two questions on one idea the "wrong" way on purpose, for example "protein only comes from meat". A **practice stop** should appear on the path.
- [ ] After **one** such answer, a **"Quick check"** stop (one question) may appear instead. Answer it right: no practice should follow.
- [ ] Practice feels like a second explanation, not a punishment. It is never forced.

### 4. Games (open each from the Arcade)
- [ ] **Restaurant Rush:** on Easy, serve one order (pick, chop or cook, plate, serve). The hint line tells you what to do next. Try Hard: are the guests faster?
- [ ] **Snack Blaster:** in the first 30 seconds there is always something to shoot. Effects, combos and power-ups feel good. Try Easy and Hard.
- [ ] **Grocery Quest:** finish one customer's request and check out. Hard (3 minutes, 6-item basket) feels challenging, not confusing.
- [ ] Are any of the three boring, frustrating or confusing? Which and when:

### 5. Sound and voice (needs a person listening)
- [ ] Open `#/gallery` (development build only) and scroll to **Audio preview**. Press Play on every sound effect. Mark any that are annoying, too loud, too quiet or harsh:
- [ ] Work through the **Listening test** (12 clips, each says what to listen for). Is the af_heart voice pleasant and clear? Are **umami, edamame, hemoglobin, amino acids, 165°F and 10%** read correctly?
- [ ] Press **Check every clip loads**. It should report all clips loading.
- [ ] In a lesson, turn read-aloud on. Leaving the screen stops the voice. Voices never overlap.

### 6. Decision
- [ ] Approve merging `milestone-2c` into `main`, **or** list what must change first.
- [ ] Approve deploying to the public beta, **or** not yet.

---

## B. Session with Michael (about 25 minutes)

**Before you start**
- Get a parent's or guardian's permission first.
- Don't record his name, face, voice or any personal details. In notes, call him "Tester 1".
- A grown-up stays the whole time. Stop if he wants to stop.
- **Don't coach.** Don't explain, hint or praise right answers. If he is stuck for more than about 20 seconds, say only "What do you think you could try?"
- If he gets bored or confused, that's a design problem to note, not his fault.

### 1. Arcade first, no explanation (5 min)
Say only: "Pick any game."
- [ ] Seconds until he is actually playing: ____ (goal: under 15)
- [ ] Something fun happened in the first 30 seconds? (smile, "whoa", leaning in) ____
- [ ] Afterwards ask: "What were you trying to do?" His words: ____

### 2. One more game, his choice (5 min)
- [ ] Did he replay or switch on his own? ____
- [ ] The moment he stopped, and why (if you can tell): ____

### 3. One Adventure lesson (7 min)
Let him pick the next lesson on the path.
- [ ] Did he read or listen, or tap straight through? ____
- [ ] On "predict first" screens, did he pause to think? ____
- [ ] If a practice stop or quick check appeared, did he choose it? ____

### 4. Check what stuck (3 min)
Ask two questions **in new words** about what the lesson taught. Don't reuse its wording. For "How flavor works", for example: "Why does food taste boring when you have a cold?"
- [ ] His answers, word for word: ____

### 5. Sound and voice (2 min)
- [ ] "Does the voice sound friendly?" ____ "Is any sound annoying?" ____

### 6. Free choice (3 min)
- [ ] Ask: "What do you want to do now?" Did he choose a game or a lesson? ____

### After the session
- Device, browser and screen size: ____
- The one thing that most needs fixing: ____
- Report these observations only for this one child. Don't generalize to "kids", and don't claim learning or engagement results from the automated tests.
