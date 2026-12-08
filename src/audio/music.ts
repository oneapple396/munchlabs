/**
 * Background music for cooking with Chef Rosa, composed here and played live with the Web Audio API: no files,
 * nothing downloaded, nothing anyone else wrote. Each recipe gets the tune of its cuisine (musicFor):
 * - Tuscany: a gentle Italian waltz, with a mandolin-like tremolo melody, oom-pah-pah plucks and a soft accordion.
 * - Zen: slow, calm pads, a low hum and singing-bowl bells on a pentatonic scale.
 * - Picnic: a bouncy, sunny marimba tune.
 * - and from worldMusic.ts: jazz, piano, Spanish, Mexican, Chinese, Japanese, Korean, Indian, American, Russian, Greek.
 * The music sits quietly under everything and drops lower while Rosa is talking. It follows the sound switch.
 */
import { audioOut, type Out } from './sound';
import { WORLD, type WorldStyle } from './worldMusic';

export type Tune = 'tuscany' | 'zen' | 'picnic' | WorldStyle;
export type MusicStyle = Tune | 'off';
export const MUSIC_NAME: Record<Tune, string> = {
  tuscany: 'Italian waltz',
  zen: 'Zen garden',
  picnic: 'Sunny picnic',
  jazz: 'Cool jazz',
  piano: 'Gentle piano',
  spanish: 'Spanish guitar',
  mexican: 'Mexican fiesta',
  chinese: 'Chinese guzheng',
  japanese: 'Japanese koto',
  korean: 'Korean gayageum',
  indian: 'Indian sitar',
  american: 'American banjo',
  russian: 'Russian balalaika',
  greek: 'Greek bouzouki',
};
/** What Chef Rosa says about the music, at the start of a recipe. */
export const MUSIC_INTRO: Record<Tune, string> = {
  tuscany: 'Listen, I put on some music from Italy, just like my kitchen at home. Bellissimo!',
  zen: 'I put on some calm music for us, nice and peaceful.',
  picnic: 'I put on some sunny music for us. Tap your toes!',
  jazz: 'I put on some cool jazz for us. Snap, snap!',
  piano: 'I put on some gentle piano music for us. So lovely.',
  spanish: 'Listen, a Spanish guitar! Clap along with me. Olé!',
  mexican: 'Hear the trumpets? It’s a Mexican fiesta!',
  chinese: 'Listen to the guzheng, a Chinese string instrument. So pretty!',
  japanese: 'Listen to the koto and the bamboo flute, from Japan. So peaceful.',
  korean: 'Listen to the gayageum, a Korean string instrument, and the janggu drum!',
  indian: 'Listen to the sitar and the tabla drums, from India!',
  american: 'Hear that banjo? Yee-haw, partner!',
  russian: 'Listen, a balalaika from Russia! It has a body shaped like a triangle.',
  greek: 'Listen to the bouzouki, from Greece. Opa!',
};

/** Dish names to cuisines, checked in order (Italian first, so pita pizzas waltz). */
const CUISINE: [RegExp, Tune][] = [
  [/pizza|pasta|bruschetta|caprese|minestrone|panzanella|pesto|norma|bolognese|frittata|margherita/i, 'tuscany'],
  [/korean|bibimbap|bulgogi|kimbap|sundubu|yachaejeon|corn cheese|kimchi/i, 'korean'],
  [/japanese|miso|onigiri|sushi|soba|tamagoyaki|teriyaki|edamame/i, 'japanese'],
  [/steamed egg|millet|chia|overnight/i, 'zen'],
  [/fried rice|lo mein|stir-fry|tomato and egg|bok choy|smashed cucumber|peanut-lime|ginger tofu/i, 'chinese'],
  [/\bdal\b|khichdi|masala|chana|chaat|\baloo\b|rajma|\blassi\b|butter chicken|curry|turmeric/i, 'indian'],
  [/taco|burrito|quesadilla|guacamole|salsa|chili|black bean/i, 'mexican'],
  [/paprika|smoky|spicy roasted|shakshuka/i, 'spanish'],
  [/borscht|shchi|syrniki|blini|kasha|olivier|vinegret|buckwheat|beet/i, 'russian'],
  [/greek|tzatziki|hummus|mediterranean|feta|pita|chickpea/i, 'greek'],
  [/ratatouille|crêpe|french|niçoise|galette|quiche|lentil salad/i, 'piano'],
  [/cookie|brownie|chocolate|cocoa|nice cream|bark|grapes|sorbet/i, 'jazz'],
  [/tuna|wrap|salad|veggie plate|edamame|lettuce/i, 'picnic'],
  [/pancake|burger|mac and cheese|sloppy|chowder|grilled cheese|popcorn|banana bread|muffin|apple|peanut butter|noodle soup|wedges/i, 'american'],
  [/oat|chia|parfait|yogurt|smoothie|cottage|toast|porridge|pear/i, 'piano'],
];
/** The music for a recipe: its cuisine's tune, or (for the rest) one of the easygoing ones, the same every time. */
export function musicFor(recipeId: string, title: string): Tune {
  const hit = CUISINE.find(([re]) => re.test(title));
  if (hit) return hit[1];
  let h = 0;
  for (const c of recipeId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (['picnic', 'zen', 'jazz', 'tuscany', 'piano'] as const)[h % 5]!;
}

/** Music on or off, kept on this device (the sound switch silences it too). */
const KEY = 'ml.music';
export const musicOn = () => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
};
export const setMusicOn = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* not saved: fine */
  }
};

