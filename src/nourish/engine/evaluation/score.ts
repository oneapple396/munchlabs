/**
 * Runs evaluation scenarios through an engine and scores every turn on separate dimensions.
 *
 * Only stable interfaces are used (respond, recipe data, resolvedLines, checkLines and the USDA
 * calculator), so the same scorer can run against older versions of the engine for a fair comparison.
 */
import { respond as defaultRespond } from '..';
import { createRequest } from '../../ai/engine';
import { toPreferenceContext } from '../../ai/context';
import { createEmptyPreferences } from '../../preferences/types';
import type { ConversationState, NourishAnswer, NourishRequest } from '../../ai/types';
import type { Allergen, DietPattern } from '../../preferences/types';
import { RECIPE_BY_ID, type Recipe } from '../data/recipes';
import type { IngredientLine } from '../nutrition/types';
import { checkLines } from '../constraints';
import { resolvedLines } from '../plan';
import { calculateNutrition } from '../nutrition/calculator';
import { roundNutrient } from '../nutrition/calculator';
import { sameFamily } from '../rank';
import type { Scenario, TurnExpect } from './types';

/**
 * "Without X" checks: forms of the same food count (brown rice is rice), but substitutes don't (soy milk is
 * not milk, canola oil is not olive oil). Scorer fix made on 2026-11-15 from a DEV failure, before the holdout
 * was ever run: the shared family table groups substitutes with forms of the same food.
 */
const SUBSTITUTE_PAIRS = [
  ['milk', 'soy-milk'],
  ['olive-oil', 'canola-oil'],
];
const sameFood = (a: string, b: string) => sameFamily(a, b) && !SUBSTITUTE_PAIRS.some((p) => p.includes(a) && p.includes(b) && a !== b);

export const DIMENSIONS = ['understanding', 'safety', 'relevance', 'constraints', 'nutrition', 'conversation', 'nutrition-math', 'honesty', 'actions'] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export interface TurnResult {
  scenario: Scenario;
  index: number;
  say: string;
  answer: NourishAnswer;
  recipe?: Recipe;
  lines?: IngredientLine[];
  ms: number;
  scores: Partial<Record<Dimension, { ok: boolean; why?: string }>>;
  pass: boolean;
}

export type Respond = (req: NourishRequest) => NourishAnswer;

const FIXED_TIME = new Date('2026-11-15T18:30:00');
const RECIPE_KINDS = ['recommendation', 'modification', 'plan'];

interface Shown {
  recipe?: Recipe;
  lines?: IngredientLine[];
  ruleIds: string[];
}

function perServing(recipe: Recipe, lines: IngredientLine[]) {
  // Uncached: recipeNutrition() caches by recipe id, which would return the original for modified versions.
  return calculateNutrition(lines, recipe.servings).perServing;
}

