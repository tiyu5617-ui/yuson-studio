'use client';

import { useLayoutEffect, type RefObject } from 'react';

const pending = 'data-visoo-pending';
const curve = 'cubic-bezier(.22, 1, .36, 1)';

function textFrames(element: HTMLElement, stagger: number) {
  const bounds = element.getBoundingClientRect();
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const fragments = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node);
    fragments.push(...Array.from(range.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0));
  }

  // Inline runs and no-break spans may share a visual line. Measure those
  // together, without changing the authored DOM, wrapping, or grid.
  const lines: { top: number; bottom: number }[] = [];
  for (const rect of fragments.sort((a, b) => a.top - b.top)) {
    const last = lines.at(-1);
    const overlap = last ? Math.min(last.bottom, rect.bottom) - Math.max(last.top, rect.top) : 0;
    if (last && overlap > rect.height * .55) {
      last.bottom = Math.max(last.bottom, rect.bottom);
    } else {
      lines.push({ top: rect.top, bottom: rect.bottom });
    }
  }
  if (!lines.length) return null;

  const rowDuration = 490;
  const spread = Math.min((lines.length - 1) * stagger, 420);
  const step = lines.length > 1 ? spread / (lines.length - 1) : 0;
  const duration = rowDuration + spread;
  const clipPath = Array.from({ length: 25 }, (_, frame) => {
    const time = duration * frame / 24;
    const rectangles = lines.map(({ top, bottom }, index) => {
      const previous = lines[index - 1];
      const next = lines[index + 1];
      const start = previous ? (previous.bottom + top) / 2 : top - 3;
      const end = next ? (bottom + next.top) / 2 : bottom + 3;
      const progress = Math.max(0, Math.min(1, (time - index * step) / rowDuration));
      const y = start - bounds.top;
      const exposed = y + (end - start) * (1 - (1 - progress) ** 2.5);
      return `-24px ${y}px, calc(100% + 24px) ${y}px, calc(100% + 24px) ${exposed}px, -24px ${exposed}px`;
    });
    return `polygon(${rectangles.join(', ')})`;
  });
  return { clipPath, duration };
}

const selector = [
  '.visoo-image', '.visoo-film',
  '.visoo-artboard-copy:not(:has(.visoo-mobile-paragraph, a, button))',
  '.visoo-mobile-lead', '.visoo-mobile-paragraph',
  '.visoo-mobile-details dt', '.visoo-mobile-details dd',
].join(', ');

export function useVisooScrollReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || motion.matches || typeof IntersectionObserver === 'undefined' ||
        typeof Element.prototype.animate !== 'function') return;

    const narrow = window.matchMedia('(max-width: 760px)');
    const pendingTargets = new Set<HTMLElement>();
    const running = new Set<Animation>();
    const reveal = (element: HTMLElement, delay: number) => {
      pendingTargets.delete(element);
      element.removeAttribute(pending);
      if (motion.matches) return;

      const isMedia = element.matches('.visoo-image, .visoo-film');
      const lines = isMedia ? null : textFrames(element, narrow.matches ? 62 : 80);
      if (!isMedia && !lines) return;
      const animation = lines
        ? element.animate({ clipPath: lines.clipPath }, { duration: lines.duration, delay, fill: 'backwards' })
        : element.animate([
          { opacity: 0, transform: `translateY(${narrow.matches ? 10 : 18}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: narrow.matches ? 580 : 730, delay, easing: curve, fill: 'backwards' });
      running.add(animation);
      animation.onfinish = () => running.delete(animation);
    };

    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting && pendingTargets.has(entry.target as HTMLElement))
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top ||
          a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((entry, index) => {
          observer.unobserve(entry.target);
          reveal(entry.target as HTMLElement, Math.min(index, 3) * (narrow.matches ? 28 : 42));
        });
    }, { rootMargin: '0px 0px -7% 0px' });

    // First-screen and restored-scroll content is already readable. The hidden
    // artboard can be observed too, so it comes alive after a viewport change.
    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width === 0 || rect.top >= window.innerHeight;
    });
    for (const element of targets) {
      pendingTargets.add(element);
      element.setAttribute(pending, '');
      observer.observe(element);
    }

    const stop = () => {
      observer.disconnect();
      for (const element of pendingTargets) element.removeAttribute(pending);
      for (const animation of running) animation.cancel();
      pendingTargets.clear();
      running.clear();
    };
    const preferenceChanged = () => { if (motion.matches) stop(); };
    motion.addEventListener('change', preferenceChanged);
    return () => {
      motion.removeEventListener('change', preferenceChanged);
      stop();
    };
  }, [ref]);
}
