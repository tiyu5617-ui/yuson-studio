'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { playProduct } from './product-playback';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { mobileNavigationQuery } from './home-v5-navigation';
import { follow, type Navigate } from './reference-chrome';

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
  const title = language === 'zh' ? '我做过的一些东西' : "Some Things I’ve Made";

  return <h2 id="home-selected-works" aria-label={title}><span className="home-mobile-feature-heading">
    <svg className="home-mobile-feature-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M11.1 4.8a7.4 7.4 0 1 0 8.2 8m-2.2 5.2 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="m18.2 1.6 1.36 3.29 3.35 1.42-3.35 1.36L18.2 11l-1.43-3.33-3.28-1.36 3.28-1.42L18.2 1.6Z" fill="currentColor"/>
    </svg>
    <span className="home-mobile-feature-title">
      <span key={language} data-work-copy="" aria-hidden="true">{title}</span>
    </span>
  </span></h2>;
}


const films = [
  ['visoo','VISOO','visoo/visoo-hero-video.mp4','visoo/pixso-layout/layer-3-192.webp'],
  ['eufy-c15','eufy C15','c15/pixso/film-product.mp4','c15/pixso/film-product.webp'],
  ['navos-fx20','NAVOS FX20','navos-fx20/navos-fx20-launch.mp4','navos-fx20/launch-poster.webp'],
  ['moca','DAISCH','moca/wearable-demo.gif','moca/wearable-demo-poster.webp']
] as const;

function FeaturedWork({language,go}:{language:Language;go:Navigate}) {
  const root=useRef<HTMLElement>(null);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const section=root.current!;
    const gallery=section.querySelector('ul')!;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const captions=Array.from(section.querySelectorAll<HTMLElement>('.home-mobile-work-caption'));
    const menu=section.closest('.reference-stage')?.querySelector<HTMLElement>('.home-v5-menu-toggle');
    let frame=0;
    function update(){
      frame=0;
      // Play the entire set while any part of the gallery is on screen.
      const {top,bottom}=gallery.getBoundingClientRect();
      // Reserve the touch target while the sticky menu returns over a right-aligned caption.
      const edge=Math.max(54,menu?.getBoundingClientRect().bottom ?? 0);
      const fades=captions.map(n=>Math.min(1,Math.max(0,(n.getBoundingClientRect().top-edge)/22)));
      captions.forEach((n,i)=>{n.style.opacity=String(fades[i]);});
      section.style.setProperty('--peek', String(motion.matches?1:Math.min(1,.45+scrollY/175)));
      section.style.setProperty('--y-work-opacity', String(motion.matches ? 1 : Math.min(1, .61 + scrollY / 175)));
      setPlaying(!motion.matches && !document.hidden && top<innerHeight && bottom>0);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    document.addEventListener('visibilitychange',update);
    motion.addEventListener('change',update);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',update);motion.removeEventListener('change',update)};
  },[]);
  useEffect(()=>{
    if (!playing || !root.current) return;
    const stop=Array.from(root.current.querySelectorAll<HTMLVideoElement>('video[data-src]'), video=>{
      // Skip FX20's black intro and logo outro as before.
      const fx20=video.closest('[data-film="navos-fx20"]');
      return playProduct(video,video.dataset.src!,fx20 ? [1.32,52.55] : undefined);
    });
    return ()=>stop.forEach(dispose=>dispose());
  },[playing]);
  const asset=(s:string)=>withBasePath('/projects/'+s);
  return <section ref={root} className="home-mobile-works" aria-labelledby="home-selected-works">
    <FeaturedWorkTitle language={language}/>
    <ul>{films.map(([id,name,file,poster])=>{
      const path='/project/'+id;
      return <li key={id}><a href={withBasePath(path)} onClick={e=>follow(e,path,go,e.currentTarget)}>
        <div className="home-mobile-work-image" data-film={id}>
          <img src={asset(playing&&id==='moca'?file:poster)} loading={playing?'eager':'lazy'} alt=""/>
          {id!=='moca'&&<video data-src={asset(file)} muted playsInline loop preload="none"
            disablePictureInPicture disableRemotePlayback aria-hidden="true"/>}
        </div>
        <div className="home-mobile-work-caption">{id==='moca'&&language==='zh'?'戴世':name}</div>
      </a></li>})}</ul>
    <BrandMarquee language={language}/>
  </section>
}

export function useMobileHome() {
  return useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
}

export function HomeMobileEditorial({ language, go }: { language: Language; go: Navigate }) {
  const mobile = useMobileHome();
  if (!mobile) return null;
  return <div className="home-mobile-editorial">
    <FeaturedWork language={language} go={go}/>
  </div>;
}
