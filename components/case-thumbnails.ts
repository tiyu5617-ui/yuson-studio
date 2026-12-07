"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export type CaseThumbnail = { id: string; src: string; label: string };

export function useCaseThumbnails(thumbnails: readonly CaseThumbnail[]) {
  const rail = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useLayoutEffect(() => {
    const element = rail.current;
    if (!element || thumbnails.length === 0) return;
    const viewport = element;
    const stops = thumbnails.map(({ id }) => document.getElementById(id));
    let tops: number[] = [];
    let frame = 0;

    function update() {
      frame = 0;
      if (!viewport.clientHeight) return;
      const top = viewport.scrollTop;
      const atEnd = top > 0 && top + viewport.clientHeight >= viewport.scrollHeight - 2;
      const line = top + Math.min(88, viewport.clientHeight * .16);
      setCurrent(atEnd ? stops.length - 1 : Math.max(0, tops.findLastIndex(value => value <= line)));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      tops = stops.map(stop => stop?.offsetTop ?? Infinity);
      schedule();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    if (viewport.firstElementChild) resize.observe(viewport.firstElementChild);
    stops.forEach(stop => { if (stop) resize.observe(stop); });
    viewport.addEventListener('scroll', schedule, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      viewport.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, [thumbnails]);

  useLayoutEffect(() => {
    const strip = index.current;
    const selected = strip?.querySelector<HTMLButtonElement>('[aria-current]');
    if (!strip || !selected) return;
    const x = selected.offsetLeft, y = selected.offsetTop;
    const left = Math.max(x + selected.offsetWidth - strip.clientWidth, Math.min(x, strip.scrollLeft));
    const top = Math.max(y + selected.offsetHeight - strip.clientHeight, Math.min(y, strip.scrollTop));
    if (left !== strip.scrollLeft || top !== strip.scrollTop) strip.scrollTo({ left, top, behavior: 'instant' });
  }, [current]);

  function jump(to: number) {
    const stop = document.getElementById(thumbnails[to].id);
    if (stop && rail.current) rail.current.scrollTo({
      top: stop.offsetTop - 12,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function onIndexKey(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    const last = thumbnails.length - 1;
    const destinations: Record<string, number> = {
      ArrowLeft: Math.max(0, from - 1), ArrowUp: Math.max(0, from - 1),
      ArrowRight: Math.min(last, from + 1), ArrowDown: Math.min(last, from + 1),
      Home: 0, End: last,
    };
    const to = destinations[event.key];
    if (to === undefined) return;
    event.preventDefault();
    index.current?.querySelectorAll('button')[to]?.focus({ preventScroll: true });
    jump(to);
  }

  return { rail, index, current, jump, onIndexKey };
}
