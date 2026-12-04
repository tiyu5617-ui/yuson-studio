export const siteEntryTimeout = 6600;
export const siteEntryExit = 260;
export const siteEntrySkipExit = 160;
export const siteEntryVideoFinished = 'yuson:entry-video-finished';

export function revealSiteEntry() {
  const root = document.documentElement;
  if (root.dataset.siteEntry !== 'loading') {
    if (!root.dataset.siteEntry && root.dataset.siteEntryFocus !== undefined) {
      delete root.dataset.siteEntryFocus;
      document.querySelector<HTMLElement>('.reference-home h1')?.focus({ preventScroll: true });
    }
    return;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.getEntriesByName('yuson-site-entry', 'mark').at(-1)?.startTime ?? performance.now();
  const minimum = reduced ? 0 : Math.max(0, 300 - (performance.now() - start));
  const video = document.querySelector<HTMLVideoElement>('.site-entry-video');
  let minimumTimer = 0;
  let cleanupTimer = 0;
  let videoTimer = 0;
  let cancelled = false;
  let releaseVideo: (() => void) | undefined;

  const pace = new Promise<void>(resolve => { minimumTimer = window.setTimeout(resolve, minimum); });
  const introduction = video && !reduced && video.hasAttribute('src') && !video.ended && !video.error && video.dataset.finished === undefined
    ? new Promise<void>(resolve => {
      const complete = () => {
        releaseVideo?.();
        resolve();
      };
      const events = ['ended', 'error', siteEntryVideoFinished];
      releaseVideo = () => {
        window.clearTimeout(videoTimer);
        events.forEach(event => video.removeEventListener(event, complete));
      };
      events.forEach(event => video.addEventListener(event, complete));
      videoTimer = window.setTimeout(complete, Math.max(0, siteEntryTimeout - siteEntryExit - (performance.now() - start)));
    }) : Promise.resolve();

  void Promise.all([pace, introduction]).then(() => {
    if (cancelled || root.dataset.siteEntry !== 'loading') return;
    video?.pause();
    if (reduced) {
      delete root.dataset.siteEntry;
      return;
    }
    root.dataset.siteEntry = 'leaving';
    cleanupTimer = window.setTimeout(() => { delete root.dataset.siteEntry; }, siteEntryExit);
  });

  return () => {
    cancelled = true;
    window.clearTimeout(minimumTimer);
    window.clearTimeout(cleanupTimer);
    releaseVideo?.();
  };
}
