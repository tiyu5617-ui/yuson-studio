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
let typedIntroductionInDocument = false;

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
    if (!node || typedIntroductionInDocument || motion.matches || !('IntersectionObserver' in window)) return;
    const content = node.firstChild;
    const paragraph = node.parentElement;
    const introduction = paragraph?.parentElement;
    const home = introduction?.closest('.reference-home');
    if (!content || !paragraph || !introduction || !home) return;

    const letters = Array.from(first);
    const range = document.createRange();
    let index = 0;
    let offset = 0;
    let timer: number | undefined;
    let inView = false;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      startWhenReady();
    }, { threshold: .18 });

    function startWhenReady() {
      if (!inView || motion.matches || typedIntroductionInDocument || home?.querySelector('[data-entrance-pending]')) return;
      observer.disconnect();
      typedIntroductionInDocument = true;
      timer = window.setTimeout(reveal, 100);
    }

    function finish() {
      observer.disconnect();
      window.clearTimeout(timer);
      node?.style.removeProperty('clip-path');
      introduction?.removeAttribute('data-copy-starting');
    }

    function reveal() {
      if (!node || !content || index === letters.length) { finish(); return; }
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
      if (index === 1) introduction?.removeAttribute('data-copy-starting');
      timer = window.setTimeout(reveal, /[，,.。]/.test(letter) ? 110 : language === 'zh' ? 52 : 36);
    }

    node.style.clipPath = 'inset(0 100% 0 0)';
    introduction.setAttribute('data-copy-starting', '');
    observer.observe(paragraph);
    home.addEventListener(homeEntranceReadyEvent, startWhenReady);
    motion.addEventListener('change', finish);
    return () => {
      motion.removeEventListener('change', finish);
      home.removeEventListener(homeEntranceReadyEvent, startWhenReady);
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
    return item?.src && project ? [{ item, project, src: item.src }] : [];
  });
  if (!featured.length) return null;

  return <section className="home-mobile-works" aria-labelledby="home-selected-works">
    <h2 id="home-selected-works">{language === 'zh' ? '精选作品' : 'Selected works.'}</h2>
    <ul>
      {featured.map(({ item, project, src }) => {
        const { id, title, year } = workProjectListing(project, language);
        const path = `/project/${id}`;
        const { ratio, fit, x, y, cropZoom } = layerLayout(item, 'mobile');
        return <li key={id}>
          <a href={withBasePath(path)} onClick={event => follow(event, path, go, event.currentTarget.querySelector<HTMLElement>('.home-mobile-work-image'))}>
            <div className="home-mobile-work-image" style={{ aspectRatio: ratio }}>
              <img src={withBasePath(src)} alt="" loading="lazy" decoding="async" draggable={false}
                style={{ objectFit: fit === 'contain' ? fit : 'cover', objectPosition: `${x ?? 50}% ${y ?? 50}%`, scale: cropZoom }}/>
            </div>
            <div className="home-mobile-work-caption"><span>{title}</span>{year && <span>{year}</span>}</div>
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
