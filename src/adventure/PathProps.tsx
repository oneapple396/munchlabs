import { useId } from 'react';

/**
 * Large illustrated props that stand beside the Adventure path. Each one belongs to the lesson next to it, so the
 * path reads as a walk through the subject (an orchard by "Why do we eat?", a windmill and wheat by the carb
 * lessons, a hen house by protein, a well by water...). All are drawn on one 200 × 180 stage with the same light
 * (from the upper left), the same ground shadow and gentle, optional motion (off under reduced motion).
 */
export type PropId =
  | 'orchard'
  | 'orange-tree'
  | 'avocado-tree'
  | 'windmill'
  | 'henhouse'
  | 'garden-carrot'
  | 'garden-greens'
  | 'garden-potato'
  | 'crate'
  | 'goal'
  | 'well'
  | 'cookpot'
  | 'label'
  | 'magnifier'
  | 'dairy'
  | 'globe'
  | 'picnic';

/** Which prop stands beside which lesson. Lessons not listed (challenges) get none, so the trail can breathe. */
export const LESSON_PROPS: Record<string, PropId> = {
  'fuel-why-eat': 'orchard',
  'fuel-journey': 'picnic',
  'fuel-groups': 'crate',
  'fuel-calories': 'goal',
  'fuel-processed': 'label',
  'fuel-carbs': 'windmill',
  'fuel-building': 'henhouse',
  'fuel-jobs': 'garden-carrot',
  'fuel-detective': 'magnifier',
  'fuel-meal': 'cookpot',
  'move-muscles': 'goal',
  'move-protein': 'henhouse',
  'move-carbs': 'windmill',
  'move-fiber': 'garden-greens',
  'move-fats': 'avocado-tree',
  'move-snack': 'dairy',
  'color-team': 'crate',
  'color-calcium': 'dairy',
  'color-iron': 'garden-greens',
  'color-c': 'orange-tree',
  'color-a': 'garden-carrot',
  'color-water': 'well',
  'detect-sugar': 'label',
  'detect-salt': 'magnifier',
  'detect-fats': 'dairy',
  'detect-potato': 'garden-potato',
  'detect-juice': 'orange-tree',
  'detect-yogurt': 'magnifier',
  'explore-senses': 'picnic',
  'explore-texture': 'crate',
  'explore-cooking': 'cookpot',
  'explore-origin': 'henhouse',
  'explore-many': 'windmill',
  'explore-world': 'globe',
  'meal-label': 'label',
  'meal-serving': 'dairy',
  'meal-dv': 'magnifier',
  'meal-plate': 'picnic',
  'meal-recipe': 'cookpot',
  'meal-needs': 'crate',
};

const SHADOW = 'rgb(120 78 20 / 0.18)';

function Ground({ rx = 74 }: { rx?: number }) {
  return <ellipse cx="100" cy="168" rx={rx} ry="9" fill={SHADOW} />;
}

/** A shiny round fruit with a highlight and a stem. */
function Fruit({ x, y, r, c, d, stem = true }: { x: number; y: number; r: number; c: string; d: string; stem?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={d} />
      <circle cx={x - r * 0.12} cy={y - r * 0.12} r={r * 0.86} fill={c} />
      <ellipse cx={x - r * 0.38} cy={y - r * 0.4} rx={r * 0.26} ry={r * 0.16} fill="#fff" opacity="0.55" transform={`rotate(-35 ${x - r * 0.38} ${y - r * 0.4})`} />
      {stem && <path d={`M${x} ${y - r * 0.8} q1 ${-r * 0.5} ${r * 0.35} ${-r * 0.7}`} stroke="#6b4423" strokeWidth={Math.max(1.2, r * 0.18)} fill="none" strokeLinecap="round" />}
    </g>
  );
}

function FruitTree({ k, fruit }: { k: string; fruit: 'apple' | 'orange' | 'avocado' }) {
  const fc = { apple: ['#ef4b3f', '#b82a22'], orange: ['#ffa024', '#d26f08'], avocado: ['#6f9a2e', '#46691a'] }[fruit];
  const spots: [number, number][] = [
    [64, 78], [92, 56], [126, 66], [142, 98], [108, 92], [76, 108], [124, 118], [52, 100], [100, 120],
  ];
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}t`} x1="0" x2="1">
          <stop offset="0" stopColor="#a8703c" />
          <stop offset="1" stopColor="#6a3f1d" />
        </linearGradient>
        <radialGradient id={`${k}c`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9bd65a" />
          <stop offset="0.6" stopColor="#5fae32" />
          <stop offset="1" stopColor="#3d8424" />
        </radialGradient>
      </defs>
      <Ground rx={64} />
      <path d="M90 168 C93 146 92 126 86 106 L96 104 C100 92 104 92 106 104 L114 106 C108 126 107 146 110 168 Z" fill={`url(#${k}t)`} />
      <path d="M97 140 C99 130 100 122 98 112 M104 152 C106 140 107 130 106 120" stroke="#5a3417" strokeWidth="1.6" fill="none" opacity="0.5" />
      <g className="prop-sway" style={{ transformOrigin: '100px 150px' }}>
        <circle cx="64" cy="96" r="34" fill="#3d8424" />
        <circle cx="138" cy="94" r="36" fill="#3d8424" />
        <circle cx="100" cy="60" r="44" fill={`url(#${k}c)`} />
        <circle cx="66" cy="86" r="32" fill={`url(#${k}c)`} />
        <circle cx="136" cy="84" r="34" fill={`url(#${k}c)`} />
        <circle cx="100" cy="104" r="36" fill={`url(#${k}c)`} />
        <path d="M72 58 q10 -14 26 -16 M118 46 q12 2 18 14 M52 82 q2 -10 10 -14" stroke="#c4ec8e" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
        {spots.map(([x, y], i) =>
          fruit === 'avocado' ? (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="6.5" ry="8.5" fill={fc[1]} />
              <ellipse cx={x - 1} cy={y - 1} rx="5.5" ry="7.5" fill={fc[0]} />
              <ellipse cx={x - 2.5} cy={y - 3.5} rx="1.6" ry="2.4" fill="#fff" opacity="0.45" />
            </g>
          ) : (
            <Fruit key={i} x={x} y={y} r={fruit === 'orange' ? 7.5 : 7} c={fc[0]!} d={fc[1]!} stem={fruit === 'apple'} />
          ),
        )}
      </g>
      {/* A basket of picked fruit at the foot of the tree */}
      <g>
        <path d="M128 148 h50 l-6 22 h-38 Z" fill="#c98a43" />
        <path d="M128 148 h50 l-2 6 h-46 Z" fill="#a86d2e" />
        <path d="M134 156 h40 M136 162 h36" stroke="#a86d2e" strokeWidth="1.6" />
        <path d="M140 150 v18 M150 150 v19 M160 150 v19 M170 150 v18" stroke="#e0a965" strokeWidth="1.2" opacity="0.8" />
        <Fruit x={140} y={145} r={7} c={fc[0]!} d={fc[1]!} stem={false} />
        <Fruit x={153} y={142} r={7.5} c={fc[0]!} d={fc[1]!} stem={false} />
        <Fruit x={166} y={145} r={7} c={fc[0]!} d={fc[1]!} stem={false} />
      </g>
    </svg>
  );
}

