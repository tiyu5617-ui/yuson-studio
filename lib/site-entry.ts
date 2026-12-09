import type { EntryAvatar } from './site-entry-avatar';

export const siteEntryTimeout = 4700;
const homeLoadBudget = 2850;
const exitDuration = 460;

type Startup = {
  started: number;
  signal: AbortSignal;
  stop: () => void;
  avatar?: EntryAvatar;
};

let startup: Startup | undefined;

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, Math.max(ms, 0)));

export function startSiteEntry() {
  if (startup || document.documentElement.dataset.siteEntry !== 'loading') return;
  const canvas = document.querySelector<HTMLCanvasElement>('.site-entry-avatar');
  if (!canvas?.dataset.src) return;
  const controller = new AbortController();
  const { signal } = controller;
  const stop = () => {
    controller.abort();
    if (startup?.signal === signal) startup = undefined;
  };
  const started = performance.getEntriesByName('yuson-site-entry', 'mark').at(-1)?.startTime ?? performance.now();
  canvas.closest('.site-entry')?.addEventListener('yuson:entry-expired', stop, { once: true, signal });
  const run: Startup = { started, signal, stop };
  startup = run;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  motion.addEventListener('change', stop, { once: true, signal });
  void Promise.all([
    fetch(canvas.dataset.src, { signal }).then(async response => {
      if (!response.ok) throw new Error(`Entry model HTTP ${response.status}`);
      return await response.arrayBuffer();
    }),
    import('./site-entry-avatar'),
  ]).then(([bytes, { createEntryAvatar }]) => createEntryAvatar(canvas, bytes, signal))
    .then(avatar => {
      if (avatar && !signal.aborted) run.avatar = avatar;
    })
    .catch(() => { /* Keep the wordmark if the model is unavailable. */ });
}

export function revealSiteEntry() {
  const root = document.documentElement;
  if (root.dataset.siteEntry !== 'loading') return;
  startSiteEntry();
  const run = startup;
  if (!run) {
    delete root.dataset.siteEntry;
    return;
  }

  const cover = document.querySelector<HTMLImageElement>('.reference-home .home-stack-card[data-depth="0"] img') ??
    document.querySelector<HTMLImageElement>('.reference-home img');
  const home = Promise.race([
    Promise.allSettled([cover?.decode(), document.fonts.load('400 14px "Creato Display"')]),
    delay(homeLoadBudget - (performance.now() - run.started)),
  ]);
  let cancelled = false;

  void (async () => {
    await home;
    if (cancelled || root.dataset.siteEntry !== 'loading') return;

    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (run.avatar && !run.signal.aborted) run.avatar.settle();
      else run.stop();
      root.dataset.siteEntry = 'leaving';
      await delay(exitDuration);
    }
    if (cancelled) return;
    delete root.dataset.siteEntry;
    run.stop();
  })();

  return () => { cancelled = true; };
}
