// Silent recovery for WebViews that forbid even muted inline playback.
// Each sheet holds 10 consecutive frames from the selected 25 fps cut.
// Load only on failure. Keep two sheets ahead, discard sheets as we pass them.
export function playIrisFrames(
  layer: HTMLElement, folder: string, from: number, signal: AbortSignal,
  present: (surface: HTMLCanvasElement, time: number) => void,
  done: () => void, failed: () => void,
) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return failed();
  const portrait = folder.endsWith('/Mobile/');
  const columns = portrait ? 5 : 2;
  const width = canvas.width = portrait ? 540 : 960;
  const height = canvas.height = portrait ? 960 : 540;
  const sheets = new Map<number, HTMLImageElement>();
  const ready = new Set<number>();
  let elapsed = Math.min(4560, Math.round(from * 1000));
  let previous = 0, drawn = -1;
  let request = 0;

  function load(index: number) {
    if (index > 11 || sheets.has(index)) return;
    const image = new Image();
    sheets.set(index, image);
    image.decoding = 'async';
    image.onload = () => ready.add(index);
    image.onerror = () => {
      // A failed look-ahead should not truncate the current shot.
      image.onerror = failed;
      image.src = image.src + '?retry=1';
    };
    image.src = folder + String(index).padStart(2, '0') + '.webp';
  }

  function discard(image: HTMLImageElement) {
    image.onload = image.onerror = null;
    image.removeAttribute('src');
  }
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(request);
    sheets.forEach(discard);
    sheets.clear();
  }, { once: true });
  document.addEventListener('visibilitychange', () => { previous = 0; }, { signal });

  function tick(now: number) {
    if (signal.aborted) return;
    request = requestAnimationFrame(tick);
    if (document.hidden) return;
    // Match the 4.6 s edit even when the display can't draw all 25 fps.
    // Cap a single long task so it can't skip a whole sequence of shots.
    if (previous) elapsed += Math.min(240, now - previous);
    previous = now;
    if (elapsed >= 4600 && drawn === 114) return done();
    const frame = Math.min(114, Math.floor(elapsed / 40));
    if (frame === drawn) return;

    const sheet = Math.floor(frame / 10);
    for (let i = sheet; i <= sheet + 2; i++) load(i);
    // Hold the last picture during rebuffering. Never advance past unseen shots.
    if (!ready.has(sheet)) { previous = 0; return; }
    const tile = frame % 10;
    try {
      ctx!.drawImage(sheets.get(sheet)!, tile % columns * width, Math.floor(tile / columns) * height,
        width, height, 0, 0, width, height);
    } catch { return failed(); }
    if (drawn < 0) layer.appendChild(canvas);
    present(canvas, frame / 25);
    drawn = frame;
    if (sheets.has(sheet - 1)) {
      discard(sheets.get(sheet - 1)!);
      sheets.delete(sheet - 1);
    }
  }
  request = requestAnimationFrame(tick);
}
