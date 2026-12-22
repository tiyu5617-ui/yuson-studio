'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import { homeEntranceReadyEvent } from '@/lib/home-entrance';
import { layerLayout, loadPublishedHome } from '@/lib/home-layout';
import type { Language } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, subscribeSiteContent } from '@/lib/site-content';
import { workGalleryStart } from '@/lib/work-gallery-layout';
import { workProjectListing } from '@/lib/work-project-listing';
import { mobileNavigationQuery } from './home-v5-navigation';
import { ProjectCoverMedia } from './project-cover-media';
import { follow, type Navigate } from './reference-chrome';

const introduction = {
  zh: ['保持对世界的好奇，在设计与生活中探索新的可能。', '这里记录我的设计与思考，也记录一路走来的探索。'],
  en: ['Curious about the world, exploring new possibilities in design and life.', 'A collection of my work, thoughts, and the journey along the way.'],
} as const;
const featuredIds = ['visoo', 'eufy-c15'];
const brands = [
  { id: 'eufy', file: 'eufy.svg' },
  { id: 'oppo', file: 'oppo.svg' },
  { id: 'dreame', file: 'dreame.svg' },
  { id: 'terramow', file: 'terramow.png' },
  { id: 'acemate', file: 'acemate.png' },
] as const;
const mobileSnapshot = () => matchMedia(mobileNavigationQuery).matches;
const serverSnapshot = () => false;

function subscribeMobile(listener: () => void) {
  const media = matchMedia(mobileNavigationQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

function MobileIntroduction({ language }: { language: Language }) {
  const copy = useRef<HTMLSpanElement>(null);
  const [first, second] = introduction[language];
  useLayoutEffect(() => {
    const node = copy.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!node || motion.matches || !('IntersectionObserver' in window)) return;
    const content = node.firstChild;
    const paragraph = node.parentElement;
    const container = paragraph?.parentElement;
    const home = container?.closest('.reference-home');
    if (!content || !paragraph || !container || !home) return;

    const letters = Array.from(first);
    const range = document.createRange();
    let index = 0;
    let offset = 0;
    let timer: number | undefined;
    let inView = false;
    let finished = false;
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .18;
      updatePlayback();
    }, { threshold: .18 });

    function updatePlayback() {
      window.clearTimeout(timer);
      if (finished || !inView || document.hidden || motion.matches ||
          home?.querySelector('[data-entrance-pending]')) return;
      timer = window.setTimeout(reveal, started ? 0 : 100);
    }

    function finish() {
      finished = true;
      observer.disconnect();
      window.clearTimeout(timer);
      node?.style.removeProperty('clip-path');
      container?.removeAttribute('data-copy-starting');
    }

    function reveal() {
      if (!node || !content || index === letters.length) { finish(); return; }
      started = true;
      const letter = letters[index++];
      range.setStart(content, offset);
      offset += letter.length;
      range.setEnd(content, offset);
      const glyph = range.getBoundingClientRect();
      const bounds = node.getBoundingClientRect();
      const x = glyph.right - bounds.left;
      const y = Math.max(0, glyph.top - bounds.top);
      const bottom = glyph.bottom - bounds.top;
      node.style.clipPath = `polygon(0 0, 100% 0, 100% ${y}px, ${x}px ${y}px, ${x}px ${bottom}px, 0 ${bottom}px)`;
      if (index === 1) container?.removeAttribute('data-copy-starting');
      timer = window.setTimeout(reveal, /[，,.。]/.test(letter) ? 110 : language === 'zh' ? 52 : 36);
    }

    node.style.clipPath = 'inset(0 100% 0 0)';
    container.setAttribute('data-copy-starting', '');
    observer.observe(paragraph);
    home.addEventListener(homeEntranceReadyEvent, updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    motion.addEventListener('change', finish);
    return () => {
      motion.removeEventListener('change', finish);
      home.removeEventListener(homeEntranceReadyEvent, updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
      finish();
    };
  }, [first, language]);
  return <div className="home-mobile-introduction">
    <p><span ref={copy}>{first}</span></p>
    <p className="home-mobile-introduction-secondary">{second}</p>
  </div>;
}

function BrandMarquee({ language }: { language: Language }) {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = track.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute('data-visible', entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const zh = language === 'zh';
  return <div ref={track} className="home-mobile-marquee" data-paused={paused || undefined}>
    <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}
      aria-label={zh ? '暂停品牌标识轮播：eufy、OPPO、追觅、TerraMow、Acemate' : 'Pause brand marquee: eufy, OPPO, Dreame, TerraMow, and Acemate'}>
      {[0, 1].map(group => <span className="home-mobile-marquee-group" key={group} aria-hidden="true">
        {brands.map(({ id, file }) => {
          const mask = `url("${withBasePath(`/media/brands/${file}`)}")`;
          return <span className="home-mobile-brand" data-brand={id} key={id}>
            <span style={{ maskImage: mask, WebkitMaskImage: mask }}/>
          </span>;
        })}
      </span>)}
    </button>
  </div>;
}

function FeaturedWorkTitle({ language }: { language: Language }) {
  const holder = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const title = language === 'zh' ? '我做过的一些东西' : "Some Things I've Made";

  useLayoutEffect(() => {
    const group = holder.current;
    const text = label.current?.firstChild;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!group || !text || !('IntersectionObserver' in window)) return;

    const offsets = [0];
    for (const letter of title) offsets.push(offsets[offsets.length - 1] + letter.length);
    const length = offsets.length - 1;
    const selection = document.createRange();
    selection.setStart(text, 0);
    let index = 0;
    let step = 1;
    let delay = 140;
    let visible = false;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .55;
      updatePlayback();
    }, { rootMargin: '-56px 0px -8% 0px', threshold: .55 });

    function updatePlayback() {
      window.clearTimeout(timer);
      if (!group) return;
      if (motion.matches) {
        group.removeAttribute('data-typing');
        return;
      }
      const playing = visible && !document.hidden;
      group.dataset.typing = playing ? 'active' : 'pending';
      if (playing) timer = window.setTimeout(typeNext, delay);
    }

    function typeNext() {
      if (!group || !text) return;
      index += step;
      selection.setEnd(text, offsets[index]);
      const width = selection.getBoundingClientRect().right - group.getBoundingClientRect().left;
      group.style.setProperty('--typed-width', index === length ? '100%' : `${Math.max(0, width)}px`);
      if (index === length) {
        step = -1;
        delay = 1500;
      } else if (index === 0) {
        step = 1;
        delay = 360;
      } else {
        delay = step < 0 ? 28 : language === 'zh' ? 70 : 40;
      }
      updatePlayback();
    }

    updatePlayback();
    observer.observe(group);
    motion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
      window.clearTimeout(timer);
      group.removeAttribute('data-typing');
      group.style.removeProperty('--typed-width');
    };
  }, [language, title]);

  return <h2 id="home-selected-works"><span className="home-mobile-feature-heading">
    <svg className="home-mobile-feature-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M11.1 4.8a7.4 7.4 0 1 0 8.2 8m-2.2 5.2 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="m18.2 1.6 1.36 3.29 3.35 1.42-3.35 1.36L18.2 11l-1.43-3.33-3.28-1.36 3.28-1.42L18.2 1.6Z" fill="currentColor"/>
    </svg>
    <span className="home-mobile-feature-title" ref={holder}>
      <span ref={label}>{title}</span><span className="home-mobile-feature-caret" aria-hidden="true"/>
    </span>
  </span></h2>;
}

