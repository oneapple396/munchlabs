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
  | 'combo';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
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

export function play(cue: Cue) {
  const o = audio();
  if (o) renderCue(cue, o);
}

/** Every cue, for the development audio preview. */
export const CUES: Cue[] = ['tap', 'pop', 'flip', 'whoosh', 'right', 'nudge', 'complete', 'sticker', 'unlock', 'levelup', 'cheer', 'chop', 'stir', 'toss', 'sizzle', 'serve', 'ding', 'scan', 'blast', 'combo', 'power'];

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
      voice(o, 220, 0, 0.07, { type: 'triangle', vol: 0.07, to: 120, cutoff: 900 });
      return hush(o, 0, 0.05, 0.03, 300, 1400);
    case 'stir':
      return hush(o, 0, 0.18, 0.04, 200, 900);
    case 'toss':
      return voice(o, 300, 0, 0.16, { vol: 0.04, to: 600, cutoff: 1600 });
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
