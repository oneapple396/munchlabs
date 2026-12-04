import { GROUP_INFO } from '../../foods/foods';
import type { FoodGroup } from '../../foods/types';
import { ease, Food, INK, Layer, lerp, loop, Sparkle, Spot, Tag, useOn, wave, type LiveScene, type SceneProps } from './kit';

/**
 * Meet the food groups: five bins along the bottom. Foods rain down and sort themselves; each group shows what it
 * brings; tricky foods hop between bins or split into several; and a week fills up with colorful variety.
 */
const ORDER: FoodGroup[] = ['fruit', 'vegetable', 'grain', 'protein', 'dairy'];
const BIN_X = [56, 148, 240, 332, 424];
const PILE: Record<FoodGroup, string[]> = {
  fruit: ['apple', 'banana', 'strawberries', 'orange', 'grapes', 'mango'],
  vegetable: ['broccoli', 'carrot', 'tomato', 'spinach', 'peas', 'sweet-potato'],
  grain: ['bread', 'rice', 'pasta', 'oatmeal', 'tortilla', 'quinoa'],
  protein: ['egg', 'salmon', 'tofu', 'almonds', 'chicken', 'lentils'],
  dairy: ['milk', 'yogurt', 'cheese', 'soy-drink', 'mozzarella', 'chocolate-milk'],
};
const NAMES: Record<FoodGroup, string> = { fruit: 'Fruits', vegetable: 'Veggies', grain: 'Grains', protein: 'Protein', dairy: 'Dairy & soy' };

function Bins({ glowAt, t, pick, picked }: { glowAt: number; t: number; pick: (id: string) => void; picked: string | null }) {
  return (
    <g>
      {ORDER.map((g, i) => {
        const c = GROUP_INFO[g].color;
        const lit = glowAt === i ? 1 : 0;
        return (
          <Spot key={g} id={g} label={NAMES[g]} pick={pick} picked={picked}>
            <g transform={`translate(${BIN_X[i]} 0)`}>
              {lit > 0 && <rect x={-46} y={194 - 4} width={92} height={100} rx={22} fill="#FFE066" opacity={0.5 + 0.5 * wave(t, 0.8)} />}
              <rect x={-42} y={196} width={84} height={92} rx={18} fill={c} stroke={GROUP_INFO[g].deep} strokeWidth={3} />
              <rect x={-36} y={202} width={72} height={18} rx={9} fill="#fff" opacity={0.85} />
              <text x={0} y={215} textAnchor="middle" fontSize={11.5} fontWeight={800} fill={INK}>
                {NAMES[g]}
              </text>
              <Food id={PILE[g][0]!} x={-16} y={250} s={34} />
              <Food id={PILE[g][1]!} x={16} y={254} s={34} />
              <Food id={PILE[g][2]!} x={0} y={268} s={30} />
            </g>
          </Spot>
        );
      })}
    </g>
  );
}

/** A food falling from the top and landing in its bin. */
function Faller({ t, phase }: { t: number; phase: number }) {
  const n = Math.abs(Math.floor(t / 1.2 + phase * 30));
  const g = ORDER[(n * 3) % 5]!;
  const food = PILE[g][n % 6]!;
  const q = loop(t, 1.2, phase);
  const bx = BIN_X[ORDER.indexOf(g)]!;
  const x = lerp(240 + Math.sin(n) * 60, bx, ease(q));
  const y = lerp(56, 236, q * q);
  return <Food id={food} x={x} y={y} s={36} rot={q * 200} opacity={q > 0.9 ? (1 - q) * 10 : 1} />;
}

