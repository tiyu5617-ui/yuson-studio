import React from 'react';
import { siteEntryTimeout } from '../lib/site-entry';

const boot = `(() => {
  const shell = document.getElementById('site-entry');
  if (!shell) return;
  const path = location.pathname.replace(/\\/$/, '') || '/';
  const home = shell.dataset.home.replace(/\\/$/, '') || '/';
  const query = new URLSearchParams(location.search);
  if (/^\\/editor$/.test(path) || (path === home &&
    (query.get('study') === 'kobo' || (window.parent !== window && query.get('preview') === 'home-editor')))) return;

  const root = document.documentElement;
  try {
    if (sessionStorage.getItem('yuson:site-entry-seen')) return;
    sessionStorage.setItem('yuson:site-entry-seen', '1');
    if (localStorage.getItem('yuson-language') === 'zh') root.lang = 'zh-CN';
  } catch { return; }

  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  if (path !== home || navigation === 'reload' || navigation === 'back_forward') return;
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
