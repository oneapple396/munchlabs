/**
 * Cooking-scene schema. A scene is plain data: which action happens, to which ingredients, with which tool,
 * in which container. The compiler (guide/) produces scenes from validated recipe text; the renderer
 * (render/) draws them. Nothing here is executable, and nothing comes straight from user input.
 */

export const ACTIONS = [
  'slice', 'dice', 'chop', 'grate', 'crack', 'pour', 'add', 'stir', 'whisk', 'mash', 'spread', 'sprinkle', 'flip', 'transfer',
  'cook', 'simmer', 'bake', 'preheat', 'microwave', 'toast', 'blend', 'chill', 'drain', 'wrap', 'dip', 'rest', 'still',
] as const;
export type ActionId = (typeof ACTIONS)[number];

export const STATES = ['whole', 'halved', 'peeled', 'sliced', 'diced', 'chopped', 'grated', 'mashed', 'cracked', 'melted', 'mixed', 'cooked'] as const;
export type StateId = (typeof STATES)[number];

export const CONTAINERS = ['board', 'bowl', 'pan', 'pot', 'tray', 'dish', 'muffin', 'plate', 'jar', 'mug', 'blender'] as const;
export type ContainerId = (typeof CONTAINERS)[number];

export const TOOLS = ['knife', 'fork', 'spoon', 'whisk', 'spatula', 'butter-knife', 'grater', 'measuring-cup', 'measuring-spoon', 'colander'] as const;
export type ToolId = (typeof TOOLS)[number];

/** One ingredient taking part in a scene. */
export interface SceneItem {
  ingredientId: string;
  from: StateId;
  to: StateId;
}

export interface Scene {
  action: ActionId;
  /** Ingredients this action is about: they must be named (or clearly implied) by the written step. */
  items: SceneItem[];
  /** What earlier steps already put in the container. */
  contents: { ingredientId: string; state: StateId }[];
  container: ContainerId;
  tool: ToolId | null;
  /** How mixed the contents already are (0 = separate, 1 = combined). */
  mixed: boolean;
  /** Shape the cut should end in, when it isn't a plain slice or dice. */
  cut?: 'rounds' | 'sticks' | 'wedges' | 'halves' | 'chunks';
  /** How many eggs are shown (1–4), from the recipe's amount. */
  eggs?: number;
  /** Number shown on an appliance (oven temperature), always taken from the step text. */
  readout?: string;
  durationMs: number;
  /** Why a still picture is shown instead of an animation (never pretends to demonstrate the step). */
  stillReason?: string;
}

export interface SafetyNote {
  kind: 'knife' | 'stove' | 'oven' | 'boiling' | 'raw-meat' | 'raw-egg' | 'blender' | 'microwave' | 'grater' | 'can';
  text: string;
  /** Younger or new cooks should have an adult do this or stand with them. */
  adult: boolean;
}

export interface StepIngredient {
  ingredientId: string;
  name: string;
  /** Scaled amount, e.g. "2 tbsp". */
  amount: string;
  /** True when the amount is for the whole recipe and this step may use only part of it. */
  total: boolean;
  optional: boolean;
}

export interface CookStep {
  id: string;
  phase: 'prep' | 'cook';
  text: string;
  scenes: Scene[];
  ingredients: StepIngredient[];
  timer?: { seconds: number; label: string };
  /** Cooking words used in this step, explained simply. */
  terms: { term: string; text: string }[];
  /** What to look for ("until golden at the edges"), quoted from the recipe. */
  lookFor?: string;
  safety: SafetyNote[];
  optional: boolean;
}

// ---------- Validation ----------

import { assetFor, canBe, type AssetDef } from '../assets/registry';

