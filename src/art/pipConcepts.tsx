/**
 * Milestone 2D: three original directions for Pip, for the Project Director to choose from. Development only.
 *
 * Shared rules for all three:
 * - flat shapes, at most one shade per colour, no outlines, no gradients;
 * - built from a few geometric primitives so the silhouette reads at 24-32 px;
 * - the same small expression set: calm, curious, encouraging, thinking, celebrating;
 * - Pip's colour is reserved for AI moments in the interface, so it never competes with lesson content.
 */
export type PipExpression = 'calm' | 'curious' | 'encourage' | 'think' | 'celebrate';
export const PIP_EXPRESSIONS: PipExpression[] = ['calm', 'curious', 'encourage', 'think', 'celebrate'];

const INK = '#1F2A55';

/** One face, placed at (cx, cy) with the eyes `gap` apart. Shared by every concept so expressions stay consistent. */
function Face({ cx, cy, gap, expression, s = 1 }: { cx: number; cy: number; gap: number; expression: PipExpression; s?: number }) {
  const lx = cx - gap / 2;
  const rx = cx + gap / 2;
  const eye = (x: number, dx = 0, dy = 0, big = 1) => (
    <g key={x}>
      <ellipse cx={x} cy={cy} rx={3.6 * s * big} ry={4.6 * s * big} fill={INK} />
      <circle cx={x + dx + 1.2 * s} cy={cy + dy - 1.6 * s} r={1.3 * s} fill="#fff" />
    </g>
  );
  const smile = (w: number, d: number) => <path d={`M${cx - w} ${cy + 9 * s}Q${cx} ${cy + (9 + d) * s} ${cx + w} ${cy + 9 * s}`} stroke={INK} strokeWidth={2.4 * s} strokeLinecap="round" fill="none" />;
  const arc = (x: number) => <path key={x} d={`M${x - 4 * s} ${cy + 1 * s}Q${x} ${cy - 5 * s} ${x + 4 * s} ${cy + 1 * s}`} stroke={INK} strokeWidth={2.4 * s} strokeLinecap="round" fill="none" />;
  switch (expression) {
    case 'calm':
      return <g>{eye(lx)}{eye(rx)}{smile(4 * s, 3)}</g>;
    case 'curious':
      return (
        <g>
          {eye(lx, 0.8, -0.6)}
          {eye(rx, 0.8, -0.6, 1.15)}
          <path d={`M${rx - 4 * s} ${cy - 8 * s}L${rx + 4 * s} ${cy - 9.5 * s}`} stroke={INK} strokeWidth={2 * s} strokeLinecap="round" />
          <circle cx={cx} cy={cy + 10 * s} r={2.2 * s} fill={INK} />
        </g>
      );
    case 'encourage':
      return <g>{arc(lx)}{arc(rx)}{smile(5.5 * s, 4.5)}</g>;
    case 'think':
      return (
        <g>
          {eye(lx, 1.6, -1.4)}
          {eye(rx, 1.6, -1.4)}
          <path d={`M${cx - 3 * s} ${cy + 10 * s}H${cx + 3 * s}`} stroke={INK} strokeWidth={2.4 * s} strokeLinecap="round" />
        </g>
      );
    case 'celebrate':
      return (
        <g>
          {arc(lx)}
          {arc(rx)}
          <path d={`M${cx - 6 * s} ${cy + 7 * s}Q${cx} ${cy + 17 * s} ${cx + 6 * s} ${cy + 7 * s}Z`} fill={INK} />
        </g>
      );
  }
}