const GIFTS = ['Vitamins', 'Fiber', 'Energy', 'Building', 'Calcium'];
const GIFT_ICON = (i: number, x: number, y: number, t: number) => {
  switch (i) {
    case 0:
      return <Sparkle x={x} y={y} r={16} t={t} fill="#FF6B6B" />;
    case 1:
      return <path d={`M${x - 14} ${y + 10} C ${x - 14} ${y - 12}, ${x + 6} ${y - 16}, ${x + 14} ${y - 14} C ${x + 14} ${y + 4}, ${x} ${y + 12}, ${x - 14} ${y + 10} Z M${x - 12} ${y + 8} L${x + 8} ${y - 8}`} fill="#3FB950" stroke="#1F7A34" strokeWidth={2} />;
    case 2:
      return <path d={`M${x + 2} ${y - 16} l-12 18 h10 l-4 14 14 -20 h-10 l4 -12 z`} fill="#FFC83D" stroke="#C98A00" strokeWidth={2} />;
    case 3:
      return (
        <g>
          {[0, 1, 2].map((j) => (
            <rect key={j} x={x - 14 + j * 10} y={y - 4 - (j === 1 ? 10 : 0)} width={10} height={10} rx={2} fill="#B47CFF" stroke="#fff" />
          ))}
        </g>
      );
    default:
      return <path d={`M${x - 14} ${y - 4} a5 5 0 1 1 6 -6 h16 a5 5 0 1 1 6 6 a5 5 0 1 1 -6 6 h-16 a5 5 0 1 1 -6 -6 z`} fill="#fff" stroke="#58A6FF" strokeWidth={2.5} />;
  }
};

function Groups({ step, t, pick, picked }: SceneProps) {
  const k = [useOn(step === 0, t), useOn(step === 1, t), useOn(step === 2, t), useOn(step === 3, t)];
  const lit = step === 1 ? Math.floor(t / 1.4) % 5 : -1;
  const binsK = Math.max(k[0]!, k[1]!, k[2]!);
  return (
    <g>
      <Layer k={binsK}>
        <Bins glowAt={lit} t={t} pick={pick} picked={picked} />
      </Layer>

      {/* 1. Sorting */}
      <Layer k={k[0]!}>
        {[0, 0.33, 0.66].map((p) => (
          <Faller key={p} t={t} phase={p} />
        ))}
        <Tag x={240} y={70} fill="#FFE9B0" size={13}>
          Thousands of foods → 5 groups
        </Tag>
      </Layer>

      {/* 2. What each group brings */}
      <Layer k={k[1]!}>
        {ORDER.map((g, i) => {
          const on = lit === i;
          const y = on ? 140 - wave(t, 1.4) * 8 : 150;
          return (
            <g key={g} opacity={on ? 1 : 0.45}>
              <circle cx={BIN_X[i]} cy={y} r={on ? 30 : 24} fill="#fff" stroke={GROUP_INFO[g].color} strokeWidth={4} />
              {GIFT_ICON(i, BIN_X[i]!, y, t)}
              {on && (
                <Tag x={BIN_X[i]!} y={y - 44} fill={GROUP_INFO[g].color} size={12}>
                  {GIFTS[i]}
                </Tag>
              )}
            </g>
          );
        })}
      </Layer>

      {/* 3. Tricky foods */}
      <Layer k={k[2]!}>
        <Tricky t={t} pick={pick} picked={picked} />
      </Layer>

      {/* 4. A mix across the week */}
      <Layer k={k[3]!}>
        <Week t={t} pick={pick} picked={picked} />
      </Layer>
    </g>
  );
}

