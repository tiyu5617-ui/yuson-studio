import type { EntryAvatar } from './site-entry-avatar';

export const siteEntryTimeout = 4700;
const modelLoadBudget = 1950;
const homeLoadBudget = 2850;
const minimumModelTime = 1300;
const exitDuration = 460;

type Startup = {
  started: number;
  signal: AbortSignal;
  stop: () => void;
  model: Promise<EntryAvatar | null>;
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
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.matches) motion.addEventListener('change', stop, { once: true, signal });
  const model = motion.matches ? Promise.resolve(null) : Promise.all([
    fetch(canvas.dataset.src, { signal }).then(async response => {
      if (!response.ok) throw new Error(`Entry model HTTP ${response.status}`);
      return await response.arrayBuffer();
    }),
    import('./site-entry-avatar'),
  ]).then(([bytes, { createEntryAvatar }]) => createEntryAvatar(canvas, bytes, signal)).catch(() => null);
  startup = { started, signal, stop, model };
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

  const remaining = (budget: number) => budget - (performance.now() - run.started);
  const cover = document.querySelector<HTMLImageElement>('.reference-home .home-stack-card[data-depth="0"] img') ??
    document.querySelector<HTMLImageElement>('.reference-home img');
  const home = Promise.race([
    Promise.allSettled([cover?.decode(), document.fonts.load('400 14px "Creato Display"')]),
    delay(remaining(homeLoadBudget)),
  ]);
  const avatar = Promise.race([run.model, delay(remaining(modelLoadBudget)).then(() => null)]);
  let cancelled = false;

  void (async () => {
    const [, model] = await Promise.all([home, avatar]);
    if (cancelled || root.dataset.siteEntry !== 'loading') return;

    if (model && !run.signal.aborted) {
      await delay(minimumModelTime - (performance.now() - model.readyAt));
      if (cancelled || root.dataset.siteEntry !== 'loading') return;
      if (!run.signal.aborted) {
        root.dataset.siteEntry = 'settling';
        await model.settle();
      }
    } else run.stop();

    if (cancelled || !root.dataset.siteEntry) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.siteEntry = 'leaving';
      await delay(exitDuration);
    }
    if (cancelled) return;
    delete root.dataset.siteEntry;
    run.stop();
  })();

  return () => { cancelled = true; };
}
