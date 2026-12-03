/**
 * Keeps recipe text consistent with ingredient swaps.
 *
 * When a substitution rule changes the ingredient list, the title, summary and steps must change with
 * it — including cooking methods (butter is melted, oil is just warmed; flax "eggs" need mixing first;
 * lentils need cooking). Each rule declares how it reads in prose. After rewriting, the result is
 * validated: a fully replaced ingredient may not be mentioned anywhere, and every new ingredient must
 * appear somewhere in the method. Rules that can't be written up cleanly are reported as failures so
 * the caller can leave them out and explain why — Nourish never shows contradictory instructions.
 */
import type { Recipe, Equipment } from './data/recipes';
import type { SubstitutionRule } from './data/substitutions';
import { INGREDIENT_BY_ID } from './data/ingredients';
import type { IngredientLine } from './nutrition/types';

export interface AdaptedText {
  title: string;
  summary: string;
  steps: string[];
  extraMinutes: number;
  extraEquipment: Equipment[];
}

export interface AdaptResult {
  text: AdaptedText;
  /** Rule ids whose changes could not be written into the recipe text without contradictions. */
  failed: string[];
}

/** How a rule reads in recipe prose. */
interface RuleText {
  /** Replacement noun phrase for a full swap; may depend on the word that was matched. */
  full?: string | ((word: string, plural: boolean) => string);
  /** Phrase for a partial swap (both ingredients are used), e.g. "butter and applesauce". `{adj}` keeps "melted" etc. */
  partial?: string;
  /** Keep the process adjective ("melted", "beaten") in front of the replacement. Default: drop it. */
  keepAdj?: boolean;
  /** Targeted method rewrites applied before the generic noun replacement. */
  patches?: [RegExp, string][];
  /** Preparation the new ingredient needs, added as the first step. `{n}` and `{n3}` use the added amount. */
  prep?: string | ((n: number) => string);
  /** Added ingredient (add-in rules): sentence appended to the step where it belongs. */
  addIn?: { anchors: RegExp; sentence: string; fallback: string };
  extraMinutes?: number;
  extraEquipment?: Equipment[];
  /** Generic wording that already covers this change (e.g. "the dry ingredients" covers a flour swap). */
  coveredBy?: RegExp;
}

const plural = (one: string, many: string) => (_w: string, p: boolean) => (p ? many : one);
const wholeWheat = (w: string) => `whole-wheat ${w.replace(/^(?:white|regular|all-purpose) /, '')}`;

export const RULE_TEXT: Record<string, RuleText> = {
  'butter-applesauce-half': { partial: '{adj}butter and applesauce' },
  'butter-canola-cookie': {
    patches: [[/Beat the butter and (.+?) until creamy, then beat in /, 'Beat the butter and $1 until creamy, then beat in the canola oil, ']],
    partial: '{adj}butter and canola oil',
  },
  'butter-canola-cookie-pinch': {
    full: 'canola oil',
    patches: [
      [/Beat the butter and (.+?) until creamy, then beat in (.+?)\./, 'Whisk the canola oil and $1 for about a minute, until glossy, then whisk in $2 and 1–2 tablespoons of water.'],
      [/\b(Drop|Scoop|Roll|Shape) /, 'Chill the dough for 30 minutes so the cookies don’t spread too much. $1 '],
    ],
    extraMinutes: 30,
  },
  'butter-canola-full': { full: 'canola oil', patches: [[/\bMelt (?:the )?butter\b/g, 'Warm the canola oil']] },
  'butter-olive-oil': { full: 'olive oil', patches: [[/\bMelt (?:the )?butter\b/g, 'Warm the olive oil'], [/\bmelt (?:the )?butter\b/g, 'warm the olive oil']] },
  'butter-banana-half': { partial: '{adj}butter and mashed banana' },
  'cream-milk': { full: 'milk', prep: 'Whisk the flour into the cold milk until smooth before heating, so it thickens without lumps.' },
  'cheddar-half-mozzarella': { partial: 'cheddar and mozzarella', keepAdj: true },
  'milk-soy': { full: 'soy milk' },
  'yogurt-tofu': { full: 'tofu “yogurt”', prep: 'Blend the tofu with a squeeze of lemon until completely smooth.', extraEquipment: ['blender'] },
  'egg-flax': {
    full: plural('flax “egg”', 'flax “eggs”'),
    prep: (n) => `First make the flax “egg${n > 1 ? 's' : ''}”: stir ${fmt(n)} tbsp ground flaxseed with ${fmt(n * 3)} tbsp water and let it thicken for 5 minutes.`,
    extraMinutes: 5,
  },
  'beef-turkey': { full: (w) => (/ground|mince/.test(w) ? 'ground turkey' : 'turkey'), keepAdj: true },
  'beef-half-lentils': {
    patches: [[/brown the beef and drain (?:the )?excess fat/g, 'brown the beef, drain excess fat and stir in the cooked lentils']],
    partial: 'beef and cooked lentils',
    prep: 'Simmer the lentils in plenty of water until tender, about 20 minutes, then drain.',
    extraMinutes: 20,
  },
  'flour-half-whole-wheat': { partial: 'both flours', coveredBy: /\bdry ingredients\b/i },
  'flour-oats-gf': { full: 'oat flour', prep: 'Blend the gluten-free oats until they are finely ground and powdery.', extraEquipment: ['blender'] },
  'pasta-whole-wheat': { full: wholeWheat, keepAdj: true },
  'macaroni-whole-wheat': { full: wholeWheat, keepAdj: true },
  'rice-brown': { full: () => 'brown rice', keepAdj: true, extraMinutes: 25 },
  'coconut-oil-canola': { full: 'canola oil' },
  'honey-maple': { full: 'maple syrup' },
  'pb-tahini': { full: 'tahini' },
  'walnuts-pumpkin-seeds': { full: 'pumpkin seeds' },
  'add-flax': {
    addIn: {
      anchors: /dry ingredients|\bflours?\b|\boats\b|\bcocoa\b/i,
      sentence: 'Add the ground flaxseed at the same time.',
      fallback: 'Sprinkle or stir in the ground flaxseed.',
    },
  },
};

