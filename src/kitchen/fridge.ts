/**
 * Snap your fridge, in the browser: shrinks the photo (at most 768 pixels across, as a JPEG of about 100 KB), sends it
 * once to /api/fridge, and gets back the foods the Kitchen's recipes use that an AI could see. Nothing is kept.
 */
export const FRIDGE_API = '/api/fridge';
const SIDE = 768;

/** The photo as a small JPEG data URL. */
export async function shrinkPhoto(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', 0.72);
}

export type FridgeResult = { ok: true; foods: string[] } | { ok: false; message: string };

export async function findFoods(file: Blob, fetcher: typeof fetch = fetch): Promise<FridgeResult> {
  let image: string;
  try {
    image = await shrinkPhoto(file);
  } catch {
    return { ok: false, message: 'That photo couldn’t be opened. Please try another one.' };
  }
  try {
    const res = await fetcher(FRIDGE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image }), signal: AbortSignal.timeout(40_000) });
    const body = (await res.json().catch(() => null)) as { foods?: unknown; error?: { message?: unknown } } | null;
    if (!res.ok || !body || !Array.isArray(body.foods)) return { ok: false, message: typeof body?.error?.message === 'string' ? body.error.message : 'The photo helper isn’t available right now. You can tap or type a question instead.' };
    return { ok: true, foods: body.foods.filter((x): x is string => typeof x === 'string').slice(0, 10) };
  } catch {
    return { ok: false, message: 'The photo helper isn’t available right now. You can tap or type a question instead.' };
  }
}
