import { getFood } from '../../foods/foods';
import { foodImage, roundRect } from '../canvasArt';
import { COLS, deptOf, deptOpen, REGISTERS, ROWS, SLOTS, T, tileAt, type DeptId, type Slot } from './layout';
import { slotPoint, type Walker, type World } from './world';

/**
 * Grocery Quest's store, drawn like a real neighbourhood market: tiled floor, wooden produce crates, glass-door
 * fridges, metal shelving with price strips, bakery shelves, checkout counters with conveyor belts, hanging
 * department signs, and shoppers (the player pushes a cart that fills up). Positions match the game logic exactly.
 */
export const SHELF_RISE = 16;

export interface Flyer {
  food: string;
  x: number;
  y: number;
  t: number;
}

const BODY: Record<string, [string, string]> = { player: ['#5B9BF8', '#2F6BD6'], momo: ['#FF8066', '#D9563F'], sunny: ['#FFD166', '#E5AE25'], bo: ['#48C78E', '#2B9E6A'] };

/** Lighter (amount > 0) or darker (amount < 0) version of a #rrggbb color. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v: number) => Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount));
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/* ------------------------------------------------------------------ people */

function drawCart(ctx: CanvasRenderingContext2D, dx: number, count: number) {
  ctx.save();
  ctx.translate(dx, 0);
  // Wheels
  ctx.fillStyle = '#3A4566';
  for (const wx of [-9, 9]) {
    ctx.beginPath();
    ctx.arc(wx, 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Frame
  ctx.strokeStyle = '#8FA3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(12, -2);
  ctx.stroke();
  // Items peeking out
  const colors = ['#58B67A', '#FF8066', '#FFC94D', '#5B9BF8', '#C98A4F'];
  for (let i = 0; i < Math.min(5, count); i++) {
    ctx.fillStyle = colors[i]!;
    ctx.beginPath();
    ctx.arc(-8 + i * 4, -19 - (i % 2) * 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wire basket
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  roundRect(ctx, -13, -20, 26, 15, 3);
  ctx.fill();
  ctx.strokeStyle = '#8FA3B8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i += 5) {
    ctx.beginPath();
    ctx.moveTo(i, -20);
    ctx.lineTo(i, -5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWalker(ctx: CanvasRenderingContext2D, w: Walker, who: string, cartCount: number | null) {
  const [fill, dark] = BODY[who]!;
  const bob = w.moving ? Math.abs(Math.sin(w.stride * Math.PI)) * 3 : 0;
  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.fillStyle = 'rgba(31,42,85,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // The player pushes a cart; it sits behind them when walking up.
  const cartSide = w.dir === 'left' ? -26 : 26;
  if (cartCount !== null && w.dir === 'up') drawCart(ctx, 0, cartCount);
  const swing = w.moving ? Math.sin(w.stride * Math.PI) * 4 : 0;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(-6 + swing, 1, 5, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - swing, 1, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -bob);
  const body = ctx.createLinearGradient(-15, -36, 15, 0);
  body.addColorStop(0, shade(fill, 0.15));
  body.addColorStop(1, fill);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -18, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly and a highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, -11, 9, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-6, -28, 5, 3, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (w.dir !== 'up') {
    const fx = w.dir === 'left' ? -5 : w.dir === 'right' ? 5 : 0;
    ctx.fillStyle = '#1F2A55';
    ctx.beginPath();
    ctx.arc(fx - 5, -21, 2.6, 0, Math.PI * 2);
    ctx.arc(fx + 5, -21, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(fx - 4.2, -21.8, 0.9, 0, Math.PI * 2);
    ctx.arc(fx + 5.8, -21.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1F2A55';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(fx, -16, 3.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,128,102,0.45)';
    ctx.beginPath();
    ctx.arc(fx - 9, -16, 2.5, 0, Math.PI * 2);
    ctx.arc(fx + 9, -16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (cartCount !== null && w.dir !== 'up') {
    ctx.save();
    ctx.translate(w.x, w.y);
    drawCart(ctx, w.dir === 'down' ? 0 : cartSide, cartCount);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ fixtures */

function foodAt(ctx: CanvasRenderingContext2D, food: string, x: number, y: number, size: number, alpha = 1) {
  const img = foodImage(food);
  if (!img) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  ctx.globalAlpha = 1;
}

function priceTag(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, x - 9, y, 18, 8, 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 9, y, 5, 8);
}

function drawFixture(ctx: CanvasRenderingContext2D, dept: DeptId, c: number, r: number, open: boolean, color: string, slots: Slot[], t: number) {
  const x = c * T;
  const y = r * T;
  const front = y + T * 0.45;
  if (!open) {
    // A covered fixture: coming soon.
    ctx.fillStyle = shade(color, 0.72);
    ctx.fillRect(x, y - SHELF_RISE, T, T * 0.45 + SHELF_RISE);
    ctx.fillStyle = shade(color, 0.6);
    ctx.fillRect(x, front, T, T * 0.55);
    ctx.fillStyle = shade(color, 0.45);
    ctx.fillRect(x, y + T - 6, T, 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    for (let k = 8; k < T; k += 14) {
      ctx.beginPath();
      ctx.moveTo(x + k, y - SHELF_RISE + 2);
      ctx.quadraticCurveTo(x + k + 4, front - 4, x + k - 2, y + T - 4);
      ctx.stroke();
    }
    return;
  }
  if (dept === 'produce') {
    // Wooden crate seen from above, piled with produce, slatted front.
    ctx.fillStyle = '#B98250';
    ctx.fillRect(x, y - SHELF_RISE, T, T * 0.45 + SHELF_RISE);
    ctx.fillStyle = '#8B5A33';
    ctx.fillRect(x + 3, y - SHELF_RISE + 3, T - 6, T * 0.45 + SHELF_RISE - 6);
    ctx.fillStyle = '#D98E4E';
    ctx.fillRect(x, front, T, T * 0.55);
    ctx.fillStyle = '#A26B3D';
    for (let k = 0; k < 3; k++) ctx.fillRect(x, front + 5 + k * 8, T, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + T - 2, y - SHELF_RISE, 2, T + SHELF_RISE);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx - 5, front - 15, 22);
      foodAt(ctx, s.food, sx + 5, front - 13, 22);
      foodAt(ctx, s.food, sx, front - 24, 24);
      priceTag(ctx, sx, front + 13, color);
    }
    return;
  }
  if (dept === 'fridge') {
    // Glass-door fridge: white cabinet, glowing glass, items behind the glass, handles.
    ctx.fillStyle = '#EEF3F8';
    ctx.fillRect(x, y - SHELF_RISE, T, T * 0.45 + SHELF_RISE);
    ctx.fillStyle = '#D5E0EA';
    ctx.fillRect(x, y - SHELF_RISE, T, 4);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx, front - 13, 26);
    }
    const g = ctx.createLinearGradient(0, front, 0, y + T);
    g.addColorStop(0, '#C9F1FF');
    g.addColorStop(1, '#6CCBFF');
    ctx.fillStyle = g;
    ctx.fillRect(x, front, T, T * 0.55);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx, front + 13, 20, 0.85);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + 6, front);
    ctx.lineTo(x + 14, front);
    ctx.lineTo(x + 6, y + T);
    ctx.lineTo(x - 2, y + T);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E9EEF4';
    ctx.fillRect(x, front, 2, T * 0.55);
    ctx.fillRect(x + T / 2 + 6, front + 6, 2.5, 12);
    ctx.fillStyle = 'rgba(125,255,240,0.8)';
    ctx.fillRect(x, front - 2, T, 2);
    return;
  }
  if (dept === 'bakery') {
    // Wooden shelf with bread baskets.
    ctx.fillStyle = '#D6A26C';
    ctx.fillRect(x, y - SHELF_RISE, T, T * 0.45 + SHELF_RISE);
    ctx.fillStyle = '#B98250';
    ctx.fillRect(x, front, T, T * 0.55);
    ctx.fillStyle = '#9C6A3E';
    ctx.fillRect(x, front + 10, T, 2);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      ctx.fillStyle = '#C98A4F';
      ctx.beginPath();
      ctx.ellipse(sx, front - 6, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      foodAt(ctx, s.food, sx, front - 14, 24);
      priceTag(ctx, sx, front + 15, color);
    }
    return;
  }
  // Metal shelving for the pantry, world foods and snacks: stocked rows and a price strip.
  ctx.fillStyle = '#E3E9EF';
  ctx.fillRect(x, y - SHELF_RISE, T, T * 0.45 + SHELF_RISE);
  ctx.fillStyle = '#C9D3DE';
  ctx.fillRect(x, front, T, T * 0.55);
  ctx.fillStyle = '#AEBBCA';
  ctx.fillRect(x, front, T, 3);
  for (const s of slots) {
    const [sx] = slotPoint(s);
    foodAt(ctx, s.food, sx, front - 13, 26);
    foodAt(ctx, s.food, sx - 4, front + 11, 18);
    foodAt(ctx, s.food, sx + 5, front + 11, 18);
  }
  ctx.fillStyle = dept === 'snacks' ? '#FF8066' : dept === 'world' ? '#9B7BF5' : '#FFC94D';
  ctx.fillRect(x, y + T - 7, T, 5);
  for (const s of slots) priceTag(ctx, slotPoint(s)[0], y + T - 9, '#1F2A55');
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x + T - 1, front, 1, T * 0.55);
  void t;
}

function drawRegister(ctx: CanvasRenderingContext2D, c: number, r: number, t: number, calm: boolean) {
  const x = c * T;
  const y = r * T;
  ctx.fillStyle = '#5F6E97';
  ctx.fillRect(x, y + T * 0.5, T, T * 0.5);
  ctx.fillStyle = '#3A4566';
  ctx.fillRect(x, y - 8, T, T * 0.5 + 8);
  // Moving conveyor belt stripes
  ctx.fillStyle = '#2B3452';
  const off = calm ? 0 : (t * 20) % 8;
  for (let k = -8; k < T; k += 8) ctx.fillRect(x + k + off, y - 6, 3, T * 0.5 + 4);
  ctx.fillStyle = '#7E8DB5';
  ctx.fillRect(x, y + T * 0.5 - 3, T, 3);
  // Till screen
  ctx.fillStyle = '#E9EEF4';
  roundRect(ctx, x + T / 2 - 10, y - 30, 20, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#48C78E';
  roundRect(ctx, x + T / 2 - 7, y - 27, 14, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#8FA3B8';
  ctx.fillRect(x + T / 2 - 1.5, y - 14, 3, 8);
}

/* ------------------------------------------------------------------ the store */

const FLOOR_TINT: (string | null)[][] = Array.from({ length: ROWS }, (_, r) =>
  Array.from({ length: COLS }, (_, c) => {
    for (const [dc, dr] of [[0, -1], [0, 1], [0, 0]] as const) {
      const d = deptOf(tileAt(c + dc, r + dr));
      if (d) return d.floor;
    }
    return null;
  }),
);

export function drawStore(ctx: CanvasRenderingContext2D, w: World, view: { scale: number; cssW: number; cssH: number }, unlocked: readonly string[], reach: Slot | null, cart: number, flyers: Flyer[], calm: boolean) {
  const dpr = ctx.canvas.width / view.cssW;
  const viewW = view.cssW / view.scale;
  const viewH = view.cssH / view.scale;
  const camX = Math.max(0, Math.min(COLS * T - viewW, w.player.x - viewW / 2));
  const camY = Math.max(-SHELF_RISE - 40, Math.min(ROWS * T - viewH, w.player.y - viewH / 2));
  ctx.setTransform(view.scale * dpr, 0, 0, view.scale * dpr, -camX * view.scale * dpr, -camY * view.scale * dpr);
  ctx.fillStyle = '#4FAE95';
  ctx.fillRect(camX - 10, camY - 10, viewW + 20, viewH + 20);

  const c0 = Math.max(0, Math.floor(camX / T) - 1);
  const c1 = Math.min(COLS - 1, Math.ceil((camX + viewW) / T) + 1);
  const r0 = Math.max(0, Math.floor(camY / T) - 1);
  const r1 = Math.min(ROWS - 1, Math.ceil((camY + viewH) / T) + 1);

  // Floor: cream tiles with grout and a soft department tint; walls with a skirting board.
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const t = tileAt(c, r);
      const x = c * T;
      const y = r * T;
      if (t === 'W') {
        const back = r === 0;
        ctx.fillStyle = back ? '#7FD3BC' : '#4FAE95';
        ctx.fillRect(x, y, T, T);
        ctx.fillStyle = back ? '#3E9C83' : '#3A9078';
        ctx.fillRect(x, y + T - 10, T, 10);
        if (back && c > 0 && c < COLS - 1) {
          if (c % 6 === 3) {
            // A window onto the street
            ctx.fillStyle = '#8B5A33';
            roundRect(ctx, x + 2, y - 30, T * 2 - 4, 30, 4);
            ctx.fill();
            ctx.fillStyle = '#BFE3FA';
            ctx.fillRect(x + 6, y - 26, T * 2 - 12, 22);
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.fillRect(x + 12, y - 24, 6, 18);
            ctx.fillStyle = '#8B5A33';
            ctx.fillRect(x + T - 1, y - 26, 2, 22);
          } else if (c % 6 === 0) {
            // A framed food poster
            const poster = ['apple', 'carrot', 'milk', 'bread', 'broccoli', 'orange'][c % 6 === 0 ? (c / 6) % 6 : 0]!;
            ctx.fillStyle = '#FFFFFF';
            roundRect(ctx, x + 8, y - 30, T - 16, 32, 4);
            ctx.fill();
            ctx.strokeStyle = '#D4AE80';
            ctx.lineWidth = 3;
            ctx.stroke();
            foodAt(ctx, poster, x + T / 2, y - 14, 24);
          }
        }
        continue;
      }
      ctx.fillStyle = '#ECDDC5';
      ctx.fillRect(x, y, T, T);
      const tint = FLOOR_TINT[r]![c];
      if (tint) {
        ctx.fillStyle = tint;
        ctx.globalAlpha = 0.95;
        ctx.fillRect(x, y, T, T);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = 'rgba(160,140,110,0.1)';
      ctx.fillRect(x, y, T, 1);
      ctx.fillRect(x, y, 1, T);
      if ((r + c) % 2) {
        ctx.fillStyle = 'rgba(160,140,110,0.04)';
        ctx.fillRect(x, y, T, T);
      }
      if (t === 'D') {
        // Entrance: welcome mat and glass doors
        ctx.fillStyle = '#58B67A';
        roundRect(ctx, x + 3, y + 8, T - 6, T - 12, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 7, y + 12, T - 14, T - 20);
      }
    }
  // Light from the ceiling, in soft pools
  if (!calm || calm)
    for (let r = r0; r <= r1; r += 4)
      for (let c = c0; c <= c1; c += 6) {
        const g = ctx.createRadialGradient(c * T + T * 2, r * T + T * 2, 4, c * T + T * 2, r * T + T * 2, T * 3);
        g.addColorStop(0, 'rgba(255,255,255,0.22)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(c * T - T, r * T - T, T * 6, T * 6);
      }

  type Thing = { y: number; draw: () => void };
  const things: Thing[] = [];
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const t = tileAt(c, r);
      const d = deptOf(t);
      if (d) {
        const open = deptOpen(d, unlocked);
        const slots = SLOTS.filter((s) => s.c === c && s.r === r);
        things.push({ y: r * T + T, draw: () => drawFixture(ctx, d.id, c, r, open, d.color, slots, w.time) });
      } else if (t === 'R') things.push({ y: r * T + T, draw: () => drawRegister(ctx, c, r, w.time, calm) });
    }
  for (const s of w.shoppers) things.push({ y: s.y, draw: () => drawWalker(ctx, s, s.who, null) });
  things.push({ y: w.player.y, draw: () => drawWalker(ctx, w.player, 'player', cart) });
  things.sort((a, b) => a.y - b.y);
  for (const th of things) th.draw();

  // Hanging department signs.
  ctx.font = '700 13px Plus Jakarta Sans Variable, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const signed = new Set<string>();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const d = deptOf(tileAt(c, r));
      if (!d || signed.has(`${d.id}-${r}`) || deptOf(tileAt(c - 1, r))?.id === d.id) continue;
      if (signed.has(d.id) && r % 4 !== 2) continue;
      signed.add(`${d.id}-${r}`);
      signed.add(d.id);
      const open = deptOpen(d, unlocked);
      const text = open ? d.name : `${d.name} · ${d.needsText}`;
      const tw = ctx.measureText(text).width + 22;
      const sx = c * T + Math.max(tw / 2, T * 2);
      const sy = r * T - SHELF_RISE - 18;
      ctx.strokeStyle = 'rgba(80,90,110,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - tw / 2 + 10, sy - 12);
      ctx.lineTo(sx - tw / 2 + 10, sy - 28);
      ctx.moveTo(sx + tw / 2 - 10, sy - 12);
      ctx.lineTo(sx + tw / 2 - 10, sy - 28);
      ctx.stroke();
      ctx.fillStyle = 'rgba(31,42,85,0.18)';
      roundRect(ctx, sx - tw / 2, sy - 10, tw, 26, 8);
      ctx.fill();
      ctx.fillStyle = open ? d.color : shade(d.color, -0.15);
      roundRect(ctx, sx - tw / 2, sy - 13, tw, 26, 8);
      ctx.fill();
      ctx.fillStyle = open && (d.id === 'pantry' || d.id === 'bakery') ? '#3A2A14' : '#FFFFFF';
      ctx.fillText(text, sx, sy + 0.5);
    }
  for (const [c, r] of REGISTERS.slice(0, 1)) {
    const tw = 96;
    ctx.fillStyle = '#2F9E5B';
    roundRect(ctx, c * T + T - tw / 2, r * T - 62, tw, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Checkout', c * T + T, r * T - 48.5);
  }

  // What is in reach glows, with its name.
  if (reach) {
    const [sx, sy] = slotPoint(reach);
    const pulse = calm ? 0 : Math.sin(w.time * 6) * 2;
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy - 6, 19 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    const name = getFood(reach.food).name;
    const tw = ctx.measureText(name).width + 20;
    ctx.fillStyle = '#1F2A55';
    roundRect(ctx, sx - tw / 2, sy - 60, tw, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(name, sx, sy - 46.5);
  }

  for (const f of flyers) {
    const img = foodImage(f.food);
    const k = Math.min(1, f.t / 0.45);
    const x = f.x + (w.player.x + 26 - f.x) * k;
    const y = f.y + (w.player.y - 20 - f.y) * k - Math.sin(k * Math.PI) * 40;
    if (img) ctx.drawImage(img, x - 14, y - 14, 28, 28);
  }
}
