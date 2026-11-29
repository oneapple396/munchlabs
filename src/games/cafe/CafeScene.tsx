/**
 * The Munch Café's dining room, drawn behind the counter: a street window whose light follows the time of day,
 * a chalkboard with the day's real specials, jar shelves and warm pendant lamps. Small living details keep it busy:
 * cars pass outside with real lights, a bird flies by, a glare sweeps the glass, a neon OPEN sign hums, plants sway,
 * the lamps swing a little with dust in their light, and a mug steams. Decoration only (aria-hidden); every motion
 * stops under reduced motion (cafe-scene.css).
 */
export type TimeOfDay = 'morning' | 'noon' | 'evening';
export const timeOfDay = (day: number): TimeOfDay => (['morning', 'noon', 'evening'] as const)[(Math.max(1, day) - 1) % 3]!;

const SKY: Record<TimeOfDay, [string, string, string]> = {
  morning: ['#FFD9B0', '#FFF1DC', '#FFF3B8'],
  noon: ['#9FD3FF', '#DDF0FF', '#FFF3B8'],
  evening: ['#5B5AC0', '#F59E8B', '#FFC46B'],
};

/** A little car, drawn facing right. Headlights throw a soft beam (brighter at dusk); taillights glow red. */
function Car({ body, roof, night }: { body: string; roof: string; night: boolean }) {
  return (
    <g>
      <path d="M46 5L82 0V20L46 15Z" fill="url(#cb-beam)" opacity={night ? 0.95 : 0.35} />
      <path d="M10 7L16 0H32L39 7Z" fill={roof} />
      <path d="M13.5 7L17.5 2H23.5V7Z" fill="#CFE9FF" />
      <path d="M25.5 7V2H31L35.5 7Z" fill="#CFE9FF" />
      <path d="M18 2.5L20 2.5L16.5 6.5H14.5Z" fill="#FFF" opacity="0.7" />
      <rect y="6" width="47" height="11" rx="4.5" fill={body} />
      <rect x="2" y="9" width="43" height="2" rx="1" fill="#FFF" opacity="0.35" />
      <circle cx="45" cy="10" r="2.4" fill="#FFF6C8" />
      {night && <circle cx="45" cy="10" r="5" fill="#FFF6C8" opacity="0.45" />}
      <rect x="0" y="8.5" width="2.6" height="4" rx="1" fill="#FF3B3B" />
      {night && <circle cx="1.3" cy="10.5" r="4" fill="#FF3B3B" opacity="0.4" />}
      {[11, 36].map((x) => (
        <g key={x}>
          <circle cx={x} cy="17" r="4.2" fill="#2B3452" />
          <circle cx={x} cy="17" r="1.6" fill="#9AA8B6" />
        </g>
      ))}
    </g>
  );
}

