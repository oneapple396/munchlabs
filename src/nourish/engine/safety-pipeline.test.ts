import { describe, expect, it } from 'vitest';
import { allergensInText } from './allergens';
import { checkLines } from './constraints';
import { modifyRecipe } from './modify';
import { fitFor, generatePlan, prefsConstraints } from './plan';
import { RECIPES, RECIPE_BY_ID } from './data/recipes';
import { respond } from '.';
import { createRequest } from '../ai/engine';
import { toPreferenceContext } from '../ai/context';
import { createEmptyPreferences, type Allergen, type Preferences } from '../preferences/types';
import type { NourishAnswer } from '../ai/types';

const T = new Date('2026-11-11T13:00:00');
const none = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };

function prefs(f: (p: Preferences) => void = () => {}) {
  const p = createEmptyPreferences();
  f(p);
  return toPreferenceContext(p);
}
const ask = (m: string, ctx = prefs()) => respond(createRequest(m, ctx, undefined, T)) as NourishAnswer;
const lines = (id: string) => RECIPE_BY_ID[id]!.ingredients;

describe('allergen vocabulary (aliases and derivatives)', () => {
  it.each<[string, Allergen[]]>([
    ['lactose intolerant', ['milk']],
    ['casein', ['milk']],
    ['whey protein', ['milk']],
    ['peanut butter', ['peanuts']],
    ['almond milk', ['tree-nuts']],
    ['cashews', ['tree-nuts']],
    ['tree nuts', ['tree-nuts']],
    ['shrimp', ['shellfish']],
    ['tahini', ['sesame']],
    ['tofu', ['soy']],
    ['gluten', ['wheat']],
  ])('“%s” → %j', (text, expected) => {
    expect(allergensInText(text).sort()).toEqual([...expected].sort());
  });

  it('treats a bare nut allergy as both tree nuts and peanuts', () => {
    expect(allergensInText('nut allergy').sort()).toEqual(['peanuts', 'tree-nuts']);
  });
});

describe('three-level fit: compatible, check labels, conflict', () => {
  it('blocks a direct allergen', () => {
    const r = checkLines(lines('pb-banana-toast'), { ...none, allergies: ['peanuts'] });
    expect(r.status).toBe('conflict');
  });

  it('blocks allergens typed as free text aliases', () => {
    expect(checkLines(lines('classic-fudgy-brownies'), { ...none, otherAllergyTerms: ['lactose'] }).status).toBe('conflict');
    expect(checkLines(lines('banana-walnut-oatmeal'), { ...none, otherAllergyTerms: ['cashews'] }).status).toBe('conflict');
  });

  it('asks for label checks on packaged ingredients instead of claiming safety', () => {
    // Toast has no peanut conflict for a milk allergy, but bread is a packaged product.
    const r = checkLines(lines('avocado-egg-toast'), { ...none, allergies: ['milk'] });
    expect(r.status).toBe('check-labels');
    expect(r.cautions.join(' ')).toMatch(/whole-wheat bread/);
  });

  it('is compatible only when nothing needs verifying', () => {
    expect(checkLines(lines('cottage-cheese-pineapple'), { ...none, allergies: ['peanuts'] }).status).toBe('compatible');
  });
});

describe('restrictions across the pipeline', () => {
  it('recommendations never include a saved allergen (every recipe-level allergen)', () => {
    for (const a of ['milk', 'eggs', 'peanuts', 'tree-nuts', 'wheat', 'soy', 'sesame', 'fish'] as Allergen[]) {
      const d = ask('something for dinner', prefs((p) => (p.food.allergies = [a])));
      if (!d.recipe) continue;
      const recipe = RECIPE_BY_ID[d.recipe.id]!;
      expect(checkLines(recipe.ingredients.filter((l) => !l.optional), { ...none, allergies: [a] }).ok, `${a}: ${recipe.id}`).toBe(true);
      expect(d.recipe.fit?.status).not.toBe('conflict');
    }
  });

  it('honours allergies typed in chat with derivative words', () => {
    const d = ask('I’m allergic to whey — something chocolatey');
    expect(d.recipe).toBeTruthy();
    expect(checkLines(RECIPE_BY_ID[d.recipe!.id]!.ingredients.filter((l) => !l.optional), { ...none, allergies: ['milk'] }).ok).toBe(true);
  });

  it('substitutions never introduce something the person can’t eat', () => {
    // Nut-free toast would normally use tahini, but not for someone allergic to sesame.
    const m = modifyRecipe(RECIPE_BY_ID['pb-banana-toast']!, ['nut-free'], { ...none, allergies: ['sesame', 'peanuts'] });
    expect(m.lines.some((l) => l.ingredientId === 'tahini')).toBe(false);
  });

  it('says clearly when a modified recipe still conflicts', () => {
    const d = ask('make mac and cheese healthier', prefs((p) => (p.food.allergies = ['milk'])));
    expect(d.kind).toBe('modification');
    expect(d.text).toMatch(/can’t make .* fully dairy-free|still isn’t right for you/);
    expect(d.recipe?.fit?.status).toBe('conflict');
  });

  it('checks conflicting preferences (vegan who mentions cheese gets no cheese recipe)', () => {
    const d = ask('something cheesy', prefs((p) => (p.food.patterns = ['vegan'])));
    if (d.recipe) expect(checkLines(RECIPE_BY_ID[d.recipe.id]!.ingredients.filter((l) => !l.optional), { ...none, diet: ['vegan'] }).ok).toBe(true);
  });

  it('flags saved recipes when an allergy is added later', () => {
    const before = fitFor('classic-mac-and-cheese', [], prefsConstraints(prefs()));
    expect(before).toBeNull(); // no restrictions, no verdict
    const after = fitFor('classic-mac-and-cheese', [], prefsConstraints(prefs((p) => (p.food.otherAllergies = ['casein']))));
    expect(after?.status).toBe('conflict');
  });

  it('meal plans respect allergies, including typed aliases', () => {
    const ctx = prefs((p) => (p.food.otherAllergies = ['lactose', 'shrimp']));
    const plan = generatePlan({ startDate: '2026-11-11', days: 7, slots: ['breakfast', 'lunch', 'dinner'] }, ctx);
    expect(plan.length).toBeGreaterThan(0);
    for (const s of plan) expect(checkLines(RECIPE_BY_ID[s.recipeId]!.ingredients.filter((l) => !l.optional), { ...none, allergies: ['milk'] }).ok, s.recipeId).toBe(true);
  });

  it('every recipe has structured allergen data for every ingredient', () => {
    for (const r of RECIPES) for (const l of r.ingredients) expect(checkLines([l], none).status).toBe('compatible');
  });
});
