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
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    testTimeout: 20000,
  },
});
