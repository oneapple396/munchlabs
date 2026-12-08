/**
 * Background tunes from around the world (and some jazz and piano), composed here for the cooking screens and played
 * live with the Web Audio API: no files, nothing downloaded, nothing anyone else wrote. Every instrument is a few
 * filtered oscillators or a little noise, shaped to suggest the real thing.
 *
 * Tunes are written as bars of tokens, one per step: a number is a note (an index into the piece's scale, in MIDI
 * numbers), "-" holds the note before, "." is a rest. Each piece plays one bar at a time and says how long it was.
 */
import type { Out } from './sound';

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

type ToneOpts = { type?: OscillatorType; cutoff?: number; attack?: number; bend?: number; bendTime?: number; vib?: number; vibRate?: number; hold?: boolean };

/** One shaped note at absolute time t. */
function tone(o: Out, f: number, t: number, len: number, vol: number, p: ToneOpts = {}) {
  const { a, out } = o;
  const osc = a.createOscillator();
  const lp = a.createBiquadFilter();
  const g = a.createGain();
  osc.type = p.type ?? 'sine';
  if (p.bend) {
    osc.frequency.setValueAtTime(f * p.bend, t);
    osc.frequency.exponentialRampToValueAtTime(f, t + (p.bendTime ?? 0.06));
  } else osc.frequency.setValueAtTime(f, t);
  if (p.vib) {
    const lfo = a.createOscillator();
    const depth = a.createGain();
    lfo.frequency.value = p.vibRate ?? 5.5;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(f * p.vib, t + Math.min(0.35, len * 0.6));
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + len + 0.1);
  }
  lp.type = 'lowpass';
  lp.frequency.value = p.cutoff ?? 2400;
  lp.Q.value = 0.3;
  const attack = p.attack ?? 0.006;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  if (p.hold) {
    // Wind and bowed sounds: stay up, then let go.
    g.gain.setValueAtTime(vol, t + Math.max(attack, len - 0.12));
    g.gain.linearRampToValueAtTime(0, t + len + 0.05);
  } else g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(len, attack + 0.03));
  osc.connect(lp).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + len + 0.12);
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
/** A burst of filtered noise (brushes, claps, breath, drum skins). */
function noise(o: Out, t: number, len: number, vol: number, lo: number, hi: number) {
  const { a, out } = o;
  let buf = noiseBuffers.get(a);
  if (!buf) {
    buf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseBuffers.set(a, buf);
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  const hp = a.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = lo;
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = hi;
  const g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(hp).connect(lp).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + len + 0.05);
}

/* ------------------------------------------------------------------ Instruments */

type Inst = (o: Out, f: number, t: number, len: number) => void;
const piano: Inst = (o, f, t, len) => {
  tone(o, f, t, Math.max(len, 1.1), 0.045, { attack: 0.004 });
  tone(o, f * 2, t, 0.5, 0.014, { attack: 0.004 });
  tone(o, f * 3, t, 0.25, 0.005, { attack: 0.004 });
};
const softPiano: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 1), 0.02, { attack: 0.006 });
const epiano: Inst = (o, f, t, len) => {
  tone(o, f, t, Math.max(len, 0.9), 0.035, { attack: 0.01 });
  tone(o, f * 4, t, 0.18, 0.006, { attack: 0.002 });
};
const bass: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 0.3), 0.08, { type: 'triangle', cutoff: 650, attack: 0.01 });
const guitar: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 0.55), 0.035, { type: 'sawtooth', cutoff: 1900, attack: 0.003 });
const koto: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 1.3), 0.045, { type: 'triangle', cutoff: 3600, attack: 0.003, bend: 1.012, bendTime: 0.05 });
const gayageum: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 1.1), 0.045, { type: 'triangle', cutoff: 3000, attack: 0.003, bend: 0.985, bendTime: 0.12, vib: 0.01, vibRate: 4.5 });
const erhu: Inst = (o, f, t, len) => tone(o, f, t, len, 0.03, { type: 'sawtooth', cutoff: 1500, attack: 0.12, vib: 0.012, vibRate: 5.5, hold: true, bend: 0.98, bendTime: 0.1 });
const flute: Inst = (o, f, t, len) => {
  tone(o, f, t, len, 0.04, { attack: 0.18, vib: 0.008, vibRate: 4.5, hold: true });
  noise(o, t, Math.min(len, 0.4), 0.006, f * 0.9, f * 1.3);
};
const sitar: Inst = (o, f, t, len) => {
  tone(o, f, t, Math.max(len, 1.1), 0.035, { type: 'sawtooth', cutoff: 2600, attack: 0.003, bend: 0.96, bendTime: 0.11 });
  tone(o, f * 2, t, 0.6, 0.008, { type: 'sawtooth', cutoff: 4000, attack: 0.003 });
};
const trumpet: Inst = (o, f, t, len) => tone(o, f, t, len, 0.028, { type: 'sawtooth', cutoff: 1800, attack: 0.04, vib: 0.006, vibRate: 6, hold: true });
const banjo: Inst = (o, f, t, len) => tone(o, f, t, Math.max(len, 0.28), 0.035, { type: 'sawtooth', cutoff: 3200, attack: 0.002 });
/** Tremolo strings (balalaika, bouzouki): quick repeated plucks on long notes. */
const tremolo = (bright: number): Inst => (o, f, t, len) => {
  const hits = len >= 0.35 ? Math.floor(len / 0.075) : 1;
  for (let k = 0; k < hits; k++) tone(o, f, t + k * 0.075, 0.18, k === 0 ? 0.04 : 0.024, { type: 'sawtooth', cutoff: bright, attack: 0.002 });
};
const balalaika = tremolo(2200);
const bouzouki = tremolo(3000);

