# Architecture

React 18, strict TypeScript and Vite. Run-time dependencies: `react`, `react-dom`, and two self-hosted fonts. There is no router, state, animation, drag, audio or game library.

| Folder | Job |
|---|---|
| `src/brand` | The product name, logo and page description. A rename only changes this folder and the favicon. |
| `src/app` | Hash routes, the page shell, and `setup.ts`, which connects saving to the curriculum |
| `src/foods` | The food library, USDA data (generated), helper jobs and sources |
| `src/learn` | Units, lessons, the lesson runner, screen views and interactive diagrams |
| `src/games/cafe` | Restaurant Rush: menu data, rules (`model.ts`, with no drawing code) and the view |
| `src/plate` | The plate board used by the "Make a team meal" screen |
| `src/progress` | Saving, migrations, merging and restore codes |
| `src/narration`, `src/audio` | Reading aloud with pre-recorded Kokoro clips (device voice as fallback; see docs/AUDIO.md), and generated sound effects |
| `src/art`, `src/ui` | Drawings, buttons, dialog, dragging and stickers |

## Learning structure

**Adventure → Unit → Lesson → Screen**

- **Unit** (`learn/types.ts`): has lessons and reward stops. A stop gives a sticker, and the trophy can open a game.
- **Lesson:** one objective, one takeaway, a "you learned" list, sources, and 4–8 screens.
- **Screen:** one of 20 kinds. The basic kinds are `learn`, `reveal`, `choose`, `sort`, `match`, `order`, `compare`, `jobs`, `detect` and `plate`. The diagrams are `plate-groups`, `body`, `digestion`, `glucose`, `protein`, `chart`, `label`, `oxygen`, `bone` and `origin`.

`LessonRunner` draws the frame: progress bar, the single main button, the feedback sheet, reading aloud and the completion screen. Screens talk to it only through a `Controller`, with `setAction`, `right`, `tryAgain`, `answer`, `say` and `next`. Answers are never blocked: a second miss shows the answer and explains it.

**Lesson order:** lessons open one after another (`lessonStates`). A unit opens when the last lesson of the unit before it is finished (`unitOpen`). Finished lessons stay open to replay. The path shows a unit bar for jumping between units. Locked units are folded to a preview, and a closing celebration appears after the last trophy.

**Content unlocks:** ids such as `blaster:unit4` are saved like game ids. `games.ts` `CONTENT_UNLOCKS` describes them for the reward dialog.

**Add a unit:** write `unitN.ts` and add it to `UNITS`. Move it out of `FUTURE_UNITS`. Register its lesson, sticker and reward ids at the end of the lists in `progress/registry.ts`. Tests check that every lesson is registered, that every picture name exists, and that answers based on data match USDA.

## Facts from data

`foods/helpers.ts` decides which jobs a food helps with: at least 10% of the FDA Daily Value per listed serving. Compare bars, the detective screens, the carb and protein questions, and café requests all use these same numbers. Tests fail if a lesson's answer disagrees with the data.

`foods/usda.generated.ts` is built by `npm run foods:usda`. It reads `scripts/usda-sources.json` and can also read saved API answers. It never stores calories.

## Saving (version 2)

- **Stored:** lessons finished (with counts), stickers, opened rewards, unlocked games and content, best stars per café day, Blaster mission and Grocery mission, settings, and an untouched `legacy` copy of version 1.
- **Upgrade from Milestone 1:** keeps unlocked games and the reading setting. The original save is kept under `ml.progress.before-v2`.
- **Damaged save:** valid parts are kept. Unreadable saves are set aside, not deleted.
- **Newer save:** never overwritten.
- **Two tabs:** merged. A reset wins.
- **Restore:** adds to what is already there and never takes anything away.

## Restore codes (format 2)

Codes use tagged sections with a checksum. Lesson stickers are implied by finished lessons and left out to keep codes short. A code with everything is under 80 characters. Format 1 codes from Milestone 1 still work: they are read as a version 1 save and upgraded. **Only ever append to registry lists.**

## Restaurant Rush

`cafeReducer` is pure: `tick` takes elapsed seconds, so the whole game runs in tests. Days are data in `menu.ts`.

`judge()` checks a plate in this order:

1. Foods that must be cooked first.
2. Preferences ("No almonds for me"). Allergies are deliberately not a game mechanic.
3. Recipe needs, including chopped or cooked.
4. Open requests, using groups and helper jobs.

The view is plain DOM with SVG pictures. Every action works by tapping one thing and then where it goes, or by dragging.

## Snack Blaster

`games/blaster/model.ts` is a pure `step(state, input, dt)` with a seeded random generator. Tests replay whole games and run a 20-minute endless session.

Missions in `missions.ts` pick their targets from USDA data at run time, so no target list is typed in by hand. The view in `Blaster.tsx` draws on a canvas with `requestAnimationFrame`. Controls:

- Keys: arrows or A/D, and Space to shoot.
- Touch: drag to move, hold to shoot.
- An auto-fire option.

It pauses when the tab is hidden. Lists of shots, targets, particles and popups have fixed limits.

## Grocery Quest

- **`layout.ts`:** the tile map, the departments and their unlocks, shelf slots, and missions with check functions.
- **`world.ts`:**
  - Walking with collisions that slide along shelves.
  - Breadth-first paths for tap-to-move.
  - Wandering shoppers.
  - Reach tests for shelves and the register.
- **`Grocery.tsx`:** draws a 2.5D view. The camera follows the player, and shelves, people and registers are drawn in Y order. Controls are keys, a touch joystick or taps. Its overlays are the food card, the basket and the checkout.

Food drawings become canvas images through `canvasArt.ts`, which uses data URLs allowed by the CSP. Both canvas games load lazily, in their own chunks.

## Privacy

The code makes no network requests, and a test fails if one is added. The production page carries a Content Security Policy that allows only this site.
