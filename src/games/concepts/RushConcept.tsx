import type { ReactNode } from 'react';
import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';

/**
 * Design concept (development only): Restaurant Rush as a detailed side-view café.
 * Back: the dining room (street window, chalkboard specials, shelves, pendant lamps).
 * Middle: the counter, where guests wait with order tickets and patience rings.
 * Front: the kitchen line, left to right: fridge and produce crates, cutting board, stove, plating pass.
 */

const Ticket = ({ x, y, tilt, title, foods, patience, mark }: { x: number; y: number; tilt: number; title: string; foods: string[]; patience: number; mark?: string }) => (
  <div className="rc-ticket" style={{ left: x, top: y, transform: `rotate(${tilt}deg)` }}>
    <span className="rc-pin" />
    <b>{title}</b>
    <span className="rc-ticket-foods">
      {foods.map((f, i) => (
        <span key={`${f}${i}`} className={mark && i === 0 ? 'is-done' : ''}>
          <FoodArt id={f} size={30} shadow={false} />
        </span>
      ))}
    </span>
    <span className="rc-patience" style={{ ['--p' as string]: patience }} />
  </div>
);

const Station = ({ x, label, children, w }: { x: number; label: string; children?: ReactNode; w: number }) => (
  <div className="rc-station" style={{ left: x, width: w }}>
    {children}
    <span className="rc-station-label">{label}</span>
  </div>
);

