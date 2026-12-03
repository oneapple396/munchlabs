/**
 * Cooking language for beginners: plain-word definitions, safety notes and "how to tell it's done" cues.
 * Definitions are written for Nourish. Doneness cues are always quoted from the recipe itself.
 */
import type { SafetyNote } from '../scene/schema';

export const GLOSSARY: { term: string; match: RegExp; text: string }[] = [
  { term: 'Whisk', match: /\bwhisk(ed|ing)?\b/i, text: 'Stir quickly in circles with a whisk (or a fork) so everything blends together and a little air gets in.' },
  { term: 'Beat', match: /\bbeat(en|ing)?\b/i, text: 'Mix fast and firmly until smooth. Beaten eggs are stirred until the yolk and white become one even yellow.' },
  { term: 'Fold', match: /\bfold(ed|ing)? in\b/i, text: 'Mix very gently: scoop from the bottom and turn it over the top, so you don’t squash it.' },
  { term: 'Simmer', match: /\bsimmer(ed|ing)?\b/i, text: 'Cook in liquid with small, lazy bubbles. If it bubbles hard, turn the heat down.' },
  { term: 'Boil', match: /\bboil(ed|ing)?\b/i, text: 'Heat a liquid until big bubbles keep rising to the top.' },
  { term: 'Dice', match: /\bdic(e|ed|ing)\b/i, text: 'Cut into small cubes, about the size of a pea or a board-game die.' },
  { term: 'Chop', match: /\bchop(ped|ping)?\b/i, text: 'Cut into small pieces. They don’t need to match.' },
  { term: 'Mince', match: /\bminc(e|ed|ing)\b/i, text: 'Cut into the tiniest pieces you can.' },
  { term: 'Slice', match: /\bslic(e|ed|ing)\b/i, text: 'Cut into flat, thin pieces.' },
  { term: 'Grate', match: /\bgrat(e|ed|ing)\b|\bshred(ded)?\b/i, text: 'Rub against the holes of a grater to make little shreds.' },
  { term: 'Mash', match: /\bmash(ed|ing)?\b/i, text: 'Press with a fork until soft and mostly smooth.' },
  { term: 'Preheat', match: /\bheat the oven\b|\bpreheat\b/i, text: 'Turn the oven on early so it is fully hot when the food goes in. Most ovens beep when ready.' },
  { term: 'Roast', match: /\broast(ed|ing)?\b/i, text: 'Cook in the oven’s dry heat until the outside browns.' },
  { term: 'Bake', match: /\bbak(e|ed|ing)\b/i, text: 'Cook in the oven with heat all around.' },
  { term: 'Soften', match: /\bsoften(ed)?\b/i, text: 'Cook gently in a little oil until tender, without much browning.' },
  { term: 'Sear', match: /\bsear(ed)?\b/i, text: 'Cook in a hot pan without moving it, so the outside browns.' },
  { term: 'Brown', match: /\bbrown the\b/i, text: 'Cook the meat, breaking it up, until no pink is left outside and it turns brown.' },
  { term: 'Stir-fry', match: /\bstir-fry\b/i, text: 'Cook small pieces quickly over high heat, moving them all the time.' },
  { term: 'Scramble', match: /\bscramble\b/i, text: 'Stir eggs gently as they cook so they set in soft curds.' },
  { term: 'Blend', match: /\bblend(ed|ing)?\b/i, text: 'Use a blender, with the lid on, until smooth.' },
  { term: 'Drain', match: /\bdrain(ed)?\b/i, text: 'Pour through a strainer so the liquid runs away and the food stays.' },
  { term: 'Rinse', match: /\brins(e|ed)\b/i, text: 'Wash under cool running water.' },
  { term: 'Toss', match: /\btoss(ed)?\b/i, text: 'Turn the food over and over gently until every piece is coated.' },
  { term: 'Drizzle', match: /\bdrizzle\b/i, text: 'Pour in a thin, slow stream, moving back and forth.' },
  { term: 'Season', match: /\bseason\b|\bto taste\b/i, text: 'Add a little salt and pepper, taste, and add more only if you want it.' },
  { term: 'Wilt', match: /\bwilt(ed|s)?\b/i, text: 'Leaves go soft and shrink when they get hot. It takes about a minute.' },
  { term: 'Melt', match: /\bmelt(ed)?\b/i, text: 'Warm gently until it turns liquid.' },
  { term: 'Massage', match: /\bmassage\b/i, text: 'Rub the leaves with clean hands until they turn darker and softer.' },
  { term: 'Parchment', match: /\bparchment\b|\bline(d)? (a )?tray\b/i, text: 'Baking paper that stops food from sticking.' },
  { term: 'Glaze', match: /\bglaze\b/i, text: 'A shiny sauce that coats the food.' },
  { term: 'Pinch', match: /\bpinch\b/i, text: 'The small amount you can hold between your thumb and one finger.' },
  { term: 'Splash', match: /\bsplash\b/i, text: 'A small pour, about 1 tablespoon.' },
  { term: 'Marinate', match: /\bmarinat/i, text: 'Leave food in a sauce so it soaks up flavor.' },
  { term: 'Greased', match: /\bgreased?\b/i, text: 'Rubbed with a thin layer of oil or butter so food doesn’t stick.' },
  { term: 'Until just combined', match: /\buntil just combined\b/i, text: 'Stop mixing as soon as you can’t see dry flour. A few lumps are fine.' },
  { term: 'Skewer comes out clean', match: /\bskewer\b/i, text: 'Poke the middle with a toothpick. If it comes out with no wet batter, the inside is baked.' },
];

