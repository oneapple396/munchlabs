// @ts-check
/** Cloudflare Pages route for POST /api/quest: runs the same handler as Vercel (api/quest.js). See functions/api/kitchen.js. */
import { POST } from '../../api/quest.js';

/** @param {{ request: Request, env: Record<string, string | undefined> }} context */
export async function onRequestPost({ request, env }) {
  for (const k of ['KEYGEN_URL', 'KEYGEN_TOKEN', 'OPENAI_MODEL', 'FRIDGE_MODEL']) if (env[k] && !process.env[k]) process.env[k] = env[k];
  return POST(request);
}
