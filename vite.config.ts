import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { BRAND } from './src/brand/brand';

// Blocks every request that isn't to this site. Production only: the dev server injects inline code.
const CSP =
  "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'";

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
      // Dev server only: runs the Kitchen helper's server code (api/kitchen.js) at /api/kitchen, as Vercel does in
      // production, so `npm run dev` can use the language model. The key stays in this Node process.
      name: 'dev-api',
      configureServer(server) {
        server.middlewares.use('/api/kitchen', async (req, res, next) => {
          if (req.method !== 'POST') return next();
          try {
            const chunks: Buffer[] = [];
            for await (const c of req) chunks.push(c as Buffer);
            const headers = new Headers();
            for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
            const mod = (await server.ssrLoadModule('/api/kitchen.js')) as { POST: (r: Request) => Promise<Response> };
            const out = await mod.POST(new Request(`http://${req.headers.host}/api/kitchen`, { method: 'POST', headers, body: Buffer.concat(chunks) }));
            res.statusCode = out.status;
            out.headers.forEach((v, k) => res.setHeader(k, v));
            res.end(await out.text());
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
