'use client';

import { useLayoutEffect, useRef } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { HomeGreeting } from '../home-project-stack';
import { useHomeTheme } from '../home-v5-navigation';
import { bindField06 } from './field06.mjs';
import { startMobileRhythm } from './rhythm.mjs';
import { composite } from './composite';
import './field06.css';

let seen = false;

export function Field06Hero({ language, onFailure }: { language: Language; onFailure: () => void }) {
  const control = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef(seen || (typeof window !== 'undefined' && window.scrollY > 24));
  const fail = useRef(onFailure);
  const keyed = useHomeTheme() !== 'white';

  useLayoutEffect(() => {
    const item = control.current!;
    const main = item.closest('main')!;
    const cleanup = startMobileRhythm(main, {skip: seen || skip.current});
    seen = true;
    return cleanup;
  }, [language]);

  useLayoutEffect(() => {
    const player = video.current!;
    const item = control.current!;
    // Only show a static pair for a held player. Never show the end pose before a delayed entrance.
    const timeout = window.setTimeout(() => {
      if (!player.paused && !document.hidden && player.readyState < 2) fail.current();
    }, 10000);
    function check() {
      if (player.readyState < 2 || player.seeking) return;
      window.clearTimeout(timeout);
      if (!player.paused || player.currentTime >= 1.44) item.setAttribute('data-live','');
    }
    const events = ['timeupdate','playing','seeked','loadeddata'];
    events.forEach(event => player.addEventListener(event,check));
    const cleanup = bindField06(item,player,{
      src: withBasePath('/media/field06.mp4'),
      poster: withBasePath('/media/field06-poster.webp'),
      skipIntro: skip.current, onFailure: fail.current,
    });
    return () => {
      window.clearTimeout(timeout);
      events.forEach(event => player.removeEventListener(event,check));
      cleanup();
    };
  }, []);

  useLayoutEffect(() => {
    if (!keyed) return;
    try { return composite(video.current!,canvas.current!,fail.current); }
    catch { fail.current(); }
  }, [keyed]);

  return <div className="home-stack-stage" data-editorial="true" data-y-hero="" data-field06="" lang={language}>
    <div className="home-stack-info" data-y-title=""><HomeGreeting locale={language}/></div>
    <div ref={control} data-y-product="" data-keyed={keyed || undefined}
      role="button" tabIndex={0} aria-pressed="false"
      aria-label={language === 'zh' ? '暂停或继续产品动画' : 'Pause or resume product animation'}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.click();
        }
      }}>
      <video ref={video} muted playsInline disablePictureInPicture disableRemotePlayback aria-hidden="true"/>
      <canvas ref={canvas} width="780" height="854" aria-hidden="true"/>
      <img alt="" src={withBasePath('/media/home-cutouts/visoo.webp')} draggable={false}/>
    </div>
  </div>;
}
