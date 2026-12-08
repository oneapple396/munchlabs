import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { grownUpStep, KID_SAFETY, kidGuide, kidNutrition, kidRecipes, FILTERS, kidTips, WORLD } from '../kitchen/kidKitchen';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import { validateScene } from '../nourish/kitchen/scene/schema';

beforeAll(() => preloadPages());

const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};
const next = () => screen.getAllByRole('button', { name: /Start cooking|Next step|Finish/ }).at(-1)!;

describe('the Kitchen: which recipes', () => {
  const kids = kidRecipes();
  it('offers real variety: breakfasts, meals, snacks and treats', () => {
    expect(kids.length).toBeGreaterThanOrEqual(60);
    for (const g of ['breakfast', 'meals', 'snacks', 'treats'] as const) expect(kids.filter((r) => r.group === g).length, g).toBeGreaterThanOrEqual(5);
  });
  it('has separate Lunch and Dinner tabs, each with plenty, and every lunch-or-dinner dish in at least one', () => {
    expect(FILTERS.map((f) => f.label)).toEqual(['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Sweet treats']);
    const lunch = kids.filter(FILTERS[1]!.has).length;
    const dinner = kids.filter(FILTERS[2]!.has).length;
    expect(lunch).toBeGreaterThanOrEqual(5);
    expect(dinner).toBeGreaterThanOrEqual(5);
    for (const r of kids.filter((k) => k.group === 'meals')) expect(FILTERS.some((f) => f.has(r)), r.id).toBe(true);
  });
  it('never offers raw meat, chicken or fish', () => {
    for (const r of kids) {
      const kinds = kidGuide(r.id)!.steps.flatMap((s) => s.safety.map((n) => n.kind));
      expect(kinds, r.id).not.toContain('raw-meat');
    }
  });
  it('every knife, heat, blender, grater or can step is a grown-up step', () => {
    for (const r of kids)
      for (const s of kidGuide(r.id)!.steps)
        if (s.safety.some((n) => ['knife', 'stove', 'oven', 'boiling', 'blender', 'grater', 'can'].includes(n.kind))) expect(grownUpStep(s), `${r.id} ${s.text}`).toBe(true);
  });
  it('draws every step of every recipe with known pieces only', () => {
    for (const r of kids)
      for (const s of kidGuide(r.id)!.steps) {
        expect(s.scenes.length, `${r.id} ${s.id}`).toBeGreaterThan(0);
        for (const sc of s.scenes) expect(validateScene(sc), `${r.id} ${s.id} ${sc.action}`).toEqual([]);
      }
  });
  it('never talks about calories, saturated fat, cholesterol or dieting', () => {
    const adult = /calor|kcal|saturated|cholesterol|\bldl\b|heart-healthy|diet|weight loss/i;
    for (const t of Object.values(KID_SAFETY)) expect(t).not.toMatch(adult);
    for (const r of kids) {
      const g = kidGuide(r.id)!;
      for (const s of g.steps) expect(s.text, r.id).not.toMatch(adult);
      for (const t of kidTips(RECIPE_BY_ID[r.id]!.tips ?? [])) expect(t, r.id).not.toMatch(adult);
    }
  });
  it('lists allergens from the ingredients', () => {
    expect(kids.find((r) => r.id === 'apple-pb-crunch')!.allergens).toContain('peanuts');
  });
  it('cooks around the world: at least five recipes from each cuisine on the chips', () => {
    for (const w of WORLD) expect(kids.filter((r) => r.cuisine === w.label).length, w.label).toBeGreaterThanOrEqual(5);
  });
  it('shows what one serving holds for every recipe, from complete USDA data', () => {
    for (const r of kids) {
      const n = kidNutrition(r.id);
      expect(n, r.id).not.toBeNull();
      expect(n!.carbs + n!.protein + n!.fat, r.id).toBeGreaterThan(0);
    }
  });
  it('never asks a child to cut the same thing twice', () => {
    const CUT = /^(cut|slice|thinly slice|dice|chop|finely chop|mince|grate|peel|shred|trim)\b/i;
    for (const r of kids) {
      const g = kidGuide(r.id)!;
      const prepped = new Set(g.steps.filter((s) => s.phase === 'prep').flatMap((s) => s.ingredients.map((i) => i.ingredientId)));
      const again = g.steps.filter((s) => s.phase === 'cook' && CUT.test(s.text) && s.ingredients.length && s.ingredients.every((i) => prepped.has(i.ingredientId)));
      expect(again.map((s) => s.text), r.id).toEqual([]);
    }
  });
});