/** Which tools and containers each action can honestly be drawn with. */
export const ACTION_RULES: Record<ActionId, { tools: (ToolId | null)[]; containers: ContainerId[]; needsItem: boolean; accepts?: (a: AssetDef) => boolean; result?: StateId[] }> = {
  slice: { tools: ['knife'], containers: ['board'], needsItem: true, accepts: (a) => !!a.cut, result: ['sliced', 'halved'] },
  dice: { tools: ['knife'], containers: ['board'], needsItem: true, accepts: (a) => !!a.cut, result: ['diced'] },
  chop: { tools: ['knife'], containers: ['board'], needsItem: true, accepts: (a) => !!a.cut, result: ['chopped'] },
  grate: { tools: ['grater'], containers: ['board', 'plate'], needsItem: true, accepts: (a) => !!a.grate, result: ['grated'] },
  crack: { tools: [null], containers: ['bowl', 'pan'], needsItem: true, accepts: (a) => a.form === 'egg', result: ['cracked'] },
  pour: { tools: [null, 'measuring-cup', 'spoon'], containers: ['bowl', 'pan', 'pot', 'tray', 'dish', 'muffin', 'plate', 'jar', 'mug', 'blender'], needsItem: true, accepts: (a) => a.form === 'liquid' || a.form === 'egg' },
  add: { tools: [null, 'measuring-cup'], containers: ['bowl', 'pan', 'pot', 'tray', 'dish', 'muffin', 'plate', 'jar', 'mug', 'blender'], needsItem: true },
  stir: { tools: ['spoon', 'spatula'], containers: ['bowl', 'pan', 'pot', 'tray', 'dish', 'jar', 'mug'], needsItem: false },
  whisk: { tools: ['whisk', 'fork'], containers: ['bowl', 'pan', 'pot'], needsItem: false },
  mash: { tools: ['fork'], containers: ['bowl', 'pan', 'plate'], needsItem: true, accepts: (a) => !!a.mash, result: ['mashed'] },
  spread: { tools: ['butter-knife', 'spoon'], containers: ['plate', 'board', 'tray'], needsItem: true },
  sprinkle: { tools: [null, 'spoon', 'measuring-spoon'], containers: ['bowl', 'pan', 'pot', 'tray', 'dish', 'muffin', 'plate', 'jar', 'mug'], needsItem: true },
  flip: { tools: ['spatula'], containers: ['pan'], needsItem: false },
  transfer: { tools: ['spoon', 'spatula'], containers: ['plate', 'bowl', 'tray', 'muffin', 'dish'], needsItem: false },
  cook: { tools: ['spatula', 'spoon', null], containers: ['pan', 'pot'], needsItem: false },
  simmer: { tools: ['spoon', null], containers: ['pot', 'pan'], needsItem: false },
  bake: { tools: [null], containers: ['tray', 'dish', 'muffin'], needsItem: false },
  preheat: { tools: [null], containers: ['tray'], needsItem: false },
  microwave: { tools: [null], containers: ['bowl', 'mug', 'plate', 'dish'], needsItem: false },
  toast: { tools: [null], containers: ['plate'], needsItem: true, accepts: (a) => a.form === 'sheet' },
  blend: { tools: [null], containers: ['blender'], needsItem: false },
  chill: { tools: [null], containers: ['bowl', 'tray', 'jar', 'dish', 'plate', 'mug'], needsItem: false },
  drain: { tools: ['colander'], containers: ['bowl', 'pot'], needsItem: true },
  wrap: { tools: [null], containers: ['plate', 'board'], needsItem: false },
  dip: { tools: [null], containers: ['bowl'], needsItem: true },
  rest: { tools: [null], containers: [...CONTAINERS], needsItem: false },
  still: { tools: [null, ...TOOLS], containers: [...CONTAINERS], needsItem: false },
};

/** Every problem with a scene descriptor (empty = valid). Unknown ids, impossible states and wrong tools are all caught. */
export function validateScene(s: Scene): string[] {
  const out: string[] = [];
  if (!(ACTIONS as readonly string[]).includes(s.action)) return [`unknown action ${String(s.action)}`];
  const rule = ACTION_RULES[s.action];
  if (!(CONTAINERS as readonly string[]).includes(s.container)) out.push(`unknown container ${String(s.container)}`);
  else if (!rule.containers.includes(s.container)) out.push(`${s.action} can’t happen in/on a ${s.container}`);
  if (s.tool !== null && !(TOOLS as readonly string[]).includes(s.tool)) out.push(`unknown tool ${String(s.tool)}`);
  else if (!rule.tools.includes(s.tool)) out.push(`${s.action} doesn’t use ${s.tool ?? 'no tool'}`);
  if (!Number.isFinite(s.durationMs) || s.durationMs < 1500 || s.durationMs > 15000) out.push(`duration ${s.durationMs} out of range`);
  if (rule.needsItem && !s.items.length) out.push(`${s.action} needs an ingredient`);
  for (const i of s.items) {
    const a = assetFor(i.ingredientId);
    if (!a) {
      out.push(`no artwork for ${i.ingredientId}`);
      continue;
    }
    for (const st of [i.from, i.to]) {
      if (!(STATES as readonly string[]).includes(st)) out.push(`unknown state ${String(st)}`);
      else if (s.action !== 'still' && !canBe(a, st)) out.push(`${i.ingredientId} can’t be ${st}`);
    }
    if (rule.accepts && !rule.accepts(a)) out.push(`${s.action} isn’t possible with ${i.ingredientId}`);
    if (rule.result && !rule.result.includes(i.to)) out.push(`${s.action} can’t leave ${i.ingredientId} ${i.to}`);
  }
  for (const c of s.contents) {
    const a = assetFor(c.ingredientId);
    if (!a) out.push(`no artwork for ${c.ingredientId}`);
    else if (!(STATES as readonly string[]).includes(c.state)) out.push(`unknown state ${String(c.state)}`);
  }
  if (s.eggs !== undefined && !(Number.isInteger(s.eggs) && s.eggs >= 1 && s.eggs <= 4)) out.push(`eggs ${s.eggs} out of range`);
  if (s.readout !== undefined && !/^[\d½¼¾⅓⅔–\-°FC :.a-z]{1,16}$/i.test(s.readout)) out.push('invalid readout');
  return out;
}

/** A valid scene is returned as is; anything else becomes a still picture that says so. */
export function safeScene(s: Scene): Scene {
  const problems = validateScene(s);
  if (!problems.length) return s;
  const known = (id: string) => !!assetFor(id);
  return {
    action: 'still',
    items: s.items.filter((i) => known(i.ingredientId)),
    contents: s.contents.filter((c) => known(c.ingredientId) && (STATES as readonly string[]).includes(c.state)),
    container: (CONTAINERS as readonly string[]).includes(s.container) ? s.container : 'plate',
    tool: null,
    mixed: s.mixed,
    durationMs: 4000,
    stillReason: s.stillReason ?? 'This step isn’t animated yet, so here is a picture of what you’re working with.',
  };
}