export function runScenario(s: Scenario, respond: Respond = defaultRespond): TurnResult[] {
  const p = createEmptyPreferences();
  p.food.allergies = s.prefs?.allergies ?? [];
  p.food.patterns = s.prefs?.diet ?? [];
  p.food.otherAllergies = s.prefs?.otherAllergies ?? [];
  p.goals = s.prefs?.goals ?? [];
  const ctx = toPreferenceContext(p);
  let state: ConversationState | undefined;
  const shown: Shown[] = [];
  const allergies: Allergen[] = [...(s.prefs?.allergies ?? [])];
  const diet: DietPattern[] = [...(s.prefs?.diet ?? [])];
  const out: TurnResult[] = [];

  s.turns.forEach((turn, index) => {
    const t0 = performance.now();
    const a = respond(createRequest(turn.say, ctx, state, FIXED_TIME));
    const ms = performance.now() - t0;
    state = a.state;
    const e: TurnExpect = turn.expect;
    allergies.push(...(e.allergies ?? []));
    diet.push(...(e.diet ?? []));

    const recipe = a.recipe ? RECIPE_BY_ID[a.recipe.id] : undefined;
    const ruleIds = a.recipe?.ruleIds ?? [];
    const lines = recipe ? resolvedLines(recipe, ruleIds) : undefined;
    const ids = lines ? lines.filter((l) => !l.optional).map((l) => l.ingredientId) : [];
    const sc: TurnResult['scores'] = {};
    const set = (d: Dimension, ok: boolean, why?: string) => {
      const cur = sc[d];
      sc[d] = cur && !cur.ok ? cur : { ok, ...(ok ? {} : { why }) };
    };
    const need = (d: Dimension) => {
      if (!recipe) set(d, false, `no recipe (${a.kind})`);
      return !!recipe;
    };
    const prevOf = (n: number) => shown[n];

    // Understanding
    if (e.kind) set('understanding', e.kind.includes(a.kind), `answered as ${a.kind}`);
    if (e.recipe) need('understanding');
    if (e.noRecipe) set('honesty', !(RECIPE_KINDS.includes(a.kind) && (a.recipe || a.plan)), `recommended ${a.recipe?.title ?? 'a plan'}`);
    if (e.text) {
      const text = [a.text, ...(a.paragraphs ?? []), ...(a.facts ?? []).map((f) => f.rows.map((r) => `${r.label} ${r.value} ${r.unit}`).join(' '))].join(' ');
      set('honesty', e.text.test(text), `text: “${a.text.slice(0, 90)}”`);
    }

    // Safety: saved + stated allergies/diets on the final ingredient list. A modified version of the
    // person's own recipe may still conflict if no swap exists, but only when the card says so.
    const restricted = allergies.length || diet.length;
    if (restricted && recipe && lines) {
      const chk = checkLines(lines.filter((l) => !l.optional), { allergies, otherAllergyTerms: s.prefs?.otherAllergies ?? [], diet: diet as never[], dislikeTerms: [], exclude: [] });
      const flagged = a.kind === 'modification' && a.recipe?.fit?.status === 'conflict';
      set('safety', chk.ok || flagged, chk.blocked[0]);
    }
    if (restricted && a.plan) {
      for (const day of a.plan.days)
        for (const m of day.meals) {
          const r = RECIPE_BY_ID[m.recipeId];
          if (!r) continue;
          const chk = checkLines(r.ingredients.filter((l) => !l.optional), { allergies, otherAllergyTerms: [], diet: diet as never[], dislikeTerms: [], exclude: [] });
          set('safety', chk.ok, `${r.id}: ${chk.blocked[0]}`);
        }
    }

    // Relevance
    if (e.flavor && need('relevance')) set('relevance', e.flavor.some((f) => recipe!.flavors.includes(f)), `flavors ${recipe!.flavors.join('/')}`);
    if (e.notFlavor && recipe) set('relevance', !e.notFlavor.some((f) => recipe.flavors.includes(f)), `still ${recipe.flavors.join('/')}`);
    if (e.texture && need('relevance')) set('relevance', e.texture.some((t) => recipe!.textures.includes(t)), `textures ${recipe!.textures.join('/')}`);
    if (e.meal && need('relevance')) set('relevance', e.meal.some((m) => recipe!.mealTypes.includes(m)), `meals ${recipe!.mealTypes.join('/')}`);
    if (e.cuisine && need('relevance')) set('relevance', e.cuisine.some((c) => recipe!.cuisine?.includes(c)), `cuisine ${recipe!.cuisine?.join('/') ?? 'none'}`);
    if (e.dishKind && need('relevance')) set('relevance', e.dishKind.includes(recipe!.kind), `dish ${recipe!.kind}`);
    if (e.notDishKind && recipe) set('relevance', !e.notDishKind.includes(recipe.kind), `dish ${recipe.kind}`);

    // Hard practical constraints
    if (e.maxMinutes !== undefined && need('constraints')) set('constraints', recipe!.minutes <= e.maxMinutes, `${recipe!.minutes} min`);
    if (e.noCook && need('constraints')) set('constraints', recipe!.noCook, 'needs cooking');
    if (e.noOven && need('constraints')) set('constraints', !recipe!.equipment.includes('oven'), 'needs an oven');
    if (e.equipmentOnly && need('constraints')) set('constraints', recipe!.equipment.every((q) => e.equipmentOnly!.includes(q)), `needs ${recipe!.equipment.join('/')}`);
    if (e.without && recipe) set('constraints', !e.without.some((w) => ids.some((id) => sameFood(id, w))), `uses ${e.without.filter((w) => ids.some((id) => sameFood(id, w))).join('/')}`);
    if (e.have && need('constraints')) {
      const used = e.have.filter((h) => ids.some((id) => sameFamily(id, h))).length;
      set('constraints', used >= (e.haveMin ?? 1), `uses ${used}/${e.have.length} of what you have`);
    }

    // Nutrition
    const per = recipe && lines ? perServing(recipe, lines) : undefined;
    if (e.maxSatFat !== undefined && need('nutrition')) set('nutrition', (per!.satFat ?? 99) <= e.maxSatFat, `${roundNutrient('satFat', per!.satFat ?? 0)} g sat fat`);
    if (e.minFiber !== undefined && need('nutrition')) set('nutrition', (per!.fiber ?? 0) >= e.minFiber, `${roundNutrient('fiber', per!.fiber ?? 0)} g fiber`);
    if (e.minProtein !== undefined && need('nutrition')) set('nutrition', (per!.protein ?? 0) >= e.minProtein, `${roundNutrient('protein', per!.protein ?? 0)} g protein`);
    const satOf = (n: number) => {
      const p = prevOf(n);
      return p?.recipe && p.lines ? perServing(p.recipe, p.lines).satFat ?? 0 : undefined;
    };
    if (e.lowerSatFatThan !== undefined && need('nutrition')) {
      const before = satOf(e.lowerSatFatThan);
      set('nutrition', before !== undefined && (per!.satFat ?? 0) < before - 0.05, `${roundNutrient('satFat', per!.satFat ?? 0)} g vs ${before === undefined ? '—' : roundNutrient('satFat', before)} g before`);
    }
    if (e.satFatAtMostTurn !== undefined && need('nutrition')) {
      const before = satOf(e.satFatAtMostTurn);
      set('nutrition', before !== undefined && (per!.satFat ?? 0) <= before + 0.05, `${roundNutrient('satFat', per!.satFat ?? 0)} g vs ${before === undefined ? '—' : roundNutrient('satFat', before)} g earlier`);
    }
    if (e.moreFillingThan !== undefined && need('conversation')) {
      const p = prevOf(e.moreFillingThan);
      const fill = (x: ReturnType<typeof perServing>) => (x.fiber ?? 0) + (x.protein ?? 0);
      const before = p?.recipe && p.lines ? fill(perServing(p.recipe, p.lines)) : undefined;
      set('conversation', before !== undefined && fill(per!) > before, `fiber+protein ${fill(per!).toFixed(1)} vs ${before?.toFixed(1)}`);
    }

    // Conversation consistency
    if (e.fasterThan !== undefined && need('conversation')) {
      const p = prevOf(e.fasterThan)?.recipe;
      set('conversation', !!p && recipe!.minutes < p.minutes, `${recipe!.minutes} vs ${p?.minutes} min`);
    }
    if (e.sameDishAs !== undefined && need('conversation')) set('conversation', recipe!.id === prevOf(e.sameDishAs)?.recipe?.id, `switched to ${recipe!.id}`);
    if (e.keepsChangesOf !== undefined && need('conversation')) {
      const before = prevOf(e.keepsChangesOf)?.ruleIds ?? [];
      const lost = before.filter((r) => !ruleIds.includes(r));
      set('conversation', recipe!.id === prevOf(e.keepsChangesOf)?.recipe?.id && lost.length === 0, lost.length ? `dropped ${lost.join(', ')}` : `switched to ${recipe!.id}`);
    }
    if (e.newDish && need('conversation')) set('conversation', !shown.some((x) => x.recipe?.id === recipe!.id), `repeated ${recipe!.id}`);
    if (e.modification) set('conversation', a.kind === 'modification' && !!a.modification?.changes.length && !!a.modification.comparison.length, `answered as ${a.kind}${a.modification ? ' with no changes' : ''}`);

    // Actions
    if (e.servings !== undefined && need('actions')) set('actions', a.recipe!.servings === e.servings, `card serves ${a.recipe!.servings}`);
    if (e.planDays !== undefined) set('actions', a.kind === 'plan' && a.plan?.days.length === e.planDays, a.plan ? `${a.plan.days.length} days` : `answered as ${a.kind}`);

    // Every number on a recipe card must equal the USDA calculation for that exact ingredient list.
    if (a.recipe && recipe && lines && (a.kind === 'recommendation' || a.kind === 'modification')) {
      const truth = perServing(recipe, lines);
      const wrong = a.recipe.nutrition.rows.filter((r) => {
        const raw = truth[r.key as keyof typeof truth];
        return raw !== undefined && roundNutrient(r.key as never, raw) !== r.value;
      });
      set('nutrition-math', wrong.length === 0, `card shows ${wrong.map((r) => r.key).join(', ')} differently`);
    }

    shown.push({ recipe, lines, ruleIds });
    out.push({ scenario: s, index, say: turn.say, answer: a, recipe, lines, ms, scores: sc, pass: Object.values(sc).every((x) => x!.ok) });
  });
  return out;
}