function Windmill({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}w`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff3da" />
          <stop offset="0.55" stopColor="#f3dcae" />
          <stop offset="1" stopColor="#d9b47a" />
        </linearGradient>
        <linearGradient id={`${k}r`} x1="0" x2="1">
          <stop offset="0" stopColor="#e2563f" />
          <stop offset="1" stopColor="#a8331f" />
        </linearGradient>
      </defs>
      <Ground rx={70} />
      {/* Tower */}
      <path d="M78 168 L86 74 H120 L128 168 Z" fill={`url(#${k}w)`} />
      <path d="M86 74 H120 L121 84 H85 Z" fill="#d9b47a" />
      <path d="M80 140 H126 M82 112 H124" stroke="#d2a86c" strokeWidth="1.5" />
      <path d="M96 168 v-22 a7 7 0 0 1 14 0 v22 Z" fill="#7b4a22" />
      <circle cx="106" cy="158" r="1.2" fill="#f5c560" />
      <rect x="97" y="96" width="12" height="13" rx="6" fill="#5c8fb8" stroke="#7b4a22" strokeWidth="2" />
      {/* Cap */}
      <path d="M80 76 L103 46 L126 76 Z" fill={`url(#${k}r)`} />
      <path d="M103 46 L126 76 H112 Z" fill="#8e2a18" opacity="0.35" />
      {/* Sails (turn slowly) */}
      <g className="prop-spin" style={{ transformOrigin: '103px 64px' }}>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a} 103 64)`}>
            <rect x="100.5" y="8" width="5" height="56" rx="2" fill="#7b4a22" />
            <rect x="106" y="12" width="15" height="44" rx="2" fill="#fffaf0" stroke="#b68650" strokeWidth="1.5" />
            <path d="M106 23 h15 M106 34 h15 M106 45 h15 M113.5 12 v44" stroke="#d2a86c" strokeWidth="1" />
          </g>
        ))}
        <circle cx="103" cy="64" r="6" fill="#5b3415" />
        <circle cx="102" cy="63" r="2" fill="#c98a43" />
      </g>
      {/* Wheat sheaf and a sack of flour */}
      <g>
        {[-12, -6, 0, 6, 12].map((dx, i) => (
          <g key={i}>
            <path d={`M${42 + dx * 0.4} 168 Q${42 + dx * 0.8} 140 ${42 + dx} 118`} stroke="#c9952c" strokeWidth="2" fill="none" />
            <ellipse cx={42 + dx} cy={113} rx="3.5" ry="9" fill="#f2bd45" transform={`rotate(${dx} ${42 + dx} 113)`} />
            <path d={`M${42 + dx} 106 v-8`} stroke="#e0a630" strokeWidth="1" />
          </g>
        ))}
        <rect x="33" y="142" width="18" height="5" rx="2" fill="#a86d2e" />
      </g>
      <g>
        <path d="M140 168 C136 150 140 136 150 132 L170 132 C180 136 184 150 180 168 Z" fill="#fbf1de" />
        <path d="M150 132 q10 -8 20 0" stroke="#d9c095" strokeWidth="3" fill="none" />
        <path d="M168 136 C176 144 178 156 176 168 H180 C184 150 180 136 170 132 Z" fill="#e5cfa6" />
        <ellipse cx="160" cy="152" rx="8" ry="6" fill="none" stroke="#e2563f" strokeWidth="2" />
        <path d="M156 152 h8" stroke="#e2563f" strokeWidth="2" />
      </g>
    </svg>
  );
}

function HenHouse({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}h`} x1="0" x2="1">
          <stop offset="0" stopColor="#e6533e" />
          <stop offset="1" stopColor="#b33522" />
        </linearGradient>
        <radialGradient id={`${k}b`} cx="0.35" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#f1dcb6" />
        </radialGradient>
      </defs>
      <Ground rx={78} />
      {/* Coop on legs */}
      <rect x="44" y="132" width="6" height="36" fill="#7b4a22" />
      <rect x="112" y="132" width="6" height="36" fill="#5b3415" />
      <rect x="40" y="76" width="82" height="60" rx="3" fill={`url(#${k}h)`} />
      <path d="M40 92 H122 M40 108 H122 M40 124 H122" stroke="#9a2c1b" strokeWidth="1.4" opacity="0.55" />
      <path d="M32 80 L81 42 L130 80 Z" fill="#7b4a22" />
      <path d="M38 78 L81 46 L124 78 Z" fill="#a86d2e" />
      <path d="M52 68 H110 M64 58 H98" stroke="#7b4a22" strokeWidth="1.5" opacity="0.6" />
      <path d="M68 136 v-24 a13 13 0 0 1 26 0 v24 Z" fill="#4a2a10" />
      <path d="M94 136 L128 166" stroke="#a86d2e" strokeWidth="7" strokeLinecap="round" />
      <path d="M100 141 l5 -4 M108 148 l5 -4 M116 155 l5 -4" stroke="#7b4a22" strokeWidth="1.5" />
      <circle cx="81" cy="62" r="6" fill="#ffe08a" stroke="#7b4a22" strokeWidth="2" />
      {/* Nest of eggs */}
      <ellipse cx="60" cy="160" rx="22" ry="8" fill="#d9a441" />
      <path d="M40 158 q20 10 40 0" stroke="#b9822a" strokeWidth="2" fill="none" />
      <ellipse cx="52" cy="153" rx="7" ry="9" fill="#fffaf0" />
      <ellipse cx="64" cy="152" rx="7" ry="9" fill="#f3d7b0" />
      <ellipse cx="58" cy="156" rx="7" ry="8" fill="#fff5e4" />
      <ellipse cx="55" cy="151" rx="2" ry="3" fill="#fff" />
      <path d="M38 160 l6 -4 M78 160 l-5 -5 M44 164 l4 -6" stroke="#f2c25a" strokeWidth="1.5" />
      {/* Hen (pecks) */}
      <g className="prop-peck" style={{ transformOrigin: '158px 160px' }}>
        <path d="M134 150 C130 128 150 118 166 124 C176 112 186 116 186 128 C186 150 172 164 152 164 C142 164 136 158 134 150 Z" fill={`url(#${k}b)`} />
        <path d="M140 140 C150 134 160 140 162 150 C152 154 144 150 140 140 Z" fill="#ecd1a1" />
        <path d="M130 146 C124 136 126 128 134 130 C130 136 132 142 134 148 Z" fill="#f1dcb6" />
        <path d="M176 112 q3 -6 6 -1 q3 -6 6 0 q2 4 -2 7 h-9 Z" fill="#e5392a" />
        <path d="M186 127 l9 3 -9 3 Z" fill="#f5a524" />
        <path d="M182 134 q3 6 0 9 q-4 -2 -2 -9 Z" fill="#e5392a" />
        <circle cx="180" cy="124" r="2.2" fill="#2b2014" />
        <circle cx="180.7" cy="123.3" r="0.7" fill="#fff" />
        <path d="M150 164 v6 l-4 2 M158 164 v6 l4 2" stroke="#e59a2a" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Garden({ k, crop }: { k: string; crop: 'carrot' | 'greens' | 'potato' }) {
  const plants = [44, 70, 96, 122];
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4c2a" />
          <stop offset="1" stopColor="#5a3418" />
        </linearGradient>
        <linearGradient id={`${k}p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d49553" />
          <stop offset="1" stopColor="#a86d2e" />
        </linearGradient>
        <linearGradient id={`${k}m`} x1="0" x2="1">
          <stop offset="0" stopColor="#5cc2cf" />
          <stop offset="1" stopColor="#2b8b98" />
        </linearGradient>
      </defs>
      <Ground rx={80} />
      {/* Raised bed: soil top, plank front */}
      <path d="M22 118 L36 100 H146 L160 118 Z" fill={`url(#${k}s)`} />
      <path d="M30 112 h120 M40 106 h100" stroke="#4a2a10" strokeWidth="1" opacity="0.5" strokeDasharray="3 6" />
      {plants.map((x, i) => (
        <g key={i} className={i % 2 ? 'prop-sway' : 'prop-sway prop-sway-b'} style={{ transformOrigin: `${x + 6}px 112px` }}>
          {crop === 'carrot' && (
            <>
              <path d={`M${x + 6} 110 q-10 -18 -6 -34 M${x + 6} 110 q0 -22 4 -38 M${x + 6} 110 q10 -16 14 -30`} stroke="#4f9a2a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d={`M${x} 76 q-6 -4 -3 -9 M${x + 10} 72 q2 -7 7 -6 M${x + 20} 80 q6 -5 9 -1`} stroke="#7cc242" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d={`M${x - 2} 112 Q${x + 6} 104 ${x + 14} 112 L${x + 8} 124 Q${x + 6} 126 ${x + 4} 124 Z`} fill="#f2872c" />
              <path d={`M${x + 1} 114 h6 M${x + 3} 118 h5`} stroke="#c9601a" strokeWidth="1.2" />
            </>
          )}
          {crop === 'greens' && (
            <>
              <path d={`M${x + 6} 112 C${x - 14} 104 ${x - 12} 80 ${x + 2} 82 C${x + 4} 94 ${x + 6} 104 ${x + 6} 112 Z`} fill="#3f8f2a" />
              <path d={`M${x + 6} 112 C${x + 26} 104 ${x + 24} 80 ${x + 10} 82 C${x + 8} 94 ${x + 6} 104 ${x + 6} 112 Z`} fill="#4fa534" />
              <path d={`M${x + 6} 112 C${x - 4} 96 ${x} 70 ${x + 6} 66 C${x + 12} 70 ${x + 16} 96 ${x + 6} 112 Z`} fill="#6cbf44" />
              <path d={`M${x + 6} 110 V72 M${x + 6} 96 l-5 -6 M${x + 6} 88 l5 -6`} stroke="#bfe79a" strokeWidth="1.3" fill="none" />
            </>
          )}
          {crop === 'potato' && (
            <>
              <path d={`M${x + 6} 112 V86`} stroke="#4f9a2a" strokeWidth="2.5" />
              {([[-8, 90], [16, 92], [-4, 80], [14, 78], [4, 72]] as const).map(([dx, y], j) => (
                <ellipse key={j} cx={x + 6 + dx * 0.7} cy={y} rx="7" ry="4.5" fill={j % 2 ? '#5fae32' : '#4f9a2a'} transform={`rotate(${dx * 2} ${x + 6 + dx * 0.7} ${y})`} />
              ))}
              <circle cx={x + 7} cy={74} r="2.6" fill="#fff" />
              <circle cx={x + 7} cy={74} r="1" fill="#f5c542" />
            </>
          )}
        </g>
      ))}
      {crop === 'potato' && (
        <g>
          <ellipse cx="164" cy="160" rx="11" ry="8" fill="#c99556" />
          <ellipse cx="180" cy="163" rx="9" ry="7" fill="#b9833f" />
          <ellipse cx="161" cy="157" rx="4" ry="2" fill="#e8c18c" />
          <circle cx="167" cy="161" r="1" fill="#8a5a24" />
          <circle cx="178" cy="164" r="1" fill="#7a4a1a" />
        </g>
      )}
      <path d="M22 118 H160 V150 H22 Z" fill={`url(#${k}p)`} />
      <path d="M22 129 H160 M22 140 H160" stroke="#a86d2e" strokeWidth="1.6" />
      <path d="M60 118 v11 M110 129 v11 M80 140 v10 M140 118 v11" stroke="#8e5a24" strokeWidth="1.2" />
      <path d="M160 118 L174 100 V132 L160 150 Z" fill="#8e5a24" />
      <rect x="20" y="116" width="6" height="36" rx="2" fill="#8e5a24" />
      {/* Watering can, with drops */}
      {crop !== 'potato' && (
        <g>
          <path d="M150 168 V144 C150 138 178 138 178 144 V168 Z" fill={`url(#${k}m)`} />
          <ellipse cx="164" cy="144" rx="14" ry="4" fill="#82d6e0" />
          <path d="M150 150 L134 136" stroke="#2b8b98" strokeWidth="5" strokeLinecap="round" />
          <path d="M128 131 l8 -3 2 8 Z" fill="#2b8b98" />
          <path d="M178 148 C190 148 190 162 178 162" stroke="#2b8b98" strokeWidth="4" fill="none" />
          <path d="M154 150 v12" stroke="#a6e6ee" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <g className="prop-drip">
            <path d="M126 140 q-2 4 0 5 q2 -1 0 -5 Z" fill="#5cc2cf" />
            <path d="M122 134 q-2 4 0 5 q2 -1 0 -5 Z" fill="#5cc2cf" />
          </g>
        </g>
      )}
    </svg>
  );
}

function Crate({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dca361" />
          <stop offset="1" stopColor="#b47a3a" />
        </linearGradient>
      </defs>
      <Ground rx={80} />
      {/* Back rim */}
      <path d="M34 100 L50 86 H160 L172 100 Z" fill="#8e5a24" />
      {/* Produce heap, one from each food group */}
      <g>
        {/* Bread loaf (grains) */}
        <path d="M54 102 C50 80 70 70 84 76 C96 68 112 76 108 100 Z" fill="#d98b3a" />
        <path d="M62 84 l6 10 M76 78 l5 12 M90 76 l4 12" stroke="#f3c27a" strokeWidth="3" strokeLinecap="round" />
        {/* Broccoli (vegetables) */}
        <path d="M118 102 L122 82 H130 L132 102 Z" fill="#8fc45a" />
        <circle cx="114" cy="74" r="11" fill="#3e8a2a" />
        <circle cx="128" cy="66" r="13" fill="#4f9f34" />
        <circle cx="140" cy="76" r="11" fill="#3e8a2a" />
        <circle cx="126" cy="62" r="4" fill="#7cc242" />
        <circle cx="116" cy="70" r="3" fill="#6cb43c" />
        {/* Milk carton (dairy) */}
        <path d="M140 102 V66 L148 56 H164 L170 66 V102 Z" fill="#fbf6ec" />
        <path d="M148 56 L156 66 H140 Z M156 66 H170 V102 H156 Z" fill="#e9dcc4" />
        <rect x="142" y="76" width="12" height="12" rx="2" fill="#3989db" />
        <path d="M144 82 q4 -5 8 0" stroke="#fff" strokeWidth="1.5" fill="none" />
        {/* Banana (fruit) */}
        <path d="M60 102 C70 112 96 112 108 96 C100 104 74 104 64 96 Z" fill="#f7cf3a" />
        <path d="M60 102 l-3 -3" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
        {/* Fish (protein) */}
        <path d="M84 104 C94 92 116 92 124 104 C116 112 94 112 84 104 Z" fill="#7fb2d8" />
        <path d="M124 104 l10 -7 v14 Z" fill="#5c92bd" />
        <circle cx="92" cy="102" r="1.8" fill="#1f2a3a" />
        <path d="M100 98 q4 6 0 12" stroke="#b9d6ee" strokeWidth="1.5" fill="none" />
      </g>
      <Fruit x={44} y={96} r={10} c="#ef4b3f" d="#b82a22" />
      <Fruit x={170} y={98} r={9} c="#f7a11f" d="#cf6f08" stem={false} />
      {/* Front of the crate */}
      <path d="M30 100 H170 V160 H30 Z" fill={`url(#${k}w)`} />
      <path d="M30 118 H170 M30 140 H170" stroke="#a46a2c" strokeWidth="2.5" />
      <rect x="30" y="100" width="10" height="60" fill="#c58944" />
      <rect x="160" y="100" width="10" height="60" fill="#9a6230" />
      <path d="M170 100 L180 90 V150 L170 160 Z" fill="#8e5a24" />
      <rect x="78" y="122" width="44" height="15" rx="3" fill="#fff6e3" />
      <path d="M86 129.5 h28" stroke="#58cc02" strokeWidth="5" strokeLinecap="round" />
      <circle cx="36" cy="106" r="1.6" fill="#7a4a1a" />
      <circle cx="36" cy="154" r="1.6" fill="#7a4a1a" />
      <circle cx="164" cy="106" r="1.6" fill="#5a3418" />
      <circle cx="164" cy="154" r="1.6" fill="#5a3418" />
    </svg>
  );
}

function Goal({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <radialGradient id={`${k}g`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#8fd65a" />
          <stop offset="1" stopColor="#58b330" />
        </radialGradient>
        <radialGradient id={`${k}b`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3d5bd" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="160" rx="92" ry="18" fill={`url(#${k}g)`} />
      <path d="M30 160 q30 -6 60 0 M110 162 q30 -6 60 0" stroke="#fff" strokeWidth="2.5" opacity="0.7" fill="none" />
      {/* Net */}
      <path d="M40 150 L52 64 H156 L164 150" fill="rgb(255 255 255 / 0.25)" />
      <g stroke="#fff" strokeWidth="1.2" opacity="0.85">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <path key={`v${i}`} d={`M${54 + i * 12.5} 66 L${44 + i * 15} 150`} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`h${i}`} d={`M${52 - i * 2} ${78 + i * 14} H${156 + i * 1.4}`} />
        ))}
      </g>
      {/* Frame */}
      <path d="M34 152 V56 H166 V152" stroke="#f7f1e6" strokeWidth="7" fill="none" strokeLinejoin="round" />
      <path d="M37 152 V59 H163 V152" stroke="#d8cbb3" strokeWidth="2" fill="none" />
      <path d="M34 56 L52 64 M166 56 L156 64" stroke="#f7f1e6" strokeWidth="4" />
      {/* Cones */}
      <path d="M8 160 L16 136 L24 160 Z" fill="#ff8a1f" />
      <path d="M11 152 h10" stroke="#fff" strokeWidth="3" />
      <path d="M176 160 L184 136 L192 160 Z" fill="#ff8a1f" />
      <path d="M179 152 h10" stroke="#fff" strokeWidth="3" />
      {/* Ball (bounces) */}
      <ellipse className="prop-ball-shadow" cx="122" cy="162" rx="13" ry="3.5" fill={SHADOW} />
      <g className="prop-bounce">
        <circle cx="122" cy="146" r="15" fill={`url(#${k}b)`} />
        <path d="M122 140 l5.5 4 -2 6.5 h-7 l-2 -6.5 Z" fill="#28352b" />
        <path d="M122 140 V132 M127.5 144 l8 -2 M125.5 150.5 l4 7 M118.5 150.5 l-4 7 M116.5 144 l-8 -2" stroke="#28352b" strokeWidth="1.4" />
        <path d="M110 138 a6 4 -30 0 1 8 -4" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Well({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}st`} x1="0" x2="1">
          <stop offset="0" stopColor="#efe2c8" />
          <stop offset="0.6" stopColor="#d7c19a" />
          <stop offset="1" stopColor="#b39a70" />
        </linearGradient>
        <radialGradient id={`${k}wa`} cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#7fd3f0" />
          <stop offset="1" stopColor="#2a8fc0" />
        </radialGradient>
      </defs>
      <Ground rx={70} />
      {/* Posts and roof */}
      <rect x="50" y="58" width="7" height="72" fill="#8e5a24" />
      <rect x="143" y="58" width="7" height="72" fill="#6a3f1d" />
      <path d="M36 62 L100 22 L164 62 L156 68 L100 32 L44 68 Z" fill="#b33522" />
      <path d="M44 62 L100 28 L156 62" fill="#e2563f" />
      <path d="M58 54 L100 30 L142 54" stroke="#b33522" strokeWidth="1.5" fill="none" />
      <path d="M100 28 L156 62 H136 Z" fill="#8e2a18" opacity="0.3" />
      {/* Winch, rope and bucket */}
      <rect x="54" y="72" width="92" height="6" rx="3" fill="#7b4a22" />
      <path d="M146 75 h10 v12" stroke="#5b3415" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M100 78 V94" stroke="#c9a46a" strokeWidth="2" />
      <path d="M90 94 h20 l-3 16 h-14 Z" fill="#a86d2e" />
      <path d="M90 94 h20" stroke="#5b3415" strokeWidth="2.5" />
      <path d="M92 101 h16" stroke="#5b3415" strokeWidth="1.5" />
      {/* Stone ring */}
      <path d="M44 128 V158 C44 170 156 170 156 158 V128 Z" fill={`url(#${k}st)`} />
      <g stroke="#b39a70" strokeWidth="1.5" fill="none">
        <path d="M44 140 C60 150 140 150 156 140 M44 152 C60 162 140 162 156 152" />
        <path d="M66 132 v12 M96 134 v14 M128 132 v14 M80 146 v12 M114 148 v12 M146 142 v12 M56 144 v10" />
      </g>
      <ellipse cx="100" cy="128" rx="56" ry="13" fill="#d7c19a" />
      <ellipse cx="100" cy="128" rx="46" ry="9" fill={`url(#${k}wa)`} />
      <g className="prop-ripple" style={{ transformOrigin: '100px 128px' }}>
        <ellipse cx="100" cy="128" rx="18" ry="3.6" fill="none" stroke="#d9f4ff" strokeWidth="1.6" />
      </g>
      <path d="M74 126 q8 -3 16 0" stroke="#fff" strokeWidth="2" opacity="0.7" fill="none" strokeLinecap="round" />
      {/* A cup of water and a watermelon slice */}
      <path d="M164 146 l3 22 h12 l3 -22 Z" fill="#cfeefa" opacity="0.9" />
      <path d="M165.5 154 l1.7 14 h12 l1.6 -14 Z" fill="#5cc2e8" />
      <path d="M22 164 A16 16 0 0 1 54 164 Z" fill="#4f9a2a" />
      <path d="M24.5 164 A13.5 13.5 0 0 1 51.5 164 Z" fill="#fff3e0" />
      <path d="M26.5 164 A11.5 11.5 0 0 1 49.5 164 Z" fill="#ef4b5b" />
      <circle cx="33" cy="160" r="1.2" fill="#2b2014" />
      <circle cx="40" cy="157" r="1.2" fill="#2b2014" />
      <circle cx="45" cy="161" r="1.2" fill="#2b2014" />
    </svg>
  );
}

function CookPot({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}p`} x1="0" x2="1">
          <stop offset="0" stopColor="#ff7a5a" />
          <stop offset="0.5" stopColor="#e04a32" />
          <stop offset="1" stopColor="#a8301e" />
        </linearGradient>
        <radialGradient id={`${k}f`} cx="0.5" cy="0.8" r="0.8">
          <stop offset="0" stopColor="#fff3a0" />
          <stop offset="0.5" stopColor="#ffb52e" />
          <stop offset="1" stopColor="#ff6a1f" />
        </radialGradient>
      </defs>
      <Ground rx={72} />
      {/* Steam */}
      <g className="prop-steam" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.85">
        <path d="M80 48 q-8 -10 0 -20 q8 -10 0 -20" />
        <path d="M100 44 q-8 -10 0 -20 q8 -10 0 -20" />
        <path d="M120 48 q-8 -10 0 -20 q8 -10 0 -20" />
      </g>
      {/* Stove ring and flames */}
      <ellipse cx="100" cy="150" rx="58" ry="12" fill="#4a3a2a" />
      <ellipse cx="100" cy="146" rx="58" ry="12" fill="#6b5844" />
      <g className="prop-flicker" style={{ transformOrigin: '100px 150px' }}>
        {[64, 82, 100, 118, 136].map((x, i) => (
          <path key={i} d={`M${x - 7} 150 Q${x - 8} 136 ${x} ${126 + (i % 2) * 4} Q${x + 8} 136 ${x + 7} 150 Z`} fill={`url(#${k}f)`} />
        ))}
      </g>
      {/* Pot */}
      <path d="M50 70 H150 V118 C150 136 132 142 100 142 C68 142 50 136 50 118 Z" fill={`url(#${k}p)`} />
      <ellipse cx="100" cy="70" rx="50" ry="10" fill="#b83a26" />
      <ellipse cx="100" cy="70" rx="44" ry="7" fill="#ffd27a" />
      <circle cx="84" cy="69" r="4" fill="#f2872c" />
      <circle cx="104" cy="71" r="3.5" fill="#5fae32" />
      <circle cx="116" cy="68" r="3" fill="#ef4b3f" />
      <rect x="34" y="78" width="18" height="7" rx="3.5" fill="#5b3415" />
      <rect x="148" y="78" width="18" height="7" rx="3.5" fill="#5b3415" />
      <path d="M60 84 C60 110 64 124 74 132" stroke="#ffb39c" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
      {/* Wooden spoon */}
      <path d="M128 72 L150 28" stroke="#c98a43" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="152" cy="24" rx="6" ry="9" fill="#d99c55" transform="rotate(28 152 24)" />
      {/* Fresh vegetables beside it */}
      <Fruit x={172} y={158} r={11} c="#ef4b3f" d="#b82a22" stem={false} />
      <path d="M166 148 l6 3 6 -3 -3 5 Z" fill="#4f9a2a" />
      <path d="M14 166 L40 148 L44 154 Z" fill="#f2872c" />
      <path d="M40 148 l8 -6 M42 151 l9 -2" stroke="#4f9a2a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function LabelSign({ k }: { k: string }) {
  const rows: [number, number, string][] = [
    [96, 70, '#ECA52C'],
    [106, 42, '#3989DB'],
    [116, 84, '#58CC02'],
    [126, 30, '#E87559'],
    [136, 58, '#A16AD9'],
  ];
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}b`} x1="0" x2="1">
          <stop offset="0" stopColor="#b47a3a" />
          <stop offset="1" stopColor="#7b4a22" />
        </linearGradient>
      </defs>
      <Ground rx={66} />
      <rect x="64" y="130" width="8" height="38" fill="#6a3f1d" />
      <rect x="128" y="130" width="8" height="38" fill="#5b3415" />
      <rect x="36" y="20" width="128" height="128" rx="10" fill={`url(#${k}b)`} />
      <rect x="44" y="28" width="112" height="112" rx="5" fill="#fffdf6" />
      <rect x="44" y="28" width="112" height="112" rx="5" fill="none" stroke="#2b2014" strokeWidth="2" />
      <rect x="52" y="36" width="70" height="9" rx="2" fill="#2b2014" />
      <path d="M52 52 H148" stroke="#2b2014" strokeWidth="5" />
      <rect x="52" y="60" width="44" height="5" rx="2" fill="#5c5040" />
      <rect x="52" y="70" width="64" height="9" rx="2" fill="#2b2014" />
      <path d="M52 86 H148" stroke="#2b2014" strokeWidth="2.5" />
      {rows.map(([y, w, c], i) => (
        <g key={i}>
          <rect x="52" y={y - 3} width="34" height="5" rx="2" fill="#5c5040" />
          <rect x="92" y={y - 4} width="56" height="7" rx="3.5" fill="#f1e3c8" />
          <rect x="92" y={y - 4} width={w * 0.56} height="7" rx="3.5" fill={c} className="prop-fill" style={{ animationDelay: `${i * 0.15}s` }} />
        </g>
      ))}
      {/* Gold sticker star */}
      <g transform="translate(150 30) rotate(12)">
        <circle r="15" fill="#f5b81c" />
        <circle r="12" fill="#ffd34d" />
        <path d="M0 -7 L2 -2 7 -2 3 1.5 4.5 7 0 3.8 -4.5 7 -3 1.5 -7 -2 -2 -2 Z" fill="#fff8d6" />
      </g>
    </svg>
  );
}

