import { withBasePath } from './base-path';
import phoneAssembly from './visoo-phone-assembly.json';

let seenInDocument = false;
const assemblyDuration = 3144;
const productLead = 650;
export const homeEntranceReadyEvent = 'yuson:home-entrance-ready';

function releaseWhenFinished(animation: Animation) {
  void animation.finished.then(() => animation.cancel(), () => {});
  return animation;
}

function holdIntroduction(stage: HTMLElement) {
  stage.setAttribute('data-entrance-pending', '');
  return () => {
    if (!stage.hasAttribute('data-entrance-pending')) return;
    stage.removeAttribute('data-entrance-pending');
    stage.dispatchEvent(new Event(homeEntranceReadyEvent, { bubbles: true }));
  };
}

function afterPoster(image: HTMLImageElement, action: () => void, maxWait = 1500) {
  let pending = true;
  const timer = window.setTimeout(finish, maxWait);
  function finish() {
    if (!pending) return;
    pending = false;
    window.clearTimeout(timer);
    image.removeEventListener('load', finish);
    image.removeEventListener('error', finish);
    action();
  }
  image.addEventListener('load', finish, { once: true });
  image.addEventListener('error', finish, { once: true });
  if (image.complete) queueMicrotask(finish);
  else void image.decode().then(finish, () => {});
  return finish;
}

