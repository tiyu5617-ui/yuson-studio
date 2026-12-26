'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { stripBasePath, withBasePath } from '@/lib/base-path';
import { useMobileHome } from './home-mobile-editorial';
import { playHomeEntrance } from '@/lib/home-entrance';
import { inDeviceOrder, type Device, type Item, type Locale } from '@/lib/home-layout';
import { localizedProject } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { HomeStackName, stackNumber, stackTitle } from './home-stack-editorial';
import { mobileNavigationQuery } from './home-v5-navigation';

type Position = { current: string; outgoing?: string; direction: 1 | -1; namePosition: number };
let openedHomeInDocument = false;

const projectCutouts: Record<string, string> = {
  '/projects/visoo/visoo-hero.webp': '/media/home-cutouts/visoo.webp',
  '/projects/c15/c15-02.webp': '/media/home-cutouts/eufy-c15.webp',
  '/projects/c15/c15-landscape-hero.webp': '/media/home-cutouts/eufy-c15.webp',
  '/projects/node/node-hero.webp': '/projects/navos-fx20/home-cutout.webp',
  '/projects/navos-fx20/product-still.webp': '/projects/navos-fx20/home-cutout.webp',
  '/projects/moca/moca-suit-three-view.webp': '/media/home-cutouts/moca-motion-capture.png',
  '/projects/qinliy/qinliy-01.webp': '/media/home-cutouts/qinliy-flow.webp',
  '/projects/origo/colorful-laptop-01.webp': '/media/home-cutouts/origo-silver-black.webp',
  '/projects/mova-vision.webp': '/media/home-cutouts/mova-vision-silver.webp',
  '/projects/hyperpet.webp': '/media/home-cutouts/hyperpet.webp',
  '/projects/carebene/hero.webp': '/media/home-cutouts/carebene.webp',
};

// Both the original stack and Field 06 use the published device order and cutouts.
export function stackCards(items: Item[], device: Device, editing = false) {
  return inDeviceOrder(items, device).filter(item => item.type === 'image' && (editing || !item.hidden && item.src));
}

export function stackArt(item: Item) {
  const src = item.src && projectCutouts[stripBasePath(item.src)];
  if (!src) return [];
  const parts = [src];
  if (item.projectId === 'mova-fresh-20') parts.push('/media/home-cutouts/mova-neo.webp');
  return parts.map(path => withBasePath(path));
}

const greetingCopy = {
  zh: ['你好，我是永聪。', '始终保持好奇。'],
  en: ['Hi, I’m Yuson.', 'Always curious.'],
} as const;
export function HomeGreeting({ locale }: { locale: Locale }) {
  const [greeting, statement] = greetingCopy[locale];
  const mobile = useMobileHome();
  function groups(line: string, cuts: number[]) {
    if (!mobile) return line;
    return [...cuts, line.length].map((end, i) =>
      <span key={i}>{line.slice(cuts[i - 1] ?? 0, end)}</span>);
  }
  return <p className="home-stack-intro">
    <span className="home-stack-intro-line">{groups(greeting, locale === 'zh' ? [3, 5] : [4, 8])}</span>
    <span className="home-stack-intro-line">{groups(statement, locale === 'zh' ? [2, 4] : [7])}</span>
    <span className="home-stack-entrance-caret" hidden aria-hidden="true"/>
  </p>;
}

