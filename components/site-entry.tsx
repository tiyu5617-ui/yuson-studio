import React from 'react';
import { siteEntryTimeout, siteEntryVideoFinished } from '../lib/site-entry';

const boot = `(() => {
  const path = location.pathname;
  const query = new URLSearchParams(location.search);
  if (/^\\/editor\\/?$/.test(path) || (path === '/' &&
    (query.get('study') === 'kobo' || (window.parent !== window && query.get('preview') === 'home-editor')))) return;
  const entryKey = 'yuson:site-entry-seen';
  try {
    if (sessionStorage.getItem(entryKey)) return;
    sessionStorage.setItem(entryKey, '1');
  } catch { return; }
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  if (navigation === 'reload' || navigation === 'back_forward') return;
  const root = document.documentElement;
  root.dataset.siteEntry = 'loading';
  try { if (localStorage.getItem('yuson-language') === 'zh') root.lang = 'zh-CN'; } catch {}
  performance.mark('yuson-site-entry');

  const video = document.querySelector('.site-entry-video');
  setTimeout(() => {
    if (root.dataset.siteEntry) video?.pause();
    delete root.dataset.siteEntry;
  }, ${siteEntryTimeout});
  if (!video || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const skip = document.querySelector('.site-entry-skip');
  const finishVideo = () => {
    video.dataset.finished = '';
    video.pause();
    video.dispatchEvent(new Event(${JSON.stringify(siteEntryVideoFinished)}));
  };
  skip?.addEventListener('click', finishVideo, { once: true });
  video.addEventListener('playing', () => { video.dataset.ready = ''; }, { once: true });
  video.muted = true;
  video.src = video.dataset.src;
  video.play().catch(finishVideo);
})();`;

export function SiteEntry() {
  return <>
    <div id="site-entry" className="site-entry">
      <div className="site-entry-center">
        <video className="site-entry-video" data-src="/media/site-entry.mp4" width={1280} height={720}
          muted playsInline preload="none" aria-hidden="true" suppressHydrationWarning/>
        <span className="site-entry-mark">Yuson.</span>
      </div>
      <div className="site-entry-status" role="status">
        <span lang="en">Loading</span><span lang="zh-CN">正在载入</span>
        <span className="site-entry-line" aria-hidden="true"/>
      </div>
      <button type="button" className="site-entry-skip">
        <span lang="en">Skip</span><span lang="zh-CN">跳过</span>
      </button>
    </div>
    <script dangerouslySetInnerHTML={{ __html: boot }}/>
  </>;
}
