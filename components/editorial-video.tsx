'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { useViewportVideo } from './use-viewport-video';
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

export function EditorialVideo({ src, poster, label, zh, width, height, className, source, children }: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const toggle = useViewportVideo(player, { src, autoPlay: true, suspended: failed });
  const action = playing ? (zh ? '暂停' : 'Pause') : (zh ? '播放' : 'Play');

  return <>
    <video ref={player} src={src} poster={poster} width={width} height={height} className={className}
      aria-label={label} muted loop playsInline preload="none" disablePictureInPicture
      onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)}
      onPlay={() => setPlaying(true)} onPause={() => { setWaiting(false); setPlaying(false); }} onError={() => setFailed(true)}>
      {children}
    </video>
    {source && <a className="editorial-video-source" href={source.href} aria-label={source.label}
      target="_blank" rel="noreferrer"/>}
    {waiting && playing && !failed && <span className="editorial-video-status is-buffering" role="status">{zh ? "加载中…" : "Loading…"}</span>}
    {failed ? <span className="editorial-video-status" role="status">
      {zh ? '视频暂不可用' : 'Video unavailable'}
    </span> : <button type="button" className="editorial-video-toggle" onClick={toggle}
      aria-label={`${action} · ${label}`} title={action}>
      {playing ? <Pause aria-hidden="true"/> : <Play aria-hidden="true"/>}
    </button>}
  </>;
}
