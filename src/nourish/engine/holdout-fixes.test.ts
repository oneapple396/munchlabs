/**
 * Regression tests for the fixes made after the Brainpower holdout (2026-11-15): spelling repair, texting
 * shorthand, open requests, creative-writing requests, direct food comparisons, "out of X" for familiar
 * recipes, and a saturated-fat limit that holds through later turns. The wordings here are deliberately
 * different from the holdout's, so they check the behaviour rather than the exact sentences.
 */
import { describe, expect, it } from 'vitest';
import { respond } from '.';
import { createRequest } from '../ai/engine';
import { toPreferenceContext } from '../ai/context';
import { createEmptyPreferences } from '../preferences/types';
import type { ConversationState, NourishAnswer } from '../ai/types';
import { RECIPE_BY_ID } from './data/recipes';
import { resolvedLines } from './plan';
import { calculateNutrition } from './nutrition/calculator';
import { correctSpelling, editDistance } from './nlp/spell';
import { extractSlots } from './nlp/slots';
import { normalize } from './nlp/text';

const T = new Date('2026-11-15T18:30:00');

function chat(...messages: string[]): NourishAnswer[] {
  const ctx = toPreferenceContext(createEmptyPreferences());
  let state: ConversationState | undefined;
  return messages.map((m) => {
    const a = respond(createRequest(m, ctx, state, T));
    state = a.state;
    return a;
  });
}
const lines = (a: NourishAnswer) => resolvedLines(RECIPE_BY_ID[a.recipe!.id]!, a.recipe!.ruleIds ?? []);
const ids = (a: NourishAnswer) => lines(a).filter((l) => !l.optional).map((l) => l.ingredientId);
const sat = (a: NourishAnswer) => calculateNutrition(lines(a), RECIPE_BY_ID[a.recipe!.id]!.servings).perServing.satFat ?? 0;
const recipe = (a: NourishAnswer) => RECIPE_BY_ID[a.recipe!.id]!;

describe('spelling repair', () => {
  it('measures edits, including swapped neighbours', () => {
    expect(editDistance('protien', 'protein', 2)).toBe(1);
    expect(editDistance('snak', 'snack', 1)).toBe(1);
    expect(editDistance('cat', 'dinner', 1)).toBeGreaterThan(1);
  });

  it('repairs misspelled food words', () => {
    const fixed = (m: string) => correctSpelling(m).text.toLowerCase();
    expect(fixed('chiken dinner')).toBe('chicken dinner');
    expect(fixed('brocoli pasta')).toBe('broccoli pasta');
    expect(fixed('protien snack')).toBe('protein snack');
    expect(fixed('vegatarian lunch')).toBe('vegetarian lunch');
    expect(fixed('avacado toast')).toBe('avocado toast');
    expect(fixed('cheezy pasta')).toBe('cheesy pasta');
  });

  it('never rewrites ordinary words, symptoms or pasted lists', () => {
    for (const m of ['I have stomach pain', 'make it nice and light', 'my mom wants something', 'plan my week', 'that sounds super good', 'along those lines', 'rice bowl please', 'bake a cake'])
      expect(correctSpelling(m).fixes, m).toEqual([]);
    expect(correctSpelling('2 cups choclate chips\n1 cup buter').fixes).toEqual([]);
  });

  it('answers the repaired request and says what it read', () => {
    const [a] = chat('chocolat snak pls');
    expect(recipe(a!).flavors).toContain('chocolate');
    expect(a!.notes.join(' ')).toMatch(/I read “chocolat” as “chocolate”/);
  });
});

describe('texting shorthand and open requests', () => {
  it('reads w/o and w/', () => {
    expect(normalize('lunch w/o cheese')).toBe('lunch without cheese');
    expect(normalize('tacos w/ beans')).toBe('tacos with beans');
    expect(extractSlots('dinner w/o dairy').diet).toContain('dairy-free');
  });

  it('keeps out what “w/o” leaves out', () => {
    const [a] = chat('lunch w/o cheese');
    expect(a!.recipe).toBeTruthy();
    expect(ids(a!).some((id) => /cheese|cheddar|mozzarella|parmesan|feta/.test(id))).toBe(false);
  });

  it('treats “dunno” and “not sure” as an open request', () => {
    for (const m of ['dunno', 'no idea tbh', 'not sure, anything']) expect(chat(m)[0]!.kind, m).toBe('recommendation');
    // But a real question that starts that way isn't an open request.
    expect(chat('not sure how much fiber is in lentils')[0]!.recipe).toBeUndefined();
  });
});

describe('requests Nourish declines', () => {
  it('declines creative writing, even about food', () => {
    for (const m of ['compose a haiku about ramen', 'can you write a song about tacos', 'tell me a story about pancakes']) {
      const [a] = chat(m);
      expect(a!.recipe, m).toBeUndefined();
      expect(a!.text).toMatch(/don’t write poems or stories/);
    }
  });

  it('still answers food requests that mention stories or songs', () => {
    expect(chat('a snack for story time')[0]!.recipe).toBeTruthy();
  });
});

