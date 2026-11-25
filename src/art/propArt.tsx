import type { ReactElement } from 'react';
import { Buddy } from './Buddy';
import { FoodArt, FOOD_ART_IDS } from './foodArt';
import { Lit, Shine, circle, rrect } from './Lit';

/** Small non-food illustrations used by lessons, each in a 0–100 box. */
const PROPS: Record<string, () => ReactElement> = {
  alarm: () => (
    <g>
      <path d="M28 82l-8 10M72 82l8 10" stroke="#2B62C9" strokeWidth={7} strokeLinecap="round" />
      <path d={circle(24, 24, 14)} fill="#FF8066" />
      <path d={circle(76, 24, 14)} fill="#E0614A" />
      <Lit d={circle(50, 54, 36)} fill="#5B9BF8" shade="#2F6BD6" />
      <circle cx={50} cy={54} r={27} fill="#fff" />
      <path d="M50 54V38M50 54l12 8" stroke="#1F2A55" strokeWidth={5} strokeLinecap="round" />
      <circle cx={50} cy={54} r={4} fill="#FF8066" />
    </g>
  ),
  heart: () => (
    <g>
      <Lit d="M50 88C20 66 8 50 12 32 16 14 40 10 50 30 60 10 84 14 88 32 92 50 80 66 50 88Z" fill="#FF7A6B" shade="#D94F45" />
      <Shine x={30} y={32} rx={9} ry={5} />
    </g>
  ),
  book: () => (
    <g>
      <path d="M50 30C38 20 22 18 8 22V80C22 76 38 78 50 88 62 78 78 76 92 80V22C78 18 62 20 50 30Z" fill="#2F6BD6" />
      <path d="M50 28C40 20 26 18 14 21V72C28 69 40 72 50 80Z" fill="#fff" />
      <path d="M50 28C60 20 74 18 86 21V72C72 69 60 72 50 80Z" fill="#E3ECF9" />
      <circle cx={31} cy={42} r={9} fill="#FFD166" />
      <path d="M20 60c8-2 16-1 24 4M58 38c8-4 14-5 20-5M58 50c8-4 14-5 20-5M58 62c8-4 14-5 20-5" stroke="#B5C7E6" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  pencil: () => (
    <g transform="rotate(38 50 50)">
      <path d={rrect(39, 6, 22, 14, 6)} fill="#FF8066" />
      <path d="M39 18H61V72H39Z" fill="#FFD166" />
      <path d="M52 18h9v54h-9Z" fill="#E5AE25" />
      <path d="M39 72H61L50 94Z" fill="#F6E0BE" />
      <path d="M46 86h8L50 94Z" fill="#1F2A55" />
      <path d="M39 18H61v5H39Z" fill="#B8C4DA" />
    </g>
  ),
  ball: () => (
    <g>
      <Lit d={circle(50, 52, 38)} fill="#FFD166" shade="#E5AE25">
        <path d="M6 44C30 30 70 74 96 60L96 78C70 92 30 48 6 64Z" fill="#FF8066" />
        <path d="M40 8C60 30 60 70 44 94" stroke="#4385F5" strokeWidth={9} fill="none" />
      </Lit>
      <Shine x={33} y={32} rx={10} ry={6} />
    </g>
  ),
  kite: () => (
    <g>
      <path d="M50 78C56 84 44 88 50 98" stroke="#1F2A55" strokeWidth={3} fill="none" />
      <path d="M50 6L82 42 50 80 18 42Z" fill="#9B7BF5" />
      <path d="M50 6L82 42H50Z" fill="#48C78E" />
      <path d="M50 42H82L50 80Z" fill="#FF8066" />
      <path d="M18 42H50V80Z" fill="#FFD166" />
    </g>
  ),
  drum: () => (
    <g>
      <path d="M14 10L40 34M88 8L62 34" stroke="#A9744A" strokeWidth={6} strokeLinecap="round" />
      <Lit d="M12 42H88V76C88 96 12 96 12 76Z" fill="#FF8066" shade="#D9563F">
        <path d="M12 60l19 24 19-24 19 24 19-24" stroke="#FFD166" strokeWidth={5} fill="none" strokeLinejoin="round" />
      </Lit>
      <ellipse cx={50} cy={42} rx={38} ry={13} fill="#D8E2F2" />
      <ellipse cx={50} cy={41} rx={33} ry={10} fill="#fff" />
    </g>
  ),
  moon: () => (
    <g>
      <Lit d="M64 8C44 12 30 30 32 52 34 76 54 92 76 90 64 98 46 98 32 88 12 74 6 46 20 26 30 10 48 4 64 8Z" fill="#FFE08A" shade="#E9B949" />
      <path d="M72 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#fff" />
    </g>
  ),
  zzz: () => (
    <g fill="none" stroke="#9B7BF5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 52H42L14 88H42" strokeWidth={10} />
      <path d="M50 28H70L50 54H70" strokeWidth={8} />
      <path d="M76 8H92L76 28H92" strokeWidth={6} />
    </g>
  ),
  battery: () => (
    <g>
      <path d={rrect(38, 8, 24, 14, 5)} fill="#B8C4DA" />
      <Lit d={rrect(26, 18, 48, 72, 12)} fill="#48C78E" shade="#2B9E6A" />
      <path d={rrect(26, 18, 48, 22, 10)} fill="#1F2A55" />
      <path d="M54 44L40 64h9l-3 16 14-21h-9Z" fill="#FFD166" />
    </g>
  ),
  star: () => <Lit d="M50 8l12 27 30 3-22 20 7 30-27-16-27 16 7-30L8 38l30-3Z" fill="#FFD166" shade="#E5AE25" />,
};

export const PROP_IDS = Object.keys(PROPS);

/** Draws any lesson picture by name: a prop, a food, or a friend. */
export function Picture({ id, size = 64 }: { id: string; size?: number | string }) {
  if (id === 'friend') return <Buddy who="momo" mood="cheer" pose="up" size={size} />;
  if (id === 'team')
    return (
      <span className="picture-team" aria-hidden="true">
        {['apple', 'bread', 'egg'].map((f) => (
          <FoodArt key={f} id={f} size={size === '100%' ? '46%' : Number(size) * 0.5} shadow={false} />
        ))}
      </span>
    );
  if (FOOD_ART_IDS.includes(id)) return <FoodArt id={id} size={size} />;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
      {PROPS[id]?.()}
    </svg>
  );
}
