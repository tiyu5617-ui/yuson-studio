import React from 'react';
import { createRoot } from 'react-dom/client';
import PortfolioSystem from './components/portfolio-system';
import { ArchivePage } from './components/reference-gallery';
import { loadSiteContent, setSiteContent } from './lib/site-content';
import { loadPublishedHome } from './lib/home-layout';
import { stripBasePath } from './lib/base-path';
import { startSiteEntry } from './lib/site-entry';
import './app/globals.css';
import './app/portfolio-system.css';

const root = createRoot(document.getElementById('root')!);
declare const __PORTFOLIO_PAGES__: boolean;
const localTools = typeof __PORTFOLIO_PAGES__ !== 'boolean' || !__PORTFOLIO_PAGES__;

async function start() {
  if (localTools && location.pathname === '/' && window.parent !== window && new URLSearchParams(location.search).get('preview') === 'home-editor') {
    const { default: HomePreviewFrame } = await import('./components/home-preview-frame');
    root.render(<HomePreviewFrame />);
    return;
  }
  if (localTools && location.pathname === '/' && new URLSearchParams(location.search).get('study') === 'kobo') {
    const { default: KoboStudy } = await import('./components/kobo-study');
    root.render(<KoboStudy />);
    return;
  }
  if (localTools && /^\/editor\/?$/.test(location.pathname)) {
    if (new URLSearchParams(location.search).get('section') === 'home' &&
      ['127.0.0.1', 'localhost'].includes(location.hostname)) {
      document.title = 'Home Page Editor — YUSON';
      document.documentElement.lang = 'zh-CN';
      const { default: HomeEditor } = await import('./components/home-editor');
      root.render(<HomeEditor />);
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
  const [content, home] = await Promise.allSettled([
    loadSiteContent(AbortSignal.timeout(1600)),
    stripBasePath(location.pathname) === '/' ? loadPublishedHome(AbortSignal.timeout(1600)) : undefined,
  ]);
  if (content.status === 'fulfilled') setSiteContent(content.value);
  root.render(<PortfolioSystem initialHome={home.status === 'fulfilled' ? home.value : undefined}/>);
}

startSiteEntry();
void start();
