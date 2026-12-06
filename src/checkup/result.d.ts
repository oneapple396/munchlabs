export interface Answers {
  picks: Record<string, string[]>;
  plate: Record<string, number>;
  water: number;
}
export interface CheckupResult {
  headline: string;
  strengths: { title: string; text: string }[];
  levelUps: { title: string; tip: string; why: string }[];
  recipes: { id: string; why: string }[];
  cheer: string;
}
export const EVEN_PLATE: Record<string, number>;
export function readAnswers(answers: unknown): Answers | null;
export function tally(answers: Answers): Record<string, number>;
export function needs(answers: Answers): Record<string, number>;
export function findings(answers: Answers): { strengths: string[]; levelUps: string[] };
export function eatMoreWords(keys: string[]): string;
export function localResult(answers: Answers): CheckupResult;
