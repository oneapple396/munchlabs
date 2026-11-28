import type { CSSProperties } from 'react';

/**
 * Pip: the app's learning companion and the face of its adaptive engine. A lab flask (from the logo), because the
 * "lab" is where the engine works out what each learner might be mixing up.
 *
 * Construction: four flat shapes (lip, glass, liquid, wave) and one face. No outlines, no gradients, one shade per
 * colour. Violet liquid is the AI colour, used for Pip and AI moments only; the blue lip ties Pip to the brand.
 * Expressions are deliberately few. Animations are short and calm, and none play under reduced motion.
 */
export type PipExpression = 'calm' | 'curious' | 'wow' | 'encourage' | 'think' | 'celebrate';
export type PipMotion = 'none' | 'idle' | 'think' | 'cheer';
export const PIP_EXPRESSIONS: PipExpression[] = ['calm', 'curious', 'wow', 'encourage', 'think', 'celebrate'];

const INK = '#1F2A55';

function Face({ expression }: { expression: PipExpression }) {
  const cx = 50;
  const cy = 45;
  const L = cx - 8.5;
  const R = cx + 8.5;
  const eye = (x: number, dx = 0, dy = 0, k = 1) => (
    <g key={x} className="pip-eye">
      <ellipse cx={x + dx * 0.4} cy={cy + dy * 0.4} rx={3.3 * k} ry={4.2 * k} fill={INK} />
      <circle cx={x + dx + 1.1} cy={cy + dy - 1.5} r={1.2} fill="#fff" />
    </g>
  );
  const arc = (x: number) => <path key={x} d={`M${x - 3.6} ${cy + 1}Q${x} ${cy - 4.4} ${x + 3.6} ${cy + 1}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" fill="none" />;
  const mouth = (d: string, fill = false) => <path d={d} stroke={fill ? 'none' : INK} fill={fill ? INK : 'none'} strokeWidth={2.2} strokeLinecap="round" />;
  switch (expression) {
    case 'calm':
      return <g>{eye(L)}{eye(R)}{mouth(`M${cx - 3.6} ${cy + 8}Q${cx} ${cy + 11} ${cx + 3.6} ${cy + 8}`)}</g>;
    case 'curious':
      return (
        <g>
          {eye(L, 0.8, -0.6)}
          {eye(R, 0.8, -0.6, 1.12)}
          <path d={`M${R - 3.6} ${cy - 7.5}L${R + 3.6} ${cy - 9}`} stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
          <circle cx={cx} cy={cy + 9.5} r={1.9} fill={INK} />
        </g>
      );
    case 'wow':
      return <g>{eye(L, 0, 0, 1.12)}{eye(R, 0, 0, 1.12)}<ellipse cx={cx} cy={cy + 10} rx={2.6} ry={3.2} fill={INK} /></g>;
    case 'encourage':
      return <g>{arc(L)}{arc(R)}{mouth(`M${cx - 5} ${cy + 7.5}Q${cx} ${cy + 12.5} ${cx + 5} ${cy + 7.5}`)}</g>;
    case 'think':
      return <g>{eye(L, 1.5, -1.3)}{eye(R, 1.5, -1.3)}{mouth(`M${cx - 2.6} ${cy + 9.5}H${cx + 2.6}`)}</g>;
    case 'celebrate':
      return <g>{arc(L)}{arc(R)}{mouth(`M${cx - 5.5} ${cy + 6.5}Q${cx} ${cy + 15.5} ${cx + 5.5} ${cy + 6.5}Z`, true)}</g>;
  }
}

export function Pip({ expression = 'calm', motion = 'none', size = 96, label, className, style }: { expression?: PipExpression; motion?: PipMotion; size?: number | string; label?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style} className={`pip pip-${motion} ${className ?? ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <g className="pip-body">
        <rect x={35} y={6} width={30} height={9} rx={4.5} fill="#2F6FE4" />
        <path d="M41 14H59V33L79 68C84 79 77 93 65 93H35C23 93 16 79 21 68L41 33Z" fill="#E6EEFC" />
        <path d="M27 61H73L79 68C84 79 77 93 65 93H35C23 93 16 79 21 68Z" fill="#6D4AE0" />
        <path className="pip-wave" d="M27 61C35 56 42 65 50 61 58 57 65 65 73 61" stroke="#8F74F0" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle className="pip-bubble b1" cx={34} cy={80} r={3.2} fill="#B9A6F7" />
        <circle className="pip-bubble b2" cx={63} cy={84} r={2.3} fill="#B9A6F7" />
        <circle className="pip-bubble b3" cx={50} cy={78} r={1.8} fill="#B9A6F7" />
        <path d="M44 20V30" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
        <Face expression={expression} />
      </g>
    </svg>
  );
}
