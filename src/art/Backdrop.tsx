/** Layered geometric scenery for lessons, the trail and games. Purely decorative. */
export type BackdropId = 'morning' | 'day' | 'evening' | 'night' | 'trail' | 'market' | 'lab' | 'garden' | 'kitchen' | 'picnic';

const Cloud = ({ x, y, s = 1, o = 0.9 }: { x: number; y: number; s?: number; o?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-60 20a24 24 0 0 1 6-47 34 34 0 0 1 62-8 28 28 0 0 1 44 22 18 18 0 0 1 4 33Z" fill="#fff" opacity={o} />
);
const Tree = ({ x, y, s = 1, a = '#3FB27F', b = '#2C9468' }: { x: number; y: number; s?: number; a?: string; b?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-7} y={-40} width={14} height={44} rx={6} fill="#A9744A" />
    <circle cy={-74} r={46} fill={b} />
    <circle cx={-6} cy={-80} r={40} fill={a} />
  </g>
);
const Pine = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-24} width={12} height={28} rx={5} fill="#9A6A44" />
    <path d="M0-130C20-96 40-60 46-28 30-18-30-18-46-28-40-60-20-96 0-130Z" fill="#2C9468" />
    <path d="M0-130C12-96 18-60 14-24-6-18-32-20-46-28-40-60-20-96 0-130Z" fill="#3FB27F" />
  </g>
);

function Hills({ back, mid, front }: { back: string; mid: string; front: string }) {
  return (
    <g>
      <path d="M0 470C160 360 330 380 470 410 610 440 800 320 960 390 1060 434 1150 380 1200 390V700H0Z" fill={back} />
      <path d="M0 540C180 440 380 470 540 530 720 590 900 440 1200 520V700H0Z" fill={mid} />
      <path d="M0 610C240 540 460 600 640 612 840 626 1020 560 1200 600V700H0Z" fill={front} />
    </g>
  );
}

const SKIES: Record<string, { sky: string; low: string; hills: [string, string, string] }> = {
  morning: { sky: '#FFE9C7', low: '#FFD9C2', hills: ['#C9E8C9', '#9FDDB4', '#74CF9B'] },
  day: { sky: '#CFE8FF', low: '#E6F4FF', hills: ['#BDE9CF', '#8EDCB0', '#5FCB93'] },
  evening: { sky: '#FFD2B8', low: '#FFC0B0', hills: ['#B9C9C9', '#8FC0AE', '#5FA98F'] },
  night: { sky: '#2B2F6B', low: '#3F4390', hills: ['#39407F', '#2F4A78', '#27546C'] },
};