/** A chord strummed across the strings. */
function strum(o: Out, notes: number[], t: number, vol = 0.018, up = false, len = 0.5) {
  (up ? [...notes].reverse() : notes).forEach((m, k) => tone(o, hz(m), t + k * 0.016, len, vol, { type: 'sawtooth', cutoff: 1800, attack: 0.003 }));
}
const boom = (o: Out, t: number, vol = 0.12, from = 150, to = 55) => {
  const { a, out } = o;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + 0.16);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.35);
};
const tick = (o: Out, t: number, vol = 0.012, len = 0.05) => noise(o, t, len, vol, 6000, 12000);
const ride = (o: Out, t: number) => noise(o, t, 0.22, 0.008, 5000, 11000);
const clap = (o: Out, t: number) => {
  for (const d of [0, 0.011, 0.022]) noise(o, t + d, 0.06, 0.02, 900, 3200);
};
const block = (o: Out, t: number, f = 900) => {
  tone(o, f, t, 0.07, 0.03, { attack: 0.001 });
  tone(o, f * 2.4, t, 0.04, 0.01, { attack: 0.001 });
};

/** Plays one bar of a tune. `swing` delays every second step by that share of a step. */
function line(o: Out, t: number, bar: string, step: number, scale: number[], inst: Inst, swing = 0, shift = 0) {
  const toks = bar.trim().split(/\s+/);
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]!;
    if (tk === '.' || tk === '-') continue;
    let n = 1;
    while (toks[i + n] === '-') n++;
    const idx = Number(tk) + shift;
    if (idx < 0 || idx >= scale.length) continue;
    inst(o, hz(scale[idx]!), t + (i + (i % 2 ? swing : 0)) * step, n * step);
  }
}

export type Piece = (o: Out, t: number, i: number) => number;

/* ------------------------------------------------------------------ The pieces */

/** Cool jazz: walking bass, a swinging ride, electric-piano chords and a bluesy vibraphone-like tune. */
const JAZZ_CHORDS = [[53, 57, 60, 64], [53, 57, 59, 64], [52, 55, 59, 62], [55, 61, 64, 67], [53, 57, 60, 64], [53, 57, 59, 64], [52, 55, 59, 62], [52, 55, 59, 62]];
const JAZZ_BASS = [[38, 41, 45, 43], [43, 47, 50, 49], [48, 47, 45, 43], [45, 49, 52, 51], [38, 41, 45, 43], [43, 47, 50, 49], [48, 43, 45, 47], [48, 43, 40, 43]];
const JAZZ_SCALE = [60, 62, 63, 64, 67, 69, 70, 72, 74, 75, 76, 79];
const JAZZ_TUNE = ['7 - 5 4 . 3 4 -', '6 5 4 . 1 - . .', '3 4 5 7 - - . .', '9 - 8 7 6 5 4 .', '7 - 5 4 . 3 4 -', '6 5 4 . 9 - 8 -', '7 - - - 4 5 4 3', '0 - - - . . . .'];
const jazz: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.3;
  const at = (k: number) => t + (k + (k % 2 ? 0.33 : 0)) * s;
  JAZZ_BASS[b]!.forEach((m, k) => bass(o, hz(m), t + k * 2 * s, 1.7 * s));
  for (const k of [0, 2, 3, 4, 6, 7]) ride(o, at(k));
  for (const k of [2, 6]) tick(o, at(k), 0.01, 0.03);
  for (const k of [3, 6]) for (const m of JAZZ_CHORDS[b]!) tone(o, hz(m), at(k), 0.35, 0.012, { attack: 0.01 });
  line(o, t, JAZZ_TUNE[b]!, s, JAZZ_SCALE, epiano, 0.33);
  return 8 * s;
};

