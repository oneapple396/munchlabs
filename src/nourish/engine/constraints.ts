import { INGREDIENT_BY_ID, type Ingredient } from './data/ingredients';
import type { IngredientLine } from './nutrition/types';
import type { Allergen } from '../preferences/types';
import type { DietNeed } from './nlp/slots';
import { ALLERGENS, labelFor } from '../preferences/options';
import { normalize } from './nlp/text';
import { allergensInText } from './allergens';

/** Everything a recipe must respect for this request: saved preferences plus what was said in chat. */
export interface UserConstraints {
  allergies: Allergen[];
  otherAllergyTerms: string[];
  diet: DietNeed[];
  dislikeTerms: string[];
  exclude: string[];
}

export interface CheckResult {
  ok: boolean;
  /** Human-readable reasons the recipe is excluded. */
  blocked: string[];
  /** Ingredient ids that conflict only as optional extras (they are simply left out). */
  dropOptional: string[];
  /** Label-reading reminders that don't exclude the recipe. */
  cautions: string[];
  /**
   * conflict: uses something the person said they can't or won't eat.
   * check-labels: no known conflict, but packaged ingredients or unchecked terms need label reading.
   * compatible: no known conflict and nothing to verify. Never a guarantee.
   */
  status: FitStatus;
}

export type FitStatus = 'compatible' | 'check-labels' | 'conflict';

/** Adds allergens implied by free-text allergy terms ("lactose" → milk, "cashews" → tree nuts). */
export function expandConstraints(c: UserConstraints): UserConstraints {
  const extra = c.otherAllergyTerms.flatMap((t) => allergensInText(t));
  if (!extra.length) return c;
  return { ...c, allergies: [...new Set([...c.allergies, ...extra])] };
}

/** True when the person has any allergy, diet or avoidance that recipes are checked against. */
export function hasRestrictions(c: UserConstraints): boolean {
  return c.allergies.length + c.otherAllergyTerms.length + c.diet.length > 0;
}

export const DIET_BLOCKS: Partial<Record<DietNeed, (i: Ingredient) => boolean>> = {
  vegetarian: (i) => !!i.flags?.some((f) => f === 'meat' || f === 'poultry' || f === 'fish'),
  pescatarian: (i) => !!i.flags?.some((f) => f === 'meat' || f === 'poultry'),
  vegan: (i) => !!i.flags?.some((f) => f === 'meat' || f === 'poultry' || f === 'fish' || f === 'dairy' || f === 'egg' || f === 'honey'),
  'dairy-free': (i) => !!i.flags?.includes('dairy'),
  'gluten-free': (i) => !!i.gluten,
  'egg-free': (i) => !!i.flags?.includes('egg'),
  'nut-free': (i) => i.contains.includes('tree-nuts') || i.contains.includes('peanuts'),
};

const DIET_LABEL: Record<string, string> = {
  vegetarian: 'vegetarian',
  pescatarian: 'pescatarian',
  vegan: 'vegan',
  'dairy-free': 'dairy-free',
  'gluten-free': 'gluten-free',
  'egg-free': 'egg-free',
  'nut-free': 'nut-free',
  halal: 'halal',
  kosher: 'kosher',
  mediterranean: 'Mediterranean-style',
};
export const dietLabel = (d: string) => DIET_LABEL[d] ?? d;

function matchesTerm(i: Ingredient, term: string): boolean {
  const t = normalize(term).replace(/s$/, '');
  if (t.length < 3) return false;
  return [i.name, ...i.aliases].some((n) => {
    const nn = normalize(n);
    return nn === t || nn.includes(t) || nn.replace(/s$/, '') === t;
  });
}

/** True when a free-text term matches any ingredient Nourish knows. */
export function termIsKnown(term: string): boolean {
  return Object.values(INGREDIENT_BY_ID).some((i) => matchesTerm(i, term));
}

