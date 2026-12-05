import { useEffect, useSyncExternalStore } from 'react';
import { narrationKey, partsOf } from './clips';

/**
 * Reading aloud. In the browser every sentence plays its pregenerated clip (Kokoro-82M, made during development
 * and served from this site, loaded only when played); `narrationTexts` lists them all and a test checks the app
 * speaks nothing else. The device's own voice is never mixed in: if a clip can't load, that sentence is skipped.
 * The device voice is used only where clips don't exist at all (the test environment). Nothing is ever sent to a
 * speech service.
 * There is one speaker for the whole app: starting a new reading stops the old one.
 */
/** `part` is the index of the part now playing, for readings made of several parts (see PART in clips.ts). */
export type NarrationState = { available: boolean; speaking: boolean; text: string | null; part: number };

interface Env {
  synth: SpeechSynthesis | undefined;
  make: (text: string) => SpeechSynthesisUtterance;
  /** A player for a pregenerated clip, or null where clips are not used (tests). */
  clip?: (key: string) => HTMLAudioElement | null;
}
const browserEnv = (): Env => ({
  synth: typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined,
  make: (text) => new SpeechSynthesisUtterance(text),
  clip:
    typeof document === 'undefined' || /jsdom/i.test(navigator.userAgent)
      ? undefined
      : (key) => {
          const a = document.createElement('audio');
          a.preload = 'auto';
          a.src = `narration/${key}.mp3`;
          return a;
        },
});

export class Narrator {
  private state: NarrationState = { available: false, speaking: false, text: null, part: 0 };
  private muted = false;
  private listeners = new Set<() => void>();
  private voice: SpeechSynthesisVoice | null = null;
  private turn = 0;
  private audio: HTMLAudioElement | null = null;

  constructor(private env: Env) {
    this.pickVoice();
    env.synth?.addEventListener?.('voiceschanged', this.pickVoice);
  }

  private pickVoice = () => {
    const voices = this.env.synth?.getVoices?.() ?? [];
    const local = voices.filter((v) => v.localService && /^en([-_]|$)/i.test(v.lang));
    // Prefer the better-sounding local voices some devices ship ("Natural", "Enhanced", "Premium"), then US English.
    const better = (v: SpeechSynthesisVoice) => /natural|enhanced|premium|neural/i.test(v.name);
    this.voice = local.find((v) => better(v) && /^en[-_]us/i.test(v.lang)) ?? local.find(better) ?? local.find((v) => /^en[-_]us/i.test(v.lang)) ?? local[0] ?? null;
    this.set({ available: this.voice !== null || !!this.env.clip });
  };
  private set(patch: Partial<NarrationState>) {
    const next = { ...this.state, ...patch };
    if (next.available === this.state.available && next.speaking === this.state.speaking && next.text === this.state.text && next.part === this.state.part) return;
    this.state = next;
    this.listeners.forEach((fn) => fn());
  }
  get = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };

  /** Sound switched off: nothing is read until it is switched back on, and any reading stops now. */
  setMuted(on: boolean) {
    this.muted = on;
    if (on) this.stop();
  }
  isMuted = () => this.muted;

  speak(text: string) {
    const parts = partsOf(text);
    if (!parts.length || this.muted) return;
    if (!this.env.clip) {
      if (!this.env.synth || !this.voice) return;
      return this.device(text, parts.join(' '), ++this.turn);
    }
    const turn = ++this.turn;
    this.env.synth?.cancel();
    this.audio?.pause();
    // Each part plays its own clip, one after another; a part whose clip can't load is skipped.
    const playPart = (i: number) => {
      if (turn !== this.turn) return;
      if (i >= parts.length) return this.set({ speaking: false, text: null, part: 0 });
      const a = this.env.clip!(narrationKey(parts[i]!));
      if (!a) return playPart(i + 1);
      this.audio = a;
      let moved = false;
      const after = () => {
        if (moved) return;
        moved = true;
        playPart(i + 1);
      };
      a.onended = after;
      a.onerror = after;
      this.set({ speaking: true, text, part: i });
      // Blocked from playing (no tap yet): stop quietly rather than racing through the parts.
      a.play().catch(() => turn === this.turn && this.set({ speaking: false, text: null, part: 0 }));
    };
    playPart(0);
  }
  /**
   * Reads words written just now by an AI helper (the Recipe Helper, Ask Pip), which have no recorded clip. Only the
   * device's own built-in voice is used (a local voice: nothing is sent to a speech service). Does nothing when sound
   * is off or the device has no local English voice.
   */
  sayLive(text: string) {
    if (this.muted || !text.trim()) return;
    this.audio?.pause();
    this.device(text, text, ++this.turn);
  }
  /** Whether sayLive can speak on this device. */
  canSayLive = () => !!this.env.synth && this.voice !== null;
  /** The device voice, used when there is no clip. */
  private device(text: string, said: string, turn: number) {
    const { synth } = this.env;
    if (!synth || !this.voice) return this.set({ speaking: false, text: null, part: 0 });
    synth.cancel();
    const u = this.env.make(said);
    u.voice = this.voice;
    u.lang = this.voice.lang;
    u.rate = 0.92;
    const done = () => {
      if (turn === this.turn) this.set({ speaking: false, text: null, part: 0 });
    };
    u.onend = done;
    u.onerror = done;
    this.set({ speaking: true, text, part: 0 });
    synth.speak(u);
  }
  stop() {
    this.turn++;
    this.env.synth?.cancel();
    this.audio?.pause();
    this.set({ speaking: false, text: null, part: 0 });
  }
}

export const narrator = new Narrator(browserEnv());

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => narrator.stop());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) narrator.stop();
  });
}

export const useNarration = () => useSyncExternalStore(narrator.subscribe, narrator.get);

/** Stops any reading when the page or scene identified by `key` changes or closes. */
export function useStopOnLeave(key: string) {
  useEffect(() => () => narrator.stop(), [key]);
}
