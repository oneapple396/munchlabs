import { describe, expect, it } from 'vitest';
import { narrationKey } from '../narration/clips';
import { Narrator } from '../narration/narration';
import { FakeSynth } from './setup';

const LOCAL = { name: 'Local', lang: 'en-US', localService: true };
const REMOTE = { name: 'Cloud', lang: 'en-US', localService: false };
const make = (voices: object[]) => {
  const synth = new FakeSynth();
  synth.voices = voices;
  const n = new Narrator({ synth: synth as unknown as SpeechSynthesis, make: (text) => ({ text }) as SpeechSynthesisUtterance });
  return { synth, n };
};
const end = (u: SpeechSynthesisUtterance | null) => u?.onend?.call(u, {} as SpeechSynthesisEvent);

describe('narration', () => {
  it('is unavailable without speech support', () => {
    const n = new Narrator({ synth: undefined, make: () => ({}) as SpeechSynthesisUtterance });
    expect(n.get().available).toBe(false);
    n.speak('hi');
    n.stop();
    expect(n.get().speaking).toBe(false);
  });
  it('never uses a remote voice', () => {
    const { n, synth } = make([REMOTE]);
    expect(n.get().available).toBe(false);
    n.speak('hello');
    expect(synth.log).toEqual([]);
  });
  it('needs an English voice', () => {
    expect(make([{ ...LOCAL, lang: 'fr-FR' }]).n.get().available).toBe(false);
    expect(make([{ ...LOCAL, lang: 'en_GB' }]).n.get().available).toBe(true);
  });
  it('becomes available when voices load late', () => {
    const { n, synth } = make([]);
    expect(n.get().available).toBe(false);
    synth.voices = [LOCAL];
    synth.dispatchEvent(new Event('voiceschanged'));
    expect(n.get().available).toBe(true);
  });
  it('plays, finishes, and can replay', () => {
    const { n, synth } = make([LOCAL]);
    n.speak('one');
    expect(n.get()).toMatchObject({ speaking: true, text: 'one' });
    end(synth.current);
    expect(n.get().speaking).toBe(false);
    n.speak('one');
    expect(synth.log.filter((l) => l === 'speak:one')).toHaveLength(2);
  });
  it('stops', () => {
    const { n, synth } = make([LOCAL]);
    n.speak('one');
    n.stop();
    expect(n.get()).toMatchObject({ speaking: false, text: null });
    expect(synth.log.at(-1)).toBe('cancel');
  });
  it('never overlaps: a new reading cancels the old one first', () => {
    const { n, synth } = make([LOCAL]);
    n.speak('one');
    n.speak('two');
    expect(synth.log).toEqual(['cancel', 'speak:one', 'cancel', 'speak:two']);
  });
  it('ignores a late ending from a reading that was replaced', () => {
    const { n, synth } = make([LOCAL]);
    n.speak('one');
    const old = synth.current;
    n.speak('two');
    end(old);
    expect(n.get()).toMatchObject({ speaking: true, text: 'two' });
  });
  it('recovers from an error', () => {
    const { n, synth } = make([LOCAL]);
    n.speak('one');
    const u = synth.current!;
    u.onerror?.call(u, {} as SpeechSynthesisErrorEvent);
    expect(n.get().speaking).toBe(false);
  });
  it('reads AI answers in a young, higher voice, and lessons in the usual one', () => {
    const david = { name: 'Microsoft David - English (United States)', lang: 'en-US', localService: true };
    const zira = { name: 'Microsoft Zira - English (United States)', lang: 'en-US', localService: true };
    const { n, synth } = make([david, zira]);
    n.sayLive('Food is fuel!');
    expect(synth.current!.voice).toMatchObject({ name: zira.name });
    expect(synth.current!.pitch).toBe(1.8);
    n.speak('A lesson line.');
    expect(synth.current!.voice).toMatchObject({ name: david.name });
    expect(synth.current!.pitch).toBeUndefined();
    // "Female" is not a deep voice just because it contains "male".
    const only = make([{ name: 'English Female', lang: 'en-GB', localService: true }, { name: 'English Male', lang: 'en-US', localService: true }]);
    only.n.sayLive('Hi!');
    expect(only.synth.current!.voice).toMatchObject({ name: 'English Female' });
  });
  it('uses a child’s voice (Microsoft Ana) for AI answers when the browser has one', () => {
    const ana = { name: 'Microsoft Ana Online (Natural) - English (United States)', lang: 'en-US', localService: false };
    const { n, synth } = make([{ name: 'Microsoft Zira', lang: 'en-US', localService: true }, ana]);
    n.sayLive('Hi!');
    expect(synth.current!.voice).toMatchObject({ name: ana.name });
    expect(synth.current!.pitch).toBe(1.1);
    // Lessons never use an online voice.
    n.speak('A lesson line.');
    expect(synth.current!.voice).toMatchObject({ name: 'Microsoft Zira' });
  });
});

