# MunchLabs (development name)

A free learning adventure about food for children of about 5 to 10. Lessons come first; the story leads into games that use the same ideas. No accounts, ads, trackers, paid services or personal data.

Six units with 43 short lessons sit on one path, with stickers, halfway chests and unit trophies. Each unit opens after the one before it.

| Unit | Lessons | Opens |
|---|---|---|
| 1 Fuel Your Body | 8 | Restaurant Rush |
| 2 Build and Move | 7 | Snack Blaster |
| 3 Colorful Helpers | 7 | Grocery Quest |
| 4 Snack Detectives | 7 | More Snack Blaster missions |
| 5 Food Explorers | 7 | Grocery Quest Bakery and World foods |
| 6 Meal Makers | 7 | Restaurant Rush Chef’s kitchen, Grocery Quest Drinks and snacks |

**The games:**

- **Restaurant Rush:** a café game with 9 days, Relaxed or Rush mode, and endless Free play.
- **Snack Blaster:** a canvas shooter with 7 missions in Relaxed, Challenge or Endless mode.
- **Grocery Quest:** a walkable 2.5D store with 6 departments, 10 missions, free exploring and a scanning checkout.

## Run

| Command | What it does |
|---|---|
| `npm install` | Installs tools (once) |
| `npm run dev` | Development server; `#/gallery` shows all artwork and controls |
| `npm test` | Automated tests |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run preview` | Serves the production build locally |
| `node scripts/contrast.mjs` | Text contrast check |
| `npm run foods:usda` | Rebuilds nutrient data from USDA FoodData Central (or pass saved answers as files) |

On a busy machine run `npx vitest run --no-file-parallelism`.

## Documents

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it fits together, and how to add chapters, foods, missions and games
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md): colors, type, artwork, motion and layout rules
- [docs/EDUCATION.md](docs/EDUCATION.md): objectives, every claim with its source, safety rules and open points
- [docs/LESSON-AUDIT.md](docs/LESSON-AUDIT.md): what each lesson teaches and what changed in 2C
- [docs/AI-ENGINE.md](docs/AI-ENGINE.md): the Misconception Engine, its evaluation and limitations
- [docs/AUDIO.md](docs/AUDIO.md): narration clips, sound effects, measurements and licensing
- [docs/PLAYTEST.md](docs/PLAYTEST.md): checklists for the Project Director and a child playtest
- [docs/2C-PLAN.md](docs/2C-PLAN.md): Milestone 2C requirements and status

## Before public release

The name has not been cleared (an unrelated Miami food hall is called Munch Labs). Milestone 2C is live at munchlabs.vercel.app (deployed 27 November 2026 from main a73a6b8, with the Project Director's approval). To roll back to the 2B beta, deploy tag `pre-2c` (also `beta-1.1`).

**Audio preview (development only):** run `npm run dev` and open `#/gallery`, then scroll to "Audio preview" to play every sound effect and sample narration clips, and check that every clip loads.
