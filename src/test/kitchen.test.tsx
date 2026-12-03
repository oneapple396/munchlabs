import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { grownUpStep, KID_SAFETY, kidGuide, kidRecipes, kidTips } from '../kitchen/kidKitchen';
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
  it('offers a good set of recipes', () => {
    expect(kids.length).toBeGreaterThanOrEqual(15);
  });
  it('never offers raw meat, the oven, boiling water or a can, and at most one grown-up step', () => {
    for (const r of kids) {
      const g = kidGuide(r.id)!;
      expect(g.adultSteps, r.id).toBeLessThanOrEqual(1);
      const kinds = g.steps.flatMap((s) => s.safety.map((n) => n.kind));
      for (const k of ['raw-meat', 'oven', 'boiling', 'can'] as const) expect(kinds, `${r.id} ${k}`).not.toContain(k);
    }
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
});

describe('the Kitchen: cooking', () => {
  it('is in the main navigation and lists the recipes', () => {
    open('#/kitchen');
    expect(screen.getByRole('link', { name: /Kitchen/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { name: 'Cook something real' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /min|Overnight|hr/ }).length).toBe(kidRecipes().length);
  });

  it('a grown-up step cannot be skipped: Next waits until a grown-up is helping', () => {
    open('#/kitchen/apple-pb-crunch');
    expect(screen.getByText(/one grown-up step/)).toBeInTheDocument();
    expect(screen.getByText(/This has peanuts/)).toBeInTheDocument();
    fireEvent.click(next());
    const g = kidGuide('apple-pb-crunch')!;
    expect(grownUpStep(g.steps[0]!)).toBe(true);
    expect(screen.getByText(/Grown-up step\./)).toBeInTheDocument();
    expect(next()).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'A grown-up is helping me' }));
    expect(next()).toBeEnabled();
    // Every step plays through to the end, and the child sees what they made.
    for (let i = 0; i < g.steps.length; i++) act(() => void fireEvent.click(next()));
    expect(screen.getByRole('heading', { name: /You made apple slices/ })).toBeInTheDocument();
  });

  it('explains cooking words and shows the animated picture with a text alternative', () => {
    open('#/kitchen/apple-pb-crunch');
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
