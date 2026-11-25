import { Lit, circle, rrect } from './Lit';
import { FoodArt } from './foodArt';

/** The places along the trail. Places that are still to come are drawn quietly, in pale tones. */
const COLORED = ['#FF8066', '#FFD166', '#48C78E', '#4385F5', '#9B7BF5'];
const PALE = ['#C9D8F0', '#DCE6F6', '#BFD2EE', '#CBDAF2', '#D6E2F5'];

export function Landmark({ id, pale }: { id: string; pale?: boolean }) {
  const [a, b, c, d, e] = pale ? PALE : COLORED;
  const white = pale ? '#EDF3FC' : '#fff';
  const dark = pale ? '#B3C8E8' : '#2B62C9';
  const art: Record<string, JSX.Element> = {
    'fuel-up': (
      <g>
        <path d="M14 128L50 104H118L148 128Z" fill={white} />
        <path d="M50 104h22l-12 24H14ZM94 104h24l30 24h-34Z" fill={a} opacity={0.75} />
        <path d="M58 74C58 44 108 44 108 74" stroke="#A9744A" strokeWidth={7} fill="none" />
        <Lit d={rrect(48, 72, 70, 44, 12)} fill="#D9975A" shade="#A9693A" shift={5}>
          <path d="M48 86h70M48 100h70M62 72v44M78 72v44M94 72v44" stroke="#B87A45" strokeWidth={3} />
        </Lit>
        <path d="M44 72h78l-6 14H50Z" fill={d} />
        <g transform="translate(56 34)">
          <svg width="32" height="32" viewBox="0 0 100 100" x="-4" y="6">
            <g />
          </svg>
        </g>
      </g>
    ),
    'build-and-move': (
      <g>
        <path d={rrect(24, 88, 46, 44, 9)} fill={a} />
        <path d={rrect(74, 88, 46, 44, 9)} fill={b} />
        <path d={rrect(48, 42, 46, 44, 9)} fill={c} />
        <path d="M20 132h106" stroke={d} strokeWidth={6} strokeLinecap="round" />
        <path d="M71 42V16l28 9-28 9" fill={e} stroke={dark} strokeWidth={4} strokeLinejoin="round" />
      </g>
    ),
    'colorful-helpers': (
      <g>
        <path d="M20 132V88C20 42 124 42 124 88V132Z" fill={b} />
        <path d="M72 54V132M20 96H124M38 66C52 84 52 110 46 132M106 66C92 84 92 110 98 132" stroke={white} strokeWidth={5} fill="none" />
        <path d={circle(50, 116, 11)} fill={a} />
        <path d={circle(74, 120, 11)} fill={c} />
        <path d={circle(97, 115, 11)} fill={e} />
      </g>
    ),
    'snack-detectives': (
      <g>
        <path d="M54 132L62 72H92L100 132Z" fill={d} />
        <circle cx={77} cy={46} r={34} fill={white} />
        <circle cx={77} cy={46} r={34} fill="none" stroke={e} strokeWidth={11} />
        <path d="M60 40c4-8 10-12 18-12" stroke={b} strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
    ),
    'food-explorers': (
      <g>
        <path d="M72 10C112 10 122 48 104 74L86 98H58L40 74C22 48 32 10 72 10Z" fill={a} />
        <path d="M72 10C92 24 94 70 82 98H62C50 70 52 24 72 10Z" fill={b} />
        <path d="M60 98l4 14M84 98l-4 14" stroke={dark} strokeWidth={3} />
        <path d={rrect(56, 110, 32, 22, 7)} fill={d} />
      </g>
    ),
    'meal-makers': (
      <g>
        <path d="M28 70H116V132H28Z" fill={white} />
        <path d="M16 72L72 24 128 72Z" fill={e} />
        <path d="M58 132V96a14 14 0 0 1 28 0v36Z" fill={c} />
        <path d={circle(72, 56, 9)} fill={b} />
        <path d="M28 70H116V80H28Z" fill={d} opacity={0.6} />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 150 150" className="landmark" aria-hidden="true" focusable="false">
      <ellipse cx={74} cy={134} rx={62} ry={10} fill="#1F2A55" opacity={pale ? 0.06 : 0.14} />
      {art[id]}
    </svg>
  );
}

export const BasketFoods = () => (
  <span className="basket-foods" aria-hidden="true">
    <FoodArt id="carrot" size="34%" shadow={false} />
    <FoodArt id="apple" size="34%" shadow={false} />
    <FoodArt id="banana" size="34%" shadow={false} />
  </span>
);
