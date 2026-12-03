'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { pushWheelMotion, railIdleDelay, railIdleFadeMs, railIdlePixelsPerMs, startWheelMotion,
  stepWheelMotion, wrapRailPosition, type WheelMotion } from '@/lib/home-rail-motion';

type Drag = { id: number; origin: number; last: number; time: number; speed: number; moved: boolean };
type Controls = { stop: () => void; move: (distance: number) => void; release: (speed: number) => void };

export function HomeProjectRail({ editing, label, count, render }: {
  editing: boolean; label: string; count: number; render: (copy: number) => ReactNode;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const pointer = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const controls = useRef<Controls | null>(null);
  const loop = !editing && count > 1;

  useLayoutEffect(() => {
    const rail = viewport.current;
    if (!rail) return;
    const element = rail;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const before = element.querySelector<HTMLElement>('[data-home-rail-copy="-1"]');
    const main = element.querySelector<HTMLElement>('[data-home-rail-copy="0"]');
    const metrics = { viewport: 0, stride: 0 };
    let origin = 0;
    let period = 0;
    let frame = 0;
    let idleFrame = 0;
    let idleTimer: ReturnType<typeof setTimeout>;
    let wheelMotion: WheelMotion | null = null;
    let lastScroll = element.scrollLeft;
    let direction = 1;
    let touch = false;

    const normalize = (position: number) => wrapRailPosition(position, origin, period);
    function write(position: number) {
      element.scrollLeft = normalize(position);
      lastScroll = element.scrollLeft;
    }
    function stopInput() {
      cancelAnimationFrame(frame);
      frame = 0;
      wheelMotion = null;
    }
    function stopIdle() {
      clearTimeout(idleTimer);
      cancelAnimationFrame(idleFrame);
      idleFrame = 0;
    }
    function startIdle(fromGlide = false) {
      stopIdle();
      if (!loop || !period || reduced.matches || document.hidden || frame || pointer.current ||
        touch || element.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return;
      let last = performance.now();
      const start = last - (fromGlide ? railIdleFadeMs : 0);
      let position = element.scrollLeft;
      function tick(now: number) {
        const elapsed = Math.min(40, Math.max(0, now - last));
        last = now;
        const fade = Math.min(1, (now - start) / railIdleFadeMs);
        position = normalize(position + direction * railIdlePixelsPerMs * elapsed * fade);
        write(position);
        idleFrame = requestAnimationFrame(tick);
      }
      idleFrame = requestAnimationFrame(tick);
    }
    function scheduleIdle() {
      stopIdle();
      if (loop && !reduced.matches && !document.hidden) idleTimer = setTimeout(startIdle, railIdleDelay);
    }
    function stop() {
      stopInput();
      stopIdle();
    }
    function move(distance: number) {
      if (distance) direction = Math.sign(distance);
      write(element.scrollLeft + distance);
    }
    function measure() {
      metrics.viewport = element.clientWidth;
      const nextPeriod = before && main ? main.offsetLeft - before.offsetLeft : 0;
      const loopPeriod = nextPeriod > metrics.viewport * .8 ? nextPeriod : 0;
      metrics.stride = nextPeriod / Math.max(1, count) || metrics.viewport / 2;
      if (loopPeriod === period) return;
      const proportion = period ? (element.scrollLeft - origin) / period : 0;
      period = loopPeriod;
      origin = period * 2;
      stop();
      write(origin + proportion * period);
      scheduleIdle();
    }
    function nativeScroll() {
      if (frame || idleFrame) return;
      const delta = element.scrollLeft - lastScroll;
      lastScroll = element.scrollLeft;
      if (Math.abs(delta) > 1) {
        direction = Math.sign(delta);
        scheduleIdle();
      }
    }
    function scrollEnd() {
      if (!frame && !idleFrame && !pointer.current && !element.querySelector(':focus-visible')) write(element.scrollLeft);
    }
    function step(now: number) {
      const motion = wheelMotion;
      if (!motion || Math.abs(element.scrollLeft - motion.position) > 2) {
        stopInput();
        scheduleIdle();
        return;
      }
      const result = stepWheelMotion(motion, now, metrics);
      const next = motion.position + result.distance;
      motion.position = normalize(next);
      motion.target += motion.position - next;
      write(motion.position);
      if (result.settled) {
        stopInput();
        startIdle(result.glide);
      } else frame = requestAnimationFrame(step);
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || (!event.deltaX && !event.deltaY) ||
        element.scrollWidth <= element.clientWidth + 1) return;
      scheduleIdle();
      // Horizontal precision scrolling and Shift + wheel stay native.
      if (event.shiftKey || event.deltaMode === 0 && Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
        stopInput();
        return;
      }
      if (pointer.current) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? metrics.viewport : 1;
      const input = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * scale;
      if (!period || reduced.matches) {
        move(Math.max(-metrics.viewport, Math.min(metrics.viewport, input)));
        return;
      }
      stopIdle();
      const now = performance.now();
      if (!wheelMotion || Math.abs(element.scrollLeft - wheelMotion.position) > 2) {
        stopInput();
        wheelMotion = startWheelMotion(element.scrollLeft, now);
      }
      pushWheelMotion(wheelMotion, input, now, metrics);
      direction = wheelMotion.direction;
      if (!frame) frame = requestAnimationFrame(step);
    }
    function release(speed: number) {
      if (reduced.matches || Math.abs(speed) <= .5) { scheduleIdle(); return; }
      function dragGlide() {
        const position = element.scrollLeft;
        move(speed);
        speed *= .68;
        if (Math.abs(speed) > .5 && position !== element.scrollLeft) frame = requestAnimationFrame(dragGlide);
        else {
          frame = 0;
          scheduleIdle();
        }
      }
      frame = requestAnimationFrame(dragGlide);
    }
    function startTouch() { touch = true; stop(); }
    function finishTouch(event: TouchEvent) {
      touch = event.touches.length > 0;
      if (!touch) scheduleIdle();
    }
    function updateVisibility() { stop(); scheduleIdle(); }
    controls.current = { stop, move, release };
    measure();
    scheduleIdle();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (main) observer.observe(main);
    element.addEventListener('scroll', nativeScroll, { passive: true });
    element.addEventListener('scrollend', scrollEnd);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('focusin', scheduleIdle);
    element.addEventListener('focusout', scheduleIdle);
    element.addEventListener('touchstart', startTouch, { passive: true });
    element.addEventListener('touchend', finishTouch);
    element.addEventListener('touchcancel', finishTouch);
    document.addEventListener('visibilitychange', updateVisibility);
    reduced.addEventListener('change', updateVisibility);
    return () => {
      stop();
      observer.disconnect();
      controls.current = null;
      element.removeEventListener('scroll', nativeScroll);
      element.removeEventListener('scrollend', scrollEnd);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('focusin', scheduleIdle);
      element.removeEventListener('focusout', scheduleIdle);
      element.removeEventListener('touchstart', startTouch);
      element.removeEventListener('touchend', finishTouch);
      element.removeEventListener('touchcancel', finishTouch);
      document.removeEventListener('visibilitychange', updateVisibility);
      reduced.removeEventListener('change', updateVisibility);
    };
  }, [loop, count]);

  return <div ref={viewport} className="home-project-viewport" role="region" aria-label={label} tabIndex={0}
    onKeyDown={event => {
      if (event.defaultPrevented || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      controls.current?.stop();
      controls.current?.move(event.currentTarget.clientWidth * (event.key === 'ArrowLeft' ? -.65 : .65));
      controls.current?.release(0);
    }}
    onPointerDown={event => {
      if (editing || event.button !== 0 || event.pointerType !== 'mouse') return;
      controls.current?.stop();
      dragged.current = false;
      pointer.current = { id: event.pointerId, origin: event.clientX, last: event.clientX, time: event.timeStamp, speed: 0, moved: false };
    }}
    onPointerMove={event => {
      const drag = pointer.current;
      if (!drag || drag.id !== event.pointerId || !event.buttons) return;
      if (!drag.moved && Math.abs(event.clientX - drag.origin) < 6) return;
      if (!drag.moved) event.currentTarget.setPointerCapture(event.pointerId);
      drag.moved = dragged.current = true;
      const distance = drag.last - event.clientX;
      controls.current?.move(distance);
      drag.speed = .6 * drag.speed + .4 * distance / Math.max(8, event.timeStamp - drag.time);
      drag.last = event.clientX;
      drag.time = event.timeStamp;
      event.currentTarget.dataset.dragging = '';
    }}
    onPointerLeave={() => {
      if (pointer.current && !pointer.current.moved) {
        pointer.current = null;
        controls.current?.release(0);
      }
    }}
    onPointerUp={event => {
      const drag = pointer.current;
      if (!drag || drag.id !== event.pointerId) return;
      pointer.current = null;
      delete event.currentTarget.dataset.dragging;
      const speed = drag.moved && event.timeStamp - drag.time < 90 ? Math.max(-40, Math.min(40, drag.speed * 16)) : 0;
      controls.current?.release(speed);
    }}
    onPointerCancel={event => {
      pointer.current = null;
      dragged.current = false;
      delete event.currentTarget.dataset.dragging;
      controls.current?.release(0);
    }}
    onClickCapture={event => {
      if (!dragged.current || !event.detail) return;
      dragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    }}>
    {(loop ? [-2, -1, 0, 1, 2] : [0]).map(copy =>
      <div key={copy} className="home-project-track" data-home-rail-copy={copy} aria-hidden={copy !== 0 || undefined}>{render(copy)}</div>)}
  </div>;
}
