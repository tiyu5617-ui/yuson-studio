'use client';

import { useLayoutEffect, useRef } from 'react';
import type { Device, Item, Locale } from '@/lib/home-layout';
import { HomeGreeting, stackCards } from '../home-project-stack';
import { useHomeTheme } from '../home-v5-navigation';
import { startMobileRhythm } from './rhythm.mjs';
import { source, W, H } from './artwork';
import { play } from './player';
import { afterIris } from '@/lib/iris-intro';
import './field06.css';

let seen = false;

type Props = { language: Locale; items: Item[]; device: Device; onFailure: () => void };

export function Field06Hero({ language, items, device, onFailure }: Props) {
  const control = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef(seen || (typeof window !== 'undefined' && window.scrollY > 24));
  const fail = useRef(onFailure);
  const theme = useHomeTheme();
  // Publication can replace the initial document with an equivalent object.
  // Restart only if its visible assets, captions or order actually changed.
  const reel = JSON.stringify(stackCards(items,device).map(source));

  useLayoutEffect(() => {
    const item = control.current!;
    const controller = new AbortController();
    let cleanup: (() => void) | undefined;
    afterIris(fromFilm => {
      cleanup = startMobileRhythm(item.closest('main')!, {skip: seen || skip.current, fromFilm});
      seen = true;
    }, controller.signal);
    return () => { controller.abort(); cleanup?.(); };
  }, [language]);

  useLayoutEffect(() => {
    return play(control.current!,canvas.current!,JSON.parse(reel),skip.current,fail.current);
  }, [reel]);

  return <div className="home-stack-stage" data-editorial="true" data-y-hero="" data-field06="B" lang={language}>
    <div className="home-stack-info" data-y-title=""><HomeGreeting locale={language}/></div>
    <div ref={control} data-y-product="" data-ink={theme==='white'?'dark':'light'}
      role="button" tabIndex={0} aria-pressed="false"
      aria-label={language === 'zh' ? '暂停或继续产品动画' : 'Pause or resume product animation'}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.click();
        }
      }}>
      <canvas ref={canvas} width={W} height={H} aria-hidden="true"/>
    </div>
  </div>;
}
