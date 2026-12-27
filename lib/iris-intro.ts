// The video and VISOO have independent clocks. Only release the native
// clocks once the last decoded picture (or an explicit skip) is on screen.
export function afterIris(start: (fromFilm: boolean) => void, signal: AbortSignal) {
  if (signal.aborted) return;
  if (!document.documentElement.hasAttribute('data-iris')) return start(false);
  document.addEventListener('iris:release', () => start(true), { once: true, signal });
}

function playIris() {
  const layer = document.getElementById('iris');
  const video = layer?.querySelector('video');
  if (!layer || !video || !document.documentElement.hasAttribute('data-iris')) return;

  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  let callback = 0, timer = 0;
  let lastTime = 0;
  const finish = (complete = false) => {
    if (signal.aborted) return;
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
  const skip = () => finish();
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
  window.addEventListener('pagehide', skip, { signal });
  window.addEventListener('popstate', skip, { signal });
  window.addEventListener('yuson:navigate', skip, { signal });
  motion.addEventListener('change', skip, { signal });
  video.addEventListener('error', skip, { signal });
  video.addEventListener('playing', () => layer.style.removeProperty('background'), { signal });
  video.addEventListener('ended', () => finish(true), { signal });
  if (motion.matches || video.error) return skip();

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
    timer = window.setTimeout(skip, ms);
  };
  video.addEventListener('timeupdate', () => {
    if (video.currentTime <= lastTime) return;
    lastTime = video.currentTime;
    watchdog(1500);
  }, { signal });
  watchdog(3000);
  const play = async () => {
    try {
      await video.play();
    } catch {
      if (signal.aborted) return;
      video.muted = true;
      video.autoplay = true;
      await video.play();
    }
  };
  // Let a warm graphics context settle before starting the media clock.
  // Never wait on a slow model download. The poster is frame zero.
  const begin = () => {
    clearTimeout(deadline);
    document.removeEventListener('iris:primed', begin);
    if (!signal.aborted) requestAnimationFrame(() => {
      if (!signal.aborted) void play().catch(skip);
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
