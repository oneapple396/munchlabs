import { useEffect, useRef, useState } from 'react';
import { CUES, play, renderCue, type Cue } from '../audio/sound';
import { narrationKey } from '../narration/clips';
import { narrationTexts } from '../narration/texts';

/**
 * Development-only audio preview: every sound effect and a set of narration clips, each with its own Play
 * button, plus objective measurements. Measurements can't say whether something sounds pleasant; a person
 * has to listen.
 */
const DESCRIBE: Record<Cue, string> = {
  tap: 'Tapping a button or choice',
  pop: 'Picking something up, a shot in Snack Blaster',
  flip: 'Turning a card, a step',
  whoosh: 'Next screen, a new target',
  right: 'Right answer',
  nudge: 'Not quite (never a buzzer)',
  complete: 'Lesson or round complete',
  sticker: 'Sticker earned',
  unlock: 'Something opened',
  levelup: 'New level',
  cheer: 'Free play: guest served',
  chop: 'Café: chop',
  stir: 'Café: stir the pot',
  toss: 'Café: flip food',
  sizzle: 'Café: sizzle (unused for now)',
  serve: 'Café: plate served',
  ding: 'Café: food cooked',
  scan: 'Market: checkout scanner',
  blast: 'Blaster: right target hit',
  combo: 'Blaster: combo step',
  power: 'Blaster: power-up, golden wave',
};

interface Measure {
  peak: number;
  rms: number;
  length: number;
  clipped: number;
}

const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

async function measure(cue: Cue): Promise<Measure> {
  const rate = 44100;
  const ctx = new OfflineAudioContext(1, rate * 1.6, rate);
  const master = ctx.createGain();
  master.gain.value = 0.55; // the live master level (the live compressor only reduces peaks further)
  master.connect(ctx.destination);
  renderCue(cue, { a: ctx, out: master });
  const buf = await ctx.startRendering();
  const d = buf.getChannelData(0);
  let peak = 0;
  let sum = 0;
  let last = 0;
  let clipped = 0;
  for (let i = 0; i < d.length; i++) {
    const v = Math.abs(d[i]!);
    if (v > peak) peak = v;
    if (v >= 0.99) clipped++;
    sum += v * v;
    if (v > 0.001) last = i;
  }
  return { peak: db(peak), rms: db(Math.sqrt(sum / Math.max(1, last))), length: last / rate, clipped };
}

/** Sentences worth hearing first: scientific words and the longest explanations. */
const SAMPLE_WORDS = /amino|hemoglobin|enzyme|antibod|umami|edamame|quinoa|glucose|carbohydrate|collagen|esophagus|scurvy|rickets|anemia|saturated|intestine|pancreas/i;

export function AudioPreview() {
  const [m, setM] = useState<Partial<Record<Cue, Measure>>>({});
  const [check, setCheck] = useState<{ ok: number; bad: string[]; total: number } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const all = narrationTexts();
  const samples = all.filter((t) => SAMPLE_WORDS.test(t.text)).slice(0, 24);

  useEffect(() => {
    if (typeof OfflineAudioContext === 'undefined') return;
    void (async () => {
      const out: Partial<Record<Cue, Measure>> = {};
      for (const c of CUES) out[c] = await measure(c);
      setM(out);
    })();
  }, []);

  const playClip = (text: string) => {
    audio.current?.pause();
    const a = document.createElement('audio');
    a.src = `narration/${narrationKey(text)}.mp3`;
    audio.current = a;
    void a.play();
  };

  /** Loads every clip's metadata to find missing or broken files. */
  const checkAll = async () => {
    const bad: string[] = [];
    let ok = 0;
    for (const t of all) {
      const good = await new Promise<boolean>((done) => {
        const a = document.createElement('audio');
        a.preload = 'metadata';
        a.onloadedmetadata = () => done(a.duration > 0.2);
        a.onerror = () => done(false);
        a.src = `narration/${t.key}.mp3`;
      });
      if (good) ok++;
      else bad.push(t.text);
      setCheck({ ok, bad: [...bad], total: all.length });
    }
  };

  return (
    <section className="audio-preview" aria-label="Audio preview">
      <h2>Audio preview</h2>
      <p className="ap-note">
        Sound effects are made live with Web Audio. Narration clips were made with Kokoro-82M (Apache-2.0), voice af_heart. Measurements are objective checks only; whether anything sounds pleasant needs a person to listen.
      </p>
      <h3>Sound effects</h3>
      <table className="ap-table">
        <thead>
          <tr>
            <th>Cue</th>
            <th>Where it plays</th>
            <th>Peak</th>
            <th>Loudness (RMS)</th>
            <th>Length</th>
            <th>Clipped samples</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {CUES.map((c) => (
            <tr key={c}>
              <td>
                <b>{c}</b>
              </td>
              <td>{DESCRIBE[c]}</td>
              <td>{m[c] ? `${m[c]!.peak.toFixed(1)} dBFS` : '…'}</td>
              <td>{m[c] ? `${m[c]!.rms.toFixed(1)} dBFS` : '…'}</td>
              <td>{m[c] ? `${m[c]!.length.toFixed(2)} s` : '…'}</td>
              <td>{m[c] ? m[c]!.clipped : '…'}</td>
              <td>
                <button type="button" className="btn btn-blue" onClick={() => play(c)}>
                  Play
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Narration samples ({samples.length} of {all.length} clips)</h3>
      <ul className="ap-clips">
        {samples.map((t) => (
          <li key={t.key}>
            <button type="button" className="btn btn-violet" onClick={() => playClip(t.text)}>
              Play
            </button>
            <span>{t.text}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-plain" onClick={() => void checkAll()}>
        Check every clip loads
      </button>
      {check && (
        <p className="ap-note" role="status">
          {check.ok} of {check.total} clips load and play{check.bad.length ? `; ${check.bad.length} missing: ${check.bad.slice(0, 5).join(' | ')}` : ''}.
        </p>
      )}
    </section>
  );
}
