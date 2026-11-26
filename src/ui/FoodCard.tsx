import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { getFood, GROUP_INFO, listWords } from '../foods/foods';
import { helpersOf } from '../foods/helpers';
import { Dialog, Listen } from './ui';

export function groupSentence(id: string): string {
  const f = getFood(id);
  const be = f.plural ? 'are' : 'is';
  if (f.kind === 'treat') return `${f.name} ${be} a treat that can join other foods.`;
  if (f.kind === 'drink') return 'A drink, not one of the food groups.';
  const names = f.groups.map((g) => GROUP_INFO[g].name.toLowerCase());
  if (f.kind === 'mixed') return `It brings together ${listWords(names)}.`;
  if (f.groupMode === 'either') return `${f.plural ? 'They count' : 'It counts'} with ${names.join(' or ')}.`;
  return `Group: ${listWords(names)}.`;
}

/** Food facts, shown by choice in the game. */
export function FoodCard({ id, onClose }: { id: string; onClose: () => void }) {
  const f = getFood(id);
  const helpers = helpersOf(id);
  return (
    <Dialog title={`About ${f.name}`} onClose={onClose} className="food-card">
      <div className="food-card-art">
        <FoodArt id={id} size={150} />
      </div>
      <h2>{f.name}</h2>
      <p>{f.blurb}</p>
      <p className="food-card-group">{groupSentence(id)}</p>
      <ul className="helper-row" aria-label="What it helps with">
        {helpers.map((h) => (
          <li key={h.id} className="helper-chip" style={{ ['--h' as string]: h.color }}>
            <Icon id={h.icon} size={22} /> {h.name}
          </li>
        ))}
      </ul>
      <Listen text={`${f.name}. ${f.blurb} ${groupSentence(id)} It helps with ${listWords(helpers.map((h) => h.name.toLowerCase()))}.`} />
    </Dialog>
  );
}