export function checkLines(lines: IngredientLine[], given: UserConstraints): CheckResult {
  const c = expandConstraints(given);
  const blocked: string[] = [];
  const dropOptional: string[] = [];
  const cautions = new Set<string>();
  const ings = lines.map((l) => ({ line: l, ing: INGREDIENT_BY_ID[l.ingredientId] })).filter((x): x is { line: IngredientLine; ing: Ingredient } => !!x.ing);

  for (const { line, ing } of ings) {
    const reasons: string[] = [];
    for (const a of c.allergies) if (ing.contains.includes(a)) reasons.push(`contains ${labelFor(ALLERGENS, a).toLowerCase()} (${ing.name})`);
    for (const t of c.otherAllergyTerms) if (matchesTerm(ing, t)) reasons.push(`contains ${t} (${ing.name})`);
    for (const d of c.diet) if (DIET_BLOCKS[d]?.(ing)) reasons.push(`not ${dietLabel(d)} (${ing.name})`);
    if (c.exclude.includes(ing.id)) reasons.push(`uses ${ing.name}`);
    for (const t of c.dislikeTerms) if (matchesTerm(ing, t)) reasons.push(`uses ${ing.name}, which you'd rather avoid`);

    if (reasons.length) {
      if (line.optional) dropOptional.push(ing.id);
      else blocked.push(...reasons);
      continue;
    }
    for (const a of c.allergies) {
      if (ing.mayContain?.includes(a))
        cautions.add(`${capital(ing.name)} is often made with or near ${labelFor(ALLERGENS, a).toLowerCase()} — choose a product labelled free of it.`);
    }
    if (c.diet.includes('vegan') && ing.mayContain?.includes('milk')) cautions.add(`Check that your ${ing.name} is dairy-free for a vegan version.`);
    if (ing.glutenCaution && (c.diet.includes('gluten-free') || c.allergies.includes('wheat'))) cautions.add(ing.glutenCaution);
  }

  if (c.diet.includes('kosher')) {
    const meat = ings.some(({ ing, line }) => !line.optional && ing.flags?.some((f) => f === 'meat' || f === 'poultry'));
    const dairy = ings.some(({ ing, line }) => !line.optional && ing.flags?.includes('dairy'));
    if (meat && dairy) blocked.push('combines meat and dairy (not kosher)');
    if (meat || dairy) cautions.add('Look for kosher certification on meat, cheese and packaged ingredients.');
  }
  if (c.diet.includes('halal') && ings.some(({ ing }) => ing.flags?.some((f) => f === 'meat' || f === 'poultry'))) {
    cautions.add('Use halal-certified meat or poultry.');
  }
  for (const t of c.otherAllergyTerms) {
    if (!termIsKnown(t) && !allergensInText(t).length) cautions.add(`Nourish can’t automatically check recipes for “${t}”. Please check each ingredient yourself.`);
  }

  // Packaged foods (bread, broth, sauces, chocolate…) can contain allergens not in Nourish's data.
  const allergic = c.allergies.length > 0 || c.otherAllergyTerms.length > 0;
  const packaged = ings.filter(({ ing, line }) => !line.optional && ing.packaged).map(({ ing }) => ing.name);
  if (allergic && packaged.length) cautions.add(`Check the labels on packaged ingredients: ${[...new Set(packaged)].join(', ')}.`);
  const status: FitStatus = blocked.length ? 'conflict' : cautions.size ? 'check-labels' : 'compatible';
  return { ok: blocked.length === 0, blocked: [...new Set(blocked)], dropOptional, cautions: [...cautions], status };
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** The card-level verdict for a checked recipe (only meaningful when hasRestrictions()). */
export function fitView(check: CheckResult): { status: FitStatus; label: string; details: string[] } {
  if (check.status === 'conflict') return { status: 'conflict', label: 'Doesn’t fit your restrictions', details: check.blocked };
  if (check.status === 'check-labels') return { status: 'check-labels', label: 'Appears to fit — check labels', details: check.cautions };
  return { status: 'compatible', label: 'Appears to fit your restrictions', details: ['No known conflicts with what you’ve told Nourish. Still read labels if an allergy is severe.'] };
}

export const GENERAL_ALLERGY_NOTE = 'Nourish leaves out recipes containing your saved allergens, but it can’t check specific products for cross-contact. Always read labels.';
