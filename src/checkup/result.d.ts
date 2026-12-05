export type Answers = Record<string, string>;
export interface CheckupResult {
  headline: string;
  strengths: { title: string; text: string }[];
  levelUps: { title: string; tip: string; why: string }[];
  recipes: { id: string; why: string }[];
  cheer: string;
}
export function readAnswers(answers: unknown): Answers | null;
export function findings(answers: Answers): { strengths: string[]; levelUps: string[] };
export function localResult(answers: Answers): CheckupResult;
