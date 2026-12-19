'use client';

import { useEffect, useRef } from 'react';

const copy = [
  '.visoo-artboard-copy', '.nvxa-txt', '.qinliy-copy', '.case-edition-note',
  '.case-edition-overview', '.c15-page p', '.c15-page h2',
].join(', ');

// One observer across all nine cases. Nothing is hidden while waiting for
// the browser, so a restored scroll position or a slow decode stays readable.
export function useCaseReveal(project: string | undefined, language: string) {
  const previous = useRef({ project, language });
  useEffect(() => {
    const translated = previous.current.project === project && previous.current.language !== language;
    previous.current = { project, language };
    if (!project || !window.IntersectionObserver || !Element.prototype.animate) return;
    const root = document.querySelector('.reference-stage > main');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || reduced.matches) return;
    const style = getComputedStyle(root);
    const easing = style.getPropertyValue('--studio-motion-ease').trim() || 'ease-out';
    const duration = parseFloat(style.getPropertyValue('--studio-motion-route')) || 220;
    const active = new Set<Animation>();
    const waiting = new Set<HTMLImageElement>();
    const visible = new Set<Element>();
    const reveal = (node: Element) => {
      if (reduced.matches || !node.isConnected) return;
      const image = node instanceof HTMLImageElement;
      if (image && !node.complete) {
        if (!waiting.has(node)) node.addEventListener('load', loaded, { once: true });
        waiting.add(node);
        return;
      }
      observer.unobserve(node);
      visible.delete(node);
      const animation = node.animate([{ opacity: image ? .76 : .87 }, { opacity: 1 }], { duration, easing });
      active.add(animation);
      animation.onfinish = animation.oncancel = () => active.delete(animation);
    };
    function loaded(this: HTMLImageElement) {
      waiting.delete(this);
      if (visible.has(this)) reveal(this);
    }
    const first = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        const initial = !first.has(target);
        first.add(target);
        if (!isIntersecting) { visible.delete(target); continue; }
        if (initial && (!translated || target instanceof HTMLImageElement)) {
          observer.unobserve(target);
          continue;
        }
        visible.add(target);
        reveal(target);
      }
    });
    root.querySelectorAll(copy + ', img[loading="lazy"]').forEach(element => observer.observe(element));
    const stop = () => {
      observer.disconnect();
      for (const node of waiting) node.removeEventListener('load', loaded);
      for (const animation of active) animation.cancel();
      active.clear();
      waiting.clear();
      visible.clear();
    };
    reduced.addEventListener('change', stop);
    return () => { reduced.removeEventListener('change', stop); stop(); };
  }, [project, language]);
}
