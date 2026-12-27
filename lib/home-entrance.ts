import { withBasePath } from './base-path';
import { afterIris } from './iris-intro';
import phoneAssembly from './visoo-phone-assembly.json';

let seenInDocument = false;
const assemblyDuration = 3144;

function releaseWhenFinished(animation: Animation) {
  void animation.finished.then(() => animation.cancel(), () => {});
  return animation;
}

export function loadAtlas(path: string, signal: AbortSignal) {
  return new Promise<CanvasImageSource>((resolve, reject) => {
    const image = new Image();
    function clean() {
      image.onload = null;
      image.onerror = null;
      signal.removeEventListener('abort', abort);
    }
    function abort() {
      clean();
      image.removeAttribute('src');
      reject(signal.reason);
    }
    image.onload = () => {
      clean();
      // Keep decoded pixels resident through the film. decode() alone allows
      // the browser to discard them and re-decode a 12MP WebP on first draw.
      if (document.documentElement.hasAttribute('data-iris') && typeof createImageBitmap === 'function') {
        void createImageBitmap(image).then(resolve, () => resolve(image));
      } else resolve(image);
    };
    image.onerror = () => { clean(); reject(new Error('VISOO frames unavailable')); };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    image.src = withBasePath(path);
  });
}

export function drawAssemblyFrame(ctx: CanvasRenderingContext2D, atlases: CanvasImageSource[], index: number, cx: number, cy: number) {
  const [atlas, x, y, width, height, left, top] = phoneAssembly.frames[index];
  const dx = left - 439 + cx;
  const dy = top - 997 + cy;
  // In the first eight frames the two pods are far below the lenses.
  // Split only through transparent rows, easing each flight into the original
  // coordinates before the pieces touch. No resampling or speed change.
  const flight = index - 22;
  if (flight < 8) {
    const rows = 1090 - top;
    const lensOffset = Math.round(168 * Math.max(0, 1 - flight / 6) ** 1.6);
    const podOffset = Math.round(332 * (1 - flight / 8) ** 1.65);
    ctx.drawImage(atlases[atlas], x, y, width, rows, dx, dy + lensOffset, width, rows);
    ctx.drawImage(atlases[atlas], x, y + rows, width, height - rows,
      dx, dy + rows - podOffset, width, height - rows);
  } else {
    ctx.drawImage(atlases[atlas], x, y, width, height, dx, dy, width, height);
  }
}

// Preserve the atlas scale and optical centre (439, 997) throughout the phone entrance.
function playMobileIntro(stage: HTMLElement, product: HTMLElement, poster: HTMLImageElement, motion: MediaQueryList) {
  const copy = stage.closest('main')?.querySelector<HTMLElement>('[data-work-copy]');
  const words = stage.querySelectorAll<HTMLElement>('.home-stack-intro-line > span');
  if (!copy || !words.length) return;
  const label = copy;
  const title = label.textContent ?? '';
  const letters = Array.from(title);
  const gap = stage.matches(':lang(en)') ? 84 : 71;
  const controller = new AbortController();
  const { signal } = controller;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  canvas.width = 704;
  canvas.height = 928;
  canvas.className = 'home-visoo-frames';
  canvas.setAttribute('aria-hidden', 'true');

  const animations = Array.from(words).flatMap((word, i) => {
    const timing = { delay: i * gap, duration: 218, fill: 'backwards' as const };
    return [
      word.animate({ transform: ['translateY(14px)', 'translateY(0)'] },
        { ...timing, easing: 'cubic-bezier(.333333,1,.666667,1)' }),
      word.animate({ opacity: [0, 1] }, { ...timing, easing: 'cubic-bezier(.333333,0,.666667,1)' }),
    ];
  });
  // Do not spend the stagger while the first layout and fonts are still being painted.
  animations.forEach(a => a.pause());
  let start = 0;
  let frame = 0, shown = -1, typed = 0;
  let atlases: CanvasImageSource[] | undefined;
  let failed = !ctx;
  product.style.visibility = 'hidden';
  label.textContent = '';

  function finish() {
    if (signal.aborted) return;
    controller.abort();
    cancelAnimationFrame(frame);
    animations.forEach(a => a.cancel());
    canvas.remove();
    atlases = undefined;
    poster.style.removeProperty('opacity');
    product.style.removeProperty('visibility');
    label.textContent = title;
    label.removeAttribute('data-typing');
  }

  function draw(ms: number) {
    if (ms < 1440) return;
    const p = Math.min(1, (ms - 1440) / 2778);
    if (failed || p === 1) {
      product.style.removeProperty('visibility');
      poster.style.removeProperty('opacity');
      canvas.remove();
      return;
    }
    if (!ctx || !atlases) return;
    const index = 22 + Math.round(p * (phoneAssembly.frames.length - 1 - 22));
    if (shown !== index) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawAssemblyFrame(ctx, atlases, index, canvas.width / 2, canvas.height / 2);
      shown = index;
    }
    if (!canvas.isConnected) {
      product.appendChild(canvas);
      product.style.removeProperty('visibility');
    }
    // Blend to the high-resolution cutout as the lenses settle.
    const t = Math.max(0, (p - .72) / .28);
    const blend = t * t * (3 - 2 * t);
    poster.style.opacity = String(blend);
    canvas.style.opacity = String(Math.min(1, p * 22) * (1 - blend));
  }

  function tick(now: number) {
    const ms = now - start;
    if (ms >= 4410) return finish();
    if (ms < 4218 || canvas.isConnected || product.style.visibility) draw(ms);
    if (ms >= 3420) {
      const count = Math.floor(Math.min(1, (ms - 3420) / 830) * letters.length);
      if (count !== typed) {
        label.textContent = letters.slice(0, count).join('');
        typed = count;
      }
      label.toggleAttribute('data-typing', true);
    }
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', () => { if (scrollY > 0) finish(); }, { passive: true, signal });
  window.addEventListener('pagehide', finish, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); }, { signal });
  motion.addEventListener('change', finish, { signal });
  if (ctx) {
    void Promise.all(phoneAssembly.atlases.map(path => loadAtlas(path, signal))).then(images => {
      if (!signal.aborted) atlases = images;
    }, () => { failed = true; });
  }
  afterIris(fromFilm => {
    frame = requestAnimationFrame(now => {
      start = now - (fromFilm && atlases ? 1440 : 0);
      animations.forEach(a => { a.startTime = now; });
      tick(now);
    });
  }, signal);
  return finish;
}

