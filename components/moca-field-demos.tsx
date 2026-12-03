"use client";
import { IconLink } from '@/components/icon-link';
import { ExternalLink } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Language } from '@/lib/project-translations';

export const mocaNewsSource = 'https://www.jfdaily.com/sgh/detail?id=4045762';
const clips = [
  { id: 'wearable-demo', en: 'Wearable demonstration and screen motion', zh: '真人穿戴与屏幕动作演示' },
  { id: 'digital-motion', en: 'Digital model motion', zh: '数字模型动作片段' },
  { id: 'robot-performance', en: 'Robot performance footage', zh: '机器人动作展示片段' },
] as const;

/** Original news GIFs play only on request; posters prevent unsolicited motion. */
export function MocaFieldDemos({ language, clipIds }: { language: Language; clipIds?: readonly (typeof clips)[number]['id'][] }) {
  const zh = language === 'zh';
  const visibleClips = clipIds ? clips.filter(clip => clipIds.includes(clip.id)) : clips;
  const [active, setActive] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) setActive(null); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  useEffect(() => {
    if (!active) return;
    const figure = host.current?.querySelector(`[data-clip="${active}"]`);
    if (!figure) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting)) setActive(null);
    });
    observer.observe(figure);
    return () => observer.disconnect();
  }, [active]);

  return <div className="moca-field-demos" ref={host}>
    {!clipIds && <div className="moca-field-heading">
      <h3>{zh ? '使用演示' : 'In use'}</h3>
      <IconLink href={mocaNewsSource} label={zh ? '素材来源 / 上观新闻' : 'Footage / Shangguan News'} icon={ExternalLink}/>
    </div>}
    <div className="moca-motion-grid">
      {visibleClips.map(clip => {
        const title = zh ? clip.zh : clip.en;
        const playing = active === clip.id;
        const failed = unavailable.includes(clip.id);
        return <figure className="moca-motion-clip" data-clip={clip.id} key={clip.id}>
          <div className="moca-motion-preview">
            <img key={playing ? 'motion' : 'poster'} src={`/projects/moca/${clip.id}${playing ? '.gif' : '-poster.webp'}`} alt={title} width={426} height={240} loading="lazy" decoding="async" onError={() => { if (playing) { setUnavailable(items => [...items, clip.id]); setActive(null); } }}/>
          </div>
          <figcaption>
            <span>{title}</span>
            {!failed ? <button type="button" aria-pressed={playing} aria-label={`${zh ? (playing ? '暂停' : '播放') : (playing ? 'Pause' : 'Play')}: ${title}`} onClick={() => setActive(playing ? null : clip.id)}>{playing ? <Pause aria-hidden="true"/> : <Play aria-hidden="true"/>}{zh ? (playing ? '暂停' : '播放片段') : (playing ? 'Pause' : 'Play clip')}</button> : <IconLink href={mocaNewsSource} label={zh ? '查看原文' : 'View source'} icon={ExternalLink}/>}
          </figcaption>
        </figure>;
      })}
    </div>
  </div>;
}