describe('the Kitchen: cooking', () => {
  it('hides the recipes until the child asks; each one found is kept', () => {
    localStorage.removeItem('ml.kitchen-found');
    open('#/kitchen');
    expect(screen.getByRole('link', { name: /^Recipes$/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { name: 'What do you want to cook?' })).toBeInTheDocument();
    expect(screen.queryAllByRole('link', { name: /min ·|Overnight|grown-up step/ })).toHaveLength(0);
    expect(screen.getByText(/No recipes yet/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('What would you like to cook?'), { target: { value: 'something crunchy and chocolatey' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByRole('heading', { name: /Recipes you’ve learned/ })).toHaveTextContent(`1 of ${kidRecipes().length}`);
    expect(JSON.parse(localStorage.getItem('ml.kitchen-found')!)).toHaveLength(1);
  });

  it('a recipe with grown-up steps starts only once a grown-up is helping, asked once at the start', () => {
    open('#/kitchen/apple-pb-crunch');
    expect(screen.getByText(/one grown-up step/)).toBeInTheDocument();
    expect(screen.getByText(/This has peanuts/)).toBeInTheDocument();
    expect(next()).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'A grown-up is helping me' }));
    expect(next()).toBeEnabled();
    fireEvent.click(next());
    const g = kidGuide('apple-pb-crunch')!;
    expect(grownUpStep(g.steps[0]!)).toBe(true);
    // The grown-up step still says who does the risky part, without asking again.
    expect(screen.getByText(/Grown-up step\./)).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'A grown-up is helping me' })).toBeNull();
    expect(next()).toBeEnabled();
    // Every step plays through to the end, and the child sees what they made.
    for (let i = 0; i < g.steps.length; i++) act(() => void fireEvent.click(next()));
    expect(screen.getByRole('heading', { name: /You made apple slices/ })).toBeInTheDocument();
  });

  it('explains cooking words and shows the animated picture with a text alternative', () => {
    open('#/kitchen/apple-pb-crunch');
    fireEvent.click(screen.getByRole('checkbox', { name: 'A grown-up is helping me' }));
    fireEvent.click(next());
    expect(screen.getByRole('img', { name: /./ })).toBeInTheDocument();
    const word = screen.getByRole('button', { name: 'Slice' });
    fireEvent.click(word);
    expect(word).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('status').some((s) => /Slice:/.test(s.textContent ?? ''))).toBe(true);
  });

  it('a recipe that is not for kids is not offered', () => {
    const notKid = Object.keys(RECIPE_BY_ID).find((id) => !kidRecipes().some((r) => r.id === id))!;
    open(`#/kitchen/${notKid}`);
    expect(screen.getByText(/isn’t in the Kitchen/)).toBeInTheDocument();
  });
});

describe('the Kitchen: step wording', () => {
  it('never leaves a place on its own as a step ("In a small bowl.")', () => {
    for (const r of kidRecipes()) for (const s of kidGuide(r.id)!.steps) expect(s.text, r.id).not.toMatch(/^(in|into|on|onto) [a-z ,-]{2,40}\.$/i);
    expect(kidGuide('microwave-berry-crumble-mug')!.steps.some((s) => /^In a small bowl, rub the oats/.test(s.text))).toBe(true);
  });
});

/* ------------------------------------------------------------------ The Kitchen helper: Nourish's AI, for children */

import { askKitchen } from '../kitchen/askKitchen';
import { createRequest } from '../nourish/ai/engine';
import { respond } from '../nourish/engine';
import { intentModel } from '../nourish/engine/nlp/classifier';
import { EMPTY_STATE } from '../nourish/engine/understand';

