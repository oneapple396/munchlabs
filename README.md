# MunchLabs (development name)

A free learning adventure about food for children of about 5 to 10. Lessons come first; the story leads into games that use the same ideas. No accounts, ads, trackers, paid services or personal data.

Unit 1, Fuel Your Body, has 8 short lessons on a path with stickers and reward stops. Finishing it opens the café game Restaurant Rush, with 8 days in Relaxed or Rush mode. Units 2 to 6, Snack Blaster and Grocery Quest are not built yet.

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

## Before public release

The name has not been cleared (an unrelated Miami food hall is called Munch Labs). Check trademark records and whether a free Vercel subdomain is available. Nothing has been deployed.
