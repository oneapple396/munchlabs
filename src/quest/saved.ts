import type { Quest, QuestChoices } from './types';

/**
 * Stories the child chose to save, kept only in this browser (never sent anywhere). Each holds the picks (ids), the
 * child's own story and Pip's version. The newest come first; only the last MAX_SAVED are kept. If storage is
 * blocked, saving lasts for this visit only.
 */
export interface SavedStory {
  id: string;
  /** When it was saved (ms since 1970). */
  savedAt: number;
  choices: QuestChoices;
  pip: Quest;
}

export const SAVED_KEY = 'ml.stories';
export const MAX_SAVED = 30;
let memory: SavedStory[] = [];

const isStory = (x: unknown): x is SavedStory => {
  const s = x as SavedStory;
  return !!s && typeof s.id === 'string' && typeof s.savedAt === 'number' && !!s.choices && typeof s.choices.story === 'string' && Array.isArray(s.choices.foods) && !!s.pip && typeof s.pip.title === 'string' && Array.isArray(s.pip.parts) && Array.isArray(s.pip.facts);
};

export function savedStories(): SavedStory[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
    if (Array.isArray(raw)) memory = raw.filter(isStory);
  } catch {
    /* blocked or broken: keep what this visit saved */
  }
  return memory;
}

function write(next: SavedStory[]) {
  memory = next;
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked or full */
  }
}

export function saveStory(choices: QuestChoices, pip: Quest): SavedStory {
  const story: SavedStory = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, savedAt: Date.now(), choices, pip };
  write([story, ...savedStories()].slice(0, MAX_SAVED));
  return story;
}

export function deleteStory(id: string) {
  write(savedStories().filter((s) => s.id !== id));
}