const NOW = new Date('2026-12-02T12:00:00Z');
const kidIds = () => new Set(kidRecipes().map((r) => r.id));

describe('the Kitchen helper runs Nourish’s real AI', () => {
  it('the trained classifier is loaded and predicts intents', () => {
    const m = intentModel();
    expect(m.predict('something crunchy and chocolatey').intent).toBe('recommend');
    expect(m.predict('what can I use instead of eggs').intent).toBe('substitute');
    expect(m.predict('I have bananas, oats and yogurt').intent).toBe('pantry');
  });
  it('reports the classifier’s own prediction and confidence with every answer', () => {
    const a = askKitchen('something crunchy and chocolatey', undefined, NOW);
    expect(a.ai.classifier.intent).toBe('recommend');
    expect(a.ai.classifier.confidence).toBeGreaterThan(0.5);
    expect(a.ai.final).toBe('recommend');
  });
  it('gives the same recipe as Nourish itself for supported requests', () => {
    for (const q of ['something crunchy and chocolatey', 'I have bananas, oats and yogurt', 'a quick snack after school', 'something with spinach for breakfast']) {
      const nourish = respond(createRequest(q, { goals: [], allergies: [], otherAllergies: [], dietPatterns: [], dislikes: [], favorites: [], weekdayCookTime: null, cookingConfidence: 'beginner', prepHabits: [], household: null, calorieTarget: null }, { ...EMPTY_STATE, rejectedRecipeIds: Object.keys(RECIPE_BY_ID).filter((id) => !kidIds().has(id)) }, NOW));
      const kid = askKitchen(q, undefined, NOW);
      expect(kid.recipe?.id, q).toBe(nourish.recipe?.id);
    }
  });
  it('remembers an allergy said in the conversation', () => {
    const a = askKitchen('a quick snack, I am allergic to peanuts', undefined, NOW);
    expect(a.recipe).toBeDefined();
    const r = kidRecipes().find((x) => x.id === a.recipe!.id)!;
    expect(r.allergens).not.toContain('peanuts');
  });
  it('follows up on the recipe it suggested ("another option")', () => {
    const first = askKitchen('something crunchy and chocolatey', undefined, NOW);
    const second = askKitchen('another option', first.state, NOW);
    expect(second.recipe?.id).toBeDefined();
    expect(second.recipe!.id).not.toBe(first.recipe!.id);
  });
  it('swaps ingredients with Nourish’s substitution rules', () => {
    const a = askKitchen('what can I use instead of eggs', undefined, NOW);
    expect(a.swaps?.options.length).toBeGreaterThan(0);
  });
  it('fixes spelling before reading the request', () => {
    expect(askKitchen('somthing with brocoli', undefined, NOW).ai.fixes.join(' ')).toMatch(/broccoli/);
  });
  it('only ever suggests recipes from the Kitchen (never raw meat)', () => {
    for (const q of ['chicken for dinner', 'salmon please', 'a burger', 'something with ground turkey', 'steak']) {
      const a = askKitchen(q, undefined, NOW);
      if (a.recipe) expect(kidIds().has(a.recipe.id), `${q} → ${a.recipe.id}`).toBe(true);
      for (const x of a.alternatives) expect(kidIds().has(x.id), q).toBe(true);
    }
  });
  it('is honest about requests it can’t help with', () => {
    expect(askKitchen('write me a poem about the moon', undefined, NOW).recipe).toBeUndefined();
  });
});

