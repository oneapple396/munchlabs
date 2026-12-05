/**
 * Cooking guide compiler: turns a validated Nourish recipe (with any substitutions and serving size) into
 * short steps, each with scene descriptors, quantities, timers, word explanations and safety notes.
 *
 * It reads the recipe's own (already adapted) step text, so a substitution that rewrites the text rewrites
 * the scenes too. It never changes what a step says: long sentences are only split at existing joins. A clause
 * it can't place becomes a still picture, never an unrelated animation.
 */
import { cardFor, resolvedLines } from '../../engine/plan';
import { RECIPE_BY_ID, type Recipe } from '../../engine/data/recipes';
import { formatAmount } from '../../engine/format';
import type { IngredientLine } from '../../engine/nutrition/types';
import { assetFor, canBe, type AssetDef } from '../assets/registry';
import { safeScene, type ActionId, type ContainerId, type CookStep, type SafetyNote, type Scene, type SceneItem, type StateId, type StepIngredient, type ToolId } from '../scene/schema';
import { findMentions, groupMentions } from './mentions';
import { isRawMeat, lookFor, SAFETY, termsIn, timerFor } from './language';
import { scaleStepText } from './scale';
import { amountText, friendlyName } from './names';

export interface GuideIngredient {
  key: string;
  ingredientId: string;
  name: string;
  amount: string;
  /** Preparation that is part of the ingredient list ("diced", "cooked"). */
  note?: string;
  optional: boolean;
  swapped: boolean;
}

export interface CookingGuide {
  recipeId: string;
  ruleIds: string[];
  title: string;
  minutes: number;
  servings: number;
  baseServings: number;
  servingNote?: string;
  ingredients: GuideIngredient[];
  equipment: { id: string; label: string }[];
  steps: CookStep[];
  /** Notes about changed amounts, honest about what scaling can't promise. */
  scaleNotes: string[];
  tips: string[];
  /** Steps with at least one animated scene, and all steps. */
  coverage: { animated: number; partial: number; still: number; total: number };
  adultSteps: number;
}

// ---------- Splitting sentences into short steps ----------

const VERBS =
  'heat|line|stir|fold|toss|mash|whisk|beat|bake|roast|microwave|sprinkle|spread|top|add|pour|cook|simmer|drain|rinse|blend|chill|freeze|refrigerate|serve|scoop|flatten|drop|flip|cover|roll|cut|slice|dip|set aside|season|finish|brush|warm|melt|drizzle|spoon|scatter|press|return|save|push|squeeze|mix|combine|fry|scramble|soften|brown the|tip|put|divide|shape|rub|crumble|massage|split|fill|layer|pile|let|prick|oil (?=\\d|a )|grease|crack|leave|dust|dress|stir-fry|spread out|stir again|pan-fry|move|rest|bring|take|warm';
const JOIN = new RegExp(`(?:,\\s*(?:and\\s+)?then\\s+|;\\s*|,\\s*and\\s+|\\s+and\\s+(?:then\\s+)?|,\\s+)(?=(?:${VERBS})\\b)`, 'gi');

