# Design system

Tokens are in `src/styles/tokens.css`. See everything live at `#/gallery` on the development server.

## Color

| | Bright (shapes) | Deep (text) | Button with white text |
|---|---|---|---|
| Blue | `#4385F5` | `#1D55B8` | `#2468D8` |
| Mint | `#48C78E` | `#146C45` | `#17794E` |
| Yellow | `#FFD166` | `#7A5200` | none |
| Coral | `#FF8066` | `#B93418` | `#CF4327` |
| Violet | `#9B7BF5` | `#5B36C9` | `#6B45D6` |

Ink `#1F2A55` is used for text, sky `#E9F3FF` for pages. Bright colors never carry text. `scripts/contrast.mjs` checks the pairs (4.5:1 or better). Meaning never depends on color alone: lit items also get a check mark, an icon or words.

**Roles:** coral starts or finishes something, blue goes on, mint confirms, violet repeats, white is everything else.

**Food groups:** fruits coral, vegetables mint, grains yellow, protein foods violet, dairy and soy blue.

## Type

Fredoka for headings, buttons and speech. Nunito for reading. Both are served from this site.

## Artwork

- **One light:** top left. `Lit` gives every solid shape a darker crescent on its lower right. Add one soft highlight.
- **Foods:** a 100 × 100 box, resting near y = 90, seen slightly from above. No outlines. A food must be recognizable at 46 px.
- **Characters:** one body for all, so nobody's body is compared. They differ in color and ears. Six moods, four poses.
- **Pip** has antennae. An earlier leaf made Pip look like an eggplant.
- **Places still to come** use the pale palette.

## Lessons

- One purpose per screen, and one big button at the bottom.
- Feedback slides up from the bottom: mint for right, yellow for "try again", blue for "here's the answer".
- Diagrams teach directly: the plate, body, digestion, glucose and protein diagrams.
- Callouts slide in when their content changes.
- Pip appears on the path, in celebrations and in the café, not inside lessons.

## Motion

Motion shows what happened: foods plop, stalls glow as a hint, the cover lifts. Idle motion is only breathing, blinking and bobbing objects that can be tapped. With reduced motion, animations end at once, bursts and sparks are hidden, and waits are at most 0.35 seconds.

## Layout

- Controls are at least 44 px, main ones 52 px or more.
- **Wide:** story on the left, stage on the right.
- **Up to 1000 px:** story on top. Pip's words take the place of the instructions; tapping Pip brings them back.
- **Up to 640 px:** trays scroll sideways.
- **Sideways phones:** story beside a scrolling stage.

## Words

One idea per scene, twelve words or fewer. Friendly, concrete, no moral words about food. A test checks the child-facing text for words such as "healthy", "junk" and "calories".
