import { playIrisFrames } from './iris-frames';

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
    transfer: AbortController;
    active?: boolean;
    initial: Promise<Blob | undefined>;
    retry: () => Promise<Blob | undefined>;
  };
};

function playIris() {
  const layer = document.getElementById('iris');
  const video = layer?.querySelector<IrisVideo>('video');
  if (!layer || !video || video.iris.active || !document.documentElement.hasAttribute('data-iris')) return;
  video.iris.active = true;

  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const { controller, initial, retry } = video.iris;
  const { signal } = controller;
  const still = layer.querySelector('img');
  const path = location.pathname;
  const src = video.dataset.src!;
  let surface: HTMLVideoElement | HTMLCanvasElement = video;
  let callback = 0, timer = 0;
  let lastTime = 0, shownAt = 0;
  let recovering = false;
  let objectUrl = '';
  const finish = (reason: 'ended' | 'skip' | 'interrupted') => {
    if (signal.aborted) return;
    const complete = reason === 'ended';
    if (reason !== 'interrupted') {
      try { sessionStorage.setItem('yuson-iris-v2', '1'); } catch {}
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
      surface.style.opacity = '0';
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
  // A tap that began on the opening still must never consume this session.
  let pressedAt = 0, firstTap = 0;
  layer.addEventListener('pointerdown', () => { pressedAt = performance.now(); }, { signal });
  layer.addEventListener('click', () => {
    if (shownAt && (pressedAt || performance.now()) >= shownAt + 180) return skip();
    if (!shownAt && firstTap && performance.now() - firstTap > 500) return skip();
    firstTap ||= performance.now();
    if (!recovering && video.src && video.paused) void video.play().catch(() => {});
    pressedAt = 0;
  }, { signal });
  document.addEventListener('keydown', key, { capture: true, signal });
  window.addEventListener('pagehide', interrupt, { signal });
  const leave = () => { if (location.pathname !== path) interrupt(); };
  window.addEventListener('popstate', leave, { signal });
  window.addEventListener('yuson:navigate', leave, { signal });
  motion.addEventListener('change', interrupt, { signal });
  if (motion.matches) return interrupt();

  // At 25 fps the iris is still visible at 4.40, the embedded mark is
  // gone at 4.52, and the last frame starts at 4.56. Never fade the site in
  // under the mark. Blend only the video into the matching empty gradient.
  const present = (picture: typeof surface, time: number) => {
    if (signal.aborted || document.hidden) return;
    if (!shownAt) {
      shownAt = performance.now();
      still?.remove();
      layer.style.removeProperty('background');
    }
    if (picture !== surface) {
      surface.style.visibility = 'hidden';
      surface = picture;
    }
    const p = Math.min(1, Math.max(0, (time - 4.44) / .12));
    if (p > 0) surface.style.opacity = String(1 - p * p * (3 - 2 * p));
    if (time > lastTime) {
      lastTime = time;
      watchdog(recovering ? 4000 : 1800);
    }
  };
  const complete = () => finish('ended');
  const recover = () => {
    if (signal.aborted || recovering) return;
    recovering = true;
    video.iris.transfer.abort();
    if (callback) video.cancelVideoFrameCallback?.(callback);
    video.autoplay = false;
    video.pause();
    watchdog(6000);
    playIrisFrames(layer, video.dataset.frames!, lastTime, signal, present, complete, interrupt);
  };
  // Missing, blocked or undecodable media must not release VISOO at frame zero.
  // A frozen tab doesn't consume either timeout.
  function watchdog(ms: number) {
    clearTimeout(timer);
    if (!signal.aborted && !document.hidden) {
      timer = window.setTimeout(recovering ? interrupt : recover, ms);
    }
  }
  const nativeActive = () => !signal.aborted && !recovering;
  if (typeof video.requestVideoFrameCallback === 'function') {
    const frame: VideoFrameRequestCallback = (_, info) => {
      if (!nativeActive()) return;
      if (!video.paused || info.mediaTime > 0) present(video, info.mediaTime);
      callback = video.requestVideoFrameCallback(frame);
    };
    callback = video.requestVideoFrameCallback(frame);
  } else {
    const tick = () => {
      if (!nativeActive()) return;
      if (video.currentTime > 0 && video.readyState >= 2) present(video, video.currentTime);
      requestAnimationFrame(tick);
    };
    tick();
  }
  video.addEventListener('ended', () => {
    if (!nativeActive()) return;
    if (shownAt && lastTime >= 4.35) complete();
    else recover();
  }, { signal });

  // Buffer a single cut. Some WebViews will only accept an HTTPS video URL.
  const buffer = async () => {
    let file = await initial;
    if (!file?.size && nativeActive()) file = await retry();
    if (!file?.size || !nativeActive()) return;
    try { objectUrl = URL.createObjectURL(file); }
    catch { return src; }
    return objectUrl;
  };
  watchdog(8000);
  const file = buffer();
  const play = async (url: string) => {
    if (!nativeActive()) return;
    if (video.src !== url) video.src = url;
    if (document.hidden) return;
    watchdog(3000);
    try {
      await video.play();
    } catch {
      if (!nativeActive() || video.src !== url || document.hidden) return;
      if (video.error) return mediaError();
      video.defaultMuted = video.muted = true;
      video.autoplay = true;
      try { await video.play(); }
      catch {
        if (nativeActive() && video.src === url && !document.hidden) {
          if (video.error) mediaError();
          else recover();
        }
      }
    }
  };
  function mediaError() {
    if (!nativeActive()) return;
    if (objectUrl && video?.src === objectUrl && !lastTime) void play(src);
    else recover();
  }
  video.addEventListener('error', () => {
    if (video.error) mediaError();
  }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
      video.pause();
    } else if (nativeActive() && video.src && video.paused) {
      void play(video.src);
    } else watchdog(6000);
  }, { signal });

  // Let a warm graphics context settle before starting the media clock.
  // Never wait on a slow model download. The poster is frame zero.
  const begin = async () => {
    clearTimeout(deadline);
    document.removeEventListener('iris:primed', begin);
    const url = await file;
    if (!url) return recover();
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
