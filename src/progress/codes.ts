import { BRAND } from '../brand/brand';
import { REGISTRY } from './registry';
import { emptyChapter, emptyGame, emptyProgress, type Progress } from './schema';

/**
 * Restore codes: progress packed into a short text. They hold only which chapters, games, missions and
 * discoveries are done. Codes are read as plain numbers; nothing in them is ever run or shown as text.
 * Layout: format byte, then [tag, length, bytes] sections, then a 16-bit checksum. Unknown tags are skipped.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const FORMAT = 1;
const TAG = { completed: 1, games: 2, positions: 3, missions: 4, ideas: 5, finds: 6 } as const;
const PLATE = 'build-a-plate';

const bits = (list: readonly string[], has: (id: string) => boolean): number[] => {
  const out: number[] = [];
  list.forEach((id, i) => {
    if (!has(id)) return;
    while (out.length <= i >> 3) out.push(0);
    out[i >> 3]! |= 1 << (i & 7);
  });
  return out;
};
const unbits = (list: readonly string[], bytes: readonly number[]) => list.filter((_, i) => ((bytes[i >> 3] ?? 0) >> (i & 7)) & 1);

function crc16(bytes: readonly number[]) {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc;
}

function toBase32(bytes: readonly number[]) {
  let out = '';
  let acc = 0;
  let n = 0;
  for (const b of bytes) {
    acc = (acc << 8) | b;
    n += 8;
    while (n >= 5) {
      out += ALPHABET[(acc >> (n - 5)) & 31];
      n -= 5;
    }
    acc &= (1 << n) - 1;
  }
  return n ? out + ALPHABET[(acc << (5 - n)) & 31] : out;
}

function fromBase32(text: string): number[] | null {
  const out: number[] = [];
  let acc = 0;
  let n = 0;
  for (const ch of text) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return null;
    acc = (acc << 5) | v;
    n += 5;
    if (n >= 8) {
      out.push((acc >> (n - 8)) & 255);
      n -= 8;
    }
    acc &= (1 << n) - 1;
  }
  return out;
}

export function makeCode(p: Progress): string {
  const positions: number[] = [];
  REGISTRY.chapters.forEach((id, i) => {
    const c = p.chapters[id];
    if (!c) return;
    while (positions.length <= i) positions.push(0);
    positions[i] = (Math.min(c.furthest, 15) << 4) | Math.min(c.position, 15);
  });
  const game = p.games[PLATE] ?? emptyGame();
  const finds = new Set(Object.values(p.chapters).flatMap((c) => c.finds));
  const sections: [number, number[]][] = [
    [TAG.completed, bits(REGISTRY.chapters, (id) => p.chapters[id]?.completed === true)],
    [TAG.games, bits(REGISTRY.games, (id) => p.unlockedGames.includes(id))],
    [TAG.positions, positions],
    [TAG.missions, bits(REGISTRY.missions, (id) => game.missions.includes(id))],
    [TAG.ideas, bits(REGISTRY.ideas, (id) => game.ideas.includes(id))],
    [TAG.finds, bits(REGISTRY.finds, (id) => finds.has(id))],
  ];
  const body = [FORMAT];
  for (const [tag, data] of sections) if (data.length) body.push(tag, data.length, ...data);
  const crc = crc16(body);
  const text = toBase32([...body, crc >> 8, crc & 255]);
  return `${BRAND.restorePrefix}-${(text.match(/.{1,4}/g) ?? []).join('-')}`;
}

export type CodeResult = { ok: true; progress: Progress } | { ok: false; reason: 'empty' | 'typo' | 'newer' };

export function readCode(input: string): CodeResult {
  let text = input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 400);
  if (text.startsWith(BRAND.restorePrefix)) text = text.slice(BRAND.restorePrefix.length);
  if (!text) return { ok: false, reason: 'empty' };
  text = text.replace(/O/g, '0').replace(/[IL]/g, '1');
  const bytes = fromBase32(text);
  if (!bytes || bytes.length < 3) return { ok: false, reason: 'typo' };
  const body = bytes.slice(0, -2);
  if (crc16(body) !== ((bytes[bytes.length - 2]! << 8) | bytes[bytes.length - 1]!)) return { ok: false, reason: 'typo' };
  if (body[0] !== FORMAT) return { ok: false, reason: 'newer' };

  const p = emptyProgress();
  const chapter = (id: string) => (p.chapters[id] ??= emptyChapter());
  for (let i = 1; i < body.length; ) {
    const tag = body[i];
    const len = body[i + 1];
    if (len === undefined || i + 2 + len > body.length) return { ok: false, reason: 'typo' };
    const data = body.slice(i + 2, i + 2 + len);
    i += 2 + len;
    if (tag === TAG.completed) unbits(REGISTRY.chapters, data).forEach((id) => (chapter(id).completed = true));
    if (tag === TAG.games) p.unlockedGames = unbits(REGISTRY.games, data);
    if (tag === TAG.positions)
      data.forEach((b, n) => {
        const id = REGISTRY.chapters[n];
        if (!id || b === 0) return;
        const c = chapter(id);
        c.position = b & 15;
        c.furthest = Math.max(b >> 4, c.position);
        p.currentChapter = id;
      });
    if (tag === TAG.missions) (p.games[PLATE] ??= emptyGame()).missions = unbits(REGISTRY.missions, data);
    if (tag === TAG.ideas) (p.games[PLATE] ??= emptyGame()).ideas = unbits(REGISTRY.ideas, data);
    // Every find so far belongs to Chapter 1. Later chapters get their own section tag.
    if (tag === TAG.finds) chapter('fuel-up').finds = unbits(REGISTRY.finds, data);
  }
  return { ok: true, progress: p };
}
