import { withBasePath } from './base-path';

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

function afterPoster(image: HTMLImageElement, action: () => void) {
  let pending = true;
  const timer = window.setTimeout(finish, 1500);
  function finish() {
    if (!pending) return;
    pending = false;
    window.clearTimeout(timer);
    action();
  }
  void image.decode().then(finish, finish);
  return finish;
}

export function playHomeEntrance(stage: HTMLElement, mobile: boolean) {
  if (seenInDocument) return;
  const product = stage.querySelector<HTMLElement>('.home-stack-card[data-depth="0"][data-cutout="visoo"] > .home-stack-entrance-product');
  const image = product?.querySelector('img');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !stage.animate) {
    seenInDocument = true;
    if (mobile && image && !image.complete) return afterPoster(image, holdIntroduction(stage));
    return;
  }

  const name = stage.querySelector<HTMLElement>('.home-v5-name-rail');
  const greeting = [...stage.querySelectorAll<HTMLElement>('.home-stack-intro')]
    .find(element => element.getClientRects().length > 0);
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
  let recordingFailed = false;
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
    if (mobile && recordingFailed) useAnimatedPoster();
    else useRecording();
  }
  function useAnimatedPoster() {
    if (signal.aborted || realtimeReady || usingPoster || !image) return;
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
    }));
  }
  function useRecording() {
    if (!product || !image || signal.aborted || fallbackStarted || realtimeReady || usingPoster) return;
    fallbackStarted = true;
    window.clearTimeout(timeout);
    if (!mobile) realtime.abort();
    const recording = new Image();
    recording.alt = '';
    recording.className = 'home-visoo-recording';
    recording.setAttribute('aria-hidden', 'true');
    const small = matchMedia('(max-width: 760px)').matches;
    // Keep the desktop handoff as before. On mobile, settle once if neither animation can start in time.
    const showPoster = mobile ? undefined : window.setTimeout(() => image.style.removeProperty('opacity'), 700);
    const recordingDeadline = window.setTimeout(mobile ? useAnimatedPoster : finishProduct, mobile ? 2400 : 5000);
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
      if (recordingReady || signal.aborted || realtimeReady || recordingFailed || usingPoster) return;
      recordingReady = true;
      clearRecordingTimers();
      whenVisible(playRecording);
    };
    recording.addEventListener('load', onRecordingReady, { once: true, signal });
    recording.addEventListener('error', () => {
      recordingFailed = true;
      if (!mobile) finishProduct();
      else if (realtime.signal.aborted && !realtimeReady) {
        clearRecordingTimers();
        useAnimatedPoster();
      }
    }, { once: true, signal });
    recording.src = withBasePath(small ? '/media/visoo-assembly-mobile.webp' : '/media/visoo-assembly-desktop.webp');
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
      if (image) timeout = window.setTimeout(useRecording, mobile ? 850 : 2200);
      void startAssembly().catch(withoutRealtime);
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
    const interrupted = settle && image && !signal.aborted;
    const overlay = product?.querySelector('canvas, .home-visoo-recording');
    const current = image && getComputedStyle(image).opacity;
    const opacity = settle && nameAnimation && name && getComputedStyle(name).opacity;
    if (interrupted && overlay) {
      const fade = overlay.animate([{ opacity: getComputedStyle(overlay).opacity }, { opacity: 0 }],
        { duration: 120, fill: 'forwards' });
      void fade.finished.then(finishProduct, finishProduct);
    } else finishProduct();
    window.clearTimeout(introductionTimer);
    releaseIntroduction?.();
    nameAnimation?.cancel();
    showGreeting();
    if (interrupted) releaseWhenFinished(image.animate([{ opacity: Number(current) }, { opacity: 1 }], { duration: 150 }));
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
