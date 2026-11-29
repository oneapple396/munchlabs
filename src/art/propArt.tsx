import type { ReactElement } from 'react';
import { Buddy, type BuddyId, type Mood, type Pose } from './Buddy';
import { FoodArt, FOOD_ART_IDS } from './foodArt';
import { Icon } from './icons';
import { Lit, Shine, circle, rrect } from './Lit';
import { SCIENCE } from './scienceArt';

/** Non-food illustrations used by lessons and rewards, each in a 0–100 box. Same light as the foods. */
const PROPS: Record<string, () => ReactElement> = {
  /** A friendly bone, for calcium. */
  bone: () => (
    <g transform="rotate(-35 50 50)">
      <Lit d="M30 42 H70 C72 30 90 28 92 40 C93 46 89 50 86 50 C89 50 93 54 92 60 C90 72 72 70 70 58 H30 C28 70 10 72 8 60 C7 54 11 50 14 50 C11 50 7 46 8 40 C10 28 28 30 30 42 Z" fill="#FFF3DA" shade="#E3C99A" />
      <path d="M30 47 H70" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <Shine x={18} y={38} rx={4} ry={2.5} />
      <Shine x={82} y={38} rx={4} ry={2.5} />
    </g>
  ),
  heart: () => (
    <g>
      <Lit d="M50 88C20 66 8 50 12 32 16 14 40 10 50 30 60 10 84 14 88 32 92 50 80 66 50 88Z" fill="#FF7A6B" shade="#D94F45" />
      <Shine x={30} y={32} rx={9} ry={5} />
    </g>
  ),
  /** A hamburger: bun, lettuce, cheese and patty. */
  burger: () => (
    <g>
      <Lit d="M14 46C14 26 30 14 50 14 70 14 86 26 86 46Z" fill="#F2B45C" shade="#D08A2E" />
      {([[34, 26], [50, 22], [64, 28], [42, 36], [58, 36]] as [number, number][]).map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={2.6} ry={1.4} fill="#FFF3D6" />
      ))}
      <path d="M12 50C20 44 26 54 34 48 42 54 50 44 58 50 66 54 74 44 88 50V54H12Z" fill="#5FB75A" />
      <path d="M14 54H86L80 62H20Z" fill="#FFD166" />
      <Lit d="M12 60C12 56 16 54 20 54H80C84 54 88 56 88 60V64C88 68 84 70 80 70H20C16 70 12 68 12 64Z" fill="#7A4630" shade="#5A3020" />
      <Lit d="M14 72H86C86 82 78 88 68 88H32C22 88 14 82 14 72Z" fill="#E8A24E" shade="#C4802E" />
      <Shine x={34} y={22} rx={8} ry={4} o={0.4} />
    </g>
  ),
  /** A hot dog in a bun with a line of mustard. */
  'hot-dog': () => (
    <g transform="rotate(-18 50 50)">
      <Lit d="M10 56C10 46 18 42 26 42H74C82 42 90 46 90 56 90 66 82 72 74 72H26C18 72 10 66 10 56Z" fill="#F2B45C" shade="#D08A2E" />
      <Lit d="M6 50C6 44 10 40 16 40H84C90 40 94 44 94 50 94 56 90 60 84 60H16C10 60 6 56 6 50Z" fill="#D9573F" shade="#A93A26" />
      <path d="M16 48C24 44 28 54 36 48 44 44 48 54 56 48 64 44 68 54 76 48 80 46 84 48 86 50" stroke="#FFD166" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <Shine x={30} y={44} rx={10} ry={2} o={0.4} />
    </g>
  ),
  /** Fried chicken nuggets in a little box. */
  nuggets: () => (
    <g>
      <path d="M18 54H82L76 92H24Z" fill="#FF8066" stroke="#D9563F" strokeWidth={2} strokeLinejoin="round" />
      <path d="M34 54L36 92M50 54V92M66 54L64 92" stroke="#FFB4A6" strokeWidth={3} />
      {([[30, 46, 13, 10, -12], [50, 40, 14, 11, 8], [70, 47, 13, 10, 14], [42, 54, 12, 9, 0], [60, 55, 12, 9, -6]] as [number, number, number, number, number][]).map(([x, y, rx, ry, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <Lit d={`M${x - rx} ${y}C${x - rx} ${y - ry} ${x - rx / 3} ${y - ry - 2} ${x + rx / 2} ${y - ry}C${x + rx} ${y - ry + 2} ${x + rx + 2} ${y + ry / 2} ${x + rx / 2} ${y + ry}C${x - rx / 3} ${y + ry + 2} ${x - rx} ${y + ry / 2} ${x - rx} ${y}Z`} fill="#E8A24E" shade="#C4802E" />
        </g>
      ))}
    </g>
  ),
  /** A cup of bubble milk tea with tapioca pearls and a straw. */
  'milk-tea': () => (
    <g>
      <path d="M58 6L54 30" stroke="#FF8066" strokeWidth={6} strokeLinecap="round" />
      <path d="M26 26H74" stroke="#C9D3E2" strokeWidth={6} strokeLinecap="round" />
      <Lit d="M28 28H72L66 90C66 93 63 95 60 95H40C37 95 34 93 34 90Z" fill="#E7C9A5" shade="#C9A47A" />
      {[[40, 82], [48, 86], [56, 82], [62, 87], [44, 74], [54, 76], [60, 72]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill="#3A2D3B" />
      ))}
      <Shine x={36} y={44} rx={3} ry={10} o={0.5} />
    </g>
  ),
  /** A scoop of ice cream in a cone. */
  'ice-cream': () => (
    <g>
      <path d="M30 50L50 94L70 50Z" fill="#E7B36A" stroke="#C98D3F" strokeWidth={2} strokeLinejoin="round" />
      <path d="M36 56L64 80M64 56L38 80M50 50L60 70M50 50L40 70" stroke="#C98D3F" strokeWidth={2} opacity={0.7} />
      <Lit d="M24 50C20 34 34 18 50 18 66 18 80 34 76 50 70 56 30 56 24 50Z" fill="#FFF3DC" shade="#EBD6B0" />
      <path d="M30 50C36 46 42 54 50 50 58 46 64 54 70 50" stroke="#EBD6B0" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Shine x={38} y={30} rx={7} ry={4} o={0.6} />
    </g>
  ),
  /** A frosted donut with sprinkles. */
  donut: () => (
    <g>
      <Lit d={circle(50, 52, 38)} fill="#E2A260" shade="#B97834" />
      <path d="M18 50C18 30 34 18 50 18 68 18 82 30 82 50 78 58 72 52 66 58 60 64 54 56 48 62 40 68 34 58 28 62 22 62 18 56 18 50Z" fill="#FF8FB1" />
      <circle cx={50} cy={50} r={12} fill="#FFFFFF" stroke="#B97834" strokeWidth={3} />
      {([[32, 32, '#FFD166'], [62, 28, '#5B9BF8'], [70, 42, '#48C78E'], [28, 46, '#9B7BF5'], [44, 26, '#fff'], [60, 60, '#FFD166']] as [number, number, string][]).map(([x, y, c], i) => (
        <rect key={i} x={x} y={y} width={7} height={3} rx={1.5} fill={c} transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </g>
  ),
  /** A wrapped candy. */
  candy: () => (
    <g>
      <path d="M26 50L8 36V64Z" fill="#FF8066" stroke="#D9563F" strokeWidth={2} strokeLinejoin="round" />
      <path d="M74 50L92 36V64Z" fill="#FF8066" stroke="#D9563F" strokeWidth={2} strokeLinejoin="round" />
      <Lit d={circle(50, 50, 26)} fill="#FF8066" shade="#D9563F" />
      <path d="M34 34C44 44 56 56 66 66M30 50C40 58 50 66 58 72M42 28C52 36 62 46 72 58" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      <Shine x={40} y={38} rx={6} ry={3} o={0.6} />
    </g>
  ),
  /** A frosted cupcake. */
  cupcake: () => (
    <g>
      <path d="M24 54H76L68 90H32Z" fill="#9BC3FA" stroke="#5B9BF8" strokeWidth={2} strokeLinejoin="round" />
      <path d="M36 56L40 88M50 56V88M64 56L60 88" stroke="#5B9BF8" strokeWidth={2} />
      <Lit d="M20 56C16 44 26 36 34 38 34 26 46 18 56 24 64 18 78 26 74 38 84 40 84 54 76 58 60 60 40 60 20 56Z" fill="#FFB8D0" shade="#F08FB2" />
      <circle cx={54} cy={20} r={6} fill="#E5484D" />
      <Shine x={36} y={42} rx={7} ry={3} o={0.6} />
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
  ball: () => (
    <g>
      <Lit d={circle(50, 52, 38)} fill="#FFD166" shade="#E5AE25">
        <path d="M6 44C30 30 70 74 96 60L96 78C70 92 30 48 6 64Z" fill="#FF8066" />
        <path d="M40 8C60 30 60 70 44 94" stroke="#4385F5" strokeWidth={9} fill="none" />
      </Lit>
      <Shine x={33} y={32} rx={10} ry={6} />
    </g>
  ),
  moon: () => (
    <g>
      <Lit d="M64 8C44 12 30 30 32 52 34 76 54 92 76 90 64 98 46 98 32 88 12 74 6 46 20 26 30 10 48 4 64 8Z" fill="#FFE08A" shade="#E9B949" />
      <path d="M72 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#FFD166" />
    </g>
  ),
  clock: () => (
    <g>
      <Lit d={circle(50, 52, 40)} fill="#5B9BF8" shade="#2F6BD6" />
      <circle cx={50} cy={52} r={31} fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={50 + 25 * Math.sin((i * Math.PI) / 6)} cy={52 - 25 * Math.cos((i * Math.PI) / 6)} r={i % 3 ? 1.6 : 2.8} fill="#9FB2D3" />
      ))}
      <path d="M50 52V31M50 52l14 9" stroke="#1F2A55" strokeWidth={5} strokeLinecap="round" />
      <circle cx={50} cy={52} r={4} fill="#FF8066" />
    </g>
  ),
  brick: () => (
    <g>
      {[
        [10, 58, '#FF8066', '#D9563F'],
        [52, 58, '#FFD166', '#E5AE25'],
        [31, 26, '#48C78E', '#2B9E6A'],
      ].map(([x, y, a, b], i) => (
        <g key={i}>
          <Lit d={rrect(x as number, y as number, 38, 28, 7)} fill={a as string} shade={b as string} shift={4} />
          <circle cx={(x as number) + 12} cy={(y as number) - 1} r={5} fill={a as string} />
          <circle cx={(x as number) + 26} cy={(y as number) - 1} r={5} fill={a as string} />
        </g>
      ))}
    </g>
  ),
  mouth: () => (
    <g>
      <Lit d="M10 40C30 30 70 30 90 40 88 72 70 88 50 88S12 72 10 40Z" fill="#D9485A" shade="#A8303F" />
      <path d="M18 42C34 36 66 36 82 42V50H18Z" fill="#fff" />
      <path d="M38 42V50M50 41V50M62 42V50" stroke="#E4E9F2" strokeWidth={2} />
      <ellipse cx={50} cy={72} rx={20} ry={10} fill="#FF8C9B" />
      <path d="M6 40C30 22 70 22 94 40 70 34 30 34 6 40Z" fill="#F2A391" />
    </g>
  ),
  stomach: () => (
    <g>
      <path d="M38 6C36 16 40 24 46 30" stroke="#F2A391" strokeWidth={10} strokeLinecap="round" fill="none" />
      <Lit d="M46 28C62 22 86 30 88 52 90 76 70 92 48 90 32 88 26 78 34 72 44 66 34 56 30 48 28 38 36 30 46 28Z" fill="#FF8C9B" shade="#D9586C" />
      <path d="M48 46c10-4 22 0 26 8M44 62c12-2 22 2 28 10" stroke="#D9586C" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
      <Shine x={56} y={40} rx={9} ry={4.500} o={0.45} />
    </g>
  ),
  intestine: () => (
    <g>
      <path d="M22 26C40 16 60 16 78 26 86 34 80 44 70 42 58 40 42 40 30 44 20 48 18 58 28 62 40 66 60 64 72 62 84 62 88 74 78 80 60 88 40 88 26 82" fill="none" stroke="#D9586C" strokeWidth={15} strokeLinecap="round" />
      <path d="M22 26C40 16 60 16 78 26 86 34 80 44 70 42 58 40 42 40 30 44 20 48 18 58 28 62 40 66 60 64 72 62 84 62 88 74 78 80 60 88 40 88 26 82" fill="none" stroke="#FF8C9B" strokeWidth={10} strokeLinecap="round" />
      {[
        [40, 21],
        [55, 41],
        [45, 64],
        [62, 85],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.500} fill="#FFD166" />
      ))}
    </g>
  ),
  blood: () => (
    <g>
      <Lit d="M50 8C62 28 80 44 80 64 80 82 66 94 50 94S20 82 20 64C20 44 38 28 50 8Z" fill="#E5484D" shade="#B32D35" />
      <circle cx={42} cy={64} r={9} fill="#FF7A80" />
      <circle cx={58} cy={74} r={7} fill="#FF7A80" />
      <Shine x={38} y={46} rx={4} ry={9} r={20} />
    </g>
  ),
  oxygen: () => (
    <g>
      {[
        [34, 50, 22],
        [68, 40, 16],
        [64, 74, 12],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#CFE4FF" stroke="#4385F5" strokeWidth={4} />
          <Shine x={(x ?? 0) - (r ?? 0) * 0.35} y={(y ?? 0) - (r ?? 0) * 0.35} rx={(r ?? 10) * 0.3} ry={(r ?? 10) * 0.18} />
        </g>
      ))}
      <text x={34} y={58} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1D55B8" fontFamily="sans-serif">
        O₂
      </text>
    </g>
  ),
  glucose: () => (
    <g>
      <Lit d="M50 10L84 30V70L50 90 16 70V30Z" fill="#FFD166" shade="#E5AE25" />
      <path d="M50 26L70 38V62L50 74 30 62V38Z" fill="#FFF3CC" />
      <circle cx={50} cy={50} r={8} fill="#E5AE25" />
    </g>
  ),
  leaf: () => (
    <g>
      <path d="M20 84C20 44 44 16 86 14 86 56 62 84 20 84Z" fill="#4FAF55" />
      <path d="M20 84C40 64 56 46 76 26" stroke="#2F7D3B" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M20 84C62 84 86 56 86 14 80 50 58 74 20 84Z" fill="#358A41" />
    </g>
  ),
  muscle: () => (
    <g>
      <path d="M16 88C14 70 18 56 30 50L44 30C48 22 58 22 62 30L66 40C76 30 90 36 88 52 86 66 74 76 60 78 46 80 34 82 30 90Z" fill="#9B7BF5" />
      <path d="M60 78C74 76 86 66 88 52 86 72 74 84 56 86 42 88 32 90 30 92Z" fill="#7352D6" />
      <path d="M62 46c6-6 16-4 18 4" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />
      <path d="M42 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#FFD166" />
    </g>
  ),
  water: () => (
    <g>
      <path d="M26 14h48l-6 70a7 7 0 0 1-7 6H39a7 7 0 0 1-7-6Z" fill="#CFE4FA" />
      <path d="M28.400 34h43.200l-4.800 49a5 5 0 0 1-5 4H38.200a5 5 0 0 1-5-4Z" fill="#7FB8FF" />
      <ellipse cx={50} cy={34} rx={21.600} ry={4.500} fill="#B5D6FF" />
      <ellipse cx={50} cy={14} rx={24} ry={4.500} fill="none" stroke="#A9CBEF" strokeWidth={2.500} />
      <path d="M34 24l4.600 52" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  ),
  magnifier: () => (
    <g>
      <path d="M62 62L88 88" stroke="#A9744A" strokeWidth={14} strokeLinecap="round" />
      <circle cx={42} cy={42} r={30} fill="#E6F2FF" />
      <circle cx={42} cy={42} r={30} fill="none" stroke="#2F6BD6" strokeWidth={9} />
      <path d="M26 34c4-8 10-12 18-12" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" />
    </g>
  ),
  trophy: () => (
    <g>
      <path d="M26 22C8 22 8 50 30 52M74 22C92 22 92 50 70 52" stroke="#E5AE25" strokeWidth={7} fill="none" />
      <Lit d="M24 12H76V40C76 58 64 66 50 66S24 58 24 40Z" fill="#FFD166" shade="#E5AE25" />
      <path d="M44 66H56V78H44Z" fill="#E5AE25" />
      <Lit d={rrect(28, 78, 44, 14, 5)} fill="#9B7BF5" shade="#7352D6" shift={3} />
      <path d="M50 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#fff" opacity={0.85} />
    </g>
  ),
  chest: () => (
    <g>
      <Lit d="M12 46H88V82C88 86 86 88 82 88H18C14 88 12 86 12 82Z" fill="#D98B45" shade="#A95F27" />
      <Lit d="M12 46C12 24 28 14 50 14S88 24 88 46Z" fill="#E9A15C" shade="#B9702F" />
      <path d="M12 46H88" stroke="#7A4B2A" strokeWidth={5} />
      <path d="M30 18V88M70 18V88" stroke="#FFD166" strokeWidth={8} />
      <Lit d={rrect(42, 40, 16, 20, 4)} fill="#FFD166" shade="#E5AE25" shift={2} />
    </g>
  ),
  'chest-open': () => (
    <g>
      <path d="M14 40C14 20 30 10 50 10S86 20 86 40L80 46H20Z" fill="#B9702F" transform="rotate(-16 20 46)" />
      <path d="M50 18l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1Z" fill="#FFD166" />
      <Lit d="M12 46H88V82C88 86 86 88 82 88H18C14 88 12 86 12 82Z" fill="#D98B45" shade="#A95F27" />
      <path d="M30 46V88M70 46V88" stroke="#FFD166" strokeWidth={8} />
    </g>
  ),
  lock: () => (
    <g>
      <path d="M32 46V32a18 18 0 0 1 36 0v14" stroke="#9FB2D3" strokeWidth={9} fill="none" />
      <Lit d={rrect(22, 44, 56, 44, 10)} fill="#C3D0E6" shade="#9FB2D3" shift={4} />
      <circle cx={50} cy={64} r={6} fill="#7F92B5" />
    </g>
  ),
  wheat: () => (
    <g>
      {[-14, 0, 14].map((dx, i) => (
        <g key={i} transform={`translate(${50 + dx} 0) rotate(${dx / 2} 0 90)`}>
          <path d="M0 90V30" stroke="#C99A4A" strokeWidth={3} />
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <ellipse cx={-5} cy={22 + k * 9} rx={4} ry={7} fill="#E8B74E" transform={`rotate(-25 -5 ${22 + k * 9})`} />
              <ellipse cx={5} cy={22 + k * 9} rx={4} ry={7} fill="#F2C760" transform={`rotate(25 5 ${22 + k * 9})`} />
            </g>
          ))}
        </g>
      ))}
    </g>
  ),
  cow: () => (
    <g>
      <Lit d={rrect(14, 34, 64, 36, 16)} fill="#fff" shade="#D5DEEC" shift={4} />
      <path d="M30 40c8 0 10 10 4 16-8 4-14-6-4-16ZM58 52c8-2 12 8 6 12-8 2-12-6-6-12Z" fill="#1F2A55" />
      <path d="M22 70v18M34 70v18M58 70v18M70 70v18" stroke="#BCC8DC" strokeWidth={7} strokeLinecap="round" />
      <Lit d={rrect(70, 24, 24, 26, 10)} fill="#fff" shade="#D5DEEC" shift={3} />
      <path d={rrect(74, 40, 20, 12, 6)} fill="#FFB3C1" />
      <circle cx={80} cy={32} r={2.5} fill="#1F2A55" />
      <path d="M72 24l-6-8M92 24l6-8" stroke="#C9A27C" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  hen: () => (
    <g>
      <Lit d="M24 56C24 36 40 26 56 30 70 24 82 34 80 50 78 72 62 84 46 84 32 84 24 72 24 56Z" fill="#FFF7EA" shade="#E6D6BC" />
      <path d="M66 22c2-8 10-8 10-2 4-6 10-2 6 4" fill="#E5484D" />
      <path d="M80 40l10 4-10 4Z" fill="#FFB000" />
      <circle cx={72} cy={38} r={3} fill="#1F2A55" />
      <path d="M44 84v10M56 84v10" stroke="#FFB000" strokeWidth={4} strokeLinecap="round" />
      <path d="M34 54c8 6 20 6 26 0" stroke="#E6D6BC" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  plant: () => (
    <g>
      <path d="M50 92V40" stroke="#3F9348" strokeWidth={5} strokeLinecap="round" />
      <path d="M50 60C30 60 20 46 22 32 38 32 50 44 50 60ZM50 50C70 50 80 36 78 22 62 22 50 34 50 50Z" fill="#4FAF55" />
      <ellipse cx={58} cy={72} rx={12} ry={5} fill="#9BD577" transform="rotate(-30 58 72)" />
      <ellipse cx={42} cy={78} rx={12} ry={5} fill="#9BD577" transform="rotate(30 42 78)" />
      <path d="M20 92h60" stroke="#A9744A" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  tree: () => (
    <g>
      <rect x={44} y={56} width={12} height={36} rx={5} fill="#A9744A" />
      <circle cx={50} cy={40} r={30} fill="#3FB27F" />
      <circle cx={42} cy={34} r={22} fill="#56C48E" />
      {[[36, 42], [58, 30], [62, 50]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#F2504F" />
      ))}
    </g>
  ),
  mill: () => (
    <g>
      <Lit d={rrect(20, 40, 60, 50, 6)} fill="#C9D6EC" shade="#9FB2D3" shift={4} />
      <path d="M14 42L50 14 86 42Z" fill="#FF8066" />
      <circle cx={50} cy={64} r={12} fill="#fff" stroke="#9FB2D3" strokeWidth={3} />
      <path d="M50 52v24M38 64h24" stroke="#9FB2D3" strokeWidth={3} />
    </g>
  ),
  pot: () => (
    <g>
      <path d="M36 26c-4-8 4-12 0-20M50 26c-4-8 4-12 0-20M64 26c-4-8 4-12 0-20" stroke="#B9C9E2" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <Lit d="M18 38H82V76C82 86 74 90 64 90H36C26 90 18 86 18 76Z" fill="#5B9BF8" shade="#2F6BD6" />
      <path d={rrect(12, 32, 76, 10, 5)} fill="#2F6BD6" />
      <path d="M12 52H4M88 52h8" stroke="#2F6BD6" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  thermometer: () => (
    <g>
      <circle cx={50} cy={44} r={30} fill="#F4F7FC" stroke="#5B6B86" strokeWidth={5} />
      <path d="M50 44L64 30" stroke="#FF8066" strokeWidth={5} strokeLinecap="round" />
      <path d="M50 20v5M74 44h-5M26 44h5" stroke="#5B6B86" strokeWidth={3} strokeLinecap="round" />
      <circle cx={50} cy={44} r={4} fill="#5B6B86" />
      <path d={rrect(46, 72, 8, 24, 4)} fill="#5B6B86" />
    </g>
  ),
  star: () => <Lit d="M50 8l12 27 30 3-22 20 7 30-27-16-27 16 7-30L8 38l30-3Z" fill="#FFD166" shade="#E5AE25" />,
};
const BEADS: Record<string, [string, string]> = { coral: ['#FF8066', '#D9563F'], yellow: ['#FFD166', '#E5AE25'], mint: ['#48C78E', '#2B9E6A'], blue: ['#5B9BF8', '#2F6BD6'], violet: ['#9B7BF5', '#7352D6'] };
for (const [name, [a, b]] of Object.entries(BEADS))
  PROPS[`bead-${name}`] = () => (
    <g>
      <Lit d={circle(50, 50, 34)} fill={a} shade={b} />
      <Shine x={38} y={36} rx={10} ry={6} />
    </g>
  );

Object.assign(PROPS, SCIENCE);

const ICON_ART = ['bolt', 'grow', 'bone', 'tummy', 'skin', 'check', 'star', 'eye', 'heart-icon'];
const GROUP_FOOD: Record<string, string> = { fruit: 'apple', vegetable: 'carrot', grain: 'bread', protein: 'egg', dairy: 'milk' };
const GROUP_COLOR: Record<string, string> = { fruit: '#FFD9CF', vegetable: '#CDF4E0', grain: '#FFF0C4', protein: '#E6DEFF', dairy: '#D3E5FF' };

export const PROP_IDS = Object.keys(PROPS);

/** Every picture name a lesson may use. */
export function isKnownArt(name: string): boolean {
  return name.split('+').every((part) => {
    if (part.startsWith('buddy:')) return true;
    if (part.startsWith('group:')) return part.slice(6) in GROUP_FOOD;
    return FOOD_ART_IDS.includes(part) || part in PROPS || ICON_ART.includes(part);
  });
}

function One({ name, size }: { name: string; size: number | string }) {
  if (name.startsWith('buddy:')) {
    const [, who, mood, pose] = name.split(':');
    return <Buddy who={who as BuddyId} mood={(mood as Mood) || 'happy'} pose={(pose as Pose) || 'rest'} size={size} />;
  }
  if (name.startsWith('group:')) {
    const g = name.slice(6);
    return (
      <span className="pic-group" style={{ width: size, height: size, background: GROUP_COLOR[g] }}>
        <FoodArt id={GROUP_FOOD[g]!} size="72%" shadow={false} />
      </span>
    );
  }
  if (FOOD_ART_IDS.includes(name)) return <FoodArt id={name} size={size} />;
  if (name in PROPS)
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
        {PROPS[name]!()}
      </svg>
    );
  return (
    <span className="pic-icon" style={{ width: size, height: size }}>
      <Icon id={name} size={typeof size === 'number' ? size * 0.6 : 40} />
    </span>
  );
}

/** Draws a picture by name. `a+b+c` draws several side by side, slightly overlapping. */
export function Picture({ id, size = 64 }: { id: string; size?: number | string }) {
  const parts = id.split('+');
  if (parts.length === 1) return <One name={id} size={size} />;
  const each = typeof size === 'number' ? size / Math.max(1.6, parts.length * 0.72) : size;
  return (
    <span className="picture-row" aria-hidden="true">
      {parts.map((p, i) => (
        <span key={i} className="picture-part">
          <One name={p} size={each} />
        </span>
      ))}
    </span>
  );
}
