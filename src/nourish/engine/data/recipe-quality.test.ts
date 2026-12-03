import { describe, expect, it } from 'vitest';
import { RECIPES } from './recipes';
import { INGREDIENT_BY_ID } from './ingredients';
import { calculateNutrition } from '../nutrition/calculator';
import { mentions } from '../adapt';

/** Steps may refer to an ingredient by its head noun ("the oil", "the tortillas") or a group word. */
function mentioned(text: string, id: string): boolean {
  if (mentions(text, id)) return true;
  const ing = INGREDIENT_BY_ID[id]!;
  const head = ing.name.replace(/\(.*\)/, '').trim().split(/[\s,]+/).at(-1)!.replace(/s$/, '');
  const group: Record<string, string[]> = {
    vegetable: ['vegetables', 'veggies', 'veg'],
    fruit: ['fruit', 'berries'],
    seasoning: ['spices', 'seasoning'],
    grain: ['dry ingredients'],
    baking: ['dry ingredients'],
    sweet: ['dry ingredients'],
    legume: ['beans'],
    protein: ['chicken', 'fish', 'meat'],
  };
  const words = [head, ...(group[ing.category] ?? [])];
  return words.some((w) => new RegExp(`\\b${w}s?\\b`, 'i').test(text));
}

describe('recipe collection quality', () => {
  it('has unique ids and at least 75 recipes', () => {
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
    expect(RECIPES.length).toBeGreaterThanOrEqual(75);
  });

  it.each(RECIPES.map((r) => [r.id, r] as const))('%s: complete USDA data, consistent steps and sensible numbers', (_id, r) => {
    const n = calculateNutrition(r.ingredients, r.servings);
    expect(n.missing, 'every ingredient maps to USDA data').toEqual([]);
    expect(r.activeMinutes).toBeLessThanOrEqual(r.minutes);
    expect(r.servings).toBeGreaterThan(0);
    expect(r.steps.length).toBeGreaterThan(0);
    const text = r.steps.join(' ');
    if (!/everything|all the ingredients/i.test(text)) {
      for (const l of r.ingredients) {
        const ing = INGREDIENT_BY_ID[l.ingredientId]!;
        if (ing.staple) continue;
        expect(mentioned(text, l.ingredientId), `${r.id}: steps never use ${l.ingredientId}`).toBe(true);
      }
    }
    expect(n.perServing.kcal).toBeGreaterThan(50);
    expect(n.perServing.kcal).toBeLessThan(850);
  });
});