const LEVEL = 0.36;
/** While Rosa talks the music is silent. */
const DUCKED = 0;

let timer: ReturnType<typeof setInterval> | null = null;
let bus: GainNode | null = null;
let playing: MusicStyle = 'off';
let ducked = false;

/* ------------------------------------------------------------------ Instruments (times are absolute) */

/** A soft note: oscillator → low-pass → envelope (linear attack, exponential fade). */
function note(o: Out, freq: number, t: number, length: number, vol: number, opts: { type?: OscillatorType; cutoff?: number; attack?: number; detune?: number } = {}) {
  const { a, out } = o;
  const osc = a.createOscillator();
  const lp = a.createBiquadFilter();
  const g = a.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.value = freq;
  if (opts.detune) osc.detune.value = opts.detune;
  lp.type = 'lowpass';
  lp.frequency.value = opts.cutoff ?? 2400;
  lp.Q.value = 0.3;
  const attack = opts.attack ?? 0.006;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(length, attack + 0.02));
  osc.connect(lp).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + length + 0.05);
}
/** A plucked string (the mandolin and the guitar-like oom-pah-pah). */
const pluck = (o: Out, f: number, t: number, vol: number, length = 0.32) => note(o, f, t, length, vol, { type: 'sawtooth', cutoff: 2000 });
/** A soft accordion chord: two slightly detuned reeds per note, held. */
function accordion(o: Out, fs: number[], t: number, length: number) {
  for (const f of fs) {
    note(o, f, t, length, 0.012, { type: 'sawtooth', cutoff: 1100, attack: 0.18, detune: -6 });
    note(o, f, t, length, 0.012, { type: 'sawtooth', cutoff: 1100, attack: 0.18, detune: 6 });
  }
}
/** A singing bowl: a long, pure tone with a quiet shimmer above it. */
function bowl(o: Out, f: number, t: number, vol = 0.035) {
  note(o, f, t, 4.5, vol, { attack: 0.01 });
  note(o, f * 2.76, t, 2.2, vol * 0.18, { attack: 0.01 });
}
/** A calm pad that swells in and out. */
function pad(o: Out, fs: number[], t: number, length: number, vol = 0.022) {
  for (const f of fs) {
    const { a, out } = o;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + length * 0.4);
    g.gain.linearRampToValueAtTime(0, t + length);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }
}

/* ------------------------------------------------------------------ The pieces */

const F: Record<string, number> = {
  A2: 110, C3: 130.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66,
};

