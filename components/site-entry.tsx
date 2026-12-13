import React from 'react';
import { siteEntryTimeout } from '../lib/site-entry';

const entryRoute = `
  const path = location.pathname.replace(/\\/$/, '') || '/';
  const query = new URLSearchParams(location.search);
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  if (path !== home || navigation === 'back_forward' || query.get('study') === 'kobo' ||
    (window.parent !== window && query.get('preview') === 'home-editor')) return;
`;

const boot = `(() => {
  const shell = document.getElementById('site-entry');
  if (!shell) return;
  const home = shell.dataset.home.replace(/\\/$/, '') || '/';
  ${entryRoute}

  const root = document.documentElement;
  try {
    if (localStorage.getItem('yuson-language') === 'zh') root.lang = 'zh-CN';
  } catch { /* The entry still works when storage is blocked. */ }

  root.dataset.siteEntry = 'loading';
  performance.mark('yuson-site-entry');
  const mark = shell.querySelector('.site-entry-mark');
  mark.src = mark.dataset.src;
  const clear = () => {
    if (!root.dataset.siteEntry) return;
    delete root.dataset.siteEntry;
    shell.dispatchEvent(new Event('yuson:entry-expired'));
  };
  setTimeout(clear, ${siteEntryTimeout});
  window.addEventListener('pagehide', clear, { once: true });
})();`;

export function SiteEntryPreload({ basePath, rendererPath }: { basePath: string; rendererPath: string }) {
  const preload = `(() => {
    const home = ${JSON.stringify(basePath || '/')};
    ${entryRoute}
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const model = document.createElement('link');
    model.rel = 'preload';
    model.as = 'fetch';
    model.crossOrigin = 'anonymous';
    model.href = ${JSON.stringify(`${basePath}/models/entry-avatar.glb`)};
    const renderer = document.createElement('link');
    renderer.rel = 'modulepreload';
    renderer.href = ${JSON.stringify(rendererPath)};
    document.head.append(model, renderer);
  })();`;
  return <script dangerouslySetInnerHTML={{ __html: preload }}/>;
}

export function SiteEntry({ basePath = '' }: { basePath?: string }) {
  return <>
    <div id="site-entry" className="site-entry" data-home={`${basePath}/`}>
      <div className="site-entry-center">
        <img className="site-entry-mark" data-src={`${basePath}/media/yuson-wordmark.png`}
          width={408} height={144} alt="Yuson." suppressHydrationWarning/>
        <canvas className="site-entry-avatar" data-src={`${basePath}/models/entry-avatar.glb`} aria-hidden="true"/>
      </div>
      <p className="site-entry-status" role="status">
        <span lang="en">Loading</span><span lang="zh-CN">正在载入</span>
      </p>
    </div>
    <script dangerouslySetInnerHTML={{ __html: boot }}/>
  </>;
}
