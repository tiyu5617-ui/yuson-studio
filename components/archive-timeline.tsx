'use client';

import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { filmAlbums } from '@/lib/film-archive';
import type { Language } from '@/lib/project-translations';
import type { SiteContent } from '@/lib/site-content';
import './archive-timeline.css';

type Photo = { key: string; src: string };
type View = 'timeline' | 'grid' | 'full';
const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const touchAxis = (x: number, y: number) => Math.hypot(x, y) < 8 ? null : Math.abs(x) > Math.abs(y) * 1.15 ? 'x' : 'y';

function FilmSequence({ photos, index, onIndex, zh, jump }: {
  photos: Photo[]; index: number; onIndex: (index: number) => void; zh: boolean;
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
  return <div className="film-axis" ref={stage} role="region" tabIndex={0} aria-label={zh ? '摄影时间轴，可使用左右方向键' : 'Photo timeline, use left and right arrow keys'}
    onPointerDown={start} onPointerMove={track} onPointerUp={event => release(event)} onPointerCancel={event => release(event, true)}
    onLostPointerCapture={event => { if (event.target === event.currentTarget) release(event, true); }}
    onPointerLeave={event => { if (!pointer.current?.moved) release(event, true); }}
    onKeyDown={event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (step) { event.preventDefault(); moveTo(Math.round(motion.current.target) + step); }
    }}>
    <div className="film-axis-space">
      {photos.slice(first, index + sequenceRadius + 1).map((photo, offset) => {
        const i = first + offset;
        return <button className="film-axis-photo" key={photo.key} type="button" tabIndex={-1}
          aria-label={zh ? `胶片照片 ${i + 1}` : `Film photo ${i + 1}`} aria-current={index === i || undefined}
          ref={element => { if (element) photosByIndex.current.set(i, element); else photosByIndex.current.delete(i); }}
          onClick={() => { if (!ignoreClick.current) moveTo(i); }}>
          <img src={photo.src} alt="" decoding="async" draggable={false}/>
        </button>;
      })}
    </div>
  </div>;
}

