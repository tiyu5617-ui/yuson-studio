"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './case-book.css';

type Plate = { element: HTMLElement; chapter: HTMLElement; name: string; note: string };
const clean = (value: string | null | undefined) => value?.replace(/\s+/g, ' ').trim() || '';

function arrange(track: HTMLElement, intro: string, zh: boolean) {
  track.querySelectorAll('details').forEach(disclosure => { disclosure.open = true; });
  const plates: Plate[] = [];
  const frames = new Set<HTMLElement>();
  for (const media of track.querySelectorAll<HTMLElement>('img,video,.project-case-video,[data-clip]')) {
    const frame = media.closest<HTMLElement>('[data-clip],.project-case-video,button.project-case-image,picture') || media;
    if (![...frames].some(parent => parent.contains(frame))) frames.add(frame);
  }
  for (const section of track.querySelectorAll<HTMLElement>('section,footer,figure')) {
    if (section.matches('figure') && section.closest('section')?.querySelector('img,video')) continue;
    if (!section.querySelector('img,video,section,footer') && clean(section.textContent) &&
        ![...frames].some(frame => frame.contains(section))) frames.add(section);
  }
  const ordered = [...frames].sort((a,b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  const first = ordered[0]?.closest<HTMLElement>('section') || track;
  const notes = new Map<HTMLElement,string[]>();
  for (const el of track.querySelectorAll<HTMLElement>('p,figcaption,h2,h3,dd,dt,li')) {
    if (el.closest('nav,[data-clip]') || el.querySelector('p,h2,h3,dd,dt,li')) continue;
    const chapter = el.closest<HTMLElement>('details,section,footer') || first;
    const text = clean(el.textContent);
    if (!text) continue;
    const list = notes.get(chapter) || [];
    if (!list.includes(text)) list.push(text);
    notes.set(chapter,list);
  }
  for (const element of ordered) {
    if (ordered.some(other => other !== element && other.contains(element))) continue;
    const chapter = element.closest<HTMLElement>('details,section,footer') || first;
    const labelled = chapter.getAttribute('aria-labelledby');
    const label = chapter.getAttribute('aria-label') || (labelled && document.getElementById(labelled)?.textContent) ||
      chapter.querySelector('summary,h2')?.textContent;
    const name = chapter === first ? (zh ? '概述' : 'Overview') : clean(label) ||
      (chapter.matches('footer') ? (zh ? '项目档案' : 'Credits') : (zh ? '项目图像' : 'Project images'));
    const media = element.matches('img,video') ? element : element.querySelector('img,video');
    const caption = clean(element.closest('figure')?.querySelector('figcaption')?.textContent);
    const chapterNote = (notes.get(chapter) || []).filter(text => text !== name).join(' ');
    const note = !plates.length ? intro : [caption, chapterNote].filter((text,i,all) => text && all.indexOf(text) === i && !(i === 0 && chapterNote.includes(text))).join(' ') || media?.getAttribute('alt') || intro;
    element.dataset.bookPlate = media || element.matches('.project-case-video') ? 'media' : 'text';
    for (let parent = element.parentElement; parent && parent !== track; parent = parent.parentElement) parent.dataset.bookWrap = '';
    plates.push({ element, chapter, name, note });
  }
  // Each spread uses twelve columns. Keep films and text on individual spreads.
  let column = 1;
  for (let start = 0; start < plates.length;) {
    const lead = plates[start];
    const canPair = (plate: Plate) => plate.element.dataset.bookPlate === 'media' &&
      !plate.element.matches('video,.project-case-video,[data-clip]');
    let count = 1;
    while (count < 3 && start + count < plates.length && canPair(lead) &&
      plates[start + count].chapter === lead.chapter && canPair(plates[start + count])) count++;
    for (let i = 0; i < count; i++) {
      const node = plates[start + i].element;
      const split = count === 2 ? 7 : 8;
      node.dataset.spreadStart = String(start);
      node.style.gridColumn = i === 0 ? `${column} / span ${count === 1 ? 12 : split}` :
        `${column + split} / span ${12 - split}`;
      node.style.gridRow = count === 3 && i > 0 ? String(i) : '1 / span 2';
    }
    start += count;
    column += 12;
  }
  return plates;
}

export function CaseBook({ title, year, intro, zh, onClose, children }: {
  title: string; year: string; intro: string; zh: boolean; onClose: () => void; children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [plates,setPlates] = useState<Plate[]>([]);
  const [active,setActive] = useState(0);
  useLayoutEffect(() => {
    const el = track.current!;
    const items = arrange(el,intro,zh);
    setPlates(items);
    let frame = 0;
    const sync = () => {
      frame = 0;
      const center = el.scrollLeft + el.clientWidth / 2;
      const i = items.findIndex(({element}) => element.offsetLeft + element.offsetWidth > center);
      const index = i < 0 ? Math.max(0,items.length-1) : i;
      setActive(matchMedia("(min-width: 790px)").matches ? Number(items[index]?.element.dataset.spreadStart ?? index) : index);
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.target instanceof Element && event.target.closest('input,[data-book-plate=text]')?.matches(':focus-within')) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1);
    };
    const observer = new ResizeObserver(scroll);
    observer.observe(el);
    el.addEventListener('scroll',scroll);
    el.addEventListener('wheel',wheel,{ passive:false });
    sync();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll',scroll);
      el.removeEventListener('wheel',wheel);
      el.querySelectorAll<HTMLElement>('[data-book-plate],[data-book-wrap]').forEach(node => {
        delete node.dataset.bookPlate; delete node.dataset.bookWrap;
      });
    };
  },[title,intro,zh]);
  const current = plates[active];
  const chapters = plates.filter((plate,i) => plates.findIndex(other => other.chapter === plate.chapter) === i);
  const navigate = (element: HTMLElement) => track.current?.scrollTo({
    left:element.offsetLeft, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
  return <div className="case-book">
    <header className="book-band"><h1 tabIndex={-1}>{title} / {year}</h1>
      <button onClick={onClose}>{zh ? '关闭' : 'Close'}</button>
      <div className="book-caption" key={active}><strong>{current?.name}</strong> {current?.note || intro}
        {current && [...current.chapter.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')].filter((link,i,links) => links.findIndex(other => other.href === link.href) === i).map(link =>
          <a className="book-source" key={link.href} href={link.href} target="_blank" rel="noreferrer">{clean(link.textContent) || link.getAttribute('aria-label') || link.hostname}</a>)}
      </div>
    </header>
    <div ref={track} className="book-track" tabIndex={0} aria-label={zh ? '横向案例画册' : 'Horizontal case study'}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const stops = matchMedia("(min-width: 790px)").matches
          ? plates.filter((plate,index) => Number(plate.element.dataset.spreadStart) === index) : plates;
        const position = stops.indexOf(plates[active]);
        const next = stops[Math.min(stops.length-1,Math.max(0,position+(event.key === 'ArrowRight' ? 1 : -1)))];
        if (next) navigate(next.element);
      }}>{children}</div>
    <nav className="book-index" aria-label={zh ? '案例章节' : 'Case chapters'}>{chapters.map((plate,i) =>
      <button key={i} aria-current={current?.chapter === plate.chapter ? 'location' : undefined}
        onClick={() => navigate(plate.element)}>{plate.name}</button>)}</nav>
  </div>;
}

