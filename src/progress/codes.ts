import { BRAND } from '../brand/brand';
import { REGISTRY } from './registry';
import { sanitize, upgrade, type Progress } from './schema';

/**
 * Restore codes: progress packed into a short text. They hold only which lessons, stickers, rewards, games and
 * levels are done. Codes are read as plain numbers; nothing in them is ever run or shown as text.
 * Layout: format byte, then [tag, length, bytes] sections, then a 16-bit checksum. Unknown tags are skipped.
 * Format 1 codes (Milestone 1) still restore: they are read as a version 1 save and upgraded.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const FORMAT = 2;
const TAG = { completed: 1, games: 2, positions: 3, missions: 4, ideas: 5, finds: 6, lessons: 7, stickers: 8, rewards: 9, levels: 10, blaster: 11, grocery: 12 } as const;
const CAFE = 'build-a-plate';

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

const pack = (body: number[]) => {
  const crc = crc16(body);
  const text = toBase32([...body, crc >> 8, crc & 255]);
  return `${BRAND.restorePrefix}-${(text.match(/.{1,4}/g) ?? []).join('-')}`;
};

/** True for a lesson sticker whose lesson is finished. */
const impliedSticker = (id: string, lessons: Record<string, number>) => id.startsWith('sticker-') && (lessons[id.slice(8)] ?? 0) > 0;

/** Stars (0 to 3) for each level in `list`, two bits each. */
function packStars(list: readonly string[], best: Record<string, number>): number[] {
  const out: number[] = [];
  list.forEach((id, i) => {
    const stars = Math.min(best[id] ?? 0, 3);
    if (!stars) return;
    while (out.length <= i >> 2) out.push(0);
    out[i >> 2]! |= stars << ((i & 3) * 2);
  });
  return out;
}
function unpackStars(list: readonly string[], bytes: readonly number[]): Record<string, number> {
  const out: Record<string, number> = {};
  bytes.forEach((byte, n) => {
    for (let k = 0; k < 4; k++) {
      const id = list[n * 4 + k];
      const stars = (byte >> (k * 2)) & 3;
      if (id && stars) out[id] = stars;
    }
  });
  return out;
}

export function makeCode(p: Progress): string {
  const levels = packStars(REGISTRY.levels, p.games[CAFE]?.levels ?? {});
  const sections: [number, number[]][] = [
    [TAG.lessons, bits(REGISTRY.lessons, (id) => (p.lessons[id] ?? 0) > 0)],
    [TAG.games, bits(REGISTRY.games, (id) => p.unlockedGames.includes(id))],
    // A finished lesson always gives sticker-<lesson>, so those are implied and left out to keep codes short.
    [TAG.stickers, bits(REGISTRY.stickers, (id) => p.stickers.includes(id) && !impliedSticker(id, p.lessons))],
    [TAG.rewards, bits(REGISTRY.rewards, (id) => p.rewards.includes(id))],
    [TAG.levels, levels],
    [TAG.blaster, packStars(REGISTRY.blasterLevels, p.games['snack-blaster']?.levels ?? {})],
    [TAG.grocery, packStars(REGISTRY.groceryLevels, p.games['grocery-quest']?.levels ?? {})],
  ];
  const body: number[] = [FORMAT];
  for (const [tag, data] of sections) if (data.length) body.push(tag, data.length, ...data);
  return pack(body);
}

export type CodeResult = { ok: true; progress: Progress } | { ok: false; reason: 'empty' | 'typo' | 'newer' };

function readSections(body: number[]): Map<number, number[]> | null {
  const out = new Map<number, number[]>();
  for (let i = 1; i < body.length; ) {
    const tag = body[i]!;
    const len = body[i + 1];
    if (len === undefined || i + 2 + len > body.length) return null;
    out.set(tag, body.slice(i + 2, i + 2 + len));
    i += 2 + len;
  }
  return out;
}

