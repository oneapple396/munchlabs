import { ALL_REWARDS, unlocksAfter } from '../learn/units';
import { setRules, type Rules } from '../progress/store';

/** Connects saving to the curriculum: what a finished lesson unlocks, and which sticker it gives. */
export const RULES: Rules = {
  unlocksAfter,
  stickerFor: (lessonId) => `sticker-${lessonId}`,
  rewardSticker: (rewardId) => ALL_REWARDS.find((r) => r.id === rewardId)?.sticker.id ?? null,
};
setRules(RULES);
