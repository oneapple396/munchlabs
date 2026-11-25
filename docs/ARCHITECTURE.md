# Architecture

React 18, TypeScript (strict) and Vite. Run-time dependencies: `react`, `react-dom`, and two self-hosted fonts. No router, state, animation, drag or game library.

| Folder | Job |
|---|---|
| `src/brand` | Product name, logo, page description. A rename changes only this folder (and the favicon). |
| `src/app` | Hash routes and the page shell |
| `src/foods` | Food library, USDA data, helper jobs, sources |
| `src/art` | Food, character, prop, place and scenery drawings |
| `src/lessons` | Lesson data, the player, and one view per activity kind |
| `src/plate` | The plate board shared by the last lesson scene and the game |
| `src/games` | Game list and Build a Plate (missions and meal ideas are data) |
| `src/progress` | Saving, migrations, merging, restore codes |
| `src/narration` | Reading aloud |
| `src/ui` | Buttons, dialog, dragging, badges, timers |

## Lessons

A `Lesson` is a list of `Scene`s. Each scene has a title, one short sentence, a short instruction, an objective, sources, scenery, one `activity`, and optionally one question. `LessonPlayer` draws everything around the activity: story text, Pip's bubble, reading, progress, Back and Next. It never knows what an activity does.

**Add a chapter:** write a data file like `fuelUp.ts` and set it in `curriculum.ts`. Reuse the kinds `day`, `trail`, `market`, `scanner`, `rainbow`, `mixer` and `plate`, or add a kind to `types.ts` and a view to `activities/index.ts`.

Next is always available. Answers never block. Scene state is kept while the lesson is open.

## Unlocks

`UNLOCKS` maps a chapter to its games. `completeChapter` returns each newly unlocked game once, ever. On load, a finished chapter always gets its games back, so a damaged save cannot lose one.

## Saving

One versioned JSON value in `localStorage`. The key does not contain the product name.

- **Migrations:** when the shape changes, raise `LATEST` and add a step to `MIGRATIONS`.
- **Damaged save:** valid parts are kept. An unreadable save is copied aside before a new start.
- **Newer save:** shown, but never overwritten.
- **Two tabs:** merged; a reset wins.
- **Restore:** adds to what is there and never removes anything.

## Restore codes

`registry.ts` gives every saveable thing a fixed number. A code packs those numbers into tagged sections with a checksum. **Only ever add to the end of a registry list.** Unknown sections are skipped, so later versions can add their own. Codes are read as numbers and can only produce known ids.

Milestone 2 must add its own section tag for discoveries in later chapters (`codes.ts` explains where).

## Dragging

`Draggable` is a button. Tap, Enter and Space always do the same thing as a drag. Drop areas are elements with `data-drop`.

## Privacy

The code makes no network requests, and a test fails if one is added. The production page also carries a Content Security Policy that allows only this site.

## Canvas games later

Snack Blaster and Grocery Quest can be added as a `GameInfo` with a `View`. They should read foods from `src/foods` and draw `FoodArt` into bitmaps at start-up.
