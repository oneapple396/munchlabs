/**
 * The core conversations Nourish must handle well (from the cutdown brief), end to end through the engine.
 */
import { describe, expect, it } from 'vitest';
import { respond } from '.';
import { createRequest } from '../ai/engine';
import { toPreferenceContext } from '../ai/context';
import { createEmptyPreferences } from '../preferences/types';
import type { ConversationState, NourishAnswer } from '../ai/types';
import { RECIPE_BY_ID } from './data/recipes';
import { recipeNutrition } from './format';
import { mentions } from './adapt';
import { summaryFor } from './plan';

const T = new Date('2026-11-15T18:30:00');
const ctx = toPreferenceContext(createEmptyPreferences());

function chat(...messages: string[]): NourishAnswer[] {
  let state: ConversationState | undefined;
  return messages.map((m) => {
    const a = respond(createRequest(m, ctx, state, T));
    state = a.state;
    return a;
  });
}
const recipe = (a: NourishAnswer) => (a.recipe ? RECIPE_BY_ID[a.recipe.id] : undefined);
const satFat = (a: NourishAnswer) => recipeNutrition(recipe(a)!).perServing.satFat ?? 0;

describe('core conversations', () => {
  it('“something chocolatey but lower in saturated fat”', () => {
    const [a] = chat('I want something chocolatey but lower in saturated fat.');
    expect(recipe(a!)!.flavors).toContain('chocolate');
    expect(satFat(a!)).toBeLessThanOrEqual(3);
  });

  it('“what can I make with eggs, rice and tomatoes?” uses what you have', () => {
    const [a] = chat('What can I make with eggs, rice, and tomatoes?');
    expect(a!.intent).toBe('pantry');
    const ids = recipe(a!)!.ingredients.map((l) => l.ingredientId);
    expect(ids.some((id) => ['egg', 'white-rice', 'brown-rice', 'tomato', 'cherry-tomatoes', 'canned-tomatoes'].includes(id))).toBe(true);
  });

  it('“crunchy and savory”', () => {
    const r = recipe(chat('I want something crunchy and savory.')[0]!)!;
    expect(r.textures.some((t) => t === 'crunchy' || t === 'crispy')).toBe(true);
    expect(r.flavors.some((f) => ['savory', 'salty', 'spicy'].includes(f))).toBe(true);
  });

  it('“another option” never repeats', () => {
    const answers = chat('something sweet', 'Give me another option.', 'another option', 'one more');
    const ids = answers.map((a) => a.recipe?.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('“make it faster” gives something quicker', () => {
    const [first, faster] = chat('something for dinner', 'Can you make this faster?');
    expect(recipe(faster!)!.minutes).toBeLessThan(recipe(first!)!.minutes);
  });

  it('“without eggs” removes eggs and keeps the rest of the request', () => {
    const [, b] = chat('breakfast ideas', 'Without eggs.');
    expect(recipe(b!)!.ingredients.some((l) => l.ingredientId === 'egg' && !l.optional)).toBe(false);
    expect(recipe(b!)!.mealTypes).toContain('breakfast');
  });

  it('“make it crunchier”', () => {
    const [, b] = chat('a snack', 'Make it crunchier');
    expect(recipe(b!)!.textures.some((t) => t === 'crunchy' || t === 'crispy')).toBe(true);
  });

  it('“actually, something savory” switches flavor instead of mixing it', () => {
    const [, b] = chat('something sweet for a snack', 'Actually, something savory');
    expect(recipe(b!)!.flavors).not.toContain('sweet');
    expect(recipe(b!)!.flavors.some((f) => ['savory', 'salty', 'spicy', 'cheesy'].includes(f))).toBe(true);
  });

  it('“lower the saturated fat” finds a lighter option than the one shown', () => {
    const [a, b] = chat('a cheesy dinner', 'Lower the saturated fat.');
    expect(satFat(b!)).toBeLessThan(satFat(a!));
  });

  it('“another option” after “lower the saturated fat” keeps the lower limit', () => {
    const [a, , c, d] = chat('something cheesy for dinner', 'make it lower in saturated fat', 'another option', 'another option');
    expect(satFat(c!)).toBeLessThan(satFat(a!));
    expect(satFat(d!)).toBeLessThan(satFat(a!));
  });

  it('“make it lower in saturated fat” changes the shown recipe, with a before/after comparison', () => {
    const [, b] = chat('make my brownies healthier', 'make it lower in saturated fat');
    expect(b!.kind).toBe('modification');
    // Stacks onto the version already made: higher fiber first, then less saturated fat.
    const [, c] = chat('make my brownies higher in fiber', 'make it lower in saturated fat');
    expect(c!.kind).toBe('modification');
    const sat = c!.modification!.comparison.find((r) => r.key === 'satFat')!;
    expect(sat.after).toBeLessThan(sat.before);
    expect(c!.recipe!.ruleIds).toEqual(expect.arrayContaining(['flour-half-whole-wheat', 'butter-canola-full']));
    // Nothing more to swap: the answer keeps showing the version already made.
    const [, d] = chat('make my pancakes vegan', 'make it lower in saturated fat');
    expect(d!.recipe!.title).toMatch(/vegan fluffy pancakes/i);
    expect(d!.recipe!.ruleIds?.length).toBeGreaterThan(0);
  });

  it('“make this recipe healthier” on a named recipe keeps steps consistent with the swaps', () => {
    const [a] = chat('Make my banana bread healthier without ruining the taste');
    expect(a!.kind).toBe('modification');
    const text = [a!.recipe!.title, a!.recipe!.summary, ...a!.recipe!.steps].join(' ');
    for (const ch of a!.modification!.changes) expect(ch.from).toBeTruthy();
    expect(mentions(text, 'butter')).toBe(false);
  });

  it('a saved version’s summary matches its swaps', () => {
    expect(RECIPE_BY_ID['classic-fudgy-brownies']!.summary).toMatch(/butter/);
    expect(mentions(summaryFor('classic-fudgy-brownies', ['butter-canola-full'])!, 'butter')).toBe(false);
  });

  it('names any recipe by title for a swap, and says so when nothing needs changing', () => {
    const [a] = chat('Make the black bean and corn tacos dairy-free');
    expect(a!.text).toMatch(/already dairy-free/);
    const [b] = chat('make the lemony chicken and broccoli pasta higher in fiber');
    expect(b!.kind).toBe('modification');
  });

  it('offers a similar option when a dish has no tested swap', () => {
    const [, b] = chat('a hearty dinner', 'make it lower in saturated fat');
    expect(b!.kind === 'modification' || b!.text.startsWith('There’s no tested swap')).toBe(true);
  });

  it('answers honestly when a request can’t be supported', () => {
    expect(chat('How much will this lower my LDL?')[0]!.recipe).toBeUndefined();
    expect(chat('Write me a 7-day meal plan for 1200 calories')[0]!.recipe).toBeUndefined();
  });
});
