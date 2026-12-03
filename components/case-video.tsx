"use client";

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import './case-video.css';

type Props = {
  src: string;
  poster?: string;
  label: string;
  zh: boolean;
  suspended: boolean;
  preload?: 'none' | 'metadata';
};

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  return `${minutes}:${String(whole % 60).padStart(2, '0')}`;
}

export function CaseVideo({ src, poster, label, zh, suspended, preload = 'none' }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<FullscreenVideo>(null);
  const picturePointer = useRef('');
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [touchControls, setTouchControls] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    const video = player.current;
    if (!video || failed) return;
    if (suspended) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        video.pause();
        setTouchControls(false);
      }
    }, { threshold: .35 });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [src, suspended, failed]);

  useEffect(() => {
    setCanFullscreen(Boolean(document.fullscreenEnabled || player.current?.webkitEnterFullscreen));
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === frame.current && frame.current !== null);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const togglePlayback = () => {
    const video = player.current;
    if (!video || suspended) return;
    if (video.paused) {
      void video.play().catch(() => {
        if (video.error) setFailed(true);
      });
    } else video.pause();
  };

  const clickPicture = () => {
    const touch = picturePointer.current === 'touch';
    picturePointer.current = '';
    if (touch) {
      setTouchControls(show => !show);
      if (started) return;
    }
    togglePlayback();
  };

  const toggleFullscreen = async () => {
    const element = frame.current;
    if (!element) return;
    try {
      if (document.fullscreenElement === element) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await element.requestFullscreen();
      else player.current?.webkitEnterFullscreen?.();
    } catch {
      // The browser may decline fullscreen after the user switches tabs.
    }
  };

  const playLabel = playing ? (zh ? '暂停' : 'Pause') : (zh ? '播放' : 'Play');
  const muteLabel = muted ? (zh ? '取消静音' : 'Unmute') : (zh ? '静音' : 'Mute');
  const fullscreenLabel = fullscreen ? (zh ? '退出全屏' : 'Exit full screen') : (zh ? '全屏' : 'Full screen');
  const timeLabel = `${formatTime(time)} / ${formatTime(duration)}`;

  return <div ref={frame} className="project-case-video" data-started={started} data-touch-controls={touchControls}>
    {failed ? <>
      {poster && <img src={poster} alt={label} loading="lazy"/>}
      <p className="project-case-video-error" role="status">{zh ? '视频暂不可用' : 'Video unavailable'}</p>
    </> : <>
      <video ref={player} src={src} poster={poster} aria-label={label} preload={preload} playsInline
        onPointerDown={event => { picturePointer.current = event.pointerType; }}
        onClick={clickPicture}
        onPlay={() => { setPlaying(true); setStarted(true); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onDurationChange={event => {
          const value = event.currentTarget.duration;
          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
        onError={() => setFailed(true)}/>
      <div className="case-video-controls" role="group" aria-label={label} onPointerDown={event => {
        if (event.pointerType === 'touch') setTouchControls(true);
        if (event.pointerType === 'mouse') setTouchControls(false);
      }}>
        <button type="button" className="case-video-play" aria-label={playLabel} title={playLabel} onClick={togglePlayback}>
          {playing ? <Pause aria-hidden="true"/> : <Play aria-hidden="true"/>}
        </button>
        <input className="case-video-seek case-video-detail" type="range" min={0} max={duration || 1} step="0.01"
          value={Math.min(time, duration)} disabled={!duration}
          aria-label={zh ? '播放进度' : 'Playback position'} aria-valuetext={timeLabel}
          style={{ '--case-video-progress': duration ? `${100 * time / duration}%` : '0%' } as CSSProperties}
          onChange={event => {
            const value = event.currentTarget.valueAsNumber;
            if (player.current) player.current.currentTime = value;
            setTime(value);
          }}
          onKeyDown={event => {
            const video = player.current;
            if (!video || !duration || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
            event.preventDefault();
            const delta = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -5 : 5;
            const value = Math.max(0, Math.min(duration, video.currentTime + delta));
            video.currentTime = value;
            setTime(value);
          }}/>
        <span className="case-video-time case-video-detail" aria-hidden="true">{timeLabel}</span>
        <button type="button" className="case-video-detail" aria-label={muteLabel} title={muteLabel}
          onClick={() => { if (player.current) player.current.muted = !player.current.muted; }}>
          {muted ? <VolumeX aria-hidden="true"/> : <Volume2 aria-hidden="true"/>}
        </button>
        {canFullscreen && <button type="button" className="case-video-detail"
          aria-label={fullscreenLabel} title={fullscreenLabel} onClick={() => void toggleFullscreen()}>
          {fullscreen ? <Minimize aria-hidden="true"/> : <Maximize aria-hidden="true"/>}
        </button>}
      </div>
    </>}
  </div>;
}