const featuredPosters = new Map([
  ['/projects/work-gallery/visoo.webp', '/projects/visoo/visoo-hero.webp'],
  ['/projects/work-gallery/visoo-system.webp', '/projects/visoo/visoo-hero.webp'],
  ['/projects/work-gallery/eufy-c15.webp', '/projects/c15/c15-landscape-hero.webp'],
]);

function FeaturedWork({ language, go }: { language: Language; go: Navigate }) {
  const [work, setWork] = useState(workGalleryStart);
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  useEffect(() => {
    const request = new AbortController();
    loadPublishedHome(request.signal, 'work').then(value => { if (value) setWork(value); }).catch(() => {});
    return () => request.abort();
  }, []);
  const covers = work.sections.find(section => section.id === 'work-covers' && !section.hidden)?.items ?? [];
  const featured = featuredIds.flatMap(id => {
    const item = covers.find(entry => entry.projectId === id && entry.type === 'image' && entry.src && !entry.hidden);
    const project = projects.find(entry => entry.id === id);
    if (!item?.src || !project) return [];
    return [{ item, project, src: featuredPosters.get(item.src) ?? item.src }];
  });
  if (!featured.length) return null;

  return <section className="home-mobile-works" aria-labelledby="home-selected-works">
    <FeaturedWorkTitle language={language}/>
    <ul>
      {featured.map(({ item, project, src }) => {
        const { id, title } = workProjectListing(project, language);
        const path = `/project/${id}`;
        const { ratio, fit, x, y, cropZoom } = layerLayout(item, 'mobile');
        return <li key={id}>
          <a href={withBasePath(path)} onClick={event => follow(event, path, go, event.currentTarget.querySelector<HTMLElement>('.home-mobile-work-image'))}>
            <div className="home-mobile-work-image" style={{ aspectRatio: ratio }}>
              <ProjectCoverMedia id={id} cover={withBasePath(src)} video={withBasePath(project.video)} active near={false} featured
                position={`${x ?? 50}% ${y ?? 50}%`} fit={fit === 'contain' ? fit : 'cover'} cropZoom={cropZoom}/>
            </div>
            <div className="home-mobile-work-caption">{title}</div>
          </a>
        </li>;
      })}
    </ul>
    <BrandMarquee language={language}/>
  </section>;
}

export function HomeMobileEditorial({ language, go }: { language: Language; go: Navigate }) {
  const mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
  if (!mobile) return null;
  return <div className="home-mobile-editorial">
    <MobileIntroduction language={language}/>
    <FeaturedWork language={language} go={go}/>
  </div>;
}
