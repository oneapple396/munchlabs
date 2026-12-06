/** The child's picks (ids from src/quest/options.js) and the story they told, if any. */
export interface QuestChoices {
  theme: string;
  era: string;
  characters: string[];
  foods: string[];
  /** The child's own story, typed or spoken (may be empty). */
  story: string;
}
/** Pip's version of the story. */
export interface Quest {
  title: string;
  /** Short paragraphs, read one after another. */
  parts: string[];
  /** One true fact about each picked food, in the order picked. */
  facts: { food: string; fact: string }[];
  /** A kind word about the child's own story (or about their picks, when they didn't write one). */
  cheer: string;
}
