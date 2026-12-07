'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Item, Locale } from '@/lib/home-layout';
import { localizedProject } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { RecognitionCarousel } from './about-recognition';
import { HomeStackFooter, HomeStackProjectInfo, stackNumber, stackTitle } from './home-stack-editorial';

type Position = { current: string; outgoing?: string; previous?: string; direction: 1 | -1 };

const projectCutouts: Record<string, string> = {
  '/projects/visoo/visoo-hero.webp': '/media/home-cutouts/visoo.webp',
  '/projects/c15/c15-02.webp': '/media/home-cutouts/eufy-c15.webp',
  '/projects/c15/c15-landscape-hero.webp': '/media/home-cutouts/eufy-c15.webp',
  '/projects/node/node-hero.webp': '/projects/navos-fx20/home-cutout.webp',
  '/projects/navos-fx20/product-still.webp': '/projects/navos-fx20/home-cutout.webp',
  '/projects/moca/moca-suit-three-view.webp': '/media/home-cutouts/moca.webp',
  '/projects/qinliy/qinliy-01.webp': '/media/home-cutouts/qinliy-flow.webp',
  '/projects/origo/colorful-laptop-01.webp': '/media/home-cutouts/origo-silver-black.webp',
  '/projects/mova-vision.webp': '/media/home-cutouts/mova-vision-silver.webp',
  '/projects/hyperpet.webp': '/media/home-cutouts/hyperpet.webp',
  '/projects/carebene/hero.webp': '/media/home-cutouts/carebene.webp',
};

const greetingCopy = {
  zh: ['哈喽，我是永聪。', '一名在深圳工作的工业设计师。'],
  en: ['Hello, I’m Yuson.', 'An industrial designer based in Shenzhen.'],
} as const;

function HomeGreeting({ locale, editing }: { locale: Locale; editing: boolean }) {
  const [greeting, role] = greetingCopy[locale];
  return <p className="home-stack-intro" data-typing={!editing || undefined}>
    <span className="home-stack-intro-accessible">{greeting} {role}</span>
    <span key={locale} aria-hidden="true">
      {[greeting, role].map((line, row) => <span key={line} className="home-stack-intro-line">
        {Array.from(line, (letter, index) => <span key={index} className="home-stack-intro-letter"
          style={{ '--letter-index': index + (row ? greeting.length + 4 : 0) } as CSSProperties}>{letter}</span>)}
      </span>)}
    </span>
  </p>;
}

