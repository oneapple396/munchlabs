# Visual checkpoint: three redesigned screens

- **Branch:** `visual-checkpoint`. It is not merged and not deployed.
- **Status:** these screens are for Project Director approval before anything else changes.
- **Comparison boards** (before, after and reference): `compare-adventure.png`, `compare-lesson.png` and `compare-arcade.png`. Each shows the live site before, the checkpoint after, and a real reference screen. All are 1440 × 900.

## Why Team Sync and Nourish look professional (from their actual code)

| What they do | Team Sync (`src/index.css`, `AppShell.tsx`, `ui.tsx`) | Nourish (`tailwind.config.js`, `index.css`, `AppShell.tsx`) | MunchLabs before |
|---|---|---|---|
| App frame | 56 px white header with a 1 px bottom line; logo, nav and actions in one row; content at most 1320 px wide | 240 px white sidebar; bottom tab bar on phones; content at most 1040 px wide | A centered top bar, with each page owning its whole width |
| Page heading | Left-aligned 24 px extra-bold title | Eyebrow, then a 30–36 px Outfit title, then a muted 15 px lead, all left-aligned | Centered headings and centered everything |
| Navigation | Pills 36 px tall; the active pill is a soft tint, not solid colour | Items 40 px tall; the active item is a soft tint | Solid blue active tab |
| Cards | 16 px radius, 1 px border, near-invisible shadow | 16 px radius, 1 px border, 1–3 px shadow | Thick coloured bottom edges, bubbly shapes |
| Buttons | Fixed heights (32 or 40 px), one accent colour | Fixed heights (40 or 48 px), 12 px radius, one accent | Several colours and tall pressed edges |
| Illustration | Real interface previews | Art in its own panel, with soft geometric shapes behind it | Clip-art scenery scattered along a zigzag path |
| Lesson-like screens | Not applicable | Kitchen step: a progress strip; text and actions on the left; the picture card on the right | Everything centered, with the picture floating |

SkillArena still isn't available on this computer, so it isn't part of this comparison.

## What changed (only these screens, plus the shared frame)

1. **Frame.**
   - A Team Sync-style header: white with a hairline, a smaller logo, and Adventure and Arcade as soft pills next to it.
   - "For judges: click here" stays top right (AI violet), with sound beside it.
   - On phones, the same nav becomes a bottom tab bar (the Nourish pattern).
2. **Adventure.**
   - A left-aligned heading with level and stickers.
   - An "Up next" card: text and a Start button on the left, the lesson's picture in a geometric art panel on the right.
   - Pip's suggestion sits inline.
   - A units list on the left and the chosen unit's path on the right. The path is a vertical rail of steps: done, next, locked, chest and trophy rewards, and Pip's optional challenges in the AI colour.
   - Removed: the zigzag path, scenery props, popovers and giant round nodes.
3. **Lesson** (applies to every lesson screen).
   - The header shows the unit, the lesson, "Step 2 of 4" with a thin progress bar, Listen and read-aloud.
   - Titles are left-aligned.
   - Explanations use two columns: text on the left, the picture in its own card on the right.
   - Interactive diagrams sit on one white stage.
   - Choice tiles have a line and a lift.
   - The footer is quiet, with the main button on the right.
4. **Arcade.**
   - A left-aligned heading with stars earned.
   - One featured game, then two cards.
   - The energy now comes from the game art, which is scaled to fill its panels, instead of a dark stage behind everything.

**Unchanged:** lesson content, the adaptive engine, Pip's logic, narration, saved data, games, XP, rewards and the judges page.

## Honest assessment

- **Adventure and Lesson** now read as part of the same portfolio as Nourish and Team Sync: the same frame logic, heading pattern, card proportions and restraint. The personality comes from the art panels, Pip and the unit colours.
- **The Arcade** is clearly more professional, but calmer than before. If it should feel more exciting, I would add motion to the art panels (food bubbles drifting, the café guest bobbing) rather than bring back the dark stage.
- **Not yet revised:**
  - inside the three games;
  - the lesson-complete screen;
  - the judges and grown-ups pages;
  - the sticker book and reward dialogs;
  - the other lesson screen types beyond the shared frame. They inherit the new frame, but I haven't checked them individually.
- **Logo:** the logo in these screenshots is still today's flask. The combined concept F is waiting for your decision.

## Verification

- Type check passes. The production build passes.
- **240 tests pass.**
  - App tests were updated for the new Adventure markup. Lesson steps are now links, and a locked unit is shown by choosing it in the Units list.
  - The read-aloud coverage test had been passing only because it tapped the Listen button. It now checks the real automatic read-aloud path, and every spoken sentence has a clip.
- Screenshots were taken with headless Chrome at exact sizes. Phone layouts were checked at 390 px.
- All of this is emulated; no real devices were used.