/** A Milestone 1 code becomes a version 1 save, then goes through the normal upgrade. */
function fromFormat1(s: Map<number, number[]>): Progress {
  const chapters: Record<string, { position: number; furthest: number; completed: boolean; finds: string[] }> = {};
  const chapter = (id: string) => (chapters[id] ??= { position: 0, furthest: 0, completed: false, finds: [] });
  unbits(REGISTRY.chapters, s.get(TAG.completed) ?? []).forEach((id) => (chapter(id).completed = true));
  (s.get(TAG.positions) ?? []).forEach((b, n) => {
    const id = REGISTRY.chapters[n];
    if (!id || b === 0) return;
    chapter(id).position = b & 15;
    chapter(id).furthest = Math.max(b >> 4, b & 15);
  });
  if (s.has(TAG.finds)) chapter('fuel-up').finds = unbits(REGISTRY.finds, s.get(TAG.finds)!);
  const v1 = {
    version: 1,
    chapters,
    unlockedGames: unbits(REGISTRY.games, s.get(TAG.games) ?? []),
    games: { [CAFE]: { missions: unbits(REGISTRY.missions, s.get(TAG.missions) ?? []), ideas: unbits(REGISTRY.ideas, s.get(TAG.ideas) ?? []) } },
  };
  return sanitize(upgrade(v1) ?? {});
}

export function readCode(input: string): CodeResult {
  let text = input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 400);
  if (text.startsWith(BRAND.restorePrefix)) text = text.slice(BRAND.restorePrefix.length);
  if (!text) return { ok: false, reason: 'empty' };
  text = text.replace(/O/g, '0').replace(/[IL]/g, '1');
  const bytes = fromBase32(text);
  if (!bytes || bytes.length < 3) return { ok: false, reason: 'typo' };
  const body = bytes.slice(0, -2);
  if (crc16(body) !== ((bytes[bytes.length - 2]! << 8) | bytes[bytes.length - 1]!)) return { ok: false, reason: 'typo' };
  const format = body[0]!;
  if (format > FORMAT || format < 1) return { ok: false, reason: 'newer' };
  const s = readSections(body);
  if (!s) return { ok: false, reason: 'typo' };
  if (format === 1) return { ok: true, progress: fromFormat1(s) };

  const p = sanitize({ version: 2 });
  for (const id of unbits(REGISTRY.lessons, s.get(TAG.lessons) ?? [])) p.lessons[id] = 1;
  p.unlockedGames = unbits(REGISTRY.games, s.get(TAG.games) ?? []);
  const listed = new Set(unbits(REGISTRY.stickers, s.get(TAG.stickers) ?? []));
  p.stickers = REGISTRY.stickers.filter((id) => listed.has(id) || impliedSticker(id, p.lessons));
  p.rewards = unbits(REGISTRY.rewards, s.get(TAG.rewards) ?? []);
  const games: [string, readonly string[], number][] = [[CAFE, REGISTRY.levels, TAG.levels], ['snack-blaster', REGISTRY.blasterLevels, TAG.blaster], ['grocery-quest', REGISTRY.groceryLevels, TAG.grocery]];
  for (const [game, list, tag] of games) {
    const levels = unpackStars(list, s.get(tag) ?? []);
    if (Object.keys(levels).length) p.games[game] = { levels };
  }
  return { ok: true, progress: p };
}

/** Tests only: builds a Milestone 1 code, to prove old codes keep working. */
export function makeFormat1Code(v1: { chapters?: Record<string, { completed?: boolean; finds?: string[] }>; unlockedGames?: string[] }): string {
  const sections: [number, number[]][] = [
    [TAG.completed, bits(REGISTRY.chapters, (id) => v1.chapters?.[id]?.completed === true)],
    [TAG.games, bits(REGISTRY.games, (id) => v1.unlockedGames?.includes(id) ?? false)],
    [TAG.finds, bits(REGISTRY.finds, (id) => v1.chapters?.['fuel-up']?.finds?.includes(id) ?? false)],
  ];
  const body = [1];
  for (const [tag, data] of sections) if (data.length) body.push(tag, data.length, ...data);
  return pack(body);
}
