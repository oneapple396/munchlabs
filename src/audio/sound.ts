/**
 * Sound effects, made on the spot with the Web Audio API: no files, nothing downloaded.
 *
 * Design rules (2C): every voice is filtered (no raw square or sawtooth edges), has a soft attack and an
 * exponential decay, and plays notes from one C-major pentatonic scale, so sounds never clash with each other.
 * Everything passes through a gentle compressor and a quiet master level, so nothing is ever abrupt.
 * "Not quite" is a soft, falling two-note sound, never a buzzer. Each game has its own family:
 * the café is wooden and warm, the blaster is bubbly and bright, the market is clean and chiming.
 * Turned off with the sound setting; silent wherever audio is unavailable.
 */
export type Cue =
  | 'tap'
  | 'pop'
  | 'right'
  | 'nudge'
  | 'flip'
  | 'complete'
  | 'sticker'
  | 'unlock'
  | 'chop'
  | 'sizzle'
  | 'ding'
  | 'cheer'
  | 'whoosh'
  | 'blast'
  | 'power'
  | 'levelup'
  | 'scan'
  | 'stir'
  | 'toss'
  | 'serve'
  | 'combo'
  | 'chop-done'
  | 'sizzle-start'
  | 'crackle'
  | 'cooked'
  | 'splash';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
  // Switching off silences sounds already playing too, not only new ones.
  if (ctx) void (on ? ctx.resume() : ctx.suspend()).catch(() => {});
};

export type Out = { a: BaseAudioContext; out: AudioNode };

function audio(): Out | null {
  if (!enabled || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!ctx) {
      ctx = new Ctor();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return { a: ctx, out: master! };
  } catch {
    return null;
  }
}

/** The sound output, for the background music (null where audio is unavailable or sound is off). */
export const audioOut = (): Out | null => audio();

/** One soft voice: oscillator → low-pass filter → envelope. */
function voice(o: Out, freq: number, at: number, length: number, opts: { type?: OscillatorType; vol?: number; to?: number; cutoff?: number; attack?: number } = {}) {
  const { a, out } = o;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t + length);
  filter.type = 'lowpass';
  filter.frequency.value = opts.cutoff ?? 3200;
  filter.Q.value = 0.4;
  const vol = opts.vol ?? 0.08;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + (opts.attack ?? 0.008));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(filter).connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

/** A bell-like note: a fundamental plus a quiet, faster-fading overtone. */
function bell(o: Out, freq: number, at: number, length = 0.5, vol = 0.06) {
  voice(o, freq, at, length, { type: 'sine', vol });
  voice(o, freq * 2.01, at, length * 0.45, { type: 'sine', vol: vol * 0.25 });
}

/** Filtered noise for soft textures (a swish, a sizzle, the body of a chop). */
function hush(o: Out, at: number, length: number, vol: number, low: number, high: number) {
  const { a, out } = o;
  const t = a.currentTime + at;
  const buffer = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * length)), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const hp = a.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = low;
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = high;
  const gain = a.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, length / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(hp).connect(lp).connect(gain).connect(out);
  src.start(t);
}

/** C-major pentatonic, so every cue fits with every other. */
const N = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98 };

/** Plays a cue even when sound is switched off: only for the development audio preview. */
export function preview(cue: Cue) {
  const was = enabled;
  enabled = true;
  play(cue);
  enabled = was;
}

export const soundEnabled = () => enabled;

/** Plays a cue. `level` (0–1) plays it quieter, for example under a reading voice. */
export function play(cue: Cue, level = 1) {
  const o = audio();
  if (!o) return;
  if (level >= 1) return renderCue(cue, o);
  const g = o.a.createGain();
  g.gain.value = Math.max(0, level);
  g.connect(o.out);
  renderCue(cue, { a: o.a, out: g });
  // Let the node go once the cue has finished (the longest cue is under 1.5 s).
  setTimeout(() => g.disconnect(), 2000);
}

/** Every cue, for the development audio preview. */
export const CUES: Cue[] = ['tap', 'pop', 'flip', 'whoosh', 'right', 'nudge', 'complete', 'sticker', 'unlock', 'levelup', 'cheer', 'chop', 'stir', 'toss', 'sizzle', 'serve', 'ding', 'scan', 'blast', 'combo', 'power', 'chop-done', 'sizzle-start', 'crackle', 'cooked', 'splash'];

