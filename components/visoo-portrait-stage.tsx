"use client";
import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { Language } from '@/lib/project-translations';
import { visooPortraits } from '@/lib/visoo-portraits';
import './visoo-portrait-stage.css';

type Props = {
  language: Language;
  mobile?: boolean;
  onExpand: (src: string, alt: string, button: HTMLButtonElement) => void;
};

export function VisooPortraitStage({ language, mobile = false, onExpand }: Props) {
  const [viewport, api] = useEmblaCarousel({ axis: mobile ? 'x' : 'y', loop: true, align: 'start', duration: 28 });
  const [active, setActive] = useState(0);
  const lang = language === 'en' ? 0 : 1;
  const step = useCallback((direction: number) => {
    if (!api) return;
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (direction > 0) api.scrollNext(instant); else api.scrollPrev(instant);
  }, [api]);
  useEffect(() => {
    if (!api) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => api.reInit({ duration: preference.matches ? 0 : 28 });
    apply(); preference.addEventListener('change', apply);
    return () => preference.removeEventListener('change', apply);
  }, [api]);
  useEffect(() => {
    if (!api) return;
    const select = () => setActive(api.selectedScrollSnap());
    api.on('select', select).on('reInit', select);
    return () => { api.off('select', select).off('reInit', select); };
  }, [api]);
  useEffect(() => {
    if (!api) return;
    const node = api.rootNode();
    let last = 0, accumulated = 0, direction = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      event.preventDefault();
      const now = performance.now();
      if (now - last < 550) return;
      if (direction !== Math.sign(delta)) accumulated = 0;
      direction = Math.sign(delta); accumulated += delta * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(accumulated) < 24) return;
      step(direction); last = now; accumulated = 0;
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [api, step]);
  return <aside className={`visoo-portrait-stage${mobile ? ' is-mobile' : ''}`} aria-label={language === 'en' ? 'Product image carousel' : '产品大图轮播'} aria-roledescription="carousel" onKeyDown={event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault(); step(['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1);
  }}>
    <div ref={viewport} className="visoo-portrait-viewport" data-native-scroll tabIndex={0} aria-label={language === 'en' ? 'Drag or scroll to browse images' : '拖动或滚动切换图片'}>
      <div className="visoo-portrait-track">
        {visooPortraits.map((portrait, index) => <div key={portrait.src} className="visoo-portrait-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} / ${visooPortraits.length}`} aria-hidden={index !== active} inert={index !== active}>
          <button className="visoo-portrait-canvas" style={{ background: portrait.background }} type="button" tabIndex={index === active ? 0 : -1} aria-label={`${language === 'en' ? 'View full image' : '放大查看'}: ${portrait.label[lang]}`} onClick={event => { if (!event.defaultPrevented) onExpand(portrait.src, `VISOO / ${portrait.label[lang]}`, event.currentTarget); }}>
            <img src={portrait.src} width={portrait.width} height={portrait.height} alt={`VISOO / ${portrait.label[lang]}`} style={{ objectPosition: mobile && index === 0 ? '100% center' : portrait.position }} draggable={false} fetchPriority={index === 0 ? 'high' : 'auto'} loading="eager" decoding="async"/>
          </button>
        </div>)}
      </div>
    </div>
    <p className="visoo-portrait-status" role="status" aria-live="polite">{visooPortraits[active].label[lang]} · {active + 1} / {visooPortraits.length}</p>
  </aside>;
}