/** A: Sprout. A seed with two leaves: growth and learning. Teal. */
export function PipSprout({ expression = 'calm', size = 120 }: { expression?: PipExpression; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path d="M50 26V16" stroke="#178F7E" strokeWidth={4} strokeLinecap="round" />
      <path d="M50 17C45 7 34 6 28 11 33 19 43 21 50 17Z" fill="#34C6A5" />
      <path d="M50 17C55 7 66 6 72 11 67 19 57 21 50 17Z" fill="#178F7E" />
      <path d="M50 24C70 24 84 42 84 62 84 81 69 94 50 94 31 94 16 81 16 62 16 42 30 24 50 24Z" fill="#20B39B" />
      <path d="M50 24C70 24 84 42 84 62 84 81 69 94 50 94 62 86 70 74 70 60 70 44 62 31 50 24Z" fill="#178F7E" />
      <ellipse cx={46} cy={74} rx={20} ry={13} fill="#7FE0CD" opacity={0.55} />
      <Face cx={46} cy={58} gap={20} expression={expression} />
    </svg>
  );
}

/** B: Flask. Pip is the lab flask from the MunchLabs logo: the "lab" where the learning engine thinks. Blue. */
export function PipFlask({ expression = 'calm', size = 120 }: { expression?: PipExpression; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <rect x={36} y={6} width={28} height={9} rx={4.5} fill="#7B5CE6" />
      <path d="M41 14H59V34L80 70C85 80 78 93 66 93H34C22 93 15 80 20 70L41 34Z" fill="#DCE9FF" />
      <path d="M26 62H74L80 70C85 80 78 93 66 93H34C22 93 15 80 20 70Z" fill="#2F6FE4" />
      <path d="M26 62C34 57 42 66 50 62 58 58 66 66 74 62" stroke="#5B94F3" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={33} cy={79} r={3.4} fill="#9EC2FA" />
      <circle cx={64} cy={83} r={2.4} fill="#9EC2FA" />
      <Face cx={50} cy={44} gap={18} expression={expression} s={0.9} />
    </svg>
  );
}

/** C: Bean. One bean-shaped body with a tiny sprout of light: food-themed and very simple. Violet. */
export function PipBean({ expression = 'calm', size = 120 }: { expression?: PipExpression; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path d="M28 26C40 14 66 14 78 30 90 46 86 72 70 84 58 93 44 92 38 82 34 74 38 66 30 60 18 50 16 38 28 26Z" fill="#7B5CE6" />
      <path d="M78 30C90 46 86 72 70 84 58 93 44 92 38 82 52 86 66 78 72 64 78 52 78 40 78 30Z" fill="#5E40C9" />
      <circle cx={74} cy={14} r={4} fill="#FFD166" />
      <path d="M74 4V8M74 20V24M64 14H68M80 14H84" stroke="#FFD166" strokeWidth={2.6} strokeLinecap="round" />
      <Face cx={52} cy={48} gap={20} expression={expression} />
    </svg>
  );
}

export const PIP_CONCEPTS = [
  { id: 'sprout', name: 'A · Sprout', Art: PipSprout, idea: 'A seed with two leaves: Pip grows as you learn. Teal stays clear of the unit colours.' },
  { id: 'flask', name: 'B · Flask', Art: PipFlask, idea: 'Pip is the lab flask from the MunchLabs logo: the “lab” where the learning engine thinks. Ties Pip to the brand and the AI.' },
  { id: 'bean', name: 'C · Bean', Art: PipBean, idea: 'One bean-shaped body and a small spark: food-themed, the simplest silhouette, very recognizable small.' },
] as const;

/** The review board shown in the development gallery. */
export function PipConceptBoard() {
  return (
    <section className="pip-board" aria-label="Pip concepts">
      <h2>Pip concepts (for the Project Director)</h2>
      {PIP_CONCEPTS.map(({ id, name, Art, idea }) => (
        <div key={id} className="pip-concept">
          <div className="pip-hero">
            <Art size={170} expression="calm" />
            <div>
              <h3>{name}</h3>
              <p>{idea}</p>
              <div className="pip-small" aria-label="Small sizes">
                <Art size={48} />
                <Art size={32} />
                <Art size={24} />
              </div>
            </div>
          </div>
          <div className="pip-row">
            {PIP_EXPRESSIONS.map((e) => (
              <figure key={e}>
                <Art size={92} expression={e} />
                <figcaption>{e}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