/** Gentle piano: flowing left-hand arpeggios under a simple song. */
const PIANO_ARP = [[48, 55, 60, 64, 67, 64, 60, 55], [43, 50, 55, 59, 62, 59, 55, 50], [45, 52, 57, 60, 64, 60, 57, 52], [41, 48, 53, 57, 60, 57, 53, 48]];
const PIANO_SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];
const PIANO_TUNE = ['9 - - - 7 - 8 -', '6 - - - 4 - - -', '7 - 8 - 9 - 11 -', '8 - - - 5 - - -', '9 - - - 7 - 8 -', '6 - - - 4 - 6 -', '7 - 5 - 4 - 2 -', '7 - - - - - - -'];
const pianoPiece: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.32;
  PIANO_ARP[b % 4]!.forEach((m, k) => softPiano(o, hz(m), t + k * s, 2 * s));
  line(o, t, PIANO_TUNE[b]!, s, PIANO_SCALE, piano);
  return 8 * s;
};

/** Spanish guitar: the falling Andalusian chords, strummed, with hand claps and a flamenco-flavoured tune. */
const SPAIN_CHORDS = [[45, 52, 57, 60, 64], [43, 50, 55, 59, 62], [41, 48, 53, 57, 60], [40, 47, 52, 56, 59, 64]];
const SPAIN_SCALE = [64, 65, 68, 69, 71, 72, 74, 76, 77, 80, 81];
const SPAIN_TUNE = ['3 - 2 1 0 -', '4 - 3 2 1 -', '5 4 3 2 3 -', '1 - 2 1 0 -', '7 - 6 5 4 -', '5 4 3 2 1 -', '3 2 1 . 2 -', '0 - - - - -'];
const spanish: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.21;
  const ch = SPAIN_CHORDS[b % 4]!;
  strum(o, ch, t, 0.02);
  strum(o, ch, t + 2 * s, 0.012, true, 0.3);
  strum(o, ch, t + 3 * s, 0.012, false, 0.3);
  strum(o, ch, t + 4 * s, 0.014, true, 0.4);
  for (const k of [2, 4]) clap(o, t + k * s);
  line(o, t, SPAIN_TUNE[b]!, s, SPAIN_SCALE, guitar);
  return 6 * s;
};

/** Mexican fiesta: two trumpets in thirds over an oom-pah-pah of bass and strummed guitars. */
const MEX_CHORDS: Record<string, { c: number[]; b: number[] }> = { G: { c: [55, 59, 62, 67], b: [43, 38] }, D7: { c: [54, 57, 60, 62], b: [38, 45] }, C: { c: [55, 60, 64, 67], b: [36, 43] } };
const MEX_BARS = ['G', 'D7', 'D7', 'G', 'C', 'G', 'D7', 'G'];
const MEX_SCALE = [67, 69, 71, 72, 74, 76, 78, 79, 81, 83];
const MEX_TUNE = ['2 - 3 4 - 2', '1 - 0 1 - .', '3 - 4 5 - 3', '2 - - - - .', '4 - 5 6 - 4', '2 - 3 4 - 2', '3 - 2 1 - 6', '7 - - - - .'];
const mexican: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.25;
  const ch = MEX_CHORDS[MEX_BARS[b]!]!;
  bass(o, hz(ch.b[b % 2]!), t, 1.5 * s);
  strum(o, ch.c, t + 2 * s, 0.014, false, 0.25);
  strum(o, ch.c, t + 4 * s, 0.014, true, 0.25);
  line(o, t, MEX_TUNE[b]!, s, MEX_SCALE, trumpet);
  line(o, t, MEX_TUNE[b]!, s, MEX_SCALE, trumpet, 0, -2);
  return 6 * s;
};

