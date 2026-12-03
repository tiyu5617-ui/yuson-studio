"use client";

import { useLayoutEffect, useRef, useState } from 'react';

const CASE_RAIL_SCROLL_RATIO = .82;
const parallax = [-.125, .0875, -.175, .1125, -.075, -.0375, -.1];

export function useCaseRail(projectId: string, slideIds: readonly string[]) {
  const opening = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useLayoutEffect(() => {
    const openingElement = opening.current, viewportElement = viewport.current;
    const trackElement = viewportElement?.firstElementChild;
    if (!openingElement || !viewportElement || !(trackElement instanceof HTMLElement)) return;
    const stage = openingElement, rail = viewportElement;
    const track = trackElement;
    const cards = Array.from(track.children) as HTMLElement[];
    if (!cards.length) return;
    const scene = rail.parentElement;
    const desktop = matchMedia('(min-width: 761px) and (pointer: fine)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const key = `yuson-case-slide:${projectId}`;
    let pinned = desktop.matches && !reduced.matches;
    let centers: number[] = [];
    let width = 0, travel = 0, distance = 0, current = -1;
    let position = 0, target = 0, frame = 0, previousTime = 0;
    let drag: { pointer: number; x: number; left: number; moved: boolean } | undefined;
    let suppressClick = false;

    const clamp = (value: number, limit: number) => Math.max(0, Math.min(limit, value));
    const sectionTop = () => stage.getBoundingClientRect().top + window.scrollY;
    const scrollPosition = () => clamp(-stage.getBoundingClientRect().top, distance) / CASE_RAIL_SCROLL_RATIO;

    function render(left: number) {
      if (pinned) {
        const halfWidth = width / 2;
        track.style.transform = `translate3d(${-left}px,0,0)`;
        cards.forEach((card, index) => {
          // Use local travel so the last images of long projects keep the same depth and spacing.
          const offset = centers[index] - left - halfWidth;
          if (Math.abs(offset) > width * 1.6) return;
          const drift = Math.max(-width, Math.min(width, -offset)) * parallax[index % parallax.length];
          const normalized = Math.max(-1.5, Math.min(1.5, (offset + drift) / halfWidth));
          const center = 1 - Math.min(1, Math.abs(normalized));
          const scale = .82 + .18 * center * center * (3 - 2 * center);
          card.style.transform = `translate3d(${drift}px,0,${-180 * normalized * normalized}px) rotateY(${-12 * normalized}deg) scale(${scale})`;
        });
      }

      const progress = travel ? left / travel : 0;
      const marker = centers[0] + (centers[centers.length - 1] - centers[0]) * progress;
      let index = 0;
      while (index + 1 < centers.length && marker > (centers[index] + centers[index + 1]) / 2) index++;
      if (current === index) return;
      current = index;
      setActiveIndex(index);
      try { sessionStorage.setItem(key, String(index)); } catch { /* Storage may be disabled. */ }
    }

    function settle(left: number) {
      cancelAnimationFrame(frame);
      frame = previousTime = 0;
      target = position = left;
      render(left);
    }

    function animate(now: number) {
      const elapsed = Math.max(0, Math.min(50, now - previousTime));
      previousTime = now;
      position += (target - position) * (1 - Math.pow(.88, elapsed / (1000 / 60)));
      if (Math.abs(target - position) < .1) {
        settle(target);
        return;
      }
      render(position);
      frame = requestAnimationFrame(animate);
    }

    function onScroll() {
      if (!pinned) return;
      target = scrollPosition();
      if (frame || Math.abs(target - position) < .01) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(animate);
    }

    function onNativeScroll() {
      if (!pinned) settle(rail.scrollLeft);
    }

    function measure() {
      width = rail.clientWidth;
      travel = Math.max(0, track.offsetWidth - width);
      distance = travel * CASE_RAIL_SCROLL_RATIO;
      centers = cards.map(card => card.offsetLeft + card.offsetWidth / 2);
      stage.style.setProperty('--rail-distance', `${distance}px`);
      stage.style.setProperty('--rail-scene-height', `${scene?.offsetHeight ?? window.innerHeight}px`);
    }

    function positionFor(index: number) {
      const first = centers[0], span = centers[centers.length - 1] - first;
      const center = centers[clamp(index, centers.length - 1)];
      return span ? (center - first) / span * travel : 0;
    }

    function jump(left: number, smooth = false) {
      left = clamp(left, travel);
      const behavior = smooth && !reduced.matches ? 'smooth' : 'instant';
      if (pinned) window.scrollTo({ top: sectionTop() + left * CASE_RAIL_SCROLL_RATIO, behavior });
      else rail.scrollTo({ left, behavior });
      if (behavior === 'instant') settle(pinned ? left : rail.scrollLeft);
    }

    function resize() {
      measure();
      settle(pinned ? scrollPosition() : rail.scrollLeft);
    }

    function setScrollMode() {
      if (pinned) stage.dataset.scrollDriven = String(CASE_RAIL_SCROLL_RATIO);
      else delete stage.dataset.scrollDriven;
    }

    function configure() {
      const nextPinned = desktop.matches && !reduced.matches;
      const progress = travel ? position / travel : 0;
      const inGallery = stage.getBoundingClientRect().top <= 1;
      if (pinned && !nextPinned) {
        track.style.removeProperty('transform');
        cards.forEach(card => card.style.removeProperty('transform'));
      }
      pinned = nextPinned;
      setScrollMode();
      resize();
      if (inGallery) jump(progress * travel);
    }

    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest('video,input,textarea,select,[data-native-scroll]')) return;
      const index = event.key === 'ArrowRight' ? current + 1 :
        event.key === 'ArrowLeft' ? current - 1 :
        event.key === 'Home' ? 0 : event.key === 'End' ? centers.length - 1 : null;
      if (index === null) return;
      event.preventDefault();
      jump(positionFor(index), true);
    }

    function fallbackWheel(event: WheelEvent) {
      if (pinned || !desktop.matches || stage.getBoundingClientRect().top > 2 ||
          event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
          document.fullscreenElement || document.querySelector('dialog[open]') ||
          document.documentElement.dataset.caseMotion || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const reader = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-native-scroll]') : null;
      if (reader && (event.deltaY > 0 ? reader.scrollTop + reader.clientHeight < reader.scrollHeight - 2 : reader.scrollTop > 1)) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
      const left = clamp(rail.scrollLeft + delta, travel);
      if (Math.abs(left - rail.scrollLeft) < .5) return;
      event.preventDefault();
      jump(left);
    }

    function focusCard(event: FocusEvent) {
      if (!pinned || !(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return;
      const card = event.target.closest<HTMLElement>('.immersive-slide');
      if (!card) return;
      const bounds = event.target.getBoundingClientRect(), visible = rail.getBoundingClientRect();
      if (bounds.right > visible.left + 32 && bounds.left < visible.right - 32) return;
      jump(positionFor(cards.indexOf(card)));
    }

    function pointerDown(event: PointerEvent) {
      if (drag) return;
      suppressClick = false;
      if (event.pointerType !== 'mouse' || event.button !== 0 ||
          !(event.target instanceof Element) || event.target.closest('video,input,a,[data-native-scroll],.case-hero-playback')) return;
      drag = { pointer: event.pointerId, x: event.clientX, left: position, moved: false };
    }

    function pointerMove(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointer) return;
      const delta = drag.x - event.clientX;
      if (!drag.moved && Math.abs(delta) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        rail.setPointerCapture(event.pointerId);
        rail.dataset.dragging = 'true';
      }
      jump(drag.left + delta);
    }

    function endDrag(event?: PointerEvent) {
      if (!drag || (event && event.pointerId !== drag.pointer)) return;
      const { pointer, moved } = drag;
      drag = undefined;
      suppressClick = moved;
      if (rail.hasPointerCapture(pointer)) rail.releasePointerCapture(pointer);
      delete rail.dataset.dragging;
    }

    function routeLock() {
      endDrag();
      settle(pinned ? scrollPosition() : rail.scrollLeft);
    }

    function click(event: MouseEvent) {
      if (!suppressClick || event.detail === 0) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }

    const hash = location.hash.slice(1);
    const aliases = hash === 'development' ? ['design-exploration', 'gallery-1', 'prototype-0'] : [hash];
    const linked = slideIds.findIndex(id => aliases.includes(id));
    let saved = 0;
    try { saved = Number(sessionStorage.getItem(key)) || 0; } catch { /* Storage may be disabled. */ }
    setScrollMode();
    resize();
    const anchorFrame = hash === 'gallery' || linked >= 0 ? requestAnimationFrame(() => {
      if (!pinned) stage.scrollIntoView({ block: 'start', inline: 'nearest' });
      jump(positionFor(linked >= 0 ? linked : saved));
    }) : 0;

    const observer = new ResizeObserver(resize);
    observer.observe(rail);
    observer.observe(track);
    if (scene) observer.observe(scene);
    window.addEventListener('scroll', onScroll, { passive: true });
    stage.addEventListener('wheel', fallbackWheel, { passive: false });
    rail.addEventListener('scroll', onNativeScroll, { passive: true });
    desktop.addEventListener('change', configure);
    reduced.addEventListener('change', configure);
    rail.addEventListener('keydown', keydown);
    rail.addEventListener('focusin', focusCard);
    rail.addEventListener('pointerdown', pointerDown);
    rail.addEventListener('pointermove', pointerMove);
    window.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);
    rail.addEventListener('click', click, true);
    window.addEventListener('yuson:route-lock', routeLock);
    return () => {
      cancelAnimationFrame(anchorFrame);
      cancelAnimationFrame(frame);
      observer.disconnect();
      endDrag();
      window.removeEventListener('scroll', onScroll);
      stage.removeEventListener('wheel', fallbackWheel);
      rail.removeEventListener('scroll', onNativeScroll);
      desktop.removeEventListener('change', configure);
      reduced.removeEventListener('change', configure);
      rail.removeEventListener('keydown', keydown);
      rail.removeEventListener('focusin', focusCard);
      rail.removeEventListener('pointerdown', pointerDown);
      rail.removeEventListener('pointermove', pointerMove);
      window.removeEventListener('pointerup', endDrag);
      rail.removeEventListener('pointercancel', endDrag);
      rail.removeEventListener('click', click, true);
      window.removeEventListener('yuson:route-lock', routeLock);
    };
  }, [projectId, slideIds]);

  return { opening, viewport, activeIndex };
}
