"use client";
import { IconLink } from '@/components/icon-link';
import { ExternalLink } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { GalleryGroup } from '@/lib/project-layouts';
import type { Language } from '@/lib/project-translations';
import './c15-context-media.css';

export const c15OfficialSource = 'https://www.eufy.com/eu-en/eufy-c15-robotic-lawn-mower';

const contextImages: GalleryGroup[] = [
  {
    layout: 'single',
    images: ['/projects/c15/official-mowing-paths.webp'],
    label: ['Mowing paths / eufy official visual', '割草路径 / eufy 官方图像'],
  },
  {
    layout: 'single',
    images: ['/projects/c15/official-garden-context.webp'],
    label: ['Garden context / eufy official visual', '庭院场景 / eufy 官方图像'],
  },
];

/** Supporting product context, separate from the designer's original render gallery. */
export function C15ContextMedia({ language, renderGallery }: {
  language: Language;
  renderGallery: (groups: GalleryGroup[], prefix: string) => ReactNode;
}) {
  const zh = language === 'zh';
  const [failed, setFailed] = useState(false);
  return <section id="product-context" className="c15-context" aria-labelledby="c15-context-title">
    <header className="c15-context-heading">
      <h2 id="c15-context-title">{zh ? '使用场景' : 'Product in context'}</h2>
      <IconLink href={c15OfficialSource} label={zh ? '素材来源 / eufy 官网' : 'Media source / eufy'} icon={ExternalLink}/>
    </header>
    <figure className="c15-context-film">
      {!failed ? <video src="/projects/c15/official-use.mp4" controls playsInline preload="metadata" aria-label={zh ? 'eufy C15 官方演示短片' : 'eufy C15 official demonstration clip'} onError={() => setFailed(true)}/> : <p><IconLink href={c15OfficialSource} label={zh ? '在 eufy 官网观看' : 'Watch on eufy'} icon={ExternalLink}/></p>}
      <figcaption>{zh ? '官方演示短片 / eufy · 约 5 秒' : 'Official demonstration / eufy · approx. 5 seconds'}</figcaption>
    </figure>
    {renderGallery(contextImages, 'c15-official')}
  </section>;
}