/** Chinese guzheng and erhu: a sweeping pentatonic harp, a gentle wood block and a singing bowed melody. */
const CHINA_SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
const CHINA_TUNE = ['5 - - 6 7 - 6 5', '3 - - - 4 - - -', '5 - 4 3 2 - 3 -', '1 - - - - - . .', '7 - 8 7 6 - 5 -', '6 - 5 3 4 - - -', '3 - 2 1 2 - 3 2', '0 - - - - - . .'];
const chinese: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.3;
  if (b === 0 || b === 4) CHINA_SCALE.forEach((m, k) => koto(o, hz(m - 12), t + k * 0.035, 0.6));
  [48, 55, 60, 55].forEach((m, k) => koto(o, hz(m), t + k * 2 * s + (b === 0 || b === 4 ? 0.4 : 0), 2 * s));
  block(o, t, 820);
  block(o, t + 4 * s, 1000);
  line(o, t, CHINA_TUNE[b]!, s, CHINA_SCALE, erhu);
  return 8 * s;
};

/** Japanese koto and shakuhachi: a quiet, airy flute over sparse koto notes in the old "in" scale. */
const JAPAN_SCALE = [52, 53, 57, 59, 60, 64, 65, 69, 71, 72, 76];
const JAPAN_KOTO = ['0 . 2 . 3 . 2 .', '1 . 3 . 4 . 3 .'];
const JAPAN_TUNE = ['7 - - - 6 - 5 -', '4 - - - - - . .', '5 - 6 - 7 - 9 -', '8 - - - - - . .', '9 - 8 - 7 - 5 -', '6 - - - 4 - - -', '5 - 4 - 2 - 3 -', '5 - - - - - . .'];
const japanese: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.42;
  line(o, t, JAPAN_KOTO[b % 2]!, s, JAPAN_SCALE, koto);
  line(o, t, JAPAN_TUNE[b]!, s, JAPAN_SCALE.map((m) => m + 12), flute);
  if (b % 2 === 0) block(o, t, 700);
  return 8 * s;
};

/** Korean gayageum and janggu: a swaying 9-beat rhythm, bending plucked strings and an hourglass drum. */
const KOREA_SCALE = [55, 57, 60, 62, 64, 67, 69, 72, 74, 76];
const KOREA_TUNE = ['5 - - 4 - 3 4 - -', '2 - - - - - 1 - -', '3 - 4 5 - - 6 - -', '5 - - - - - . . .', '7 - - 6 - 5 6 - -', '5 - - 3 - 2 3 - -', '2 - 1 0 - - 1 - -', '0 - - - - - . . .'];
const korean: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.22;
  boom(o, t, 0.11, 140, 70);
  tick(o, t + 3 * s, 0.016, 0.06);
  boom(o, t + 6 * s, 0.07, 190, 110);
  tick(o, t + 8 * s, 0.012, 0.05);
  gayageum(o, hz(b % 2 ? 50 : 43), t, 9 * s);
  line(o, t, KOREA_TUNE[b]!, s, KOREA_SCALE, gayageum);
  return 9 * s;
};

/** Indian sitar, tanpura and tabla: a humming drone, a gliding melody and a rolling drum pattern. */
const INDIA_SCALE = [60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79];
const INDIA_TUNE = ['7 - 6 5 4 - - -', '3 - 4 5 3 - 2 -', '1 - 2 3 4 - 6 -', '7 - - - - - . .', '9 - 8 7 6 - 7 -', '5 - 4 3 4 - - -', '2 - 1 2 3 - 1 -', '0 - - - - - . .'];
const indian: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.3;
  [55, 60, 60, 48].forEach((m, k) => tone(o, hz(m), t + k * 2 * s, 2.6, 0.016, { type: 'sawtooth', cutoff: 900, attack: 0.04 }));
  boom(o, t, 0.1, 180, 90);
  boom(o, t + s, 0.05, 130, 80);
  for (const k of [2, 3, 4, 5, 7]) tone(o, k === 4 ? 520 : 760, t + k * s, 0.09, 0.025, { attack: 0.001 });
  boom(o, t + 6 * s, 0.09, 180, 90);
  line(o, t, INDIA_TUNE[b]!, s, INDIA_SCALE, sitar);
  return 8 * s;
};

