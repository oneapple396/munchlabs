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
| `src/narration`, `src/audio` | Reading aloud with device voices, and generated sound effects |
| `src/art`, `src/ui` | Drawings, buttons, dialog, dragging and stickers |

## Learning structure

**Adventure → Unit → Lesson → Screen**

- **Unit** (`learn/types.ts`): has lessons and reward stops. A stop gives a sticker, and the trophy can open a game.
- **Lesson:** one objective, one takeaway, a "you learned" list, sources, and 4–8 screens.
- **Screen:** one of 15 kinds: `learn`, `reveal`, `choose`, `sort`, `match`, `order`, `compare`, `jobs`, `detect`, `plate`, and the diagrams `plate-groups`, `body`, `digestion`, `glucose` and `protein`.

`LessonRunner` draws the frame: progress bar, the single main button, the feedback sheet, reading aloud and the completion screen. Screens talk to it only through a `Controller`, with `setAction`, `right`, `tryAgain`, `answer`, `say` and `next`. Answers are never blocked: a second miss shows the answer and explains it.

**Lesson order:** lessons open one after another (`lessonStates`). Finished lessons stay open to replay.

**Add a unit:** write `unitN.ts` and add it to `UNITS`. Move it out of `FUTURE_UNITS`. Register its lesson, sticker and reward ids at the end of the lists in `progress/registry.ts`. Tests check that every lesson is registered, that every picture name exists, and that answers based on data match USDA.

## Facts from data

`foods/helpers.ts` decides which jobs a food helps with: at least 10% of the FDA Daily Value per listed serving. Compare bars, the detective screens, the carb and protein questions, and café requests all use these same numbers. Tests fail if a lesson's answer disagrees with the data.

`foods/usda.generated.ts` is built by `npm run foods:usda`. It reads `scripts/usda-sources.json` and can also read saved API answers. It never stores calories.

## Saving (version 2)

- **Stored:** lessons finished (with counts), stickers, opened rewards, unlocked games, best stars per café day, settings, and an untouched `legacy` copy of version 1.
- **Upgrade from Milestone 1:** keeps unlocked games and the reading setting. The original save is kept under `ml.progress.before-v2`.
- **Damaged save:** valid parts are kept. Unreadable saves are set aside, not deleted.
- **Newer save:** never overwritten.
- **Two tabs:** merged. A reset wins.
- **Restore:** adds to what is already there and never takes anything away.

## Restore codes (format 2)

Codes use tagged sections with a checksum. Format 1 codes from Milestone 1 still work: they are read as a version 1 save and upgraded. **Only ever append to registry lists.**

## Restaurant Rush

`cafeReducer` is pure: `tick` takes elapsed seconds, so the whole game runs in tests. Days are data in `menu.ts`.

`judge()` checks a plate in this order:

1. Foods that must be cooked first.
2. Allergies and dislikes.
3. Recipe needs, including chopped or cooked.
4. Open requests, using groups and helper jobs.

The view is plain DOM with SVG pictures. Every action works by tapping one thing and then where it goes, or by dragging.

## Privacy

The code makes no network requests, and a test fails if one is added. The production page carries a Content Security Policy that allows only this site.
