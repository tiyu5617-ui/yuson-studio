import type { EntryAvatar } from './site-entry-avatar';

export const siteEntryTimeout = 4700;
const homeLoadBudget = 2850;
const desktopAvatarGrace = 1100;
const desktopAvatarDisplay = 950;
const exitDuration = 460;

type Startup = {
  started: number;
  signal: AbortSignal;
  stop: () => void;
  avatar?: EntryAvatar;
  model?: Promise<EntryAvatar | undefined>;
};

let startup: Startup | undefined;

function delay(ms: number, signal?: AbortSignal) {
  if (ms <= 0 || signal?.aborted) return Promise.resolve();
  return new Promise<void>(resolve => {
    const timer = setTimeout(finish, ms);
    function finish() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', finish);
      resolve();
    }
    signal?.addEventListener('abort', finish, { once: true });
  });
}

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
  run.model = Promise.all([
    fetch(canvas.dataset.src, { signal }).then(async response => {
      if (!response.ok) throw new Error(`Entry model HTTP ${response.status}`);
      return await response.arrayBuffer();
    }),
    import('./site-entry-avatar'),
  ]).then(([bytes, { createEntryAvatar }]) => createEntryAvatar(canvas, bytes, signal))
    .then(avatar => {
      if (avatar && !signal.aborted) run.avatar = avatar;
      return run.avatar;
    })
    .catch(() => undefined);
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

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!motion.matches && !document.hidden && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      if (!run.avatar && run.model) {
        const grace = Math.min(desktopAvatarGrace, homeLoadBudget - (performance.now() - run.started));
        await Promise.race([run.model, delay(grace, run.signal)]);
      }
      if (run.avatar) {
        const now = performance.now();
        const remainingDisplay = desktopAvatarDisplay - (now - run.avatar.readyAt);
        const remainingStartup = siteEntryTimeout - exitDuration - (now - run.started);
        await delay(Math.min(remainingDisplay, remainingStartup), run.signal);
      }
    }

    if (cancelled || root.dataset.siteEntry !== 'loading') return;
    if (!motion.matches) {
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
