'use client';

import { useEffect, useRef, type RefObject } from 'react';

interface Options {
  src: string;
  autoPlay: boolean;
  suspended?: boolean;
  onOffscreen?: () => void;
}

function play(video: HTMLVideoElement) {
  // The browser may block autoplay, or scrolling may interrupt a pending play.
  void video.play().catch(() => {});
}

export function useViewportVideo(player: RefObject<HTMLVideoElement | null>, { src, autoPlay, suspended, onOffscreen }: Options) {
  const choice = useRef<{ src: string; play: boolean } | null>(null);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    if (choice.current?.src !== src) choice.current = null;
    if (suspended) {
      video.pause();
      return;
    }
    if (typeof IntersectionObserver === 'undefined') return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = 0;

    const sync = () => {
      if (visible < .15 || document.hidden) {
        if (choice.current?.play && !video.paused) choice.current = null;
        video.pause();
        onOffscreen?.();
        return;
      }
      if (!autoPlay || choice.current) return;
      if (motion.matches) video.pause();
      else if (visible >= .35 && video.paused) play(video);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting ? entry.intersectionRatio : 0;
      sync();
    }, { threshold: [0, .15, .35] });
    observer.observe(video);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [player, src, autoPlay, suspended, onOffscreen]);

  return () => {
    const video = player.current;
    if (!video || suspended) return;
    choice.current = { src, play: video.paused };
    if (video.paused) play(video);
    else video.pause();
  };
}
