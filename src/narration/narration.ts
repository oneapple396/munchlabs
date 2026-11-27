import { useEffect, useSyncExternalStore } from 'react';
import { narrationKey } from './clips';

/**
 * Reading aloud. In the browser every sentence plays its pregenerated clip (Kokoro-82M, made during development
 * and served from this site, loaded only when played); `narrationTexts` lists them all and a test checks the app
 * speaks nothing else. The device's own voice is never mixed in: if a clip can't load, that sentence is skipped.
 * The device voice is used only where clips don't exist at all (the test environment). Nothing is ever sent to a
 * speech service.
 * There is one speaker for the whole app: starting a new reading stops the old one.
 */
export type NarrationState = { available: boolean; speaking: boolean; text: string | null };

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
  private state: NarrationState = { available: false, speaking: false, text: null };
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
    if (next.available === this.state.available && next.speaking === this.state.speaking && next.text === this.state.text) return;
    this.state = next;
    this.listeners.forEach((fn) => fn());
  }
  get = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };

  speak(text: string) {
    if (!text.trim()) return;
    const a = this.env.clip?.(narrationKey(text)) ?? null;
    if (!a && (!this.env.synth || !this.voice)) return;
    const turn = ++this.turn;
    this.audio?.pause();
    if (a) {
      this.env.synth?.cancel();
      this.audio = a;
      const done = () => turn === this.turn && this.set({ speaking: false, text: null });
      a.onended = done;
      a.onerror = done;
      this.set({ speaking: true, text });
      a.play().catch(done);
      return;
    }
    if (this.env.clip) return;
    this.device(text, turn);
  }
  /** The device voice, used when there is no clip. */
  private device(text: string, turn: number) {
    const { synth } = this.env;
    if (!synth || !this.voice) return this.set({ speaking: false, text: null });
    synth.cancel();
    const u = this.env.make(text);
    u.voice = this.voice;
    u.lang = this.voice.lang;
    u.rate = 0.92;
    const done = () => {
      if (turn === this.turn) this.set({ speaking: false, text: null });
    };
    u.onend = done;
    u.onerror = done;
    this.set({ speaking: true, text });
    synth.speak(u);
  }
  stop() {
    this.turn++;
    this.env.synth?.cancel();
    this.audio?.pause();
    this.set({ speaking: false, text: null });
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
