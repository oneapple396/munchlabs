import { useEffect, useSyncExternalStore } from 'react';

/**
 * Reading aloud with the device's own voices. Only voices marked as local are used, so no text is sent
 * to a speech service. There is one speaker for the whole app: starting a new reading stops the old one.
 */
export type NarrationState = { available: boolean; speaking: boolean; text: string | null };

interface Env {
  synth: SpeechSynthesis | undefined;
  make: (text: string) => SpeechSynthesisUtterance;
}
const browserEnv = (): Env => ({
  synth: typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined,
  make: (text) => new SpeechSynthesisUtterance(text),
});

export class Narrator {
  private state: NarrationState = { available: false, speaking: false, text: null };
  private listeners = new Set<() => void>();
  private voice: SpeechSynthesisVoice | null = null;
  private turn = 0;

  constructor(private env: Env) {
    this.pickVoice();
    env.synth?.addEventListener?.('voiceschanged', this.pickVoice);
  }

  private pickVoice = () => {
    const voices = this.env.synth?.getVoices?.() ?? [];
    const local = voices.filter((v) => v.localService && /^en([-_]|$)/i.test(v.lang));
    this.voice = local.find((v) => /^en[-_]us/i.test(v.lang)) ?? local[0] ?? null;
    this.set({ available: this.voice !== null });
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
    const { synth } = this.env;
    if (!synth || !this.voice || !text.trim()) return;
    const turn = ++this.turn;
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