/** Tuscany: 16 bars of waltz. Each bar: a chord (bass + three notes) and melody notes as [beat, note, beats]. */
const WALTZ: { bass: string; chord: string[]; tune: [number, string, number][] }[] = [
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'E5', 2], [2, 'D5', 1]] },
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'C5', 1], [1, 'E5', 1], [2, 'G5', 1]] },
  { bass: 'F3', chord: ['A3', 'C4', 'F4'], tune: [[0, 'A5', 2], [2, 'G5', 1]] },
  { bass: 'F3', chord: ['A3', 'C4', 'F4'], tune: [[0, 'F5', 3]] },
  { bass: 'G3', chord: ['B3', 'D4', 'G4'], tune: [[0, 'D5', 1], [1, 'E5', 1], [2, 'F5', 1]] },
  { bass: 'G3', chord: ['B3', 'D4', 'G4'], tune: [[0, 'G5', 2], [2, 'F5', 1]] },
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'E5', 1], [1, 'D5', 1], [2, 'C5', 1]] },
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'E5', 3]] },
  { bass: 'A2', chord: ['A3', 'C4', 'E4'], tune: [[0, 'C5', 1], [1, 'E5', 1], [2, 'A5', 1]] },
  { bass: 'A2', chord: ['A3', 'C4', 'E4'], tune: [[0, 'G5', 2], [2, 'E5', 1]] },
  { bass: 'F3', chord: ['A3', 'C4', 'F4'], tune: [[0, 'F5', 1], [1, 'A5', 1], [2, 'C6', 1]] },
  { bass: 'F3', chord: ['A3', 'C4', 'F4'], tune: [[0, 'A5', 3]] },
  { bass: 'G3', chord: ['B3', 'D4', 'G4'], tune: [[0, 'B4', 1], [1, 'D5', 1], [2, 'G5', 1]] },
  { bass: 'G3', chord: ['B3', 'D4', 'G4'], tune: [[0, 'F5', 2], [2, 'D5', 1]] },
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'E5', 1], [1, 'G5', 1], [2, 'E5', 1]] },
  { bass: 'C3', chord: ['C4', 'E4', 'G4'], tune: [[0, 'C5', 3]] },
];
const BEAT = 0.56;

/** Plays one bar of the waltz at time t; returns its length. */
function tuscanyBar(o: Out, t: number, i: number): number {
  const bar = WALTZ[i % WALTZ.length]!;
  pluck(o, F[bar.bass]!, t, 0.07, 0.5);
  for (const b of [1, 2]) for (const n of bar.chord) pluck(o, F[n]!, t + b * BEAT, 0.018, 0.22);
  accordion(o, bar.chord.map((n) => F[n]!), t, BEAT * 3);
  for (const [beat, n, beats] of bar.tune) {
    const start = t + beat * BEAT;
    const f = F[n]!;
    // Long notes shimmer with a mandolin tremolo; short ones are a pluck and an echo.
    const hits = beats >= 2 ? Math.floor((beats * BEAT) / 0.1) : 2;
    const gap = beats >= 2 ? 0.1 : BEAT / 2;
    for (let k = 0; k < hits; k++) pluck(o, f, start + k * gap, k === 0 ? 0.05 : 0.028, 0.16);
  }
  return BEAT * 3;
}

/** Zen: 16 slow slots of 2 seconds. */
const ZEN_PADS = [['C4', 'G4', 'E5'], ['A3', 'E4', 'D5'], ['D4', 'A4', 'E5'], ['G3', 'D4', 'C5']];
const ZEN_BELLS: (string | null)[] = ['E5', null, 'G5', null, null, 'A5', null, 'D5', 'C6', null, null, 'G5', null, 'E5', null, null];
const SLOT = 2;
function zenSlot(o: Out, t: number, i: number): number {
  const s = i % 16;
  if (s === 0 || s === 8) {
    note(o, F.C3!, t, SLOT * 8 + 1, 0.03, { attack: 3 });
    note(o, F.G3!, t, SLOT * 8 + 1, 0.018, { attack: 3 });
  }
  if (s % 4 === 0) pad(o, ZEN_PADS[(s / 4) % 4]!.map((n) => F[n]!), t, SLOT * 4 + 1.5);
  const b = ZEN_BELLS[s];
  if (b) bowl(o, F[b]!, t + 0.3);
  return SLOT;
}