function Magnifier({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <radialGradient id={`${k}l`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#d9f1ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#8fcff0" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id={`${k}r`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffd34d" />
          <stop offset="1" stopColor="#c98a10" />
        </linearGradient>
        <clipPath id={`${k}c`}>
          <circle cx="88" cy="76" r="40" />
        </clipPath>
      </defs>
      <Ground rx={76} />
      {/* A snack box and a juice box being inspected */}
      <path d="M36 168 V92 L46 84 H92 V160 Z" fill="#e87559" />
      <path d="M36 92 H82 V168 H36 Z" fill="#f18f6c" />
      <path d="M82 92 L92 84 V160 L82 168 Z" fill="#c45a3e" />
      <rect x="44" y="104" width="30" height="20" rx="4" fill="#fff3dc" />
      <circle cx="52" cy="114" r="5" fill="#f5b81c" />
      <circle cx="64" cy="114" r="5" fill="#d98b3a" />
      <rect x="44" y="134" width="30" height="24" rx="2" fill="#fffdf6" />
      <path d="M48 140 h22 M48 146 h16 M48 152 h20" stroke="#5c5040" strokeWidth="2" />
      <path d="M120 168 V116 H158 V168 Z" fill="#f5a524" />
      <path d="M158 116 L166 110 V162 L158 168 Z" fill="#cf7c0a" />
      <path d="M120 116 L128 110 H166 L158 116 Z" fill="#ffd27a" />
      <path d="M150 112 V86 L160 80" stroke="#ef4b3f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <Fruit x={139} y={142} r={11} c="#ffa024" d="#d26f08" stem={false} />
      {/* Lens: shows sugar cubes inside, larger */}
      <g className="prop-hover" style={{ transformOrigin: '120px 110px' }}>
        <path d="M118 108 L158 150" stroke="#7b4a22" strokeWidth="12" strokeLinecap="round" />
        <path d="M120 110 L156 148" stroke="#a86d2e" strokeWidth="5" strokeLinecap="round" />
        <g clipPath={`url(#${k}c)`}>
          <rect x="44" y="32" width="90" height="90" fill="#fff6e3" />
          {([[66, 66], [90, 58], [78, 86], [104, 80]] as const).map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y} l12 -6 12 6 -12 6 Z`} fill="#ffffff" />
              <path d={`M${x} ${y} v14 l12 6 v-14 Z`} fill="#f1e3c8" />
              <path d={`M${x + 24} ${y} v14 l-12 6 v-14 Z`} fill="#e2cfae" />
            </g>
          ))}
        </g>
        <circle cx="88" cy="76" r="40" fill={`url(#${k}l)`} />
        <circle cx="88" cy="76" r="40" fill="none" stroke={`url(#${k}r)`} strokeWidth="8" />
        <circle cx="88" cy="76" r="44" fill="none" stroke="#8e5a0e" strokeWidth="1.5" opacity="0.6" />
        <path className="prop-glint" d="M64 60 a28 28 0 0 1 22 -14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Dairy({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <linearGradient id={`${k}g`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f4efe6" />
          <stop offset="1" stopColor="#ddd2bf" />
        </linearGradient>
        <linearGradient id={`${k}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd96a" />
          <stop offset="1" stopColor="#f2b52c" />
        </linearGradient>
      </defs>
      <Ground rx={80} />
      {/* Milk bottles in a wire crate */}
      {[40, 64, 88].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 66 h14 v8 c6 6 8 12 8 20 v60 c0 4 -2 6 -6 6 h-18 c-4 0 -6 -2 -6 -6 v-60 c0 -8 2 -14 8 -20 Z`} fill={`url(#${k}g)`} />
          <rect x={x - 1} y={58} width="16" height="9" rx="2.5" fill={['#3989DB', '#E87559', '#58CC02'][i]} />
          <rect x={x - 2} y={110} width="26" height="18" rx="3" fill={['#3989DB', '#E87559', '#58CC02'][i]} opacity="0.9" />
          <path d={`M${x + 4} 115 q7 -6 14 0`} stroke="#fff" strokeWidth="2" fill="none" />
          <path d={`M${x} 92 v52`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        </g>
      ))}
      <path d="M28 134 H118 V168 H28 Z" fill="#7aa9d6" opacity="0.25" />
      <path d="M28 134 H118 M28 150 H118 M28 168 H118" stroke="#4f7fb0" strokeWidth="3" />
      <path d="M28 134 V168 M58 134 V168 M88 134 V168 M118 134 V168" stroke="#4f7fb0" strokeWidth="2.5" />
      {/* Cheese wheel with a wedge out */}
      <path d="M128 150 V164 C128 172 184 172 184 164 V150 Z" fill="#e6a51d" />
      <path d="M128 150 C128 142 184 142 184 150 C184 158 128 158 128 150 Z" fill={`url(#${k}c)`} />
      <path d="M156 150 L184 150 V164 L156 164 Z" fill="#fff1c2" opacity="0" />
      <path d="M156 150 L182 146 L184 150 Z" fill="#f7cf55" />
      <circle cx="140" cy="148" r="2.5" fill="#e6a51d" />
      <circle cx="152" cy="146" r="1.8" fill="#e6a51d" />
      <circle cx="146" cy="161" r="2.5" fill="#c98a10" />
      <circle cx="170" cy="162" r="2" fill="#c98a10" />
      {/* Wedge */}
      <path d="M150 126 L182 116 L184 132 L152 140 Z" fill="#f2b52c" />
      <path d="M150 126 L182 116 L176 112 L146 120 Z" fill="#ffe08a" />
      <circle cx="166" cy="128" r="2.5" fill="#d99a18" />
      <circle cx="174" cy="124" r="1.6" fill="#d99a18" />
      {/* Yogurt cup with berries */}
      <path d="M150 104 l4 -26 h28 l4 26 Z" fill="#fbe3ef" />
      <path d="M154 78 h28" stroke="#d76b9d" strokeWidth="4" />
      <path d="M152 92 h32" stroke="#d76b9d" strokeWidth="2" opacity="0.6" />
      <circle cx="162" cy="74" r="4" fill="#d6304a" />
      <circle cx="172" cy="73" r="4" fill="#5a3fb0" />
    </svg>
  );
}