export function SpatialArchive({ content, language, camera }: { content: SiteContent; language: Language; camera: string }) {
  const zh = language === 'zh';
  const albums = filmAlbums(content);
  const photos = albums.flatMap(album => album.photos);
  const [{ view, keepGrid }, setView] = useState<{ view: View; keepGrid: boolean }>({ view: 'timeline', keepGrid: false });
  const [selected, setSelected] = useState<number | null>(null);
  const index = limit(selected ?? Math.floor(photos.length / 2), 0, Math.max(0, photos.length - 1));
  const selectedPhoto = photos[index];
  const jump = useRef<((index: number) => void) | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const full = useRef<HTMLDivElement>(null);
  const gridReturn = useRef<{ photo: number | null; scrollY: number } | null>(null);
  const fullTouch = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const format = (number: number) => String(number).padStart(3, '0');
  const select = (at: number) => {
    const next = limit(at, 0, photos.length - 1);
    if (view === 'timeline' && jump.current) jump.current(next);
    else setSelected(next);
  };
  const title = (number: number) => zh ? `胶片照片 ${number}` : `Film photo ${number}`;

  function changeView(next: View, photo?: number) {
    if (view === next) return;
    if (view === 'grid' && next === 'full') {
      gridReturn.current = { photo: photo ?? null, scrollY: window.scrollY };
    } else if (next === 'timeline') {
      gridReturn.current = null;
    }
    if (photo !== undefined) setSelected(photo);
    fullTouch.current = null;
    setView({ view: next, keepGrid: view === 'grid' && next === 'full' });
  }

  useLayoutEffect(() => {
    if (view === 'full') {
      full.current?.focus({ preventScroll: true });
      full.current?.scrollIntoView({ block: 'nearest' });
    } else if (view === 'grid' && gridReturn.current) {
      const { photo, scrollY } = gridReturn.current;
      gridReturn.current = null;
      if (photo !== null) grid.current?.children[photo]?.querySelector('button')?.focus({ preventScroll: true });
      window.scrollTo(0, scrollY);
    }
  }, [view]);

  function trackFullTouch(event: PointerEvent<HTMLDivElement>) {
    const touch = fullTouch.current;
    if (!touch || touch.id !== event.pointerId || touch.horizontal) return;
    const axis = touchAxis(event.clientX - touch.x, event.clientY - touch.y);
    if (axis === 'y') fullTouch.current = null;
    if (axis === 'x') {
      touch.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function endFullTouch(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const touch = fullTouch.current;
    if (!touch || touch.id !== event.pointerId) return;
    fullTouch.current = null;
    const distance = event.clientX - touch.x;
    if (!cancelled && touch.horizontal && Math.abs(distance) >= 36) select(index - Math.sign(distance));
  }
  const views: { id: View; label: string }[] = [
    { id: 'timeline', label: zh ? '时间轴' : 'Timeline' },
    { id: 'grid', label: zh ? '网格' : 'Grid' },
    { id: 'full', label: zh ? '全屏' : 'Full' },
  ];

  return <main id="main" className="spatial-archive" data-view={view} onKeyDown={event => {
    if (event.key === 'Escape' && view === 'full' && gridReturn.current) changeView('grid');
  }}>
    <div className="spatial-archive-header">
      <div>
        <h1 tabIndex={-1}>{zh ? '摄影档案' : 'Archive'}</h1>
        <p>{zh ? '个人视觉收藏' : 'Personal visual collection'}</p>
        <p className="spatial-archive-muted">{zh ? '共 ' : ''}<span className="spatial-archive-number">{photos.length}</span>
          {zh ? ' 张照片' : ' photographs'}</p>
      </div>
      <div><p className="spatial-archive-topic">{zh ? '摄影' : 'Photography'}</p><p>{zh ? '胶片摄影 / 日常观察' : 'Film / Everyday observations'}</p></div>
      <p className="spatial-archive-statement">{zh
        ? '这里存放着一些工作之外的兴趣和记录。拍过的照片、喜欢的物件，以及生活中偶然遇到的有意思的东西。没有特别的主题，只是想把它们慢慢积累下来。'
        : 'This is a place for things I’m drawn to outside of work. Photos I’ve taken, objects I like, and interesting things I happen upon in everyday life. There’s no particular theme. I just want to collect them slowly over time.'}</p>
      <div className="spatial-archive-views" role="group" aria-label={zh ? '浏览模式' : 'View mode'}>
        {views.map(({ id, label }) => <button key={id} type="button" aria-pressed={view === id} onClick={() => changeView(id)}>{label}</button>)}
      </div>
    </div>
    {!selectedPhoto ? <p className="spatial-archive-empty">{zh ? '暂时没有照片。' : 'There are no photos yet.'}</p> : <>
      <div className="spatial-archive-body">
        {view === 'timeline' && <FilmSequence photos={photos} index={index} onIndex={setSelected} zh={zh} jump={jump}/>}
        {(view === 'grid' || keepGrid) && <ul className="spatial-archive-grid" ref={grid} role="list" hidden={view !== 'grid'}>
          {photos.map((photo, i) => <li key={photo.key}>
            <button type="button" aria-pressed={i === index} onClick={() => changeView('full', i)}>
              <img src={photo.src} alt="" loading={i < 6 ? 'eager' : 'lazy'} decoding="async"/>
              <span>{title(i + 1)}</span>
            </button>
          </li>)}
        </ul>}
        {view === 'full' && <div className="spatial-archive-full" ref={full} role="region" tabIndex={0} aria-label={title(index + 1)}
          onKeyDown={event => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); select(index + (event.key === 'ArrowRight' ? 1 : -1)); }
          }}
          onPointerDown={event => {
            if (event.pointerType !== 'mouse' && event.isPrimary && event.button === 0) {
              fullTouch.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
            }
          }}
          onPointerMove={trackFullTouch} onPointerUp={event => endFullTouch(event)}
          onPointerCancel={event => endFullTouch(event, true)}
          onLostPointerCapture={event => { if (event.target === event.currentTarget) endFullTouch(event, true); }}>
          <img src={selectedPhoto.src} alt={title(index + 1)} draggable={false}/>
        </div>}
        {view !== 'grid' && <aside className="spatial-archive-record" aria-label={zh ? '当前照片档案' : 'Current photograph'}>
          <div aria-live="polite" aria-atomic="true">
            <p className="spatial-archive-counter">{format(index + 1)} / {format(photos.length)}</p>
            <h2>{title(index + 1)}</h2>
          </div>
          <div className="spatial-archive-step">
            <button type="button" disabled={index === 0} onClick={() => select(index - 1)}>{zh ? '上一张' : 'Previous'}</button>
            <button type="button" disabled={index === photos.length - 1} onClick={() => select(index + 1)}>{zh ? '下一张' : 'Next'}</button>
          </div>
          <figure className="spatial-archive-camera">
            <img src={camera} width="1586" height="992" alt="" decoding="async"/>
            <figcaption>CONTAX G1 <span>{zh ? '35mm 胶片相机' : '35mm film camera'}</span></figcaption>
          </figure>
        </aside>}
      </div>
      <nav className="spatial-archive-albums" aria-label={zh ? '相册定位' : 'Album navigation'}>
        {albums.filter(album => album.photos.length).map(album => <button key={album.id} type="button"
          aria-current={index >= album.firstNumber - 1 && index < album.firstNumber - 1 + album.photos.length || undefined}
          onClick={() => {
            if (view === 'grid') {
              setSelected(album.firstNumber - 1);
              changeView('timeline');
            } else select(album.firstNumber - 1);
          }}>Contax {album.id.toUpperCase()}</button>)}
      </nav>
    </>}
  </main>;
}