export function HomeProjectStack({ cards, locale, editing, selected, select, link, open, render, initialItem }: {
  cards: Item[];
  locale: Locale;
  editing: boolean;
  selected?: string;
  initialItem?: string;
  select?: (id: string) => void;
  link: (item: Item) => string | undefined;
  open?: (event: MouseEvent<HTMLAnchorElement>, path: string) => void;
  render: (item: Item, active: boolean, depth: number) => ReactNode;
}) {
  const region = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number; startedAt: number; cover?: HTMLAnchorElement } | null>(null);
  const [position, setPosition] = useState<Position>({ current: initialItem ?? '', direction: 1 });
  const zh = locale === 'zh';
  const length = cards.length;
  const selectedIndex = selected ? cards.findIndex(card => card.id === selected) : -1;
  const current = selectedIndex < 0 ? Math.max(0, cards.findIndex(card => card.id === position.current)) : selectedIndex;
  const active = cards[current];

  function step(direction: 1 | -1) {
    if (length < 2) return;
    if (editing) {
      const next = cards[(current + direction + length) % length];
      setPosition({ current: next.id, direction });
      select?.(next.id);
      return;
    }
    setPosition(previous => {
      const index = Math.max(0, cards.findIndex(card => card.id === previous.current));
      const next = cards[(index + direction + length) % length];
      return { current: next.id, previous: cards[index].id, outgoing: direction === 1 ? cards[index].id : undefined, direction };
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
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || (event.target instanceof Element && event.target.closest('.home-stack-recognition'))) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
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
  const project = projectFor(active);
  const previous = cards.find(card => card.id === position.previous && card.id !== active.id);
  const outgoing = previous && { id: previous.id, title: stackTitle(previous, locale), project: projectFor(previous) };
  const path = link(active);

  function change(event: MouseEvent<HTMLButtonElement>, direction: 1 | -1) {
    if (editing) event.stopPropagation();
    step(direction);
  }

  return <div ref={region} className="home-stack-stage" data-editorial={!editing || undefined} tabIndex={editing ? undefined : 0}
    data-active-item={active.id} role="region" aria-label={zh ? '首页作品，可滑动或使用方向键切换' : 'Featured projects, swipe or use the arrow keys to browse'}
    onKeyDown={event => {
      if (editing || event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof Element && event.target.closest('.home-stack-recognition'))) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        if (event.target instanceof HTMLAnchorElement) event.currentTarget.focus({ preventScroll: true });
        step(event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}
    onTouchStart={editing ? undefined : event => {
      const finger = event.touches[0];
      const target = event.target instanceof Element ? event.target : null;
      const cover = target?.closest<HTMLAnchorElement>('.home-stack-target');
      touch.current = event.touches.length === 1 && !target?.closest('.home-stack-recognition') ? {
        id: finger.identifier, x: finger.clientX, y: finger.clientY, startedAt: event.timeStamp, cover: cover ?? undefined,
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
      if (!start || event.touches.length) return;
      const finger = Array.from(event.changedTouches).find(item => item.identifier === start.id);
      if (!finger) return;
      const dx = finger.clientX - start.x;
      const dy = finger.clientY - start.y;
      const [primary, cross] = Math.abs(dy) >= Math.abs(dx) ? [dy, dx] : [dx, dy];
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
        const cutout = !editing && item.src ? projectCutouts[withBasePath(item.src)] : undefined;
        const mova = item.projectId === 'mova-fresh-20';
        return <div key={item.id} className="home-stack-card" data-depth={depth} data-cutout={cutout ? item.projectId : undefined}
          data-entering={depth === 0 && position.direction === -1 ? 'back' : undefined}
          aria-hidden={depth !== 0 || undefined} inert={depth !== 0}>
          {cutout ? <div className="home-stack-cutout">
            <img src={cutout} alt={stackTitle(item, locale)} draggable={false}/>
            {mova && <img src="/media/home-cutouts/mova-neo.webp" alt={zh ? '浅蓝色 MOVA 牙刷' : 'Pale blue MOVA toothbrush'} draggable={false}/>}
          </div> :
            render(item, depth === 0, depth === 'exit' ? 4 : depth)}
          {path && <a className="home-stack-target" data-home-case-opener="cover" href={path} onClick={event => open?.(event, path)}
            aria-label={zh ? `查看 ${title}` : `View ${title}`}/>}
        </div>;
      })}
    </div>
    <div className="home-stack-info">
      {!editing && <p className="home-stack-kicker">{zh ? '个人介绍' : 'About'}</p>}
      <HomeGreeting locale={locale} editing={editing}/>
      {!editing && <RecognitionCarousel language={locale} placement="home"/>}
      {!editing && <a className="home-stack-text-link" href="/about" onClick={event => open?.(event, '/about')}>{zh ? '关于我' : 'About me'}</a>}
      <div className={editing ? 'home-stack-caption' : 'reference-visually-hidden'} aria-live={editing ? undefined : 'polite'} aria-atomic="true">
        <span className="home-stack-count"><span>{stackNumber(current + 1)}</span> / {stackNumber(length)}</span>
        <span className="home-stack-title">{title}</span>
      </div>
    </div>
    <div className="home-stack-side">
      {editing ? project && <p className="home-stack-summary">{project.intro}</p> :
        <HomeStackProjectInfo title={title} project={project} outgoing={outgoing} locale={locale} index={current} path={path} open={open}/>}
      {editing && length > 1 && <div className="home-stack-controls" role="group" aria-label={zh ? '切换作品' : 'Switch projects'}>
        <button type="button" onClick={event => change(event, -1)}>{zh ? '上一件' : 'Prev'}</button>
        <button type="button" onClick={event => change(event, 1)}>{zh ? '下一件' : 'Next'}</button>
      </div>}
    </div>
    {!editing && <HomeStackFooter total={length} current={current} locale={locale} changed={Boolean(outgoing)} next={() => step(1)}/>}
  </div>;
}