export function CafeBackdrop({ specials, day }: { specials: string[]; day: number }) {
  const tod = timeOfDay(day);
  const night = tod === 'evening';
  const [top, bottom, sun] = SKY[tod];
  const lamps = night ? 0.95 : 0.6;
  return (
    <svg className="cafe-backdrop" viewBox="0 -90 1280 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="cb-wall" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#F5B489" />
          <circle cx="10" cy="10" r="2.2" fill="#EE9F70" />
          <circle cx="30" cy="30" r="2.2" fill="#EE9F70" />
        </pattern>
        <linearGradient id="cb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id="cb-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity={lamps * 0.8} />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cb-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF6C8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cb-glare" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cb-streetlight" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
        <filter id="cb-neon" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="cb-glass">
          <rect x="10" y="10" width="230" height="160" rx="4" />
        </clipPath>
        <radialGradient id="cb-wallshade" cx="0.5" cy="0.1" r="0.75">
          <stop offset="0" stopColor="#FFF6E0" stopOpacity="0.28" />
          <stop offset="0.65" stopColor="#FFF6E0" stopOpacity="0" />
          <stop offset="1" stopColor="#7A3E1E" stopOpacity="0.28" />
        </radialGradient>
        <linearGradient id="cb-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B2683A" />
          <stop offset="1" stopColor="#D88E57" />
        </linearGradient>
        <linearGradient id="cb-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A2E12" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5A2E12" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect y="-90" width="1280" height="430" fill="url(#cb-wall)" />
      {/* Depth on the wall: light from the lamps above, falling off toward the corners */}
      <rect y="-90" width="1280" height="358" fill="url(#cb-wallshade)" />
      {night && <rect y="-90" width="1280" height="430" fill="#3A2A6A" opacity="0.08" />}
      {/* A wooden floor that runs away from you: planks meet at a vanishing point behind the room */}
      <rect y="262" width="1280" height="78" fill="url(#cb-floor)" />
      <g stroke="#9C5A2E" strokeWidth="2" opacity="0.55">
        {Array.from({ length: 27 }, (_, i) => {
          const xb = -260 + i * 70;
          const k = (262 - 340) / (-420 - 340);
          return <path key={i} d={`M${xb} 340L${xb + (640 - xb) * k} 262`} />;
        })}
      </g>
      <g stroke="#9C5A2E" strokeWidth="1.5" opacity="0.4">
        {[272, 286, 306, 332].map((y) => (
          <path key={y} d={`M0 ${y}H1280`} />
        ))}
      </g>
      <rect y="262" width="1280" height="16" fill="url(#cb-ao)" />
      <path d="M0 262H1280" stroke="#8E4F27" strokeWidth="5" />
      <path d="M0 258H1280" stroke="#F7D2B3" strokeWidth="3" opacity="0.7" />

      {/* Street window: the street outside is alive */}
      <g transform="translate(20 32) scale(1.28)">
        <rect width="250" height="180" rx="10" fill="#8B5A33" />
        <g clipPath="url(#cb-glass)">
          <rect x="10" y="10" width="230" height="160" fill="url(#cb-sky)" />
          <circle cx={night ? 70 : 200} cy={night ? 112 : 44} r="18" fill={sun} />
          {/* A bird crossing the sky */}
          <g className="cb-bird">
            <path d="M0 0q5-6 10 0q5-6 10 0" fill="none" stroke="#3A4566" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Buildings across the road */}
          <rect x="22" y="78" width="96" height="92" fill="#F2B880" />
          <rect x="22" y="70" width="96" height="16" fill="#E86A4F" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={22 + i * 16} y="70" width="8" height="16" fill="#FFF" opacity="0.85" />
          ))}
          <rect x="36" y="100" width="26" height="30" rx="3" fill={night ? '#FFE08A' : '#A9D8F5'} />
          <rect x="76" y="100" width="26" height="70" rx="3" fill="#7A4E2C" />
          <rect x="128" y="96" width="110" height="74" fill="#C9D9E8" />
          {[140, 172, 204].map((x, i) => (
            <rect key={x} x={x} y="108" width="20" height="22" fill={night ? '#FFE08A' : i === 2 ? '#A9D8F5' : '#FFF8D8'} className={night && i === 1 ? 'cb-flicker' : undefined} />
          ))}
          <g className="cb-tree">
            <circle cx="150" cy="60" r="26" fill="#6CC28A" />
            <circle cx="172" cy="72" r="20" fill="#56AE76" />
          </g>
          <rect x="157" y="80" width="8" height="30" fill="#8B5A33" />
          {/* Street lamp: lit at dusk */}
          <rect x="114" y="104" width="3" height="46" fill="#3A4566" />
          <rect x="108" y="100" width="15" height="6" rx="3" fill="#3A4566" />
          {night && <path d="M104 106L127 106L140 150L91 150Z" fill="url(#cb-streetlight)" />}
          <circle cx="115.5" cy="107" r="2.5" fill={night ? '#FFE9A8' : '#E6EEFC'} />
          {/* Pavement and road */}
          <rect x="10" y="146" width="230" height="6" fill="#D8D2C6" />
          <rect x="10" y="152" width="230" height="18" fill="#59627E" />
          <path d="M10 161H240" stroke="#F4F1E8" strokeWidth="1.6" strokeDasharray="8 7" opacity="0.8" />
          {/* Traffic both ways, on a loop */}
          <g className="cb-car cb-car-a">
            <g transform="translate(0 144)">
              <Car body="#E8463C" roof="#C2342C" night={night} />
            </g>
          </g>
          <g className="cb-car cb-car-b">
            <g transform="translate(0 150) scale(-1 1)">
              <Car body="#2F6FE4" roof="#2459C4" night={night} />
            </g>
          </g>
          <g className="cb-car cb-car-c">
            <g transform="translate(0 144)">
              <Car body="#FFC94D" roof="#E0A100" night={night} />
            </g>
          </g>
          {/* Neon OPEN sign hanging in the window */}
          <g transform="translate(30 16)">
            <path d="M14 0V6M50 0V6" stroke="#3A4566" strokeWidth="1.2" />
            <rect x="0" y="6" width="64" height="24" rx="7" fill="#1F2A55" opacity="0.85" />
            <g filter="url(#cb-neon)" className="cb-neon">
              <rect x="3" y="9" width="58" height="18" rx="5" fill="none" stroke="#FF6FA8" strokeWidth="1.6" />
              <text x="32" y="23" textAnchor="middle" className="cb-open">
                OPEN
              </text>
            </g>
          </g>
          {/* A glare that sweeps across the glass */}
          <g className="cb-glare">
            <rect x="-60" y="-20" width="46" height="220" fill="url(#cb-glare)" transform="rotate(18 0 80)" />
          </g>
        </g>
        <path d="M125 10V170M10 90H240" stroke="#8B5A33" strokeWidth="8" />
        <path d="M24 22L60 40M30 34L52 46" stroke="#FFF" strokeWidth="4" opacity="0.5" strokeLinecap="round" />
        <path d="M136 100L152 110" stroke="#FFF" strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        <rect x="-8" y="168" width="266" height="14" rx="4" fill="#A26B3D" />
        {/* Window-sill plant, swaying */}
        <g transform="translate(18 146)">
          <g className="cb-sway">
            <path d="M18 10C12 4 10-6 14-12M18 10C22 2 28-2 34-2M18 10C16 2 20-8 26-12" stroke="#3E8E5B" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="12" cy="4" r="7" fill="#58B67A" />
            <circle cx="22" cy="2" r="8" fill="#6CC28A" />
            <circle cx="14" cy="-11" r="5" fill="#FF8FB1" />
            <circle cx="14" cy="-11" r="2" fill="#FFD36B" />
            <circle cx="33" cy="-3" r="4.5" fill="#FFD36B" />
            <circle cx="33" cy="-3" r="1.8" fill="#E86A4F" />
            <circle cx="26" cy="-12" r="4" fill="#B9A6F7" />
          </g>
          <path d="M6 22H30L27 8H9Z" fill="#E86A4F" />
          <path d="M8 12H28" stroke="#C9452A" strokeWidth="2" />
        </g>
      </g>

      {/* Shelf with jars */}
      <g transform="translate(560 70)">
        {[0, 86].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <rect y="70" width="300" height="12" rx="3" fill="#A26B3D" />
            <path d="M20 82l10 14M280 82l-10 14" stroke="#8B5A33" strokeWidth="6" strokeLinecap="round" />
          </g>
        ))}
        {(
          [
            [16, '#E3B65E', 'OATS'],
            [80, '#C98A4F', 'LENTILS'],
            [150, '#F2F0E6', 'RICE'],
            [218, '#7A9E4A', 'PEAS'],
          ] as const
        ).map(([x, c, t]) => (
          <g key={t} transform={`translate(${x} 14)`}>
            <rect width="54" height="56" rx="10" fill="#E8F4F7" stroke="#BFD9E0" strokeWidth="2" />
            <rect x="4" y="18" width="46" height="36" rx="7" fill={c} />
            <rect x="2" y="-6" width="50" height="12" rx="4" fill="#C9705A" />
            <rect x="9" y="24" width="36" height="14" rx="3" fill="#FFF" />
            <text x="27" y="34.5" textAnchor="middle" className="cb-jar">
              {t}
            </text>
          </g>
        ))}
        {(
          [
            [30, '#FF8066'],
            [90, '#FFC94D'],
            [210, '#6CC28A'],
          ] as const
        ).map(([x, c]) => (
          <g key={x} transform={`translate(${x} 108)`}>
            <rect width="44" height="48" rx="6" fill={c} />
            <rect x="6" y="12" width="32" height="20" rx="3" fill="#FFF" opacity="0.85" />
          </g>
        ))}
        {/* Potted plant, leaves swaying */}
        <g transform="translate(146 92)">
          <g className="cb-sway cb-sway-2">
            <path d="M30 40c-14-6-22-22-16-34 10 4 16 16 16 34Z" fill="#58B67A" />
            <path d="M32 40c8-12 22-18 30-14-4 10-16 16-30 14Z" fill="#6CC28A" />
            <path d="M31 40c0-16 6-28 16-32 2 12-4 24-16 32Z" fill="#4B9E68" />
          </g>
          <path d="M10 64h44l-6-28H16Z" fill="#E86A4F" />
        </g>
        {/* A mug of something warm, steaming */}
        <g transform="translate(262 128)">
          <g className="cb-steam">
            <path d="M8 -4c-4-6 4-8 0-14" stroke="#FFF" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
            <path d="M16 -2c-4-6 4-8 0-14" stroke="#FFF" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
          </g>
          <rect width="24" height="28" rx="5" fill="#FFF" />
          <rect y="8" width="24" height="7" fill="#2F6FE4" />
          <path d="M24 8c8 0 8 12 0 12" stroke="#FFF" strokeWidth="3.5" fill="none" />
        </g>
      </g>

      {/* Chalkboard: the day's specials */}
      <g transform="translate(980 52)">
        <rect width="270" height="200" rx="12" fill="#6E4A2C" />
        <rect x="10" y="10" width="250" height="180" rx="6" fill="#2E4A40" />
        <text x="135" y="44" textAnchor="middle" className="cb-chalk-h">
          Today’s specials
        </text>
        <path d="M55 54H215" stroke="#E9F2EC" strokeWidth="2" strokeDasharray="5 6" opacity="0.6" />
        {specials.slice(0, 3).map((name, i) => (
          <g key={name}>
            <circle cx="30" cy={82 + i * 34} r="5" fill={['#FF9B85', '#9FD2FF', '#FFD36B'][i]} />
            <text x="44" y={88 + i * 34} className="cb-chalk">
              {name.length > 24 ? `${name.slice(0, 23)}…` : name}
            </text>
          </g>
        ))}
        {!specials.length && (
          <text x="135" y="110" textAnchor="middle" className="cb-chalk">
            Build a balanced plate!
          </text>
        )}
      </g>

      {/* Pendant lamps, swinging very slightly, with dust drifting in their light */}
      {[190, 470, 900].map((x, n) => (
        <g key={x} className="cb-lamp-swing" style={{ transformOrigin: `${x}px -90px`, animationDelay: `${n * -1.7}s` }}>
          <path d={`M${x - 150} 340L${x - 34} 64H${x + 34}L${x + 150} 340Z`} fill="url(#cb-lamp)" />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} className="cb-mote" cx={x - 40 + k * 26 + (n % 2) * 9} cy={120 + ((k * 37 + n * 23) % 110)} r={1.6 + (k % 2)} fill="#FFF6D6" style={{ animationDelay: `${k * -1.3 - n}s` }} />
          ))}
          <path d={`M${x} -90V40`} stroke="#5B4636" strokeWidth="3" />
          <path d={`M${x - 34} 64C${x - 34} 44 ${x - 18} 38 ${x} 38S${x + 34} 44 ${x + 34} 64Z`} fill="#16A08A" />
          <path d={`M${x - 20} 48C${x - 12} 42 ${x} 41 ${x + 6} 42`} stroke="#FFF" strokeWidth="3" opacity="0.35" fill="none" strokeLinecap="round" />
          <ellipse cx={x} cy="64" rx="14" ry="5" fill="#FFF1C2" />
        </g>
      ))}
    </svg>
  );
}
