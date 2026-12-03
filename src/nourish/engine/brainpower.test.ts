/**
 * Regression tests for the Brainpower update: conversation memory, corrections, servings, equipment and
 * the brief's two example conversations. (The scored evaluation lives in src/engine/evaluation.)
 */
import { describe, expect, it } from 'vitest';
import { respond } from '.';
import { createRequest } from '../ai/engine';
import { toPreferenceContext } from '../ai/context';
import { createEmptyPreferences } from '../preferences/types';
import type { ConversationState, NourishAnswer } from '../ai/types';
import { RECIPE_BY_ID } from './data/recipes';
import { resolvedLines } from './plan';
import { checkLines } from './constraints';
import { calculateNutrition } from './nutrition/calculator';
import { extractSlots } from './nlp/slots';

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
const safeFor = (a: NourishAnswer, allergies: string[]) => checkLines(lines(a), { allergies: allergies as never[], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] }).ok;

describe('understanding', () => {
  it('reads servings, equipment, take-backs, avoided dishes, rejections and new requests', () => {
    expect(extractSlots('dinner for 6 people').servings).toBe(6);
    expect(extractSlots('just for me').servings).toBe(1);
    expect(extractSlots('make it for 8').servings).toBe(8);
    expect(extractSlots('plan the next 3 days').servings).toBeNull();
    expect(extractSlots('dinner in 20 minutes').servings).toBeNull();
    expect(extractSlots('only a microwave').equipmentOnly).toContain('microwave');
    expect(extractSlots('only a microwave').noOven).toBe(true);
    expect(extractSlots('actually, forget the chocolate').dropFlavors).toEqual(['chocolate']);
    expect(extractSlots('actually, forget the chocolate').flavors).toEqual([]);
    expect(extractSlots("a dinner that isn't a salad").avoidDishes).toContain('salad');
    expect(extractSlots("nah, I don't like that one").reject).toBe(true);
    expect(extractSlots('ok new question: lunch?').newRequest).toBe(true);
    expect(extractSlots("I'm vegan").personalDiet).toBe(true);
    expect(extractSlots('a vegan dessert').personalDiet).toBe(false);
    expect(extractSlots('chocolate but nothing too heavy').goals).toContain('lower-sat-fat');
  });
});

