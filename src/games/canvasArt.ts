import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FoodArt } from '../art/foodArt';

/**
 * Food drawings for canvas games. The same SVG art as the rest of the site, turned into images once
 * and kept. Images are data URLs, which the Content Security Policy allows (img-src data:).
 */
const cache = new Map<string, HTMLImageElement>();
const bitmaps = new Map<string, HTMLCanvasElement>();
/** Big enough to stay sharp at the largest size a game draws a food (48 CSS px on a 3x screen). */
const RASTER = 160;

/**
 * Drawing an SVG image onto a canvas makes the browser re-render the vector art on every call, which adds up to
 * hundreds of renders a frame in the store. Each food is rendered to a bitmap once instead, and that is drawn.
 */
export function foodImage(id: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const done = bitmaps.get(id);
  if (done) return done;
  let img = cache.get(id);
  if (!img) {
    let svg = renderToStaticMarkup(createElement(FoodArt, { id, size: 128, shadow: false }));
    if (!svg.includes('xmlns=')) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    img = document.createElement('img');
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    cache.set(id, img);
  }
  if (!img.complete || img.naturalWidth === 0) return null;
  const c = document.createElement('canvas');
  c.width = c.height = RASTER;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, RASTER, RASTER);
  bitmaps.set(id, c);
  cache.delete(id);
  return c;
}

export const preloadFoods = (ids: readonly string[]) => ids.forEach((id) => foodImage(id));

/** Rounded rectangle path. */
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Sizes a canvas for the screen's pixel density. Returns the scale from world units to CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, worldW: number, worldH: number, maxW: number, maxH: number): number {
  const scale = Math.max(0.3, Math.min(maxW / worldW, maxH / worldH));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = Math.round(worldW * scale);
  const cssH = Math.round(worldH * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  return scale;
}
