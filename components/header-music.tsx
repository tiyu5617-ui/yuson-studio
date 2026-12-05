"use client";

import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '@/lib/project-translations';

const tracks = [
  { src: '/media/music/soft-focus.wav', zh: '柔焦', en: 'Soft Focus' },
  { src: '/media/music/still-air.wav', zh: '静气', en: 'Still Air' },
  { src: '/media/music/afterlight.wav', zh: '余光', en: 'Afterlight' },
];

export function HeaderMusic({ language, menuHost }: { language: Language; menuHost?: HTMLElement | null }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = language === 'zh';
  const track = tracks[index];
  const toggleLabel = playing ? (zh ? '暂停音乐' : 'Pause music') : (zh ? '播放音乐' : 'Play music');

  function play(player: HTMLAudioElement) {
    setFailed(false);
    void player.play().catch(error => {
      // Changing tracks or pausing can interrupt a pending request.
      if (error.name !== 'AbortError') setFailed(true);
    });
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    if (!player.getAttribute('src') || player.error) player.src = track.src;
    play(player);
  }

  function step(direction: -1 | 1, resume = false) {
    const player = audio.current;
    if (!player) return;
    const continuePlaying = resume || !player.paused;
    const nextIndex = (index + direction + tracks.length) % tracks.length;
    setIndex(nextIndex);
    setFailed(false);
    player.src = tracks[nextIndex].src;
    if (continuePlaying) play(player);
  }

  const groupLabel = zh ? '音乐播放器' : 'Music player';
  const playButton = <button type="button" className="reference-music-dial" onClick={toggle}
    aria-label={toggleLabel} title={`${toggleLabel} · ${track[language]}`}>
    {playing ? <Pause aria-hidden="true"/> : <Play aria-hidden="true"/>}
  </button>;
  const previousButton = <button type="button" aria-label={zh ? '上一首' : 'Previous track'} onClick={() => step(-1)}><SkipBack aria-hidden="true"/></button>;
  const nextButton = <button type="button" aria-label={zh ? '下一首' : 'Next track'} onClick={() => step(1)}><SkipForward aria-hidden="true"/></button>;
  const trackStatus = <span className="reference-visually-hidden" role="status">{failed ? (zh ? '音乐暂时无法播放' : 'Music is unavailable') : track[language]}</span>;

  return <>
    <div className="reference-music" role="group" aria-label={groupLabel}>
      <audio ref={audio} preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => step(1, true)} onError={() => { setFailed(true); setPlaying(false); }}/>
      {playButton}
      <div className="reference-music-skip">{previousButton}{nextButton}</div>
      {trackStatus}
    </div>
    {menuHost && createPortal(<div className="reference-music" role="group" aria-label={groupLabel}>
      {previousButton}{playButton}{nextButton}{trackStatus}
    </div>, menuHost)}
  </>;
}