export function RushConcept() {
  return (
    <div className="concept rc">
      <svg className="rc-scene" viewBox="0 0 1280 800" aria-hidden="true">
        <defs>
          <pattern id="rc-wall" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#FBEBD3" />
            <circle cx="10" cy="10" r="2.2" fill="#F3D9B3" />
            <circle cx="30" cy="30" r="2.2" fill="#F3D9B3" />
          </pattern>
          <pattern id="rc-tile" width="34" height="18" patternUnits="userSpaceOnUse">
            <rect width="34" height="18" fill="#EAF3F1" />
            <path d="M0 17.5H34M17 0V18" stroke="#CFE2DE" strokeWidth="1.2" />
          </pattern>
          <pattern id="rc-wood" width="220" height="40" patternUnits="userSpaceOnUse">
            <rect width="220" height="40" fill="#C98F5B" />
            <path d="M0 10C60 6 120 14 220 9M0 26C70 30 150 22 220 28" stroke="#B57C4A" strokeWidth="2" fill="none" />
            <path d="M140 0V40" stroke="#B37847" strokeWidth="1.5" />
          </pattern>
          <pattern id="rc-steel" width="8" height="80" patternUnits="userSpaceOnUse">
            <rect width="8" height="80" fill="#DCE3EA" />
            <path d="M4 0V80" stroke="#E7ECF1" strokeWidth="2" />
          </pattern>
          <pattern id="rc-floor" width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill="#F4E4CC" />
            <rect width="32" height="32" fill="#EDD7B8" />
            <rect x="32" y="32" width="32" height="32" fill="#EDD7B8" />
          </pattern>
          <linearGradient id="rc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9FD3FF" />
            <stop offset="1" stopColor="#DDF0FF" />
          </linearGradient>
          <radialGradient id="rc-lamp" cx="0.5" cy="0" r="0.9">
            <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rc-shadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7A4A22" stopOpacity="0.22" />
            <stop offset="1" stopColor="#7A4A22" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Dining room wall */}
        <rect width="1280" height="330" fill="url(#rc-wall)" />
        <rect y="268" width="1280" height="62" fill="#E9C9A0" />
        <path d="M0 268H1280" stroke="#D4AE80" strokeWidth="4" />
        {[...Array(32)].map((_, i) => (
          <path key={i} d={`M${i * 40 + 20} 272V330`} stroke="#DDBB8F" strokeWidth="2" />
        ))}

        {/* Street window with the café across the road */}
        <g transform="translate(36 70)">
          <rect width="250" height="180" rx="10" fill="#8B5A33" />
          <rect x="10" y="10" width="230" height="160" rx="4" fill="url(#rc-sky)" />
          <circle cx="200" cy="44" r="18" fill="#FFF3B8" />
          <rect x="22" y="78" width="96" height="92" fill="#F2B880" />
          <rect x="22" y="70" width="96" height="16" fill="#E86A4F" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={22 + i * 16} y="70" width="8" height="16" fill="#FFF" opacity="0.85" />
          ))}
          <rect x="36" y="100" width="26" height="30" rx="3" fill="#A9D8F5" />
          <rect x="76" y="100" width="26" height="70" rx="3" fill="#7A4E2C" />
          <rect x="128" y="96" width="110" height="74" fill="#C9D9E8" />
          <rect x="140" y="108" width="20" height="22" fill="#FFF8D8" />
          <rect x="172" y="108" width="20" height="22" fill="#FFF8D8" />
          <rect x="204" y="108" width="20" height="22" fill="#A9D8F5" />
          <circle cx="150" cy="60" r="26" fill="#6CC28A" />
          <circle cx="172" cy="72" r="20" fill="#56AE76" />
          <rect x="157" y="80" width="8" height="30" fill="#8B5A33" />
          <path d="M125 10V170M10 90H240" stroke="#8B5A33" strokeWidth="8" />
          <path d="M24 22L60 40M30 34L52 46" stroke="#FFF" strokeWidth="4" opacity="0.5" strokeLinecap="round" />
          <rect x="-8" y="168" width="266" height="14" rx="4" fill="#A26B3D" />
          <g transform="translate(18 146)">
            <path d="M6 22H30L27 8H9Z" fill="#E86A4F" />
            <circle cx="12" cy="4" r="7" fill="#58B67A" />
            <circle cx="22" cy="2" r="8" fill="#6CC28A" />
          </g>
        </g>

        {/* Chalkboard specials */}
        <g transform="translate(1058 56) scale(0.74)">
          <rect width="300" height="196" rx="12" fill="#6E4A2C" />
          <rect x="10" y="10" width="280" height="176" rx="6" fill="#2E4A40" />
          <text x="150" y="44" textAnchor="middle" className="rc-chalk-h">Today’s specials</text>
          <path d="M60 54H240" stroke="#E9F2EC" strokeWidth="2" strokeDasharray="5 6" opacity="0.6" />
          <text x="34" y="86" className="rc-chalk">Rainbow veggie wrap</text>
          <text x="34" y="118" className="rc-chalk">Berry yogurt bowl</text>
          <text x="34" y="150" className="rc-chalk">Bean &amp; rice burrito</text>
          <circle cx="252" cy="80" r="5" fill="#FF9B85" />
          <circle cx="252" cy="112" r="5" fill="#9FD2FF" />
          <circle cx="252" cy="144" r="5" fill="#FFD36B" />
          <path d="M228 168c10-6 22-6 34 0" stroke="#E9F2EC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>

        {/* Shelf with jars */}
        <g transform="translate(680 70)">
          {[0, 86].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <rect y="70" width="300" height="12" rx="3" fill="#A26B3D" />
              <path d="M20 82l10 14M280 82l-10 14" stroke="#8B5A33" strokeWidth="6" strokeLinecap="round" />
            </g>
          ))}
          {[
            [16, '#E3B65E', 'OATS'],
            [80, '#C98A4F', 'LENTILS'],
            [150, '#F2F0E6', 'RICE'],
            [218, '#7A9E4A', 'PEAS'],
          ].map(([x, c, t]) => (
            <g key={t as string} transform={`translate(${x} 14)`}>
              <rect width="54" height="56" rx="10" fill="#E8F4F7" stroke="#BFD9E0" strokeWidth="2" />
              <rect x="4" y="18" width="46" height="36" rx="7" fill={c as string} />
              <rect x="2" y="-6" width="50" height="12" rx="4" fill="#C9705A" />
              <rect x="9" y="24" width="36" height="14" rx="3" fill="#FFF" />
              <text x="27" y="34.5" textAnchor="middle" className="rc-jar">{t}</text>
            </g>
          ))}
          {[
            [30, '#FF8066'],
            [90, '#FFC94D'],
            [210, '#6CC28A'],
          ].map(([x, c]) => (
            <g key={x as number} transform={`translate(${x} 108)`}>
              <rect width="44" height="48" rx="6" fill={c as string} />
              <rect x="6" y="12" width="32" height="20" rx="3" fill="#FFF" opacity="0.85" />
            </g>
          ))}
          <g transform="translate(146 92)">
            <path d="M10 64h44l-6-28H16Z" fill="#E86A4F" />
            <path d="M30 40c-14-6-22-22-16-34 10 4 16 16 16 34Z" fill="#58B67A" />
            <path d="M32 40c8-12 22-18 30-14-4 10-16 16-30 14Z" fill="#6CC28A" />
            <path d="M31 40c0-16 6-28 16-32 2 12-4 24-16 32Z" fill="#4B9E68" />
          </g>
        </g>

        {/* Pendant lamps with warm light */}
        {[200, 520, 840].map((x) => (
          <g key={x}>
            <path d={`M${x - 150} 330L${x - 34} 64H${x + 34}L${x + 150} 330Z`} fill="url(#rc-lamp)" />
            <path d={`M${x} 0V40`} stroke="#5B4636" strokeWidth="3" />
            <path d={`M${x - 34} 64C${x - 34} 44 ${x - 18} 38 ${x} 38S${x + 34} 44 ${x + 34} 64Z`} fill="#2F7A6B" />
            <ellipse cx={x} cy="64" rx="14" ry="5" fill="#FFF1C2" />
          </g>
        ))}

        {/* Counter guests stand behind */}
        <rect y="318" width="1280" height="26" fill="#B07444" />
        <rect y="330" width="1280" height="92" fill="url(#rc-wood)" />
        <rect y="318" width="1280" height="8" fill="#D9A26F" />
        <rect y="422" width="1280" height="26" fill="url(#rc-shadow)" />

        {/* Kitchen: backsplash, steel worktop, floor */}
        <rect y="422" width="1280" height="120" fill="url(#rc-tile)" />
        <rect y="540" width="1280" height="34" fill="#C3CDD7" />
        <rect y="540" width="1280" height="6" fill="#E9EEF3" />
        <rect y="574" width="1280" height="226" fill="url(#rc-steel)" />
        {[...Array(5)].map((_, i) => (
          <g key={i}>
            <rect x={60 + i * 250} y="610" width="190" height="150" rx="8" fill="#CFD8E1" stroke="#B9C4CF" strokeWidth="3" />
            <rect x={130 + i * 250} y="628" width="50" height="8" rx="4" fill="#9AA8B6" />
          </g>
        ))}
        <rect y="770" width="1280" height="30" fill="url(#rc-floor)" />

        {/* Ticket rail */}
        <rect x="320" y="18" width="0" height="0" />
      </svg>

      {/* Guests at the counter, with tickets above them */}
      <div className="rc-guest" style={{ left: 330, top: 214 }}>
        <Buddy who="momo" mood="happy" size={112} />
      </div>
      <div className="rc-guest" style={{ left: 640, top: 210 }}>
        <Buddy who="tiko" mood="think" size={116} />
      </div>
      <div className="rc-guest is-happy" style={{ left: 960, top: 214 }}>
        <Buddy who="sunny" mood="cheer" pose="up" size={112} />
        <span className="rc-hearts">
          <i>♥</i>
          <i>♥</i>
        </span>
      </div>
      <Ticket x={300} y={88} tilt={-3} title="Rainbow veggie wrap" foods={['tortilla', 'carrot', 'yellow-pepper', 'black-beans']} patience={0.72} mark="1" />
      <Ticket x={612} y={82} tilt={2} title="Berry yogurt bowl" foods={['yogurt', 'blueberries', 'strawberries', 'oatmeal']} patience={0.38} />
      <div className="rc-served" style={{ left: 872, top: 128 }}>
        <span className="rc-served-star">
          <Icon id="star" size={22} />
        </span>
        <b>Balanced plate!</b>
        <small>4 of 5 food groups</small>
      </div>

      {/* Kitchen line */}
      <Station x={40} w={230} label="Pantry">
        <div className="rc-crates">
          {[
            ['apple', 'apple', 'apple'],
            ['carrot', 'carrot', 'broccoli'],
            ['tomato', 'yellow-pepper', 'tomato'],
          ].map((row, r) => (
            <div key={r} className="rc-crate">
              {row.map((f, i) => (
                <FoodArt key={i} id={f} size={40} shadow={false} />
              ))}
            </div>
          ))}
        </div>
      </Station>
      <Station x={300} w={250} label="Chop">
        <div className="rc-board">
          <span className="rc-knife" />
          <span className="rc-pepper">
            <FoodArt id="yellow-pepper" size={70} shadow={false} />
          </span>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="rc-slice" style={{ left: 150 + i * 18, top: 40 + (i % 2) * 14, transform: `rotate(${i * 25 - 20}deg)` }} />
          ))}
          <span className="rc-progress">
            <span style={{ width: '70%' }} />
          </span>
          <span className="rc-taps">Tap! Tap!</span>
        </div>
      </Station>
      <Station x={580} w={260} label="Cook">
        <div className="rc-stove">
          <span className="rc-burner is-on" />
          <span className="rc-burner" />
          <span className="rc-pan">
            <span className="rc-pan-food">
              <FoodArt id="black-beans" size={58} shadow={false} />
            </span>
          </span>
          <span className="rc-steam">
            <i />
            <i />
            <i />
          </span>
          <span className="rc-timer">
            <span />
          </span>
        </div>
      </Station>
      <Station x={870} w={370} label="Plate & serve">
        <div className="rc-pass">
          <div className="rc-plate is-held">
            <FoodArt id="tortilla" size={58} shadow={false} />
            <span className="rc-on-plate a">
              <FoodArt id="carrot" size={34} shadow={false} />
            </span>
          </div>
          <div className="rc-plate" />
          <span className="rc-bell" />
          <div className="rc-balance">
            <b>Plate balance</b>
            <span className="rc-groups">
              <i style={{ background: '#E86A4F' }} />
              <i style={{ background: '#58B67A' }} />
              <i style={{ background: '#E3B65E' }} />
              <i className="is-empty" />
              <i className="is-empty" />
            </span>
          </div>
        </div>
      </Station>

      {/* HUD */}
      <header className="rc-hud">
        <span className="hud-btn">
          <Icon id="back" size={22} />
        </span>
        <div className="rc-day">
          <span className="rc-clock" />
          <div>
            <small>Day 3</small>
            <b>Lunch rush</b>
          </div>
        </div>
        <div className="hud-right">
          <span className="hud-chip">
            <Icon id="star" size={18} /> 7 / 12
          </span>
          <span className="hud-btn">
            <Icon id="pause" size={20} />
          </span>
        </div>
      </header>
      <div className="rc-hint">
        <Pointer /> Drag the peppers onto the wrap
      </div>
    </div>
  );
}

const Pointer = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 3v10.5l-2-2a1.6 1.6 0 0 0-2.3 2.2l4.6 5.3A5 5 0 0 0 13 21h3a4 4 0 0 0 4-4v-5a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0V3a1.5 1.5 0 0 0-3 0Z" fill="#fff" stroke="#1F2A55" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
