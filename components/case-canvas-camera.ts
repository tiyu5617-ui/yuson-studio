"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { initialCaseCamera } from '@/lib/case-canvas-layout';
import { centerCamera, centerOf, screenToWorld, workCameraEase, type Point, type Rect, type Size, type View } from '@/lib/work-canvas-geometry';

const interactive = 'a,button,input,video,select,textarea,[contenteditable]';
const limitZoom = (zoom: number) => Math.min(2.5, Math.max(.02, zoom));
const midpoint = (first: Point, second: Point): Point => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });
const distance = (first: Point, second: Point) => Math.max(1, Math.hypot(first.x - second.x, first.y - second.y));
const interpolate = (from: number, to: number, progress: number) => from + (to - from) * progress;

type Gesture =
  | { kind: 'pan'; origin: Point; initial: View; moved: boolean }
  | { kind: 'pinch'; distance: number; zoom: number; anchor: Point };

export function useCaseCanvasCamera(
  surface: RefObject<HTMLDivElement | null>, cover: Rect, hidden: boolean, onPaint: (view: View, size: Size) => void,
) {
  const view = useRef<View>({ x: 0, y: 0, zoom: 1 });
  const size = useRef<Size>({ width: 0, height: 0 });
  const frame = useRef(0);
  const animation = useRef(0);
  const atStart = useRef(true);
  const space = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const paint = useRef(onPaint);
  useLayoutEffect(() => { paint.current = onPaint; }, [onPaint]);

  function schedulePaint() {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      paint.current(view.current, size.current);
    });
  }

  function stop() {
    cancelAnimationFrame(animation.current);
    animation.current = 0;
  }

  function setView(next: View) {
    view.current = next;
    schedulePaint();
  }

  function moveTo(next: View, smooth = true) {
    stop();
    atStart.current = false;
    if (!smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setView(next);
      return;
    }
    const start = view.current;
    const began = performance.now();
    function tick(now: number) {
      const progress = Math.min(1, (now - began) / 540);
      const t = workCameraEase(progress);
      setView({
        x: interpolate(start.x, next.x, t), y: interpolate(start.y, next.y, t), zoom: interpolate(start.zoom, next.zoom, t),
      });
      animation.current = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    animation.current = requestAnimationFrame(tick);
  }

  function reset(smooth = true) {
    moveTo(initialCaseCamera(size.current, cover), smooth);
    atStart.current = true;
  }

  function zoomTo(zoom: number, point = centerOf({ x: 0, y: 0, ...size.current })) {
    moveTo(centerCamera(screenToWorld(point, view.current), point, limitZoom(zoom)), false);
  }

  function localPoint(clientX: number, clientY: number) {
    const rect = surface.current?.getBoundingClientRect();
    return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
  }

  const syncSize = useEffectEvent(() => {
    const element = surface.current;
    if (!element || hidden || !element.clientWidth || !element.clientHeight) return;
    const next = { width: element.clientWidth, height: element.clientHeight };
    if (next.width !== size.current.width || next.height !== size.current.height) {
      const previous = size.current;
      size.current = next;
      if (atStart.current || !previous.width) reset(false);
      else {
        const current = view.current;
        const oldCenter = centerOf({ x: 0, y: 0, ...previous });
        moveTo(centerCamera(screenToWorld(oldCenter, current), centerOf({ x: 0, y: 0, ...next }), current.zoom), false);
      }
    }
    paint.current(view.current, next);
  });

  useLayoutEffect(() => {
    const element = surface.current;
    if (!element || hidden) return;
    syncSize();
    const observer = new ResizeObserver(() => syncSize());
    observer.observe(element);
    return () => observer.disconnect();
  }, [surface, hidden]);

  const wheelZoom = useEffectEvent((dy: number, event: WheelEvent) =>
    zoomTo(view.current.zoom * Math.exp(-dy * (event.ctrlKey ? .009 : .0024)), localPoint(event.clientX, event.clientY)));
  const wheelPan = useEffectEvent((dx: number, dy: number) => {
    const current = view.current;
    moveTo({ ...current, x: current.x - dx, y: current.y - dy }, false);
  });

  useEffect(() => {
    const element = surface.current;
    if (!element || hidden) return;
    let device: 'wheel' | 'trackpad' | undefined;
    let lastInput = 0;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (gesture.current) return;
      const now = performance.now();
      if (now - lastInput > 150) device = undefined;
      lastInput = now;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.current.height : 1;
      const dx = event.deltaX * unit;
      const dy = event.deltaY * unit;
      if (!event.ctrlKey) {
        if (dx || (Math.abs(dy) < 38 && event.deltaMode === 0)) device = 'trackpad';
        device ??= 'wheel';
      }
      if (event.ctrlKey || device === 'wheel') wheelZoom(dy, event);
      else wheelPan(dx, dy);
    };
    const clearSpace = () => { space.current = false; delete element.dataset.space; };
    const keyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.code !== 'Space' || document.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest(interactive)) return;
      event.preventDefault();
      space.current = true;
      element.dataset.space = '';
    };
    const keyUp = (event: KeyboardEvent) => { if (event.code === 'Space') clearSpace(); };
    element.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', clearSpace);
    return () => {
      stop();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      clearSpace();
      pointers.current.clear();
      gesture.current = null;
      delete element.dataset.panning;
      element.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', clearSpace);
    };
  }, [surface, hidden]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointers.current.size === 2) return;
    const target = event.target as Element;
    if (!space.current && (target.closest(interactive) ||
      (event.pointerType !== 'touch' && target.closest('[data-case-node]')))) return;
    const element = event.currentTarget;
    const point = localPoint(event.clientX, event.clientY);
    stop();
    if (!pointers.current.size) suppressClick.current = false;
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      gesture.current = { kind: 'pinch', zoom: view.current.zoom, distance: distance(first, second),
        anchor: screenToWorld(midpoint(first, second), view.current) };
      suppressClick.current = true;
      for (const pointer of pointers.current.keys()) element.setPointerCapture(pointer);
    } else {
      gesture.current = { kind: 'pan', origin: point, initial: view.current, moved: space.current };
      if (space.current || event.pointerType !== 'touch') element.setPointerCapture(event.pointerId);
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || !pointers.current.has(event.pointerId)) return;
    const point = localPoint(event.clientX, event.clientY);
    pointers.current.set(event.pointerId, point);
    let next: View;
    if (active.kind === 'pinch') {
      const [first, second] = [...pointers.current.values()];
      next = centerCamera(active.anchor, midpoint(first, second), limitZoom(active.zoom * distance(first, second) / active.distance));
    } else {
      const dx = point.x - active.origin.x;
      const dy = point.y - active.origin.y;
      if (!active.moved && Math.hypot(dx, dy) < 5) return;
      if (!active.moved) event.currentTarget.setPointerCapture(event.pointerId);
      active.moved = true;
      next = { ...active.initial, x: active.initial.x + dx, y: active.initial.y + dy };
    }
    event.currentTarget.dataset.panning = '';
    suppressClick.current = true;
    atStart.current = false;
    setView(next);
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId)) return;
    const [remaining] = pointers.current;
    gesture.current = remaining
      ? { kind: 'pan', origin: remaining[1], initial: view.current, moved: true }
      : null;
    if (!remaining) delete event.currentTarget.dataset.panning;
  }

  return { view, size, moveTo, reset, zoomTo, suppressClick, onPointerDown, onPointerMove, endPointer };
}
