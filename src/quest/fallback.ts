import { CHARACTERS, ERAS, QUEST_FOODS, THEMES } from './options';
import type { Quest, QuestChoices } from './types';

/**
 * A story written from templates: Pip's version when the AI can't be reached (offline, busy, or a reply that failed
 * its checks), and in tests. It still uses every pick and a true fact about each food.
 */
const find = <T extends { id: string }>(xs: T[], id: string) => xs.find((x) => x.id === id);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function fallbackQuest(c: QuestChoices): Quest {
  const theme = find(THEMES, c.theme)!;
  const era = find(ERAS, c.era)!;
  const who = c.characters.map((id) => find(CHARACTERS, id)!.name);
  const heroes = who.length > 1 ? `${who[0]} and ${lower(who[1]!)}` : who[0]!;
  const foods = c.foods.map((id) => find(QUEST_FOODS, id)!);
  const [a, b] = [foods[0]!, foods[1] ?? foods[0]!];
  const place = lower(theme.name);
  return {
    title: `The ${a.name} and ${b.name} Adventure`,
    parts: [
      `This story happens at a special time: ${era.name} (${era.hint}). ${heroes} set off for the ${place}.${theme.hint ? ` The plan: ${lower(theme.hint)}!` : ''}`,
      `On the way, everyone grew tired and hungry. Then they found a basket with ${a.name.toLowerCase()} and ${b.name.toLowerCase()} inside.`,
      `“Let’s share!” they said. ${a.fact}`,
      `${b.fact} With full tummies and fresh energy, they reached the ${place} just in time.`,
      `That night they cooked ${a.name.toLowerCase()} and ${b.name.toLowerCase()} together, laughed about the journey, and planned their next adventure.`,
    ],
    facts: foods.map((f) => ({ food: f.name, fact: f.fact })),
    cheer: c.story.trim() ? 'What a story! You are a real storyteller.' : 'Great picks! Next time, try telling your own story too.',
  };
}
