import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { kidSafetyText } from '../kitchen/askKitchen';
import { findings, localResult, readAnswers } from '../checkup/result';
import { fallbackQuest } from '../quest/fallback';
import { POWERS } from '../quest/options';
import { kidRecipes } from '../kitchen/kidKitchen';
import { CHECKUP, LEVEL_UPS } from '../checkup/questions';
import { listen } from '../voice/listen';
import { vi } from 'vitest';

beforeAll(() => preloadPages());

const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};

const tap = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));

describe('Pip’s Food Quest', () => {
  it('has a ready-made quest for every power, with exactly one right answer each time', () => {
    for (const p of POWERS) {
      const q = fallbackQuest({ theme: 'space', power: p.id, loves: ['banana', 'egg'], unsure: 'broccoli' });
      expect(q.rounds.length).toBeGreaterThanOrEqual(3);
      for (const r of q.rounds) expect(r.choices.filter((c) => c.right)).toHaveLength(1);
      expect(q.finale.plate).toContain('Banana and Egg');
      expect(q.finale.tryIt).toMatch(/grown-up/);
    }
  });

  it('is played from taps only, from the Arcade to the badge', async () => {
    open('#/arcade');
    expect(screen.getByRole('link', { name: /Pip’s Food Quest/ })).toHaveAttribute('href', '#/quest');
    open('#/quest');
    tap(/Jungle explorer/);
    tap(/Strong muscles/);
    tap('Banana');
    tap('Egg');
    tap(/Next \(2 picked\)/);
    tap('Broccoli');
    tap(/Start my quest/);
    for (let i = 0; i < 3; i++) {
      await screen.findAllByRole('button', { name: /./ });
      expect(document.querySelectorAll('.quest-choice')).toHaveLength(3);
      fireEvent.click(document.querySelector('.quest-choice')!);
      tap(/Keep going|Finish the quest/);
    }
    expect(await screen.findByText(/Your power plate for tonight/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explorer challenge' })).toBeInTheDocument();
  });
});

describe('Pip’s Food Check-up', () => {
  const FEW_PLANTS = {
    picks: { breakfast: ['cereal'], fruits: ['none'], veggies: ['corn'], grains: ['white-bread', 'pasta'], protein: ['chicken', 'eggs', 'beef'], dairy: ['milk', 'cheese'], snacks: ['chips', 'cookies'], drinks: ['soda', 'juice', 'water'] },
    plate: { veg: 5, fruit: 5, grain: 40, protein: 30, dairy: 20 },
    water: 3,
  };
  const LOTS = {
    picks: {
      breakfast: ['oatmeal', 'berries', 'yogurt', 'eggs'],
      fruits: ['apple', 'banana', 'orange', 'grapes', 'kiwi', 'mango'],
      veggies: ['carrot', 'broccoli', 'peas', 'spinach', 'tomato', 'pepper', 'corn'],
      grains: ['brown-rice', 'wheat-bread', 'oats'],
      protein: ['beans', 'fish', 'tofu', 'eggs', 'nuts'],
      dairy: ['milk', 'yogurt', 'cheese', 'soy'],
      snacks: ['apple', 'carrots', 'nuts'],
      drinks: ['water', 'milk'],
    },
    plate: { veg: 30, fruit: 20, grain: 25, protein: 15, dairy: 10 },
    water: 7,
  };

  it('has ten questions, with about twenty foods to tap in each picture question', () => {
    expect(CHECKUP).toHaveLength(10);
    expect(CHECKUP.map((q) => q.kind).filter((k) => k !== 'pick')).toEqual(['plate', 'water']);
    for (const q of CHECKUP) if (q.kind === 'pick') expect(q.choices.length, q.id).toBeGreaterThanOrEqual(19);
    for (const q of CHECKUP) if (q.kind === 'pick') expect(new Set(q.choices.map((c) => c.id)).size, q.id).toBe(q.choices.length);
  });

  it('finds the food groups to eat more of from the tapped foods, the plate and the water', () => {
    const f = findings(FEW_PLANTS);
    expect(f.levelUps).toEqual(['veg', 'fruit', 'water']);
    expect(f.strengths.slice(0, 2)).toEqual(['protein', 'breakfast']);
    const all = findings(LOTS);
    expect(all.levelUps).toEqual(['explore']);
    expect(all.strengths).toEqual(expect.arrayContaining(['veg', 'fruit', 'water', 'whole', 'variety']));
    expect(localResult(FEW_PLANTS).headline).toBe('Your body would love more vegetables, fruit and water!');
  });

  it('accepts only real choices, a plate that adds up to 100 and a cup count', () => {
    expect(readAnswers(FEW_PLANTS)).toEqual(FEW_PLANTS);
    expect(readAnswers({ ...FEW_PLANTS, picks: { ...FEW_PLANTS.picks, drinks: ['beer'] } })).toBeNull();
    expect(readAnswers({ ...FEW_PLANTS, plate: { ...FEW_PLANTS.plate, veg: 50 } })).toBeNull();
    expect(readAnswers({ ...FEW_PLANTS, water: 40 })).toBeNull();
  });

  it('suggests only real Kitchen recipes', () => {
    const ids = new Set(kidRecipes().map((r) => r.id));
    for (const l of Object.values(LEVEL_UPS)) for (const id of l.recipes) expect(ids.has(id)).toBe(true);
    const r = localResult(FEW_PLANTS);
    expect(r.recipes).toHaveLength(2);
    expect(r.levelUps.map((l) => l.title)).toEqual(['More vegetables', 'More fruit', 'Water first']);
  });

  it('asks ten questions (taps, a plate and water) and shows what to eat more of, never saying anything is wrong', async () => {
    open('#/checkup');
    tap(/Start my check-up/);
    const next = () => tap(/^(Next|See my results)$/);
    for (const foods of [['Cereal'], ['None of these'], ['Corn'], ['White bread'], ['Chicken', 'Eggs'], ['Milk'], ['Chips'], ['Soda', 'Water']]) {
      expect(screen.getByRole('button', { name: /^Next/ })).toBeDisabled();
      for (const f of foods) tap(f);
      next();
    }
    // The plate: + and − move slices five percent at a time, and the plate still adds up to 100.
    tap('More Grains');
    tap('More Grains');
    tap('Less Vegetables');
    const shares = [...document.querySelectorAll('.checkup-plate-list output')].map((o) => parseInt(o.textContent!, 10));
    expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
    expect(shares[2]).toBe(30);
    next();
    tap('2 cups');
    next();
    expect(await screen.findByText('Your food superpowers')).toBeInTheDocument();
    expect(screen.getByText(/Eat more vegetables/)).toBeInTheDocument();
    expect(screen.getByText('Your plate and Pip’s guide plate')).toBeInTheDocument();
    expect(document.querySelectorAll('.checkup-recipes li')).toHaveLength(2);
    expect(document.querySelector('main')!.textContent).not.toMatch(/\b(wrong|bad|unhealthy|junk|healthy)\b/i);
  });

  it('is the first game in the Arcade', () => {
    open('#/arcade');
    const links = screen.getAllByRole('link').filter((a) => a.closest('main'));
    expect(links[0]).toHaveAttribute('href', '#/checkup');
  });
});

describe('Ask Pip', () => {
  it('answers worried or body questions on the device and never sends them', () => {
    expect(kidSafetyText('how do I lose weight')).toMatch(/grown-up you trust/);
    expect(kidSafetyText('how do I lose weight')).not.toMatch(/cook/);
    expect(kidSafetyText('why do carrots help my eyes?')).toBeNull();
  });

  it('opens from a lesson and answers a safety question without the network', () => {
    open('#/lesson/fuel-why-eat');
    fireEvent.click(screen.getByRole('button', { name: /Ask Pip/ }));
    fireEvent.change(screen.getByLabelText('Your question for Pip'), { target: { value: 'should I go on a diet' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByText(/grown-up you trust/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close Ask Pip' }));
    expect(screen.queryByRole('dialog', { name: 'Ask Pip' })).not.toBeInTheDocument();
  });
});

describe('Talking to Pip', () => {
  it('starts listening inside the tap, before any check finishes (or the browser blocks the microphone)', () => {
    const start = vi.fn();
    class FakeRecognition {
      static available = () => new Promise<string>(() => {});
      start = start;
      stop() {}
      abort() {}
    }
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition);
    void listen({ onStart() {}, onWords() {}, onDone() {}, onError() {} });
    expect(start).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe('Ask Pip question ideas', () => {
  it('shows a few at a time, follow-ups first, and More ideas moves through the rest', async () => {
    const { ideas, STARTERS } = await import('../learn/AskPip');
    expect(ideas([], STARTERS, 0)).toEqual(STARTERS.slice(0, 4));
    expect(ideas([], STARTERS, 4)).toEqual(STARTERS.slice(4, 8));
    expect(ideas(['A?', 'B?'], STARTERS, 0)).toEqual(['A?', 'B?', ...STARTERS.slice(0, 2)]);
    expect(ideas(['A?', 'B?', 'C?', 'D?'], STARTERS, 0)).toHaveLength(4);
  });
});

describe('All recipes in the Kitchen', () => {
  it('stay hidden until the button is tapped, then show every recipe with filters', () => {
    open('#/kitchen');
    const n = kidRecipes().length;
    expect(n).toBe(127);
    expect(document.querySelectorAll('.kitchen-all .kitchen-grid li')).toHaveLength(0);
    tap(new RegExp(`See all ${n} recipes`));
    expect(document.querySelectorAll('.kitchen-all .kitchen-grid li')).toHaveLength(n);
    tap('Sweet treats');
    const treats = kidRecipes().filter((r) => r.group === 'treats').length;
    expect(document.querySelectorAll('.kitchen-all .kitchen-grid li')).toHaveLength(treats);
    tap('Hide all recipes');
    expect(document.querySelectorAll('.kitchen-all .kitchen-grid li')).toHaveLength(0);
  });
});
