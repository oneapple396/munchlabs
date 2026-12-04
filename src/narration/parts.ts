/**
 * Joins the parts of a reading that play one after another (an explainer's title and each of its sections). Each part
 * has its own clip, and while it plays the narrator reports which part it is on, so a diagram can follow along.
 */
export const PART = '\u241E';
export const partsOf = (text: string) => text.split(PART).map((p) => p.trim()).filter(Boolean);
