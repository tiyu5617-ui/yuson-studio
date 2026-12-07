'use client';

import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { archiveItems, type ArchiveCategory, type ArchiveItem } from '@/lib/visual-archive';
import { ArchiveMasonry } from './archive-masonry';
import type { Language } from '@/lib/project-translations';
import type { SiteContent } from '@/lib/site-content';
import './archive-timeline.css';


type View = 'timeline' | 'grid';
const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const touchAxis = (x: number, y: number) => Math.hypot(x, y) < 8 ? null : Math.abs(x) > Math.abs(y) * 1.15 ? 'x' : 'y';

function FilmSequence({ photos, index, onIndex, onOpen, zh, jump }: {
  onOpen: (index: number) => void; photos: ArchiveItem[]; index: number; onIndex: (index: number) => void; zh: boolean;
  jump: { current: ((index: number) => void) | null };
}) {
  const stage = useRef<HTMLDivElement>(null);
  const photosByIndex = useRef(new Map<number, HTMLButtonElement>());
  const position = useRef(index);
  const bounds = useRef({ width: 0, height: 0 });
  const frame = useRef(0);
  const motion = useRef({ target: index, report: index, lastFrame: 0, lastWheel: 0 });
  const pointer = useRef<{ id: number; x: number; y: number; start: number; last: number; time: number; velocity: number; moved: boolean; touch: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const max = photos.length - 1;
  const sequenceRadius = 40;

  function paint() {
    const { width, height } = bounds.current;
    const mobile = width <= 760;
    for (const [i, photo] of photosByIndex.current) {
      const offset = i - position.current;
      const distance = Math.abs(offset);
      const focus = Math.max(0, 1 - distance);
      const separation = (mobile ? .065 : .043) * (1 - Math.exp(-1.5 * distance));
      const step = Math.sign(offset) * (separation + (mobile ? .027 : .012) * distance);
      const x = step * width;
      const y = -step * height * (mobile ? .88 : .98);
      const z = focus * (mobile ? 136 : 16) - offset * 4;
      const scale = mobile ? .68 + .32 * focus : .78 + .22 * focus;
      const tiltX = mobile ? -24 + 12 * focus : -29;
      const tiltY = mobile ? -39 + 22 * focus : -43;
      photo.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`;
      photo.style.opacity = String(limit(1.08 - distance * .009, .65, 1));
    }
    const nearest = limit(Math.round(position.current), 0, max);
    if (nearest !== motion.current.report) {
      motion.current.report = nearest;
      onIndex(nearest);
    }
  }

  function stop() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    motion.current.lastFrame = 0;
  }

  function animate(now: number) {
    const state = motion.current;
    const wheel = state.lastWheel > 0 && now - state.lastWheel < 135;
    if (!wheel) state.target = Math.round(state.target);
    const delta = state.lastFrame ? Math.min(now - state.lastFrame, 32) : 16;
    state.lastFrame = now;
    const difference = state.target - position.current;
    if (!wheel && Math.abs(difference) < .006) {
      position.current = state.target;
      paint();
      frame.current = 0;
      state.lastFrame = 0;
      return;
    }
    position.current += difference * (1 - Math.exp(-delta / (wheel ? 70 : 96)));
    paint();
    frame.current = requestAnimationFrame(animate);
  }

  function moveTo(next: number) {
    const state = motion.current;
    state.lastWheel = 0;
    state.target = limit(next, 0, max);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stop();
      position.current = state.target;
      paint();
    } else if (!frame.current) frame.current = requestAnimationFrame(animate);
  }

  useLayoutEffect(() => {
    const surface = stage.current;
    if (!surface) return;
    const measure = () => { bounds.current = { width: surface.clientWidth, height: surface.clientHeight }; paint(); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || pointer.current || max <= 0) return;
      if (matchMedia('(max-width: 760px)').matches && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
      const input = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (input === 0) return;
      event.preventDefault();
      const delta = input * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.current.height : 1);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { moveTo(motion.current.report + Math.sign(delta)); return; }
      const state = motion.current;
      if (Math.sign(state.target - position.current) !== Math.sign(delta)) state.target = position.current;
      state.target = limit(state.target + limit(delta / 105, -7, 7), 0, max);
      state.lastWheel = performance.now();
      if (!frame.current) frame.current = requestAnimationFrame(animate);
    };
    jump.current = moveTo;
    surface.addEventListener('wheel', wheel, { passive: false });
    return () => {
      surface.removeEventListener('wheel', wheel);
      observer.disconnect();
      jump.current = null;
      stop();
    };
    // A mounted sequence owns one set of listeners until its photo count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [max]);

  useLayoutEffect(() => { paint(); });

  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    ignoreClick.current = false;
    const touch = event.pointerType !== 'mouse';
    if (!touch) {
      stop();
      motion.current.target = position.current;
    }
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position.current,
      last: position.current, time: performance.now(), velocity: 0, moved: false, touch };
  }

  function track(event: PointerEvent<HTMLDivElement>) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (drag.touch) {
        const axis = touchAxis(dx, dy);
        if (!axis) return;
        if (axis === 'y') {
          ignoreClick.current = true;
          pointer.current = null;
          return;
        }
        stop();
        drag.start = drag.last = motion.current.target = position.current;
      } else if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      ignoreClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = '';
    }
    const stride = Math.max(35, Math.min(78, bounds.current.width * .07));
    const next = limit(drag.start + (drag.touch ? -dx : -dx * .76 + dy * .65) / stride, 0, max);
    const now = performance.now();
    drag.velocity = (next - drag.last) / Math.max(12, now - drag.time);
    drag.last = next;
    drag.time = now;
    position.current = next;
    paint();
  }

  function release(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    pointer.current = null;
    delete event.currentTarget.dataset.dragging;
    if (drag.touch && !drag.moved) return;
    const velocity = cancelled || performance.now() - drag.time > 85 || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : drag.velocity;
    moveTo(Math.round(position.current + limit(velocity * 124, -3.5, 3.5)));
  }

  const first = Math.max(0, index - sequenceRadius);
  return <div className="film-axis" ref={stage} role="region" tabIndex={0} aria-label={zh ? '档案序列，可使用左右方向键，按回车查看' : 'Archive sequence, use arrow keys to browse and Enter to open'}
    onPointerDown={start} onPointerMove={track} onPointerUp={event => release(event)} onPointerCancel={event => release(event, true)}
    onLostPointerCapture={event => { if (event.target === event.currentTarget) release(event, true); }}
    onPointerLeave={event => { if (!pointer.current?.moved) release(event, true); }}
    onKeyDown={event => {
      if (event.key === 'Enter') { event.preventDefault(); onOpen(index); return; }
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (step) { event.preventDefault(); moveTo(Math.round(motion.current.target) + step); }
    }}>
    <div className="film-axis-space">
      {photos.slice(first, index + sequenceRadius + 1).map((photo, offset) => {
        const i = first + offset;
        return <button className="film-axis-photo" key={photo.key} type="button" tabIndex={-1}
          aria-label={zh ? `档案图片 ${i + 1}` : `Archive image ${i + 1}`} aria-current={index === i || undefined}
          ref={element => { if (element) photosByIndex.current.set(i, element); else photosByIndex.current.delete(i); }}
          onClick={() => { if (!ignoreClick.current) onOpen(i); }}>
          <img src={photo.preview ?? photo.src} alt="" width={photo.width} height={photo.height} loading={Math.abs(i - index) < 6 ? "eager" : "lazy"} decoding="async" draggable={false}/>
        </button>;
      })}
    </div>
  </div>;
}


function ArchiveFocus({ item, index, total, zh, select, close }: {
  item: ArchiveItem; index: number; total: number; zh: boolean; select: (index: number) => void; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{x: number; y: number; id: number} | null>(null);
  useLayoutEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);
  return <dialog ref={dialog} className="archive-focus" aria-label={zh ? '全屏浏览' : 'Focus'}
    onCancel={e => { e.preventDefault(); close(); }} onKeyDown={e => {
      const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (delta) { e.preventDefault(); select(index + delta); }
    }}>
    <button className="archive-focus-close" type="button" autoFocus onClick={close}>{zh ? '关闭' : 'Close'}</button>
    <figure onPointerDown={e => {
      if (e.isPrimary && e.pointerType !== 'mouse') {
        start.current = {x:e.clientX, y:e.clientY, id:e.pointerId};
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }} onPointerCancel={() => { start.current = null; }} onPointerUp={e => {
      const down = start.current;
      start.current = null;
      if (!down || down.id !== e.pointerId) return;
      const distance = e.clientX - down.x;
      if (Math.abs(distance) > 36 && touchAxis(distance, e.clientY - down.y) === 'x') select(index - Math.sign(distance));
    }}>
      <img key={item.key} src={item.src} alt={item.description || (zh ? '档案图片 ' : 'Archive image ') + (index + 1)} draggable={false}/>
    </figure>
    <footer>
      <div className="archive-focus-notes">
        {item.description && <p>{item.description}</p>}
        {item.author && <span>{item.author}</span>}
        {/^https?:\/\//i.test(item.source) && <a href={item.source} target="_blank" rel="noreferrer">{zh ? '来源' : 'Source'}</a>}
        {item.tags && <small>{item.tags}</small>}
      </div>
      <div className="archive-steps">
        <button disabled={index === 0} onClick={() => select(index-1)}>{zh ? '上一张' : 'Previous'}</button>
        <span aria-live="polite">{index+1} / {total}</span>
        <button disabled={index === total-1} onClick={() => select(index+1)}>{zh ? '下一张' : 'Next'}</button>
      </div>
    </footer>
  </dialog>;
}

export function SpatialArchive({ content, language }: { content: SiteContent; language: Language }) {
  const zh = language === 'zh';
  const [filter, setFilter] = useState<ArchiveCategory | 'all'>('all');
  const [view, setView] = useState<View>('grid');
  const [focus, setFocus] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const jump = useRef<((index: number) => void) | null>(null);
  const all = useMemo(() => archiveItems(content), [content]);
  const items = useMemo(() => {
    const filtered = all.filter(item => filter === 'all' || item.category === filter);
    return view === 'grid' ? filtered.sort((a,b) => (a.gridOrder ?? Infinity) - (b.gridOrder ?? Infinity)) : filtered;
  }, [all, filter, view]);
  const index = Math.max(0, items.findIndex(item => item.key === selectedKey));
  const select = (at: number) => setSelectedKey(items[at]?.key ?? null);
  const open = (at: number) => { select(at); setFocus(true); };
  const close = () => {
    setFocus(false);
    if (view === 'timeline') jump.current?.(index);
  };
  const labels = zh ? ['全部', '摄影', '收藏'] : ['All', 'Photography', 'Collection'];
  return <main id="main" className="spatial-archive" data-view={view}>
    <header className="spatial-archive-header">
      <h1 tabIndex={-1}>{zh ? '视觉档案' : 'Archive'}</h1>
      <div className="archive-switch" role="group" aria-label={zh ? '分类' : 'Category'}>
        {(['all','photography','collection'] as const).map((id,i) => <button key={id} type="button" aria-pressed={id === filter}
          onClick={() => { if (filter !== id) { setFilter(id); setSelectedKey(null); } }}>{labels[i]}</button>)}
      </div>
      <div className="archive-switch archive-modes" role="group" aria-label={zh ? '浏览模式' : 'View mode'}>
        <button type="button" aria-pressed={!focus && view === 'grid'} onClick={() => setView('grid')}>{zh ? '网格' : 'Grid'}</button>
        <button type="button" aria-pressed={!focus && view === 'timeline'} onClick={() => setView('timeline')}>{zh ? '序列' : 'Sequence'}</button>
        <button type="button" aria-pressed={focus} disabled={!items.length} onClick={() => open(index)}>{zh ? '全屏' : 'Focus'}</button>
      </div>
    </header>
    {!items.length ? <p className="spatial-archive-empty" role="status">{filter === 'collection' ? (zh ? '暂无收藏' : 'No collection items yet') : (zh ? '暂无图片' : 'No images yet')}</p>
      : view === 'grid' ? <ArchiveMasonry items={items} onOpen={open} label={i => (zh ? '查看图片 ' : 'View image ') + (i+1)}/>
      : <div className="spatial-archive-body">
        <FilmSequence key={filter} photos={items} index={index} onIndex={at => { if (!focus) select(at); }} onOpen={open} zh={zh} jump={jump}/>
        <div className="archive-steps">
          <button disabled={index === 0} onClick={() => jump.current?.(index-1)}>{zh ? '上一张' : 'Previous'}</button>
          <span aria-live="polite">{index+1} / {items.length}</span>
          <button disabled={index === items.length-1} onClick={() => jump.current?.(index+1)}>{zh ? '下一张' : 'Next'}</button>
        </div>
      </div>}
    {focus && items[index] && <ArchiveFocus item={items[index]} index={index} total={items.length} zh={zh}
      select={n => select(limit(n,0,items.length-1))} close={close}/>}
  </main>;
}