export function HomeProjectStack({ cards, locale, editing, selected, select, link, open, render, initialItem, entrance }: {
  cards: Item[];
  locale: Locale;
  editing: boolean;
  selected?: string;
  initialItem?: string;
  entrance?: boolean;
  select?: (id: string) => void;
  link: (item: Item) => string | undefined;
  open?: (event: MouseEvent<HTMLAnchorElement>, path: string) => void;
  render: (item: Item, active: boolean, depth: number) => ReactNode;
}) {
  const region = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number; startedAt: number; horizontalOnly: boolean; cover?: HTMLAnchorElement } | null>(null);
  const [position, setPosition] = useState<Position>({ current: initialItem ?? '', direction: 1, namePosition: 0 });
  const zh = locale === 'zh';
  const length = cards.length;
  const selectedIndex = selected ? cards.findIndex(card => card.id === selected) : -1;
  const current = selectedIndex < 0 ? Math.max(0, cards.findIndex(card => card.id === position.current)) : selectedIndex;
  const active = cards[current];
  const stopEntrance = useRef<ReturnType<typeof playHomeEntrance>>(undefined);
  const restoredHistory = useRef(false);
  const pendingHistoryItem = useRef<string | undefined>(undefined);
  const entranceLocale = useRef(locale);
  useLayoutEffect(() => {
    if (editing || !entrance || !active?.id || restoredHistory.current) return;
    restoredHistory.current = true;
    // A full visit opens on VISOO. In-page back navigation restores the carousel position.
    const saved = openedHomeInDocument ? window.history.state?.homeStackItem : cards.find(card => card.projectId === 'visoo')?.id;
    openedHomeInDocument = true;
    if (saved !== active.id && cards.some(card => card.id === saved)) {
      pendingHistoryItem.current = saved;
      setPosition({ current: saved, direction: 1, namePosition: 0 });
    }
  }, [active?.id, cards, editing, entrance]);
  useLayoutEffect(() => {
    if (editing || !entrance || !active?.id || !region.current) return;
    if (pendingHistoryItem.current && pendingHistoryItem.current !== active.id) return;
    pendingHistoryItem.current = undefined;
    if (window.history.state?.homeStackItem !== active.id) {
      try { window.history.replaceState({ ...window.history.state, homeStackItem: active.id }, ''); }
      catch { /* The carousel remains interactive if the browser throttles history writes. */ }
    }
    const stop = playHomeEntrance(region.current, matchMedia(mobileNavigationQuery).matches);
    stopEntrance.current = stop;
    return () => {
      stop?.();
      stopEntrance.current = undefined;
    };
  }, [active?.id, active?.projectId, active?.src, editing, entrance]);
  useLayoutEffect(() => {
    if (entranceLocale.current !== locale) stopEntrance.current?.(true);
    entranceLocale.current = locale;
  }, [locale]);

  function step(direction: 1 | -1) {
    if (length < 2) return;
    stopEntrance.current?.(true);
    if (editing) {
      const next = cards[(current + direction + length) % length];
      setPosition({ current: next.id, direction, namePosition: 0 });
      select?.(next.id);
      return;
    }
    setPosition(previous => {
      const index = Math.max(0, cards.findIndex(card => card.id === previous.current));
      const next = cards[(index + direction + length) % length];
      return {
        current: next.id,
        outgoing: direction === 1 ? cards[index].id : undefined,
        direction,
        namePosition: previous.namePosition + direction,
      };
    });
  }
  const stepRef = useRef(step);
  useEffect(() => { stepRef.current = step; });

  useEffect(() => {
    const stage = region.current;
    if (!stage || editing || length < 2) return;
    let elapsed = 0;
    let distance = 0;
    let advanced = false;
    const mobile = matchMedia(mobileNavigationQuery);
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || document.querySelector('dialog[open], .home-v5-navigation[data-open]')) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && mobile.matches) return;
      if (!horizontal && document.documentElement.scrollHeight > window.innerHeight + 3) return;
      const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 80 : 1);
      if (!delta) return;
      if (event.timeStamp - elapsed > 140 || distance && Math.sign(delta) !== Math.sign(distance)) {
        distance = 0;
        advanced = false;
      }
      elapsed = event.timeStamp;
      distance += delta;
      if (!advanced && Math.abs(distance) > 32) {
        advanced = true;
        stepRef.current(distance > 0 ? 1 : -1);
      }
    };
    stage.addEventListener('wheel', onWheel, { passive: true });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [editing, length]);

  if (!active) return null;
  const layers: { item: Item; depth: number | 'exit' }[] = Array.from({ length: Math.min(4, length) }, (_, depth) => ({
    item: cards[(current + depth) % length], depth,
  })).reverse();
  const exiting = position.outgoing && cards.find(card => card.id === position.outgoing);
  if (exiting && !layers.some(layer => layer.item.id === exiting.id)) layers.push({ item: exiting, depth: 'exit' });
  const title = stackTitle(active, locale);
  const projectFor = (card: Item) => {
    const project = projects.find(project => project.id === card.projectId);
    return project && localizedProject(project, locale);
  };
  const project = editing ? projectFor(active) : undefined;

  function change(event: MouseEvent<HTMLButtonElement>, direction: 1 | -1) {
    if (editing) event.stopPropagation();
    step(direction);
  }

  return <div ref={region} className="home-stack-stage" data-editorial={!editing || undefined} tabIndex={editing ? undefined : 0}
    data-active-item={active.id} role="region" aria-label={zh ? '首页作品，可滑动或使用方向键切换' : 'Featured projects, swipe or use the arrow keys to browse'}
    onKeyDown={event => {
      if (editing || event.altKey || event.ctrlKey || event.metaKey) return;
      const arrows = matchMedia(mobileNavigationQuery).matches ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (arrows.includes(event.key)) {
        event.preventDefault();
        if (event.target instanceof HTMLAnchorElement) event.currentTarget.focus({ preventScroll: true });
        step(event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}
    onTouchStart={editing ? undefined : event => {
      const target = event.target instanceof Element ? event.target : null;
      const finger = event.touches[0];
      const cover = target?.closest<HTMLAnchorElement>('.home-stack-target');
      touch.current = event.touches.length === 1 ? {
        id: finger.identifier, x: finger.clientX, y: finger.clientY, startedAt: event.timeStamp,
        horizontalOnly: matchMedia(mobileNavigationQuery).matches, cover: cover ?? undefined,
      } : null;
    }}
    onTouchMove={editing ? undefined : event => {
      const start = touch.current;
      if (!start?.cover) return;
      const finger = event.touches[0];
      if (Math.hypot(finger.clientX - start.x, finger.clientY - start.y) > 9) start.cover = undefined;
    }}
    onTouchCancel={() => { touch.current = null; }}
    onTouchEnd={editing ? undefined : event => {
      const start = touch.current;
      touch.current = null;
      if (!start || event.touches.length || document.querySelector('.home-v5-navigation[data-open]')) return;
      const finger = Array.from(event.changedTouches).find(item => item.identifier === start.id);
      if (!finger) return;
      const dx = finger.clientX - start.x;
      const dy = finger.clientY - start.y;
      const [primary, cross] = start.horizontalOnly || Math.abs(dx) > Math.abs(dy) ? [dx, dy] : [dy, dx];
      if (length > 1 && Math.abs(primary) >= 40 && Math.abs(primary) >= Math.abs(cross) * 1.2) {
        if (event.cancelable) event.preventDefault();
        step(primary < 0 ? 1 : -1);
      } else if (start.cover?.isConnected && event.cancelable && Math.hypot(dx, dy) <= 9 && event.timeStamp - start.startedAt < 350) {
        // The browser may suppress a synthesized click after repeated swipes.
        // Activate a short stationary tap through the same link as mouse and keyboard.
        event.preventDefault();
        start.cover.click();
      }
    }}>
    <div className="home-stack-deck">
      {layers.map(({ item, depth }) => {
        const path = depth === 0 && !editing ? link(item) : undefined;
        const [cutout, companion] = editing ? [] : stackArt(item);
        const content = <>
          {cutout ? <div className="home-stack-cutout">
            <img src={cutout} alt={stackTitle(item, locale)} draggable={false}
              fetchPriority={depth === 0 && item.projectId === 'visoo' ? 'high' : undefined}/>
            {companion && <img src={companion} alt={zh ? '浅蓝色 MOVA 牙刷' : 'Pale blue MOVA toothbrush'} draggable={false}/>}
          </div> :
            render(item, depth === 0, depth === 'exit' ? 4 : depth)}
          {path && <a className="home-stack-target" data-home-case-opener="cover" href={withBasePath(path)} onClick={event => {
            stopEntrance.current?.(true);
            open?.(event, path);
          }}
            aria-label={zh ? `查看 ${title}` : `View ${title}`}/>}
        </>;
        return <div key={item.id} className="home-stack-card" data-depth={depth} data-cutout={cutout ? item.projectId : undefined}
          data-entering={depth === 0 && position.direction === -1 ? 'back' : undefined}
          aria-hidden={depth !== 0 || undefined} inert={depth !== 0}>
          {!editing && item.projectId === 'visoo' ? <div className="home-stack-entrance-product">{content}</div> : content}
        </div>;
      })}
    </div>
    <div className="home-stack-info">
      <HomeGreeting locale={locale}/>
      {editing && <div className="home-stack-caption">
        <span className="home-stack-count"><span>{stackNumber(current + 1)}</span> / {stackNumber(length)}</span>
        <span className="home-stack-title">{title}</span>
      </div>}
    </div>
    <div className="home-stack-side">
      {editing ? project && <p className="home-stack-summary">{project.intro}</p> :
        <HomeStackName cards={cards} current={current} namePosition={position.namePosition} locale={locale}/>}
      {!editing && <span className="reference-visually-hidden" role="status" aria-atomic="true">{title}</span>}
      {editing && length > 1 && <div className="home-stack-controls" role="group" aria-label={zh ? '切换作品' : 'Switch projects'}>
        <button type="button" onClick={event => change(event, -1)}>{zh ? '上一件' : 'Prev'}</button>
        <button type="button" onClick={event => change(event, 1)}>{zh ? '下一件' : 'Next'}</button>
      </div>}
    </div>
  </div>;
}
