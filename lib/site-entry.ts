export const siteEntryTimeout = 7600;
export const siteEntryExit = 640;
export const siteEntryVideoFinished = 'yuson:entry-video-finished';

export function revealSiteEntry() {
  const root = document.documentElement;
  if (root.dataset.siteEntry !== 'loading') return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.getEntriesByName('yuson-site-entry', 'mark').at(-1)?.startTime ?? performance.now();
  const minimum = reduced ? 0 : Math.max(0, 690 - (performance.now() - start));
  const lead = document.querySelector<HTMLImageElement>('.project-case .case-hero img, .reference-cases [data-copy="0"] img');
  const video = document.querySelector<HTMLVideoElement>('.site-entry-video');
  let minimumTimer = 0;
  let mediaTimer = 0;
  let cleanupTimer = 0;
  let videoTimer = 0;
  let cancelled = false;
  let releaseVideo: (() => void) | undefined;

  const pace = new Promise<void>(resolve => { minimumTimer = window.setTimeout(resolve, minimum); });
  const media = lead && !lead.complete && !reduced ? Promise.race([
    lead.decode().catch(() => {}),
    new Promise<void>(resolve => { mediaTimer = window.setTimeout(resolve, 570); }),
  ]) : Promise.resolve();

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

  void Promise.all([pace, media, introduction]).then(() => {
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
    window.clearTimeout(mediaTimer);
    window.clearTimeout(cleanupTimer);
    releaseVideo?.();
  };
}
