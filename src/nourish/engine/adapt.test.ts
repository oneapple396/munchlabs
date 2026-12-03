import { describe, expect, it } from 'vitest';
import { RECIPES, RECIPE_BY_ID } from './data/recipes';
import { modifyRecipe } from './modify';
import { mentions } from './adapt';
import { cardFor } from './plan';
import type { ModGoal } from './data/substitutions';

const none = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };
const GOALS: ModGoal[] = ['lower-sat-fat', 'higher-fiber', 'lower-sugar', 'dairy-free', 'egg-free', 'vegan', 'gluten-free', 'nut-free'];

describe('swaps keep recipe text consistent', () => {
  it('never mentions a fully replaced ingredient in the title, summary or steps (all recipes × goals)', () => {
    for (const r of RECIPES)
      for (const g of [...GOALS.map((x) => [x]), ['lower-sat-fat', 'higher-fiber'] as ModGoal[]]) {
        const m = modifyRecipe(r, g, none);
        for (const a of m.applied.filter((x) => x.rule.from && x.rule.fraction >= 1)) {
          const text = [m.text.title, m.text.summary, ...m.text.steps].join(' | ');
          expect(mentions(text, a.rule.from), `${r.id} ${g.join('+')} still mentions ${a.rule.from}: ${text}`).toBe(false);
        }
      }
  });

  it('rewrites the brownie method when butter becomes oil (the reported bug)', () => {
    const m = modifyRecipe(RECIPE_BY_ID['classic-fudgy-brownies']!, ['lower-sat-fat'], none);
    expect(m.text.steps.join(' ')).not.toMatch(/butter/i);
    expect(m.text.steps.join(' ')).toMatch(/canola oil/);
    expect(m.text.summary).toMatch(/canola oil/);
  });

  it('adds preparation for flax eggs and cooking-method changes', () => {
    const b = modifyRecipe(RECIPE_BY_ID['classic-fudgy-brownies']!, ['egg-free'], none);
    expect(b.text.steps[0]).toMatch(/flax “eggs”.*2 tbsp ground flaxseed with 6 tbsp water/);
    expect(b.text.extraMinutes).toBe(5);
    const mac = modifyRecipe(RECIPE_BY_ID['classic-mac-and-cheese']!, ['lower-sat-fat'], none);
    expect(mac.text.steps.join(' ')).toMatch(/Warm the olive oil/);
    expect(mac.text.steps.join(' ')).toMatch(/cheddar and mozzarella/);
  });

  it('handles grammar: singular/plural, titles and look-alike ingredients', () => {
    const p = modifyRecipe(RECIPE_BY_ID['classic-pancakes']!, ['vegan'], none);
    expect(p.text.steps.join(' ')).toMatch(/soy milk, flax “egg” and canola oil/);
    const toast = modifyRecipe(RECIPE_BY_ID['pb-banana-toast']!, ['nut-free'], none);
    expect(toast.text.title).toBe('Tahini banana toast');
    // "peanut butter" must not be treated as butter.
    const cookies = modifyRecipe(RECIPE_BY_ID['banana-oat-cookies']!, ['dairy-free'], none);
    expect(cookies.text.steps.join(' ')).toMatch(/peanut butter/);
  });

  it('saved and planned recipes are re-derived with adapted steps', () => {
    const card = cardFor('classic-fudgy-brownies', ['butter-canola-full'], 'Lighter fudgy brownies')!;
    expect(card.title).toBe('Lighter fudgy brownies');
    expect(card.steps.join(' ')).not.toMatch(/butter/i);
  });
});
