// @ts-check
/**
 * Cloudflare Pages route for the Recipe Helper: POST /api/kitchen on munchlabs.pages.dev.
 * It runs the same handler as Vercel (api/kitchen.js). KEYGEN_URL and KEYGEN_TOKEN come from the Pages project's
 * secrets (context.env) and stay on the server; the browser only gets the answer.
 */
import { POST } from '../../api/kitchen.js';

/** @param {{ request: Request, env: Record<string, string | undefined> }} context */
export async function onRequestPost({ request, env }) {
  for (const k of ['KEYGEN_URL', 'KEYGEN_TOKEN', 'OPENAI_MODEL']) if (env[k] && !process.env[k]) process.env[k] = env[k];
  return POST(request);
}
