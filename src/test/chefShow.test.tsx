import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { chefIntro, chefShow, chefShowIds } from '../kitchen/chefShow';
import { kidGuide } from '../kitchen/kidKitchen';
import { chefSentences } from '../narration/narration';
import { NAME_KEY, reloadName } from '../profile/name';

beforeAll(() => preloadPages());

describe('Chef Rosa’s cooking show', () => {
  it('has a line for every step of each recipe it hosts, and nothing else', () => {
    for (const id of chefShowIds()) {
      const g = kidGuide(id)!;
      expect(g, id).toBeTruthy();
      expect(Object.keys(chefShow(id)!.steps).sort(), id).toEqual(g.steps.map((s) => s.id).sort());
    }
  });
  it('says so in her own words when a step is a grown-up step', () => {
    for (const id of chefShowIds()) {
      for (const s of kidGuide(id)!.steps.filter((x) => x.safety.some((n) => n.adult))) expect(chefShow(id)!.steps[s.id], `${id} ${s.id}`).toMatch(/grown-up/i);
    }
  });
  it('opens with a joke and never moralizes about food', () => {
    for (const id of chefShowIds()) {
      const show = chefShow(id)!;
      const all = [chefIntro(show), ...Object.values(show.steps), show.finale].join(' ');
      expect(chefIntro(show)).toContain(`${show.joke.q} ${show.joke.a}`);
      expect(all).not.toMatch(/\b(healthy|unhealthy|junk|bad food|good food|guilt|diet|calorie|calories|skinny|weight)\b/i);
      // The bubble's sentences put the whole line back together.
      expect(chefSentences(all).join(' ')).toBe(all.replace(/\s+/g, ' '));
    }
  });
  it('hosts the pancakes, greeting without the child’s name', () => {
    localStorage.setItem(NAME_KEY, JSON.stringify({ asked: true, name: 'Sam' }));
    reloadName();
    window.location.hash = '#/kitchen/banana-oat-pancakes';
    render(<App />);
    expect(screen.getByText('Chef Rosa')).toBeInTheDocument();
    expect(screen.getByText(/Why did the banana go to the doctor\?/)).toBeInTheDocument();
    expect(document.querySelector('.chef-words')!.textContent).not.toMatch(/Sam/);
  });
});
