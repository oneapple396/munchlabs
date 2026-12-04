import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrator, type NarrationState } from '../narration/narration';
import { useTimeline } from '../learn/timeline';

describe('diagram timeline', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('waits for a voice line to finish before the next step, so nothing is cut off', () => {
    vi.useFakeTimers();
    let state: NarrationState = { available: true, speaking: false, text: null, part: 0 };
    const listeners = new Set<() => void>();
    vi.spyOn(narrator, 'get').mockImplementation(() => state);
    vi.spyOn(narrator, 'subscribe').mockImplementation((fn) => (listeners.add(fn), () => void listeners.delete(fn)));
    const speak = (speaking: boolean) => {
      state = { ...state, speaking };
      listeners.forEach((fn) => fn());
    };
    const fired: number[] = [];
    const { result } = renderHook(() => useTimeline());
    act(() =>
      result.current([
        [500, () => (fired.push(1), speak(true))],
        [500, () => fired.push(2)],
      ]),
    );
    act(() => void vi.advanceTimersByTime(500));
    expect(fired).toEqual([1]);
    act(() => void vi.advanceTimersByTime(3000));
    expect(fired).toEqual([1]); // still speaking: step 2 waits
    act(() => speak(false));
    expect(fired).toEqual([1, 2]);
  });

  it('plays on its own schedule when nothing is being read aloud', () => {
    vi.useFakeTimers();
    const fired: number[] = [];
    const { result } = renderHook(() => useTimeline());
    act(() =>
      result.current([
        [500, () => fired.push(1)],
        [500, () => fired.push(2)],
      ]),
    );
    act(() => void vi.advanceTimersByTime(1000));
    expect(fired).toEqual([1, 2]);
  });
});
