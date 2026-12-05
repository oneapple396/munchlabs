import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, preloadPages } from '../app/App';
import { getFood } from '../foods/foods';
import { kidSafetyText } from '../kitchen/askKitchen';
import { guess, makeRound, poolFor, TASKS, type Example } from '../teach/model';
import { listen } from '../voice/listen';
import { vi } from 'vitest';

beforeAll(() => preloadPages());

const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};

/** A repeatable random number source, so tests always teach the same foods. */
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

describe('Teach the AI: the model', () => {
  it('learns fruit from vegetables from correct examples', () => {
    let right = 0;
    let total = 0;
    for (let s = 1; s <= 20; s++) {
      const { teach, test } = makeRound('fruit-veg', seeded(s));
      const examples: Example[] = teach.map((id) => ({ id, label: getFood(id).groups[0]! }));
      for (const id of test) {
        total++;
        if (guess(examples, id)!.label === getFood(id).groups[0]) right++;
      }
    }
    expect(right / total).toBeGreaterThan(0.65);
  });

  it('copies the mistakes in its examples', () => {
    const fruits = poolFor(['fruit']).map((f) => f.id);
    const veg = poolFor(['vegetable']).map((f) => f.id);
    // Every fruit taught as a vegetable and every vegetable as a fruit: it now gets fruit wrong.
    const examples: Example[] = [...fruits.slice(0, 5).map((id) => ({ id, label: 'vegetable' as const })), ...veg.slice(0, 5).map((id) => ({ id, label: 'fruit' as const }))];
    const wrong = fruits.slice(5).filter((id) => guess(examples, id)!.label === 'vegetable').length;
    expect(wrong / fruits.slice(5).length).toBeGreaterThan(0.6);
  });

  it('teaches every group at least once, and never tests a taught food', () => {
    for (const t of TASKS) {
      const { teach, test } = makeRound(t.id, seeded(7));
      expect(teach).toHaveLength(t.teach);
      expect(test).toHaveLength(t.test);
      for (const g of t.groups) expect(teach.some((id) => getFood(id).groups[0] === g)).toBe(true);
      expect(test.filter((id) => teach.includes(id))).toEqual([]);
    }
  });

  it('explains each guess with the nearest examples', () => {
    const g = guess([{ id: 'apple', label: 'fruit' }, { id: 'carrot', label: 'vegetable' }, { id: 'banana', label: 'fruit' }], 'mango')!;
    expect(g.like).toHaveLength(3);
    expect(g.of).toBe(3);
  });
});

describe('Teach the AI: the page', () => {
  it('teaches, tests and explains, with nothing sent anywhere', () => {
    open('#/teach');
    fireEvent.click(screen.getByRole('button', { name: /Fruit or vegetable\?/ }));
    for (let i = 0; i < 8; i++) fireEvent.click(screen.getAllByRole('button', { name: /Fruits|Vegetables/ })[0]!);
    expect(screen.getByRole('heading', { name: /Test time!/ })).toBeInTheDocument();
    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'What does the AI think?' }));
      expect(screen.getByText(/The AI thinks:/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Next food|See how it did/ }));
    }
    expect(screen.getByRole('heading', { name: /The AI got \d of 6 right!/ })).toBeInTheDocument();
    // Everything was taught as one group, so some labels differ from the food group book, and it says so.
    expect(screen.getByText(/the AI believed you/)).toBeInTheDocument();
  });

  it('is in the Arcade', () => {
    open('#/arcade');
    expect(screen.getByRole('link', { name: /Teach the AI/ })).toHaveAttribute('href', '#/teach');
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
