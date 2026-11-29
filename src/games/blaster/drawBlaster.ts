import { foodImage, roundRect } from '../canvasArt';
import { factFor } from './missions';
import { H, PLAYER_Y, TARGET_R, W, type BlasterState } from './model';

/**
 * Snack Blaster's canvas: a see-through playfield in front of the galaxy backdrop, foods in glass bubbles, glowing
 * bolts, the Pip Pod, and a scanner that shows the real nutrition number of the food above the ship (never whether
 * it is a target: choosing is the game).
 */

/** The food the scanner reads: the lowest bubble roughly above the ship. */
export function scanned(s: BlasterState) {
  let best: BlasterState['targets'][number] | null = null;
  for (const t of s.targets) {
    if (t.power || !t.food) continue;
    if (Math.abs(t.x - s.player.x) > TARGET_R + 4 || t.y > PLAYER_Y - 50) continue;
    if (!best || t.y > best.y) best = t;
  }
  return best;
}

function bubble(ctx: CanvasRenderingContext2D, r: number, gold: boolean) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r);
  if (gold) {
    g.addColorStop(0, 'rgba(255,250,220,0.98)');
    g.addColorStop(0.3, 'rgba(255,224,130,0.6)');
    g.addColorStop(1, 'rgba(255,196,60,0.55)');
  } else {
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.32)');
    g.addColorStop(0.8, 'rgba(160,205,255,0.16)');
    g.addColorStop(1, 'rgba(170,215,255,0.42)');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = gold ? 'rgba(255,214,102,0.95)' : 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function pipPod(ctx: CanvasRenderingContext2D, x: number, recoil: number, t: number, calm: boolean) {
  ctx.save();
  ctx.translate(x, PLAYER_Y);
  // Engine glow and flame
  const flick = calm ? 1 : 0.85 + Math.sin(t * 40) * 0.15;
  const fl = ctx.createRadialGradient(0, 34, 1, 0, 34, 22 * flick);
  fl.addColorStop(0, 'rgba(255,255,255,1)');
  fl.addColorStop(0.35, 'rgba(255,210,63,0.95)');
  fl.addColorStop(0.7, 'rgba(255,138,61,0.7)');
  fl.addColorStop(1, 'rgba(255,138,61,0)');
  ctx.fillStyle = fl;
  ctx.beginPath();
  ctx.ellipse(0, 36, 11, 20 * flick, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wings
  ctx.fillStyle = '#FF8066';
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(-36, 12, -34, 30);
  ctx.lineTo(-14, 24);
  ctx.closePath();
  ctx.moveTo(16, 2);
  ctx.quadraticCurveTo(36, 12, 34, 30);
  ctx.lineTo(14, 24);
  ctx.closePath();
  ctx.fill();
  // Nozzle (kicks back when firing)
  ctx.fillStyle = '#C6D2E6';
  roundRect(ctx, -6, -40 + recoil * 6, 12, 16, 4);
  ctx.fill();
  // Hull
  const hull = ctx.createLinearGradient(-18, 0, 18, 0);
  hull.addColorStop(0, '#F4F7FC');
  hull.addColorStop(0.55, '#E3E9F4');
  hull.addColorStop(0.56, '#C6D2E6');
  hull.addColorStop(1, '#B7C4DC');
  ctx.fillStyle = hull;
  roundRect(ctx, -18, -14, 36, 42, 14);
  ctx.fill();
  ctx.fillStyle = '#2F6FE4';
  roundRect(ctx, -18, 18, 36, 10, 5);
  ctx.fill();
  // Dome with Pip inside
  ctx.fillStyle = 'rgba(200,230,255,0.45)';
  ctx.beginPath();
  ctx.arc(0, -16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6D4AE0';
  ctx.beginPath();
  ctx.arc(0, -11, 9, 0, Math.PI);
  ctx.lineTo(-9, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#E6EEFC';
  roundRect(ctx, -4, -27, 8, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#2F6FE4';
  roundRect(ctx, -5, -29, 10, 3, 1.5);
  ctx.fill();
  ctx.fillStyle = '#1F2A55';
  ctx.beginPath();
  ctx.arc(-3.2, -15, 1.6, 0, Math.PI * 2);
  ctx.arc(3.2, -15, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -16, 15, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();
}

export function drawBlaster(ctx: CanvasRenderingContext2D, s: BlasterState, scale: number, calm: boolean) {
  const dpr = ctx.canvas.width / (W * scale);
  const shake = !calm && s.shake > 0 ? (s.shake / 0.12) * 3 : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, Math.sin(s.time * 90) * shake * scale * dpr, 0);

  // A see-through playfield: the galaxy behind shows, but the play area stays easy to read.
  const field = ctx.createLinearGradient(0, 0, 0, H);
  field.addColorStop(0, s.bonus ? 'rgba(80,50,150,0.55)' : 'rgba(10,16,52,0.42)');
  field.addColorStop(1, s.bonus ? 'rgba(130,90,214,0.55)' : 'rgba(40,46,120,0.5)');
  ctx.fillStyle = field;
  ctx.fillRect(-10, 0, W + 20, H);
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % W;
    const y = calm ? (i * 61) % H : (((i * 61 + s.time * (20 + (i % 4) * 14)) % (H + 20)) + H + 20) % (H + 20) - 10;
    ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 3) * 0.12})`;
    ctx.beginPath();
    ctx.arc(x, y, i % 7 === 0 ? 1.8 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Launch pad glow under the ship
  const pad = ctx.createRadialGradient(s.player.x, H + 30, 10, s.player.x, H + 30, 140);
  pad.addColorStop(0, 'rgba(124,243,255,0.3)');
  pad.addColorStop(1, 'rgba(124,243,255,0)');
  ctx.fillStyle = pad;
  ctx.fillRect(0, H - 140, W, 140);

  for (const r of s.rings) {
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = r.life / 0.35;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(r.x, r.y, TARGET_R + (1 - r.life / 0.35) * 28, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Scanner: a faint beam, a reticle and the real number. It never says whether the food is a target.
  const scan = s.bonus ? null : scanned(s);
  if (scan) {
    ctx.strokeStyle = 'rgba(124,243,255,0.35)';
    ctx.setLineDash([4, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.player.x, PLAYER_Y - 40);
    ctx.lineTo(scan.x, scan.y + TARGET_R + 4);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const t of s.targets) {
    ctx.save();
    ctx.translate(t.x, t.y);
    if (t.power) {
      ctx.rotate(t.age * 1.5);
      ctx.fillStyle = '#3ED38A';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      roundRect(ctx, -TARGET_R, -TARGET_R * 0.45, TARGET_R * 2, TARGET_R * 0.9, TARGET_R * 0.45);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    const wob = calm ? 0 : Math.sin(t.age * 4 + t.phase) * 1.5;
    bubble(ctx, TARGET_R + wob, s.bonus);
    const img = t.food ? foodImage(t.food) : null;
    if (img) ctx.drawImage(img, -24, -24, 48, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(-TARGET_R * 0.42, -TARGET_R * 0.46, 5, 3, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (scan) {
    // Reticle corners around the scanned food
    const r = TARGET_R + 8;
    ctx.strokeStyle = '#7CF3FF';
    ctx.lineWidth = 3;
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(scan.x + sx * r, scan.y + sy * (r - 9));
      ctx.lineTo(scan.x + sx * r, scan.y + sy * r);
      ctx.lineTo(scan.x + sx * (r - 9), scan.y + sy * r);
      ctx.stroke();
    }
    // The number card
    const text = factFor(s.mission, scan.food!);
    ctx.font = '700 13px Plus Jakarta Sans Variable, Segoe UI, sans-serif';
    const w = Math.min(W - 12, ctx.measureText(text).width + 34);
    const x = Math.max(6, Math.min(W - w - 6, scan.x - w / 2));
    const y = scan.y - TARGET_R - 40 < 8 ? scan.y + TARGET_R + 12 : scan.y - TARGET_R - 40;
    ctx.fillStyle = 'rgba(10,30,70,0.88)';
    roundRect(ctx, x, y, w, 28, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(124,243,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#7CF3FF';
    ctx.beginPath();
    ctx.arc(x + 13, y + 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 23, y + 15, w - 30);
  }

  for (const sh of s.shots) {
    ctx.fillStyle = 'rgba(124,243,255,0.35)';
    roundRect(ctx, sh.x - sh.r * 1.4, sh.y - sh.r * 2.6, sh.r * 2.8, sh.r * 5.2, sh.r * 1.4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, sh.x - sh.r * 0.6, sh.y - sh.r * 1.8, sh.r * 1.2, sh.r * 3.6, sh.r * 0.6);
    ctx.fill();
  }

  pipPod(ctx, s.player.x, s.player.recoil, s.time, calm);

  if (!calm)
    for (const q of s.particles) {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.globalAlpha = 1;
  ctx.font = '700 14px Plus Jakarta Sans Variable, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const q of s.popups) {
    const w = ctx.measureText(q.text).width + 22;
    const px = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, q.x));
    ctx.globalAlpha = Math.min(1, q.life * 2);
    ctx.fillStyle = q.good ? '#E8FFF1' : '#FFF4E4';
    roundRect(ctx, px - w / 2, q.y - 15, w, 30, 15);
    ctx.fill();
    ctx.strokeStyle = q.good ? '#2B9E6A' : '#E0A100';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1F2A55';
    ctx.fillText(q.text, px, q.y + 1);
  }
  ctx.globalAlpha = 1;
}