function Tricky({ t, pick, picked }: { t: number; pick: (id: string) => void; picked: string | null }) {
  // Beans hop back and forth between the vegetable and protein bins.
  const q = loop(t, 2.4);
  const leg = q < 0.5 ? q * 2 : (1 - q) * 2;
  const x = lerp(BIN_X[1]!, BIN_X[3]!, ease(leg));
  const y = 170 - Math.sin(leg * Math.PI) * 90;
  // A pizza splits into pieces that fly to the grain, vegetable and dairy bins.
  const s = loop(t, 3.2);
  const fly = Math.max(0, (s - 0.35) / 0.65);
  const parts: [number, string][] = [[2, 'bread'], [1, 'tomato'], [4, 'cheese']];
  return (
    <g>
      <Spot id="beans" label="Beans" pick={pick} picked={picked} at={[x, y, 26]}>
        <Food id="kidney-beans" x={x} y={y} s={44} rot={leg * 40} />
      </Spot>
      <Tag x={240} y={56} size={12} fill="#E9D7FF">
        Beans count as both!
      </Tag>
      <path d={`M${BIN_X[1]} 186 Q 240 40 ${BIN_X[3]} 186`} stroke={INK} strokeOpacity={0.25} strokeWidth={2.5} strokeDasharray="4 7" fill="none" />
      <Spot id="mixed" label="Mixed foods" pick={pick} picked={picked} at={[420, 92, 30]}>
        {fly < 0.05 ? (
          <Food id="pizza" x={420} y={92} s={56} rot={Math.sin(t * 6) * 6} />
        ) : (
          parts.map(([bin, id], i) => <Food key={id} id={id} x={lerp(420, BIN_X[bin]!, ease(fly))} y={lerp(92, 236, fly * fly) - Math.sin(fly * Math.PI) * 40} s={lerp(30, 26, fly)} opacity={fly > 0.92 ? (1 - fly) * 12 : 1} rot={i * 20 + fly * 90} />)
        )}
      </Spot>
      <Tag x={420} y={134} size={11} fill="#FFE9B0">
        Pizza = 3 groups
      </Tag>
    </g>
  );
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
function Week({ t, pick, picked }: { t: number; pick: (id: string) => void; picked: string | null }) {
  const fill = loop(t, 8) * 7 * 5 * 1.15;
  return (
    <g>
      <Spot id="week" label="A week of food" pick={pick} picked={picked} at={[240, 170, 120]}>
        <rect x={34} y={64} width={412} height={214} rx={20} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
        {DAYS.map((d, i) => (
          <g key={i} transform={`translate(${70 + i * 56} 0)`}>
            <circle cx={0} cy={88} r={14} fill={INK} />
            <text x={0} y={93} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">
              {d}
            </text>
            {ORDER.map((g, j) => {
              const n = i * 5 + j;
              // Not every group every day: a few gaps, filled by other days.
              const skip = (i * 2 + j * 3) % 7 === 3;
              const shown = !skip && fill > n;
              const pop = shown ? Math.min(1, (fill - n) * 2) : 0;
              return <Food key={g} id={PILE[g][(i + j) % 6]!} x={0} y={124 + j * 32} s={30 * pop} />;
            })}
          </g>
        ))}
      </Spot>
      <Tag x={240} y={292} size={12} fill="#D6F5DC">
        Lots of different foods across the week
      </Tag>
    </g>
  );
}

export const GROUPS: LiveScene = {
  Scene: Groups,
  tips: {
    fruit: { name: 'Fruits', text: 'Apples, bananas, berries and more: they bring vitamins and fiber.' },
    vegetable: { name: 'Vegetables', text: 'Broccoli, carrots, tomatoes and more: full of vitamins, minerals and fiber.' },
    grain: { name: 'Grains', text: 'Bread, rice, pasta and oats: your body’s energy foods.' },
    protein: { name: 'Protein foods', text: 'Beans, eggs, fish, nuts and tofu: building materials.' },
    dairy: { name: 'Dairy and soy', text: 'Milk, yogurt, cheese and soy drink bring calcium for your bones.' },
    beans: { name: 'Beans', text: 'Beans bring the nutrients of a vegetable and a protein food, so they count as both.' },
    mixed: { name: 'Mixed foods', text: 'A pizza mixes grains, vegetables and dairy in one food.' },
    week: { name: 'A week of food', text: 'Some days miss a group, and that’s fine: across the week it all adds up.' },
  },
};
