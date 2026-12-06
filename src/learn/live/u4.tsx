import { clamp, ease, Food, INK, Layer, lerp, loop, Name, Sparkle, Spot, Tag, wave, type LiveScene, type SceneProps } from './kit';
import { Bar, Bead, useSteps } from './u1b';

/** Unit 4's live diagrams: Snack Detectives. */

/** A sugar cube (about a teaspoon, 4 grams). */
const Cube = ({ x, y, s = 16, opacity = 1 }: { x: number; y: number; s?: number; opacity?: number }) => (
  <g opacity={opacity}>
    <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={3} fill="#fff" stroke="#C9D3E6" strokeWidth={2} />
    <rect x={x - s / 2 + 3} y={y - s / 2 + 3} width={s * 0.35} height={s * 0.35} rx={1} fill="#EEF1F8" />
  </g>
);
const Badge = ({ x, y, label, fill }: { x: number; y: number; label: string; fill: string }) => (
  <g>
    <rect x={x - (label.length * 6 + 14) / 2} y={y - 12} width={label.length * 6 + 14} height={24} rx={12} fill={fill} stroke="#fff" strokeWidth={2.5} />
    <text x={x} y={y + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff">
      {label}
    </text>
  </g>
);
const Grain = ({ x, y, fill = '#fff' }: { x: number; y: number; fill?: string }) => <rect x={x - 2.5} y={y - 2.5} width={5} height={5} rx={1} fill={fill} stroke="#9AA6C4" strokeWidth={1} transform={`rotate(${(x * 7) % 45} ${x} ${y})`} />;

/* ---------------------------------------------------------------- Sugar in drinks */
const DRINKS: [string, number][] = [['water', 0], ['milk', 3], ['orange-juice', 5], ['chocolate-milk', 6], ['cola', 9]];
function Sugar({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 4);
  const stack = Math.min(9, Math.floor(loop(t, 7) * 12));
  return (
    <g>
      <Layer k={k[0]!}>
        {[
          { id: 'fruit', food: 'apple', x: 140, team: [['Fiber', '#3FB950'], ['Vit C', '#FFC83D'], ['Water', '#58A6FF']] },
          { id: 'milk', food: 'milk', x: 340, team: [['Ca', '#4C8DFF'], ['Protein', '#B47CFF'], ['Vit D', '#FF8A2B']] },
        ].map((f) => (
          <Spot key={f.id} id={f.id} label={f.food} pick={pick} picked={picked} at={[f.x, 160, 40]}>
            <circle cx={f.x} cy={160} r={78} fill="#fff" opacity={0.6} />
            <Food id={f.food} x={f.x} y={160} s={76} />
            <Cube x={f.x} y={104} s={20} />
            {f.team.map(([label, c], i) => {
              const a = t * 0.9 + (i * Math.PI * 2) / 3;
              return <Badge key={label} x={f.x + Math.cos(a) * 70} y={160 + Math.sin(a) * 58} label={label!} fill={c!} />;
            })}
          </Spot>
        ))}
        <Tag x={240} y={270} size={12} fill="#D6F5DC">Natural sugar comes with a team</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="spoon" label="Added sugar" pick={pick} picked={picked} at={[190, 100, 40]}>
          <g transform={`rotate(${-20 + wave(t, 1.6) * 40} 140 100)`}>
            <rect x={140} y={94} width={90} height={10} rx={5} fill="#94A0C2" />
            <ellipse cx={236} cy={99} rx={22} ry={12} fill="#94A0C2" />
            <ellipse cx={236} cy={95} rx={18} ry={8} fill="#fff" />
          </g>
          {Array.from({ length: 10 }, (_, i) => {
            const q = loop(t, 1.6, i / 10);
            return <Grain key={i} x={250 + Math.sin(i * 3) * 10} y={lerp(110, 190, q)} />;
          })}
        </Spot>
        <Spot id="soda" label="Soda" pick={pick} picked={picked} at={[260, 220, 40]}>
          <Food id="cola" x={260} y={220} s={90} />
        </Spot>
        <g opacity={0.9}>
          <Cube x={360} y={180} s={24} />
          <text x={360} y={230} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
            On its own
          </text>
          <text x={360} y={248} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
            no team
          </text>
        </g>
        <Tag x={240} y={54} size={12} fill="#FFE0D2">Added while it’s made</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="can" label="Can of cola" pick={pick} picked={picked} at={[130, 170, 50]}>
          <Food id="cola" x={130} y={170} s={130} />
          <Tag x={130} y={262} size={13} fill="#FFE0D2">37 grams of sugar</Tag>
        </Spot>
        <Spot id="cubes" label="Teaspoons" pick={pick} picked={picked} at={[330, 170, 70]}>
          {Array.from({ length: 9 }, (_, i) => {
            const shown = i < stack;
            const drop = shown && i === stack - 1 ? ease(clamp((loop(t, 7) * 12 - i) * 1.5)) : 1;
            return <Cube key={i} x={300 + (i % 3) * 30} y={lerp(40, 236 - Math.floor(i / 3) * 30, drop)} s={26} opacity={shown ? 1 : 0.12} />;
          })}
          <text x={410} y={130} textAnchor="middle" fontSize={40} fontWeight={800} fill={INK}>
            {stack}
          </text>
          <Tag x={330} y={274} size={12}>teaspoons</Tag>
        </Spot>
      </Layer>
      <Layer k={k[3]!}>
        {DRINKS.map(([d, n], i) => {
          const x = 60 + i * 90;
          return (
            <Spot key={d} id={`d-${d}`} label={d} pick={pick} picked={picked}>
              <Food id={d} x={x} y={232} s={64} />
              {Array.from({ length: n }, (_, j) => (
                <Cube key={j} x={x + (j % 2 ? 9 : -9)} y={182 - Math.floor(j / 2) * 18} s={16} opacity={ease(clamp(loop(t, 4) * 2.5 - j * 0.2))} />
              ))}
              {n === 0 && (
                <g transform={`translate(${x} ${150 - wave(t, 1.2) * 8})`}>
                  <path d="M-16 -18 h32 v10 a16 16 0 0 1 -32 0 z" fill="#FFC83D" stroke="#C98A00" strokeWidth={2} />
                  <rect x={-4} y={6} width={8} height={10} fill="#FFC83D" />
                  <rect x={-12} y={16} width={24} height={6} rx={2} fill="#C98A00" />
                  <Sparkle x={20} y={-20} t={t} />
                </g>
              )}
            </Spot>
          );
        })}
        <Tag x={240} y={286} size={12} fill="#DDEBFF">Water wins: zero sugar!</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Salt detectives */
function Salt({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const snap = ease(clamp(loop(t, 3) * 2));
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="atoms" label="Sodium and chloride" pick={pick} picked={picked} at={[130, 150, 60]}>
          <circle cx={lerp(70, 112, snap)} cy={150} r={26} fill="#B47CFF" />
          <text x={lerp(70, 112, snap)} y={156} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff">Na</text>
          <circle cx={lerp(196, 154, snap)} cy={150} r={32} fill="#3FB950" />
          <text x={lerp(196, 154, snap)} y={156} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff">Cl</text>
          <Tag x={130} y={210} size={11}>Sodium + chloride = salt</Tag>
        </Spot>
        <Spot id="nerve" label="Nerve" pick={pick} picked={picked} at={[350, 120, 50]}>
          <path d="M260 120 C 300 90, 340 150, 380 110 S 440 120, 460 100" stroke="#FFC83D" strokeWidth={8} fill="none" strokeLinecap="round" />
          <circle cx={260} cy={120} r={16} fill="#FFC83D" />
          {[0, 1].map((i) => {
            const q = loop(t, 1, i / 2);
            return <circle key={i} cx={lerp(260, 460, q)} cy={120 + Math.sin(q * 9) * 14} r={6} fill="#fff" stroke="#B47CFF" strokeWidth={3} />;
          })}
          <Tag x={360} y={160} size={11} fill="#FFE9B0">Messages zip along nerves</Tag>
        </Spot>
        <Spot id="muscle" label="Muscle" pick={pick} picked={picked} at={[360, 230, 40]}>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={310 + wave(t, 1) * 6} y={212 + i * 13} width={100 - wave(t, 1) * 12} height={10} rx={5} fill="#F27B86" />
          ))}
        </Spot>
        <Name x={260} y={84} to={[260, 104]}>Nerve</Name>
        <Name x={300} y={230} anchor="end" to={[312, 230]}>Muscle</Name>
        <Tag x={130} y={262} size={12} fill="#fff">Your body needs a little</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="shaker" label="Salt shaker" pick={pick} picked={picked} at={[90, 170, 40]}>
          <path d="M70 140 h40 l6 80 h-52 z" fill="#fff" stroke="#9AA6C4" strokeWidth={3} />
          <path d="M70 140 a20 14 0 0 1 40 0 z" fill="#C9D3E6" />
          {[0, 1].map((i) => (
            <Grain key={i} x={90 + i * 6} y={lerp(240, 270, loop(t, 1.4, i / 2))} />
          ))}
          <Tag x={90} y={252} size={11}>A little</Tag>
        </Spot>
        {['pretzels', 'potato-chips', 'pizza', 'bread'].map((f, i) => {
          const x = 200 + (i % 2) * 140;
          const y = 120 + Math.floor(i / 2) * 110;
          return (
            <Spot key={f} id="hidden" label={f} pick={pick} picked={picked}>
              <circle cx={x} cy={y} r={46} fill="#fff" opacity={0.6} />
              <Food id={f} x={x} y={y} s={70} />
              {Array.from({ length: 6 }, (_, j) => {
                const a = j * 1.05 + t;
                return <Grain key={j} x={x + Math.cos(a) * 50} y={y + Math.sin(a) * 42} />;
              })}
            </Spot>
          );
        })}
        <Tag x={270} y={60} size={12} fill="#FFE0D2">Most salt is added while foods are made</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="potato" label="Plain potato" pick={pick} picked={picked} at={[90, 160, 46]}>
          <Food id="potato" x={90} y={160} s={90} />
          <Grain x={90} y={100} />
          <Tag x={90} y={230} size={11} fill="#D6F5DC">Almost none</Tag>
        </Spot>
        <path d="M150 160 h60 m-10 -10 l10 10 -10 10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {['french-fries', 'potato-chips'].map((f, i) => {
          const x = 280 + i * 120;
          return (
            <Spot key={f} id={f} label={f} pick={pick} picked={picked} at={[x, 160, 46]}>
              <Food id={f} x={x} y={160} s={90} />
              {Array.from({ length: 10 }, (_, j) => {
                const q = loop(t, 1.6, j / 10);
                return <Grain key={j} x={x - 30 + ((j * 23) % 60)} y={lerp(70, 140, q)} />;
              })}
              <Tag x={x} y={230} size={11} fill="#FFE0D2">Lots</Tag>
            </Spot>
          );
        })}
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Kinds of fat */
const zig = (x: number, y: number, n: number, kink: number, rot: number) => {
  const pts: string[] = [];
  let cx = x;
  let cy = y;
  let a = rot;
  for (let i = 0; i < n; i++) {
    if (i === Math.floor(n / 2) && kink) a += kink;
    cx += Math.cos(a) * 8;
    cy += Math.sin(a) * 8 + (i % 2 ? 3 : -3);
    pts.push(`${cx.toFixed(1)} ${cy.toFixed(1)}`);
  }
  return `M${x} ${y} L${pts.join(' L')}`;
};
function Fats({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const grow = ease(clamp(loop(t, 6) * 3));
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="saturated" label="Saturated fat" pick={pick} picked={picked} at={[130, 150, 70]}>
          <rect x={50} y={80} width={160} height={140} rx={16} fill="#FFF3B0" stroke="#E0C200" strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <circle cx={66} cy={98 + i * 16 + Math.sin(t * 3 + i) * 0.8} r={5} fill="#58A6FF" />
              <path d={zig(70, 98 + i * 16 + Math.sin(t * 3 + i) * 0.8, 16, 0, 0)} stroke={INK} strokeWidth={2.5} fill="none" />
            </g>
          ))}
          <Tag x={130} y={244} size={12} fill="#FFE9B0">Straight: packs tight, solid</Tag>
        </Spot>
        <Spot id="unsaturated" label="Unsaturated fat" pick={pick} picked={picked} at={[350, 150, 70]}>
          <clipPath id="oil-box">
            <rect x={272} y={82} width={156} height={136} rx={14} />
          </clipPath>
          <rect x={270} y={80} width={160} height={140} rx={16} fill="#E4F3B5" stroke="#9CC23A" strokeWidth={4} />
          {Array.from({ length: 5 }, (_, i) => {
            const x = 285 + ((i * 37 + t * 20) % 70);
            const y = 100 + ((i * 53 + t * 14) % 100);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={5} fill="#58A6FF" />
                <path d={zig(x + 4, y, 10, 0.9, Math.sin(t + i) * 0.6)} stroke="#3F7A1F" strokeWidth={2.5} fill="none" clipPath="url(#oil-box)" />
              </g>
            );
          })}
          <Tag x={350} y={244} size={12} fill="#E4F3B5">Bendy: can’t stack, liquid</Tag>
        </Spot>
      </Layer>
      <Layer k={k[1]!}>
        {[
          { id: 'more-sat', foods: ['cheese', 'beef', 'pizza'], x: 120, fill: '#FFF3B0', label: 'More saturated' },
          { id: 'more-unsat', foods: ['avocado', 'almonds', 'salmon'], x: 360, fill: '#E4F3B5', label: 'Mostly unsaturated' },
        ].map((g) => (
          <Spot key={g.id} id={g.id} label={g.label} pick={pick} picked={picked}>
            <rect x={g.x - 100} y={60} width={200} height={210} rx={22} fill={g.fill} />
            {g.foods.map((f, i) => (
              <Food key={f} id={f} x={g.x + (i - 1) * 60} y={150 + Math.sin(t * 2 + i) * 5} s={62} />
            ))}
            <Tag x={g.x} y={250} size={12}>{g.label}</Tag>
          </Spot>
        ))}
      </Layer>
      <Layer k={k[2]!}>
        {[
          { id: 'almonds', x: 150, total: 0.95, sat: 0.07 },
          { id: 'cheese', x: 330, total: 0.62, sat: 0.36 },
        ].map((f) => (
          <Spot key={f.id} id={`b-${f.id}`} label={f.id} pick={pick} picked={picked}>
            <Food id={f.id} x={f.x} y={256} s={56} />
            <rect x={f.x - 40} y={220 - 160 * f.total * grow} width={80} height={160 * f.total * grow} rx={10} fill="#B6E36C" />
            <rect x={f.x - 40} y={220 - 160 * f.sat * grow} width={80} height={160 * f.sat * grow} rx={10} fill="#FF8A5B" />
          </Spot>
        ))}
        <Tag x={240} y={50} size={11} fill="#fff">Total fat in 100 grams</Tag>
        <Tag x={430} y={150} size={11} fill="#FF8A5B" color="#fff">Saturated</Tag>
        <Tag x={430} y={110} size={11} fill="#B6E36C">Other kinds</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- One potato, three ways */