/** American banjo: fast bluegrass rolls over a bouncing bass. */
const USA_CHORDS: Record<string, { c: number[]; b: number[] }> = { G: { c: [55, 59, 62, 67, 71], b: [43, 38] }, C: { c: [55, 60, 64, 67, 72], b: [36, 43] }, D: { c: [54, 57, 62, 66, 69], b: [38, 45] } };
const USA_BARS = ['G', 'G', 'C', 'G', 'G', 'G', 'D', 'G'];
const USA_ROLLS = [[0, 2, 4, 1, 3, 4, 0, 4], [4, 3, 1, 4, 2, 1, 3, 4]];
const american: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.18;
  const ch = USA_CHORDS[USA_BARS[b]!]!;
  bass(o, hz(ch.b[0]!), t, 2 * s);
  bass(o, hz(ch.b[1]!), t + 4 * s, 2 * s);
  for (const k of [2, 6]) strum(o, ch.c.slice(0, 4), t + k * s, 0.008, false, 0.2);
  USA_ROLLS[b % 2]!.forEach((n, k) => banjo(o, hz(ch.c[n]!), t + k * s, s));
  return 8 * s;
};

/** Russian balalaika: a lively minor-key polka with tremolo strings. */
const RUS_CHORDS: Record<string, { c: number[]; b: number[] }> = { Am: { c: [57, 60, 64], b: [45, 52] }, Dm: { c: [57, 62, 65], b: [50, 45] }, E7: { c: [56, 59, 62, 64], b: [40, 47] } };
const RUS_BARS = ['Am', 'Am', 'Dm', 'Am', 'E7', 'Am', 'E7', 'Am'];
const RUS_SCALE = [57, 59, 60, 62, 64, 65, 68, 69, 71, 72, 74, 76];
const RUS_TUNE = ['7 - 9 - 10 - 9 7', '8 - 7 5 4 - - -', '5 - 7 - 8 - 7 5', '4 - - - 7 - - -', '6 - 7 8 9 - 8 6', '7 - 5 4 3 - - -', '4 - 6 - 5 - 3 -', '0 - - - - - - -'];
const russian: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.2;
  const ch = RUS_CHORDS[RUS_BARS[b]!]!;
  bass(o, hz(ch.b[0]!), t, 1.5 * s);
  bass(o, hz(ch.b[1]!), t + 4 * s, 1.5 * s);
  for (const k of [2, 6]) strum(o, ch.c, t + k * s, 0.012, false, 0.18);
  line(o, t, RUS_TUNE[b]!, s, RUS_SCALE, balalaika);
  return 8 * s;
};

/** Greek bouzouki: bright tremolo strings over a steady dance beat. */
const GREEK_CHORDS: Record<string, { c: number[]; b: number[] }> = { Dm: { c: [62, 65, 69], b: [38, 45] }, Gm: { c: [62, 67, 70], b: [43, 38] }, A7: { c: [61, 64, 67], b: [45, 40] } };
const GREEK_BARS = ['Dm', 'Gm', 'Dm', 'A7', 'Dm', 'Gm', 'A7', 'Dm'];
const GREEK_SCALE = [62, 64, 65, 67, 69, 70, 73, 74, 76, 77, 79, 81];
const GREEK_TUNE = ['7 - 6 5 4 - 5 -', '3 - 4 5 2 - - -', '4 - 5 6 7 - 6 4', '6 - - - 5 - - -', '7 - 9 - 8 7 6 5', '3 - 4 5 4 - 3 2', '1 - 2 3 6 - 5 -', '0 - - - - - - -'];
const greek: Piece = (o, t, i) => {
  const b = i % 8;
  const s = 0.22;
  const ch = GREEK_CHORDS[GREEK_BARS[b]!]!;
  bass(o, hz(ch.b[0]!), t, 1.5 * s);
  bass(o, hz(ch.b[1]!), t + 4 * s, 1.5 * s);
  for (const k of [2, 6]) strum(o, ch.c, t + k * s, 0.012, false, 0.2);
  line(o, t, GREEK_TUNE[b]!, s, GREEK_SCALE, bouzouki);
  return 8 * s;
};

export const WORLD = { jazz, piano: pianoPiece, spanish, mexican, chinese, japanese, korean, indian, american, russian, greek } as const;
export type WorldStyle = keyof typeof WORLD;