/** Steps like "Blend everything" already cover a new ingredient. */
const GENERIC = /\beverything\b|\ball (?:the )?ingredients\b|\bupdated ingredient list\b/i;

/** Words that, in front of an ingredient word, make it a different ingredient ("peanut butter", "soy milk"). */
const QUALIFIERS = ['peanut', 'soy', 'almond', 'oat', 'coconut', 'whole-wheat', 'whole wheat', 'whole-wheat elbow', 'nut', 'brown', 'flax', 'sesame', 'tofu'];
const ADJ = ['melted', 'softened', 'beaten', 'grated', 'shredded', 'cooked', 'browned', 'cold', 'room-temperature', 'mashed'];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10));

/** Every way the recipe text might name an ingredient, longest first, with simple plurals. */
function wordsFor(ingredientId: string): string[] {
  const ing = INGREDIENT_BY_ID[ingredientId];
  if (!ing) return [ingredientId];
  const base = [ing.name, ...ing.aliases].map((w) => w.toLowerCase());
  const extra: Record<string, string[]> = { cheddar: ['cheese'], 'ground-beef': ['beef'], 'chocolate-chips': ['chips'], 'peanut-butter': ['pb'], egg: ['egg', 'eggs'] };
  const words = new Set([...base, ...(extra[ingredientId] ?? [])]);
  for (const w of [...words]) if (!w.endsWith('s') && !w.includes(' ')) words.add(`${w}s`);
  return [...words].sort((a, b) => b.length - a.length);
}

/** Matches "[the ][adj ]word" for an ingredient, ignoring qualified look-alikes. */
function mentionRegex(ingredientId: string): RegExp {
  const words = wordsFor(ingredientId).map(escape).join('|');
  const notQualified = QUALIFIERS.map((q) => `(?<!${escape(q)} )`).join('');
  return new RegExp(`(?<![\\w\\-“])(the |a |an )?(?:(${ADJ.join('|')}) )?${notQualified}(${words})(?![\\w-])`, 'gi');
}

// Replaced phrases are wrapped in invisible markers while adapting, so a replacement that contains the
// old word ("whole-wheat elbow macaroni") is never matched again by checks or later rules.
const OPEN = '⁣';
const CLOSE = '⁤';
const PROTECTED = new RegExp(`${OPEN}[^${CLOSE}]*${CLOSE}`, 'g');
const unmark = (s: string) => s.replace(new RegExp(`[${OPEN}${CLOSE}]`, 'g'), '');

export function mentions(text: string, ingredientId: string): boolean {
  return mentionRegex(ingredientId).test(text.replace(PROTECTED, ' '));
}

/** Capitalise the replacement only where a sentence starts ("Chocolate Greek yogurt bowl" → "Chocolate tofu “yogurt” bowl"). */
function matchCase(original: string, replacement: string, sentenceStart: boolean): string {
  return sentenceStart && /^[A-Z]/.test(original) ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
}

