import { withBasePath } from './base-path';

let seenInDocument = false;

function releaseWhenFinished(animation: Animation) {
  void animation.finished.then(() => animation.cancel(), () => {});
  return animation;
}

export function playHomeEntrance(stage: HTMLElement) {
  if (seenInDocument) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !stage.animate) {
    seenInDocument = true;
    return;
  }

  const product = stage.querySelector<HTMLElement>('.home-stack-card[data-depth="0"][data-cutout="visoo"] > .home-stack-entrance-product');
  const name = stage.querySelector<HTMLElement>('.home-v5-name-rail');
  const greeting = [...stage.querySelectorAll<HTMLElement>('.home-stack-intro')]
    .find(element => element.getClientRects().length > 0);
  const caret = greeting?.querySelector<HTMLElement>('.home-stack-entrance-caret');
  const lines = Array.from(greeting?.querySelectorAll<HTMLElement>('.home-stack-intro-line') ?? []);
  const image = product?.querySelector('img');
  if (!greeting || !caret || !lines.length) return;

  const controller = new AbortController();
  const {signal} = controller;
  if (image) image.style.opacity = '0';
  const timeout = image ? window.setTimeout(finishProduct, 1800) : undefined;
  function ready() {
    window.clearTimeout(timeout);
    if (stopped || timer !== undefined) return;
    stopTime = performance.now() + 650;
    timer = window.setTimeout(typeNext, 650);
    nameAnimation?.play();
  }
  function finishProduct() {
    if (signal.aborted) return;
    ready();
    controller.abort();
    image?.style.removeProperty('opacity');
  }
  async function startAssembly() {
    if (!product || !image) return ready();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if (!context) return finishProduct();
    const release = () => queueMicrotask(() => context.getExtension('WEBGL_lose_context')?.loseContext());
    signal.addEventListener('abort',release,{once:true});
    const [module,data] = await Promise.all([
      import('./visoo-assembly'),
      fetch(withBasePath('/media/visoo.glb'), {signal}).then(response => {
        if (!response.ok) throw Error('VISOO unavailable');
        return response.arrayBuffer();
      }),
      image.decode(),
    ]);
    if (!signal.aborted) return module.assemble(product,image,data,canvas,context,signal,ready,finishProduct);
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
    void startAssembly().catch(finishProduct);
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
    document.removeEventListener('pointerdown', interrupt, true);
    motion.removeEventListener('change', onMotionChange);
    const interrupted = settle && image && !signal.aborted;
    const canvas = product?.querySelector('canvas');
    const current = image?.style.opacity;
    const opacity = settle && nameAnimation && name && getComputedStyle(name).opacity;
    if (interrupted && canvas) {
      const fade = canvas.animate([{ opacity: getComputedStyle(canvas).opacity }, { opacity: 0 }],
        { duration: 120, fill: 'forwards' });
      void fade.finished.then(finishProduct, finishProduct);
    } else finishProduct();
    nameAnimation?.cancel();
    showGreeting();
    if (interrupted) releaseWhenFinished(image.animate([{ opacity: Number(current) }, { opacity: 1 }], { duration: 150 }));
    if (name && opacity && opacity !== '1') {
      releaseWhenFinished(name.animate([{ opacity }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }));
    }
  }

  function interrupt() { stop(true); }
  document.addEventListener('pointerdown', interrupt, true);
  function onMotionChange() { stop(); }
  motion.addEventListener('change', onMotionChange);
  return stop;
}
