import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { play } from '../../audio/sound';
import { FoodArt } from '../../art/foodArt';
import type { CafeState } from './model';

/**
 * Kitchen effects for Restaurant Rush: the knife coming down, juice and pieces flying, the pan's flames, oil
 * spatter and steam, the flip, the stir swirl, and a ding when food is done. Purely visual and audio; the model
 * and its rules are untouched. Particles are skipped under reduced motion (styles/kitchen-fx.css).
 */
export type FxKind = 'chop' | 'chopped' | 'pan-in' | 'flip' | 'pan-done' | 'pot-in' | 'stir' | 'pot-done';
export interface Fx {
  kind: FxKind;
  n: number;
  food: string;
}

/** The juice colour of each food that can be chopped. */
const JUICE: Record<string, string> = {
  tomato: '#ff4d3d',
  carrot: '#ff8a1f',
  broccoli: '#4cb84a',
  'yellow-pepper': '#ffd21f',
  banana: '#ffe27a',
  apple: '#ff5a4e',
  mango: '#ffb21f',
  mushrooms: '#c9a27a',
  strawberries: '#ff3b5c',
  watermelon: '#ff4f6d',
  cucumber: '#7fd16a',
};
export const juiceOf = (food: string) => JUICE[food] ?? '#ffd166';

/** A repeatable "random" number from 0 to 1, so effects look scattered but tests stay stable. */
const rnd = (n: number, k: number) => (((n * 9301 + k * 49297 + 233) % 233280) + 233280) % 233280 / 233280;