/** Replaces every mention of `from` in `text` (outside earlier replacements); returns null when nothing matched. */
function replaceMentions(text: string, from: string, phrase: (word: string, isPlural: boolean, adj: string) => string): string | null {
  let changed = false;
  const parts = text.split(new RegExp(`(${OPEN}[^${CLOSE}]*${CLOSE})`));
  let before = '';
  const out = parts
    .map((part) => {
      if (part.startsWith(OPEN)) {
        before += part;
        return part;
      }
      const replaced = part.replace(mentionRegex(from), (all: string, article: string | undefined, adj: string | undefined, word: string, offset: number) => {
        changed = true;
        const isPlural = /s$/i.test(word) && !/ss$/i.test(word);
        const p = phrase(word.toLowerCase(), isPlural, adj ? `${adj} ` : '');
        const keepArticle = article && !/^both\b/.test(p) ? article : '';
        const start = unmark(before + part.slice(0, offset));
        return `${OPEN}${matchCase(all, `${keepArticle}${p}`, start === '' || /[.!?]\s+$/.test(start))}${CLOSE}`;
      });
      before += part;
      return replaced;
    })
    .join('');
  return changed ? out : null;
}

/**
 * Rewrites a recipe's title, summary and steps for the applied rules (in order).
 * `lines` are the final ingredient lines (used for amounts in prep steps).
 */
export function adaptRecipeText(recipe: Recipe, rules: SubstitutionRule[], lines: IngredientLine[]): AdaptResult {
  let title = recipe.title;
  let summary = recipe.summary;
  let steps = recipe.steps.slice();
  const prep: string[] = [];
  const failed: string[] = [];
  let extraMinutes = 0;
  const extraEquipment = new Set<Equipment>();
  const generic = steps.some((s) => GENERIC.test(s));

  for (const rule of rules) {
    // Amount-only rules ("use a third fewer chips") don't change any wording.
    if (rule.from && rule.to.length === 0) continue;
    const spec = RULE_TEXT[rule.id];
    if (!spec) {
      failed.push(rule.id);
      continue;
    }
    let placed = generic || (!!spec.coveredBy && steps.some((s) => spec.coveredBy!.test(s)));

    for (const [re, rep] of spec.patches ?? []) {
      const next = steps.map((s) => s.replace(re, rep));
      if (next.some((s, i) => s !== steps[i])) placed = true;
      steps = next;
    }

    if (rule.from === '') {
      // Add-in: attach to the step where similar ingredients go in.
      const add = spec.addIn;
      if (add && !generic) {
        const i = steps.findIndex((s) => add.anchors.test(s));
        if (i >= 0) steps[i] = `${steps[i]!.replace(/\s*$/, '')} ${add.sentence}`;
        else {
          // No natural spot: add it where the dish is assembled (the last mixing/topping step).
          let j = -1;
          steps.forEach((s, k) => {
            if (/\b(stir|mix|blend|combine|top|spoon|layer|spread|sprinkle)\b/i.test(s)) j = k;
          });
          const at = j >= 0 ? j : steps.length - 1;
          steps[at] = `${steps[at]!.replace(/\s*$/, '')} ${add.fallback}`;
        }
        placed = true;
      }
    } else if (rule.fraction >= 1 && spec.full) {
      const full = spec.full;
      const phrase = (w: string, p: boolean, adj: string) => `${spec.keepAdj ? adj : ''}${typeof full === 'string' ? full : full(w, p)}`;
      const nextSteps = steps.map((s) => replaceMentions(s, rule.from, phrase) ?? s);
      if (nextSteps.some((s, i) => s !== steps[i])) placed = true;
      steps = nextSteps;
      title = replaceMentions(title, rule.from, phrase) ?? title;
      summary = replaceMentions(summary, rule.from, phrase) ?? summary;
    } else if (rule.fraction < 1 && spec.partial) {
      const partial = spec.partial;
      // Patches may already have introduced the new ingredient; only rewrite plain mentions otherwise.
      const already = rule.to.some((t) => steps.some((s) => mentions(s, t.ingredientId)));
      if (!already) {
        const phrase = (_w: string, _p: boolean, adj: string) => partial.replace('{adj}', spec.keepAdj || partial.includes('{adj}') ? adj : '');
        const nextSteps = steps.map((s) => replaceMentions(s, rule.from, phrase) ?? s);
        if (nextSteps.some((s, i) => s !== steps[i])) placed = true;
        steps = nextSteps;
      } else placed = true;
    }

    if (spec.prep) {
      const added = lines.find((l) => rule.to.some((t) => t.ingredientId === l.ingredientId));
      prep.push(typeof spec.prep === 'string' ? spec.prep : spec.prep(added?.amount ?? 1));
      placed = true;
    }
    extraMinutes += spec.extraMinutes ?? 0;
    spec.extraEquipment?.forEach((e) => extraEquipment.add(e));

    // Validate: nothing may still describe the removed ingredient, and the change must appear somewhere.
    const leftover = rule.from && rule.fraction >= 1 && [title, summary, ...steps].some((t) => mentions(t, rule.from));
    if (leftover || !placed) failed.push(rule.id);
  }

  return {
    text: { title: unmark(title), summary: unmark(summary), steps: [...prep, ...steps].map(unmark), extraMinutes, extraEquipment: [...extraEquipment].filter((e) => !recipe.equipment.includes(e)) },
    failed,
  };
}
