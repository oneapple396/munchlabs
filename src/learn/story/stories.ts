import { STORIES_1 } from './stories1';
import { STORIES_2 } from './stories2';
import { STORIES_3 } from './stories3';
import { STORIES_4 } from './stories4';
import { STORIES_5 } from './stories5';
import { STORIES_6 } from './stories6';
import type { StoryScreen } from './types';

/** Every lesson's story page, by lesson id. Added as the second page of each lesson (src/learn/units.ts). */
export const STORIES: Record<string, StoryScreen> = { ...STORIES_1, ...STORIES_2, ...STORIES_3, ...STORIES_4, ...STORIES_5, ...STORIES_6 };
