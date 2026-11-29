/**
 * The Munch Café's dining room, drawn behind the counter: a street window whose light follows the time of day,
 * a chalkboard with the day's real specials, jar shelves and warm pendant lamps. Decoration only (aria-hidden).
 */
export type TimeOfDay = 'morning' | 'noon' | 'evening';
export const timeOfDay = (day: number): TimeOfDay => (['morning', 'noon', 'evening'] as const)[(Math.max(1, day) - 1) % 3]!;

const SKY: Record<TimeOfDay, [string, string, string]> = {
  morning: ['#FFD9B0', '#FFF1DC', '#FFF3B8'],
  noon: ['#9FD3FF', '#DDF0FF', '#FFF3B8'],
  evening: ['#5B5AC0', '#F59E8B', '#FFC46B'],
};

export function CafeBackdrop({ specials, day }: { specials: string[]; day: number }) {
  const tod = timeOfDay(day);
  const [top, bottom, sun] = SKY[tod];
  const lamps = tod === 'evening' ? 0.95 : 0.6;
  return (
    <svg className="cafe-backdrop" viewBox="0 -90 1280 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="cb-wall" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#FBEBD3" />
          <circle cx="10" cy="10" r="2.2" fill="#F3D9B3" />
          <circle cx="30" cy="30" r="2.2" fill="#F3D9B3" />
        </pattern>
        <linearGradient id="cb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id="cb-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity={lamps * 0.8} />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect y="-90" width="1280" height="430" fill="url(#cb-wall)" />
      {tod === 'evening' && <rect y="-90" width="1280" height="430" fill="#3A2A6A" opacity="0.08" />}
      <rect y="268" width="1280" height="72" fill="#E9C9A0" />
      <path d="M0 268H1280" stroke="#D4AE80" strokeWidth="4" />
      {Array.from({ length: 32 }, (_, i) => (
        <path key={i} d={`M${i * 40 + 20} 272V340`} stroke="#DDBB8F" strokeWidth="2" />
      ))}

      {/* Street window */}
      <g transform="translate(36 70)">
        <rect width="250" height="180" rx="10" fill="#8B5A33" />
        <rect x="10" y="10" width="230" height="160" rx="4" fill="url(#cb-sky)" />
        <circle cx={tod === 'evening' ? 70 : 200} cy={tod === 'evening' ? 120 : 44} r="18" fill={sun} />
        <rect x="22" y="78" width="96" height="92" fill="#F2B880" />
        <rect x="22" y="70" width="96" height="16" fill="#E86A4F" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={22 + i * 16} y="70" width="8" height="16" fill="#FFF" opacity="0.85" />
        ))}
        <rect x="36" y="100" width="26" height="30" rx="3" fill={tod === 'evening' ? '#FFE08A' : '#A9D8F5'} />
        <rect x="76" y="100" width="26" height="70" rx="3" fill="#7A4E2C" />
        <rect x="128" y="96" width="110" height="74" fill="#C9D9E8" />
        {[140, 172, 204].map((x, i) => (
          <rect key={x} x={x} y="108" width="20" height="22" fill={tod === 'evening' ? '#FFE08A' : i === 2 ? '#A9D8F5' : '#FFF8D8'} />
        ))}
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
        <g transform="translate(146 92)">
          <path d="M10 64h44l-6-28H16Z" fill="#E86A4F" />
          <path d="M30 40c-14-6-22-22-16-34 10 4 16 16 16 34Z" fill="#58B67A" />
          <path d="M32 40c8-12 22-18 30-14-4 10-16 16-30 14Z" fill="#6CC28A" />
          <path d="M31 40c0-16 6-28 16-32 2 12-4 24-16 32Z" fill="#4B9E68" />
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

      {/* Pendant lamps */}
      {[190, 470, 900].map((x) => (
        <g key={x}>
          <path d={`M${x - 150} 340L${x - 34} 64H${x + 34}L${x + 150} 340Z`} fill="url(#cb-lamp)" />
          <path d={`M${x} -90V40`} stroke="#5B4636" strokeWidth="3" />
          <path d={`M${x - 34} 64C${x - 34} 44 ${x - 18} 38 ${x} 38S${x + 34} 44 ${x + 34} 64Z`} fill="#2F7A6B" />
          <ellipse cx={x} cy="64" rx="14" ry="5" fill="#FFF1C2" />
        </g>
      ))}
    </svg>
  );
}