/** Splits one sentence at its own joins, ignoring anything inside brackets. */
export function clausesOf(sentence: string): string[] {
  const cuts: { at: number; len: number }[] = [];
  let depth = 0;
  const inBrackets = [...sentence].map((c) => {
    if (c === '(') depth++;
    const d = depth > 0;
    if (c === ')') depth--;
    return d;
  });
  for (const m of sentence.matchAll(JOIN)) if (!inBrackets[m.index!]) cuts.push({ at: m.index!, len: m[0].length });
  const out: string[] = [];
  let from = 0;
  for (const c of cuts) {
    out.push(sentence.slice(from, c.at));
    from = c.at + c.len;
  }
  out.push(sentence.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

const sentencesOf = (step: string) => step.split(/(?<=[.!?])\s+(?=[A-Z])/).map((s) => s.trim()).filter(Boolean);
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
const tidy = (s: string) => {
  const t = s.trim().replace(/[,;]$/, '');
  const c = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(c) ? c : `${c}.`;
};

/** A recipe step → short steps; clauses too short to stand alone stay joined with their neighbour, in the original words. */
export function splitStep(step: string): { text: string; clauses: string[] }[] {
  const out: { text: string; clauses: string[] }[] = [];
  for (const sentence of sentencesOf(step)) {
    const clauses = clausesOf(sentence);
    // Where each clause sits in the sentence, so merged groups keep the original wording between them.
    let pos = 0;
    const spans = clauses.map((c) => {
      const start = sentence.indexOf(c, pos);
      pos = start + c.length;
      return { start, end: pos, c };
    });
    let group: typeof spans = [];
    const flush = () => {
      if (!group.length) return;
      out.push({ text: tidy(sentence.slice(group[0]!.start, group.at(-1)!.end)), clauses: group.map((g) => g.c) });
      group = [];
    };
    spans.forEach((s, i) => {
      group.push(s);
      const text = sentence.slice(group[0]!.start, s.end);
      const last = i === spans.length - 1;
      const restShort = !last && wordCount(sentence.slice(spans[i + 1]!.start)) < 4;
      if (!last && wordCount(text) >= 4 && !restShort) flush();
    });
    flush();
  }
  return out;
}

// ---------- Actions ----------

const ACTION_WORDS: [RegExp, ActionId][] = [
  [/\bheat the oven|\bpreheat/, 'preheat'],
  [/\bpop the popcorn/, 'microwave'],
  [/\bbring to a (simmer|boil)/, 'simmer'],
  [/\bheat (half )?the [a-z]+ oil/, 'cook'],
  [/^fold\W*$/, 'wrap'],
  [/\bdice\b/, 'dice'],
  [/\b(chop|mince)\b/, 'chop'],
  [/\b(slice|cut|halve|split)\b(?! batter)/, 'slice'],
  [/\b(grate|shred)\b/, 'grate'],
  [/\bcrack\b/, 'crack'],
  [/\bmash\b/, 'mash'],
  [/\b(whisk|beat)\b/, 'whisk'],
  [/\bblend\b/, 'blend'],
  [/\b(stir-fry|pan-fry|fry|scramble|sear|soften|brown the|cook|warm the oil|warm the olive oil|warm the canola oil)\b/, 'cook'],
  [/\b(simmer|boil)\b/, 'simmer'],
  [/\b(warm|melt)\b/, 'cook'],
  [/\b(roast|bake)\b/, 'bake'],
  [/\bmicrowave\b/, 'microwave'],
  [/^toast\b/, 'toast'],
  [/\b(chill|refrigerate|freeze)\b/, 'chill'],
  [/\b(drain|rinse)\b/, 'drain'],
  [/\b(roll up|fold the tortillas?)\b|\broll(?= up)/, 'wrap'],
  [/\bdip\b/, 'dip'],
  [/\b(stir|mix|combine|toss|fold)\b/, 'stir'],
  [/\b(spread|brush)\b/, 'spread'],
  [/\b(sprinkle|season|dust|scatter|top|finish|garnish)\b/, 'sprinkle'],
  [/\b(pour|drizzle|squeeze|dress)\b/, 'pour'],
  [/\b(add|return|put|move)\b/, 'add'],
  [/\b(spoon|scoop|drop|divide|fill|pile|layer|serve|tip|spread out)\b/, 'transfer'],
  [/\bflip\b/, 'flip'],
  [/\b(cool|rest|stand|leave|let|set aside)\b/, 'rest'],
  [/\b(roll into|shape|press|flatten|crumble|rub|massage|prick|pat|push|cover|save|line|grease|oil|wash|eat|keep|make|bring)\b/, 'still'],
];

export function actionFor(clause: string): ActionId | null {
  const t = clause.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/^(meanwhile|then|off the heat|lightly|finally),?\s+/, '').replace(/^make the [a-z]+:\s*/, '').trim();
  let best: { at: number; a: ActionId } | null = null;
  for (const [re, a] of ACTION_WORDS) {
    const at = t.search(re);
    if (at >= 0 && (!best || at < best.at)) best = { at, a };
  }
  return best?.a ?? null;
}

function containerIn(clause: string): ContainerId | null {
  const t = clause.toLowerCase();
  if (/\bblender\b/.test(t)) return 'blender';
  if (/muffin tin|between the cups/.test(t)) return 'muffin';
  if (/loaf pan|8-inch pan|\bdish\b/.test(t)) return 'dish';
  if (/\bparchment\b|\btrays?\b/.test(t)) return 'tray';
  if (/\bjar\b|\bglass\b/.test(t)) return 'jar';
  if (/\bmug\b/.test(t)) return 'mug';
  if (/\bpot\b/.test(t)) return 'pot';
  if (/\bskillet\b|\bgriddle\b|\bpan\b/.test(t)) return 'pan';
  if (/\bbowls?\b/.test(t)) return 'bowl';
  if (/\bplate\b/.test(t)) return 'plate';
  return null;
}

const DURATION: Partial<Record<ActionId, number>> = { slice: 6500, dice: 7500, chop: 6500, grate: 5500, crack: 5600, pour: 5200, add: 4600, stir: 5600, whisk: 6000, mash: 6000, spread: 5600, sprinkle: 4600, flip: 4800, transfer: 5600, cook: 6500, simmer: 6500, bake: 7000, preheat: 5000, microwave: 6000, toast: 5200, blend: 6000, chill: 6000, drain: 5200, wrap: 6200, dip: 5200, rest: 5000, still: 4000 };
const TOOL: Partial<Record<ActionId, ToolId>> = { slice: 'knife', dice: 'knife', chop: 'knife', grate: 'grater', stir: 'spoon', whisk: 'whisk', mash: 'fork', spread: 'butter-knife', flip: 'spatula', transfer: 'spoon', cook: 'spatula', simmer: 'spoon', drain: 'colander' };
const BOILED = new Set(['pasta', 'whole-wheat-pasta', 'macaroni', 'whole-wheat-macaroni', 'quinoa', 'lentils']);
const HOT = new Set<ContainerId>(['pan', 'pot']);
const MIXING = new Set<ContainerId>(['bowl', 'pan', 'pot', 'jar', 'mug']);

interface Vessel {
  contents: { ingredientId: string; state: StateId }[];
  mixed: boolean;
}

class SceneBuilder {
  state = new Map<string, StateId>();
  vessels = new Map<ContainerId, Vessel>();
  current: ContainerId | null = null;
  /** The bread or tortilla being built on. */
  sheet: string | null = null;
  used = new Set<string>();
  /** Bowls set aside earlier ("the dry ingredients", drained pasta), found again by what's in them. */
  private stash: Vessel[] = [];

  constructor(
    private recipe: Recipe,
    private lines: IngredientLine[],
  ) {}

  private asset = (id: string): AssetDef | null => assetFor(id);
  private stateOf = (id: string): StateId => this.state.get(id) ?? 'whole';
  private vessel(c: ContainerId): Vessel {
    let v = this.vessels.get(c);
    if (!v) this.vessels.set(c, (v = { contents: [], mixed: false }));
    return v;
  }
  private setAside(c: ContainerId) {
    const v = this.vessels.get(c);
    if (v?.contents.length) this.stash.push(v);
    this.vessels.set(c, { contents: [], mixed: false });
  }
  /** The vessel holding these foods: one in use, or one set aside. */
  private holding(ids: string[]): ContainerId | null {
    for (const [c, v] of this.vessels) if (c !== 'plate' && v.contents.some((x) => ids.includes(x.ingredientId))) return c;
    const i = this.stash.findIndex((v) => v.contents.some((x) => ids.includes(x.ingredientId)));
    if (i < 0) return null;
    const [v] = this.stash.splice(i, 1);
    this.vessels.set('bowl', v!);
    return 'bowl';
  }
  private put(c: ContainerId, ids: string[], state?: StateId) {
    const v = this.vessel(c);
    for (const id of ids) {
      const s = state ?? this.stateOf(id);
      const at = v.contents.findIndex((x) => x.ingredientId === id);
      if (at >= 0) v.contents[at] = { ingredientId: id, state: s };
      else v.contents.push({ ingredientId: id, state: s });
      this.used.add(id);
    }
    this.current = c;
  }
  private scene(action: ActionId, container: ContainerId, items: string[], more: Partial<Scene> & { to?: StateId } = {}): Scene {
    const { to, ...rest } = more;
    const v = this.vessel(container);
    const its: SceneItem[] = items.map((id) => ({ ingredientId: id, from: this.stateOf(id), to: to ?? this.stateOf(id) }));
    const eggLine = this.lines.find((l) => l.ingredientId === 'egg');
    const eggs = eggLine && (items.includes('egg') || v.contents.some((c) => c.ingredientId === 'egg')) ? Math.max(1, Math.min(4, Math.round(eggLine.amount))) : undefined;
    return safeScene({
      action,
      ...(eggs ? { eggs } : {}),
      items: its,
      contents: v.contents.filter((c) => !items.includes(c.ingredientId)).map((c) => ({ ...c })),
      container,
      tool: TOOL[action] ?? null,
      mixed: v.mixed,
      durationMs: DURATION[action] ?? 5000,
      ...rest,
    });
  }
  still(reason: string, ids: string[], container?: ContainerId): Scene {
    const c = container ?? this.current ?? 'plate';
    return this.scene('still', c, ids, { tool: null, stillReason: reason });
  }

  // ---- Preparation from the ingredient list ("diced", "drained and rinsed") ----

  prep(id: string, kind: 'slice' | 'dice' | 'chop' | 'grate' | 'mash' | 'drain' | 'melt' | 'crack', cut?: Scene['cut']): Scene[] {
    const a = this.asset(id);
    const to: Record<string, StateId> = { slice: cut === 'halves' ? 'halved' : 'sliced', dice: 'diced', chop: 'chopped', grate: 'grated', mash: 'mashed', melt: 'melted', crack: 'cracked', drain: this.stateOf(id) };
    let scenes: Scene[];
    if (!a) scenes = [this.still('There’s no picture for this ingredient yet.', [])];
    else if (kind === 'melt') scenes = [this.scene('microwave', 'bowl', [id], { to: 'melted' })];
    else if (kind === 'crack') {
      scenes = [this.scene('crack', 'bowl', [id], { to: 'cracked' })];
      this.state.set(id, 'cracked');
      scenes.push(this.scene('whisk', 'bowl', [id], { to: 'mixed', tool: 'fork' }));
      this.state.set(id, 'mixed');
      return scenes;
    } else if (kind === 'drain') scenes = [this.scene('drain', 'bowl', [id])];
    else if (kind === 'mash') scenes = [this.scene('mash', 'bowl', [id], { to: 'mashed' })];
    else scenes = [this.scene(kind, 'board', [id], { to: to[kind]!, ...(cut ? { cut } : {}) })];
    if (a && canBe(a, to[kind]!)) this.state.set(id, to[kind]!);
    return scenes;
  }

  // ---- One clause of a cooking step ----

  clause(raw: string): Scene[] {
    const text = raw.toLowerCase();
    const action = actionFor(raw);
    // Foods named only in "until the chocolate sets" describe the result; they aren't added in this step.
    const body = raw.replace(/\buntil\b[^(]*/i, ' ');
    const named = [...new Set([...findMentions(body, this.lines).map((m) => m.id), ...groupMentions(body, this.lines, this.used)])];
    const known = named.filter((id) => this.asset(id));
    const where = containerIn(raw);
    if (!action) return known.length ? [this.still('This step is written out below; the picture shows its ingredients.', known, where ?? undefined)] : [];
    const sheet = known.find((id) => this.asset(id)!.form === 'sheet');
    if (sheet) this.sheet = sheet;
    const fill = known.filter((id) => this.asset(id)!.form !== 'sheet');

    switch (action) {
      case 'preheat': {
        const deg = raw.match(/(\d{3})°F/);
        return [this.scene('preheat', 'tray', [], deg ? { readout: `${deg[1]}°F` } : {})];
      }
      case 'slice':
      case 'dice':
      case 'chop': {
        const cuttable = known.filter((id) => this.asset(id)!.cut && this.stateOf(id) === 'whole').slice(0, 3);
        if (!cuttable.length || /\bcut (in half|into (wedges|\d+ squares))|slice in half\b/.test(text))
          return [this.still('Cutting the finished dish isn’t animated; follow the written step.', known.slice(0, 2), this.current ?? 'plate')];
        const cut: Scene['cut'] = /stick|strip/.test(text) ? 'sticks' : /wedge/.test(text) ? 'wedges' : /split|half|halve/.test(text) ? 'halves' : 'rounds';
        return cuttable.map((id) => {
          const to: StateId = action === 'slice' ? (cut === 'halves' ? 'halved' : 'sliced') : action === 'dice' ? 'diced' : 'chopped';
          const s = this.scene(action, 'board', [id], { to, ...(action === 'slice' ? { cut } : {}) });
          this.state.set(id, to);
          this.put('plate', [id]);
          return s;
        });
      }
      case 'grate':
        return known.slice(0, 1).map((id) => {
          const s = this.scene('grate', 'board', [id], { to: 'grated' });
          this.state.set(id, 'grated');
          return s;
        });
      case 'crack': {
        const c: ContainerId = where === 'pan' || (this.current && HOT.has(this.current)) ? 'pan' : 'bowl';
        const s = this.scene('crack', c, known.filter((id) => id === 'egg'), { to: 'cracked' });
        this.state.set('egg', 'cracked');
        this.put(c, ['egg'], 'cracked');
        return [s];
      }
      case 'mash': {
        const main = known.filter((id) => this.asset(id)!.mash).slice(0, 1);
        const extra = known.filter((id) => !main.includes(id) && this.asset(id)!.form !== 'sheet' && this.asset(id)!.form !== 'produce');
        if (!main.length) return [this.still('Mashing this isn’t animated yet; follow the written step.', known)];
        const c: ContainerId = this.current === 'pan' && this.vessel('pan').contents.some((x) => main.includes(x.ingredientId)) ? 'pan' : 'bowl';
        if (c === 'bowl' && this.vessels.get('bowl')?.mixed && !this.vessel('bowl').contents.some((x) => main.includes(x.ingredientId))) this.setAside('bowl');
        this.put(c, extra);
        const s = this.scene('mash', c, main, { to: 'mashed' });
        main.forEach((id) => this.state.set(id, 'mashed'));
        this.put(c, main, 'mashed');
        return [s];
      }
      case 'whisk':
      case 'stir':
        return this.mixing(action, text, fill, where);
      case 'blend': {
        this.put('blender', fill);
        const s = this.scene('blend', 'blender', fill);
        this.vessel('blender').mixed = true;
        fill.forEach((id) => this.state.set(id, 'mixed'));
        return [s];
      }
      case 'cook':
        return this.cooking(text, known, where);
      case 'simmer': {
        const c: ContainerId = where === 'pan' || this.current === 'pan' ? 'pan' : 'pot';
        this.move(c);
        this.put(c, fill);
        const s = this.scene('simmer', c, fill);
        this.vessel(c).mixed = true;
        return [s];
      }
      case 'bake': {
        const c = this.bakeware(where);
        this.move(c, known);
        this.put(c, known);
        const s = this.scene('bake', c, known, { to: undefined });
        const v = this.vessel(c);
        v.contents = v.contents.map((x) => ({ ...x, state: 'cooked' as StateId }));
        known.forEach((id) => this.state.set(id, 'cooked'));
        return [{ ...s, items: s.items.map((i) => ({ ...i, to: 'cooked' as StateId })) }];
      }
      case 'microwave': {
        const c: ContainerId = where === 'mug' || this.current === 'mug' ? 'mug' : where === 'dish' ? 'dish' : sheet ? 'plate' : 'bowl';
        const here = this.current ? this.vessel(this.current).contents : [];
        const continuing = !known.length || known.every((id) => here.some((x) => x.ingredientId === id)) || (where !== null && where === this.current);
        if (continuing && this.current && this.current !== c && MIXING.has(this.current)) this.move(c);
        else if (!continuing && this.vessel(c).contents.length) this.setAside(c);
        this.put(c, known);
        const melts = known.filter((id) => this.asset(id)!.melt);
        const s = this.scene('microwave', c, known, melts.length ? { to: 'melted' } : {});
        melts.forEach((id) => this.state.set(id, 'melted'));
        if (melts.length) this.put(c, melts, 'melted');
        return [s];
      }
      case 'toast': {
        if (!sheet) return [this.still('This step is written out below.', known)];
        const s = this.scene('toast', 'plate', [sheet], { to: 'cooked' });
        this.state.set(sheet, 'cooked');
        this.put('plate', [sheet]);
        return [s];
      }
      case 'chill': {
        const c: ContainerId = where ?? (this.current && ['bowl', 'tray', 'jar', 'dish', 'plate', 'mug'].includes(this.current) ? this.current : 'bowl');
        if (this.current && this.current !== c) this.move(c);
        this.put(c, fill);
        return [this.scene('chill', c, fill)];
      }
      case 'drain': {
        const inPot = this.current === 'pot' ? this.vessel('pot').contents.map((x) => x.ingredientId) : [];
        const ids = known.length ? known : inPot;
        if (!ids.length) return [this.still('Draining isn’t shown here; follow the written step.', [])];
        const s = this.scene('drain', this.current === 'pot' ? 'pot' : 'bowl', ids.slice(0, 2));
        if (this.current === 'pot') this.setAside('pot');
        return [s];
      }
      case 'wrap': {
        if (this.current && MIXING.has(this.current) && /pile|fill/.test(text)) this.move('plate');
        const s = this.sheet ?? this.recipeSheet();
        if (!s) return [this.still('Rolling this isn’t animated yet; follow the written step.', known)];
        this.put('plate', [s, ...fill]);
        return [this.scene('wrap', 'plate', [s], /^fold\b/.test(text) || /fold the tortilla/.test(text) ? { cut: 'halves' } : {})];
      }
      case 'dip': {
        const bowlHas = this.current === 'bowl' ? this.vessel('bowl').contents : [];
        const dipper = known.find((id) => ['produce', 'protein'].includes(this.asset(id)!.form) && !bowlHas.some((x) => x.ingredientId === id));
        const into = known.filter((id) => id !== dipper);
        if (!dipper || (!into.length && !bowlHas.length)) return [this.still('This step is written out below.', known)];
        if (into.length) {
          this.vessels.set('bowl', { contents: [], mixed: true });
          this.put('bowl', into);
        }
        const s = this.scene('dip', 'bowl', [dipper]);
        this.put('tray', [dipper, ...this.vessel('bowl').contents.map((x) => x.ingredientId).filter((id) => id === 'dark-chocolate')]);
        return [s];
      }
      case 'spread':
        return this.spreading(text, fill, where);
      case 'sprinkle':
      case 'pour':
      case 'add':
        return this.adding(action, text, known, where);
      case 'transfer':
        return this.serving(text, known, where);
      case 'flip': {
        const v = this.vessel('pan');
        if (!v.contents.length) return [this.still('Flipping isn’t shown here; follow the written step.', known)];
        return [this.scene('flip', 'pan', [])];
      }
      case 'rest': {
        const c = where ?? this.current ?? 'plate';
        const s = this.scene('rest', c, []);
        if (/set aside/.test(text) && this.current === 'pan') this.setAside('pan');
        return [s];
      }
      case 'still':
        return this.handwork(text, known, where);
    }
  }

  private recipeSheet(): string | null {
    return this.lines.find((l) => this.asset(l.ingredientId)?.form === 'sheet')?.ingredientId ?? null;
  }
  /** Moves what's in the current vessel to another one (batter into a pan, vegetables onto a tray). */
  private move(to: ContainerId, keep: string[] = []) {
    const from = this.current;
    if (!from || from === to || from === 'board') return;
    const v = this.vessel(from);
    if (!v.contents.length || (from === 'plate' && keep.length)) return;
    const target = this.vessel(to);
    for (const c of v.contents) if (!target.contents.some((x) => x.ingredientId === c.ingredientId)) target.contents.push(c);
    target.mixed = v.mixed || target.mixed;
    this.vessels.set(from, { contents: [], mixed: false });
    this.current = to;
  }
  private bakeware(where: ContainerId | null): ContainerId {
    if (where === 'dish' || where === 'muffin' || where === 'tray') return where;
    if (this.current === 'dish' || this.current === 'muffin' || this.current === 'tray') return this.current;
    if (['brownie', 'quick-bread', 'crisp', 'baked-fruit'].includes(this.recipe.kind)) return 'dish';
    return 'tray';
  }

  private mixing(action: 'stir' | 'whisk', text: string, fill: string[], where: ContainerId | null): Scene[] {
    const intoExisting = /^(stir|mix|fold|whisk|beat) in\b|^toss in\b|\binto the (dry|cold|batter|bowl|pan)\b/.test(text) || /^(stir|toss) (gently|until|to|with)\b/.test(text);
    const fresh = fill.filter((id) => !this.current || !this.vessel(this.current).contents.some((c) => c.ingredientId === id));
    let c: ContainerId;
    if (where && where !== 'plate' && where !== 'muffin' && where !== 'blender') c = where;
    else if (this.current && MIXING.has(this.current) && (intoExisting || fresh.length < fill.length || !fill.length)) c = this.current;
    else if (this.current && (this.current === 'tray' || this.current === 'dish') && (intoExisting || !fill.length)) c = this.current;
    else c = 'bowl';
    // "Whisk the dressing" starts a new bowl; "stir in the spinach" joins what's already there.
    const startsNew = c === 'bowl' && !intoExisting && fill.length >= 2 && fresh.length === fill.length && !/^toss the (pasta|noodles)|^add|^beat in/.test(text);
    if (startsNew && this.vessel('bowl').contents.length) this.setAside('bowl');
    // "Stir [the wet mix] into the dry ingredients": the dry bowl comes back and the wet mix is poured in.
    if (/^stir into the dry/.test(text) && this.vessel('bowl').contents.length) {
      const wet = this.vessel('bowl').contents.map((x) => x.ingredientId);
      this.vessels.set('bowl', { contents: [], mixed: false });
      if (this.holding(fill) === 'bowl') {
        const pourable = wet.filter((id) => ['liquid', 'egg'].includes(this.asset(id)!.form));
        const out = pourable.length ? [this.scene('pour', 'bowl', pourable, { tool: null })] : [];
        this.put('bowl', wet);
        out.push(this.scene('stir', 'bowl', fill, { tool: 'spoon', mixed: false }));
        this.vessel('bowl').mixed = true;
        return out;
      }
    }
    // "Toss with the olive oil" talks about the main ingredient without naming it.
    if (/^toss with\b/.test(text) && !this.vessel(c).contents.length) {
      const main = this.lines.find((l) => !l.optional && !this.used.has(l.ingredientId) && this.asset(l.ingredientId) && !fill.includes(l.ingredientId));
      if (main) this.put(c, [main.ingredientId]);
    }
    const scenes: Scene[] = [];
    const had = this.vessel(c).contents.length > 0;
    const newOnes = fill.filter((id) => !this.vessel(c).contents.some((x) => x.ingredientId === id));
    if (had && newOnes.length) scenes.push(...this.drop(c, newOnes));
    else if (newOnes.length) this.put(c, newOnes);
    // Eggs still in their shells are cracked in first.
    if (fill.includes('egg') && this.stateOf('egg') === 'whole' && this.asset('egg')) {
      const bowl: ContainerId = c === 'pan' ? 'pan' : 'bowl';
      if (c === 'bowl' || c === 'pan') scenes.unshift({ ...this.scene('crack', bowl, ['egg'], { to: 'cracked' }) });
      this.state.set('egg', 'cracked');
      this.put(c, ['egg'], 'cracked');
    }
    const tool: ToolId = action === 'whisk' ? 'whisk' : 'spoon';
    const usable: ActionId = action === 'whisk' && !['bowl', 'pan', 'pot'].includes(c) ? 'stir' : action;
    const s = this.scene(usable, c, fill, { tool: usable === 'stir' ? 'spoon' : tool });
    scenes.push(s);
    const v = this.vessel(c);
    v.mixed = true;
    for (const id of fill) if (['liquid', 'powder', 'paste', 'egg'].includes(this.asset(id)!.form) || id === 'butter') this.state.set(id, 'mixed');
    v.contents = v.contents.map((x) => (['butter', 'egg'].includes(x.ingredientId) && this.stateOf(x.ingredientId) === 'mixed' ? { ...x, state: 'mixed' as StateId } : x));
    this.current = c;
    return scenes;
  }

  /** Puts ingredients into a container in the order they're named, choosing pour / sprinkle / add by what they are. */
  private drop(c: ContainerId, ids: string[]): Scene[] {
    const kind = (id: string): ActionId => {
      const x = this.asset(id)!;
      if ((x.form === 'liquid' && x.art !== 'can') || (id === 'egg' && ['cracked', 'mixed'].includes(this.stateOf('egg')))) return 'pour';
      return x.form === 'powder' && c !== 'blender' ? 'sprinkle' : 'add';
    };
    const groups: { action: ActionId; ids: string[] }[] = [];
    for (const id of ids) {
      const action = kind(id);
      const last = groups.at(-1);
      // Short lists ("lime juice, salt, tomato") still group by kind so one step never becomes five scenes.
      const same = last?.action === action ? last : groups.length >= 3 ? groups.find((g) => g.action === action) : undefined;
      if (same) same.ids.push(id);
      else groups.push({ action, ids: [id] });
    }
    return groups.map((g) => {
      const s = this.scene(g.action, c, g.ids, { tool: null });
      this.put(c, g.ids);
      return s;
    });
  }

  private cooking(text: string, known: string[], where: ContainerId | null): Scene[] {
    const inMicrowave = /microwave/.test(text) || (/\bwarm\b/.test(text) && !/pan|skillet|pot\b|\boil\b/.test(text) && this.recipe.equipment.includes('microwave'));
    if (inMicrowave) {
      const c: ContainerId = known.some((id) => this.asset(id)!.form === 'sheet') ? 'plate' : 'bowl';
      if (this.vessel(c).contents.length && !known.every((id) => this.vessel(c).contents.some((x) => x.ingredientId === id))) this.setAside(c);
      this.put(c, known);
      const melts = known.filter((id) => this.asset(id)!.melt);
      const s = this.scene('microwave', c, known, melts.length ? { to: 'melted' } : {});
      melts.forEach((id) => this.state.set(id, 'melted'));
      if (melts.length) this.put(c, melts, 'melted');
      return [s];
    }
    if (!this.recipe.equipment.includes('stovetop')) return [this.still('This step is written out below.', known)];
    const boiled = known.filter((id) => BOILED.has(id));
    if (/^(meanwhile, )?cook (the )?(pasta|macaroni|spaghetti|quinoa|whole-wheat)/.test(text) && boiled.length) {
      this.vessels.set('pot', { contents: [], mixed: false });
      const all = /\badding\b/.test(text) ? known : boiled;
      this.put('pot', all);
      const s = this.scene('simmer', 'pot', all, { to: 'cooked' });
      all.forEach((id) => this.state.set(id, 'cooked'));
      this.put('pot', all, 'cooked');
      return [s];
    }
    const inPot = where === 'pot' || (where !== 'pan' && this.current === 'pot' && !this.vessel('pot').contents.some((x) => BOILED.has(x.ingredientId)));
    const c: ContainerId = inPot || (['soup', 'chili', 'curry'].includes(this.recipe.kind) && where !== 'pan') ? 'pot' : 'pan';
    const scenes: Scene[] = [];
    // Mixed batter or shaped patties move from the bowl to the pan.
    if (/\b(dry|clean) (pan|skillet)\b/.test(text) && this.sheet && this.current !== 'plate') this.setAside('pan');
    if (/portions/.test(text)) {
      const batter = (['bowl', 'blender'] as ContainerId[]).find((x) => this.vessel(x).mixed && this.vessel(x).contents.length);
      if (batter) {
        this.vessels.set(c, this.vessel(batter));
        this.vessels.set(batter, { contents: [], mixed: false });
        this.current = c;
      }
    } else if (this.current === 'bowl' && (/\bpatt|greased|^cook in\b/.test(text) || !known.length)) this.move(c);
    else if (this.current === 'plate' && this.sheet && !known.length) this.move(c);
    const egg = known.includes('egg') && this.stateOf('egg') === 'whole';
    if (egg && c === 'pan') {
      this.put(c, known.filter((id) => id !== 'egg'));
      scenes.push(this.scene('crack', 'pan', ['egg'], { to: 'cracked' }));
      this.state.set('egg', 'cracked');
      this.put('pan', ['egg'], 'cracked');
    }
    this.put(c, known.filter((id) => !(egg && id === 'egg')));
    const melts = known.filter((id) => this.asset(id)!.melt);
    // Beaten eggs set into curds; whole cracked eggs stay whole.
    if (known.includes('egg') && this.stateOf('egg') === 'mixed') this.vessel(c).mixed = true;
    const s = this.scene('cook', c, known, { tool: /wilt|soften|stir|scramble|brown|fry|until they burst/.test(text) ? 'spatula' : null });
    scenes.push({ ...s, items: s.items.map((i) => (s.action === 'cook' ? { ...i, to: (melts.includes(i.ingredientId) ? 'melted' : 'cooked') as StateId } : i)) });
    for (const id of known) this.state.set(id, melts.includes(id) ? 'melted' : 'cooked');
    const v = this.vessel(c);
    v.contents = v.contents.map((x) => ({ ...x, state: this.asset(x.ingredientId)?.melt ? x.state : ('cooked' as StateId) }));
    // "5 minutes a side" means it's turned over halfway.
    if (c === 'pan' && /\b(a|per) side\b/.test(text)) scenes.push(this.scene('flip', 'pan', []));
    return scenes;
  }

  private spreading(text: string, fill: string[], where: ContainerId | null): Scene[] {
    const pastes = fill.filter((id) => ['paste'].includes(this.asset(id)!.form) || this.stateOf(id) === 'mashed');
    const oils = fill.filter((id) => this.asset(id)!.form === 'liquid');
    const others = fill.filter((id) => !pastes.includes(id) && !oils.includes(id));
    const sheet = this.sheet ?? this.recipeSheet();
    const pronoun = /^spread (it|over|the|about)\b/.test(text);
    if (/^spread (out|on a plate|them on)/.test(text) || (/\bspread (out|on)\b/.test(text) && !pastes.length && /tray|layer|plate/.test(text) && !sheet)) {
      this.move('tray');
      this.put('tray', fill);
      return [this.scene('transfer', 'tray', [], { tool: 'spoon' })];
    }
    // Yogurt spread on a tray.
    if (where === 'tray' && (pastes.length || (this.current === 'bowl' && this.vessel('bowl').contents.length))) {
      this.move('tray');
      this.put('tray', pastes);
      const base = this.vessel('tray').contents.find((x) => this.asset(x.ingredientId)?.form === 'paste');
      if (base) return [this.scene('spread', 'tray', [base.ingredientId], { tool: 'spoon' })];
    }
    if (oils.length && !pastes.length) {
      const c: ContainerId = where ?? (this.current === 'tray' ? 'tray' : sheet ? 'tray' : 'plate');
      if (sheet) this.put(c, [sheet]);
      const s = this.scene('pour', c, oils, { tool: 'spoon' });
      this.put(c, fill);
      return [s];
    }
    if (!sheet) return [this.still('This step is written out below; the picture shows its ingredients.', fill)];
    const top = pastes[0] ?? (pronoun && this.current === 'bowl' ? this.vessel('bowl').contents.find((x) => x.state === 'mashed' || this.asset(x.ingredientId)?.form === 'paste')?.ingredientId : undefined);
    const c: ContainerId = this.current === 'tray' && this.vessel('tray').contents.some((x) => x.ingredientId === sheet) ? 'tray' : 'plate';
    if (!top) {
      this.put(c, [sheet, ...fill]);
      return others.length ? [this.scene('add', c, others, { tool: null })] : [this.still('This step is written out below.', [sheet])];
    }
    this.put(c, [sheet]);
    const s = this.scene('spread', c, [top], /\bhalf of\b/.test(text) ? { cut: 'halves' } : {});
    this.put(c, [top]);
    const scenes = [s];
    if (others.length) scenes.push(...this.drop(c, others));
    return scenes;
  }

  private adding(action: 'sprinkle' | 'pour' | 'add', text: string, known: string[], where: ContainerId | null): Scene[] {
    let ids = known.filter((id) => this.asset(id)!.form !== 'sheet' || action === 'add');
    // "Pour over the vegetables", "scatter the topping over the fruit": what follows "over" is where it goes.
    const over = text.match(/\bover the (?!rest|the)([a-z ,]+)/);
    if (over && action !== 'add') {
      const targets = findMentions(over[1]!, this.lines).map((m) => m.id).concat(groupMentions(over[1]!, this.lines, this.used));
      const own = ids.filter((id) => !targets.includes(id));
      // "Scatter over the spinach" adds the spinach; "pour over the vegetables" means onto vegetables already set out.
      if (targets.length && !own.length && targets.every((id) => this.used.has(id))) {
        const from = this.current;
        const source = from ? this.vessel(from).contents.map((x) => x.ingredientId).filter((id) => !targets.includes(id)) : [];
        const wasMixed = from ? this.vessel(from).mixed : false;
        if (from) this.vessels.set(from, { contents: [], mixed: false });
        const to = this.holding(targets);
        if (!to || !source.length) return [this.still('This step is written out below; the picture shows its ingredients.', targets)];
        const moving = action === 'pour' ? source.filter((id) => ['liquid', 'egg'].includes(this.asset(id)!.form)) : source;
        const s = moving.length ? this.scene(action, to, moving, { tool: null, mixed: wasMixed }) : this.still('This step is written out below.', source);
        this.put(to, source);
        return [s];
      }
      if (own.length) ids = own;
    }
    let c: ContainerId | null = where;
    if (!c) c = this.current && this.current !== 'board' ? this.current : null;
    const sheet = this.sheet;
    if (/^top with|^finish|^season|^top\b/.test(text) && this.current === 'tray' && sheet) c = 'tray';
    // "Add the rest of the oil" after the eggs went onto a plate means the pan.
    if (c === 'plate' && !where && !sheet && this.recipe.equipment.includes('stovetop') && ids.some((id) => /oil$/.test(id))) c = 'pan';
    if (!c || c === 'blender') c = sheet ? 'plate' : ['stovetop'].some((e) => this.recipe.equipment.includes(e as never)) ? 'pan' : 'bowl';
    if (sheet && c === 'plate') this.put('plate', [sheet]);
    if (!ids.length) {
      if (/season|taste/.test(text)) return [this.still('Season a little at a time and taste; the picture shows the dish so far.', [], c)];
      return [this.still('This step is written out below.', [], c)];
    }
    if (action === 'pour' && ids.every((id) => this.asset(id)!.form === 'liquid' || id === 'egg')) {
      // Squeezing or drizzling several things, or pouring beaten eggs over what's in the pan.
      if (where && this.current && this.current !== where && HOT.has(where)) this.current = where;
      const s = this.scene('pour', c, ids, { tool: null });
      this.put(c, ids);
      return [s];
    }
    if (action === 'add' && ids.some((id) => id === 'egg') && this.stateOf('egg') === 'whole') {
      this.put(c, ids.filter((i) => i !== 'egg'));
      return [...this.drop(c, ids.filter((i) => i !== 'egg')), this.scene('crack', c === 'pan' ? 'pan' : 'bowl', ['egg'], { to: 'cracked' })];
    }
    if (action === 'sprinkle') {
      const big = ids.filter((id) => ['egg', 'protein'].includes(this.asset(id)!.form));
      const small = ids.filter((id) => !big.includes(id) && this.asset(id)!.form !== 'liquid' && this.asset(id)!.form !== 'paste');
      const wet = ids.filter((id) => !small.includes(id) && !big.includes(id));
      const scenes: Scene[] = [];
      if (big.length) scenes.push(this.scene('add', c, big, { tool: null }));
      this.put(c, big);
      if (small.length && c !== 'board') scenes.push(this.scene('sprinkle', c, small, { tool: null }));
      this.put(c, small);
      const liquids = wet.filter((id) => this.asset(id)!.form === 'liquid');
      const pastes = wet.filter((id) => !liquids.includes(id));
      if (pastes.length) scenes.push(this.scene('add', c, pastes, { tool: null }));
      if (liquids.length) scenes.push(this.scene('pour', c, liquids, { tool: null }));
      this.put(c, wet);
      return scenes;
    }
    return this.drop(c, ids);
  }

  private serving(text: string, known: string[], where: ContainerId | null): Scene[] {
    const sheet = known.find((id) => this.asset(id)!.form === 'sheet') ?? (/^(fill|pile|layer)/.test(text) ? this.sheet ?? this.recipeSheet() : null);
    const fill = known.filter((id) => id !== sheet);
    if (/^(fill|pile|layer|divide)/.test(text)) {
      const c: ContainerId = where === 'muffin' ? 'muffin' : where === 'jar' ? 'jar' : /bowls/.test(text) ? 'bowl' : 'plate';
      // "Pile onto tortillas", "divide the filling": what was mixed goes along with anything named.
      if (c === 'plate' && this.current && MIXING.has(this.current) && /^pile|\bfilling\b/.test(text)) {
        const made = this.vessel(this.current).contents.map((x) => x.ingredientId).filter((id) => ['bits', 'produce', 'leaf', 'protein'].includes(this.asset(id)!.form));
        for (const id of made.reverse()) if (!fill.includes(id)) fill.unshift(id);
      }
      const base = sheet ?? (/\bfilling\b/.test(text) ? this.sheet : null);
      if (base) this.put(c, [base]);
      if (fill.length) {
        const s = this.scene('add', c, fill, { tool: null });
        this.put(c, fill);
        return [s];
      }
      return [this.still('This step is written out below.', sheet ? [sheet] : [], c)];
    }
    // "Scoop the flesh into a bowl": what's on the board goes into the bowl.
    if (/^(scoop|spoon) the flesh/.test(text) && where && this.current && this.current !== where) {
      this.move(where);
      return this.vessel(where).contents.length ? [this.scene('transfer', where, [])] : [this.still('This step is written out below.', [], where)];
    }
    if (/^(scoop|drop|spoon)/.test(text) && (where === 'tray' || /mounds|tablespoons onto/.test(text))) {
      const from = this.current;
      const contents = from ? this.vessel(from).contents : [];
      if (contents.length) {
        this.move('tray');
        this.vessel('tray').mixed = true;
        return [this.scene('transfer', 'tray', [], { mixed: true })];
      }
    }
    if (/^spoon the/.test(text) && fill.length) {
      const c: ContainerId = where ?? 'bowl';
      const s = this.scene('transfer', c, fill);
      this.put(c, fill);
      return [s];
    }
    if (/^spoon over|^tip\b/.test(text)) {
      const c = where ?? this.current ?? 'plate';
      if (fill.length) return this.drop(c, fill);
      if (where && (where === 'plate' || where === 'bowl')) {
        if (where !== this.current) this.move(where);
        return this.vessel(where).contents.length ? [this.scene('transfer', where, [])] : [this.still('This step is written out below.', [], where)];
      }
      return [this.still('This step is written out below; the picture shows the dish so far.', [], c)];
    }
    // Serve: what's been made, plus what it's served with, on a plate.
    const made = this.current && this.current !== 'plate' ? this.vessel(this.current).contents.map((x) => x.ingredientId) : [];
    const mixed = this.current ? this.vessel(this.current).mixed : false;
    if (this.current && this.current !== 'plate' && made.length) this.move('plate');
    if (sheet) this.put('plate', [sheet]);
    this.put('plate', fill);
    if (!this.vessel('plate').contents.length) return [this.still('This step is written out below.', known, 'plate')];
    return [this.scene('transfer', 'plate', fill, { mixed })];
  }

  /** Steps done with your hands: shown as a picture of the food, not a pretend animation. */
  private handwork(text: string, known: string[], where: ContainerId | null): Scene[] {
    const c: ContainerId = where ?? (/massage|rub\b/.test(text) || (this.current === 'blender' && known.length) ? 'bowl' : this.current) ?? (known.length ? 'bowl' : 'plate');
    if (c === 'bowl' && /massage|rub\b/.test(text) && this.vessel('bowl').contents.length) this.setAside('bowl');
    if (known.length) this.put(c === 'board' ? 'bowl' : c, known);
    const why = /roll into|shape|press|flatten|crumble|rub|massage/.test(text)
      ? 'This part is done with clean hands, so it’s shown as a picture instead of an animation.'
      : 'This step is simple enough to read; the picture shows what you’re working with.';
    return [this.still(why, known, c === 'board' ? 'bowl' : c)];
  }
}

// ---------- Preparation steps from the ingredient list ----------

interface PrepJob {
  kind: 'slice' | 'dice' | 'chop' | 'grate' | 'mash' | 'drain' | 'melt' | 'crack';
  cut?: Scene['cut'];
  text: (name: string, amount: string) => string;
}

const PURE_CUT = /^(cut|slice|thinly slice|dice|chop|finely chop|mince|grate|peel|shred|trim)\b/i;
const OTHER_WORK = /\b(boil|cook|serve|add|stir|mix|put|place|toss|heat|bake|fry|simmer|set|spread|roll|pour|whisk|mash|blend|squeeze|keep|save)\b/i;

function prepJobs(line: IngredientLine, recipeText: string): PrepJob[] {
  const note = (line.note ?? '').toLowerCase();
  const ready = /\bcooked\b|thawed|shelled|air-popped|frozen/.test(note);
  const a = assetFor(line.ingredientId);
  const jobs: PrepJob[] = [];
  if (/drained|rinsed/.test(note) && !/squeezed/.test(note)) jobs.push({ kind: 'drain', text: (n) => `${/rinsed/.test(note) ? (/drained/.test(note) ? `Drain and rinse the ${n}` : `Rinse the ${n}`) : `Drain the ${n}`}${/very dry|patted dry/.test(note) ? ', then pat dry with a clean towel' : ''}.` });
  if (!a) return jobs;
  if (a.cut && !(ready && line.ingredientId === 'mango')) {
    if (/matchstick|stick/.test(note)) jobs.push({ kind: 'slice', cut: 'sticks', text: (n) => `Cut the ${n} into ${/matchstick/.test(note) ? 'matchsticks (very thin sticks)' : 'sticks'}.` });
    else if (/strips/.test(note)) jobs.push({ kind: 'slice', cut: 'sticks', text: (n) => `Cut the ${n} into strips.` });
    else if (/wedges/.test(note)) jobs.push({ kind: 'slice', cut: 'wedges', text: (n) => `Cut the ${n} into wedges.` });
    else if (/chunks/.test(note)) jobs.push({ kind: 'dice', text: (n) => `Cut the ${n} into chunks.` });
    else if (/cubed/.test(note)) jobs.push({ kind: 'dice', text: (n) => `${/pressed/.test(note) ? `Press the ${n} in a clean towel to squeeze out water, then cut it into cubes.` : `Cut the ${n} into cubes.`}` });
    else if (/diced/.test(note)) jobs.push({ kind: 'dice', text: (n) => `Dice the ${n} into small cubes${/small/.test(note) ? ', as small as you can' : ''}.` });
    else if (/minced|finely chopped/.test(note)) jobs.push({ kind: 'chop', text: (n) => `${/minced/.test(note) ? `Mince the ${n} (chop it into tiny pieces)` : `Finely chop the ${n}`}.` });
    else if (/chopped/.test(note)) jobs.push({ kind: 'chop', text: (n) => `Chop the ${n}.` });
    else if (/halved/.test(note)) jobs.push({ kind: 'slice', cut: 'halves', text: (n) => `Cut the ${n} in half${/cored/.test(note) ? ' and take out the core' : ''}.` });
    else if (/sliced/.test(note)) jobs.push({ kind: 'slice', cut: line.ingredientId === 'red-bell-pepper' || line.ingredientId === 'onion' || a.form === 'protein' ? 'sticks' : 'rounds', text: (n) => `${/thinly/.test(note) ? `Thinly slice the ${n}` : `Slice the ${n}`}${/frozen/.test(note) ? ' and freeze the slices until hard (do this a few hours ahead)' : ''}.` });
    else if (/florets/.test(note)) jobs.push({ kind: 'slice', cut: 'chunks', text: (n) => `Cut the ${n} into ${/small/.test(note) ? 'small ' : ''}florets (little trees).` });
    else if (/trimmed/.test(note)) jobs.push({ kind: 'slice', cut: 'chunks', text: (n) => `Trim the ends off the ${n}.` });
  }
  if (a.grate && /grated|shredded/.test(note) && !jobs.length) jobs.push({ kind: 'grate', text: (n) => `Grate the ${n}${/squeezed dry/.test(note) ? ', then squeeze out the water with your hands' : ''}.` });
  else if (/shredded/.test(note) && a.form === 'leaf') jobs.push({ kind: 'chop', text: (n) => `Shred the ${n} (slice it into thin ribbons).` });
  if (/mashed/.test(note) && a.mash) jobs.push({ kind: 'mash', text: (n) => `Mash the ${n}${/lightly/.test(note) ? ' lightly' : ''} with a fork.` });
  if (/melted/.test(note) && a.melt) jobs.push({ kind: 'melt', text: (n) => `Melt the ${n} in the microwave in 15-second bursts (or in a small pan over low heat).` });
  if (line.ingredientId === 'egg' && /\b(beaten|whisk|beat|stir|mix|blend|fold)\b/.test(`${note} ${recipeText}`) && !/crack an egg|fry the egg/.test(recipeText)) {
    const n = line.amount > 1 ? 'eggs' : 'egg';
    jobs.push({ kind: 'crack', text: (_n, amount) => `Crack ${amount} ${n} into a small bowl and beat with a fork. (A separate bowl makes it easy to fish out any shell.)` });
  }
  return jobs;
}

// ---------- Equipment ----------

const TOOL_LABEL: Record<ToolId, string> = { knife: 'Kitchen knife', fork: 'Fork', spoon: 'Mixing spoon', whisk: 'Whisk', spatula: 'Spatula', 'butter-knife': 'Butter knife', grater: 'Grater', 'measuring-cup': 'Measuring cups', 'measuring-spoon': 'Measuring spoons', colander: 'Strainer' };
const CONTAINER_LABEL: Partial<Record<ContainerId, string>> = { board: 'Cutting board', bowl: 'Mixing bowl', pan: 'Frying pan', pot: 'Saucepan', tray: 'Baking tray', dish: 'Baking dish or pan', muffin: 'Muffin tin', plate: 'Plate', jar: 'Jar or glass', mug: 'Large mug', blender: 'Blender' };
const APPLIANCE_LABEL: Record<string, string> = { oven: 'Oven', stovetop: 'Stove', microwave: 'Microwave', blender: 'Blender', freezer: 'Freezer', fridge: 'Fridge', toaster: 'Toaster' };

function equipmentFor(recipe: Recipe, extra: string[], steps: CookStep[], lines: IngredientLine[]): CookingGuide['equipment'] {
  const out = new Map<string, string>();
  for (const e of [...recipe.equipment, ...extra]) out.set(e, APPLIANCE_LABEL[e] ?? e);
  if (lines.some((l) => ['cup', 'tbsp', 'tsp'].includes(l.unit))) out.set('measuring', 'Measuring cups and spoons');
  for (const s of steps)
    for (const sc of s.scenes) {
      if (sc.action === 'preheat') continue;
      if (sc.tool) out.set(sc.tool, TOOL_LABEL[sc.tool]);
      const label = CONTAINER_LABEL[sc.container];
      if (label) out.set(sc.container, label);
    }
  return [...out].map(([id, label]) => ({ id, label }));
}

// ---------- Steps ----------

function safetyFor(text: string, scenes: Scene[], ids: string[], lines: IngredientLine[], hot: boolean): SafetyNote[] {
  const kinds = new Set<SafetyNote['kind']>();
  const t = text.toLowerCase();
  for (const s of scenes) {
    if (['slice', 'dice', 'chop'].includes(s.action)) kinds.add('knife');
    if (s.action === 'grate') kinds.add('grater');
    if (['cook', 'flip'].includes(s.action)) kinds.add('stove');
    if (s.action === 'simmer') kinds.add('boiling');
    if (['bake', 'preheat'].includes(s.action)) kinds.add('oven');
    if (s.action === 'blend') kinds.add('blender');
    if (s.action === 'microwave') kinds.add('microwave');
    if (s.action === 'crack') kinds.add('raw-egg');
    if (hot && ['add', 'pour', 'stir', 'sprinkle', 'transfer'].includes(s.action) && (s.container === 'pan' || s.container === 'pot')) kinds.add('stove');
  }
  if (/\b(cut|slice|chop|dice|split)\b/.test(t)) kinds.add('knife');
  if (/\bsimmer|\bboil|\bdrain\b/.test(t) && hot) kinds.add('boiling');
  if (/\broast|\bbake\b|\boven\b/.test(t)) kinds.add('oven');
  if (ids.some(isRawMeat)) kinds.add('raw-meat');
  if (ids.some((id) => lines.find((l) => l.ingredientId === id)?.unit === 'can')) if (/drain|rinse/.test(t)) kinds.add('can');
  if (kinds.has('boiling')) kinds.delete('stove');
  return [...kinds].map((k) => SAFETY[k]);
}

function scaled(lines: IngredientLine[], factor: number): IngredientLine[] {
  return factor === 1 ? lines : lines.map((l) => ({ ...l, amount: Math.round(l.amount * factor * 1000) / 1000 }));
}

/** Builds the complete cooking guide for a recipe version. Returns null for an unknown recipe. */
export function cookingGuide(recipeId: string, ruleIds: string[] = [], servings?: number, title?: string): CookingGuide | null {
  const recipe = RECIPE_BY_ID[recipeId];
  const card = cardFor(recipeId, ruleIds, title);
  if (!recipe || !card) return null;
  const want = servings && servings > 0 ? servings : recipe.servings;
  const factor = want / recipe.servings;
  const baseLines = resolvedLines(recipe, ruleIds);
  const lines = scaled(baseLines, factor);
  const originals = new Map(recipe.ingredients.map((l) => [l.ingredientId, l]));
  const stepTexts = card.steps.map((s) => scaleStepText(s, factor));
  const recipeText = stepTexts.join(' ').toLowerCase();
  const b = new SceneBuilder(recipe, lines);
  const steps: CookStep[] = [];
  const lineOf = new Map(lines.map((l) => [l.ingredientId, l]));
  let hot = false;

  const push = (phase: CookStep['phase'], text: string, scenes: Scene[], optional = false, only?: string[]) => {
    const ids = only ?? [...new Set([...findMentions(text, lines).map((m) => m.id), ...groupMentions(text, lines, new Set())])];
    const ingredients: StepIngredient[] = ids
      .map((id) => lineOf.get(id))
      .filter((l): l is IngredientLine => !!l)
      .map((l) => ({ ingredientId: l.ingredientId, name: friendlyName(l.ingredientId, l.amount, l.unit), amount: amountText(l), total: false, optional: !!l.optional }));
    if (scenes.some((s) => ['cook', 'simmer'].includes(s.action))) hot = true;
    const list = scenes.length ? scenes : [b.still('This step is written out below.', ids.filter((i) => assetFor(i)))];
    const n = steps.length + 1;
    const timer = phase === 'cook' ? timerFor(text) : undefined;
    const look = lookFor(text);
    steps.push({
      id: `${phase}-${n}`,
      phase,
      text,
      scenes: list,
      ingredients,
      ...(timer ? { timer } : {}),
      terms: termsIn(text).slice(0, 3),
      ...(look ? { lookFor: look } : {}),
      safety: safetyFor(text, list, ids, lines, hot),
      optional,
    });
  };

  // Preparation from the ingredient list, in list order.
  for (const l of lines) {
    const jobs = prepJobs(l, recipeText);
    const name = friendlyName(l.ingredientId, l.amount, l.unit);
    for (const j of jobs) {
      const text = j.text(name, formatAmount(l.amount));
      push('prep', l.optional ? `${text.replace(/\.$/, '')} (optional).` : text, b.prep(l.ingredientId, j.kind, j.cut), !!l.optional, [l.ingredientId]);
    }
  }
  // Cooking, in recipe order. A part that only cuts things the prep steps already cut is skipped, so a child
  // isn't asked to slice the same mushrooms twice.
  const prepped = new Set(steps.flatMap((s) => s.ingredients.map((i) => i.ingredientId)));
  const onlyCutting = (text: string) => {
    if (!PURE_CUT.test(text) || OTHER_WORK.test(text)) return false;
    const ids = findMentions(text, lines).map((m) => m.id);
    return ids.length > 0 && ids.every((id) => prepped.has(id));
  };
  for (const step of stepTexts)
    for (const part of splitStep(step)) {
      if (onlyCutting(part.text)) continue;
      push('cook', part.text, part.clauses.flatMap((c) => b.clause(c)).slice(0, 6));
    }

  // An amount that is used across several steps is shown as the recipe's total.
  const uses = new Map<string, number>();
  for (const s of steps) if (s.phase === 'cook') for (const i of s.ingredients) uses.set(i.ingredientId, (uses.get(i.ingredientId) ?? 0) + 1);
  for (const s of steps)
    for (const i of s.ingredients)
      i.total = s.phase === 'cook' && ((uses.get(i.ingredientId) ?? 0) > 1 || /\b(half|rest of|most of|remaining|some of|a few)\b/i.test(s.text)) && !/\bpinch\b/i.test(i.amount);

  const scaleNotes: string[] = [];
  if (factor !== 1) {
    scaleNotes.push(`Amounts are for ${formatAmount(want)} serving${want === 1 ? '' : 's'} (the recipe makes ${recipe.servings}). Cooking times can change with the amount, so go by the signs in each step.`);
    if (recipe.equipment.includes('oven') && ['brownie', 'quick-bread', 'crisp'].includes(recipe.kind)) scaleNotes.push('Pan size matters for this bake: use a pan that keeps the batter about as deep as the original.');
    if (lines.some((l) => l.ingredientId === 'egg' && l.amount % 1 > 0.1)) scaleNotes.push('For part of an egg, beat one egg and use that fraction of it.');
  }
  const animated = steps.filter((s) => s.scenes.every((x) => x.action !== 'still')).length;
  const still = steps.filter((s) => s.scenes.every((x) => x.action === 'still')).length;
  return {
    recipeId,
    ruleIds,
    title: card.title,
    minutes: card.minutes,
    servings: want,
    baseServings: recipe.servings,
    ...(recipe.servingNote ? { servingNote: recipe.servingNote } : {}),
    ingredients: lines.map((l, i) => {
      const o = originals.get(l.ingredientId);
      const base = baseLines[i]!;
      return { key: `${l.ingredientId}-${i}`, ingredientId: l.ingredientId, name: friendlyName(l.ingredientId, l.amount, l.unit), amount: amountText(l), ...(l.note ? { note: l.note } : {}), optional: !!l.optional, swapped: ruleIds.length > 0 && (!o || o.amount !== base.amount || o.unit !== base.unit) };
    }),
    equipment: equipmentFor(recipe, card.equipment.filter((e) => !recipe.equipment.includes(e as never)), steps, lines),
    steps,
    scaleNotes,
    tips: card.tips,
    coverage: { animated, partial: steps.length - animated - still, still, total: steps.length },
    adultSteps: steps.filter((s) => s.safety.some((x) => x.adult)).length,
  };
}
