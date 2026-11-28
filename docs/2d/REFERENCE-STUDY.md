# Milestone 2D: reference study (Team Sync and Nourish)

**Sources inspected:**
- the live sites: team-sync-livid.vercel.app (landing) and nourish-eats.vercel.app (welcome and Ask Nourish);
- their source tokens: `team-sync/src/index.css` and `nourish/tailwind.config.js` + `docs/DESIGN-SYSTEM.md`.

Both were read only; nothing in those projects was changed. **SkillArena is not available on this computer**, so it was not studied. Its style is not guessed here.

## What makes them feel professional

| Trait | Team Sync | Nourish | MunchLabs today |
|---|---|---|---|
| Type | Plus Jakarta Sans, one family; very heavy, tight headlines | Inter for UI, Outfit for headings; heavy, tight headlines | Fredoka (bubbly display) for 115 rules, Nunito for body |
| Radius scale | 8 / 12 / 16 / 20, pills only for small buttons | 8 / 12 / 16 / 20 (“calm, not bubbly”) | 15+ values in use, up to 34 px; two token systems overlap |
| Colour | Cool neutral page (#f3f4fa), one accent (#2a44e8), one AI colour (orange) used only for AI | Light blue page, one accent blue, teal/violet only in illustrations | Every unit, card and button in a different colour |
| Surfaces | White cards, 1 px border, near-invisible shadow; an accent only as a thin top edge | One main white card per screen; faint shadow | Nested coloured containers, heavy drop edges everywhere |
| Hierarchy | One big headline, one short paragraph, one primary button | Small uppercase eyebrow, big heading, one card | Many equally loud elements |
| Illustration | UI previews instead of pictures | Geometric shapes: circles, triangles, rings, dotted grids | Many separately styled cartoon pictures |
| Motion | Quiet | 150–300 ms fades and lifts; geometric drift only in illustrations | Frequent bounce/spring |
| Buttons | Small, solid accent, arrow icon | 40 px default, solid accent, 12 px radius | 52 px tall, thick bottom edge, many colours |

## Rules for MunchLabs 2D (adapted for children)

1. **One type system.**
   - Headings: Outfit (geometric, friendly, from Nourish). Interface and body text: Plus Jakarta Sans (Team Sync).
   - Headlines are heavy, with tight letter spacing.
2. **One radius scale:** 8 / 12 / 16 / 20, and pills only for chips and small tags.
3. **Colour with intent.**
   - The page uses a cool neutral, surfaces are white, and there is one interface blue.
   - Unit colours appear only as accents: a stripe, an icon tile, the path.
   - **Pip violet is reserved for AI moments**, the way Team Sync reserves orange for AI.
   - Success green and "not yet" amber are for feedback only.
4. **Surfaces.**
   - White cards, a 1 px line and a soft shadow.
   - No containers inside containers.
5. **Tactile, but refined.** Interactive tiles keep a short 3 px bottom edge in the neutral line colour (Duolingo-style press), not thick coloured slabs.
6. **Playfulness comes from content:** illustrations, Pip, science animations, arcade worlds and feedback motion. It doesn't come from the chrome.
7. **Motion:** 150–300 ms for the interface; springy motion only for celebrations and Pip.
