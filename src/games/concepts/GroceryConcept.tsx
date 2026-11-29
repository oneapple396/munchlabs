import type { ReactNode } from 'react';
import './grocery-concept.css';
import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';

/**
 * Design concept (development only): Grocery Quest as a detailed market in three-quarter view.
 * Back wall: bakery, packaged goods, dairy fridges. Floor: a produce island and a front aisle.
 * Picking up a product opens its label; the shopping list ticks off goals as the cart fills.
 */

type Pack = { kind: 'box' | 'can' | 'jar' | 'bottle'; c: string; band: string; label?: string; w?: number; h?: number };

/** Packaged goods: simple, believable shapes with a label band and a little highlight. */
function Product({ p, x, y }: { p: Pack; x: number; y: number }) {
  const w = p.w ?? (p.kind === 'can' ? 30 : p.kind === 'jar' ? 32 : p.kind === 'bottle' ? 22 : 38);
  const h = p.h ?? (p.kind === 'can' ? 40 : p.kind === 'jar' ? 38 : p.kind === 'bottle' ? 54 : 52);
  if (p.kind === 'can')
    return (
      <g transform={`translate(${x} ${y - h})`}>
        <rect width={w} height={h} rx="4" fill={p.c} />
        <rect y={h * 0.3} width={w} height={h * 0.42} fill={p.band} />
        <ellipse cx={w / 2} cy="2" rx={w / 2} ry="3" fill="#E6ECF2" />
        <rect x="4" y="5" width="4" height={h - 10} rx="2" fill="#fff" opacity="0.35" />
      </g>
    );
  if (p.kind === 'jar')
    return (
      <g transform={`translate(${x} ${y - h})`}>
        <rect y="8" width={w} height={h - 8} rx="8" fill={p.c} />
        <rect x="3" y="0" width={w - 6} height="10" rx="3" fill={p.band} />
        <rect x="5" y={h * 0.45} width={w - 10} height={h * 0.3} rx="3" fill="#FFF8EC" />
      </g>
    );
  if (p.kind === 'bottle')
    return (
      <g transform={`translate(${x} ${y - h})`}>
        <rect x={w / 2 - 4} width="8" height="10" rx="2" fill={p.band} />
        <rect y="10" width={w} height={h - 10} rx="7" fill={p.c} />
        <rect y={h * 0.45} width={w} height={h * 0.28} fill={p.band} />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <rect width={w} height={h} rx="3" fill={p.c} />
      <rect width={w} height={h * 0.18} rx="3" fill={p.band} />
      <circle cx={w / 2} cy={h * 0.56} r={Math.min(w, h) * 0.2} fill="#fff" opacity="0.85" />
      {p.label && (
        <text x={w / 2} y={h * 0.9} textAnchor="middle" className="gx-pack">
          {p.label}
        </text>
      )}
    </g>
  );
}

const ROW_A: Pack[] = [
  { kind: 'box', c: '#E3B65E', band: '#8B5A33', label: 'OATS' },
  { kind: 'box', c: '#E3B65E', band: '#8B5A33', label: 'OATS' },
  { kind: 'box', c: '#F2F0E6', band: '#2F6FE4', label: 'RICE' },
  { kind: 'box', c: '#FF8066', band: '#C9452A', label: 'PASTA' },
  { kind: 'box', c: '#FF8066', band: '#C9452A', label: 'PASTA' },
  { kind: 'box', c: '#7FB8F0', band: '#2F6FE4', label: 'BRAN' },
];
const ROW_B: Pack[] = [
  { kind: 'can', c: '#C9D3DE', band: '#58B67A' },
  { kind: 'can', c: '#C9D3DE', band: '#58B67A' },
  { kind: 'can', c: '#C9D3DE', band: '#E86A4F' },
  { kind: 'can', c: '#C9D3DE', band: '#E86A4F' },
  { kind: 'jar', c: '#C98A4F', band: '#8B5A33' },
  { kind: 'jar', c: '#E8B23C', band: '#8B5A33' },
  { kind: 'can', c: '#C9D3DE', band: '#FFC94D' },
  { kind: 'can', c: '#C9D3DE', band: '#FFC94D' },
];
const ROW_C: Pack[] = [
  { kind: 'bottle', c: '#9FD2FF', band: '#2F6FE4' },
  { kind: 'bottle', c: '#9FD2FF', band: '#2F6FE4' },
  { kind: 'box', c: '#58B67A', band: '#2B7A4B', label: 'PEAS', w: 34, h: 44 },
  { kind: 'box', c: '#58B67A', band: '#2B7A4B', label: 'PEAS', w: 34, h: 44 },
  { kind: 'jar', c: '#E86A4F', band: '#9B2F1A' },
  { kind: 'jar', c: '#E86A4F', band: '#9B2F1A' },
  { kind: 'bottle', c: '#FFE38A', band: '#E0A100' },
];

