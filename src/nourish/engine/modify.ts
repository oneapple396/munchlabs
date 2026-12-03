import { ROLE_LABEL, roleOf, rolePreserved, SUBSTITUTIONS, type ModGoal, type SubstitutionRule } from './data/substitutions';
import { INGREDIENT_BY_ID } from './data/ingredients';
import type { Recipe } from './data/recipes';
import type { IngredientLine, NutrientKey, Unit } from './nutrition/types';
import { calculateNutrition, roundNutrient } from './nutrition/calculator';
import { checkLines, type UserConstraints } from './constraints';
import { NUTRIENT_LABELS } from './nutrition/types';
import type { ChangeView, ComparisonRow } from '../ai/types';
import { formatAmount } from './format';
import { adaptRecipeText, type AdaptedText } from './adapt';

// Exact kitchen equivalents for converting between units of the same kind.
const VOLUME_TSP: Partial<Record<Unit, number>> = { cup: 48, tbsp: 3, tsp: 1 };
const MASS_G: Partial<Record<Unit, number>> = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 };

/** Converts an amount between units of the same kind; null if not convertible (e.g. cup → oz). */
export function convert(amount: number, from: Unit, to: Unit): number | null {
  if (from === to) return amount;
  const v1 = VOLUME_TSP[from];
  const v2 = VOLUME_TSP[to];
  if (v1 && v2) return (amount * v1) / v2;
  const m1 = MASS_G[from];
  const m2 = MASS_G[to];
  if (m1 && m2) return (amount * m1) / m2;
  return null;
}

const CONF_ORDER = { reliable: 0, good: 1, experimental: 2 } as const;

export interface AppliedChange {
  rule: SubstitutionRule;
  view: ChangeView;
}

export interface ModificationResult {
  lines: IngredientLine[];
  applied: AppliedChange[];
  /** Reasons some swaps were not made (shown to the user). */
  skipped: string[];
  changedIds: Set<string>;
  /** Title, summary and steps rewritten to match the swaps (never contradicting the ingredient list). */
  text: AdaptedText;
  comparison: ComparisonRow[];
  improved: Partial<Record<NutrientKey, number>>;
}

function applyRule(lines: IngredientLine[], idx: number, rule: SubstitutionRule): IngredientLine[] | null {
  const line = lines[idx]!;
  const replaced = line.amount * rule.fraction;
  const kept = line.amount - replaced;
  const out = lines.slice();
  const additions: IngredientLine[] = [];
  for (const t of rule.to) {
    let amount: number;
    let unit: Unit;
    if (rule.basis === 'same' || t.unit === 'same') {
      amount = replaced * t.amount;
      unit = line.unit;
    } else {
      const inBasis = convert(replaced, line.unit, rule.basis.unit);
      if (inBasis === null) return null;
      amount = (inBasis / rule.basis.amount) * t.amount;
      unit = t.unit;
    }
    // Express awkward cup amounts in tablespoons for readability (exact conversion: 1 cup = 16 tbsp).
    const niceCup = [0.125, 0.25, 1 / 3, 0.5, 2 / 3, 0.75].some((f) => Math.abs((amount % 1) - f) < 0.02) || amount % 1 < 0.02;
    if (unit === 'cup' && (amount < 0.25 || (!niceCup && amount < 1))) {
      amount = amount * 16;
      unit = 'tbsp';
    }
    additions.push({ ingredientId: t.ingredientId, amount: Math.round(amount * 100) / 100, unit, ...(t.note ? { note: t.note } : {}) });
  }
  const keptLines = kept > 1e-6 ? [{ ...line, amount: Math.round(kept * 100) / 100 }] : [];
  out.splice(idx, 1, ...keptLines, ...additions);
  return out;
}

