export function viewerSpreads(rail: HTMLDivElement) {
  return Array.from(rail.children).flatMap(chapter => Array.from(chapter.children)) as HTMLElement[];
}

export function visibleViewerSpread(rail: HTMLDivElement, spreads = viewerSpreads(rail)) {
  const left = rail.scrollLeft;
  const right = left + rail.clientWidth;
  if (left > 0 && right >= rail.scrollWidth - 1) return spreads.at(-1);

  let visible = spreads[0];
  let overlap = 0;
  for (const spread of spreads) {
    const start = spread.offsetLeft;
    if (start >= right) break;
    const width = Math.min(right, start + spread.offsetWidth) - Math.max(left, start);
    if (width > overlap) {
      visible = spread;
      overlap = width;
    }
  }
  return visible;
}

export function stepViewerRail(rail: HTMLDivElement, direction: -1 | 1) {
  const limit = rail.scrollWidth - rail.clientWidth;
  // Wider editorial spreads can be read to their far edge before advancing.
  const stops = viewerSpreads(rail).flatMap(spread => {
    const start = Math.min(limit, spread.offsetLeft);
    const end = Math.min(limit, spread.offsetLeft + spread.offsetWidth - rail.clientWidth);
    return end > start + 1 ? [start, end] : [start];
  });
  const left = direction > 0
    ? stops.find(stop => stop > rail.scrollLeft + 1)
    : stops.findLast(stop => stop < rail.scrollLeft - 1);
  if (left === undefined) return;
  scrollViewerRail(rail, left);
}

export function scrollViewerRail(rail: HTMLDivElement, left: number) {
  rail.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