function ShelfRow({ x, y, w, items, gap = 8 }: { x: number; y: number; w: number; items: Pack[]; gap?: number }) {
  let cx = x + 8;
  return (
    <g>
      {items.map((p, i) => {
        const el = <Product key={i} p={p} x={cx} y={y} />;
        cx += (p.w ?? (p.kind === 'can' ? 30 : p.kind === 'jar' ? 32 : p.kind === 'bottle' ? 22 : 38)) + gap;
        return el;
      })}
      <rect x={x} y={y} width={w} height="10" fill="#E9EEF4" />
      <rect x={x} y={y + 10} width={w} height="5" fill="#C3CDD8" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${x + 20 + i * (w / 3)} ${y + 2})`}>
          <rect width="34" height="12" rx="2" fill="#FFF" />
          <rect width="12" height="12" rx="2" fill="#FFC94D" />
        </g>
      ))}
    </g>
  );
}

const Crate = ({ x, y, foods, sign, price }: { x: number; y: number; foods: string[]; sign: string; price: string }) => (
  <div className="gx-crate" style={{ left: x, top: y }}>
    <div className="gx-crate-fruit">
      {foods.map((f, i) => (
        <span key={i} style={{ ['--i' as string]: i }}>
          <FoodArt id={f} size={40} shadow={false} />
        </span>
      ))}
    </div>
    <span className="gx-tag">
      <b>{sign}</b> {price}
    </span>
  </div>
);

const ListItem = ({ done, children }: { done?: boolean; children: ReactNode }) => (
  <li className={done ? 'is-done' : ''}>
    <span className="gx-check">{done && <Icon id="check" size={14} />}</span>
    {children}
  </li>
);

export function GroceryConcept() {
  return (
    <div className="concept gx">
      <svg className="gx-scene" viewBox="0 0 1280 800" aria-hidden="true">
        <defs>
          <pattern id="gx-floor" width="80" height="48" patternUnits="userSpaceOnUse">
            <rect width="80" height="48" fill="#F3EEE6" />
            <rect width="40" height="24" fill="#ECE5D9" />
            <rect x="40" y="24" width="40" height="24" fill="#ECE5D9" />
            <path d="M0 0H80M0 24H80" stroke="#E2D9CA" strokeWidth="1" />
          </pattern>
          <linearGradient id="gx-shine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gx-fridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9F6FF" />
            <stop offset="1" stopColor="#C8E5FA" />
          </linearGradient>
          <linearGradient id="gx-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E7F0E9" />
            <stop offset="1" stopColor="#D8E7DC" />
          </linearGradient>
        </defs>

        {/* Floor with soft reflections */}
        <rect width="1280" height="800" fill="url(#gx-floor)" />
        <path d="M0 520L1280 470" stroke="url(#gx-shine)" strokeWidth="60" opacity="0.4" />
        <path d="M0 720L1280 690" stroke="url(#gx-shine)" strokeWidth="40" opacity="0.35" />

        {/* Back wall */}
        <rect width="1280" height="280" fill="url(#gx-wall)" />
        <rect y="268" width="1280" height="14" fill="#B9CDBF" />

        {/* Bakery corner: wooden shelves, baskets */}
        <g>
          <rect x="16" y="70" width="330" height="200" rx="6" fill="#B98250" />
          <rect x="26" y="80" width="310" height="180" fill="#D6A26C" />
          {[150, 222].map((y) => (
            <rect key={y} x="26" y={y} width="310" height="10" fill="#9C6A3E" />
          ))}
          {[42, 138, 234].map((x) => (
            <g key={x} transform={`translate(${x} 118)`}>
              <path d="M0 10h88l-8 22H8Z" fill="#C98A4F" />
              <path d="M0 10h88" stroke="#8B5A33" strokeWidth="4" />
              <path d="M10 18h68M14 26h60" stroke="#A66F3E" strokeWidth="2" />
            </g>
          ))}
          <rect x="16" y="34" width="330" height="40" rx="8" fill="#8B5A33" />
          <text x="181" y="61" textAnchor="middle" className="gx-sign-text">Bakery</text>
        </g>

        {/* Packaged goods on the back wall */}
        <g>
          <rect x="370" y="70" width="380" height="200" rx="6" fill="#DDE5EC" />
          <rect x="370" y="34" width="380" height="40" rx="8" fill="#2F6FE4" />
          <text x="560" y="61" textAnchor="middle" className="gx-sign-text">Grains &amp; beans</text>
          <ShelfRow x={378} y={140} w={364} items={ROW_A} />
          <ShelfRow x={378} y={206} w={364} items={ROW_B} gap={10} />
          <ShelfRow x={378} y={262} w={364} items={ROW_C} gap={14} />
        </g>

        {/* Dairy fridges with glass doors */}
        <g>
          <rect x="774" y="34" width="490" height="40" rx="8" fill="#5B9BF8" />
          <text x="1019" y="61" textAnchor="middle" className="gx-sign-text">Dairy &amp; eggs</text>
          <rect x="774" y="70" width="490" height="200" rx="6" fill="#9FB3C7" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${786 + i * 118} 80)`}>
              <rect width="108" height="180" rx="6" fill="url(#gx-fridge)" stroke="#E9EEF4" strokeWidth="5" />
              <rect x="94" y="70" width="6" height="40" rx="3" fill="#E9EEF4" />
              {[58, 118].map((y) => (
                <rect key={y} x="6" y={y} width="96" height="4" fill="#AFC6DA" />
              ))}
              <path d="M10 10L40 170" stroke="#fff" strokeWidth="6" opacity="0.45" />
            </g>
          ))}
          <rect x="774" y="70" width="490" height="10" fill="#7DFFF0" opacity="0.25" />
        </g>

        {/* Produce island base */}
        <path d="M110 470L150 350H640L680 470Z" fill="#7A9E4A" />
        <path d="M110 470H680V500H110Z" fill="#5E8238" />
        <rect x="270" y="300" width="250" height="34" rx="8" fill="#58B67A" />
        <text x="395" y="323" textAnchor="middle" className="gx-sign-text">Fresh produce</text>
        <path d="M395 300V250" stroke="#9AA8B6" strokeWidth="3" />

        {/* Front aisle shelf (seen from the front) */}
        <g>
          <rect x="760" y="520" width="520" height="34" rx="8" fill="#E86A4F" />
          <text x="1010" y="543" textAnchor="middle" className="gx-sign-text">Aisle 3 · Snacks &amp; drinks</text>
          <rect x="760" y="560" width="520" height="240" fill="#DDE5EC" />
          <ShelfRow x={768} y={640} w={504} items={[...ROW_C, ...ROW_C.slice(0, 4)]} gap={16} />
          <ShelfRow x={768} y={720} w={504} items={[...ROW_B, ...ROW_B.slice(0, 3)]} gap={12} />
          <ShelfRow x={768} y={800} w={504} items={ROW_A} gap={20} />
        </g>

        {/* Cart wheel tracks */}
        <path d="M560 760C600 700 620 640 660 600" stroke="#D9CFBF" strokeWidth="3" strokeDasharray="10 12" fill="none" />
      </svg>

      {/* Bread in the bakery baskets */}
      <div className="gx-row" style={{ left: 46, top: 96 }}>
        {['bread', 'bread', 'tortilla', 'tortilla', 'bread', 'pita'].map((f, i) => (
          <FoodArt key={i} id={f === 'pita' ? 'bread' : f} size={44} shadow={false} />
        ))}
      </div>
      <div className="gx-row" style={{ left: 46, top: 176 }}>
        {['bread', 'tortilla', 'bread', 'bread', 'tortilla', 'bread'].map((f, i) => (
          <FoodArt key={i} id={f} size={44} shadow={false} />
        ))}
      </div>

      {/* Dairy inside the fridges */}
      {[0, 1, 2, 3].map((d) => (
        <div key={d} className="gx-fridge" style={{ left: 792 + d * 118, top: 96 }}>
          {(d === 0 ? ['milk', 'milk', 'soy-drink'] : d === 1 ? ['yogurt', 'yogurt', 'yogurt'] : d === 2 ? ['cheese', 'mozzarella', 'cheese'] : ['egg', 'egg', 'tofu']).map((f, i) => (
            <FoodArt key={i} id={f} size={30} shadow={false} />
          ))}
          <span className="gx-fridge-row2">
            {(d === 0 ? ['milk', 'milk'] : d === 1 ? ['yogurt', 'yogurt'] : d === 2 ? ['cheese', 'cheese'] : ['egg', 'egg']).map((f, i) => (
              <FoodArt key={i} id={f} size={30} shadow={false} />
            ))}
          </span>
        </div>
      ))}

      {/* Produce crates */}
      <Crate x={150} y={354} foods={['apple', 'apple', 'apple', 'apple', 'apple']} sign="Apples" price="2 for $1" />
      <Crate x={250} y={354} foods={['orange', 'orange', 'orange', 'orange', 'orange']} sign="Oranges" price="$0.60" />
      <Crate x={350} y={354} foods={['carrot', 'carrot', 'carrot', 'carrot', 'carrot']} sign="Carrots" price="$1.20" />
      <Crate x={450} y={354} foods={['broccoli', 'broccoli', 'broccoli', 'broccoli', 'broccoli']} sign="Broccoli" price="$1.80" />
      <Crate x={550} y={354} foods={['tomato', 'tomato', 'yellow-pepper', 'tomato', 'yellow-pepper']} sign="Peppers" price="$0.90" />
      <span className="gx-mist" style={{ left: 300, top: 330 }} />

      {/* Another shopper */}
      <div className="gx-npc" style={{ left: 1150, top: 274 }}>
        <Buddy who="momo" mood="think" size={96} />
      </div>

      {/* The player with a cart */}
      <div className="gx-player" style={{ left: 600, top: 488 }}>
        <Buddy who="bo" mood="happy" pose="hold" size={116} />
        <div className="gx-cart">
          <span className="gx-cart-items">
            <FoodArt id="broccoli" size={34} shadow={false} />
            <FoodArt id="carrot" size={34} shadow={false} />
            <FoodArt id="milk" size={30} shadow={false} />
          </span>
          <span className="gx-cart-basket" />
          <span className="gx-wheel a" />
          <span className="gx-wheel b" />
        </div>
      </div>

      {/* The label of the product picked up */}
      <div className="gx-label" style={{ left: 340, top: 470 }}>
        <div className="gx-label-head">
          <span className="gx-box">
            <span>OATS</span>
          </span>
          <div>
            <small>You picked up</small>
            <b>Rolled oats</b>
          </div>
        </div>
        <div className="gx-nf">
          <b>Nutrition Facts</b>
          <span>
            Serving size <i>½ cup (40 g)</i>
          </span>
          <span>
            Calories <i>150</i>
          </span>
          <span className="is-key">
            Dietary fiber <i>4 g · 14% DV</i>
          </span>
          <span>
            Added sugars <i>0 g</i>
          </span>
        </div>
        <p className="gx-match">
          <Icon id="check" size={16} /> Whole grain, 4 g fiber: matches your list!
        </p>
        <div className="gx-label-actions">
          <span className="gx-btn is-primary">Add to cart</span>
          <span className="gx-btn">Put back</span>
        </div>
      </div>

      {/* HUD: list, cart count, map */}
      <div className="gx-list">
        <span className="gx-clip" />
        <small>Picnic for Pip</small>
        <ul>
          <ListItem done>2 orange or red veggies</ListItem>
          <ListItem done>Something with calcium</ListItem>
          <ListItem>A whole grain with fiber</ListItem>
          <ListItem>A fruit for a snack</ListItem>
        </ul>
      </div>
      <div className="gx-top-right">
        <span className="hud-chip">
          <Icon id="star" size={18} /> 3 items
        </span>
        <div className="gx-map" aria-hidden="true">
          <i className="m-bake" />
          <i className="m-grain" />
          <i className="m-dairy" />
          <i className="m-produce" />
          <i className="m-aisle" />
          <i className="m-you" />
        </div>
        <span className="hud-btn">
          <Icon id="pause" size={20} />
        </span>
      </div>
    </div>
  );
}
