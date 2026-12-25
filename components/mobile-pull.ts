import { useEffect, useRef } from 'react';
import { mobileNavigationQuery, type HomeTheme } from './home-v5-navigation';
import { globeLayer, resistance, spring } from '../lib/globe/pull.mjs';

const reloadDistance = 112; // displayed pixels, about 228px of finger travel
const controls = 'button:not(.spatial-archive-grid button),input,textarea,select,video,[contenteditable],[data-no-pull],nav';
const blocked = 'dialog[open],[aria-modal="true"],.home-v5-navigation[data-open]';

function scrollParents(target: Element) {
  const parents: Element[] = [];
  for (let el: Element | null = target; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) parents.push(el);
  }
  return parents;
}

function mountPull(theme: HomeTheme) {
  const root = document.documentElement;
  const gap = document.createElement('div');
  gap.className = 'mobile-pull-gap';
  gap.setAttribute('aria-hidden', 'true');
  gap.style.cssText = 'position:fixed;inset:0 0 auto;overflow:hidden;pointer-events:none;z-index:2147483646;contain:strict';
  document.body.append(gap);
  const earth = globeLayer(gap, theme);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const originalOverscroll = root.style.overscrollBehaviorY;
  root.style.overscrollBehaviorY = 'none';
  let surface: HTMLElement | null = null;
  let drag: { x: number; y: number; base: number; parents: Element[] } | null = null;
  let height = 0, raf = 0;

  function move(px: number) {
    height = px;
    earth.setPull(px);
    if (surface) surface.style.translate = px ? '0 ' + px + 'px' : '';
  }
  function reset() {
    cancelAnimationFrame(raf);
    raf = 0;
    drag = null;
    move(0);
    surface = null;
  }
  const atTop = () => window.scrollY <= 0 && !drag?.parents.some(el => el.scrollTop > 0);
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;
  function start(event: TouchEvent) {
    if (event.touches.length !== 1 || zoomed()) return reset();
    const target = event.target;
    const point = event.touches[0];
    if (event.defaultPrevented || window.scrollY > 0 || root.dataset.routeMotion ||
        !(target instanceof HTMLElement) || target.closest(controls) ||
        point.clientX < 22 || point.clientX > innerWidth - 22 || document.querySelector(blocked)) return;
    const link = target.closest('a');
    if (link && link.clientHeight < 80) return;
    const host = target.closest<HTMLElement>('.reference-portfolio,.typography-guide') ?? document.getElementById('root');
    if (!host) return;
    const parents = scrollParents(target);
    if (parents.some(el => el.scrollTop > 0)) return;
    cancelAnimationFrame(raf);
    surface = host;
    drag = { x: point.clientX, y: point.clientY, parents, base: height };
  }
  function pull(event: TouchEvent) {
    if (!drag) return;
    if (event.touches.length !== 1 || !event.cancelable || event.defaultPrevented || !atTop() || zoomed()) return reset();
    const dx = event.touches[0].clientX - drag.x;
    const dy = event.touches[0].clientY - drag.y;
    if (!height && (dy <= 0 || Math.abs(dx) >= dy)) return reset();
    // Safari must cede this gesture before we draw anything. Leave native scrolling
    // alone when WebKit already owns the pan, even on a non-scrolling short page.
    event.preventDefault();
    if (!event.defaultPrevented) return reset();
    move(Math.max(0, dy < 0 ? drag.base + dy : drag.base + (1 - drag.base / 155) * resistance(dy)));
  }
  function release() {
    if (!drag) return;
    if (!height || !atTop()) return reset();
    drag = null;
    const from = height, start = performance.now();
    const page = location.href;
    function rebound(now: number) {
      const progress = Math.max(0, (now - start) / 650);
      if (progress >= 1 || reduce.matches) {
        reset();
        if (from >= reloadDistance && page === location.href && !document.hidden &&
            !document.querySelector(blocked) && window.scrollY <= 0) location.reload();
        return;
      }
      move(from * spring(progress));
      raf = requestAnimationFrame(rebound);
    }
    raf = requestAnimationFrame(rebound);
  }
  const controller = new AbortController();
  const passive = { passive: true, signal: controller.signal };
  window.addEventListener('touchstart', start, passive);
  window.addEventListener('touchmove', pull, { passive: false, signal: controller.signal });
  window.addEventListener('touchend', release, passive);
  for (const type of ['touchcancel', 'pagehide', 'popstate', 'orientationchange', 'yuson:navigate']) {
    window.addEventListener(type, reset, passive);
  }
  window.addEventListener('scroll', () => { if (height && window.scrollY > 0) reset(); }, passive);
  document.addEventListener('visibilitychange', reset, passive);
  return {
    setTheme: earth.setTheme,
    destroy() {
      controller.abort();
      reset();
      earth.destroy();
      gap.remove();
      root.style.overscrollBehaviorY = originalOverscroll;
    },
  };
}

export function useMobilePull(theme: HomeTheme, route: string, disabled: boolean) {
  const instance = useRef<ReturnType<typeof mountPull> | null>(null);
  const latestTheme = useRef(theme);
  useEffect(() => {
    latestTheme.current = theme;
    instance.current?.setTheme(theme);
  }, [theme]);
  useEffect(() => {
    const touch = navigator.maxTouchPoints > 0 || ('ontouchstart' in window && matchMedia('(pointer: coarse)').matches);
    if (disabled || !touch || !CSS.supports('translate', '0 1px')) return;
    const mobile = matchMedia(mobileNavigationQuery);
    function sync() {
      instance.current?.destroy();
      instance.current = mobile.matches ? mountPull(latestTheme.current) : null;
    }
    sync();
    mobile.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      instance.current?.destroy();
      instance.current = null;
    };
  }, [disabled, route]);
}
