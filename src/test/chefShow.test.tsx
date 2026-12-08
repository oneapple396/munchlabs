import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { chefIntro, chefShow } from '../kitchen/chefShow';
import { sayable } from '../kitchen/chefWriter';
import { kidGuide, kidRecipes } from '../kitchen/kidKitchen';
import { chefSentences } from '../narration/narration';
import { NAME_KEY, reloadName } from '../profile/name';

beforeAll(() => preloadPages());

const guides = () => kidRecipes().map((r) => kidGuide(r.id)!);

describe('Chef Rosa’s cooking show', () => {
  it('hosts every recipe, with a line for every step', () => {
    const all = guides();
    expect(all.length).toBeGreaterThan(100);
    for (const g of all) expect(Object.keys(chefShow(g).steps).sort(), g.recipeId).toEqual(g.steps.map((s) => s.id).sort());
  });
  it('says so in her own words when a step is a grown-up step', () => {
    for (const g of guides()) {
      const show = chefShow(g);
      for (const s of g.steps.filter((x) => x.safety.some((n) => n.adult))) expect(show.steps[s.id], `${g.recipeId} ${s.id}`).toMatch(/grown-up/i);
    }
  });
  it('opens with a joke, chats instead of only reading, and never moralizes about food', () => {
    const jokes = new Set<string>();
    for (const g of guides()) {
      const show = chefShow(g);
      jokes.add(show.joke.q);
      const all = [chefIntro(show), ...Object.values(show.steps), show.finale].join(' ');
      expect(chefIntro(show)).toContain(`${show.joke.q} ${show.joke.a}`);
      expect(all, g.recipeId).not.toMatch(/\b(healthy|unhealthy|junk|bad food|good food|guilt|diet|calorie|calories|skinny|weight)\b/i);
      expect(all, g.recipeId).not.toMatch(/[()½¼¾⅓⅔°]|undefined|\s\s/);
      // Every step says more than its written instruction.
      for (const s of g.steps) expect(show.steps[s.id]!.length, `${g.recipeId} ${s.id}`).toBeGreaterThan(sayable(s.text).length + 5);
      // The bubble's sentences put the whole line back together.
      expect(chefSentences(all).join(' ')).toBe(all);
    }
    expect(jokes.size).toBeGreaterThan(30);
  });
  it('says amounts and brackets in words', () => {
    expect(sayable('Microwave 1½–2 minutes (it bubbles up).')).toBe('Microwave 1 and a half to 2 minutes, it bubbles up.');
    expect(sayable('Heat the oven to 425°F (220°C).')).toBe('Heat the oven to 425 degrees.');
    expect(sayable('Cook ¼-cup portions with 1 tsp oil. (Keep it low.)')).toBe('Cook a quarter cup portions with 1 teaspoon oil. Keep it low.');
  });
  it('hosts the pancakes, greeting without the child’s name', () => {
    localStorage.setItem(NAME_KEY, JSON.stringify({ asked: true, name: 'Sam' }));
    reloadName();
    window.location.hash = '#/kitchen/banana-oat-pancakes';
    render(<App />);
    expect(screen.getByText('Little Chef Rosa')).toBeInTheDocument();
    expect(screen.getByText(/Why did the banana go to the doctor\?/)).toBeInTheDocument();
    expect(document.querySelector('.chef-words')!.textContent).not.toMatch(/Sam/);
  });
  it('greets children on the recipes page, where she is the helper too', () => {
    window.location.hash = '#/kitchen';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Ask Little Chef Rosa for recipes' })).toBeInTheDocument();
    expect(screen.getByText(/What shall we cook today?/)).toBeInTheDocument();
  });
});