function describe(rule: SubstitutionRule, line: IngredientLine | null, newLines: IngredientLine[]): ChangeView {
  const fromName = line ? INGREDIENT_BY_ID[line.ingredientId]?.name ?? line.ingredientId : '';
  const toNames = rule.to.map((t) => {
    const nl = newLines.find((l) => l.ingredientId === t.ingredientId);
    const n = INGREDIENT_BY_ID[t.ingredientId]?.name ?? t.ingredientId;
    return nl ? `${formatAmount(nl.amount)} ${nl.unit === 'piece' ? '' : nl.unit + ' '}${n}` : n;
  });
  const from = rule.from === '' ? 'Add' : rule.fraction < 1 && rule.to.length === 0 ? `Less ${fromName}` : rule.fraction < 1 ? `Part of the ${fromName}` : capital(fromName);
  const role = rule.from && rule.to.length ? roleOf(rule.from) : null;
  return {
    from,
    to: rule.to.length ? toNames.join(' + ') : `${Math.round((1 - rule.fraction) * 100)}% of the original amount`,
    how: rule.how,
    tradeoff: rule.tradeoff,
    confidence: rule.confidence,
    ...(role ? { role: ROLE_LABEL[role] } : {}),
  };
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const COMPARE_KEYS: NutrientKey[] = ['kcal', 'satFat', 'fat', 'fiber', 'protein', 'carbs', 'sugars'];

/** Goals that conflict with an ingredient regardless of rules (used for diet conversions). */
function conflictsWithGoal(ingredientId: string, goal: ModGoal): boolean {
  const i = INGREDIENT_BY_ID[ingredientId];
  if (!i) return false;
  switch (goal) {
    case 'dairy-free':
      return !!i.flags?.includes('dairy');
    case 'vegan':
      return !!i.flags?.some((f) => ['dairy', 'egg', 'meat', 'poultry', 'fish', 'honey'].includes(f));
    case 'egg-free':
      return !!i.flags?.includes('egg');
    case 'gluten-free':
      return !!i.gluten;
    case 'nut-free':
      return i.contains.includes('peanuts') || i.contains.includes('tree-nuts');
    default:
      return false;
  }
}

const DIET_GOALS: ModGoal[] = ['dairy-free', 'vegan', 'egg-free', 'gluten-free', 'nut-free'];

type OnceResult = ModificationResult & { failedText: string[] };

/** One pass of rule selection with some rules banned (see modifyRecipe). */
function modifyOnce(
  banned: Set<string>,
  recipe: Recipe,
  goals: ModGoal[],
  constraints: UserConstraints,
  previous: string[] = [],
  baseLines?: IngredientLine[],
  /** When the dish type is unknown (pasted recipes), allow rules regardless of recipe kind, gentlest first. */
  relaxKind = false,
  /** Ingredients the person doesn't have: each is fully replaced by a tested swap, or reported as not swappable. */
  remove: string[] = [],
): OnceResult {
  let lines = (baseLines ?? recipe.ingredients).map((l) => ({ ...l }));
  const applied: AppliedChange[] = [];
  const skipped: string[] = [];
  const changedIds = new Set<string>();
  const used = new Set<string>([...previous, ...banned]);
  const previousApplied: SubstitutionRule[] = [];
  const touched = new Set<string>();

  // Re-apply earlier rules first (for stacked follow-ups like "even less saturated fat").
  for (const id of previous) {
    const rule = SUBSTITUTIONS.find((r) => r.id === id);
    if (!rule) continue;
    previousApplied.push(rule);
    const idx = rule.from === '' ? -1 : lines.findIndex((l) => l.ingredientId === rule.from);
    if (rule.from === '') lines = [...lines, ...rule.to.map((t) => ({ ingredientId: t.ingredientId, amount: t.amount, unit: t.unit === 'same' ? ('tbsp' as Unit) : t.unit }))];
    else if (idx >= 0) lines = applyRule(lines, idx, rule) ?? lines;
    touched.add(rule.from);
    rule.to.forEach((t) => changedIds.add(t.ingredientId));
  }

  const allowed = (rule: SubstitutionRule) => {
    if (!relaxKind && rule.goodFor.length && !rule.goodFor.includes(recipe.kind)) return false;
    if (!relaxKind && rule.avoidFor?.kinds.includes(recipe.kind)) return false;
    if (relaxKind && rule.confidence === 'experimental') return false;
    // A swap must do the same culinary job as what it replaces.
    if (!rolePreserved(rule)) return false;
    // Never introduce something the user can't eat.
    const extra = rule.to.map((t) => ({ ingredientId: t.ingredientId, amount: 1, unit: 'g' as Unit }));
    return checkLines(extra, { ...constraints, exclude: constraints.exclude }).ok;
  };

  const orderedGoals = [...goals].sort((a, b) => Number(DIET_GOALS.includes(b)) - Number(DIET_GOALS.includes(a)));
  for (const goal of orderedGoals) {
    const isDiet = DIET_GOALS.includes(goal);
    // Candidate ingredients: for diet goals, every conflicting line; otherwise any line with a rule for the goal.
    const ingredientIds = [...new Set(lines.map((l) => l.ingredientId))];
    for (const ingId of ingredientIds) {
      if (touched.has(ingId) && !isDiet) continue;
      const line = lines.find((l) => l.ingredientId === ingId);
      if (!line || line.optional) continue;
      const needs = isDiet ? conflictsWithGoal(ingId, goal) : true;
      if (!needs) continue;
      const rules = SUBSTITUTIONS.filter((r) => r.from === ingId && r.goals.includes(goal) && !used.has(r.id)).sort((a, b) =>
        relaxKind ? a.fraction - b.fraction || CONF_ORDER[a.confidence] - CONF_ORDER[b.confidence] : CONF_ORDER[a.confidence] - CONF_ORDER[b.confidence] || b.fraction - a.fraction,
      );
      const avoided = rules.find((r) => r.avoidFor?.kinds.includes(recipe.kind));
      const rule = rules.find(allowed);
      if (!rule) {
        if (avoided && !isDiet) skipped.push(`I didn’t ${avoided.how.charAt(0).toLowerCase()}${avoided.how.slice(1, -1)}: ${avoided.avoidFor!.reason}`);
        if (isDiet) skipped.push(`I don’t have a reliable ${goal.replace('-', ' ')} swap for ${INGREDIENT_BY_ID[ingId]?.name ?? ingId} in this recipe — it’s still in the list.`);
        continue;
      }
      if (isDiet && rule.goals.includes(goal) && !rule.to.every((t) => !conflictsWithGoal(t.ingredientId, goal))) continue;
      const idx = lines.findIndex((l) => l.ingredientId === ingId);
      const next = applyRule(lines, idx, rule);
      if (!next) {
        skipped.push(`I couldn’t convert the ${INGREDIENT_BY_ID[ingId]?.name} amount for “${rule.how}”, so I left it as is.`);
        continue;
      }
      const original = lines[idx]!;
      lines = next;
      used.add(rule.id);
      touched.add(ingId);
      rule.to.forEach((t) => changedIds.add(t.ingredientId));
      if (rule.to.length === 0 || rule.fraction < 1) changedIds.add(ingId);
      const view = describe(rule, original, lines);
      if (relaxKind && rule.goodFor.length) view.how += ` Works best in: ${[...new Set(rule.goodFor)].map((k) => k.replace(/-/g, ' ')).join(', ')}.`;
      applied.push({ rule, view });
    }
    // Add-in rules (e.g. flaxseed for fiber)
    for (const rule of SUBSTITUTIONS.filter((r) => r.from === '' && r.goals.includes(goal) && !used.has(r.id))) {
      if (!allowed(rule) || relaxKind) continue;
      const add = rule.to.map((t) => ({ ingredientId: t.ingredientId, amount: t.amount, unit: (t.unit === 'same' ? 'tbsp' : t.unit) as Unit }));
      lines = [...lines, ...add];
      used.add(rule.id);
      add.forEach((a) => changedIds.add(a.ingredientId));
      applied.push({ rule, view: describe(rule, null, lines) });
    }
  }

  // Ingredients the person doesn't have: a full replacement with the same culinary role, or an honest "no".
  for (const ingId of remove) {
    const idx = lines.findIndex((l) => l.ingredientId === ingId);
    if (idx < 0) continue;
    const line = lines[idx]!;
    if (line.optional) {
      lines = lines.filter((_, i) => i !== idx);
      skipped.push(`The ${INGREDIENT_BY_ID[ingId]?.name ?? ingId} is optional, so just leave it out.`);
      continue;
    }
    const candidates = SUBSTITUTIONS.filter((r) => r.from === ingId && r.fraction === 1 && r.to.length > 0 && !used.has(r.id) && !r.to.some((t) => t.ingredientId === ingId)).sort(
      (a, b) => CONF_ORDER[a.confidence] - CONF_ORDER[b.confidence],
    );
    const rule = candidates.find(allowed);
    if (!rule) {
      skipped.push(`I don’t have a tested swap for ${INGREDIENT_BY_ID[ingId]?.name ?? ingId} in this kind of recipe.`);
      continue;
    }
    const next = applyRule(lines, idx, rule);
    if (!next) continue;
    lines = next;
    used.add(rule.id);
    touched.add(ingId);
    rule.to.forEach((t) => changedIds.add(t.ingredientId));
    applied.push({ rule, view: describe(rule, line, lines) });
  }

  const before = calculateNutrition(baseLines ?? recipe.ingredients, recipe.servings).perServing;
  const after = calculateNutrition(lines, recipe.servings).perServing;
  const comparison: ComparisonRow[] = COMPARE_KEYS.filter((k) => before[k] !== undefined && after[k] !== undefined).map((k) => ({
    key: k,
    label: NUTRIENT_LABELS[k].label,
    unit: NUTRIENT_LABELS[k].unit,
    before: roundNutrient(k, before[k]!),
    after: roundNutrient(k, after[k]!),
  }));
  const improved: Partial<Record<NutrientKey, number>> = {};
  for (const row of comparison) improved[row.key] = Math.round((row.after - row.before) * 10) / 10;

  const adapted = adaptRecipeText(recipe, [...previousApplied, ...applied.map((a) => a.rule)], lines);
  return { lines, applied, skipped: [...new Set(skipped)], changedIds, comparison, improved, text: adapted.text, failedText: adapted.failed };
}

/**
 * Applies substitution rules for the requested goals. Each original ingredient gets at most one rule.
 * Replacements that would break the user's allergies or diet are never used. A swap whose effect on
 * the method can't be written up without contradictions is left out, and the user is told why.
 */
export function modifyRecipe(
  recipe: Recipe,
  goals: ModGoal[],
  constraints: UserConstraints,
  previous: string[] = [],
  baseLines?: IngredientLine[],
  relaxKind = false,
  remove: string[] = [],
): ModificationResult {
  const banned = new Set<string>();
  const notes: string[] = [];
  for (let attempt = 0; ; attempt++) {
    const r = modifyOnce(banned, recipe, goals, constraints, previous, baseLines, relaxKind, remove);
    const failedNew = r.failedText.filter((id) => !previous.includes(id) && !banned.has(id));
    if (!failedNew.length || attempt >= 4) {
      const { failedText: _f, ...rest } = r;
      return { ...rest, skipped: [...new Set([...rest.skipped, ...notes])] };
    }
    for (const id of failedNew) {
      banned.add(id);
      const rule = SUBSTITUTIONS.find((x) => x.id === id)!;
      notes.push(`I left out “${rule.how.replace(/\.$/, '')}” because I couldn’t rewrite this recipe’s steps to match it reliably.`);
    }
  }
}

export function ruleIdsFor(result: ModificationResult): string[] {
  return result.applied.map((a) => a.rule.id);
}

/** Swap goals offered as one-tap follow-ups, in the order people most often want them. */
export const SWAP_GOALS: { goal: ModGoal; label: string; phrase: string }[] = [
  { goal: 'lower-sat-fat', label: 'Less saturated fat', phrase: 'lower in saturated fat' },
  { goal: 'higher-fiber', label: 'More fiber', phrase: 'higher in fiber' },
  { goal: 'lower-sugar', label: 'Less sugar', phrase: 'with less sugar' },
  { goal: 'dairy-free', label: 'Dairy-free', phrase: 'dairy-free' },
  { goal: 'egg-free', label: 'Egg-free', phrase: 'egg-free' },
  { goal: 'vegan', label: 'Vegan', phrase: 'vegan' },
  { goal: 'gluten-free', label: 'Gluten-free', phrase: 'gluten-free' },
  { goal: 'nut-free', label: 'Nut-free', phrase: 'nut-free' },
];

/** The swap goals that would actually change this recipe (with tested rules that fit the person). */
export function availableSwaps(recipe: Recipe, constraints: UserConstraints, previous: string[] = []): typeof SWAP_GOALS {
  return SWAP_GOALS.filter(({ goal }) => modifyRecipe(recipe, [goal], constraints, previous).applied.length > 0);
}