function Globe({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <radialGradient id={`${k}o`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#7fd0f5" />
          <stop offset="0.6" stopColor="#2f93d1" />
          <stop offset="1" stopColor="#1d6aa3" />
        </radialGradient>
        <linearGradient id={`${k}b`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffd34d" />
          <stop offset="1" stopColor="#b97a00" />
        </linearGradient>
        <clipPath id={`${k}c`}>
          <circle cx="100" cy="76" r="52" />
        </clipPath>
      </defs>
      <Ground rx={60} />
      <path d="M74 168 C76 156 88 150 100 150 C112 150 124 156 126 168 Z" fill="#7b4a22" />
      <rect x="96" y="128" width="8" height="24" fill="#8e5a24" />
      <circle cx="100" cy="76" r="52" fill={`url(#${k}o)`} />
      <g clipPath={`url(#${k}c)`}>
        <g className="prop-turn">
          {[0, 160].map((ox) => (
            <g key={ox} transform={`translate(${ox} 0)`} fill="#6cbf44">
              <path d="M40 46 C52 34 72 38 76 50 C80 62 66 66 64 78 C62 90 50 92 46 80 C42 70 30 58 40 46 Z" />
              <path d="M86 32 C100 26 116 30 118 40 C120 50 106 50 100 56 C94 50 80 42 86 32 Z" />
              <path d="M96 66 C108 62 122 70 120 86 C118 104 104 116 96 104 C90 94 86 74 96 66 Z" />
              <path d="M134 58 C146 54 160 62 158 74 C156 84 142 82 136 76 C130 70 128 62 134 58 Z" />
              <path d="M150 100 C160 98 168 106 162 114 C156 120 146 112 150 100 Z" />
            </g>
          ))}
        </g>
      </g>
      <path d="M62 50 a46 46 0 0 1 30 -20" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d="M100 76 m-60 0 a60 60 0 0 0 108 36" stroke={`url(#${k}b)`} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M100 76 m-60 0 a60 60 0 0 1 60 -60" stroke={`url(#${k}b)`} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="16" r="4" fill="#b97a00" />
      {/* Food pins around the world */}
      {([[70, 54, '#ef4b3f'], [112, 46, '#f5b81c'], [108, 92, '#d76b9d'], [146, 70, '#58cc02']] as const).map(([x, y, c], i) => (
        <g key={i} className="prop-pin" style={{ animationDelay: `${i * 0.4}s` }}>
          <path d={`M${x} ${y} l-5 -10 a6 6 0 1 1 10 0 Z`} fill={c} stroke="#fff" strokeWidth="1.5" />
          <circle cx={x} cy={y - 13} r="2" fill="#fff" />
        </g>
      ))}
      {/* Bowl of noodles with chopsticks and a taco */}
      <path d="M140 150 C140 166 180 166 180 150 Z" fill="#18ad9c" />
      <ellipse cx="160" cy="150" rx="20" ry="4.5" fill="#f3d27a" />
      <path d="M150 149 q4 -3 8 0 q4 3 8 0" stroke="#e0b24a" strokeWidth="1.5" fill="none" />
      <path d="M162 148 L186 126 M166 148 L190 130" stroke="#a86d2e" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 166 C20 146 56 146 56 166 Z" fill="#f2c25a" />
      <path d="M24 160 q14 -14 28 0" stroke="#5fae32" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="155" r="2.5" fill="#ef4b3f" />
      <circle cx="44" cy="154" r="2.5" fill="#ef4b3f" />
    </svg>
  );
}

function Picnic({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 200 180">
      <defs>
        <pattern id={`${k}g`} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-30) scale(1 0.5)">
          <rect width="16" height="16" fill="#fff6e8" />
          <rect width="8" height="16" fill="#f4a1a1" opacity="0.75" />
          <rect width="16" height="8" fill="#f4a1a1" opacity="0.75" />
        </pattern>
        <radialGradient id={`${k}p`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe3cc" />
        </radialGradient>
      </defs>
      <Ground rx={88} />
      {/* Blanket in perspective */}
      <path d="M44 112 H160 L192 164 H8 Z" fill={`url(#${k}g)`} />
      <path d="M44 112 H160 L192 164 H8 Z" fill="none" stroke="#e57373" strokeWidth="2" />
      <path d="M8 164 H192 V168 H8 Z" fill="#d95f5f" />
      {/* A plate with a balanced meal */}
      <ellipse cx="96" cy="140" rx="42" ry="17" fill="#d8c8a6" />
      <ellipse cx="96" cy="137" rx="42" ry="17" fill={`url(#${k}p)`} />
      <ellipse cx="96" cy="137" rx="32" ry="12" fill="#fffdf8" />
      <path d="M96 137 L64 137 A32 12 0 0 1 96 125 Z" fill="#5fae32" />
      <path d="M96 137 V125 A32 12 0 0 1 128 137 Z" fill="#d98b3a" />
      <path d="M96 137 H128 A32 12 0 0 1 96 149 Z" fill="#b9673a" />
      <path d="M96 137 V149 A32 12 0 0 1 64 137 Z" fill="#ef4b3f" />
      <circle cx="76" cy="131" r="3.5" fill="#3e8a2a" />
      <circle cx="84" cy="129" r="3" fill="#7cc242" />
      <circle cx="80" cy="143" r="3" fill="#ff8a8a" />
      <path d="M104 129 l12 2 M106 133 l14 0" stroke="#f3c27a" strokeWidth="2" strokeLinecap="round" />
      {/* Glass of milk */}
      <path d="M140 108 l3 28 h14 l3 -28 Z" fill="#e8f4fb" />
      <path d="M141 116 l2.3 20 h13.4 l2.3 -20 Z" fill="#fffdf6" />
      <ellipse cx="150" cy="108" rx="10" ry="2.5" fill="#d8eaf4" />
      {/* Picnic basket */}
      <path d="M24 100 H76 L72 132 H28 Z" fill="#c98a43" />
      <path d="M26 110 H74 M27 120 H73" stroke="#a86d2e" strokeWidth="2" />
      <path d="M36 100 v32 M48 100 v32 M60 100 v32" stroke="#e0a965" strokeWidth="1.5" opacity="0.8" />
      <path d="M32 100 C32 74 68 74 68 100" stroke="#8e5a24" strokeWidth="4" fill="none" />
      <path d="M22 96 H78 V102 H22 Z" fill="#a86d2e" />
      <path d="M30 96 L40 90 H60 L72 96" fill="#e57373" />
      <Fruit x={46} y={88} r={8} c="#ef4b3f" d="#b82a22" />
      <path d="M58 92 C60 78 70 76 72 86 Z" fill="#f7cf3a" />
      {/* Butterfly */}
      <g className="prop-flutter">
        <path d="M168 60 c-10 -10 -14 4 -4 8 c-10 2 -4 14 4 4 Z" fill="#a16ad9" />
        <path d="M168 60 c10 -10 14 4 4 8 c10 2 4 14 -4 4 Z" fill="#d76b9d" />
        <path d="M168 58 v16" stroke="#3a2a4a" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** One prop, by id. `k` keeps gradient ids unique when the same prop appears twice. */
export function PathProp({ id }: { id: PropId }) {
  const k = 'pp' + useId().replace(/[^a-zA-Z0-9]/g, '');
  switch (id) {
    case 'orchard':
      return <FruitTree k={k} fruit="apple" />;
    case 'orange-tree':
      return <FruitTree k={k} fruit="orange" />;
    case 'avocado-tree':
      return <FruitTree k={k} fruit="avocado" />;
    case 'windmill':
      return <Windmill k={k} />;
    case 'henhouse':
      return <HenHouse k={k} />;
    case 'garden-carrot':
      return <Garden k={k} crop="carrot" />;
    case 'garden-greens':
      return <Garden k={k} crop="greens" />;
    case 'garden-potato':
      return <Garden k={k} crop="potato" />;
    case 'crate':
      return <Crate k={k} />;
    case 'goal':
      return <Goal k={k} />;
    case 'well':
      return <Well k={k} />;
    case 'cookpot':
      return <CookPot k={k} />;
    case 'label':
      return <LabelSign k={k} />;
    case 'magnifier':
      return <Magnifier k={k} />;
    case 'dairy':
      return <Dairy k={k} />;
    case 'globe':
      return <Globe k={k} />;
    case 'picnic':
      return <Picnic k={k} />;
  }
}

export const ALL_PROPS: PropId[] = ['orchard', 'orange-tree', 'avocado-tree', 'windmill', 'henhouse', 'garden-carrot', 'garden-greens', 'garden-potato', 'crate', 'goal', 'well', 'cookpot', 'label', 'magnifier', 'dairy', 'globe', 'picnic'];