/** Picnic: 8 bars of 4 beats. Each bar: a bass note, an off-beat chord, and the tune as [beat, note, beats]. */
const PICNIC: { bass: string; chord: string[]; tune: [number, string, number][] }[] = [
  { bass: 'C3', chord: ['E4', 'G4'], tune: [[0, 'G5', 0.5], [0.5, 'E5', 0.5], [1, 'G5', 1], [2, 'A5', 0.5], [2.5, 'G5', 0.5], [3, 'E5', 1]] },
  { bass: 'A2', chord: ['C4', 'E4'], tune: [[0, 'D5', 0.5], [0.5, 'E5', 0.5], [1, 'C5', 1], [2, 'A4', 2]] },
  { bass: 'F3', chord: ['A3', 'C4'], tune: [[0, 'C5', 0.5], [0.5, 'D5', 0.5], [1, 'E5', 0.5], [1.5, 'G5', 0.5], [2, 'A5', 1], [3, 'G5', 1]] },
  { bass: 'G3', chord: ['B3', 'D4'], tune: [[0, 'E5', 1], [1, 'D5', 1], [2, 'D5', 2]] },
  { bass: 'C3', chord: ['E4', 'G4'], tune: [[0, 'G5', 0.5], [0.5, 'E5', 0.5], [1, 'G5', 1], [2, 'C6', 0.5], [2.5, 'A5', 0.5], [3, 'G5', 1]] },
  { bass: 'A2', chord: ['C4', 'E4'], tune: [[0, 'A5', 0.5], [0.5, 'G5', 0.5], [1, 'E5', 1], [2, 'D5', 1], [3, 'E5', 1]] },
  { bass: 'F3', chord: ['A3', 'C4'], tune: [[0, 'D5', 0.5], [0.5, 'E5', 0.5], [1, 'G5', 1], [2, 'E5', 0.5], [2.5, 'D5', 0.5], [3, 'C5', 1]] },
  { bass: 'G3', chord: ['B3', 'D4'], tune: [[0, 'D5', 1], [1, 'G4', 1], [2, 'C5', 2]] },
];
const HOP = 0.42;
/** A marimba note: a warm, quickly fading tone with a quiet wooden overtone. */
function marimba(o: Out, f: number, t: number, vol: number) {
  note(o, f, t, 0.45, vol, { attack: 0.004 });
  note(o, f * 4, t, 0.08, vol * 0.2, { attack: 0.002 });
}
function picnicBar(o: Out, t: number, i: number): number {
  const bar = PICNIC[i % PICNIC.length]!;
  for (const b of [0, 2]) note(o, F[bar.bass]!, t + b * HOP, 0.5, 0.06, { type: 'triangle', cutoff: 900 });
  for (const b of [1, 3]) for (const n of bar.chord) marimba(o, F[n]!, t + b * HOP, 0.016);
  for (const [beat, n] of bar.tune) marimba(o, F[n]!, t + beat * HOP, 0.05);
  return HOP * 4;
}

/* ------------------------------------------------------------------ Playing */

/** Starts a mood (stopping any other). Silent where audio is unavailable or sound is off. */
export function playMusic(style: MusicStyle) {
  if (style === playing && timer) return;
  stopMusic();
  if (style === 'off') return;
  const o = audioOut();
  if (!o) return;
  const a = o.a;
  const g = a.createGain();
  g.gain.setValueAtTime(0, a.currentTime);
  g.gain.linearRampToValueAtTime(ducked ? DUCKED : LEVEL, a.currentTime + 2.5);
  g.connect(o.out);
  bus = g;
  playing = style;
  const out: Out = { a, out: g };
  const piece = style === 'tuscany' ? tuscanyBar : style === 'zen' ? zenSlot : style === 'picnic' ? picnicBar : WORLD[style];
  let at = a.currentTime + 0.15;
  let i = 0;
  const tick = () => {
    // Schedule a little ahead; while the sound is off (the context is suspended) time stands still, so nothing piles up.
    while (at < a.currentTime + 0.6) at += piece(out, at, i++);
  };
  tick();
  timer = setInterval(tick, 150);
}

export function stopMusic() {
  paused = 'off';
  if (timer) clearInterval(timer);
  timer = null;
  playing = 'off';
  const g = bus;
  bus = null;
  if (!g) return;
  const a = g.context;
  g.gain.cancelScheduledValues(a.currentTime);
  g.gain.setValueAtTime(g.gain.value, a.currentTime);
  g.gain.linearRampToValueAtTime(0, a.currentTime + 0.8);
  setTimeout(() => g.disconnect(), 1200);
}

/** Lower while someone is talking. */
export function duckMusic(on: boolean) {
  ducked = on;
  if (!bus) return;
  const a = bus.context;
  bus.gain.cancelScheduledValues(a.currentTime);
  bus.gain.setValueAtTime(bus.gain.value, a.currentTime);
  bus.gain.linearRampToValueAtTime(on ? DUCKED : LEVEL, a.currentTime + 0.5);
}

export const musicPlaying = () => playing;

/* A hidden tab (another tab in front, window minimised) goes quiet, so music never plays where it can't be stopped,
   and picks up the same tune when it is shown again, unless the recipe was left meanwhile. */
let paused: MusicStyle = 'off';
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (playing === 'off') return;
      const was = playing;
      stopMusic();
      paused = was;
    } else if (paused !== 'off') {
      const back = paused;
      paused = 'off';
      if (musicOn()) playMusic(back);
    }
  });
}