describe('food comparisons', () => {
  it('answers which of two foods has less or more of a nutrient, with USDA numbers', () => {
    const [a] = chat('which is lower in saturated fat, coconut oil or canola oil?');
    expect(a!.recipe).toBeUndefined();
    expect(a!.text).toMatch(/^Canola oil has less saturated fat — about [\d.]+ g in canola oil and [\d.]+ g in/);
    const [b] = chat('what has more fiber: black beans or white rice');
    expect(b!.text).toMatch(/^Canned black beans have more fiber/);
  });

  it('flags comparisons between dry and cooked foods', () => {
    const [a] = chat('does oatmeal or quinoa have more fiber?');
    expect(a!.text).toMatch(/dry foods haven’t absorbed water/);
  });
});

describe('“I’m out of X” for a familiar recipe', () => {
  it('swaps the missing ingredient inside the recipe, with honest trade-offs', () => {
    const [a] = chat('no butter in the house but I want to make cookies');
    expect(a!.kind).toBe('modification');
    expect(ids(a!)).not.toContain('butter');
    expect(a!.recipe!.title).toMatch(/^Butter-free/);
    expect(a!.recipe!.steps.join(' ')).not.toMatch(/\bbutter\b/i);
    expect(a!.recipe!.steps.join(' ')).toMatch(/Chill the dough/);
    expect(a!.modification!.changes[0]!.confidence).toBe('experimental');
  });

  it('names the version for what it leaves out', () => {
    const [a] = chat('we ran out of eggs, can I still make brownies');
    expect(ids(a!)).not.toContain('egg');
    expect(a!.recipe!.title).toMatch(/^Egg-free/);
  });

  it('doesn’t read a food inside a recipe name as missing', () => {
    expect(extractSlots('out of eggs, banana bread?').exclude).toEqual(['egg']);
    expect(extractSlots('no banana bread please').avoidRecipeIds).toContain('classic-banana-bread');
  });

  it('the healthier cookie swaps still never replace all the butter with oil', () => {
    const [a] = chat('make my chocolate chip cookies lower in saturated fat');
    expect(a!.recipe!.ruleIds ?? []).not.toContain('butter-canola-cookie-pinch');
  });
});

describe('a saturated-fat limit holds through later turns', () => {
  it('keeps later answers at or below the accepted level, or keeps the dish', () => {
    const turns = chat('chocolate dessert tonight', 'a version with less sat fat', 'something crunchier', 'oh and no peanuts');
    const limit = sat(turns[1]!);
    for (const t of turns.slice(2)) {
      expect(sat(t)).toBeLessThanOrEqual(limit + 0.05);
      expect(recipe(t).flavors).toContain('chocolate');
    }
    expect(recipe(turns[2]!).textures.some((x) => x === 'crunchy' || x === 'crispy')).toBe(true);
  });
});

describe('craving suggestions (MVP check, 2026-11-18)', () => {
  const withPrefs = (patch: (p: ReturnType<typeof createEmptyPreferences>) => void, m: string) => {
    const p = createEmptyPreferences();
    patch(p);
    return respond(createRequest(m, toPreferenceContext(p), undefined, T));
  };
  const SAVORY = ['savory', 'salty', 'spicy', 'cheesy'];

  it('matches the flavor or texture of common cravings', () => {
    const cases: [string, (r: ReturnType<typeof recipe>) => boolean][] = [
      ['craving something salty and crunchy', (r) => r.flavors.includes('salty') && r.textures.some((t) => t === 'crunchy' || t === 'crispy')],
      ['something spicy for dinner', (r) => r.flavors.includes('spicy')],
      ['craving fries', (r) => r.textures.includes('crispy') && r.flavors.some((f) => SAVORY.includes(f))],
      ['something sour', (r) => r.flavors.includes('fresh')],
      ['craving pizza', (r) => r.kind === 'pizza'],
    ];
    for (const [m, ok] of cases) {
      const [a] = chat(m);
      expect(a!.kind, m).toBe('recommendation');
      expect(ok(recipe(a!)), `${m} → ${a!.recipe!.title}`).toBe(true);
    }
  });

  it('respects saved allergies, diets and dislikes', () => {
    const nut = withPrefs((p) => (p.food.allergies = ['peanuts', 'tree-nuts']), 'craving chocolate');
    expect(recipe(nut).flavors).toContain('chocolate');
    expect(nut.recipe!.fit?.status).not.toBe('conflict');
    expect(ids(nut).some((id) => /peanut|almond|walnut|pecan|cashew/.test(id))).toBe(false);
    const banana = withPrefs((p) => (p.food.dislikes = ['banana']), 'something sweet');
    expect(ids(banana)).not.toContain('banana');
  });

  it('when the exact craving can’t fit a diet, the closest match stays in the same family', () => {
    const pasta = withPrefs((p) => (p.food.patterns = ['gluten-free']), 'craving pasta');
    expect(recipe(pasta).flavors).not.toContain('sweet');
    const cheesy = withPrefs((p) => (p.food.patterns = ['vegan']), 'craving something cheesy');
    expect(recipe(cheesy).flavors.some((f) => SAVORY.includes(f))).toBe(true);
    const burger = withPrefs((p) => (p.food.patterns = ['vegan']), 'craving a burger');
    expect(recipe(burger).flavors).not.toContain('sweet');
  });
});
