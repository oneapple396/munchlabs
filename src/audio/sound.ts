/**
 * Small sound effects made on the spot with the Web Audio API: no files, nothing downloaded.
 * Quiet by design. Turned off with the sound setting, and silent wherever audio is unavailable.
 */
export type Cue = 'tap' | 'pop' | 'right' | 'nudge' | 'flip' | 'complete' | 'sticker' | 'unlock' | 'chop' | 'sizzle' | 'ding' | 'cheer' | 'whoosh';

let ctx: AudioContext | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
};

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(a: AudioContext, freq: number, start: number, length: number, type: OscillatorType = 'sine', volume = 0.12, slide?: number) {
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + start);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, a.currentTime + start + length);
  gain.gain.setValueAtTime(0.0001, a.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, a.currentTime + start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + length);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + length + 0.02);
}

function noise(a: AudioContext, start: number, length: number, volume: number, filter: number) {
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filter;
  const gain = a.createGain();
  gain.gain.value = volume;
  src.connect(f).connect(gain).connect(a.destination);
  src.start(a.currentTime + start);
}

const NOTES = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, A4: 440, F4: 349.23, D5: 587.33 };

export function play(cue: Cue) {
  const a = audio();
  if (!a) return;
  switch (cue) {
    case 'tap':
      return tone(a, 660, 0, 0.06, 'triangle', 0.05);
    case 'pop':
      return tone(a, 420, 0, 0.12, 'sine', 0.12, 880);
    case 'flip':
      return tone(a, 520, 0, 0.1, 'triangle', 0.07, 780);
    case 'whoosh':
      return noise(a, 0, 0.25, 0.08, 1200);
    case 'right':
      tone(a, NOTES.C5, 0, 0.14, 'triangle', 0.1);
      return tone(a, NOTES.G5, 0.1, 0.22, 'triangle', 0.1);
    case 'nudge':
      return tone(a, NOTES.F4, 0, 0.22, 'sine', 0.08, NOTES.A4);
    case 'complete':
      [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => tone(a, f, i * 0.11, 0.3, 'triangle', 0.1));
      return;
    case 'sticker':
      [NOTES.G5, NOTES.C6].forEach((f, i) => tone(a, f, i * 0.07, 0.25, 'sine', 0.08));
      return;
    case 'unlock':
      [NOTES.C5, NOTES.D5, NOTES.E5, NOTES.G5].forEach((f, i) => tone(a, f, i * 0.07, 0.18, 'square', 0.04));
      return;
    case 'chop':
      noise(a, 0, 0.06, 0.25, 2400);
      return tone(a, 180, 0, 0.06, 'square', 0.04);
    case 'sizzle':
      return noise(a, 0, 0.5, 0.05, 5000);
    case 'ding':
      tone(a, 1318, 0, 0.5, 'sine', 0.1);
      return tone(a, 1975, 0, 0.35, 'sine', 0.04);
    case 'cheer':
      [NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => tone(a, f, i * 0.06, 0.22, 'triangle', 0.08));
      return;
  }
}