/** Schedules a cue on any audio context (a live one, or an offline one for measuring). */
export function renderCue(cue: Cue, o: Out) {
  switch (cue) {
    case 'tap':
      return voice(o, 900, 0, 0.05, { vol: 0.025, to: 700, cutoff: 2000 });
    case 'pop':
      return voice(o, 360, 0, 0.11, { vol: 0.05, to: 720, cutoff: 2400 });
    case 'flip':
      return hush(o, 0, 0.09, 0.03, 700, 2600);
    case 'whoosh':
      return hush(o, 0, 0.22, 0.026, 400, 1600);
    case 'right':
      bell(o, N.G5, 0, 0.35, 0.05);
      return bell(o, N.C6, 0.09, 0.5, 0.055);
    case 'nudge':
      // Neutral "not quite": two soft low notes stepping down, no buzz.
      voice(o, N.E4, 0, 0.18, { type: 'triangle', vol: 0.04, cutoff: 1200 });
      return voice(o, N.C4, 0.12, 0.26, { type: 'triangle', vol: 0.035, cutoff: 1000 });
    case 'complete':
      [N.C5, N.E5, N.G5].forEach((f, i) => bell(o, f, i * 0.09, 0.45, 0.045));
      return bell(o, N.C6, 0.3, 0.8, 0.05);
    case 'sticker':
      bell(o, N.E6, 0, 0.3, 0.025);
      return bell(o, N.G6, 0.07, 0.4, 0.022);
    case 'unlock':
      [N.C5, N.D5, N.E5, N.G5].forEach((f, i) => bell(o, f, i * 0.07, 0.3, 0.035));
      return;
    case 'levelup':
      [N.G4, N.C5, N.E5, N.G5].forEach((f, i) => bell(o, f, i * 0.08, 0.4, 0.04));
      return bell(o, N.C6, 0.36, 0.9, 0.045);
    case 'cheer':
      [N.E5, N.G5, N.C6].forEach((f, i) => bell(o, f, i * 0.06, 0.3, 0.04));
      return;
    // Café: wooden and warm.
    case 'chop':
      // A knife through something crisp and into wood: a bright snap, a woody thock, and a little crunch.
      hush(o, 0, 0.035, 0.09, 2200, 8000);
      voice(o, 190, 0, 0.1, { type: 'triangle', vol: 0.13, to: 72, cutoff: 800, attack: 0.002 });
      voice(o, 96, 0, 0.14, { vol: 0.11, to: 52, cutoff: 420, attack: 0.002 });
      return hush(o, 0.012, 0.09, 0.035, 500, 2200);
    case 'chop-done':
      hush(o, 0, 0.035, 0.1, 2200, 8000);
      voice(o, 200, 0, 0.12, { type: 'triangle', vol: 0.15, to: 70, cutoff: 800, attack: 0.002 });
      voice(o, 96, 0, 0.16, { vol: 0.12, to: 50, cutoff: 420, attack: 0.002 });
      [N.C6, N.E6, N.G6].forEach((f, i) => bell(o, f, 0.08 + i * 0.06, 0.35, 0.03));
      return;
    case 'stir':
      // A spoon through thick soup, then two bubbles popping.
      hush(o, 0, 0.26, 0.045, 180, 900);
      voice(o, 150, 0.06, 0.09, { vol: 0.06, to: 340, cutoff: 1000 });
      return voice(o, 190, 0.16, 0.08, { vol: 0.05, to: 420, cutoff: 1100 });
    case 'toss':
      // Whoosh up, then the food lands back in the hot pan.
      hush(o, 0, 0.16, 0.04, 500, 2400);
      voice(o, 300, 0, 0.16, { vol: 0.04, to: 620, cutoff: 1600 });
      return hush(o, 0.2, 0.45, 0.04, 2500, 9000);
    case 'sizzle-start':
      // Food hits a hot pan: a loud tss that settles into a sizzle.
      hush(o, 0, 0.22, 0.07, 1200, 5000);
      return hush(o, 0.02, 1.2, 0.045, 2800, 9500);
    case 'crackle':
      [0, 0.05, 0.13, 0.2].forEach((t, i) => hush(o, t + (i % 2) * 0.012, 0.018, 0.035, 3000, 9000));
      return;
    case 'cooked':
      // A kitchen timer: ding-ding, with a warm note under it.
      bell(o, N.E6, 0, 0.5, 0.05);
      bell(o, N.G6, 0.13, 0.7, 0.05);
      return voice(o, N.C5, 0, 0.5, { type: 'triangle', vol: 0.03, cutoff: 1500 });
    case 'splash':
      hush(o, 0, 0.2, 0.05, 300, 2000);
      return voice(o, 160, 0.03, 0.12, { vol: 0.05, to: 320, cutoff: 900 });
    case 'sizzle':
      return hush(o, 0, 0.45, 0.01, 3000, 7000);
    case 'serve':
      voice(o, N.A4, 0, 0.12, { type: 'triangle', vol: 0.045, cutoff: 1800 });
      return voice(o, N.D5, 0.08, 0.22, { type: 'triangle', vol: 0.045, cutoff: 1800 });
    // Market: clean and chiming.
    case 'ding':
      return bell(o, N.E6, 0, 0.45, 0.035);
    case 'scan':
      return voice(o, 1660, 0, 0.09, { type: 'triangle', vol: 0.03, cutoff: 2600 });
    // Blaster: bubbly and bright.
    case 'blast':
      voice(o, 520, 0, 0.12, { vol: 0.055, to: 1040, cutoff: 3000 });
      return hush(o, 0, 0.1, 0.02, 800, 3000);
    case 'combo':
      return bell(o, N.A5, 0, 0.25, 0.03);
    case 'power':
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => voice(o, f, i * 0.045, 0.2, { type: 'triangle', vol: 0.035, cutoff: 2600 }));
      return;
  }
}
