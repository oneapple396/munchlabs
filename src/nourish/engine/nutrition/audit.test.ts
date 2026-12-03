import { describe, expect, it } from 'vitest';
import { USDA } from '../data/usda.generated';
import { RECIPES, RECIPE_BY_ID } from '../data/recipes';
import { calculateNutrition, roundNutrient, toGrams } from './calculator';
import { modifyRecipe } from '../modify';
import { dayNutrition } from '../plan';
import { recipeNutrition } from '../format';

const none = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };

describe('nutrition audit (quality sprint)', () => {
  it('uses the full cup for marinara (USDA lists only a ½-cup serving of 132 g)', () => {
    expect(toGrams({ ingredientId: 'marinara', amount: 1, unit: 'cup' })).toEqual({ ok: true, grams: 264, derived: false });
  });

  it('maps drained beans to cooked beans, not canned-with-liquid weights', () => {
    expect(USDA['black-beans']!.description).toMatch(/cooked/);
    expect(USDA['white-beans']!.description).toMatch(/cooked/);
    expect(USDA['black-beans']!.units.cup!.grams).toBe(172);
  });

  it('uses plain breadcrumbs (seasoned crumbs add sodium the recipes don’t call for)', () => {
    expect(USDA.breadcrumbs!.description).not.toMatch(/seasoned/i);
  });

  it('has plausible household weights for every mapped unit', () => {
    for (const [id, f] of Object.entries(USDA)) {
      for (const [unit, w] of Object.entries(f.units)) {
        expect(w.grams, `${id} ${unit}`).toBeGreaterThan(0);
        if (unit === 'cup') expect(w.grams, `${id} cup`).toBeLessThan(400);
        if (unit === 'tsp') expect(w.grams, `${id} tsp`).toBeLessThan(10);
      }
    }
  });

  it('matches a hand calculation from USDA values (1 cup 1% milk)', () => {
    const per = USDA.milk!.per100g;
    const r = calculateNutrition([{ ingredientId: 'milk', amount: 1, unit: 'cup' }], 1).perServing;
    expect(r.satFat).toBeCloseTo((per.satFat! * 244) / 100, 6);
    expect(r.fiber ?? 0).toBeCloseTo(((per.fiber ?? 0) * 244) / 100, 6);
  });

  it('compares before and after a swap per serving of the same recipe size', () => {
    for (const id of ['classic-fudgy-brownies', 'classic-mac-and-cheese', 'classic-spaghetti-meat-sauce']) {
      const r = RECIPE_BY_ID[id]!;
      const m = modifyRecipe(r, ['lower-sat-fat', 'higher-fiber'], none);
      const before = recipeNutrition(r).perServing;
      for (const row of m.comparison) expect(row.before, `${id} ${row.key}`).toBe(roundNutrient(row.key, before[row.key]!));
      const after = calculateNutrition(m.lines, r.servings).perServing;
      for (const row of m.comparison) expect(row.after).toBe(roundNutrient(row.key, after[row.key]!));
    }
  });

  it('adds up a planned day from one serving of each meal', () => {
    const day = {
      breakfast: { id: 'a', recipeId: 'overnight-oats', ruleIds: [], title: '', minutes: 0, servings: 3 },
      dinner: { id: 'b', recipeId: 'chana-masala', ruleIds: [], title: '', minutes: 0, servings: 1 },
    };
    const d = dayNutrition(day);
    const expected = (recipeNutrition(RECIPE_BY_ID['overnight-oats']!).perServing.satFat ?? 0) + (recipeNutrition(RECIPE_BY_ID['chana-masala']!).perServing.satFat ?? 0);
    // Household servings scale the shopping list, not the per-person estimate.
    expect(d.perPerson.satFat).toBe(roundNutrient('satFat', expected));
  });

  it('never silently drops an ingredient from any recipe’s nutrition', () => {
    for (const r of RECIPES) expect(calculateNutrition(r.ingredients, r.servings).missing, r.id).toEqual([]);
  });
});