describe('the site’s voices in the browser', () => {
  type Fake = { src: string; onended: (() => void) | null; onerror: (() => void) | null; play: () => Promise<void>; pause: () => void };
  const setup = (narration: string[], rosa: string[]) => {
    const played: string[] = [];
    const made: { text: string; voice: string }[] = [];
    let now: Fake | null = null;
    const n = new Narrator({
      synth: undefined,
      make: (text) => ({ text }) as SpeechSynthesisUtterance,
      clip: (src) => {
        const a: Fake = { src, onended: null, onerror: null, play: () => (played.push(src), Promise.resolve()), pause: () => undefined };
        now = a;
        return a as unknown as HTMLAudioElement;
      },
      known: async (folder) => new Set((folder === 'rosa' ? rosa : narration).map(narrationKey)),
      live: async (text, voice) => (made.push({ text, voice }), `blob:${voice}:${text}`),
    });
    const flush = () => new Promise((r) => setTimeout(r, 0));
    const next = async () => (now?.onended?.(), flush());
    return { n, played, made, flush, next };
  };

  it('plays recorded lesson clips in the site voice', async () => {
    const t = setup(['A lesson line.'], []);
    t.n.speak('A lesson line.');
    await t.flush();
    expect(t.played).toEqual([`narration/${narrationKey('A lesson line.')}.mp3`]);
    expect(t.made).toEqual([]);
  });

  it('reads AI answers in the same voice (af_heart), sentence by sentence', async () => {
    const t = setup([], []);
    t.n.sayLive('Carrots crunch. They are full of water');
    await t.flush();
    await t.next();
    expect(t.made).toEqual([
      { text: 'Carrots crunch.', voice: 'af_heart' },
      { text: 'They are full of water', voice: 'af_heart' },
    ]);
    expect(t.played).toEqual(['blob:af_heart:Carrots crunch.', 'blob:af_heart:They are full of water']);
  });

  it('gives Chef Rosa her own voice: her clip when recorded, else made in bf_isabella', async () => {
    const t = setup([], ['Ciao, little chef!']);
    t.n.sayChef('Ciao, little chef! Today we swap the milk.');
    await t.flush();
    await t.next();
    expect(t.played).toEqual([`rosa/${narrationKey('Ciao, little chef!')}.mp3`, 'blob:bf_isabella:Today we swap the milk.']);
    t.n.sayLive('Try the soup!', 'bf_isabella');
    await t.flush();
    expect(t.made.at(-1)).toEqual({ text: 'Try the soup!', voice: 'bf_isabella' });
  });

  it('stops: nothing more is played or made', async () => {
    const t = setup([], []);
    t.n.sayLive('One. Two. Three.');
    await t.flush();
    t.n.stop();
    await t.next();
    expect(t.played).toEqual(['blob:af_heart:One.']);
    expect(t.n.get().speaking).toBe(false);
  });
});
