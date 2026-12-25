'use client';

import { useRef, useEffect, type ReactNode } from 'react';
import { playProduct } from './product-playback';
import './editorial-video.css';

interface Props {
  src: string;
  poster: string;
  label: string;
  zh: boolean;
  width?: number;
  height?: number;
  className?: string;
  source?: { href: string; label: string };
  children?: ReactNode;
}

export function EditorialVideo({src, poster, label, width, height, className, source, children}: Props) {
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, stop: (() => void) | undefined;
    function sync() {
      if (visible && !document.hidden && !motion.matches) {
        stop ??= playProduct(video, src);
      } else {
        stop?.();
        stop = undefined;
      }
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
      motion.removeEventListener('change', sync);
      stop?.();
    };
  }, [src]);

  return <>
    <img className={className} data-film-cover src={poster} width={width} height={height} alt={label} loading="lazy"/>
    <video data-product-loop ref={player} className={className} width={width} height={height}
      muted loop playsInline preload="none" aria-hidden="true" disablePictureInPicture disableRemotePlayback>
      {children}
    </video>
    {source && <a className="editorial-video-source" href={source.href} aria-label={source.label}
      target="_blank" rel="noreferrer"/>}
  </>;
}

// Keep the original case player available to user-operated media outside these stories.
export function CaseFilm(props: Props) {
  return <div className="project-case-video"><EditorialVideo {...props}/></div>;
}