function Sky({ id }: { id: keyof typeof SKIES | string }) {
  const s = SKIES[id] ?? SKIES.day!;
  return (
    <g>
      <rect width={1200} height={700} fill={s.sky} />
      <path d="M0 300C300 250 700 360 1200 280V700H0Z" fill={s.low} />
      {id === 'night' ? (
        <g fill="#FFE9A8">
          {[[120, 90, 4], [260, 160, 3], [420, 70, 5], [560, 180, 3], [720, 90, 4], [880, 150, 3], [1020, 70, 5], [1120, 190, 3], [60, 220, 3], [640, 40, 3]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      ) : (
        <g>
          <Cloud x={210} y={150} s={1} />
          <Cloud x={960} y={120} s={1.250} o={0.8} />
          <Cloud x={620} y={80} s={0.700} o={0.7} />
        </g>
      )}
      <Hills back={s.hills[0]} mid={s.hills[1]} front={s.hills[2]} />
    </g>
  );
}

const SCENES: Record<BackdropId, JSX.Element> = {
  morning: (
    <g>
      <Sky id="morning" />
      <Tree x={110} y={600} s={0.9} />
      <Pine x={1090} y={590} s={0.9} />
    </g>
  ),
  day: (
    <g>
      <Sky id="day" />
      <Tree x={110} y={600} s={0.9} />
      <Pine x={1090} y={590} s={0.9} />
    </g>
  ),
  evening: (
    <g>
      <Sky id="evening" />
      <Tree x={110} y={600} s={0.9} a="#5FA98F" b="#468F78" />
      <Pine x={1090} y={590} s={0.9} />
    </g>
  ),
  night: (
    <g>
      <Sky id="night" />
      <Tree x={110} y={600} s={0.9} a="#2F6A72" b="#245661" />
    </g>
  ),
  trail: (
    <g>
      <rect width={1200} height={700} fill="#CFE8FF" />
      <Cloud x={190} y={110} />
      <Cloud x={760} y={90} s={0.8} o={0.75} />
      <path d="M240 520L560 110 650 210 720 150 1060 520Z" fill="#B7C9F2" />
      <path d="M560 110L650 210 620 250 566 214 520 250 482 210Z" fill="#fff" />
      <path d="M0 420C160 400 260 410 400 372 560 330 640 330 760 268 900 200 1040 190 1200 150V700H0Z" fill="#A6E3C2" />
      <path d="M0 520C200 470 420 520 640 450 860 384 1000 420 1200 330V700H0Z" fill="#8CD9B0" />
      <path d="M0 600C260 520 520 590 720 560 920 530 1060 540 1200 500V700H0Z" fill="#6FD09D" />
      <Pine x={70} y={560} s={0.8} />
      <Pine x={150} y={580} s={0.6} />
      <Tree x={1130} y={580} s={0.8} />
    </g>
  ),
  market: (
    <g>
      <rect width={1200} height={700} fill="#E4F1FF" />
      <path d="M0 0H1200V120C1000 176 800 176 600 120 400 64 200 64 0 120Z" fill="#CFE2FF" />
      <g strokeWidth={4} stroke="#B2CDF7">
        <path d="M0 90C300 190 900 190 1200 90" fill="none" />
      </g>
      {['#FF8066', '#FFD166', '#48C78E', '#9B7BF5', '#4385F5', '#FF8066', '#FFD166', '#48C78E', '#9B7BF5', '#4385F5'].map((c, i) => {
        const x = 60 + i * 118;
        const t = x / 1200;
        const y = 90 + 300 * t * (1 - t);
        return <path key={i} d={`M${x - 24} ${y}h48l-24 46Z`} fill={c} />;
      })}
      <rect y={560} width={1200} height={140} fill="#F6E3C3" />
      <path d="M0 560H1200V576H0Z" fill="#E6CB9F" />
    </g>
  ),
  lab: (
    <g>
      <rect width={1200} height={700} fill="#E8E4FF" />
      <circle cx={600} cy={330} r={330} fill="#F3F1FF" />
      <circle cx={600} cy={330} r={230} fill="#fff" opacity={0.7} />
      <g transform="translate(120 250)">
        <path d="M-30-120h60v70l50 100c10 20-4 40-24 40h-112c-20 0-34-20-24-40l50-100Z" fill="#C9DCFF" />
        <path d="M-58 20c40-20 70 20 116 0l22 30c10 20-4 40-24 40h-112c-20 0-34-20-24-40Z" fill="#7FB0FA" />
        <circle cx={-10} cy={56} r={10} fill="#fff" opacity={0.7} />
        <circle cx={22} cy={40} r={7} fill="#fff" opacity={0.7} />
      </g>
      <g transform="translate(1080 260)">
        <rect x={-34} y={-130} width={68} height={220} rx={34} fill="#D2F3E2" />
        <path d="M-34-10c24-14 44 14 68 0v66a34 34 0 0 1-68 0Z" fill="#62D3A0" />
        <circle cx={-6} cy={30} r={8} fill="#fff" opacity={0.7} />
      </g>
      <rect y={570} width={1200} height={130} fill="#CFC5FA" />
      <path d="M0 570H1200V588H0Z" fill="#B4A5F2" />
    </g>
  ),
  garden: (
    <g>
      <rect width={1200} height={700} fill="#DDF3FF" />
      <path d="M100 620A500 500 0 0 1 1100 620" fill="none" stroke="#FFC6BB" strokeWidth={34} />
      <path d="M134 620A466 466 0 0 1 1066 620" fill="none" stroke="#FFE6AE" strokeWidth={34} />
      <path d="M168 620A432 432 0 0 1 1032 620" fill="none" stroke="#C5EFD8" strokeWidth={34} />
      <path d="M202 620A398 398 0 0 1 998 620" fill="none" stroke="#D5C9FB" strokeWidth={34} />
      <Cloud x={150} y={130} s={0.9} />
      <Cloud x={1040} y={110} s={1.100} />
      <path d="M0 560C240 500 460 570 640 570 840 570 1020 510 1200 550V700H0Z" fill="#7AD6A4" />
      <path d="M0 620C300 580 800 650 1200 610V700H0Z" fill="#55C18A" />
    </g>
  ),
  kitchen: (
    <g>
      <rect width={1200} height={700} fill="#FFF1D6" />
      <g fill="#FFE4B3">
        {Array.from({ length: 40 }, (_, i) => (
          <rect key={i} x={(i % 10) * 124 + (Math.floor(i / 10) % 2) * 62 - 40} y={Math.floor(i / 10) * 100 + 20} width={108} height={84} rx={18} opacity={0.55} />
        ))}
      </g>
      <rect y={540} width={1200} height={160} fill="#FFB9A6" />
      <path d="M0 540H1200V560H0Z" fill="#F29580" />
    </g>
  ),
  picnic: (
    <g>
      <Sky id="day" />
      <Tree x={90} y={540} s={1.100} />
      <Tree x={1110} y={530} s={1} />
      <path d="M60 560H1140L1200 700H0Z" fill="#F7FBFF" />
      <g fill="#FFB9A6" opacity={0.75}>
        {[0, 2, 4, 6, 8].map((i) => (
          <path key={i} d={`M${60 + i * 120} 560h120l${14 + (i - 4) * 2} 140H${i * 133}Z`} />
        ))}
      </g>
      <path d="M50 594H1152L1166 628H36Z" fill="#FFB9A6" opacity={0.55} />
    </g>
  ),
};

export function Backdrop({ id, className }: { id: BackdropId; className?: string }) {
  return (
    <svg className={`backdrop ${className ?? ''}`} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      {SCENES[id]}
    </svg>
  );
}
