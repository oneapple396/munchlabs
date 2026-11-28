// Pregenerates narration clips with Kokoro-82M (Apache-2.0) and encodes them as 48 kbps mono MP3.
// Not 32 kbps: lamejs 1.2.1 writes silent frames for speech at 24 kHz / 32 kbps (found by waveform check, 2C final pass).
// Usage: node gen.mjs <texts.json> <outDir> <voice>
import { KokoroTTS } from 'kokoro-js';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// lamejs 1.2.1's module build breaks on modern Node; its single-file bundle works when run in a VM context.
const vm = require('node:vm');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('./node_modules/lamejs/lame.all.js', import.meta.url), 'utf8') + ';this.lamejs=lamejs;', ctx);
const lamejs = ctx.lamejs;
const [, , textsFile, outDir, voice = 'af_heart'] = process.argv;
const list = JSON.parse(fs.readFileSync(textsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
// Exact pronunciations, swapped in after phonemizing (as single words, dictionary stress). The respellings above
// get each word into a predictable phoneme form first; spelled-out respellings alone sounded choppy.
const PHONEMES = [
  [/ˈɛdə mˈɑː m[ˈˌ]?eɪ/g, 'ˌɛdəmˈɑːmeɪ'], // edamame: ed-uh-MAH-may
  [/ˈuː mˈɑːmiː?/g, 'uːmˈɑːmi'], // umami: oo-MAH-mee
  [/kˈiːn wˈɑː/g, 'kˈiːnwɑː'], // quinoa: KEEN-wah
];
const tokenize = tts.tokenizer;
tts.tokenizer = (ph, opts) => {
  let out = ph;
  for (const [from, to] of PHONEMES) out = out.replace(from, to);
  // The phonemizer sometimes joins the respelling to the next word ("may have" -> "meɪhɐv"); split it again.
  out = out.replace(/(ˌɛdəmˈɑːmeɪ|uːmˈɑːmi|kˈiːnwɑː)(?=[^\s,.?!;:—])/g, '$1 ');
  if (process.env.SHOW_PHONEMES && out !== ph) fs.appendFileSync('phonemes.log', `${out}\n`);
  return tokenize(out, opts);
};
const manifest = {};
let done = 0;
const t0 = Date.now();
for (const { key, text } of list) {
  const file = path.join(outDir, `${key}.mp3`);
  if (fs.existsSync(file)) { manifest[key] = 1; done++; continue; }
  // Respellings for words the phonemizer gets wrong. The clip key still comes from the on-screen text.
  const speech = text.replace(/umami/gi, 'oo mahmee').replace(/edamame/gi, 'edda mah may').replace(/quinoa/gi, 'keen wah');
  // Kokoro reads at most ~510 tokens and silently drops the rest, so long text is spoken in sentence-sized chunks
  // (under 240 characters each) joined by 0.3 s pauses.
  const chunks0 = [];
  // A list read as one long sentence ("Examples: a, b, c, ...") is split at its commas too.
  const sentences = (speech.match(/[^.!?]+[.!?]+["”’)]?\s*|[^.!?]+$/g) ?? [speech]).flatMap((s) => (s.length > 240 ? s.match(/[^,]+(,\s*|$)/g) ?? [s] : [s]));
  for (const sentence of sentences) {
    const last = chunks0[chunks0.length - 1];
    if (last !== undefined && (last + sentence).length <= 240) chunks0[chunks0.length - 1] = last + sentence;
    else chunks0.push(sentence);
  }
  let audio;
  if (chunks0.length === 1) audio = await tts.generate(speech, { voice, speed: 0.95 });
  else {
    const parts = [];
    let rate = 24000;
    for (const c of chunks0) {
      const a = await tts.generate(c.trim(), { voice, speed: 0.95 });
      rate = a.sampling_rate;
      let s = a.audio.findIndex((v) => Math.abs(v) > 0.01);
      let e = a.audio.length - 1;
      while (e > 0 && Math.abs(a.audio[e]) <= 0.01) e--;
      parts.push(a.audio.slice(Math.max(0, s - Math.round(rate * 0.05)), e + Math.round(rate * 0.05)), new Float32Array(Math.round(rate * 0.3)));
    }
    const total = parts.reduce((n, p) => n + p.length, 0);
    const joined = new Float32Array(total);
    let o = 0;
    for (const p of parts) (joined.set(p, o), (o += p.length));
    audio = { audio: joined, sampling_rate: rate };
  }
  // Trim the model's silence so speech starts almost as soon as the clip plays: keep 150 ms before the first (about 0.2 s once encoded)
  // sound and 200 ms after the last, with 10 ms fades so the cut never clicks.
  const raw = audio.audio; // Float32Array, mono
  const sr = audio.sampling_rate;
  let first = raw.findIndex((v) => Math.abs(v) > 0.01);
  let last = raw.length - 1;
  while (last > 0 && Math.abs(raw[last]) <= 0.01) last--;
  if (first < 0) first = 0;
  const pcm = raw.slice(Math.max(0, first - Math.round(sr * 0.15)), Math.min(raw.length, last + Math.round(sr * 0.2)));
  // Never let a loud syllable clip: scale the whole clip down if any sample goes above 0.9.
  let top = 0;
  for (const v of pcm) top = Math.max(top, Math.abs(v));
  if (top > 0.9) for (let i = 0; i < pcm.length; i++) pcm[i] *= 0.9 / top;
  const fade = Math.round(sr * 0.01);
  for (let i = 0; i < fade && i < pcm.length; i++) {
    pcm[i] *= i / fade;
    pcm[pcm.length - 1 - i] *= i / fade;
  }
  const int16 = new Int16Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) int16[i] = Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32767)));
  const enc = new lamejs.Mp3Encoder(1, sr, 48);
  const chunks = [];
  for (let i = 0; i < int16.length; i += 1152) {
    const b = enc.encodeBuffer(int16.subarray(i, i + 1152));
    if (b.length) chunks.push(Buffer.from(b));
  }
  const end = enc.flush();
  if (end.length) chunks.push(Buffer.from(end));
  fs.writeFileSync(file, Buffer.concat(chunks));
  manifest[key] = 1;
  done++;
  if (done % 20 === 0) console.log(`${done}/${list.length} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({ voice, model: 'Kokoro-82M-v1.0 (q8)', clips: Object.keys(manifest) }));
console.log('DONE', done, 'clips', ((Date.now() - t0) / 60000).toFixed(1), 'min');
