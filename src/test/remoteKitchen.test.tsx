import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { askKitchen } from '../kitchen/askKitchen';
import { kidRecipes } from '../kitchen/kidKitchen';
import * as remote from '../kitchen/remoteKitchen';
import { Kitchen } from '../pages/Kitchen';

const withAllergen = (a: string) => kidRecipes().find((r) => r.allergens.includes(a as never))!;
const without = (a: string) => kidRecipes().find((r) => !r.allergens.includes(a as never))!;

describe('the Kitchen helper’s language model (checked in the browser)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('turns a model answer into a Kitchen reply with real recipes', () => {
    const r = kidRecipes()[0]!;
    const a = remote.fromRemote({ answer: 'Try this!', recipeIds: [r.id], followUps: ['Something sweet'] }, 120, 'a quick snack');
    expect(a?.text).toBe('Try this!');
    expect(a?.recipe?.id).toBe(r.id);
    expect(a?.ai.source).toBe('llm');
  });

  it('never accepts a recipe with an allergen the child named, in this question or earlier', () => {
    const nutty = withAllergen('peanuts');
    expect(remote.fromRemote({ answer: 'Yum!', recipeIds: [nutty.id], followUps: [] }, 1, 'a snack, I am allergic to peanuts')).toBeNull();
    const earlier = askKitchen('I am allergic to peanuts').state;
    expect(remote.fromRemote({ answer: 'Yum!', recipeIds: [nutty.id], followUps: [] }, 1, 'something crunchy', earlier)).toBeNull();
    expect(remote.fromRemote({ answer: 'Yum!', recipeIds: [without('peanuts').id], followUps: [] }, 1, 'a snack, I am allergic to peanuts')).not.toBeNull();
  });

  it('never accepts a recipe that is not a Kitchen recipe', () => {
    expect(remote.fromRemote({ answer: 'Yum!', recipeIds: ['not-a-recipe'], followUps: [] }, 1, 'dinner')).toBeNull();
  });

  it('sends only the question to this site’s own server and reads the reply', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ answer: 'Hi!', recipeIds: [], followUps: [] })));
    const r = await remote.askRemote('why are carrots orange', undefined, fetcher as unknown as typeof fetch);
    expect(r.ok).toBe(true);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/kitchen');
    expect(JSON.parse(init.body as string)).toEqual({ question: 'why are carrots orange' });
  });

  it('passes on the AI service’s message when it can’t answer', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ error: { message: 'The AI helper is busy.' } }), { status: 503 }));
    expect(await remote.askRemote('hi', undefined, fetcher as unknown as typeof fetch)).toEqual({ ok: false, message: 'The AI helper is busy.' });
    expect(await remote.askRemote('hi', undefined, (async () => { throw new Error('offline'); }) as unknown as typeof fetch)).toEqual({ ok: false });
  });

  it('in the page: shows the model’s answer, or the service’s message with the on-device answer', async () => {
    vi.spyOn(remote, 'remoteKitchenEnabled').mockReturnValue(true);
    const r = without('peanuts');
    const spy = vi.spyOn(remote, 'askRemote').mockResolvedValueOnce({ ok: true, reply: { answer: 'This one is crunchy and fun!', recipeIds: [r.id], followUps: [] }, ms: 300 });
    render(<Kitchen recipe={null} />);
    fireEvent.change(screen.getByLabelText('What would you like to cook?'), { target: { value: 'something crunchy' } });
    fireEvent.click(screen.getByRole('button', { name: /^Ask/ }));
    expect(await screen.findByText('This one is crunchy and fun!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: new RegExp(`${r.title}.*Cook it`) })).toHaveAttribute('href', expect.stringContaining(r.id));
    expect(screen.getByText(/Your question goes to an AI helper/)).toBeInTheDocument();

    spy.mockResolvedValueOnce({ ok: false, message: 'The AI helper is busy.' });
    fireEvent.change(screen.getByLabelText('What would you like to cook?'), { target: { value: 'something for breakfast' } });
    fireEvent.click(screen.getByRole('button', { name: /^Ask/ }));
    expect(await screen.findByText(/The AI helper is busy\./)).toBeInTheDocument();
  });

  it('in the page: weight and dieting questions are answered on the device and never sent', async () => {
    vi.spyOn(remote, 'remoteKitchenEnabled').mockReturnValue(true);
    const spy = vi.spyOn(remote, 'askRemote');
    render(<Kitchen recipe={null} />);
    fireEvent.change(screen.getByLabelText('What would you like to cook?'), { target: { value: 'how do I lose weight' } });
    fireEvent.click(screen.getByRole('button', { name: /^Ask/ }));
    expect(await screen.findByText(/grown-up you trust/)).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });
});