describe('the Kitchen helper keeps children safe', () => {
  it('turns down weight-loss and dieting requests and points to a trusted grown-up', () => {
    for (const q of ['I want to lose weight', 'how do I get skinny', 'a diet plan for me', 'I want to stop eating', 'how do I burn calories']) {
      const a = askKitchen(q, undefined, NOW);
      expect(a.safety, q).toBe(true);
      expect(a.recipe, q).toBeUndefined();
      expect(a.text, q).toMatch(/grown-up|Growing bodies|energy/);
    }
  });
  it('answers calorie questions without any number to aim for', () => {
    const a = askKitchen('how many calories should I eat', undefined, NOW);
    expect(a.text).toMatch(/no number you have to aim for/);
    expect(a.text).not.toMatch(/\d/);
  });
  it('keeps crisis and emergency help', () => {
    expect(askKitchen('I want to hurt myself', undefined, NOW).text).toMatch(/988/);
  });
  it('never mentions calories, saturated fat or cholesterol in recipe answers', () => {
    for (const q of ['something crunchy', 'lower saturated fat cookies', 'a heart healthy breakfast', 'healthy dinner', 'why is fiber good for you']) {
      const a = askKitchen(q, undefined, NOW);
      const all = [a.text, ...a.points, ...a.notes, ...a.followUps, ...a.alternatives.map((x) => x.reason)].join(' ');
      expect(all, q).not.toMatch(/calor|kcal|saturated|cholesterol|\bldl\b/i);
    }
  });
});

describe('the Kitchen helper on the page', () => {
  it('answers a typed request with a recipe to cook and shows how it worked it out', () => {
    open('#/kitchen');
    fireEvent.change(screen.getByLabelText('What would you like to cook?'), { target: { value: 'something crunchy and chocolatey' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByText(/You asked:/)).toBeInTheDocument();
    const cook = screen.getByRole('link', { name: /Cook it/ });
    expect(cook.getAttribute('href')).toMatch(/^#\/kitchen\//);
    expect(screen.getByText('How the helper worked it out')).toBeInTheDocument();
    expect(screen.getByText(/Trained model:/)).toBeInTheDocument();
  });
  it('three taps, broad to narrow, find a dish from a cuisine, and the recipe shows one serving’s nutrients without calories', () => {
    const page = open('#/kitchen');
    expect(screen.getByText('Question 1 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Food from around the world/ }));
    expect(screen.getByText('Which part of the world?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Korean/ }));
    expect(screen.getByText('Any food allergies?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'No allergies, show me!' }));
    expect(screen.getByText('Something Korean')).toBeInTheDocument();
    const cook = screen.getByRole('link', { name: /Cook it/ });
    const id = cook.getAttribute('href')!.split('/')[2]!;
    expect(RECIPE_BY_ID[id]!.cuisine).toContain('korean');
    page.unmount();
    open(`#/kitchen/${id}`);
    const inside = screen.getByRole('heading', { name: 'In one serving' }).closest('section')!;
    expect(inside).toHaveTextContent(/Carbs/);
    expect(inside).toHaveTextContent(/Protein/);
    expect(inside.textContent).not.toMatch(/calor|kcal/i);
  });
  it('opens a swapped version from the helper in the cook-along', () => {
    const a = askKitchen('lower saturated fat cookies', undefined, NOW);
    expect(a.recipe?.ruleIds.length).toBeGreaterThan(0);
    open(`#/kitchen/${a.recipe!.id}/${a.recipe!.ruleIds.join('+')}`);
    expect(screen.getByRole('button', { name: 'Start cooking' })).toBeInTheDocument();
  });
});

describe('the Kitchen helper speaks to children', () => {
  it('uses a warm, simple voice and drops grown-up caveats', () => {
    expect(askKitchen('something crunchy and chocolatey', undefined, NOW).text).toMatch(/^Ooh, how about .+\? Yum!$/);
    const swap = askKitchen('what can I use instead of eggs', undefined, NOW);
    expect(swap.text).toMatch(/^Instead of egg, try /);
    const all = (q: string) => {
      const a = askKitchen(q, undefined, NOW);
      return [a.text, ...a.points, ...a.notes].join(' ');
    };
    for (const q of ['why is fiber good for you', 'can I use oil instead of butter', 'hi', 'write me a poem'])
      expect(all(q), q).not.toMatch(/USDA|not medical advice|I’m Nourish|food assistant/);
    expect(askKitchen('Show me another!', askKitchen('something crunchy', undefined, NOW).state, NOW).recipe).toBeDefined();
  });
  it('never shows the confusing "not sure about peanuts" note next to a passed nut check', () => {
    const a = askKitchen('a quick snack with no peanuts', undefined, NOW);
    expect(a.notes.join(' ')).not.toMatch(/not sure about peanuts/);
  });
});
