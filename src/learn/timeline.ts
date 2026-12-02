import { useEffect, useRef } from 'react';
import { narrator } from '../narration/narration';
import { prefersReducedMotion } from '../ui/ui';

/** Longest a step waits for a voice line to finish, so a stuck clip can never stall a diagram. */
const MAX_VOICE_WAIT = 15000;

/**
 * Plays a diagram's steps in order. Each step waits its own delay after the one before, and, when reading aloud
 * is on, also waits until the sentence the previous step started has finished, so no voice line is cut off.
 * Leaving the screen or starting again cancels anything still pending.
 */
export function useTimeline() {
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  return (steps: [number, () => void][]) => {
    cancel.current();
    let live = true;
    let timer = 0;
    let unsubscribe = () => {};
    cancel.current = () => {
      live = false;
      clearTimeout(timer);
      unsubscribe();
    };
    const next = (i: number) => {
      if (!live || i >= steps.length) return;
      const [ms, fn] = steps[i]!;
      const delay = prefersReducedMotion() ? Math.min(ms, 120) : ms;
      timer = window.setTimeout(() => {
        const fire = () => {
          unsubscribe();
          unsubscribe = () => {};
          clearTimeout(timer);
          if (!live) return;
          fn();
          next(i + 1);
        };
        if (!narrator.get().speaking) return fire();
        unsubscribe = narrator.subscribe(() => {
          if (!narrator.get().speaking) fire();
        });
        timer = window.setTimeout(fire, MAX_VOICE_WAIT);
      }, delay);
    };
    next(0);
  };
}
