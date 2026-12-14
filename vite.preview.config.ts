import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { pagesPaths } from './scripts/pages-paths';
import { serveLocalTypeface } from './scripts/local-oppo-font.mjs';
import type { Connect } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const localTypeface: Connect.NextHandleFunction = (req, res, next) => {
  const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
  void serveLocalTypeface(req, res, pathname).then(handled => { if (!handled) next(); }, next);
};

export default defineConfig(({ mode }) => {
  const pages = mode === 'github-pages' || mode === 'edgeone-pages';
  const base = mode === 'github-pages' ? '/yuson-studio' : '';
  return {
  root,
  base: base + '/',
  define: {
    __PORTFOLIO_BASE_PATH__: JSON.stringify(base),
    __PORTFOLIO_PAGES__: JSON.stringify(pages),
  },
  plugins: [Boolean(base) && pagesPaths(root, base), react(), {
    name: 'local-typeface',
    configureServer(server) { server.middlewares.use(localTypeface); },
    configurePreviewServer(server) { server.middlewares.use(localTypeface); },
  }],
  resolve: { alias: { '@': root } },
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
  };
});
