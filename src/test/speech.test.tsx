import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LessonRunner } from '../learn/LessonRunner';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { screenSpeech } from '../learn/speech';
import { UNITS } from '../learn/units';
import { narrator } from '../narration/narration';
import { narrationTexts } from '../narration/texts';
import { partsOf } from '../narration/parts';
import { reloadStore, store } from '../progress/store';

/**
 * Plays through every lesson and practice screen with read-aloud on, tapping everything that can be tapped, and
 * records every sentence the app asks the narrator to say. Each one must be in the clip list, so nothing a child
 * hears is ever missing its recording (and the device's robotic voice is never needed).
 */
const norm = (t: string) => t.trim().replace(/\s+/g, ' ');
const said = new Map<string, string>();
let speak: ReturnType<typeof vi.spyOn>;

beforeAll(() => {
  vi.useFakeTimers();
  localStorage.clear();
  reloadStore();
  store.setReadAloud(true);
  vi.spyOn(narrator, 'get').mockReturnValue({ available: true, speaking: false, text: null, part: 0 });
  speak = vi.spyOn(narrator, 'speak').mockImplementation(() => {});
});
// The shared test setup resets saved progress before every test, so turn reading aloud on again each time:
// this test follows the real automatic read-aloud path, not only the Listen button.
beforeEach(() => store.setReadAloud(true));
afterAll(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const tapAll = () => {
  for (let round = 0; round < 4; round++) {
    const targets = [...document.querySelectorAll<HTMLElement>('button:not([disabled]), [role="button"]')].filter((el) => !el.closest('.runner-top') && !/runner-go|sheet/.test(el.className));
    for (const el of targets) {
      if (!el.isConnected) continue;
      act(() => {
        fireEvent.click(el);
        vi.advanceTimersByTime(2500);
      });
    }
    const go = document.querySelector<HTMLButtonElement>('.runner-go');
    if (go && !go.disabled && round < 3) act(() => (fireEvent.click(go), vi.advanceTimersByTime(2500)));
  }
};

describe('read-aloud covers everything', () => {
  const lessons = [...UNITS.flatMap((u) => u.lessons.map((l) => ({ unit: u, lesson: l }))), ...PRACTICE_IDS.map((id) => ({ unit: UNITS[0]!, lesson: practiceLesson(id) }))];
  it('every sentence a screen speaks while being played has a clip', () => {
    for (const { unit, lesson } of lessons) {
      for (let i = 0; i < lesson.screens.length; i++) {
        speak.mockClear();
        render(<LessonRunner key={`${lesson.id}-${i}`} unit={unit} lesson={lesson} start={i} />);
        act(() => vi.advanceTimersByTime(100));
        tapAll();
        for (const [text] of speak.mock.calls as [string][]) for (const part of partsOf(text)) said.set(norm(part), `${lesson.id} screen ${i + 1}`);
        cleanup();
      }
    }
    const known = new Set(narrationTexts().map((t) => norm(t.text)));
    const missing = [...said].filter(([t]) => !known.has(t)).map(([t, where]) => `${where}: ${t}`);
    expect(said.size).toBeGreaterThan(250);
    expect(missing).toEqual([]);
  }, 300000);
  it('every screen has an introduction to read', () => {
    for (const { lesson } of lessons) for (const s of lesson.screens) expect(screenSpeech(s)[0]!.length, `${lesson.id}: ${s.title}`).toBeGreaterThan(3);
  });
});