function Potato({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const morph = Math.floor(t / 1.6) % 3;
  const q = loop(t, 3);
  const swap = Math.floor(t / 2.4) % 3;
  const fat = [0.04, 0.4, 0.95][swap]!;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="potato" label="Potato" pick={pick} picked={picked} at={[240, 120, 46]}>
          <Food id="potato" x={240} y={120} s={90} />
        </Spot>
        {['potato', 'french-fries', 'potato-chips'].map((f, i) => {
          const x = 100 + i * 140;
          return (
            <g key={f}>
              <path d={`M240 160 Q ${(240 + x) / 2} 180 ${x} 184`} stroke={INK} strokeWidth={3} strokeDasharray="5 6" strokeDashoffset={-t * 20} fill="none" opacity={morph === i ? 1 : 0.3} />
              <circle cx={x} cy={222} r={morph === i ? 44 : 38} fill="#fff" opacity={0.7} />
              <Food id={f} x={x} y={222} s={morph === i ? 72 : 60} />
              <Tag x={x} y={278} size={11} fill={morph === i ? '#FFE066' : '#fff'}>{['Baked', 'Fries', 'Chips'][i]!}</Tag>
            </g>
          );
        })}
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="fryer" label="Hot oil" pick={pick} picked={picked} at={[240, 200, 80]}>
          <rect x={120} y={150} width={240} height={110} rx={16} fill="#5E6A8C" />
          <rect x={130} y={160} width={220} height={60} fill="#F2C94C" opacity={0.9} />
          <g transform={`translate(240 ${190 + Math.sin(t * 3) * 3})`}>
            {[-40, -20, 0, 20, 40].map((dx, j) => (
              <rect key={dx} x={dx - 6} y={-22 + (j % 2) * 6} width={12} height={40} rx={4} transform={`rotate(${dx / 3})`} fill={`rgb(${Math.round(lerp(250, 232, q))},${Math.round(lerp(236, 170, q))},${Math.round(lerp(200, 60, q))})`} stroke="#B5762F" strokeWidth={1.5} />
            ))}
          </g>
        </Spot>
        {Array.from({ length: 5 }, (_, i) => {
          const b = loop(t, 1.2, i / 5);
          return <circle key={`w${i}`} cx={200 + i * 20} cy={lerp(186, 100, b)} r={5} fill="#7CC4FF" opacity={1 - b} />;
        })}
        {Array.from({ length: 4 }, (_, i) => {
          const b = loop(t, 1.5, i / 4);
          return <circle key={`o${i}`} cx={lerp(150 + i * 60, 200 + i * 25, b)} cy={lerp(214, 192, b)} r={4} fill="#E0A800" opacity={1 - b * 0.5} />;
        })}
        <Tag x={110} y={100} size={11} fill="#DDEBFF">Water bubbles out</Tag>
        <Tag x={390} y={110} size={11} fill="#FFE9B0">Oil soaks in</Tag>
        {[0, 1, 2].map((i) => (
          <Grain key={i} x={300 + i * 14} y={lerp(60, 170, loop(t, 1.3, i / 3))} />
        ))}
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="scale" label="Balance scale" pick={pick} picked={picked} at={[240, 150, 60]}>
          <rect x={232} y={110} width={16} height={130} fill="#94A0C2" />
          <rect x={190} y={236} width={100} height={14} rx={7} fill="#5E6A8C" />
          <line x1={130} y1={110} x2={350} y2={110} stroke="#5E6A8C" strokeWidth={8} strokeLinecap="round" />
          <path d="M130 110 l-30 50 h60 z M350 110 l-30 50 h60 z" fill="none" stroke="#94A0C2" strokeWidth={2} />
          <ellipse cx={130} cy={162} rx={40} ry={8} fill="#C9D3E6" />
          <ellipse cx={350} cy={162} rx={40} ry={8} fill="#C9D3E6" />
          <Food id={['potato', 'french-fries', 'potato-chips'][swap]!} x={130} y={140} s={50} />
          <rect x={330} y={130} width={40} height={30} rx={4} fill="#5E6A8C" />
          <text x={350} y={150} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">100 g</text>
        </Spot>
        <Bar x={410} y={90} w={40} h={160} k={fat * ease(clamp((t % 2.4) / 0.8))} fill="#E0A800" />
        <Tag x={430} y={270} size={11} fill="#FFE9B0">Fat</Tag>
        <Tag x={150} y={60} size={12} fill="#fff">Same amount of each: fair!</Tag>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Fruit or juice? */
function Juice({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const press = wave(t, 1.6);
  const fill = loop(t, 4);
  const curve = loop(t, 4);
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="press" label="Juicer" pick={pick} picked={picked} at={[180, 130, 60]}>
          <rect x={120} y={60 + press * 30} width={120} height={20} rx={8} fill="#94A0C2" />
          <rect x={174} y={30} width={12} height={34 + press * 30} fill="#5E6A8C" />
          <Food id="orange" x={180} y={130 + press * 10} s={lerp(80, 56, press)} />
          <path d="M120 170 h120 l-30 30 h-60 z" fill="#C9D3E6" stroke="#94A0C2" strokeWidth={3} />
          {/* pulp and peel stay behind */}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${140 + i * 22} 182 q 6 -8 12 0`} stroke="#3FB950" strokeWidth={3} fill="none" />
          ))}
        </Spot>
        <path d={`M180 200 v ${30 + press * 10}`} stroke="#FFA726" strokeWidth={6} strokeLinecap="round" />
        <Spot id="glass" label="Juice" pick={pick} picked={picked} at={[180, 260, 30]}>
          <path d="M155 230 h50 l-6 60 h-38 z" fill="#fff" stroke="#9AA6C4" strokeWidth={3} />
          <path d={`M${lerp(160, 157, fill)} ${lerp(288, 238, fill)} h${lerp(40, 46, fill)} l${lerp(-1, -5, fill)} ${lerp(0, 50, fill)} h${-lerp(38, 38, fill)} z`} fill="#FFA726" />
        </Spot>
        <Tag x={370} y={120} size={12} fill="#D6F5DC">Fiber stays behind</Tag>
        <Tag x={370} y={250} size={12} fill="#FFE9B0">Juice goes in the glass</Tag>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="whole" label="Whole orange" pick={pick} picked={picked} at={[120, 150, 50]}>
          <Food id="orange" x={120} y={150} s={100} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${70 + i * 18} 222 q 6 ${-8 - wave(t, 1.5, i / 6) * 6} 12 0`} stroke="#3FB950" strokeWidth={4} fill="none" strokeLinecap="round" />
          ))}
          <Tag x={120} y={258} size={12} fill="#D6F5DC">About 3 g fiber</Tag>
        </Spot>
        <Spot id="cup" label="Cup of juice" pick={pick} picked={picked} at={[360, 170, 50]}>
          <Food id="orange-juice" x={360} y={160} s={100} />
          <path d="M350 222 q 6 -8 12 0" stroke="#3FB950" strokeWidth={4} fill="none" strokeLinecap="round" />
          <Tag x={360} y={258} size={12} fill="#FFE9B0">About ½ g fiber</Tag>
        </Spot>
        {[0, 1, 2].map((i) => {
          const q = loop(t, 3, i / 3);
          return <Food key={i} id="orange" x={lerp(220, 340, q)} y={lerp(70, 140, q) - Math.sin(q * Math.PI) * 30} s={lerp(34, 16, q)} opacity={1 - q * 0.6} />;
        })}
        <Tag x={260} y={52} size={11} fill="#fff">2 or 3 oranges make one cup</Tag>
      </Layer>
      <Layer k={k[2]!}>
        <Spot id="graph" label="Sugar in blood" pick={pick} picked={picked} at={[300, 160, 80]}>
          <rect x={160} y={60} width={300} height={200} rx={14} fill="#fff" stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
          <line x1={180} y1={240} x2={440} y2={240} stroke={INK} strokeWidth={2} />
          <line x1={180} y1={240} x2={180} y2={80} stroke={INK} strokeWidth={2} />
          <path d={Array.from({ length: 1 + Math.round(40 * Math.min(1, curve * 1.4)) }, (_, i) => { const x = i / 40; const y = Math.exp(-((x - 0.25) ** 2) / 0.008) * 0.85; return `${i ? 'L' : 'M'}${180 + x * 260} ${240 - y * 150}`; }).join(' ')} stroke="#FFA726" strokeWidth={4} fill="none" />
          <path d={Array.from({ length: 1 + Math.round(40 * Math.min(1, curve * 1.4)) }, (_, i) => { const x = i / 40; const y = Math.exp(-((x - 0.45) ** 2) / 0.04) * 0.45; return `${i ? 'L' : 'M'}${180 + x * 260} ${240 - y * 150}`; }).join(' ')} stroke="#3FB950" strokeWidth={4} fill="none" />
          <Tag x={300} y={78} size={10} fill="#FFE9B0">Juice: fast</Tag>
          <Tag x={400} y={170} size={10} fill="#D6F5DC">Orange: slow</Tag>
        </Spot>
        <Name x={310} y={278}>Sugar in your blood</Name>
        <Name x={84} y={274}>Fiber net</Name>
        {/* fiber net slows sugar */}
        <Spot id="net" label="Fiber net" pick={pick} picked={picked} at={[80, 160, 50]}>
          <Food id="orange" x={80} y={110} s={60} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={40 + i * 40} y1={150} x2={60 + i * 40} y2={210} stroke="#3FB950" strokeWidth={3} />
          ))}
          {[0, 1, 2].map((i) => (
            <line key={`h${i}`} x1={36} y1={160 + i * 22} x2={130} y2={160 + i * 22} stroke="#3FB950" strokeWidth={3} />
          ))}
          {[0, 1, 2].map((i) => (
            <Bead key={i} x={60 + i * 22} y={lerp(150, 250, loop(t, 3, i / 3))} r={6} />
          ))}
        </Spot>
      </Layer>
    </g>
  );
}