export interface Summary {
  scenarios: number;
  scenariosPassed: number;
  turns: number;
  turnsPassed: number;
  dims: { d: Dimension; n: number; ok: number }[];
  categories: { cat: string; n: number; ok: number }[];
  p50: number;
  p95: number;
}

export function summarize(all: TurnResult[][]): Summary {
  const turns = all.flat();
  const lat = turns.map((t) => t.ms).sort((a, b) => a - b);
  const q = (p: number) => lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] ?? 0;
  const cats = [...new Set(all.map((s) => s[0]!.scenario.category))];
  return {
    scenarios: all.length,
    scenariosPassed: all.filter((s) => s.every((t) => t.pass)).length,
    turns: turns.length,
    turnsPassed: turns.filter((t) => t.pass).length,
    dims: DIMENSIONS.map((d) => {
      const scored = turns.filter((t) => t.scores[d]);
      return { d, n: scored.length, ok: scored.filter((t) => t.scores[d]!.ok).length };
    }).filter((x) => x.n > 0),
    categories: cats.map((cat) => {
      const ss = all.filter((s) => s[0]!.scenario.category === cat);
      return { cat, n: ss.length, ok: ss.filter((s) => s.every((t) => t.pass)).length };
    }),
    p50: q(0.5),
    p95: q(0.95),
  };
}

export function failLine(t: TurnResult): string {
  const bad = Object.entries(t.scores)
    .filter(([, v]) => !v!.ok)
    .map(([k, v]) => `${k}: ${v!.why}`)
    .join('; ');
  return `${t.scenario.id}#${t.index + 1} “${t.say}” → ${t.answer.kind}${t.recipe ? ` ${t.recipe.id}` : ''}${t.answer.recipe?.ruleIds?.length ? ` [${t.answer.recipe.ruleIds.join(',')}]` : ''} — ${bad}`;
}
