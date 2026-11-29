/** The galaxy behind Snack Blaster's playfield: nebulae, stars and food-planets. Decoration only. */
const STARS = Array.from({ length: 110 }, (_, i) => ({ x: (i * 137.5) % 1600, y: (i * 71.3 + (i % 7) * 33) % 1000, r: i % 9 === 0 ? 2.4 : i % 3 === 0 ? 1.5 : 0.9, o: 0.3 + ((i * 13) % 60) / 100, tw: i % 11 === 0 }));

export function BlasterSpace() {
  return (
    <svg className="blaster-space" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bs-space" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070A26" />
          <stop offset="0.6" stopColor="#151646" />
          <stop offset="1" stopColor="#2A2470" />
        </linearGradient>
        {(
          [
            ['bs-n1', '#A35BFF', 0.85],
            ['bs-n2', '#1FE0D0', 0.6],
            ['bs-n3', '#FF5FA2', 0.55],
          ] as const
        ).map(([id, c, o]) => (
          <radialGradient key={id} id={id} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={c} stopOpacity={o} />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id="bs-melon" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFD9A0" />
          <stop offset="0.55" stopColor="#F4A65C" />
          <stop offset="1" stopColor="#B9622A" />
        </radialGradient>
        <radialGradient id="bs-moon" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFE38A" />
          <stop offset="1" stopColor="#F29A1F" />
        </radialGradient>
        <radialGradient id="bs-berry" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9FB8FF" />
          <stop offset="1" stopColor="#3A3FA8" />
        </radialGradient>
        <pattern id="bs-net" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M13 0V26M0 13H26" stroke="#E7B07A" strokeWidth="1.4" opacity="0.6" />
        </pattern>
        <clipPath id="bs-melon-clip">
          <circle cx="1470" cy="230" r="130" />
        </clipPath>
      </defs>
      <rect width="1600" height="1000" fill="url(#bs-space)" />
      <ellipse cx="330" cy="320" rx="520" ry="320" fill="url(#bs-n1)" />
      <ellipse cx="1180" cy="700" rx="560" ry="320" fill="url(#bs-n2)" />
      <ellipse cx="800" cy="90" rx="460" ry="200" fill="url(#bs-n3)" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 5 === 0 ? '#9FF3FF' : i % 7 === 0 ? '#FFC4E1' : '#fff'} opacity={s.o} className={s.tw ? 'bs-twinkle' : undefined} />
      ))}
      {/* A ringed cantaloupe planet and its orange moon */}
      <ellipse cx="1470" cy="236" rx="216" ry="44" fill="none" stroke="#9BE7D0" strokeWidth="11" opacity="0.35" transform="rotate(-14 1470 236)" />
      <circle cx="1470" cy="230" r="130" fill="url(#bs-melon)" />
      <rect x="1330" y="90" width="280" height="280" fill="url(#bs-net)" clipPath="url(#bs-melon-clip)" />
      <path d="M1280 260c66 36 330-34 396-92" stroke="#9BE7D0" strokeWidth="11" fill="none" opacity="0.85" strokeLinecap="round" />
      <circle cx="1530" cy="430" r="30" fill="url(#bs-moon)" />
      <circle cx="1521" cy="421" r="4.5" fill="#E8890F" opacity="0.6" />
      {/* A small blueberry planet, far away */}
      <circle cx="210" cy="780" r="52" fill="url(#bs-berry)" opacity="0.9" />
      <path d="M190 732c8 6 30 6 38 0" stroke="#2A2E7A" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
