/**
 * Substitution intelligence: swaps must keep the culinary job of what they replace, never stack the same
 * swap twice, never introduce an allergen, and keep the written method consistent.
 */
import { describe, expect, it } from 'vitest';
import { SUBSTITUTIONS, rolePreserved, roleOf, type ModGoal } from './data/substitutions';
import { RECIPES } from './data/recipes';
import { INGREDIENT_BY_ID } from './data/ingredients';
import { modifyRecipe, ruleIdsFor } from './modify';
import { checkLines, type UserConstraints } from './constraints';
import { mentions } from './adapt';
import { calculateNutrition } from './nutrition/calculator';
import type { Allergen } from '../preferences/types';

const NONE: UserConstraints = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };

describe('substitution rules', () => {
  it('every rule keeps the culinary role of the ingredient it replaces', () => {
    const bad = SUBSTITUTIONS.filter((r) => !rolePreserved(r)).map((r) => `${r.id} (${r.from}: ${roleOf(r.from)} → ${r.to.map((t) => `${t.ingredientId}: ${roleOf(t.ingredientId)}`).join(', ')})`);
    expect(bad).toEqual([]);
  });

  it('is well formed: known ingredients with USDA data, sensible fractions, no self-swaps, unique ids', () => {
    expect(new Set(SUBSTITUTIONS.map((r) => r.id)).size).toBe(SUBSTITUTIONS.length);
    for (const r of SUBSTITUTIONS) {
      if (r.from) expect(INGREDIENT_BY_ID[r.from], r.id).toBeTruthy();
      for (const t of r.to) {
        expect(INGREDIENT_BY_ID[t.ingredientId], `${r.id} → ${t.ingredientId}`).toBeTruthy();
        expect(t.ingredientId).not.toBe(r.from);
        expect(calculateNutrition([{ ingredientId: t.ingredientId, amount: 10, unit: 'g' }], 1).status, `${r.id} → ${t.ingredientId} has nutrition`).not.toBe('unavailable');
      }
      expect(r.fraction).toBeGreaterThanOrEqual(0);
      expect(r.fraction).toBeLessThanOrEqual(1);
      expect(r.goodFor.filter((k) => r.avoidFor?.kinds.includes(k)), r.id).toEqual([]);
    }
  });

  it('chained changes never repeat a swap or swap the same ingredient twice', () => {
    const chain: ModGoal[][] = [['lower-sat-fat'], ['higher-fiber'], ['dairy-free'], ['lower-sugar'], ['lower-sat-fat', 'higher-fiber']];
    for (const recipe of RECIPES) {
      let prev: string[] = [];
      for (const goals of chain) {
        const res = modifyRecipe(recipe, goals, NONE, prev);
        const ids = [...prev, ...ruleIdsFor(res)];
        expect(new Set(ids).size, `${recipe.id}: ${ids.join(',')}`).toBe(ids.length);
        const froms = ids.map((id) => SUBSTITUTIONS.find((r) => r.id === id)!.from).filter(Boolean);
        expect(new Set(froms).size, `${recipe.id} swaps one ingredient twice: ${ids.join(',')}`).toBe(froms.length);
        prev = ids;
      }
    }
  });

  it('never introduces an allergen the person has', () => {
    const allergens: Allergen[] = ['milk', 'eggs', 'peanuts', 'tree-nuts', 'wheat', 'soy', 'sesame', 'fish', 'shellfish'];
    const goals: ModGoal[] = ['lower-sat-fat', 'higher-fiber', 'dairy-free', 'egg-free', 'vegan', 'gluten-free', 'nut-free', 'lower-sugar'];
    for (const recipe of RECIPES)
      for (const a of allergens) {
        const c = { ...NONE, allergies: [a] };
        const res = modifyRecipe(recipe, goals, c);
        const added = res.applied.flatMap((x) => x.rule.to.map((t) => ({ ingredientId: t.ingredientId, amount: 1, unit: 'g' as const })));
        expect(checkLines(added, c).ok, `${recipe.id} with ${a} allergy added ${added.map((l) => l.ingredientId).join(', ')}`).toBe(true);
      }
  });

  it('“I don’t have X”: replaces it with a same-role swap and rewrites the method, or says there is no swap', () => {
    let swapped = 0;
    let declined = 0;
    for (const recipe of RECIPES) {
      for (const line of recipe.ingredients.filter((l) => !l.optional)) {
        const res = modifyRecipe(recipe, [], NONE, [], undefined, false, [line.ingredientId]);
        const still = res.lines.some((l) => l.ingredientId === line.ingredientId && !l.optional);
        if (res.applied.length) {
          swapped++;
          expect(still, `${recipe.id}: ${line.ingredientId} still listed`).toBe(false);
          for (const a of res.applied) expect(rolePreserved(a.rule)).toBe(true);
          const text = [res.text.title, res.text.summary, ...res.text.steps].join(' ');
          expect(mentions(text, line.ingredientId), `${recipe.id}: steps still mention ${line.ingredientId}`).toBe(false);
        } else {
          declined++;
          expect(res.skipped.length, `${recipe.id}: silent about missing ${line.ingredientId}`).toBeGreaterThan(0);
        }
      }
    }
    expect(swapped).toBeGreaterThan(40);
    expect(declined).toBeGreaterThan(0);
  });
});
