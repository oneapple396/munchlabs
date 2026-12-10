import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { BRAND } from './src/brand/brand';

// Blocks every request that isn't to this site. Production only: the dev server injects inline code.
const CSP =
  "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; form-action 'none'; base-uri 'none'; object-src 'none'";

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'brand-head',
      transformIndexHtml(html, ctx) {
        const csp = ctx.server ? '' : `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;
        return html.replace('<!--brand-head-->', `${csp}<title>${BRAND.name}</title><meta name="description" content="${BRAND.description}" />`);
      },
    },
    {
      // Dev server only: runs the AI routes (api/kitchen.js, api/pip.js, api/fridge.js) and the voice (api/voice.js) at /api/…, as Vercel does in
      // production, so `npm run dev` can use the language model. The key stays in this Node process.
      name: 'dev-api',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const route = /^\/api\/(kitchen|pip|fridge|quest|checkup|voice)\b/.exec(req.url ?? '')?.[1];
          if (!route) return next();
          if (req.method !== 'POST' && !(route === 'voice' && req.method === 'GET')) return next();
          try {
            const chunks: Buffer[] = [];
            for await (const c of req) chunks.push(c as Buffer);
            const headers = new Headers();
            for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
            const mod = (await server.ssrLoadModule(`/api/${route}.js`)) as { POST: (r: Request) => Promise<Response>; GET?: () => Promise<Response> };
            const out = req.method === 'GET' ? await mod.GET!() : await mod.POST(new Request(`http://${req.headers.host}/api/${route}`, { method: 'POST', headers, body: Buffer.concat(chunks) }));
            res.statusCode = out.status;
            out.headers.forEach((v, k) => res.setHeader(k, v));
            res.end(Buffer.from(await out.arrayBuffer()));
          } catch (err) {
            next(err);
          }
        });
      },
    },
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    testTimeout: 20000,
  },
});
