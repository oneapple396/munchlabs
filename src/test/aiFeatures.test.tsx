import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { kidSafetyText } from '../kitchen/askKitchen';
import { findings, localResult } from '../checkup/result';
import { fallbackQuest } from '../quest/fallback';
import { POWERS } from '../quest/options';
import { kidRecipes } from '../kitchen/kidKitchen';
import { LEVEL_UPS } from '../checkup/questions';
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
  it('finds superpowers and at most two level-ups, sweet drinks and plants first', () => {
    const f = findings({ plants: 'none', drink: 'soda', snack: 'sweets', breakfast: 'rarely', meals: 'packaged' });
    expect(f.levelUps).toEqual(['drinks', 'plants']);
    expect(f.strengths).toEqual([]);
    const all = findings({ plants: 'lots', drink: 'water', snack: 'fruit', breakfast: 'daily', meals: 'home' });
    expect(all.levelUps).toEqual(['explore']);
    expect(all.strengths).toHaveLength(5);
  });

  it('suggests only real Kitchen recipes', () => {
    const ids = new Set(kidRecipes().map((r) => r.id));
    for (const l of Object.values(LEVEL_UPS)) for (const id of l.recipes) expect(ids.has(id)).toBe(true);
    const r = localResult({ plants: 'few', drink: 'juice', snack: 'crackers', breakfast: 'daily', meals: 'mix' });
    expect(r.recipes).toHaveLength(2);
    expect(r.levelUps.map((l) => l.title)).toEqual(['Water first', 'Add a color']);
  });

  it('asks five questions and shows superpowers, level-ups and recipes, never saying anything is wrong', async () => {
    open('#/checkup');
    tap(/Start my check-up/);
    for (const a of ['1 or 2 times', 'Juice', 'Crackers or bread', 'Every day', 'Cooked at home']) tap(a);
    expect(await screen.findByText('Your food superpowers')).toBeInTheDocument();
    expect(screen.getByText('Morning fueler')).toBeInTheDocument();
    expect(screen.getByText('Water first')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /min/ }).length).toBeGreaterThanOrEqual(2);
    expect(document.querySelector('main')!.textContent).not.toMatch(/\b(wrong|bad|unhealthy|junk)\b/i);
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