/** Works out which station just did what, by comparing the kitchen before and after each event, and plays its sound. */
export function useKitchenFx(s: CafeState): Fx | null {
  const prev = useRef(s);
  const [fx, setFx] = useState<Fx | null>(null);
  useEffect(() => {
    const p = prev.current;
    prev.current = s;
    const e = s.event.type;
    let next: Omit<Fx, 'n'> | null = null;
    if (e === 'chop' && s.board) next = { kind: 'chop', food: s.board.food };
    else if (e === 'chopped' && s.board) next = { kind: 'chopped', food: s.board.food };
    else if (e === 'flip' && s.pan) next = { kind: 'flip', food: s.pan.food };
    else if (e === 'stir' && s.pot) next = { kind: 'stir', food: s.pot.food };
    else if (e === 'cooked' && s.pan?.prep === 'cooked' && p.pan?.prep !== 'cooked') next = { kind: 'pan-done', food: s.pan.food };
    else if (e === 'cooked' && s.pot?.prep === 'cooked' && p.pot?.prep !== 'cooked') next = { kind: 'pot-done', food: s.pot.food };
    else if (e === 'placed' && s.pan && s.pan.id !== p.pan?.id) next = { kind: 'pan-in', food: s.pan.food };
    else if (e === 'placed' && s.pot && s.pot.id !== p.pot?.id) next = { kind: 'pot-in', food: s.pot.food };
    if (!next) return;
    setFx({ ...next, n: s.event.n });
    play(({ chop: 'chop', chopped: 'chop-done', 'pan-in': 'sizzle-start', flip: 'toss', 'pan-done': 'cooked', 'pot-in': 'splash', stir: 'stir', 'pot-done': 'cooked' } as const)[next.kind]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per event
  }, [s.event.n]);
  // While something sizzles in the pan, a soft crackle now and then.
  const beat = s.pan && s.pan.prep !== 'cooked' ? Math.floor(s.cookedFor / 0.8) : -1;
  useEffect(() => {
    if (beat > 0) play('crackle');
  }, [beat]);
  return fx;
}

/** A raw food on the board, cut into more and more slices with each chop. */
export function SliceArt({ food, cuts, size }: { food: string; cuts: number; size: number }) {
  const n = cuts + 1;
  return (
    <span className="slice-art" style={{ width: size, height: size }}>
      {Array.from({ length: n }, (_, i) => {
        const l = (i / n) * 100;
        const r = 100 - ((i + 1) / n) * 100;
        const mid = i - (n - 1) / 2;
        return (
          <span key={`${n}-${i}`} className="slice" style={{ clipPath: `inset(-10% ${r}% -10% ${l}%)`, transform: `translateX(${mid * 5}px) rotate(${mid * 4}deg)` }}>
            <FoodArt id={food} size={size} shadow={false} />
          </span>
        );
      })}
    </span>
  );
}

/** One chop: the knife slams down, juice and bits fly, the board jolts, and a word pops up. */
export function ChopFx({ fx, count, total }: { fx: Fx; count: number; total: number }) {
  const c = juiceOf(fx.food);
  const done = fx.kind === 'chopped';
  const words = ['Chop!', 'Chop chop!', 'Slice!'];
  return (
    <span className="kfx kfx-chop" aria-hidden="true" style={{ '--c': c } as CSSProperties}>
      <svg className="kfx-knife" viewBox="0 0 120 60">
        <path d="M6 30 C30 14 70 12 92 20 L92 40 C64 42 30 40 6 30Z" fill="#e9eef5" />
        <path d="M6 30 C30 14 70 12 92 20 L92 26 C64 22 30 22 6 30Z" fill="#fff" />
        <path d="M6 30 C30 38 64 41 92 40" stroke="#b8c2d1" strokeWidth="2" fill="none" />
        <rect x="90" y="18" width="28" height="24" rx="7" fill="#7b4a22" />
        <circle cx="100" cy="30" r="2.5" fill="#d9a46a" />
        <circle cx="110" cy="30" r="2.5" fill="#d9a46a" />
      </svg>
      <span className="kfx-flash" />
      {Array.from({ length: done ? 14 : 10 }, (_, k) => {
        const a = (-160 + rnd(fx.n, k) * 140) * (Math.PI / 180);
        const d = 34 + rnd(fx.n, k + 20) * (done ? 60 : 44);
        return <i key={k} className="kfx-drop" style={{ '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, '--s': 0.6 + rnd(fx.n, k + 40) * 0.9, animationDelay: `${rnd(fx.n, k + 60) * 40}ms` } as CSSProperties} />;
      })}
      {Array.from({ length: done ? 5 : 3 }, (_, k) => {
        const side = k % 2 ? 1 : -1;
        return <i key={`b${k}`} className="kfx-bit" style={{ '--dx': `${side * (26 + rnd(fx.n, k + 80) * 30)}px`, '--dy': `${-24 - rnd(fx.n, k + 90) * 26}px`, '--r': `${side * (200 + rnd(fx.n, k) * 300)}deg` } as CSSProperties} />;
      })}
      {done && (
        <span className="kfx-sparks">
          {Array.from({ length: 8 }, (_, k) => (
            <i key={k} style={{ '--a': `${k * 45}deg` } as CSSProperties} />
          ))}
        </span>
      )}
      <b className={`kfx-word ${done ? 'is-big' : ''}`}>{done ? 'Chopped!' : words[(count - 1) % words.length]}</b>
      {!done && (
        <span className="kfx-count">
          {count}/{total}
        </span>
      )}
    </span>
  );
}

/** The burner and what happens in the pan: flames, popping oil, steam that grows as the food cooks. */
export function PanFx({ cooking, p, fx }: { cooking: boolean; p: number; fx: Fx | null }) {
  const burst = fx && (fx.kind === 'pan-in' || fx.kind === 'flip' || fx.kind === 'pan-done') ? fx : null;
  return (
    <span className="kfx kfx-pan" aria-hidden="true" style={{ '--p': p } as CSSProperties}>
      {cooking && (
        <>
          <span className="kfx-flames">
            {[0, 1, 2, 3, 4].map((k) => (
              <i key={k} style={{ '--k': k } as CSSProperties} />
            ))}
          </span>
          <span className="kfx-oil">
            {[0, 1, 2, 3, 4, 5, 6].map((k) => (
              <i key={k} style={{ '--k': k, left: `${22 + ((k * 37) % 58)}%` } as CSSProperties} />
            ))}
          </span>
          <span className="kfx-steam">
            {[0, 1, 2].map((k) => (
              <i key={k} style={{ '--k': k } as CSSProperties} />
            ))}
          </span>
        </>
      )}
      {burst && (
        <span key={burst.n} className={`kfx-burst is-${burst.kind}`}>
          {burst.kind !== 'pan-done' &&
            Array.from({ length: 12 }, (_, k) => {
              const a = (-170 + rnd(burst.n, k) * 160) * (Math.PI / 180);
              const d = 30 + rnd(burst.n, k + 30) * 40;
              return <i key={k} className="kfx-spit" style={{ '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px` } as CSSProperties} />;
            })}
          {burst.kind === 'pan-done' && (
            <>
              <span className="kfx-ring" />
              <span className="kfx-sparks">
                {Array.from({ length: 8 }, (_, k) => (
                  <i key={k} style={{ '--a': `${k * 45}deg` } as CSSProperties} />
                ))}
              </span>
            </>
          )}
          <b className={`kfx-word ${burst.kind === 'pan-done' ? 'is-big is-gold' : ''}`}>{burst.kind === 'pan-in' ? 'Tsss!' : burst.kind === 'flip' ? 'Flip!' : 'Ding! Cooked!'}</b>
        </span>
      )}
    </span>
  );
}

/** The soup pot: a swirl on every stir, bubbles, and a ding when it's done. */
export function PotFx({ cooking, fx }: { cooking: boolean; fx: Fx | null }) {
  const burst = fx && (fx.kind === 'stir' || fx.kind === 'pot-in' || fx.kind === 'pot-done') ? fx : null;
  return (
    <span className="kfx kfx-pot" aria-hidden="true">
      {cooking && (
        <span className="kfx-bubbles">
          {[0, 1, 2, 3, 4].map((k) => (
            <i key={k} style={{ '--k': k, left: `${24 + ((k * 29) % 52)}%` } as CSSProperties} />
          ))}
        </span>
      )}
      {burst && (
        <span key={burst.n} className={`kfx-burst is-${burst.kind}`}>
          {burst.kind !== 'pot-done' && <span className="kfx-swirl" />}
          {burst.kind === 'pot-done' && (
            <>
              <span className="kfx-ring" />
              <span className="kfx-sparks">
                {Array.from({ length: 8 }, (_, k) => (
                  <i key={k} style={{ '--a': `${k * 45}deg` } as CSSProperties} />
                ))}
              </span>
            </>
          )}
          <b className={`kfx-word ${burst.kind === 'pot-done' ? 'is-big is-gold' : ''}`}>{burst.kind === 'pot-in' ? 'Splash!' : burst.kind === 'stir' ? 'Stir!' : 'Ding! Cooked!'}</b>
        </span>
      )}
    </span>
  );
}
