import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyServiceError, _resetForTests, getKey, messageForUser, withOpenAIKey } from './getKey.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const inAnHour = () => new Date(Date.now() + 3600_000).toISOString();

let fetchMock;
let logSpy;

beforeEach(() => {
  _resetForTests();
  vi.stubEnv('KEYGEN_URL', 'https://keys.example.test/');
  vi.stubEnv('KEYGEN_TOKEN', 'tok-123');
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  logSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('getKey', () => {
  it('POSTs to /api/lookup-key with the bearer token and returns apiKey', async () => {
    fetchMock.mockResolvedValueOnce(json({ apiKey: 'sk-one', expiresAt: inAnHour() }));
    await expect(getKey()).resolves.toBe('sk-one');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://keys.example.test/api/lookup-key');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer tok-123');
  });

  it('reuses the key until expiresAt, then fetches a new one', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-one', expiresAt: new Date(Date.now() + 60_000).toISOString() }))
      .mockResolvedValueOnce(json({ apiKey: 'sk-two', expiresAt: inAnHour() }));
    expect(await getKey()).toBe('sk-one');
    expect(await getKey()).toBe('sk-one');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 61_000);
    expect(await getKey()).toBe('sk-two');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows error.message, logs error.fix only, and tries once', async () => {
    fetchMock.mockResolvedValueOnce(json({ error: { message: 'Your key quota is used up.', fix: 'Raise the quota in MindDo.' } }, 403));
    const err = await getKey().catch((e) => e);
    expect(err).toBeInstanceOf(KeyServiceError);
    expect(messageForUser(err)).toBe('Your key quota is used up.');
    expect(JSON.stringify(err)).not.toContain('Raise the quota');
    expect(err.message).not.toContain('Raise the quota');
    expect(logSpy).toHaveBeenCalledWith('[getKey] fix:', 'Raise the quota in MindDo.');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not call the service while the .env values are still placeholders', async () => {
    vi.stubEnv('KEYGEN_URL', 'paste-here');
    await expect(getKey()).rejects.toBeInstanceOf(KeyServiceError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never puts the key or token in the message shown to people', async () => {
    fetchMock.mockRejectedValueOnce(new Error('connect ECONNREFUSED'));
    const err = await getKey().catch((e) => e);
    expect(messageForUser(err)).not.toMatch(/tok-123|keys\.example/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('withOpenAIKey', () => {
  it('gets a new key and retries once when OpenAI answers 401', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-old', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(json({ apiKey: 'sk-new', expiresAt: inAnHour() }));
    const call = vi.fn(async (key) =>
      key === 'sk-old' ? json({ error: { code: 'invalid_api_key' } }, 401) : json({ answer: 'ok' }),
    );
    const res = await withOpenAIKey(call);
    expect(await res.json()).toEqual({ answer: 'ok' });
    expect(call.mock.calls.map((c) => c[0])).toEqual(['sk-old', 'sk-new']);
    expect(await getKey()).toBe('sk-new');
  });

  it('retries only once if the new key is rejected too', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-a', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(json({ apiKey: 'sk-b', expiresAt: inAnHour() }));
    const call = vi.fn(async () => json({ error: { code: 'invalid_api_key' } }, 401));
    const res = await withOpenAIKey(call);
    expect(res.status).toBe(401);
    expect(call).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('treats a thrown invalid_api_key error as a rejected key', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ apiKey: 'sk-a', expiresAt: inAnHour() }))
      .mockResolvedValueOnce(json({ apiKey: 'sk-b', expiresAt: inAnHour() }));
    const call = vi.fn(async (key) => {
      if (key === 'sk-a') throw Object.assign(new Error('bad key'), { status: 401, code: 'invalid_api_key' });
      return 'answer';
    });
    await expect(withOpenAIKey(call)).resolves.toBe('answer');
  });

  it('does not fetch a new key for other OpenAI errors', async () => {
    fetchMock.mockResolvedValueOnce(json({ apiKey: 'sk-a', expiresAt: inAnHour() }));
    const call = vi.fn(async () => json({ error: { code: 'rate_limit_exceeded' } }, 429));
    const res = await withOpenAIKey(call);
    expect(res.status).toBe(429);
    expect(call).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
