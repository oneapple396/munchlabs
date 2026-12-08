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
  /** The voice for AI answers: a lighter (usually female) local voice, raised in pitch so Pip sounds young. */
  private liveVoice: SpeechSynthesisVoice | null = null;
  private kidVoice: SpeechSynthesisVoice | null = null;
  /** Chef Rosa's voice (see pickVoice). */
  private chefVoice: SpeechSynthesisVoice | null = null;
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
    // Lighter voices that most devices ship (Windows, macOS/iOS, Android, ChromeOS); deep male voices last.
    const light = /\b(zira|aria|jenny|samantha|karen|moira|tessa|fiona|victoria|allison|ava|susan|serena|nicky|female|girl|child|kid)\b/i;
    const deep = /\b(david|mark|guy|daniel|alex|fred|male|man)\b/i;
    // A real child's voice first: Microsoft "Ana" (a girl's voice; in Edge it is an online voice, so the AI's answer
    // text, never the child's own words, goes to Microsoft's speech service to be read). Otherwise a lighter voice,
    // raised a lot in pitch so Pip sounds like a cartoon kid.
    this.kidVoice = voices.find((v) => /^en([-_]|$)/i.test(v.lang) && /\b(ana|child|kid)\b/i.test(v.name)) ?? null;
    this.liveVoice = this.kidVoice ?? local.find((v) => light.test(v.name) && /^en[-_]us/i.test(v.lang)) ?? local.find((v) => light.test(v.name)) ?? local.find((v) => !deep.test(v.name)) ?? this.voice;
    // Chef Rosa reads only lines written ahead of time (never the child's words or name), so she may use the
    // natural-sounding online voices browsers offer: the child's voice "Ana" first, then a natural woman's voice
    // (Chrome's "Google US English", Edge's natural voices, Apple's Samantha), raised so she sounds like a little kid.
    const natural = voices.filter((v) => /^en[-_](us|gb|au|ca|ie|nz)/i.test(v.lang) && (/google/i.test(v.name) || better(v) || /\bsamantha\b/i.test(v.name)));
    const woman = /\b(google us english|google uk english female|aria|jenny|ava|emma|michelle|sonia|libby|natasha|clara|samantha)\b/i;
    this.chefVoice = this.kidVoice ?? natural.find((v) => woman.test(v.name) && /^en[-_]us/i.test(v.lang)) ?? natural.find((v) => woman.test(v.name)) ?? this.liveVoice;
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
    // Each part plays its own clip, one after another. A part with no clip yet (its words changed after the clips were
    // made) is read in the device's young voice instead, so nothing is skipped; with no device voice it is skipped.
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
      a.onerror = () => {
        if (moved) return;
        moved = true;
        this.devicePart(parts[i]!, turn, () => playPart(i + 1));
      };
      this.set({ speaking: true, text, part: i });
      // Blocked from playing (no tap yet): stop quietly rather than racing through the parts. A missing clip is
      // handled by onerror above.
      a.play().catch((e: unknown) => {
        if ((e as { name?: string })?.name === 'NotAllowedError' && turn === this.turn) this.set({ speaking: false, text: null, part: 0 });
      });
    };
    playPart(0);
  }
  /**
   * Reads words written just now by an AI helper (the Recipe Helper, Ask Pip), which have no recorded clip, in a kid's
   * voice (see pickVoice). Does nothing when sound is off or the device has no English voice.
   */
  sayLive(text: string) {
    if (this.muted || !text.trim()) return;
    this.audio?.pause();
    this.device(text, text, ++this.turn, true);
  }
  /**
   * Reads Chef Rosa's lines (hand-written, no clips) in her young voice (see pickVoice), one sentence at a time so long lines aren't
   * cut off; `part` follows the sentence being said. Does nothing when sound is off.
   */
  sayChef(text: string) {
    const { synth } = this.env;
    const voice = this.chefVoice ?? this.liveVoice ?? this.voice;
    if (this.muted || !text.trim() || !synth || !voice) return;
    this.audio?.pause();
    synth.cancel();
    const turn = ++this.turn;
    const parts = chefSentences(text);
    // A cute little voice: a child's voice nearly as it is, any other raised high (natural voices stay smooth; a plain
    // device voice is kept a little below Pip's, which sounds robotic at the very top).
    const pitch = voice === this.kidVoice ? 1.2 : 1.6;
    parts.forEach((said, i) => {
      const u = this.env.make(said);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 1.05;
      u.pitch = pitch;
      u.onstart = () => turn === this.turn && this.set({ speaking: true, text, part: i });
      if (i === parts.length - 1) u.onend = () => turn === this.turn && this.set({ speaking: false, text: null, part: 0 });
      u.onerror = (e) => {
        if (turn === this.turn && (e as SpeechSynthesisErrorEvent).error !== 'interrupted' && i === parts.length - 1) this.set({ speaking: false, text: null, part: 0 });
      };
      synth.speak(u);
    });
    this.set({ speaking: true, text, part: 0 });
  }
  /** Whether sayLive can speak on this device. */
  canSayLive = () => !!this.env.synth && this.voice !== null;
  /** One part of a clip reading whose clip is missing, in the young device voice; then `next`. */
  private devicePart(said: string, turn: number, next: () => void) {
    const { synth } = this.env;
    const voice = this.liveVoice ?? this.voice;
    if (!synth || !voice) return next();
    synth.cancel();
    const u = this.env.make(said);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 1;
    u.pitch = voice === this.kidVoice ? 1.1 : 1.8;
    let moved = false;
    const go = () => {
      if (moved || turn !== this.turn) return;
      moved = true;
      next();
    };
    u.onend = go;
    u.onerror = go;
    synth.speak(u);
  }
  /** The device voice, used when there is no clip. */
  private device(text: string, said: string, turn: number, young = false) {
    const { synth } = this.env;
    const voice = young ? (this.liveVoice ?? this.voice) : this.voice;
    if (!synth || !voice) return this.set({ speaking: false, text: null, part: 0 });
    synth.cancel();
    const u = this.env.make(said);
    u.voice = voice;
    u.lang = voice.lang;
    // A young voice: a child's voice as it is, or another voice raised high. Pitch runs 0 to 2 (1 is the voice's own).
    u.rate = young ? 1 : 0.92;
    if (young) u.pitch = voice === this.kidVoice ? 1.1 : 1.8;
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

/** Chef Rosa's lines, cut into sentences (the speech bubble shows the same pieces). */
export const chefSentences = (text: string) => text.match(/[^.!?]+[.!?]+[”’"]?\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [text.trim()];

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