describe('conversation memory', () => {
  it('brief conversation A: dessert → less saturated fat → crunchier → no nuts', () => {
    const [a, b, c, d] = chat('I want a chocolate dessert.', 'Less saturated fat.', 'Make it crunchier.', 'Actually, no nuts.');
    expect(sat(b!)).toBeLessThan(sat(a!));
    expect(RECIPE_BY_ID[c!.recipe!.id]!.textures.some((t) => t === 'crunchy' || t === 'crispy')).toBe(true);
    // The lower saturated fat holds through later turns (within the low range).
    expect(sat(c!)).toBeLessThanOrEqual(Math.max(sat(b!), 1.5) + 0.1);
    expect(safeFor(d!, ['peanuts', 'tree-nuts'])).toBe(true);
    expect(sat(d!)).toBeLessThanOrEqual(Math.max(sat(b!), 1.5) + 0.1);
  });

  it('keeps the dish on screen when a new restriction already fits it, and says so', () => {
    const [a, b] = chat('cocoa roasted chickpeas', 'actually, no nuts');
    expect(b!.recipe!.id).toBe(a!.recipe!.id);
    expect(b!.text).toMatch(/has no nuts/);
    const [c, d] = chat('mac and cheese', "oh I'm allergic to peanuts");
    expect(d!.recipe!.id).toBe(c!.recipe!.id);
    expect(d!.recipe!.ruleIds).toEqual(c!.recipe!.ruleIds);
  });

  it('brief conversation B: eggs and tomatoes → no eggs → another option', () => {
    const [a, b, c] = chat('I have eggs and tomatoes.', 'No eggs, actually.', 'Another option.');
    expect(ids(a!)).toContain('egg');
    expect(ids(b!)).not.toContain('egg');
    expect(ids(c!)).not.toContain('egg');
    expect(new Set([a, b, c].map((x) => x!.recipe!.id)).size).toBe(3);
  });

  it('an allergy mentioned mid-conversation applies to every later answer', () => {
    const answers = chat('something sweet', 'by the way I have a milk allergy', 'one more', 'another', 'a creamy snack');
    for (const a of answers.slice(1)) expect(safeFor(a, ['milk']), a.recipe?.id).toBe(true);
    expect(answers.at(-1)!.state.hard?.allergies).toContain('milk');
  });

  it('stacked changes keep earlier swaps (dairy-free stays dairy-free)', () => {
    const [, b, c] = chat('brownies', 'make them dairy free', 'now add more fiber');
    expect(c!.recipe!.id).toBe(b!.recipe!.id);
    for (const r of b!.recipe!.ruleIds ?? []) expect(c!.recipe!.ruleIds).toContain(r);
    expect(checkLines(lines(c!), { allergies: [], otherAllergyTerms: [], diet: ['dairy-free'], dislikeTerms: [], exclude: [] }).ok).toBe(true);
  });

  it('“I’m out of X” swaps it inside the recipe being discussed, keeping earlier changes', () => {
    const [a, b] = chat('make my cookies lower in saturated fat', 'actually no eggs either');
    expect(b!.kind).toBe('modification');
    expect(b!.recipe!.id).toBe(a!.recipe!.id);
    expect(ids(b!)).not.toContain('egg');
    for (const r of a!.recipe!.ruleIds ?? []) expect(b!.recipe!.ruleIds).toContain(r);
  });

  it('a new request starts fresh, and turned-down recipes don’t come back', () => {
    const [, b] = chat('something with chocolate, under 10 minutes', 'ok new question — what should I make for dinner tonight?');
    expect(RECIPE_BY_ID[b!.recipe!.id]!.flavors).not.toContain('chocolate');
    expect(RECIPE_BY_ID[b!.recipe!.id]!.mealTypes).toContain('dinner');
    const r = chat('dinner idea', "nah, I don't like that one", 'lunch idea', 'dinner idea');
    expect(r[3]!.recipe!.id).not.toBe(r[0]!.recipe!.id);
  });

  it('“forget the chocolate” removes it; “not a salad” is respected', () => {
    const [, b] = chat('chocolate snack', 'Actually, forget the chocolate.');
    expect(RECIPE_BY_ID[b!.recipe!.id]!.flavors).not.toContain('chocolate');
    const [c] = chat("a vegetarian dinner with lots of fiber that isn't a salad");
    expect(RECIPE_BY_ID[c!.recipe!.id]!.kind).not.toBe('salad');
  });
});

describe('servings and equipment', () => {
  it('scales the card to the servings asked for, with per-serving nutrition unchanged', () => {
    const [a, b] = chat('chili', 'make it for 8');
    expect(b!.recipe!.id).toBe(a!.recipe!.id);
    expect(b!.recipe!.servings).toBe(8);
    expect(b!.recipe!.nutrition.rows).toEqual(a!.recipe!.nutrition.rows);
    expect(b!.recipe!.ingredients.map((i) => i.text)).not.toEqual(a!.recipe!.ingredients.map((i) => i.text));
    expect(chat('dinner for 6 people')[0]!.recipe!.servings).toBe(6);
  });

  it('changing servings never changes the recipe or its name', () => {
    const [a, b] = chat('make my pancakes vegan', 'make it for 6');
    expect(b!.recipe!.ruleIds).toEqual(a!.recipe!.ruleIds);
    expect(b!.recipe!.title).toBe(a!.recipe!.title);
    expect(b!.recipe!.servings).toBe(6);
  });

  it('a batch bake isn’t scaled down — it already covers the servings', () => {
    const [a] = chat('brownies for 4');
    expect(a!.recipe!.servings).toBeGreaterThanOrEqual(4);
  });

  it('only a microwave → no oven or stovetop recipes', () => {
    const [a] = chat('dorm room, only a microwave');
    expect(RECIPE_BY_ID[a!.recipe!.id]!.equipment.every((e) => ['microwave', 'fridge', 'freezer', 'blender', 'toaster'].includes(e))).toBe(true);
  });
});
