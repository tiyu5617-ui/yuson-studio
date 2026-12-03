"use client";
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Language } from '@/lib/project-translations';

/** Keep the poster available to the existing shared-media transition. */
export function C15HeroMedia({ cover, source, language }: {
  cover: string;
  source: string;
  language: Language;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLElement>(null);
  const userPaused = useRef(false);
  const userRequested = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = language === 'zh';

  useEffect(() => {
    const video = player.current, figure = frame.current;
    if (!video || !figure) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const update = () => {
      if (document.hidden || !visible || userPaused.current || (reduced.matches && !userRequested.current)) video.pause();
      else video.play().catch(() => { /* The visible play button handles autoplay denial. */ });
    };
    const motionChanged = () => { userRequested.current = false; update(); };
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: .1 });
    observer.observe(figure);
    reduced.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      video.pause();
      observer.disconnect();
      reduced.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', update);
    };
  }, [source]);

  const toggle = () => {
    const video = player.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      userRequested.current = true;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return <figure ref={frame} className="case-hero" data-case-section="hero" data-shared="eufy-c15" data-media="video" data-video-ready={ready && !failed}>
    <img src={cover} alt={zh ? 'eufy C15 产品视频封面' : 'eufy C15 product film cover'} fetchPriority="high"/>
    <video ref={player} className="case-hero-video" src={source} muted loop playsInline preload="metadata" aria-label={zh ? 'eufy C15 产品短片' : 'eufy C15 product film'} onPlaying={() => { setReady(true); setPlaying(true); }} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setReady(false); setPlaying(false); }}/>
    {!failed ? <button type="button" className="case-hero-playback" onClick={toggle} aria-pressed={playing} aria-label={zh ? (playing ? '暂停首屏视频' : '播放首屏视频') : (playing ? 'Pause hero video' : 'Play hero video')}>{playing ? <Pause aria-hidden="true"/> : <Play aria-hidden="true"/>}</button> : <span className="case-hero-unavailable" role="status">{zh ? '视频暂不可用' : 'Video unavailable'}</span>}
  </figure>;
}
