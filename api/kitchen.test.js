import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { kitchenCatalog } from '../src/kitchen/catalog';
import { _resetForTests } from './_lib/getKey.js';
import { CATALOG, NEVER_SAY, openAIRequest, readInput, readModelReply } from './_lib/kitchenAI.js';
import { POST } from './kitchen.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const completion = (out) => json({ choices: [{ message: { content: JSON.stringify(out) } }] });
const ask = (body, headers = {}) =>
  POST(new Request('https://site.test/api/kitchen', { method: 'POST', headers: { 'Content-Type': 'application/json', host: 'site.test', ...headers }, body: JSON.stringify(body) }));
const inAnHour = () => new Date(Date.now() + 3600_000).toISOString();
const ID = CATALOG[0].id;

describe('the Kitchen catalog the model picks from', () => {
  it('is up to date with the kid-safe recipes (run npm run kitchen:catalog if this fails)', () => {
    const file = JSON.parse(fs.readFileSync(path.resolve(__dirname, '_lib/kitchen-catalog.json'), 'utf8'));
    expect(file).toEqual(JSON.parse(JSON.stringify(kitchenCatalog())));
  });
});

describe('kitchenAI', () => {
  it('accepts a short question and drops unknown recipe ids from the previous turn', () => {
    expect(readInput({ question: '  something  crunchy ' })).toEqual({ question: 'something crunchy' });
    expect(readInput({ question: 'another', previous: { question: 'crunchy', recipeIds: [ID, 'made-up'] } })).toEqual({ question: 'another', previous: { question: 'crunchy', recipeIds: [ID] } });
    expect(readInput({ question: 'x'.repeat(201) })).toBeNull();
    expect(readInput({ question: '   ' })).toBeNull();
    expect(readInput({})).toBeNull();
  });

  it('sends only the question and the recipe list, asks OpenAI not to store it, and sets no user id', () => {
    const req = openAIRequest({ question: 'something crunchy' }, 'test-model');
    expect(req.store).toBe(false);
    expect(req).not.toHaveProperty('user');
    expect(req.messages.at(-1)).toEqual({ role: 'user', content: 'something crunchy' });
    expect(req.messages[0].content).toContain(ID);
    expect(req.response_format.type).toBe('json_schema');
  });

  it('keeps only recipe ids from the Kitchen list', () => {
    const r = readModelReply({ choices: [{ message: { content: JSON.stringify({ answer: 'Try this crunchy snack!', recipeIds: ['raw-chicken-thing', ID, ID], followUps: ['Something sweet'] }) } }] });
    expect(r).toEqual({ answer: 'Try this crunchy snack!', recipeIds: [ID], followUps: ['Something sweet'] });
  });

  it('throws away answers with words children’s answers never use', () => {
    for (const bad of ['This is a healthy snack.', 'Great for your diet!', 'Low in calories.', 'Junk food is bad food.', 'It will keep you thin.', 'A superfood bowl!'])
      expect(readModelReply({ choices: [{ message: { content: JSON.stringify({ answer: bad, recipeIds: [], followUps: [] }) } }] })).toBeNull();
    expect(NEVER_SAY.test('Bananas give you energy for playing.')).toBe(false);
  });

  it('rejects replies that are not the expected JSON', () => {
    expect(readModelReply({ choices: [{ message: { content: 'not json' } }] })).toBeNull();
    expect(readModelReply({})).toBeNull();
  });
});

