// The video and VISOO have independent clocks. Only release the native
// clocks once the last decoded picture (or an explicit skip) is on screen.
export function afterIris(start: (fromFilm: boolean) => void, signal: AbortSignal) {
  if (signal.aborted) return;
  if (!document.documentElement.hasAttribute('data-iris')) return start(false);
  document.addEventListener('iris:release', () => start(true), { once: true, signal });
}

type IrisVideo = HTMLVideoElement & {
  iris: {
    controller: AbortController;
    initial: Promise<Blob | undefined>;
    retry: () => Promise<Blob | undefined>;
  };
};

function playIris() {
  const layer = document.getElementById('iris');
  const video = layer?.querySelector<IrisVideo>('video');
  if (!layer || !video || !document.documentElement.hasAttribute('data-iris')) return;

  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { controller, initial, retry } = video.iris;
  const { signal } = controller;
  let callback = 0, timer = 0;
  let lastTime = 0;
  let objectUrl = '';
  const finish = (reason: 'ended' | 'skip' | 'interrupted') => {
    if (signal.aborted) return;
    const complete = reason === 'ended';
    if (reason !== 'interrupted') {
      try { sessionStorage.setItem('yuson-iris-v1', '1'); } catch {}
    }
    controller.abort();
    clearTimeout(timer);
    if (callback) video.cancelVideoFrameCallback?.(callback);
    video.pause();
    html.removeAttribute('data-iris');
    document.getElementById('root')!.inert = false;
    layer.style.pointerEvents = 'none';
    document.dispatchEvent(new Event('iris:release'));

    const dispose = () => {
      layer.remove();
      video.removeAttribute('src');
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    if (motion.matches || document.hidden || !layer.animate) return dispose();
    // The player backing uses the site's own gradient. Reveal saved light
    // and dark themes more slowly, without changing the theme preference.
    if (complete) {
      video.style.opacity = '0';
      // Keep the top flight path clear of the desktop menu as the lenses enter.
      if (document.querySelector('.home-stack-entrance-product canvas')) {
        for (const node of document.querySelectorAll('.home-v5-header, .home-stack-info')) {
          node.animate([{ opacity: 0 }, { opacity: 1 }], {
            delay: 420, duration: 440, easing: 'ease-out', fill: 'backwards',
          });
        }
      }
    }
    const duration = complete ? (html.dataset.homeTheme === 'gradient' ? 330 : 720) : 160;
    const fade = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards',
    });
    void fade.finished.then(dispose, dispose);
  };
  const skip = () => finish('skip');
  const interrupt = () => finish('interrupted');
  const key = (event: KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      skip();
    }
  };
  layer.setAttribute('role', 'button');
  layer.setAttribute('aria-label', '跳过开场 / Skip intro');
  layer.tabIndex = 0;
  layer.addEventListener('click', skip, { signal });
  document.addEventListener('keydown', key, { capture: true, signal });
  window.addEventListener('pagehide', interrupt, { signal });
  window.addEventListener('popstate', interrupt, { signal });
  window.addEventListener('yuson:navigate', interrupt, { signal });
  motion.addEventListener('change', interrupt, { signal });
  video.addEventListener('playing', () => layer.style.removeProperty('background'), { signal });
  video.addEventListener('ended', () => finish('ended'), { signal });
  if (motion.matches) return interrupt();

  // At 25 fps the iris is still visible at 4.40, the embedded mark is
  // gone at 4.52, and the last frame starts at 4.56. Never fade the site in
  // under the mark. Blend only the video into the matching empty gradient.
  const blend = (time: number) => {
    const p = Math.min(1, Math.max(0, (time - 4.44) / .12));
    if (p > 0) video.style.opacity = String(1 - p * p * (3 - 2 * p));
  };
  if (typeof video.requestVideoFrameCallback === 'function') {
    const frame: VideoFrameRequestCallback = (_, info) => {
      if (signal.aborted) return;
      blend(info.mediaTime);
      callback = video.requestVideoFrameCallback(frame);
    };
    callback = video.requestVideoFrameCallback(frame);
  } else {
    const tick = () => {
      if (signal.aborted) return;
      blend(video.currentTime);
      requestAnimationFrame(tick);
    };
    tick();
  }

  // Bound both initial buffering and mid-film stalls, even if play() never settles.
  const watchdog = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(interrupt, ms);
  };
  video.addEventListener('timeupdate', () => {
    if (video.currentTime <= lastTime) return;
    lastTime = video.currentTime;
    watchdog(1500);
  }, { signal });
  const src = video.dataset.src!;
  // The cuts are under 4 MB. Consume the single request entirely before
  // starting the clock so a fluctuation cannot freeze the eye mid-shot.
  const buffer = async () => {
    let file = await initial;
    if (!file?.size && !signal.aborted) file = await retry();
    if (!file?.size || signal.aborted) return;
    try { objectUrl = URL.createObjectURL(file); }
    catch { return src; }
    return objectUrl;
  };
  watchdog(8000);
  const file = buffer();
  const play = async (url: string) => {
    video.src = url;
    watchdog(3000);
    try {
      await video.play();
    } catch {
      if (signal.aborted || video.src !== url) return;
      if (video.error) return mediaError();
      video.muted = true;
      video.autoplay = true;
      try { await video.play(); }
      catch { if (video.src === url) interrupt(); }
    }
  };
  // Some embedded players accept only a native HTTPS source.
  function mediaError() {
    if (!signal.aborted && video?.src === objectUrl && objectUrl) void play(src);
    else interrupt();
  }
  video.addEventListener('error', mediaError, { signal });
  // Let a warm graphics context settle before starting the media clock.
  // Never wait on a slow model download. The poster is frame zero.
  const begin = async () => {
    clearTimeout(deadline);
    document.removeEventListener('iris:primed', begin);
    const url = await file;
    if (!url) return interrupt();
    if (!signal.aborted) requestAnimationFrame(() => {
      if (!signal.aborted) void play(url);
    });
  };
  const deadline = window.setTimeout(begin, 360);
  document.addEventListener('iris:primed', begin, { once: true, signal });
  signal.addEventListener('abort', () => clearTimeout(deadline), { once: true });
}

if (typeof window !== 'undefined') {
  playIris();
  window.addEventListener('yuson:navigate', playIris);
}
