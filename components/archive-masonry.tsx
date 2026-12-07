'use client';

import { useLayoutEffect, useRef } from 'react';
import type { ArchiveItem } from '@/lib/visual-archive';

export function ArchiveMasonry({ items, onOpen, label }: {
  items: ArchiveItem[]; onOpen: (index: number) => void; label: (index: number) => string;
}) {
  const grid = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const list = grid.current;
    if (!list) return;
    let frame = 0;
    let lastWidth = -1;
    function arrange() {
      if (!list) return;
      const style = getComputedStyle(list);
      const columns = Number(style.getPropertyValue('--archive-columns'));
      if (!columns || !list.clientWidth) return;
      const gap = parseFloat(style.columnGap);
      const spacing = parseFloat(style.rowGap);
      const width = (list.clientWidth - gap * (columns - 1)) / columns;
      // A small stagger lets the opening breathe even when several scans have identical proportions.
      const heights = Array.from({length: columns}, (_, i) => [0, .72, .2, 1, .38, .8][i] * spacing);
      Array.from(list.children).forEach((node, i) => {
        const tile = node as HTMLLIElement;
        const photo = items[i];
        const image = tile.querySelector('img');
        const ratio = photo.width && photo.height ? photo.height / photo.width
          : image?.naturalWidth ? image.naturalHeight / image.naturalWidth : 2/3;
        const column = i < columns ? i : heights.indexOf(Math.min(...heights));
        tile.style.width = width + 'px';
        tile.style.left = column * (width + gap) + 'px';
        tile.style.top = heights[column] + 'px';
        heights[column] += width * ratio + spacing;
      });
      list.style.height = Math.max(0, Math.max(...heights) - spacing) + 'px';
      list.dataset.arranged = '';
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(arrange);
    }
    arrange();
    const observer = new ResizeObserver(() => {
      if (list.clientWidth !== lastWidth) { lastWidth = list.clientWidth; schedule(); }
    });
    observer.observe(list);
    list.addEventListener('load', schedule, true);
    return () => { observer.disconnect(); list.removeEventListener('load', schedule, true); cancelAnimationFrame(frame); };
  }, [items]);
  return <ul className="spatial-archive-grid" ref={grid} role="list">
    {items.map((item, i) => <li key={item.key}><button type="button" onClick={() => onOpen(i)} aria-label={label(i)}>
      <img src={item.preview ?? item.src} width={item.width} height={item.height} alt="" loading={i < 6 ? 'eager' : 'lazy'} decoding="async"/>
    </button></li>)}
  </ul>;
}