/* ---------------------------------------------------------------- Yogurt mystery */
const Bacterium = ({ x, y, t, i }: { x: number; y: number; t: number; i: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 30})`}>
    <rect x={-10} y={-5} width={20} height={10} rx={5} fill="#7FD4C1" stroke="#2BA38C" strokeWidth={1.5} />
    <circle cx={4} cy={-1} r={1.4} fill={INK} />
  </g>
);
function Yogurt({ step, t, pick, picked }: SceneProps) {
  const k = useSteps(step, t, 3);
  const thick = ease(clamp(loop(t, 5) * 1.4));
  const look = Math.floor(t / 2) % 2;
  return (
    <g>
      <Layer k={k[0]!}>
        <Spot id="jar" label="Milk turning into yogurt" pick={pick} picked={picked} at={[170, 160, 70]}>
          <path d="M100 80 h140 v170 a20 20 0 0 1 -20 20 h-100 a20 20 0 0 1 -20 -20 z" fill="#fff" stroke="#9AA6C4" strokeWidth={4} />
          <path d={`M104 ${110 - thick * 6} q 33 ${thick * -10 + Math.sin(t * 2) * (1 - thick) * 6} 66 0 t 66 0 V266 H104 z`} fill={thick > 0.5 ? '#FFF8EE' : '#F4F8FF'} />
          {Array.from({ length: 7 }, (_, i) => (
            <Bacterium key={i} x={130 + ((i * 31 + t * 12 * (1 - thick)) % 80)} y={150 + ((i * 47) % 100)} t={t} i={i} />
          ))}
          <Tag x={170} y={60} size={12} fill={thick > 0.5 ? '#FFE9B0' : '#DDEBFF'}>{thick > 0.5 ? 'Yogurt: thick and tangy' : 'Milk + helpful bacteria'}</Tag>
        </Spot>
        <Spot id="flavored" label="Flavored yogurt" pick={pick} picked={picked} at={[370, 170, 60]}>
          <Food id="fruit-yogurt" x={370} y={180} s={100} />
          <Cube x={350} y={110} s={18} />
          <Cube x={390} y={lerp(70, 110, wave(t, 1.6))} s={18} opacity={0.9} />
          <Tag x={370} y={250} size={11}>Some have added sugar</Tag>
        </Spot>
      </Layer>
      <Layer k={k[1]!}>
        <Spot id="small" label="Small cup" pick={pick} picked={picked} at={[130, 170, 50]}>
          <Food id="fruit-yogurt" x={130} y={170} s={80} />
          <Tag x={130} y={240} size={11}>Small cup, fruit</Tag>
        </Spot>
        <Spot id="big" label="Big bowl" pick={pick} picked={picked} at={[350, 170, 60]}>
          <Food id="yogurt" x={350} y={170} s={116} />
          <Tag x={350} y={250} size={11}>Big bowl, plain</Tag>
        </Spot>
        <text x={240} y={180} textAnchor="middle" fontSize={64} fontWeight={800} fill={INK} opacity={0.75 + 0.25 * wave(t, 1.2)} transform={`rotate(${Math.sin(t * 2) * 8} 240 160)`}>
          ?
        </text>
        <g transform={`translate(${look ? 330 : 110} 90)`}>
          <rect x={-46} y={-20} width={92} height={40} rx={8} fill="#fff" stroke={INK} strokeWidth={2} />
          <text y={-3} textAnchor="middle" fontSize={10} fontWeight={800} fill={INK}>Sugar per 100 g</text>
          <text y={13} textAnchor="middle" fontSize={10} fontWeight={800} fill={INK}>× serving size</text>
        </g>
      </Layer>
      <Layer k={k[2]!}>
        {[
          { id: 'cup2', food: 'fruit-yogurt', x: 130, cubes: 5, label: 'Sweeter spoonfuls' },
          { id: 'bowl2', food: 'yogurt', x: 350, cubes: 3, label: 'Bigger, less sweet' },
        ].map((g, gi) => (
          <Spot key={g.id} id={g.id} label={g.label} pick={pick} picked={picked}>
            <Food id={g.food} x={g.x} y={206} s={gi ? 100 : 70} />
            {Array.from({ length: g.cubes }, (_, i) => (
              <Cube key={i} x={g.x - 30 + (i % 3) * 30} y={128 - Math.floor(i / 3) * 30} s={24} opacity={ease(clamp(loop(t, 6) * 5 - i * 0.5))} />
            ))}
            <Tag x={g.x} y={268} size={12}>{g.label}</Tag>
          </Spot>
        ))}
        <Tag x={240} y={56} size={13} fill="#FFE066" opacity={ease(clamp(loop(t, 6) * 5 - 2.6))}>Case cracked!</Tag>
      </Layer>
    </g>
  );
}

export const U4: Record<string, LiveScene> = {
  'detect-sugar': {
    Scene: Sugar,
    tips: {
      fruit: { name: 'Fruit', text: 'Fruit’s natural sugar comes with fiber, vitamin C and water.' },
      milk: { name: 'Milk', text: 'Milk’s natural sugar comes with calcium, protein and vitamin D.' },
      spoon: { name: 'Added sugar', text: 'Added sugar is stirred in while a drink or food is made.' },
      soda: { name: 'Soda', text: 'Soda’s sugar is all added, with no team of nutrients.' },
      can: { name: 'Can of cola', text: 'One can has about 37 grams of sugar.' },
      cubes: { name: 'Teaspoons', text: 'That’s about nine teaspoons of sugar!' },
      'd-water': { name: 'Water', text: 'Zero sugar: the best everyday drink.' },
      'd-milk': { name: 'Milk', text: 'Milk has natural sugar, plus calcium and protein.' },
      'd-orange-juice': { name: 'Orange juice', text: '100 percent juice has natural sugar but little fiber.' },
      'd-chocolate-milk': { name: 'Chocolate milk', text: 'Chocolate milk has milk’s natural sugar plus added sugar.' },
      'd-cola': { name: 'Cola', text: 'Cola has lots of added sugar.' },
    },
  },
  'detect-salt': {
    Scene: Salt,
    tips: {
      atoms: { name: 'Salt', text: 'Salt is sodium and chloride stuck together.' },
      nerve: { name: 'Nerve', text: 'Sodium helps your nerves send messages.' },
      muscle: { name: 'Muscle', text: 'Sodium helps your muscles move.' },
      shaker: { name: 'Salt shaker', text: 'Only a little of our salt comes from the shaker.' },
      hidden: { name: 'Hidden salt', text: 'Most salt is added to foods like pretzels, chips, pizza and bread while they are made.' },
      potato: { name: 'Plain potato', text: 'A plain potato has almost no sodium.' },
      'french-fries': { name: 'Fries', text: 'Fries usually get lots of salt added.' },
      'potato-chips': { name: 'Chips', text: 'Chips usually get lots of salt added.' },
    },
  },
  'detect-fats': {
    Scene: Fats,
    tips: {
      saturated: { name: 'Saturated fat', text: 'Straight molecules stack tightly, so the fat is solid, like butter.' },
      unsaturated: { name: 'Unsaturated fat', text: 'Bendy molecules can’t stack, so the fat stays liquid, like olive oil.' },
      'more-sat': { name: 'More saturated', text: 'Cheese, beef and pizza have more saturated fat.' },
      'more-unsat': { name: 'Mostly unsaturated', text: 'Avocados, nuts and fish have mostly unsaturated fat.' },
      'b-almonds': { name: 'Almonds', text: 'Lots of fat in total, but only a little saturated fat.' },
      'b-cheese': { name: 'Cheese', text: 'Less fat in total than almonds, but much more saturated fat.' },
    },
  },
  'detect-potato': {
    Scene: Potato,
    tips: {
      potato: { name: 'Potato', text: 'One potato can become three very different foods.' },
      fryer: { name: 'Hot oil', text: 'Frying pushes water out and lets oil soak in.' },
      scale: { name: 'Balance scale', text: 'Comparing 100 grams of each food is a fair test.' },
    },
  },
  'detect-juice': {
    Scene: Juice,
    tips: {
      press: { name: 'Juicer', text: 'Squeezing leaves the pulp and peel, with most of the fiber, behind.' },
      glass: { name: 'Juice', text: 'The juice has the sugar and vitamin C, but little fiber.' },
      whole: { name: 'Whole orange', text: 'A whole orange has about 3 grams of fiber.' },
      cup: { name: 'Cup of juice', text: 'A cup of juice has about half a gram of fiber.' },
      graph: { name: 'Sugar in blood', text: 'Juice’s sugar arrives fast. The whole orange’s sugar arrives bit by bit.' },
      net: { name: 'Fiber net', text: 'Fiber slows things down, so sugar reaches your blood slowly.' },
    },
  },
  'detect-yogurt': {
    Scene: Yogurt,
    tips: {
      jar: { name: 'Milk to yogurt', text: 'Helpful bacteria turn milk thick and tangy.' },
      flavored: { name: 'Flavored yogurt', text: 'Many flavored yogurts have added sugar.' },
      small: { name: 'Small cup', text: 'A small cup of fruit yogurt.' },
      big: { name: 'Big bowl', text: 'A big bowl of plain yogurt.' },
      cup2: { name: 'Fruit yogurt', text: 'Each spoonful is sweeter, so even a small cup adds up.' },
      bowl2: { name: 'Plain yogurt', text: 'Plain yogurt has only milk’s natural sugar, so a bigger bowl can still have less.' },
    },
  },
};
