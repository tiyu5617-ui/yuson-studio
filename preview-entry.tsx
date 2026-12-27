import './lib/iris-intro';
import React from 'react';
import { createRoot } from 'react-dom/client';
import PortfolioSystem from './components/portfolio-system';
import { ArchivePage } from './components/reference-gallery';
import { loadSiteContent, setSiteContent } from './lib/site-content';
import { loadPublishedHome } from './lib/home-layout';
import { stripBasePath, withBasePath } from './lib/base-path';
import './app/globals.css';
import './app/portfolio-system.css';

const root = createRoot(document.getElementById('root')!);
declare const __PORTFOLIO_PAGES__: boolean;
const localTools = typeof __PORTFOLIO_PAGES__ !== 'boolean' || !__PORTFOLIO_PAGES__;

if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  const face = new FontFace('OPPO Sans 4.0',
    'local("OPPO Sans 4.0"), local("OPPOSans40"), url("/local-fonts/oppo-sans-4.0.ttf") format("truetype")',
    { weight: '100 700', display: 'swap' });
  document.fonts.add(face);
}

async function start() {
  if (localTools && window.parent !== window &&
    ((location.pathname === '/' && new URLSearchParams(location.search).get('preview') === 'home-editor') ||
      (location.pathname === '/cases' && new URLSearchParams(location.search).get('preview') === 'work-editor'))) {
    const { default: HomePreviewFrame } = await import('./components/home-preview-frame');
    root.render(<HomePreviewFrame page={location.pathname === '/cases' ? 'work' : 'home'} />);
    return;
  }
  if (localTools && location.pathname === '/' && new URLSearchParams(location.search).get('study') === 'kobo') {
    const { default: KoboStudy } = await import('./components/kobo-study');
    root.render(<KoboStudy />);
    return;
  }
  if (localTools && /^\/editor\/?$/.test(location.pathname)) {
    const editing = new URLSearchParams(location.search).get('section');
    if ((editing === 'home' || editing === 'work') &&
      ['127.0.0.1', 'localhost'].includes(location.hostname)) {
      document.title = editing === 'work' ? 'Work Gallery Editor — YUSON' : 'Home Page Editor — YUSON';
      document.documentElement.lang = 'zh-CN';
      const { default: HomeEditor } = await import('./components/home-editor');
      root.render(<HomeEditor page={editing} />);
      return;
    }
    const archiveEditor = new URLSearchParams(location.search).get('section') === 'archive';
    if (archiveEditor && ['127.0.0.1', 'localhost'].includes(location.hostname)) {
      document.title = '管理归档照片 — YUSON';
      document.documentElement.lang = 'zh-CN';
      let loadFailed = false;
      try { setSiteContent(await loadSiteContent(AbortSignal.timeout(1600))); }
      catch { loadFailed = true; }
      root.render(<div className="portfolio reference-portfolio">
        <div className="reference-stage reference-archive-editor">
          <div className="reference-archive-editor-nav">
            <a href="/editor">返回网页编辑器</a>
            {loadFailed && <p role="alert">无法连接本地内容服务，请刷新重试。</p>}
          </div>
          <ArchivePage language="zh" canManagePhotos={!loadFailed}/>
        </div>
      </div>);
      return;
    }
    const { default: SiteEditor } = await import('./components/site-editor');
    root.render(<SiteEditor />);
    return;
  }
  const isHome = stripBasePath(location.pathname) === '/';
  const phone = matchMedia('(max-width: 760px), (max-width: 980px) and (max-height: 480px) and (pointer: coarse)').matches;
  if (isHome && !phone && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const model = document.createElement('link');
    model.rel = 'preload';
    model.as = 'fetch';
    model.href = withBasePath('/media/visoo.glb');
    model.crossOrigin = 'anonymous';
    document.head.appendChild(model);
  }
  if (isHome) root.render(<PortfolioSystem/>);
  const [content, home] = await Promise.allSettled([
    loadSiteContent(AbortSignal.timeout(1600)),
    loadPublishedHome(AbortSignal.timeout(1600)),
  ]);
  if (content.status === 'fulfilled') setSiteContent(content.value);
  root.render(<PortfolioSystem initialHome={home.status === 'fulfilled' ? home.value : undefined}/>);
}

void start();
