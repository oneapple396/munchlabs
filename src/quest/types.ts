/** The child's taps: ids from src/quest/options.js. */
export interface QuestChoices {
  theme: string;
  power: string;
  loves: string[];
  unsure: string | null;
}
export interface QuestChoice {
  text: string;
  right: boolean;
  why: string;
}
export interface QuestRound {
  scene: string;
  question: string;
  choices: QuestChoice[];
}
export interface Quest {
  title: string;
  intro: string;
  rounds: QuestRound[];
  finale: { badge: string; plate: string; tryIt: string };
}
