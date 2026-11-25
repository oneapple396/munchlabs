import { Picture } from '../art/propArt';

const RINGS = ['#FF8066', '#FFD166', '#48C78E', '#4385F5', '#9B7BF5'];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** A die-cut sticker. `fresh` plays the peel-on animation. `empty` shows where a sticker will go. */
export function Sticker({ id, art, label, fresh, empty, size = 96 }: { id: string; art: string; label: string; fresh?: boolean; empty?: boolean; size?: number }) {
  const h = hash(id);
  const ring = RINGS[h % RINGS.length]!;
  const tilt = ((h >> 3) % 13) - 6;
  return (
    <span className={`sticker ${fresh ? 'is-fresh' : ''} ${empty ? 'is-empty' : ''}`} style={{ width: size, ['--ring' as string]: ring, ['--tilt' as string]: `${tilt}deg` }} role="img" aria-label={empty ? `${label}: not yet` : `${label} sticker`}>
      <span className="sticker-face">{empty ? <span className="sticker-q">?</span> : <Picture id={art} size={size * 0.62} />}</span>
      <span className="sticker-shine" aria-hidden="true" />
    </span>
  );
}
