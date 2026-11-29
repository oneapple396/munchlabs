import './blaster-concept.css';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { Pip } from '../../art/Pip';

/**
 * Design concept (development only): Snack Blaster as a wide space scene.
 * The mission is a "scan": foods drift past in glass bubbles, the scanner shows real nutrition numbers, matching
 * foods burst into their colours and their nutrient flies into the mission meter. Pip flies the Pip Pod.
 */

const Bubble = ({ x, y, food, size = 84, target, dim }: { x: number; y: number; food: string; size?: number; target?: boolean; dim?: boolean }) => (
  <div className={`bc-bubble ${target ? 'is-target' : ''} ${dim ? 'is-dim' : ''}`} style={{ left: x, top: y, width: size, height: size }}>
    <FoodArt id={food} size={size * 0.62} shadow={false} />
    {target && <span className="bc-lock" />}
  </div>
);

export function BlasterConcept() {
  const stars = [...Array(90)].map((_, i) => ({ x: (i * 137.5) % 1280, y: (i * 71.3 + (i % 7) * 33) % 800, r: i % 9 === 0 ? 2.4 : i % 3 === 0 ? 1.5 : 0.9, o: 0.35 + ((i * 13) % 60) / 100 }));
  return (
    <div className="concept bc">
      <svg className="bc-scene" viewBox="0 0 1280 800" aria-hidden="true">
        <defs>
          <linearGradient id="bc-space" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0B1033" />
            <stop offset="0.6" stopColor="#1A1D52" />
            <stop offset="1" stopColor="#2A2470" />
          </linearGradient>
          <radialGradient id="bc-neb1" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#8E5BFF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#8E5BFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bc-neb2" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#22C3D6" stopOpacity="0.4" />
            <stop offset="1" stopColor="#22C3D6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bc-neb3" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FF7AA8" stopOpacity="0.35" />
            <stop offset="1" stopColor="#FF7AA8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bc-melon" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FFD9A0" />
            <stop offset="0.55" stopColor="#F4A65C" />
            <stop offset="1" stopColor="#B9622A" />
          </radialGradient>
          <radialGradient id="bc-moon" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FFE38A" />
            <stop offset="1" stopColor="#F29A1F" />
          </radialGradient>
          <linearGradient id="bc-beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#7CF3FF" />
            <stop offset="1" stopColor="#7CF3FF" stopOpacity="0" />
          </linearGradient>
          <pattern id="bc-net" width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M13 0V26M0 13H26" stroke="#E7B07A" strokeWidth="1.4" opacity="0.6" />
          </pattern>
          <clipPath id="bc-melon-clip">
            <circle cx="1060" cy="190" r="118" />
          </clipPath>
        </defs>
        <rect width="1280" height="800" fill="url(#bc-space)" />
        <ellipse cx="300" cy="250" rx="420" ry="260" fill="url(#bc-neb1)" />
        <ellipse cx="900" cy="560" rx="460" ry="260" fill="url(#bc-neb2)" />
        <ellipse cx="640" cy="80" rx="380" ry="160" fill="url(#bc-neb3)" />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} className={i % 11 === 0 ? 'bc-twinkle' : undefined} />
        ))}

        {/* A cantaloupe planet with a ring, and a little orange moon */}
        <g opacity="0.95">
          <ellipse cx="1060" cy="196" rx="196" ry="40" fill="none" stroke="#9BE7D0" strokeWidth="10" opacity="0.35" transform="rotate(-14 1060 196)" />
          <circle cx="1060" cy="190" r="118" fill="url(#bc-melon)" />
          <rect x="930" y="60" width="260" height="260" fill="url(#bc-net)" clipPath="url(#bc-melon-clip)" />
          <path d="M960 250c40 30 120 36 190-6" stroke="#B9622A" strokeWidth="6" fill="none" opacity="0.4" strokeLinecap="round" />
          <path d="M880 216c60 32 300-30 360-84" stroke="#9BE7D0" strokeWidth="10" fill="none" opacity="0.85" strokeLinecap="round" />
          <circle cx="1196" cy="372" r="26" fill="url(#bc-moon)" />
          <circle cx="1188" cy="364" r="4" fill="#E8890F" opacity="0.6" />
          <circle cx="1203" cy="380" r="3" fill="#E8890F" opacity="0.6" />
        </g>
        <circle cx="180" cy="640" r="40" fill="#3B3A8F" opacity="0.8" />
        <path d="M150 610c20-8 40-4 56 10" stroke="#5B5AC0" strokeWidth="8" fill="none" opacity="0.7" strokeLinecap="round" />

        {/* The beam from the Pip Pod to the egg it just hit */}
        <path d="M630 612L622 300" stroke="url(#bc-beam)" strokeWidth="10" strokeLinecap="round" />
        <path d="M630 612L622 300" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />

        {/* Burst: the egg breaks into its own colours; protein particles fly to the meter */}
        <g transform="translate(622 280)">
          {[...Array(14)].map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const r = 46 + (i % 3) * 16;
            return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={i % 2 ? 7 : 5} fill={i % 3 === 0 ? '#FFD23F' : i % 3 === 1 ? '#FFF7E0' : '#F6C98C'} />;
          })}
          <circle r="34" fill="#FFF" opacity="0.35" />
        </g>
        <path d="M640 260C560 160 420 120 300 112" stroke="#7CC4FF" strokeWidth="3" strokeDasharray="2 12" fill="none" strokeLinecap="round" opacity="0.8" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={560 - i * 80} y={168 - i * 16} width="14" height="14" rx="3" fill="#7CC4FF" transform={`rotate(${i * 20} ${567 - i * 80} ${175 - i * 16})`} />
        ))}
      </svg>

      {/* Foods drifting in formation */}
      <Bubble x={150} y={240} food="lentils" target />
      <Bubble x={330} y={560} food="apple" dim />
      <Bubble x={400} y={250} food="salmon" target />
      <Bubble x={760} y={230} food="tofu" target />
      <Bubble x={880} y={320} food="pasta" dim />
      <Bubble x={1000} y={420} food="chickpeas" target />
      <Bubble x={60} y={420} food="carrot" dim size={74} />
      <Bubble x={1110} y={520} food="milk" target size={74} />

      {/* Kind miss: a banana bounces off, with the reason */}
      <div className="bc-bounce" style={{ left: 820, top: 520 }}>
        <Bubble x={0} y={0} food="banana" size={74} />
        <span className="bc-miss">Banana: 1 g protein · 3% DV. Not a target.</span>
      </div>

      {/* Scanner card on the food under the crosshair */}
      <div className="bc-scan" style={{ left: 196, top: 352 }}>
        <span className="bc-scan-head">
          <span className="bc-scan-dot" /> Scanning
        </span>
        <b>Lentils, cooked</b>
        <small>½ cup · USDA FoodData Central</small>
        <span className="bc-scan-row">
          Protein <b>9 g</b>
        </span>
        <span className="bc-scan-bar">
          <span style={{ width: '36%' }} />
          <i style={{ left: '20%' }} />
        </span>
        <span className="bc-scan-ok">
          <Icon id="check" size={16} /> 18% DV: target!
        </span>
      </div>

      <span className="bc-points" style={{ left: 690, top: 158 }}>
        +15 <small>Egg · 6 g protein</small>
      </span>

      {/* Power-up capsule */}
      <div className="bc-power" style={{ left: 500, top: 470 }}>
        <span>Fiber shield</span>
      </div>

      {/* The Pip Pod */}
      <div className="bc-ship" style={{ left: 584, top: 590 }}>
        <span className="bc-flame" />
        <span className="bc-wing l" />
        <span className="bc-wing r" />
        <span className="bc-hull" />
        <span className="bc-dome">
          <Pip expression="wow" motion="none" size={52} />
        </span>
      </div>

      {/* HUD */}
      <div className="bc-mission">
        <span className="bc-mission-icon">
          <FoodArt id="egg" size={34} shadow={false} />
        </span>
        <div>
          <small>Mission 2 · Protein power</small>
          <b>Blast foods with 10% DV or more protein</b>
          <span className="bc-meter">
            <span style={{ width: '60%' }} />
          </span>
          <span className="bc-meter-text">6 of 10 protein foods</span>
        </div>
      </div>
      <div className="bc-score">
        <span className="bc-combo">
          Combo <b>×3</b>
        </span>
        <span className="bc-points-total">2,140</span>
        <span className="hud-btn bc-pause">
          <Icon id="pause" size={20} />
        </span>
      </div>
      <div className="bc-shields">
        {[1, 1, 0].map((on, i) => (
          <span key={i} className={on ? 'is-on' : ''} />
        ))}
        <small>Shields</small>
      </div>
    </div>
  );
}
