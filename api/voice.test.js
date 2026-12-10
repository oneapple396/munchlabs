import { describe, expect, it } from 'vitest';
import { POST, readVoiceInput } from './voice.js';

describe('/api/voice', () => {
  it('reads only short text in one of the site’s two voices', () => {
    expect(readVoiceInput({ text: '  Carrots   crunch. ', voice: 'af_heart' })).toEqual({ text: 'Carrots crunch.', voice: 'af_heart' });
    expect(readVoiceInput({ text: 'Ciao!', voice: 'bf_isabella' })).toEqual({ text: 'Ciao!', voice: 'bf_isabella' });
    expect(readVoiceInput({ text: 'Hi', voice: 'am_adam' })).toBeNull();
    expect(readVoiceInput({ text: '   ', voice: 'af_heart' })).toBeNull();
    expect(readVoiceInput({ text: 'x'.repeat(401), voice: 'af_heart' })).toBeNull();
    expect(readVoiceInput({ voice: 'af_heart' })).toBeNull();
  });
  it('turns away other sites and bad requests without loading the voice', async () => {
    const ask = (body, origin = 'https://munchlabs.vercel.app') =>
      POST(new Request('https://munchlabs.vercel.app/api/voice', { method: 'POST', headers: { origin, host: 'munchlabs.vercel.app' }, body }));
    expect((await ask(JSON.stringify({ text: 'Hi', voice: 'af_heart' }), 'https://evil.example')).status).toBe(403);
    expect((await ask('not json')).status).toBe(400);
    expect((await ask(JSON.stringify({ text: 'Hi', voice: 'robot' }))).status).toBe(400);
  });
});
