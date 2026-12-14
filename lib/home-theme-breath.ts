import type { HomeTheme } from '@/components/home-v5-navigation';

const duration = 1720;
const smooth = (start: number, end: number, time: number) => {
  const x = Math.min(1, Math.max(0, (time - start) / (end - start)));
  return x * x * (3 - 2 * x);
};
const range = (min: number, max: number) => min + Math.random() * (max - min);
const relief = {
  white: { light: '225 234 249', tint: '186 173 202', dark: '121 145 166', lift: .62, shadow: .20 },
  gradient: { light: '224 246 247', tint: '150 193 200', dark: '20 47 59', lift: .37, shadow: .30 },
  black: { light: '122 145 166', tint: '127 104 157', dark: '5 7 10', lift: .26, shadow: .28 },
};

type Breath = { canvas: HTMLCanvasElement; frame: number; remove: () => void; blur: number; top: number; bottom: number };
const active = new WeakMap<HTMLElement, Breath>();

export function stopThemeBreath(stage: HTMLElement) {
  active.get(stage)?.remove();
}

function background(context: CanvasRenderingContext2D, stage: HTMLElement, mode: HomeTheme, height: number, top: number) {
  if (mode === 'white') return '#fafafa';
  if (mode === 'black') return '#101010';
  const stops = [...getComputedStyle(stage).getPropertyValue('--home-default-gradient').matchAll(/(#[0-9a-f]{6})(?:\s+([\d.]+)%)?/gi)];
  const gradient = context.createLinearGradient(0, top, 0, top + height);
  if (!stops.length) {
    gradient.addColorStop(0, '#1f2a2d');
    gradient.addColorStop(1, '#b4c1c4');
  }
  stops.forEach(([, color, percent], index) =>
    gradient.addColorStop(percent ? Number(percent) / 100 : index ? 1 : 0, color));
  return gradient;
}

export function playThemeBreath(stage: HTMLElement, from: HomeTheme, to: HomeTheme) {
  const preference = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  if (preference.matches) { stopThemeBreath(stage); return; }
  const previous = active.get(stage);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) { stopThemeBreath(stage); return; } // The site's CSS fade remains available.
  const bounds = stage.getBoundingClientRect();
  const scale = Math.min(1, 520 / bounds.width, 920 / innerHeight);
  const w = canvas.width = Math.max(1, Math.round(bounds.width * scale));
  const h = canvas.height = Math.max(1, Math.round(innerHeight * scale));
  // The home gradient belongs to the first viewport of the page, including when its menu opens farther down.
  const gradientTop = stage.querySelector(':scope > .reference-home[data-stack-home]') ? bounds.top * h / innerHeight : 0;
  const source = background(ctx, stage, from, h, gradientTop);
  const target = background(ctx, stage, to, h, gradientTop);
  const light = relief[to];
  const folds = Array.from({ length: 5 }, () => {
    const on = range(-.13, .32);
    const crest = range(on + .24, Math.min(on + .52, .77));
    return {
      x: range(-.06, 1.06), y: range(-.04, 1.04), dx: range(-.31, .31), dy: range(-.24, .24),
      r: range(.23, .52), stretch: range(.58, 1.25), turn: range(-1.6, 1.6),
      on, crest, off: range(Math.max(.83, crest + .14), 1.16), intensity: range(.64, 1.06),
    };
  });
  // Jitter a sparse lattice once. A fold's position and amplitude control which points appear.
  const dots: { x: number; y: number; size: number; tone: number }[] = [];
  const gap = Math.max(4, 5.8 * scale);
  for (let y = 1; y < h; y += gap) for (let x = 1; x < w; x += gap) {
    if (Math.random() < .63) dots.push({ x: x + range(-gap / 3, gap / 3), y: y + range(-gap / 3, gap / 3), size: range(.6, 1.2), tone: range(0, 1) });
  }

  function sizeFor(mode: HomeTheme) { return mode === 'black' ? [16, 16] : mode === 'white' ? [250, 250] : [57, 174]; }
  const [top0, bottom0] = previous ? [previous.top, previous.bottom] : sizeFor(from);
  const [top1, bottom1] = sizeFor(to);
  const firstBlur = previous?.blur ?? 0;
  ctx.fillStyle = source;
  ctx.fillRect(0, 0, w, h);
  if (previous) ctx.drawImage(previous.canvas, 0, 0, w, h);

  // Keep the actual painted frame as the source when a new choice interrupts.
  const snapshot = document.createElement('canvas');
  snapshot.width = w;
  snapshot.height = h;
  snapshot.getContext('2d')?.drawImage(canvas, 0, 0);
  previous?.remove();

  canvas.className = 'home-theme-breath';
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  stage.setAttribute('data-home-breath', '');
  const state: Breath = { canvas, frame: 0, remove, blur: firstBlur, top: top0, bottom: bottom0 };
  active.set(stage, state);
  const start = performance.now();
  let lastFrame = -Infinity;

  function remove() {
    cancelAnimationFrame(state.frame);
    canvas.remove();
    if (active.get(stage) !== state) return;
    active.delete(stage);
    stage.removeAttribute('data-home-breath');
    for (const property of ['--home-breath-blur', '--home-breath-top', '--home-breath-muted', '--home-breath-bottom', '--home-breath-logo']) {
      stage.style.removeProperty(property);
    }
    window.removeEventListener('resize', remove);
    document.removeEventListener('visibilitychange', visibility);
    preference.removeEventListener('change', remove);
  }

  function visibility() { if (document.hidden) remove(); }

  function halo(context: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, turn: number, rgb: string, opacity: number) {
    context.save();
    context.translate(x, y);
    context.rotate(turn);
    context.scale(rx, ry);
    const radial = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    radial.addColorStop(0, `rgb(${rgb} / ${Math.min(1, opacity)})`);
    radial.addColorStop(.42, `rgb(${rgb} / ${opacity * .48})`);
    radial.addColorStop(1, `rgb(${rgb} / 0)`);
    context.fillStyle = radial;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }

  function setInk(progress: number, blur: number) {
    state.top = top0 + (top1 - top0) * progress;
    state.bottom = bottom0 + (bottom1 - bottom0) * progress;
    state.blur = blur;
    const bright = state.top >= 145;
    stage.style.setProperty('--home-breath-top', bright ? '#161b1d' : '#f4f6f6');
    stage.style.setProperty('--home-breath-muted', bright ? '#505b61' : '#c4ced0');
    stage.style.setProperty('--home-breath-logo', bright ? 'invert(1)' : 'none');
    stage.style.setProperty('--home-breath-bottom', state.bottom >= 145 ? '#161b1d' : '#f4f6f6');
    stage.style.setProperty('--home-breath-blur', blur.toFixed(2) + 'px');
  }

  function tick(now: number) {
    if (!ctx) return;
    const p = (now - start) / duration;
    if (p >= 1) { remove(); return; }
    state.frame = requestAnimationFrame(tick);
    if (now - lastFrame < 30) return;
    lastFrame = now;
    const blend = smooth(.04, .93, p);
    const envelope = smooth(0, .18, p) * (1 - smooth(.73, 1, p));
    const gain = smooth(0, .19, p) * (1 - smooth(.65, 1, p));
    setInk(blend, firstBlur * (1 - smooth(0, .25, p)) + (2.6 - firstBlur * .8) * gain);

    ctx.drawImage(snapshot, 0, 0);
    ctx.globalAlpha = blend;
    ctx.fillStyle = target;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;

    const patches = folds.map(fold => {
      const age = smooth(fold.on, fold.off, p);
      const pulse = smooth(fold.on, fold.crest, p) * (1 - smooth(fold.crest, fold.off, p));
      return {
        x: (fold.x + fold.dx * age + fold.dy * .5 * age * (1 - age)) * w,
        y: (fold.y + fold.dy * age) * h,
        rx: Math.max(1, fold.r * w * (.78 + pulse * .66)),
        ry: Math.max(1, fold.r * h * fold.stretch * (.66 + pulse * .31)),
        angle: fold.turn * (.4 + age), power: pulse * envelope * fold.intensity,
      };
    });
    for (const f of patches) {
      halo(ctx, f.x + f.rx * .17, f.y + f.ry * .18, f.rx, f.ry, f.angle, light.dark, f.power * light.shadow);
      halo(ctx, f.x - f.rx * .19, f.y - f.ry * .14, f.rx, f.ry, f.angle, light.light, f.power * light.lift);
      halo(ctx, f.x + f.rx * .20, f.y - f.ry * .07, f.rx * .67, f.ry * .69, f.angle, light.tint, f.power * .19);
    }
    const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (const d of dots) {
      let density = 0, shift = 0;
      for (const f of patches) {
        const dx = (d.x - f.x) / f.rx, dy = (d.y - f.y) / f.ry;
        const field = Math.max(0, 1 - dx * dx - dy * dy);
        density += field * field * f.power;
        shift += field * f.power * dx;
      }
      const dark = d.tone < .63;
      if (density > .18) paths[(dark ? 0 : 2) + (density > .61 ? 1 : 0)].rect(d.x + shift, d.y, d.size, d.size);
    }
    paths.forEach((path, n) => {
      ctx.globalAlpha = (n % 2 ? .12 : .064) * envelope;
      ctx.fillStyle = n < 2 ? '#142833' : '#f6ffff';
      ctx.fill(path);
    });
    ctx.globalAlpha = 1;
  }

  setInk(0, firstBlur);
  window.addEventListener('resize', remove);
  document.addEventListener('visibilitychange', visibility);
  preference.addEventListener('change', remove);
  state.frame = requestAnimationFrame(tick);
}