export function playHomeEntrance(stage: HTMLElement, mobile: boolean) {
  if (seenInDocument) return;
  const product = stage.querySelector<HTMLElement>('.home-stack-card[data-depth="0"][data-cutout="visoo"] > .home-stack-entrance-product');
  const image = product?.querySelector('img');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !stage.animate) {
    seenInDocument = true;
    return;
  }
  if (!image || !product) return;
  if (mobile) {
    const stop = !document.hidden && window.scrollY <= 0
      ? playMobileIntro(stage, product, image, motion) : undefined;
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) seenInDocument = true; });
    return () => { cancelled = true; stop?.(); };
  }

  const name = stage.querySelector<HTMLElement>('.home-v5-name-rail');
  const controller = new AbortController();
  const {signal} = controller;
  const realtime = new AbortController();
  signal.addEventListener('abort', () => realtime.abort(), { once: true });
  let realtimeReady = false;
  let fallbackStarted = false;
  let usingPoster = false;
  let started = false;
  let stopped = false;
  image.style.opacity = '0';
  let timeout: number | undefined;
  function whenVisible(action: () => void) {
    if (!document.hidden) { action(); return; }
    const resume = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', resume);
      action();
    };
    document.addEventListener('visibilitychange', resume, { signal });
  }
  function ready() {
    window.clearTimeout(timeout);
    if (stopped || started) return;
    started = true;
    nameAnimation?.play();
  }
  function finishProduct() {
    if (signal.aborted) return;
    controller.abort();
    image?.style.removeProperty('opacity');
    ready();
  }
  async function startAssembly() {
    if (!product || !image) return ready();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if (!context) return withoutRealtime();
    const release = () => queueMicrotask(() => context.getExtension('WEBGL_lose_context')?.loseContext());
    realtime.signal.addEventListener('abort',release,{once:true});
    const [module,data] = await Promise.all([
      import('./visoo-assembly'),
      fetch(withBasePath('/media/visoo.glb'), {signal:realtime.signal}).then(response => {
        if (!response.ok) throw Error('VISOO unavailable');
        return response.arrayBuffer();
      }),
      image.decode(),
    ]);
    if (!realtime.signal.aborted) return module.assemble(product,image,data,canvas,context,realtime.signal,start => {
      realtimeReady = true;
      window.clearTimeout(timeout);
      document.dispatchEvent(new Event('iris:primed'));
      afterIris(fromFilm => {
        ready();
        start(fromFilm);
      },realtime.signal);
    },finishProduct);
  }
  function withoutRealtime() {
    if (signal.aborted || realtimeReady || usingPoster) return;
    realtime.abort();
    useRecording();
  }

  function useRecording() {
    if (!product || !image || signal.aborted || fallbackStarted || realtimeReady || usingPoster) return;
    fallbackStarted = true;
    window.clearTimeout(timeout);
    realtime.abort();
    const recording = new Image();
    recording.alt = '';
    recording.className = 'home-visoo-recording';
    recording.setAttribute('aria-hidden', 'true');
    let showPoster: number, recordingDeadline: number;
    const clearRecordingTimers = () => {
      window.clearTimeout(showPoster);
      window.clearTimeout(recordingDeadline);
    };
    signal.addEventListener('abort', clearRecordingTimers, { once: true });

    const playRecording = () => {
      if (signal.aborted || realtimeReady || started || usingPoster) return;
      realtime.abort();
      const posterOpacity = Number(getComputedStyle(image).opacity);
      product.appendChild(recording);
      ready();
      const poster = image.animate([
        { opacity: posterOpacity, offset: 0 },
        { opacity: 0, offset: .05 },
        { opacity: 0, offset: .87 },
        { opacity: 1, offset: 1 },
      ], { duration: assemblyDuration, fill: 'forwards' });
      const overlay = recording.animate([
        { opacity: 1, offset: 0 }, { opacity: 1, offset: .87 }, { opacity: 0, offset: 1 },
      ], { duration: assemblyDuration, fill: 'forwards' });
      signal.addEventListener('abort', () => {
        poster.cancel();
        overlay.cancel();
        recording.remove();
      }, { once: true });
      void overlay.finished.then(finishProduct, () => {});
    };
    let recordingReady = false;
    const onRecordingReady = () => {
      if (recordingReady || signal.aborted || realtimeReady) return;
      recordingReady = true;
      clearRecordingTimers();
      whenVisible(playRecording);
    };
    recording.addEventListener('load', onRecordingReady, { once: true, signal });
    recording.addEventListener('error', finishProduct, { once: true, signal });
    const src = withBasePath('/media/visoo-assembly-desktop.webp');
    if (document.documentElement.hasAttribute('data-iris')) {
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.as = 'image';
      preload.href = src;
      document.head.appendChild(preload);
      signal.addEventListener('abort', () => preload.remove(), { once: true });
    }
    afterIris(() => {
      showPoster = window.setTimeout(() => image.style.removeProperty('opacity'), 700);
      recordingDeadline = window.setTimeout(finishProduct, 5000);
      recording.src = src;
      void recording.decode?.().then(onRecordingReady, () => {});
    }, signal);
  }
  const nameAnimation = name ? releaseWhenFinished(name.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 550, delay: 1200, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'both',
  })) : undefined;
  nameAnimation?.pause();
  // React can clean up and remount the effect before the first paint in development.
  queueMicrotask(() => {
    if (stopped) return;
    if (seenInDocument) return stop();
    seenInDocument = true;
    whenVisible(() => {
      // A slow GLB can still finish while the film is on screen. Keep the
      // normal 2.2s fallback bound after an early skip or a non-film visit.
      if (document.documentElement.hasAttribute('data-iris')) {
        timeout = window.setTimeout(useRecording, 4300);
        afterIris(() => {
          if (realtimeReady || fallbackStarted) return;
          window.clearTimeout(timeout);
          timeout = window.setTimeout(useRecording, 2200);
        }, signal);
      } else timeout = window.setTimeout(useRecording, 2200);
      void startAssembly().catch(withoutRealtime);
    });
  });

  function stop(settle = false) {
    if (stopped) return;
    stopped = true;
    motion.removeEventListener('change', onMotionChange);
    const interrupted = settle && image && !signal.aborted;
    const overlay = product?.querySelector('canvas, .home-visoo-recording');
    const current = image && getComputedStyle(image).opacity;
    const opacity = settle && nameAnimation && name && getComputedStyle(name).opacity;
    if (interrupted && overlay) {
      const fade = overlay.animate([{ opacity: getComputedStyle(overlay).opacity }, { opacity: 0 }],
        { duration: 120, fill: 'forwards' });
      void fade.finished.then(finishProduct, finishProduct);
    } else finishProduct();
    nameAnimation?.cancel();
    if (interrupted) releaseWhenFinished(image.animate([{ opacity: Number(current) }, { opacity: 1 }], { duration: 150 }));
    if (name && opacity && opacity !== '1') {
      releaseWhenFinished(name.animate([{ opacity }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }));
    }
  }

  function onMotionChange() { stop(); }
  motion.addEventListener('change', onMotionChange);
  return stop;
}
