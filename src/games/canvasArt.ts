import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FoodArt } from '../art/foodArt';

/**
 * Food drawings for canvas games. The same SVG art as the rest of the site, turned into images once
 * and kept. Images are data URLs, which the Content Security Policy allows (img-src data:).
 */
const cache = new Map<string, HTMLImageElement>();

export function foodImage(id: string): HTMLImageElement | null {
  if (typeof document === 'undefined') return null;
  let img = cache.get(id);
  if (!img) {
    let svg = renderToStaticMarkup(createElement(FoodArt, { id, size: 128, shadow: false }));
    if (!svg.includes('xmlns=')) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    img = document.createElement('img');
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    cache.set(id, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** Starts loading every image a game will need, so the first frames aren't empty. */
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
