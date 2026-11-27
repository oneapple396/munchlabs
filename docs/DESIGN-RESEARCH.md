# Design research: what we learned from Duolingo, and what we did with it

## What I could and couldn't access (26 November 2026)
- **duolingo.com, public landing page.** Opened in a real browser. Computed styles were measured for the primary and secondary buttons and the main heading.
- **blog.duolingo.com.** Read two posts:
  - *Shape language: Duolingo's art style* (2020)
  - *Core tabs redesign* (Feb 2026)
- **design.duolingo.com.** Every page, including /identity/typography, redirects to the blog's design hub. I didn't treat that hub as the guidelines.
- **handbook.duolingo.com.** Too large to fetch with my tools (over 10 MB).
- **Not inspected.** The signed-in learning path, lesson screens and the chess course all need an account, which I didn't create. I don't claim to have inspected those screens. Their press-state rules live in cross-origin stylesheets I couldn't read.

## Measured on duolingo.com
| Element | Measurement |
|---|---|
| Primary button | 50 px tall, 12 px radius. The fill sits on a layer under the label, with a **solid 4 px bottom shadow in a darker shade of the same hue** (88,204,2 over 88,167,0) and **no blur**. A transparent 4 px bottom border reserves space so the press can drop. Label: 15 px, weight 700, uppercase, 0.8 px letter spacing. |
| Secondary button | White fill, 2 px light-gray border, matching 2 px gray bottom edge, blue text. |
| Heading | 32 px, weight 700, **soft dark gray (75,75,75), not black**. |

## What the blog posts say (paraphrased)
- **Shape language.** Use the fewest details needed. Give key shapes clear silhouettes with white space around them. Art never interrupts the app. Exaggeration and rhythm (varied sizes) add fun. Animated icons hold attention longer.
- **Core tabs.** Craft turns a good product into a delightful one. They fixed inconsistent header sizes, a weak type hierarchy and uneven spacing. They used a minimal set of type styles and **whitespace instead of containers**. They checked their own work against design overlays and used it daily themselves. Consistency must sometimes yield to purpose.

## Why their components feel polished
1. **Depth means "pressable."** Only interactive things get a solid bottom edge. Pressing removes the edge and moves the control down by the same amount, so it feels like a physical key.
2. **Same-hue shading.** The edge is the fill's own darker shade, never gray or black, so color stays clean.
3. **Soft ink.** Dark gray-blue text reads friendlier than pure black.
4. **Few styles, used consistently.** The same radius family, the same edge depth, the same type scale everywhere.
5. **Feedback is unmistakable.** Selected, right and wrong each have their own border, fill and edge, plus a sound.

## What MunchLabs adopted (and where)
| Principle | Implementation |
|---|---|
| Tactile depth only on interactive things | `.btn`, `.choice`, `.icon-btn`, lesson nodes, launch tiles and game cards have a solid 4 px (5–6 px for big actions) same-hue edge that collapses on press. Decorative art has none. Tokens: `--depth`, `--depth-big`. |
| Rounded rectangles over pills | `--radius-s/m/l` = 12/16/24 px. Buttons moved from 999 px pills to 16 px. |
| Same-hue edges | Every tone pairs a fill with its deep shade: `--b`/`--bd`, `--select`/`--select-edge`, `--good`/`--good-edge`, `--notyet`/`--notyet-edge`. |
| Soft ink | `--text: #24305e`, `--text-soft: #56618a`. |
| Unmistakable states | Choices: resting (gray edge), selected (blue), right (green), not quite (**warm orange, never red**). |
| Consistent focus | One ring (`--focus`), on every control. |
| Whitespace over containers | Lesson screens keep content on the page background. The Adventure uses one soft tinted band per unit instead of nested cards. |
| Silhouette-first illustration | New science art (amino acid chain, enzyme, antibody, cell, lungs, brain, label): simple shapes and one highlight, in the existing lighting style. |

## What we deliberately did not adopt
- **Not copied:** their owl, characters, logo, proprietary font (duolingo-sans), exact green, illustrations, streaks, hearts-as-lives in lessons, gems, leagues, ads, and multi-screen reward sequences.
- **No uppercase button labels.** Our youngest readers are 5. Sentence case is easier to read, so labels stay sentence case in Fredoka (a free, open-licensed rounded font). Body text is Nunito.
- **No punishment.** Wrong answers cost nothing in lessons, and "not quite" is orange, not red.

## How the research shaped specific screens
- **Lesson answers.** The crisp 2 px border plus same-hue edge makes selection obvious without color alone; the border and edge change too.
- **Launch screens.** One dominant action (a 68 px Play button with a 6 px edge), three equal difficulty tiles, and everything else as plain links. This follows "fewest details", applied to an interface.
- **Adventure.** Raised nodes press down. The path now uses the full width with organic bends. Scenery sits in open space around the path, so it frames the path without crowding it.
- **Arcade.** The same component rules apply, with the game's own color for the edge. This gives a shared foundation with a different atmosphere.

## Showcase
`#/gallery` (development builds only) renders every button tone and state, the choice states, node states, a claim, the level chip and XP row, and the difficulty tiles, so they can be checked in a real browser.
