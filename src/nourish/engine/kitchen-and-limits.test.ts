/**
 * The kitchen memory (what you have and don't have, kept strictly for the conversation), honest answers to
 * requests that can't be done, and three earlier known issues (2026-11-18).
 */
import { describe, expect, it } from 'vitest';
import { respond } from '.';
import { createRequest } from '../ai/engine';
import { toPreferenceContext } from '../ai/context';
import { createEmptyPreferences } from '../preferences/types';
import type { ConversationState, NourishAnswer } from '../ai/types';
import { RECIPE_BY_ID } from './data/recipes';
import { resolvedLines } from './plan';
import { extractSlots } from './nlp/slots';

const T = new Date('2026-11-18T18:30:00');
type Prefs = ReturnType<typeof createEmptyPreferences>;

function chat(messages: string[], patch: (p: Prefs) => void = () => {}): NourishAnswer[] {
  const p = createEmptyPreferences();
  patch(p);
  const ctx = toPreferenceContext(p);
  let state: ConversationState | undefined;
  return messages.map((m) => {
    const a = respond(createRequest(m, ctx, state, T));
    state = a.state;
    return a;
  });
}
const ids = (a: NourishAnswer) => (a.recipe ? resolvedLines(RECIPE_BY_ID[a.recipe.id]!, a.recipe.ruleIds ?? []).filter((l) => !l.optional).map((l) => l.ingredientId) : []);

describe('known issues fixed', () => {
  it('answers stomach pain with care and a doctor, not a recipe', () => {
    for (const m of ['I have stomach pain', 'my tummy hurts after lunch', 'I feel sick and bloated']) {
      const [a] = chat([m]);
      expect(a!.recipe, m).toBeUndefined();
      expect(a!.kind).toBe('boundary');
      expect(a!.text).toMatch(/doctor/);
    }
    // Food requests that mention the stomach are still food requests.
    expect(chat(['something easy on the stomach for dinner'])[0]!.recipe).toBeTruthy();
  });

  it('reads “nice and light” as a craving, not a pantry list', () => {
    const [a] = chat(['nice and light']);
    expect(a!.kind).toBe('recommendation');
    expect(a!.text).not.toMatch(/with what you have/i);
  });

  it('a dish turned down by name is never offered, and something else is', () => {
    const [a] = chat(['no banana bread please, something else']);
    expect(a!.recipe!.id).not.toBe('classic-banana-bread');
    expect(a!.text).toMatch(/^No banana bread/);
    expect(extractSlots('no banana bread please').exclude).not.toContain('banana');
    const [b, c] = chat(['anything but brownies', 'another option']);
    expect(b!.recipe!.id).not.toBe('classic-fudgy-brownies');
    expect(RECIPE_BY_ID[b!.recipe!.id]!.mealTypes).toContain('dessert');
    expect(c!.recipe!.id).not.toBe('classic-fudgy-brownies');
  });
});

describe('requests that can’t be done are explained', () => {
  it('a contradiction in the request', () => {
    const [a] = chat(['a nut-free almond cake']);
    expect(a!.text).toMatch(/^I can’t make that nut-free: almonds are tree nuts\./);
    expect(ids(a!)).not.toContain('almonds');
    const [b] = chat(['vegan scrambled eggs']);
    expect(b!.text).toMatch(/can’t make that vegan/);
    expect(ids(b!)).not.toContain('egg');
  });

  it('lactose-free cow’s milk: says why, mentions the store product, offers a swap', () => {
    const [a] = chat(['a lactose-free cup of cow’s milk']);
    expect(a!.recipe).toBeUndefined();
    expect(a!.text).toMatch(/can’t make that lactose-free/);
    const more = (a!.paragraphs ?? []).join(' ');
    expect(more).toMatch(/sold in stores/);
    expect(more).toMatch(/soy milk/);
  });

  it('a food that clashes with a saved allergy or diet', () => {
    const [a] = chat(['almond cake for dessert'], (p) => (p.food.allergies = ['tree-nuts']));
    expect(a!.text).toMatch(/because of your tree nut allergy/);
    const [b] = chat(['chicken for dinner'], (p) => (p.food.patterns = ['vegetarian']));
    expect(b!.text).toMatch(/because of your vegetarian diet: chicken breast is meat/);
    expect(ids(b!)).not.toContain('chicken-breast');
  });

  it('a recipe that can only be partly adapted is not labelled as fully adapted', () => {
    const [a] = chat(['make my mac and cheese dairy-free']);
    expect(a!.text).toMatch(/^I can’t make .* fully dairy-free: cheddar cheese is dairy/);
    expect(a!.recipe!.title).not.toMatch(/dairy-free/i);
  });

  it('still answers substitution questions about those foods', () => {
    expect(chat(['what can I use instead of almonds?'], (p) => (p.food.allergies = ['tree-nuts']))[0]!.kind).toBe('substitution');
  });
});

describe('the kitchen is remembered strictly', () => {
  it('reads what you have and don’t have', () => {
    const s = extractSlots('I have eggs, spinach and rice but no milk or butter');
    expect(s.kitchenHave).toEqual(['egg', 'spinach', 'white-rice']);
    expect(s.kitchenMissing).toEqual(['milk', 'butter']);
    expect(extractSlots('no cheese on it please').kitchenMissing).toEqual([]);
    expect(extractSlots('pasta with chicken').kitchenHave).toEqual([]);
    expect(extractSlots('I’m allergic to eggs').kitchenMissing).toEqual([]);
  });

  it('never uses a missing ingredient anywhere later in the conversation', () => {
    const later = ['what’s for dinner?', 'something sweet', 'another option', 'pancakes', 'start over, a quick breakfast', 'chocolate chip cookies', 'brownies', 'banana bread', 'mac and cheese', 'something creamy'];
    const answers = chat(['I’m out of milk and butter', ...later]);
    expect(answers[0]!.notes.join(' ')).toMatch(/I’ll remember that you don’t have milk or butter/);
    for (const [i, a] of answers.slice(1).entries()) {
      if (!a.recipe) continue;
      const used = ids(a);
      // A card may only still list one when no swap exists, and then it must say so.
      if (used.includes('milk') || used.includes('butter')) expect(a.text + a.notes.join(' '), later[i]).toMatch(/isn’t right for you|can’t|no tested swap|don’t have a tested swap/);
    }
    expect(answers.at(-1)!.state.kitchen).toEqual({ have: [], missing: ['milk', 'butter'] });
  });

  it('prefers what you have, and forgets on request or when you get it back', () => {
    const [a, b, c, d] = chat(['I have tofu and broccoli', 'what’s for dinner?', 'I bought milk', 'forget what I have']);
    expect(ids(b!).some((id) => id === 'tofu' || id === 'broccoli')).toBe(true);
    expect(a!.state.kitchen!.have).toEqual(['tofu', 'broccoli']);
    expect(c!.state.kitchen!.have).toContain('milk');
    expect(d!.text).toMatch(/forgotten what you told me about your kitchen/);
    expect(d!.state.kitchen).toEqual({ have: [], missing: [] });
  });

  it('a later “I have X” undoes “I’m out of X”', () => {
    const [, b, c] = chat(['I’m out of eggs', 'I just bought eggs', 'brownies']);
    expect(b!.state.kitchen!.missing).toEqual([]);
    expect(ids(c!)).toContain('egg');
  });

  it('says so when you ask for a dish built on what you don’t have', () => {
    const [, b] = chat(['no eggs left', 'make me an omelette']);
    expect(b!.text).toMatch(/you don’t have egg/i);
    expect(ids(b!)).not.toContain('egg');
  });
});
