# Notes

- The AI connects through `getKey()` in `api/_lib/getKey.js` (server only): it gets the OpenAI key from the MindDo key service using `KEYGEN_URL` and `KEYGEN_TOKEN` from `.env` (never committed); the browser only ever receives the AI's answers.
- The Recipe Helper (in the Kitchen) asks `POST /api/kitchen` (`api/kitchen.js`), which calls OpenAI (`gpt-5.6-luna` by default; set `OPENAI_MODEL` to change it). The model may only pick recipe ids from `api/_lib/kitchen-catalog.json`; regenerate it with `npm run kitchen:catalog` when recipes change (a test checks it). Weight, dieting, medical and crisis questions are answered on the device and never sent; if the server or OpenAI fails, the on-device engine answers.
- Request rules shared by both paths live in `src/kitchen/foodMatch.js`: a food the child names (seafood, tuna, eggs, beans…) must be in every recipe offered, "less salt/sugar" or "more protein/fibre" ranks by one serving's numbers, and when nothing has that food the answer says so plainly. An allergy the question states ("I’m allergic to milk", "no peanuts", "gluten-free") always wins: no recipe offered has it.
- The Kitchen opens with three tap questions, broad to narrow (kind of food, then a taste or cuisine, then any allergy: `src/kitchen/narrow.ts`); the answers are sent as one plain question, so every check above applies. Typing your own question still works.
- Shopping lists show the food and how much ("Half a carrot"), not its preparation; the steps say that (`kidIngredient` in `src/kitchen/kidKitchen.ts`).
- On Vercel, set `KEYGEN_URL` and `KEYGEN_TOKEN` as environment variables (the `.env` file is not deployed). `npm run dev` has no `/api`, so the Kitchen uses the on-device engine there; `vercel dev` runs both.
- Also hosted on Cloudflare Pages at https://munchlabs.pages.dev (public, no sign-in): `npm run deploy:pages` builds and deploys `dist`, and `functions/api/kitchen.js` runs the same `/api/kitchen` handler there (`wrangler.toml` turns on `nodejs_compat`). KEYGEN_URL and KEYGEN_TOKEN are secrets of the Pages project (`npx wrangler pages secret bulk .env --project-name munchlabs`); `npm run dev:pages` runs it locally with `.env`.
- All AI routes share `api/_lib/aiRoute.js` (origin check, per-instance cap, size limit, key from `getKey()`, `store: false`, nothing logged): `/api/kitchen` (Recipe Helper), `/api/pip` (Ask Pip: `api/_lib/pipAI.js`, answers from `api/_lib/lesson-facts.json`; regenerate with `npm run pip:facts` when lessons change, a test checks it) and `/api/fridge` (Snap your fridge: `api/_lib/fridgeAI.js`, `gpt-4o` at low detail by default, set `FRIDGE_MODEL` to change it; it may only name foods the Kitchen's recipes use).
- Ask Pip (`src/learn/AskPip.tsx`) is the button on every lesson; the Kitchen's child-safety screen (`kidSafetyText`) runs first and those questions are never sent.
- Voice: `src/voice/listen.ts` uses the browser's speech recognition (on the device where the browser supports `processLocally`; the page says when it might not be). The key has no speech-to-text model, so nothing is sent to OpenAI for voice. Mic taps start listening at once (`prepareListening` checks on-device speech ahead of time; awaiting anything first makes browsers refuse the microphone). AI answers are read by `narrator.sayLive` in a kid's voice: Microsoft "Ana" (a child's voice; an online voice in Edge, so the answer text goes to Microsoft) when the browser has it, otherwise a lighter local voice at pitch 1.8. Lessons keep their recorded Kokoro clips and never use an online voice. A truly offline kid voice would need Kokoro in the browser (kokoro-js, about 90 MB) pitched up.
- Pip's Food Quest (`#/quest`, `src/pages/Quest.tsx`, `POST /api/quest` in `api/_lib/questAI.js`) is a 5-step story maker. The child taps a place, a time in history and 1–2 characters (25 of each), then 2 foods (ids in `src/quest/options.js`). Then they tell their own story by typing or with the mic (up to STORY_MAX = 1200 characters). The AI tells its own version: a title, 4–5 parts, a true fact per food and a cheer. The child's story is treated as a story only. `kidSafetyText` runs on the device first; a worry is answered there and the story isn't sent. On the server, a story that fails `pipMaySay` is dropped, and every reply line is checked. If the AI fails, `src/quest/fallback.ts` writes a template story.
- Pip's Food Check-up (`#/checkup`, `src/pages/Checkup.tsx`, `POST /api/checkup` in `api/_lib/checkupAI.js`): ten questions (`src/checkup/questions.js`, see "Food Check-up, ten questions" below); fixed rules (`src/checkup/result.js`) find superpowers and at most three food groups to eat more of; the AI writes them up and picks two real Kitchen recipes. Never says anything is wrong; `localResult` is the ready-made fallback.

## Cooking music (2026-12-08)
Each recipe plays the music of its cuisine while cooking (`src/audio/music.ts` + `src/audio/worldMusic.ts`, composed in code and
played with Web Audio, no files): 14 tunes (Italian waltz, Spanish guitar, Mexican fiesta, Chinese guzheng, Japanese koto, Korean gayageum,
Indian sitar, American banjo, Russian balalaika, Greek bouzouki, cool jazz, gentle piano, zen garden, sunny picnic), matched by dish name in
`musicFor`. Rosa names the music in her hello (`MUSIC_INTRO`). It is quieter
while Rosa talks, follows the sound switch, and has its own on/off button (`ml.music`, this device only).

## Little Chef Rosa on the recipes page (2026-12-08)
Rosa greets children on the Kitchen page (`KITCHEN_HELLO`) and is the Recipe Helper: "Ask Little Chef Rosa", answers in her speech bubble read
with `sayLive` (AI text never goes to the online chef voice), and the AI prompt in `api/_lib/kitchenAI.js` speaks as her.

## Chef Rosa hosts every recipe (2026-12-08)
Every Kitchen recipe is hosted by Chef Rosa, an original kid TV chef (`src/kitchen/ChefRosa.tsx`), read in the kid voice (`narrator.sayChef`, sentence by sentence with the
sentence being said lit up). Banana oat pancakes have a show written line by line (`src/kitchen/chefShow.ts`); every other recipe's show is put
together from hand-written pieces in `src/kitchen/chefWriter.ts` (jokes matched to the dish, dish talk, food facts, sound words per action,
grown-up reminders, cheers, chat while a timer runs). Her lines never include the child's name. The written steps stay on screen.

## "Junk food" instead of "sometimes foods" (2026-12-07)
The Highly processed foods lesson (`src/learn/unit1.ts`) and the grocery chip now say "junk food". Four reworded lesson sentences have no
recorded clip yet (keys in AWAITING_CLIPS in `src/test/content.test.ts`); the narrator reads any part with a missing clip in the
device's young voice (`devicePart` in `src/narration/narration.ts`). To record them, install kokoro-js and lamejs (needs the user's OK), run
`scripts/narration-generate.mjs`, then empty AWAITING_CLIPS.

## Renamed to Nourish (2026-12-05)
The product is now called Nourish (src/brand/brand.ts; the words next to the logo read "Nourish **Education**"). Also served at https://nourish-education.vercel.app. Colours, Pip and fonts are unchanged.
The repository, the munchlabs.vercel.app address, the `ml.progress` storage key and the `ML-` restore-code prefix stay the
same on purpose, so saved progress and old codes keep working. The standalone Nourish app (Projects/nourish) is untouched.

## Cooking guide: read aloud and kitchen sounds (2026-12-05)
Each recipe step is read aloud by itself in Pip's kid voice when it opens (src/kitchen/cookSounds.ts `stepSpeech`), with
Hear it / Stop and one "Voice and sounds on / Muted" switch (the site-wide sound setting). The animated pictures play the
Restaurant Rush café sounds in time with the action (knife strokes, sizzle, stir, splash, timer), quieter while a step is
read. On a computer screen a whole step (picture, words, Next) fits without scrolling down to 680 px tall.

## Lesson stories, 4+ answers, honest predictions (2026-12-05)
Every lesson's second screen is a story page (`src/learn/story/stories1-6.ts`, drawn by `StoryStage.tsx` with animated
people, props and arrows): a real experiment or a science story about the topic, in 3–4 animated beats that follow the
narration. Every question has at least 4 answers (`src/learn/moreChoices.ts` adds plausible wrong ones, each with a why).
Prediction screens no longer promise "no wrong answers": a wrong guess shows "Not quite! Here’s what really happens".
`src/test/stories.test.ts` checks all of this. Narration clips were generated for every new sentence (Kokoro, af_heart).