export function termsIn(text: string): { term: string; text: string }[] {
  return GLOSSARY.filter((g) => g.match.test(text)).map(({ term, text: t }) => ({ term, text: t }));
}

/** A glossary entry for a word the person asks about ("what does whisk mean?"). */
export function defineTerm(question: string): { term: string; text: string } | null {
  const hit = GLOSSARY.find((g) => g.match.test(question));
  return hit ? { term: hit.term, text: hit.text } : null;
}

const RAW_MEAT = new Set(['raw-chicken-breast', 'ground-turkey', 'ground-beef', 'salmon', 'cod']);
export const isRawMeat = (id: string) => RAW_MEAT.has(id);

export const SAFETY: Record<SafetyNote['kind'], SafetyNote> = {
  knife: { kind: 'knife', adult: true, text: 'Sharp knife. Curl your fingertips under and keep the food flat and steady. Younger cooks: let an adult cut, or cut soft foods together.' },
  stove: { kind: 'stove', adult: true, text: 'Hot stove. Turn the pan handle inward, keep sleeves back, and don’t leave it alone. Younger cooks need an adult here.' },
  oven: { kind: 'oven', adult: true, text: 'Hot oven. Use dry oven mitts and stand back when you open the door. An adult should move hot trays for younger cooks.' },
  boiling: { kind: 'boiling', adult: true, text: 'Boiling liquid and steam burn. Pour away from you. An adult should lift and drain the pot.' },
  'raw-meat': { kind: 'raw-meat', adult: true, text: 'Raw meat, chicken or fish. Wash your hands, the knife and the board with soap afterwards, and keep it away from food you eat raw.' },
  'raw-egg': { kind: 'raw-egg', adult: false, text: 'Raw egg. Wash your hands after touching it, and don’t taste raw batter.' },
  blender: { kind: 'blender', adult: true, text: 'Blender blades are sharp. Lid on before you switch it on, and unplug it before you reach inside. Younger cooks: with an adult.' },
  microwave: { kind: 'microwave', adult: false, text: 'The bowl and the steam can be very hot. Use oven mitts and open the cover away from your face.' },
  grater: { kind: 'grater', adult: true, text: 'Graters are sharp. Stop before your fingers get close and leave the last bit.' },
  can: { kind: 'can', adult: true, text: 'Can lids have sharp edges. Ask an adult to open the can if you haven’t done it before.' },
};

/** "until golden at the edges", "a skewer comes out clean", "165°F": what the recipe says to look for. */
export function lookFor(text: string): string | undefined {
  const temp = text.match(/\(?(165°F \/ 74°C|165°F \(74°C\))\)?/);
  const until = text.match(/\buntil ([^.;(]+?)(?= \(|[.;]|, then\b|, about\b|$)/i);
  const parts: string[] = [];
  if (until) {
    const u = until[1]!.replace(/\s*\((165°F[^)]*)\)/, '').trim();
    // "until smooth" style cues are useful; "until you need it" style ones aren't in this collection.
    if (u.length <= 90) parts.push(u);
  }
  if (temp && !parts.join(' ').includes('165°F')) parts.push(`a thermometer in the thickest part reads ${temp[1]}`);
  return parts.length ? parts.join(', and ') : undefined;
}

/** A timer from the step's own words. Ranges use the shorter end ("check at 12 minutes"). */
export function timerFor(text: string): { seconds: number; label: string } | undefined {
  if (/overnight|up to \d+ days/i.test(text) && !/leave for 15 minutes/i.test(text)) return undefined;
  const F: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
  const num = (s: string) => {
    const m = s.match(/^(\d+)?([½¼¾])?$/);
    return m ? Number(m[1] ?? 0) + (m[2] ? F[m[2]]! : 0) : NaN;
  };
  const N = '(\\d+[½¼¾]?|[½¼¾])';
  const re = new RegExp(`${N}(?:\\s*[–-]\\s*${N})?\\s*(minutes?|min|seconds?|hours?)\\b`, 'i');
  const aMin = /\bfor (?:a|the last) minute\b/i.test(text) && !re.test(text);
  if (aMin) return { seconds: 60, label: '1 minute' };
  const m = text.match(re);
  if (!m) return undefined;
  if (/-second bursts/i.test(text)) return undefined;
  const low = num(m[1]!);
  const unit = m[3]!.toLowerCase();
  const mult = unit.startsWith('hour') ? 3600 : unit.startsWith('sec') ? 1 : 60;
  const seconds = Math.round(low * mult);
  if (!Number.isFinite(seconds) || seconds < 10 || seconds > 3 * 3600) return undefined;
  const side = /\b(a|per) side\b/i.test(text) ? ' per side' : '';
  return { seconds, label: `${m[1]}${m[2] ? `–${m[2]}` : ''} ${m[3]}${side}` };
}