describe('POST /api/kitchen', () => {
  let fetchMock;
  beforeEach(() => {
    _resetForTests();
    vi.stubEnv('KEYGEN_URL', 'https://keys.example.test');
    vi.stubEnv('KEYGEN_TOKEN', 'tok-secret');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('answers with the model’s words and Kitchen recipe ids, never the key', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-live-abc', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(completion({ answer: 'Ooh, try this one!', recipeIds: [ID], followUps: [] }));
    const res = await ask({ question: 'something crunchy' });
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(JSON.parse(text)).toEqual({ answer: 'Ooh, try this one!', recipeIds: [ID], followUps: [] });
    expect(text).not.toMatch(/sk-live|tok-secret|keys\.example/);
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer sk-live-abc');
  });

  it('shows the key service’s error.message and keeps error.fix in the server log only', async () => {
    fetchMock.mockResolvedValueOnce(json({ error: { message: 'Your AI key has run out for today.', fix: 'Top up the MindDo plan.' } }, 402));
    const res = await ask({ question: 'something crunchy' });
    const text = await res.text();
    expect(res.status).toBe(503);
    expect(JSON.parse(text)).toEqual({ error: { message: 'Your AI key has run out for today.' } });
    expect(text).not.toContain('Top up');
    expect(console.error).toHaveBeenCalledWith('[getKey] fix:', 'Top up the MindDo plan.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('gets a new key once when OpenAI rejects the key', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-old', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(json({ error: { code: 'invalid_api_key' } }, 401))
      .mockResolvedValueOnce(json({ apiKey: 'sk-new', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(completion({ answer: 'Here you go!', recipeIds: [], followUps: [] }));
    const res = await ask({ question: 'why are carrots orange' });
    expect(res.status).toBe(200);
    expect(fetchMock.mock.calls[3][1].headers.Authorization).toBe('Bearer sk-new');
  });

  it('refuses other sites and over-long questions', async () => {
    expect((await ask({ question: 'hi' }, { origin: 'https://evil.test' })).status).toBe(403);
    expect((await ask({ question: 'x'.repeat(300) })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not reach the key service while .env still has the placeholders', async () => {
    vi.stubEnv('KEYGEN_URL', 'paste-here');
    const res = await ask({ question: 'something crunchy' });
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('requests that name a food or want less salt (model mocked)', () => {
  const SEAFOOD_Q = 'I would like something with seafood with less sodium';
  const model = (recipeIds, answer = 'Try this one!') => ({ choices: [{ message: { content: JSON.stringify({ answer, recipeIds, followUps: [] }) } }] });
  const byId = (id) => CATALOG.find((r) => r.id === id);

  it('regression: seafood with less sodium never offers a recipe without seafood, and puts the least salty first', () => {
    // Before the fix the Kitchen offered cottage cheese with pineapple for this question.
    const r = readModelReply(model(['cottage-cheese-pineapple']), SEAFOOD_Q);
    expect(r.recipeIds.length).toBeGreaterThan(0);
    for (const id of r.recipeIds) expect(byId(id).ingredients.some((i) => /tuna/.test(i))).toBe(true);
    expect(r.recipeIds[0]).toBe('tuna-white-bean-salad');
    expect(r.answer).toBe('Here’s a seafood idea with less salt: tuna and white bean salad! All the Kitchen’s seafood recipes use tuna.');
  });

  it('regression: a seafood pick that is not the least salty is re-ordered, and "no added salt" claims are not passed on', () => {
    const r = readModelReply(model(['tuna-cucumber-wraps'], 'Try tuna wraps, with no added salt listed.'), SEAFOOD_Q);
    expect(r.recipeIds[0]).toBe('tuna-white-bean-salad');
    expect(r.answer).not.toMatch(/no added salt/);
    const sodium = r.recipeIds.map((id) => byId(id).perServing.sodium);
    expect(sodium).toEqual([...sodium].sort((a, b) => a - b));
  });

  it('less sodium ranks the model’s picks by the sodium in one serving', () => {
    const withSodium = CATALOG.filter((r) => r.perServing).sort((a, b) => b.perServing.sodium - a.perServing.sodium);
    const salty = withSodium[0];
    const mild = withSodium[withSodium.length - 1];
    const r = readModelReply(model([salty.id, mild.id]), 'a snack with less salt please');
    expect(r.recipeIds).toEqual([mild.id, salty.id]);
  });

  it('says plainly when the Kitchen has none of a food, offering only the wider group', () => {
    const r = readModelReply(model(['cottage-cheese-pineapple']), 'something with shrimp');
    expect(r.answer).toMatch(/^I don’t have any shrimp recipes in the Kitchen\. For seafood, I only have tuna dishes\./);
    for (const id of r.recipeIds) expect(byId(id).ingredients.some((i) => /tuna/.test(i))).toBe(true);
  });

  it('a food the child says to leave out is not treated as asked for', () => {
    const id = CATALOG.find((r) => !r.ingredients.some((i) => /tuna/.test(i))).id;
    expect(readModelReply(model([id], 'Here you go!'), 'something crunchy with no fish').recipeIds).toEqual([id]);
  });

  it('tells the model which recipes fit before it answers', () => {
    const sys = openAIRequest({ question: SEAFOOD_Q }, 'test-model').messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n');
    expect(sys).toMatch(/Only these recipes fit, less salt first: tuna-white-bean-salad/);
    expect(sys).toMatch(/sodium 384 mg/);
  });
});

describe('cuisines (model mocked)', () => {
  const model = (recipeIds, answer = 'Try this one!') => ({ choices: [{ message: { content: JSON.stringify({ answer, recipeIds, followUps: [] }) } }] });
  const byId = (id) => CATALOG.find((r) => r.id === id);

  it('regression: Chinese-style chicken offers a Chinese chicken dish, never a burrito bowl', () => {
    // Before the fix the model was told only chicken mattered and offered the chicken burrito bowl.
    const q = 'Could I have some sort of chicken in a Chinese style';
    const r = readModelReply(model(['chicken-burrito-bowl'], 'There isn’t a Chinese chicken recipe, try the burrito bowl.'), q);
    expect(r.recipeIds.length).toBeGreaterThan(0);
    for (const id of r.recipeIds) {
      expect(byId(id).cuisine).toBe('Chinese');
      expect(byId(id).ingredients.some((i) => /chicken/.test(i))).toBe(true);
    }
    expect(openAIRequest({ question: q }, 'test-model').messages.some((m) => m.role === 'system' && /Chinese food with chicken\. Only these recipes fit: chicken-broccoli-stir-fry/.test(m.content))).toBe(true);
  });

  it('dishes tagged Asian and Chinese count as Chinese for the model', () => {
    expect(byId('veggie-fried-rice').cuisine).toBe('Chinese');
  });

  it('when no dish has both, offers that cuisine’s dishes and says so', () => {
    const r = readModelReply(model(['chicken-burrito-bowl']), 'French chicken please');
    expect(r.answer).toMatch(/^I don’t have a French dish with chicken yet\. How about /);
    for (const id of r.recipeIds) expect(byId(id).cuisine).toBe('French');
  });

  it('every cuisine on the chips has at least 7 dishes', () => {
    for (const c of ['Chinese', 'Japanese', 'Korean', 'French', 'Italian', 'American', 'Russian', 'Indian']) expect(CATALOG.filter((r) => r.cuisine === c).length).toBeGreaterThanOrEqual(7);
  });
});

describe('recipe names in answers', () => {
  it('replaces a recipe id written in the answer with its title', () => {
    const r = readModelReply({ choices: [{ message: { content: JSON.stringify({ answer: 'Try tomato-white-bean-pasta tonight!', recipeIds: ['tomato-white-bean-pasta'], followUps: [] }) } }] }, 'Italian pasta with no nuts');
    expect(r.answer).toBe(`Try ${CATALOG.find((x) => x.id === 'tomato-white-bean-pasta').title} tonight!`);
  });
});