## Nav buttons, path, Arcade and Kitchen (2026-12-05)
- The current Adventure/Arcade/Kitchen button glows in its colour and pops (no ring box); picked answer cards bounce.
- The Adventure trail follows the same smooth wave as the stops (Catmull-Rom through samples of `swing`), with no kinks.
- Food Check-up, ten questions: 8 picture grids of about 20 foods (tap all, or "None of these"), a plate the child drags
  into 5 food-group slices (or + and −; always 100%), and cups of water (slider or glasses). `src/checkup/result.js` adds
  up the tapped foods, the plate against Pip's guide plate (veg 30, grains 25, fruit 20, protein 15, milk foods 10, from
  MyPlate) and water (guide 6 cups) into at most 3 groups to eat more of; the results show both plates and bars.
  It is the first game in the Arcade.
- The Kitchen opens with only the found recipes; "See all 127 recipes" shows every recipe, with filters by kind.

## Lessons read themselves aloud (2026-12-05)
The saved setting `settings.autoRead` (was `readAloud`, off) is now on by default, also for old saves. In a lesson, each
new screen is read as soon as it opens (after Continue). The lesson header shows Listen and Mute: Mute stops the voice
and keeps the next screens quiet; pressing Listen reads the screen and turns reading by itself back on. The same setting
lets Ask Pip, the Recipe Helper and the Quest read their answers, and the café read customers' orders.

