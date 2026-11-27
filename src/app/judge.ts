import { useSyncExternalStore } from 'react';

/**
 * Judges' mode: opens every lesson and unit in this browser, so judges can try any part without finishing the ones
 * before it. Stored only in this browser (not in the progress save, not in restore codes), and easy to turn off.
 */
const KEY = 'ml.judge-open-all';
const listeners = new Set<() => void>();
let on = (() => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
})();

export const judgeOpenAll = () => on;
export function setJudgeOpenAll(value: boolean) {
  on = value;
  try {
    if (value) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* Storage blocked: it still works for this visit. */
  }
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const useJudgeOpenAll = () => useSyncExternalStore(subscribe, judgeOpenAll);
