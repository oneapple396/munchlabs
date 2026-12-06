import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import '../app/setup';
import { reloadStore } from '../progress/store';
import { NAME_KEY, reloadName } from '../profile/name';

window.scrollTo = () => {};

// Node's own (empty) localStorage hides jsdom's, so tests use a plain in-memory one.
const memory = new Map<string, string>();
const testStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
  clear: () => memory.clear(),
};
for (const target of [globalThis, window]) Object.defineProperty(target, 'localStorage', { value: testStorage, configurable: true });

// jsdom's pointer events carry no position, so tests use a mouse event with a pointer id.
class TestPointerEvent extends MouseEvent {
  readonly pointerId: number;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 0;
  }
}
Object.defineProperty(window, 'PointerEvent', { value: TestPointerEvent, configurable: true });

/** A stand-in for the device's speech voices. */
export class FakeSynth extends EventTarget {
  voices: Partial<SpeechSynthesisVoice>[] = [];
  log: string[] = [];
  current: SpeechSynthesisUtterance | null = null;
  getVoices() {
    return this.voices as SpeechSynthesisVoice[];
  }
  speak(u: SpeechSynthesisUtterance) {
    this.log.push(`speak:${u.text}`);
    this.current = u;
  }
  cancel() {
    this.log.push('cancel');
    this.current = null;
  }
}

beforeEach(() => {
  localStorage.clear();
  // Most tests start past the welcome screen, with no name (tests of the welcome screen remove this).
  localStorage.setItem(NAME_KEY, JSON.stringify({ asked: true, name: '' }));
  reloadName();
  window.location.hash = '';
  reloadStore();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
