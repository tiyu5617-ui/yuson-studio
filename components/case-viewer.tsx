"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { scrollViewerRail, stepViewerRail, viewerSpreads, visibleViewerSpread } from './case-viewer-position';
import { CaseViewerWindow } from './case-viewer-window';

export type ViewerChapter = {
  id: string;
  label: string;
  description: string;
  content: ReactNode;
};

export function CaseViewer({ projectId = 'visoo', title, year, category, zh, chapters, onClose, windowSource, tone }: {
  projectId?: string;
  tone?: 'dark';
  title: string;
  year: string;
  category: string;
  zh: boolean;
  chapters: readonly ViewerChapter[];
  onClose: () => void;
  windowSource?: DOMRect | null;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState({ chapter: 0, spread: 0, count: 1 });

  useLayoutEffect(() => {
    const viewport = rail.current!;
    const scale = dial.current!;
    const sections = Array.from(viewport.children) as HTMLElement[];
    const spreads = viewerSpreads(viewport);
    const marks = Array.from(scale.querySelectorAll('button'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = matchMedia('(pointer: coarse)');
    let starts: number[] = [];
    let step = 0;
    let frame = 0;
    let current: HTMLElement | undefined;
    let lastWheel = -Infinity;
    let wheelDelta = 0;
    let wheelHandled = false;
    let wheelReading = false;

    function draw() {
      frame = 0;
      if (!viewport.clientWidth) return;
      const position = viewport.scrollLeft;
      const lead = viewport.clientWidth * .5;
      let index = 0;
      while (index + 1 < starts.length && position >= starts[index + 1]) index++;
      const distance = (starts[index + 1] ?? Infinity) - position;
      const progress = Math.max(0, 1 - distance / lead);
      const focus = index + progress;
      const visible = visibleViewerSpread(viewport, spreads);
      const chapter = visible ? sections.indexOf(visible.parentElement as HTMLElement) : 0;
      if (visible && current !== visible) {
        current = visible;
        const pages = sections[chapter].children;
        setActive({ chapter, spread: Array.from(pages).indexOf(visible), count: pages.length });
      }
      marks.forEach((mark, markIndex) => {
        const dialPosition = reduced.matches || position + viewport.clientWidth >= viewport.scrollWidth - 1 ? chapter : focus;
        const offset = markIndex - dialPosition;
        const depth = Math.min(Math.abs(offset), 3);
        mark.style.transform = `translateX(${offset * step}px) translateY(${depth * 1.5}px) scale(${1 - depth * .075})`;
        mark.style.opacity = String(1 - depth * .13);
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function measure() {
      if (!viewport.clientWidth) return;
      starts = sections.map(section => section.offsetLeft);
      step = marks[0]?.offsetWidth ?? 0;
      schedule();
    }

    function wheel(event: WheelEvent) {
      if (coarse.matches || event.ctrlKey || event.shiftKey || event.defaultPrevented ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          (event.target instanceof Element && event.target.closest('input, textarea, select, video[controls], [data-native-scroll]'))) return;
      if (event.timeStamp - lastWheel > 140) {
        wheelDelta = 0;
        wheelHandled = false;
        wheelReading = false;
      }
      lastWheel = event.timeStamp;
      if (wheelReading) return;

      const target = event.target instanceof Element ? event.target : null;
      for (const scrollable of [
        target?.closest<HTMLElement>('[data-viewer-scroll]'),
        target?.closest<HTMLElement>('.visoo-viewer-spread,[data-viewer-spread]'),
      ]) {
        if (scrollable && (event.deltaY < 0 ? scrollable.scrollTop > 0 :
          scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 2)) {
          wheelReading = true;
          return;
        }
      }
      if (!event.cancelable) return;
      event.preventDefault();
      if (wheelHandled) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
      wheelDelta += event.deltaY * units;
      if (Math.abs(wheelDelta) >= 32) {
        wheelHandled = true;
        stepViewerRail(viewport, wheelDelta > 0 ? 1 : -1);
      }
    }

    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(scale);
    sections.forEach(section => resize.observe(section));
    viewport.addEventListener('scroll', schedule, { passive: true });
    viewport.addEventListener('wheel', wheel, { passive: false });
    reduced.addEventListener('change', schedule);
    measure();
    return () => {
      resize.disconnect();
      viewport.removeEventListener('scroll', schedule);
      viewport.removeEventListener('wheel', wheel);
      reduced.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  function jump(index: number) {
    const viewport = rail.current;
    const section = viewport?.children[index] as HTMLElement | undefined;
    if (viewport && section) scrollViewerRail(viewport, section.offsetLeft);
  }

  function moveDial(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Partial<Record<string, number>> = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(chapters.length - 1, index + 1),
      Home: 0,
      End: chapters.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    jump(next);
    dial.current?.querySelectorAll('button')[next]?.focus({ preventScroll: true });
  }

  return <CaseViewerWindow projectId={projectId} tone={tone} title={title} zh={zh} source={windowSource} onClose={onClose} rail={rail}
    renderTitleBar={({ controls, startDrag, moveDrag, endDrag }) => <header className="case-viewer-band"
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <div className="case-window-title-group">
        {controls}
        <div className="case-viewer-identity">
          <h1 id="case-window-title" tabIndex={-1} title={year ? `${title} / ${year}` : title}>
            {title}{year && <> <span>/ {year}</span></>}
          </h1>
          <p>{category}</p>
        </div>
      </div>
      <nav className="case-viewer-dial" aria-label={zh ? '案例章节' : 'Case study chapters'}>
        <div className="case-viewer-dial-track" ref={dial}>
          {chapters.map((chapter, index) => <button
            key={chapter.id} type="button" aria-controls={`viewer-${chapter.id}`}
            aria-current={index === active.chapter ? 'location' : undefined}
            tabIndex={index === active.chapter ? 0 : -1}
            onClick={() => jump(index)} onKeyDown={event => moveDial(event, index)}>
            <span title={chapter.description}>{chapter.label}</span>
            <span className="case-viewer-dial-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}
              {index === active.chapter && active.count > 1 && ` · ${active.spread + 1}/${active.count}`}
            </span>
            {index === active.chapter && active.count > 1 && <span className="reference-visually-hidden">
              {zh ? `第 ${active.spread + 1} 幅，共 ${active.count} 幅` : `Spread ${active.spread + 1} of ${active.count}`}
            </span>}
          </button>)}
        </div>
      </nav>
    </header>}>
    <div className="case-viewer-rail" ref={rail} tabIndex={0} role="region"
      aria-label={zh ? '横向案例长卷' : 'Horizontal case study'}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        stepViewerRail(event.currentTarget, event.key === 'ArrowRight' ? 1 : -1);
      }}>
      {chapters.map(chapter => <section key={chapter.id} id={`viewer-${chapter.id}`} aria-label={chapter.label}
        className="case-viewer-chapter">{chapter.content}</section>)}
    </div>
  </CaseViewerWindow>;
}
