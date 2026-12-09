import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteEntry, SiteEntryPreload } from './components/site-entry';
import { pagesPaths } from './scripts/pages-paths';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ mode }) => {
  const base = mode === 'github-pages' ? '/yuson-studio' : '';
  const pages = mode === 'github-pages' || mode === 'edgeone-pages';
  return {
  root,
  base: base + '/',
  define: {
    __PORTFOLIO_BASE_PATH__: JSON.stringify(base),
    __PORTFOLIO_PAGES__: JSON.stringify(pages),
  },
  plugins: [base && pagesPaths(root, base), react(), {
    name: 'site-entry-shell',
    transformIndexHtml(html, { bundle }) {
      const shell = renderToStaticMarkup(createElement(SiteEntry, { basePath: base }));
      const renderer = Object.values(bundle ?? {}).find(output =>
        output.type === 'chunk' && output.facadeModuleId?.endsWith('/lib/site-entry-avatar.ts'));
      if (renderer) {
        const preload = renderToStaticMarkup(createElement(SiteEntryPreload, {
          basePath: base,
          rendererPath: `${base}/${renderer.fileName}`,
        }));
        html = html.replace('</title>', `</title>\n    ${preload}`);
      }
      return html.replace('<!-- site-entry -->', shell);
    },
  }],
  resolve: { alias: { '@': root } },
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
  };
});