## Body parts named on every diagram (2026-12-05)
Children may not know a body part by sight, so every diagram writes its name on it. Live lesson diagrams use `Name` in
`src/learn/live/kit.tsx` (a white pill with a dotted pointer to the part; `hot` turns it yellow while that part is read;
"\n" splits a long name). The body map writes each marker's name under it (`.body-spot-name`), and story pictures of
body parts get their name automatically (`BODY_PART_NAMES` / `actorName` in `src/learn/story/StoryStage.tsx`). On
phones the diagram's section name sits under the picture instead of over it, so it never hides a label.
`src/test/bodyNames.test.tsx` checks the names in each diagram.
- Food Quest stories can be saved ("Save my story") to My stories on step 1 (`src/quest/saved.ts`, key `ml.stories`, this browser only, last 30 kept, deletable).
- The three original games (Restaurant Rush, Snack Blaster, Grocery Quest) are hidden by `ORIGINAL_GAMES_HIDDEN` in `src/games/games.ts` (user's choice, 2026-12-05). Their code and `#/play/` routes are kept; set it to false to bring them back.
- First name: a new device opens on Pip's welcome screen (`src/profile/Welcome.tsx`), which asks for a first name (skippable). It is kept in `ml.name` (`src/profile/name.ts`) in this browser only. It is never sent to the server or AI and is not in the progress code. It greets the child on Adventure, Arcade, Kitchen, lesson complete, Quest, Check-up and the header chip. Grown-ups can change or forget it on the For grown-ups page. Tests start past the welcome screen (`src/test/setup.ts`).
