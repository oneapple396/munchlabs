# MunchLabs 2D design system

The system is built from what we studied in Team Sync and Nourish (see [REFERENCE-STUDY.md](REFERENCE-STUDY.md)). SkillArena was not available to inspect, so nothing here is based on it.

**Where it lives**
- Tokens: `src/styles/tokens.css`.
- Component layer: `src/styles/system.css`, loaded after every other stylesheet.
- Live gallery: `#/gallery` (development only), under "Design system".

## Rules

1. **Type.**
   - Outfit 700 for headings, with tight tracking (`--track`).
   - Plus Jakarta Sans for the interface and body text.
   - Fredoka and Nunito are no longer used.
2. **Colour with intent.**
   - The page is `--sky`, surfaces are `--surface` (white), and there is one interface blue, `--accent`.
   - Unit colours are accents only: a 4 px top stripe on each unit, the number tile and the path.
   - Success green and "not yet" amber are used for feedback only.
3. **Violet belongs to the AI.**
   - `--ai` is used only for Pip, Pip's suggestion card, practice stops (chosen by the engine), the prediction tag (evidence for the engine) and the judges' AI link.
   - The Snack Blaster card moved from violet to cyan for this reason.
4. **Radius scale.**
   - Use `--r-xs` 8, `--r-s` 12, `--r-m` 16 and `--r-l` 20.
   - Pills are only for small tags.
5. **Surfaces.**
   - Information goes on white with a 1 px `--line` and the `--lift` shadow.
   - No coloured slabs, and no box inside a box. Each Adventure unit is one white surface.
6. **Tactile, but refined.**
   - Tappable tiles keep a short 3 px neutral bottom edge that presses down.
   - Buttons fall into four roles:
     - primary (accent; the old blue and coral tones both map here);
     - secondary (white with a line);
     - AI (violet);
     - success (green).
7. **Motion.**
   - The interface uses 120–420 ms eases.
   - Springy motion is only for celebrations and Pip.
   - Inside lesson screens Pip stays still, so nothing moves next to a science explanation.
   - Everything stops under reduced motion.
8. **Two atmospheres, one product.**
   - **Adventure is calm:** neutral page, white units, quiet tabs.
   - **Arcade is energetic:** deep navy stage, bold game colours, deeper button edges.
   - Both share the type, radii, buttons and top bar.

## Pip

The production mascot is `src/art/Pip.tsx`, the "B · Flask" concept the Project Director chose. The three concepts are in `pip-concepts-v1.jpg`.

- **Expressions:** calm, curious, wow, encourage, think, celebrate.
- **Motions:**
  - none;
  - idle: a slow bob and a blink;
  - think: rising bubbles;
  - cheer: two hops.

## Screenshots

`shots/` holds before and after screenshots of the Adventure, a lesson, the Arcade and the judges page.
- Sizes: desktop 1280×800, tablet 768×1024 and phone 375×812 at 2×.
- How they were taken: headless Chrome through the DevTools protocol, with a fresh profile and reduced motion.
- "Before" is `main` at 9cc0cb0; "after" is the `milestone-2d` branch.
- These are emulated devices, not real phones or tablets.

## Visual identity (2026-11-29): brand green, warm beige, six unit identities

Source of truth: `src/brand/unitThemes.ts` (unit palettes) and `src/styles/identity.css` (global tokens and component rules, loaded last).

**Ownership.** Global elements are the brand's: navigation, general actions (Continue, Check, Play), links, XP and levels, overall progress, Pip and every AI suggestion or practice run. Unit elements are the unit's: banners, path nodes, unit progress, lesson headers and progress bars, picture panels, selected answers, the next-unit gate. Feedback keeps its meaning everywhere: right = `--good` green with a check, not yet = `--notyet` amber with a retry icon. Colour is never the only signal.

| Token | Value | Use |
| --- | --- | --- |
| `--brand` | #58CC02 | fills, progress, highlights (never text) |
| `--brand-deep` / `--brand-edge` | #46A302 / #3A8A02 | buttons (white bold text 18.66px or larger, 3.2:1) and their pressed edge |
| `--brand-light` | #E8F5D9 | green surfaces |
| `--brand-text` | #3B7A06 | green text and links (4.8:1 on beige) |
| `--beige` / `--beige-2` / `--paper` | #F8F4E9 / #EDE7D9 / #FFFDF8 | page / sunk surfaces / cards |
| `--ink` / `--text-soft` | #28352B / #5E695A | text (muted text 4.7:1 or more on every surface) |
| `--line` / `--line-strong` | #E6DECD / #D5CAB3 | hairlines / control edges |
| `--select*` | brand by default; `--unit*` inside lessons | selected states |

Units: each entry in `UNIT_THEMES` has `primary` (shapes, path, progress), `light` (surfaces) and `deep` (text and buttons; 4.5:1 or more on its light and on beige). `unitVars(id)` sets `--unit`, `--unit-light` and `--unit-deep` on a screen's root; any unknown id falls back to the brand green, which is how Pip's practice runs stay green. **Adding a unit = one new entry in `UNIT_THEMES`.**

The Arcade games keep their own palettes; they are not themed by these tokens.