function loadAtlas(path: string, signal: AbortSignal) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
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
    image.onload = () => { clean(); resolve(image); };
    image.onerror = () => { clean(); reject(new Error('VISOO frames unavailable')); };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    image.src = withBasePath(path);
  });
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

  const name = stage.querySelector<HTMLElement>('.home-v5-name-rail');
  const greeting = mobile ? null : stage.querySelector<HTMLElement>('.home-stack-intro');
  const caret = greeting?.querySelector<HTMLElement>('.home-stack-entrance-caret');
  const lines = Array.from(greeting?.querySelectorAll<HTMLElement>('.home-stack-intro-line') ?? []);
  const canType = Boolean(caret && lines.length);
  if (!image && !canType) return;

  const controller = new AbortController();
  const {signal} = controller;
  const realtime = new AbortController();
  signal.addEventListener('abort', () => realtime.abort(), { once: true });
  let realtimeReady = false;
  let fallbackStarted = false;
  let usingPoster = false;
  let started = false;
  if (image) image.style.opacity = '0';
  const releaseIntroduction = image && mobile ? holdIntroduction(stage) : undefined;
  let timeout: number | undefined;
  let introductionTimer: number | undefined;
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
    if (canType) {
      stopTime = performance.now() + productLead;
      timer = window.setTimeout(typeNext, productLead);
    }
    if (releaseIntroduction) introductionTimer = window.setTimeout(releaseIntroduction, productLead);
    nameAnimation?.play();
  }
  function finishProduct() {
    if (signal.aborted) return;
    controller.abort();
    image?.style.removeProperty('opacity');
    if (mobile && image && !started && !stopped) afterPoster(image, ready);
    else ready();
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
    if (!realtime.signal.aborted) return module.assemble(product,image,data,canvas,context,realtime.signal,() => {
      realtimeReady = true;
      ready();
    },finishProduct);
  }
  function withoutRealtime() {
    if (signal.aborted || realtimeReady || usingPoster) return;
    realtime.abort();
    useRecording();
  }

  async function playPhoneAssembly() {
    if (!product || !image) return ready();
    const poster = image;
    const canvas = document.createElement('canvas');
    const drawing = canvas.getContext('2d', { alpha: true });
    if (!drawing) return useAnimatedPoster();
    const context = drawing;
    const atlases = await Promise.all(phoneAssembly.atlases.map(path => loadAtlas(path, realtime.signal)));
    if (signal.aborted || usingPoster) return;
    window.clearTimeout(timeout);
    whenVisible(() => {
      if (signal.aborted || usingPoster) return;
      canvas.width = phoneAssembly.width;
      canvas.height = phoneAssembly.height;
      canvas.className = 'home-visoo-frames';
      canvas.setAttribute('aria-hidden', 'true');
      product.appendChild(canvas);
      let request = 0;
      let last: number | undefined;
      let elapsed = 0;
      let shown = -1;
      function tick(now: number) {
        if (last !== undefined) elapsed += Math.min(now - last, 90);
        last = now;
        if (elapsed >= assemblyDuration) { finishProduct(); return; }
        const index = Math.min(phoneAssembly.frames.length - 1, Math.floor(elapsed / phoneAssembly.frameMs));
        if (index !== shown) {
          shown = index;
          context.clearRect(0, 0, canvas.width, canvas.height);
          const tile = phoneAssembly.frames[index];
          if (tile) {
            const [atlas, x, y, width, height, left, top] = tile;
            try {
              context.drawImage(atlases[atlas], x, y, width, height, left, top, width, height);
            } catch {
              canvas.remove();
              if (started) finishProduct();
              else useAnimatedPoster();
              return;
            }
            if (!started) ready();
          }
        }
        const progress = Math.max(0, Math.min(1, (elapsed - assemblyDuration * .87) / (assemblyDuration * .13)));
        const blend = progress * progress * (3 - 2 * progress);
        poster.style.opacity = String(blend);
        canvas.style.opacity = String(1 - blend);
        request = requestAnimationFrame(tick);
      }
      document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(request);
        last = undefined;
        if (!document.hidden) request = requestAnimationFrame(tick);
      }, { signal });
      signal.addEventListener('abort', () => {
        cancelAnimationFrame(request);
        canvas.remove();
      }, { once: true });
      request = requestAnimationFrame(tick);
    });
  }
  function useAnimatedPoster() {
    if (signal.aborted || realtimeReady || started || usingPoster || !image) return;
    usingPoster = true;
    realtime.abort();
    afterPoster(image, () => whenVisible(() => {
      if (signal.aborted || stopped) return;
      if (!image.naturalWidth) return finishProduct();
      const distance = Math.max(image.getBoundingClientRect().bottom + 20, 40);
      const motion = image.animate([
        { transform: `translateY(${-distance}px) rotate(-7deg)`, offset: 0, easing: 'cubic-bezier(.42, 0, .82, 1)' },
        { transform: 'translateY(10px) rotate(1deg)', offset: .64, easing: 'ease-out' },
        { transform: 'translateY(-3px) rotate(-.35deg)', offset: .82, easing: 'ease-in-out' },
        { transform: 'translateY(0) rotate(0)', offset: 1 },
      ], { duration: 1250, fill: 'both' });
      image.style.removeProperty('opacity');
      signal.addEventListener('abort', () => motion.cancel(), { once: true });
      ready();
      void motion.finished.then(finishProduct, () => {});
    }), 4000);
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
    const showPoster = window.setTimeout(() => image.style.removeProperty('opacity'), 700);
    const recordingDeadline = window.setTimeout(finishProduct, 5000);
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
    recording.src = withBasePath('/media/visoo-assembly-desktop.webp');
    void recording.decode?.().then(onRecordingReady, () => {});
  }
  const nameAnimation = image && name ? releaseWhenFinished(name.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 550, delay: 1200, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'both',
  })) : undefined;
  nameAnimation?.pause();
  const range = document.createRange();
  const characters = lines.map(line => Array.from(line.textContent ?? ''));
  const intervals = [67, 74, 63, 76, 70];
  let row = 0;
  let nextCharacter = 0;
  let offset = 0;
  let stopTime = 0;
  let stopped = false;
  let timer: number | undefined;
  let caretFade: Animation | undefined;

  for (const line of lines) line.style.clipPath = 'inset(0 100% 0 0)';
  // React can clean up and remount the effect before the first paint in development.
  queueMicrotask(() => {
    if (stopped) return;
    if (seenInDocument) return stop();
    seenInDocument = true;
    whenVisible(() => {
      if (image && mobile) {
        timeout = window.setTimeout(useAnimatedPoster, 3000);
        void playPhoneAssembly().catch(useAnimatedPoster);
      } else {
        if (image) timeout = window.setTimeout(useRecording, 2200);
        void startAssembly().catch(withoutRealtime);
      }
    });
  });

  function typeNext() {
    const line = lines[row];
    const text = line.firstChild;
    const letter = characters[row][nextCharacter];
    if (!text || !letter || !caret || !greeting) { showGreeting(); return; }
    range.setStart(text, offset);
    offset += letter.length;
    range.setEnd(text, offset);
    const glyph = range.getBoundingClientRect();
    const bounds = line.getBoundingClientRect();
    const intro = greeting.getBoundingClientRect();
    const x = glyph.right - bounds.left;
    const top = Math.max(0, glyph.top - bounds.top);
    const bottom = glyph.bottom >= bounds.bottom - 2 ? bounds.height : glyph.bottom - bounds.top;
    const endOfLine = ++nextCharacter === characters[row].length;
    // Clip the full text in place so wrapping, kerning and line height match the static greeting.
    line.style.clipPath = endOfLine ? '' : `polygon(0 0, 100% 0, 100% ${top}px, ${x}px ${top}px, ${x}px ${bottom}px, 0 ${bottom}px)`;
    caret.hidden = false;
    caret.toggleAttribute('data-second-line', row > 0);
    caret.style.height = `${glyph.height * .78}px`;
    caret.style.transform = `translate(${glyph.right - intro.left + 2}px, ${glyph.top - intro.top + glyph.height * .11}px)`;

    if (endOfLine && row === lines.length - 1) {
      caretFade = caret.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
      void caretFade.finished.then(showGreeting, () => {});
      return;
    }
    stopTime += endOfLine ? 200 : intervals[nextCharacter % intervals.length];
    if (endOfLine) { row += 1; nextCharacter = 0; offset = 0; }
    timer = window.setTimeout(typeNext, Math.max(0, stopTime - performance.now()));
  }

  function showGreeting() {
    window.clearTimeout(timer);
    if (caret) caret.hidden = true;
    caretFade?.cancel();
    for (const line of lines) line.style.removeProperty('clip-path');
  }

  function stop(settle = false) {
    if (stopped) return;
    stopped = true;
    motion.removeEventListener('change', onMotionChange);
    const interrupted = settle && !signal.aborted;
    const overlay = product?.querySelector('canvas, .home-visoo-recording');
    const current = image && getComputedStyle(image).opacity;
    const opacity = settle && nameAnimation && name && getComputedStyle(name).opacity;
    if (interrupted && image && overlay) {
      const fade = overlay.animate([{ opacity: getComputedStyle(overlay).opacity }, { opacity: 0 }],
        { duration: 120, fill: 'forwards' });
      void fade.finished.then(finishProduct, finishProduct);
    } else finishProduct();
    window.clearTimeout(introductionTimer);
    releaseIntroduction?.();
    nameAnimation?.cancel();
    showGreeting();
    if (interrupted && image) releaseWhenFinished(image.animate([{ opacity: Number(current) }, { opacity: 1 }], { duration: 150 }));
    if (name && opacity && opacity !== '1') {
      releaseWhenFinished(name.animate([{ opacity }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }));
    }
  }

  function onMotionChange() { stop(); }
  if (image && mobile) window.addEventListener('scroll', () => {
    if (stage.getBoundingClientRect().bottom <= 0) stop();
  }, { passive: true, signal });
  motion.addEventListener('change', onMotionChange);
  return stop;
}
