"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import './case-viewer-window.css';

type Position = { x: number; y: number };
type ReadingPosition = { top: number } | { block: HTMLElement; fraction: number };
type TitleBar = {
  controls: ReactNode;
  startDrag: (event: PointerEvent<HTMLElement>) => void;
  moveDrag: (event: PointerEvent<HTMLElement>) => void;
  endDrag: (event: PointerEvent<HTMLElement>) => void;
};

const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function readPosition(rail: HTMLDivElement): ReadingPosition {
  if (!rail.hasAttribute('data-case-reading-flow')) return { top: rail.scrollTop };
  const blocks = Array.from(rail.querySelectorAll<HTMLElement>('[data-case-reading-stop]'));
  const block = blocks.findLast(item => item.offsetTop <= rail.scrollTop);
  return block
    ? { block, fraction: (rail.scrollTop - block.offsetTop) / Math.max(block.offsetHeight, 1) }
    : { top: rail.scrollTop };
}

function restorePosition(rail: HTMLDivElement, position: ReadingPosition | null) {
  if (!position) return;
  const top = 'top' in position ? position.top : position.block.offsetTop + position.block.offsetHeight * position.fraction;
  rail.scrollTo({ top, behavior: 'instant' });
}

function transformFrom(rect: DOMRect, target: DOMRect) {
  return `translate(${rect.left - target.left}px, ${rect.top - target.top}px) scale(${rect.width / target.width}, ${rect.height / target.height})`;
}

