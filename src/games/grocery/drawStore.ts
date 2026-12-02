import { getFood } from '../../foods/foods';
import { foodImage, roundRect } from '../canvasArt';
import { COLS, deptOf, deptOpen, REGISTERS, ROWS, SLOTS, T, tileAt, type DeptId, type Slot } from './layout';
import { slotPoint, type Walker, type World } from './world';

/**
 * Grocery Quest's store, drawn like a real neighbourhood market: tiled floor, wooden produce crates, glass-door
 * fridges, metal shelving with price strips, bakery shelves, checkout counters with conveyor belts, hanging
 * department signs, and shoppers (the player pushes a cart that fills up). Positions match the game logic exactly.
 */
export const SHELF_RISE = 28;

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
  // Soft, rounded body: light from the upper left, a darker core, a faint rim of bounce light.
  const body = ctx.createRadialGradient(-6, -26, 2, 0, -18, 20);
  body.addColorStop(0, shade(fill, 0.32));
  body.addColorStop(0.55, fill);
  body.addColorStop(1, shade(dark, -0.08));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -18, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  const belly = ctx.createRadialGradient(0, -9, 1, 0, -9, 11);
  belly.addColorStop(0, 'rgba(255,255,255,0.45)');
  belly.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(0, -10, 11, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const spec = ctx.createRadialGradient(-6, -28, 0, -6, -28, 6);
  spec.addColorStop(0, 'rgba(255,255,255,0.7)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.ellipse(-6, -28, 7, 5, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (w.dir !== 'up') {
    const fx = w.dir === 'left' ? -5 : w.dir === 'right' ? 5 : 0;
    // Glossy dark eyes with a catchlight, a thin smile and soft blush.
    ctx.fillStyle = '#232838';
    ctx.beginPath();
    ctx.ellipse(fx - 4.5, -21, 2.2, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, -21, 2.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(fx - 3.7, -22.1, 0.85, 0, Math.PI * 2);
    ctx.arc(fx + 5.3, -22.1, 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#232838';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(fx, -16.5, 2.6, 0.35, Math.PI - 0.35);
    ctx.stroke();
    for (const bx of [fx - 9, fx + 9]) {
      const bl = ctx.createRadialGradient(bx, -16, 0, bx, -16, 3.5);
      bl.addColorStop(0, 'rgba(255,122,110,0.45)');
      bl.addColorStop(1, 'rgba(255,122,110,0)');
      ctx.fillStyle = bl;
      ctx.beginPath();
      ctx.arc(bx, -16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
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

/** A vertical gradient fill for one rectangle. */
function vgrad(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/**
 * Every fixture is a box seen from above and in front: a lit top surface, a front face with its stock, end panels
 * where a run of shelves starts or stops, and a soft shadow on the floor (drawn first, under everything).
 */
const TOP_END = 0.42; // where the top surface meets the front face, as a share of the tile

export function fixtureShadow(ctx: CanvasRenderingContext2D, c: number, r: number, endRight: boolean) {
  const x = c * T;
  const y = r * T;
  const g = ctx.createLinearGradient(0, y + T, 0, y + T + 16);
  g.addColorStop(0, 'rgba(70,45,20,0.30)');
  g.addColorStop(1, 'rgba(70,45,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 2, y + T, T + 4, 16);
  if (endRight) {
    const s = ctx.createLinearGradient(x + T, 0, x + T + 12, 0);
    s.addColorStop(0, 'rgba(70,45,20,0.22)');
    s.addColorStop(1, 'rgba(70,45,20,0)');
    ctx.fillStyle = s;
    ctx.fillRect(x + T, y - SHELF_RISE + 6, 12, T + SHELF_RISE + 4);
  }
}

function endPanels(ctx: CanvasRenderingContext2D, x: number, y: number, left: boolean, right: boolean, side: string, edge: string) {
  const top = y - SHELF_RISE;
  if (left) {
    ctx.fillStyle = side;
    ctx.fillRect(x, top, 5, T + SHELF_RISE);
    ctx.fillStyle = edge;
    ctx.fillRect(x, top, 1.5, T + SHELF_RISE);
  }
  if (right) {
    ctx.fillStyle = side;
    ctx.fillRect(x + T - 5, top, 5, T + SHELF_RISE);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + T - 1.5, top, 1.5, T + SHELF_RISE);
  }
}

function drawFixture(ctx: CanvasRenderingContext2D, dept: DeptId, c: number, r: number, open: boolean, color: string, slots: Slot[], left: boolean, right: boolean) {
  const x = c * T;
  const y = r * T;
  const top = y - SHELF_RISE;
  const front = y + T * TOP_END;
  const faceH = y + T - front;
  if (!open) {
    // A fixture under a dust cover, in its department's colour: coming soon.
    vgrad(ctx, x, top, T, front - top, shade(color, 0.78), shade(color, 0.62));
    vgrad(ctx, x, front, T, faceH, shade(color, 0.55), shade(color, 0.38));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    for (let k = 8; k < T; k += 14) {
      ctx.beginPath();
      ctx.moveTo(x + k, top + 3);
      ctx.quadraticCurveTo(x + k + 5, front - 2, x + k - 2, y + T - 3);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, front - 1.5, T, 1.5);
    endPanels(ctx, x, y, left, right, shade(color, 0.3), 'rgba(255,255,255,0.5)');
    return;
  }

  if (dept === 'produce') {
    // A tilted wooden bin heaped with produce, plank front with a chalkboard sign.
    vgrad(ctx, x, top, T, front - top, '#8B5A33', '#6E4424');
    ctx.fillStyle = '#5A361C';
    ctx.fillRect(x + 3, top + 3, T - 6, front - top - 3);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      // Three rows, back to front, so the heap looks piled up
      foodAt(ctx, s.food, sx - 6, top + 10, 20);
      foodAt(ctx, s.food, sx + 6, top + 11, 20);
      foodAt(ctx, s.food, sx, top + 20, 22);
      foodAt(ctx, s.food, sx - 7, front - 9, 22);
      foodAt(ctx, s.food, sx + 7, front - 8, 22);
    }
    ctx.fillStyle = '#C98A4F';
    ctx.fillRect(x, front - 3, T, 4);
    vgrad(ctx, x, front + 1, T, faceH - 1, '#DDA061', '#B47840');
    ctx.fillStyle = 'rgba(90,54,28,0.55)';
    for (let k = 0; k < 3; k++) ctx.fillRect(x, front + 8 + k * 8, T, 1.5);
    ctx.fillStyle = '#5A361C';
    for (const nx of [x + 4, x + T - 6]) for (let k = 0; k < 3; k++) ctx.fillRect(nx, front + 4 + k * 8, 2, 2);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      ctx.fillStyle = '#2E3B33';
      roundRect(ctx, sx - 8, front + 8, 16, 11, 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(sx - 5, front + 12, 10, 1.6);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(sx - 5, front + 15, 7, 1.2);
    }
    endPanels(ctx, x, y, left, right, '#7A4C29', 'rgba(255,220,170,0.6)');
    return;
  }

  if (dept === 'fridge') {
    // A glass-door cooler: steel top with a vent, lit glass doors with two stocked shelves, handles and a glow strip.
    vgrad(ctx, x, top, T, front - top, '#F4F7FA', '#D6DEE7');
    ctx.fillStyle = '#B7C3D0';
    for (let k = 6; k < T - 4; k += 6) ctx.fillRect(x + k, top + 6, 3, 1.5);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx, front - 10, 22);
    }
    ctx.fillStyle = '#8A97A8';
    ctx.fillRect(x, front - 2, T, 3);
    const g = ctx.createLinearGradient(0, front, 0, y + T);
    g.addColorStop(0, '#F2FDFF');
    g.addColorStop(0.5, '#BDEBFF');
    g.addColorStop(1, '#7CCDF5');
    ctx.fillStyle = g;
    ctx.fillRect(x, front + 1, T, faceH - 5);
    ctx.fillStyle = 'rgba(120,210,255,0.9)';
    ctx.fillRect(x + 2, front + 2, T - 4, 2);
    ctx.fillStyle = 'rgba(80,110,140,0.35)';
    ctx.fillRect(x, front + faceH * 0.55, T, 1.5);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx - 4, front + 8, 15, 0.95);
      foodAt(ctx, s.food, sx + 5, front + 8, 15, 0.95);
      foodAt(ctx, s.food, sx, front + faceH * 0.55 + 7, 15, 0.9);
    }
    // Door frames, glass glare and handles
    ctx.fillStyle = '#C5D0DC';
    ctx.fillRect(x, front + 1, 2, faceH - 5);
    ctx.fillRect(x + T / 2 - 1, front + 1, 2, faceH - 5);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (const gx of [x + 4, x + T / 2 + 4]) {
      ctx.beginPath();
      ctx.moveTo(gx, front + faceH - 5);
      ctx.lineTo(gx + 6, front + 1);
      ctx.lineTo(gx + 10, front + 1);
      ctx.lineTo(gx + 4, front + faceH - 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#7C8899';
    ctx.fillRect(x + T / 2 - 6, front + 6, 2, 12);
    ctx.fillRect(x + T - 6, front + 6, 2, 12);
    ctx.fillStyle = '#3A4566';
    ctx.fillRect(x, y + T - 4, T, 4);
    endPanels(ctx, x, y, left, right, '#AEBACB', 'rgba(255,255,255,0.8)');
    return;
  }

  if (dept === 'bakery') {
    // Warm wooden racks with wicker baskets of bread on two tiers.
    vgrad(ctx, x, top, T, front - top, '#E2B07A', '#C99459');
    for (const s of slots) {
      const [sx] = slotPoint(s);
      ctx.fillStyle = '#A8723F';
      ctx.beginPath();
      ctx.ellipse(sx, front - 10, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C98A4F';
      ctx.beginPath();
      ctx.ellipse(sx, front - 11, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      foodAt(ctx, s.food, sx, front - 16, 24);
    }
    vgrad(ctx, x, front, T, faceH, '#9C6A3E', '#7A4F2B');
    ctx.fillStyle = 'rgba(40,20,5,0.35)';
    ctx.fillRect(x + 2, front + 2, T - 4, faceH - 6);
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx - 4, front + 10, 16);
      foodAt(ctx, s.food, sx + 5, front + 11, 16);
      priceTag(ctx, sx, front + faceH - 11, color);
    }
    ctx.fillStyle = '#D6A26C';
    ctx.fillRect(x, front + faceH - 4, T, 4);
    endPanels(ctx, x, y, left, right, '#8A5A30', 'rgba(255,230,190,0.6)');
    return;
  }

  // Steel shelving for the pantry, world foods and snacks: a stocked top, two lit tiers and a coloured price rail.
  const rail = dept === 'snacks' ? '#FF8066' : dept === 'world' ? '#9B7BF5' : '#FFC94D';
  vgrad(ctx, x, top, T, front - top, '#F1F4F7', '#D3DBE4');
  for (const s of slots) {
    const [sx] = slotPoint(s);
    foodAt(ctx, s.food, sx - 5, top + 13, 18);
    foodAt(ctx, s.food, sx + 5, top + 14, 18);
    foodAt(ctx, s.food, sx, front - 9, 22);
  }
  ctx.fillStyle = '#9AA8B8';
  ctx.fillRect(x, front - 2, T, 3);
  const tierH = (faceH - 5) / 2;
  for (let k = 0; k < 2; k++) {
    const ty = front + 1 + k * tierH;
    vgrad(ctx, x, ty, T, tierH, '#56627A', '#7D8AA3');
    for (const s of slots) {
      const [sx] = slotPoint(s);
      foodAt(ctx, s.food, sx - 5, ty + tierH / 2 + 1, 14);
      foodAt(ctx, s.food, sx + 5, ty + tierH / 2 + 1, 14);
    }
    ctx.fillStyle = rail;
    ctx.fillRect(x, ty + tierH - 3, T, 3);
    for (const s of slots) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(slotPoint(s)[0] - 4, ty + tierH - 3, 8, 3);
    }
  }
  ctx.fillStyle = '#2B3452';
  ctx.fillRect(x, y + T - 4, T, 4);
  endPanels(ctx, x, y, left, right, '#9AA8B8', 'rgba(255,255,255,0.9)');
}

function drawRegister(ctx: CanvasRenderingContext2D, c: number, r: number, t: number, calm: boolean) {
  const x = c * T;
  const y = r * T;
  const top = y - 10;
  const front = y + T * 0.48;
  // Counter: a lit top with a moving belt, a front panel, and a side edge.
  vgrad(ctx, x, top, T, front - top, '#4A5578', '#3A4566');
  ctx.fillStyle = '#232A40';
  ctx.fillRect(x + 3, top + 4, T - 6, front - top - 8);
  ctx.fillStyle = '#343D5C';
  const off = calm ? 0 : (t * 20) % 8;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 3, top + 4, T - 6, front - top - 8);
  ctx.clip();
  for (let k = -8; k < T; k += 8) ctx.fillRect(x + k + off, top + 4, 3, front - top - 8);
  ctx.restore();
  vgrad(ctx, x, front, T, y + T - front, '#7887B0', '#55638C');
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, front, T, 2);
  ctx.fillStyle = '#2F9E5B';
  ctx.fillRect(x + 6, front + 8, T - 12, 3);
  // The till on a stand
  ctx.fillStyle = '#8FA3B8';
  ctx.fillRect(x + T / 2 - 1.5, top - 12, 3, 12);
  ctx.fillStyle = '#E9EEF4';
  roundRect(ctx, x + T / 2 - 11, top - 30, 22, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#48C78E';
  roundRect(ctx, x + T / 2 - 8, top - 27, 16, 12, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(x + T / 2 - 6, top - 26, 4, 10);
}

/** Back and side walls with depth: a tall lit back wall with trim, and side walls that fall into shadow. */
function drawWall(ctx: CanvasRenderingContext2D, c: number, r: number) {
  const x = c * T;
  const y = r * T;
  if (r === 0) {
    vgrad(ctx, x, y - 40, T, T + 40, '#9BE0CC', '#5FBFA4');
    ctx.fillStyle = '#3E9C83';
    ctx.fillRect(x, y + T - 12, T, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x, y + T - 12, T, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y - 40, T, 3);
    return;
  }
  if (r === ROWS - 1) {
    vgrad(ctx, x, y, T, T, '#3A9078', '#2E7A66');
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, y, T, 2);
    return;
  }
  const leftWall = c === 0;
  const g = ctx.createLinearGradient(x, 0, x + T, 0);
  g.addColorStop(0, leftWall ? '#3A9078' : '#5FBFA4');
  g.addColorStop(1, leftWall ? '#5FBFA4' : '#3A9078');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, T, T);
}

/** The soft shadow a side wall casts onto the floor next to it (drawn after the floor). */
function wallShadow(ctx: CanvasRenderingContext2D, c: number, r: number) {
  const x = c * T;
  const y = r * T;
  const leftWall = c === 0;
  const s = ctx.createLinearGradient(leftWall ? x + T : x, 0, leftWall ? x + T + 18 : x - 18, 0);
  s.addColorStop(0, 'rgba(40,60,50,0.22)');
  s.addColorStop(1, 'rgba(40,60,50,0)');
  ctx.fillStyle = s;
  ctx.fillRect(leftWall ? x + T : x - 18, y, 18, T);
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
  // The tiled floor in one fill (walls are painted over it below).
  const pattern = floorPattern(ctx, view.scale * dpr);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(Math.max(0, camX - T), Math.max(0, camY - T), viewW + 2 * T, viewH + 2 * T);
  }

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
        drawWall(ctx, c, r);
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
      // Polished tiles: a two-tone checker with grout and a soft gloss (the pattern above), plus a department tint.
      if (!pattern) paintTile(ctx, x, y, (r + c) % 2 === 1);
      const tint = FLOOR_TINT[r]![c];
      if (tint) {
        ctx.fillStyle = tint;
        ctx.globalAlpha = (r + c) % 2 ? 0.7 : 0.9;
        ctx.fillRect(x, y, T, T);
        ctx.globalAlpha = 1;
        // the tint covers the tile, so its grout and gloss go back on top
        paintTileDetail(ctx, x, y);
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
  // Light from the ceiling: warm pools on a fixed grid (so they never slide as the camera moves).
  for (let r = Math.floor(r0 / 4) * 4; r <= r1; r += 4)
    for (let c = Math.floor(c0 / 6) * 6; c <= c1; c += 6) {
      const cx = c * T + T * 3;
      const cy = r * T + T * 2.5;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, T * 3.4);
      g.addColorStop(0, 'rgba(255,250,235,0.34)');
      g.addColorStop(1, 'rgba(255,250,235,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - T * 3.5, cy - T * 3.5, T * 7, T * 7);
    }

  // Shadows on the floor: under every fixture and counter, and along the side walls.
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const t = tileAt(c, r);
      const d = deptOf(t);
      if (d || t === 'R') fixtureShadow(ctx, c, r, tileAt(c + 1, r) !== t);
      else if (t === 'W' && (c === 0 || c === COLS - 1) && r > 0 && r < ROWS - 1) wallShadow(ctx, c, r);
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
        const left = deptOf(tileAt(c - 1, r))?.id !== d.id;
        const right = deptOf(tileAt(c + 1, r))?.id !== d.id;
        things.push({ y: r * T + T, draw: () => drawFixture(ctx, d.id, c, r, open, d.color, slots, left, right) });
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
      // A sign fades when the player walks under it, so it never hides them.
      const under = Math.abs(w.player.x - sx) < tw / 2 + 14 && w.player.y - 20 > sy - 44 && w.player.y - 20 < sy + 34;
      ctx.globalAlpha = under ? 0.3 : 1;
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
      ctx.globalAlpha = 1;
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
    ctx.fillStyle = 'rgba(255,209,102,0.25)';
    ctx.beginPath();
    ctx.arc(sx, sy - 6, 24 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFC800';
    ctx.lineWidth = 5;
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

  // A gentle vignette on the screen's edges, for depth. Drawn in screen space, then the camera is put back, because
  // the game draws its guide arrow in world space after this.
  // It only changes with the screen size, so it is painted once into its own canvas and copied each frame.
  const camera = ctx.getTransform();
  const cached = vignette(view.cssW, view.cssH, dpr);
  if (cached) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(cached, 0, 0);
  } else {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintVignette(ctx, view.cssW, view.cssH);
  }
  ctx.setTransform(camera);
}

function paintVignette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(40,30,20,0)');
  vg.addColorStop(1, 'rgba(40,30,20,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

let vignetteCache: { key: string; canvas: HTMLCanvasElement } | null = null;
function vignette(w: number, h: number, dpr: number): HTMLCanvasElement | null {
  const key = [w, h, dpr].join(':');
  if (vignetteCache?.key === key) return vignetteCache.canvas;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const c = canvas.getContext?.('2d');
  if (!c) return null;
  c.scale(dpr, dpr);
  paintVignette(c, w, h);
  vignetteCache = { key, canvas };
  return canvas;
}

/** One floor tile: its checker colour, then grout and gloss. */
function paintTile(ctx: CanvasRenderingContext2D, x: number, y: number, dark: boolean) {
  ctx.fillStyle = dark ? '#EAD8BB' : '#F3E6CF';
  ctx.fillRect(x, y, T, T);
  paintTileDetail(ctx, x, y);
}
function paintTileDetail(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(140,110,70,0.16)';
  ctx.fillRect(x, y, T, 1.2);
  ctx.fillRect(x, y, 1.2, T);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + T * 0.55, y + 2);
  ctx.lineTo(x + 2, y + T * 0.55);
  ctx.closePath();
  ctx.fill();
}

/**
 * The floor's 2 x 2 tile repeat, painted once at the screen's resolution and reused every frame, so the floor is a
 * single fill instead of four draws per tile. Null where canvases can't be made (tests), and the floor is then
 * painted tile by tile.
 */
let floorCache: { k: number; pattern: CanvasPattern } | null = null;
function floorPattern(ctx: CanvasRenderingContext2D, scale: number): CanvasPattern | null {
  const k = Math.max(1, Math.ceil(scale * 2) / 2);
  if (floorCache?.k === k) return floorCache.pattern;
  if (typeof document === 'undefined' || typeof DOMMatrix === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(2 * T * k);
  canvas.height = Math.round(2 * T * k);
  const c = canvas.getContext?.('2d');
  if (!c) return null;
  c.scale(k, k);
  for (let r = 0; r < 2; r++) for (let col = 0; col < 2; col++) paintTile(c, col * T, r * T, (r + col) % 2 === 1);
  const pattern = ctx.createPattern(canvas, 'repeat');
  if (!pattern) return null;
  pattern.setTransform(new DOMMatrix().scale(1 / k));
  floorCache = { k, pattern };
  return pattern;
}