export function CaseViewerWindow({ projectId, title, zh, source, onClose, rail, renderTitleBar, children }: {
  projectId: string;
  title: string;
  zh: boolean;
  source?: DOMRect | null;
  onClose: () => void;
  rail: RefObject<HTMLDivElement | null>;
  renderTitleBar: (actions: TitleBar) => ReactNode;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const position = useRef<Position>({ x: 0, y: 0 });
  const drag = useRef<{ pointer: number; start: Position; initial: Position; bounds: DOMRect; height: number } | null>(null);
  const motion = useRef<Animation | null>(null);
  const openSource = useRef(source);
  const savedReading = useRef<ReadingPosition | null>(null);
  const sizeChange = useRef<{ reading: ReadingPosition | null; width: number; height: number } | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const label = (en: string, cn: string) => zh ? cn : en;

  function animateFrom(element: HTMLDialogElement, from: DOMRect | null | undefined, duration: number, fade = false) {
    motion.current?.cancel();
    if (reduceMotion()) return;
    const target = element.getBoundingClientRect();
    const transform = from && from.width > 0 && from.height > 0
      ? transformFrom(from, target)
      : 'translateY(14px) scale(.98)';
    motion.current = element.animate([
      { transform, opacity: fade ? .25 : 1 },
      { transform: 'none', opacity: 1 },
    ], { duration, easing });
  }

  useLayoutEffect(() => {
    const element = dialog.current!;
    const viewport = rail.current!;
    const frame = element.querySelector<HTMLElement>('h1');
    element.showModal();
    frame?.focus({ preventScroll: true });
    animateFrom(element, openSource.current, 420, true);
    const resize = () => {
      if (!element.open || element.hasAttribute('data-maximized')) return;
      const base = { x: element.offsetLeft, y: element.offsetTop };
      applyPosition(element, {
        x: Math.min(innerWidth - 170, Math.max(4, base.x + position.current.x)) - base.x,
        y: Math.min(innerHeight - 100, Math.max(4, base.y + position.current.y)) - base.y,
      });
    };
    const observer = new ResizeObserver(() => {
      const previous = sizeChange.current;
      if (!element.open || !previous ||
          (previous.width === viewport.clientWidth && previous.height === viewport.clientHeight)) return;
      sizeChange.current = null;
      restorePosition(viewport, previous.reading);
    });
    observer.observe(viewport);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      motion.current?.cancel();
      if (element.open) element.close();
    };
  }, [rail]);

  function applyPosition(element: HTMLDialogElement, next: Position) {
    position.current = next;
    element.style.translate = `${next.x}px ${next.y}px`;
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    const element = dialog.current;
    if (!element || maximized || motion.current?.id === 'minimize' || event.button !== 0 || event.pointerType === 'touch' ||
        !event.isPrimary || (event.target instanceof Element && event.target.closest('button, a'))) return;
    motion.current?.cancel();
    drag.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      initial: position.current,
      bounds: element.getBoundingClientRect(),
      height: event.currentTarget.offsetHeight,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = '';
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const state = drag.current;
    const element = dialog.current;
    if (!element || !state || event.pointerId !== state.pointer) return;
    const left = Math.min(innerWidth - 170, Math.max(4, state.bounds.left + event.clientX - state.start.x));
    const top = Math.min(innerHeight - state.height - 4, Math.max(4, state.bounds.top + event.clientY - state.start.y));
    applyPosition(element, { x: state.initial.x + left - state.bounds.left, y: state.initial.y + top - state.bounds.top });
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function minimize() {
    const element = dialog.current!;
    if (motion.current?.id === 'minimize') return;
    const viewport = rail.current!;
    savedReading.current = readPosition(viewport);
    sizeChange.current = null;
    const finish = () => {
      element.close();
      motion.current?.cancel();
      motion.current = null;
      setMinimized(true);
      requestAnimationFrame(() => restoreButton.current?.focus({ preventScroll: true }));
    };
    motion.current?.cancel();
    if (reduceMotion()) {
      finish();
      return;
    }
    const destination = restoreButton.current!.getBoundingClientRect();
    const animation = element.animate([
      { transform: 'none', opacity: 1 },
      { transform: transformFrom(destination, element.getBoundingClientRect()), opacity: .15 },
    ], { duration: 280, easing, fill: 'forwards', id: 'minimize' });
    motion.current = animation;
    void animation.finished.then(finish, () => {});
  }

  function restore() {
    const element = dialog.current!;
    const from = restoreButton.current!.getBoundingClientRect();
    element.showModal();
    restorePosition(rail.current!, savedReading.current);
    setMinimized(false);
    element.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    animateFrom(element, from, 350, true);
  }

  function toggleSize() {
    if (motion.current?.id === 'minimize') return;
    const element = dialog.current!;
    const viewport = rail.current!;
    const from = element.getBoundingClientRect();
    sizeChange.current = {
      reading: readPosition(viewport),
      width: viewport.clientWidth,
      height: viewport.clientHeight,
    };
    element.toggleAttribute('data-maximized', !maximized);
    setMaximized(!maximized);
    animateFrom(element, from, 360);
  }

  const controls = <div className="case-window-controls">
    <button type="button" data-control="close" aria-label={label('Close window', '关闭窗口')} title={label('Close', '关闭')} onClick={onClose}>
      <X aria-hidden="true"/>
    </button>
    <button type="button" data-control="minimize" aria-label={label('Minimize window', '最小化窗口')}
      title={label('Minimize', '最小化')} onClick={minimize}><Minus aria-hidden="true"/></button>
    <button type="button" data-control="maximize" aria-label={maximized ? label('Restore window size', '还原窗口大小') : label('Maximize window', '最大化窗口')}
      title={maximized ? label('Restore size', '还原大小') : label('Maximize', '最大化')} onClick={toggleSize}>
      {maximized ? <Minimize2 aria-hidden="true"/> : <Maximize2 aria-hidden="true"/>}
    </button>
  </div>;

  return <>
    <button type="button" className="case-window-restore" ref={restoreButton} data-shown={minimized || undefined}
      onClick={restore} aria-label={label(`Restore ${title} window`, `恢复 ${title} 窗口`)}>
      <span>{title}</span> <span>{label('Restore', '恢复')}</span>
    </button>
    <dialog ref={dialog} className="case-viewer-window" aria-labelledby="case-window-title"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <main className="case-viewer" lang={zh ? 'zh-CN' : 'en'} data-project={projectId} data-case-viewer>
        {renderTitleBar({ controls, startDrag, moveDrag, endDrag })}
        {children}
      </main>
    </dialog>
  </>;
}
