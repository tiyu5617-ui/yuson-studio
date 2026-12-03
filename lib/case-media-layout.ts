import type { CSSProperties } from 'react';
import { galleryImageSize } from './gallery-media';
import { displaySource, type GalleryGroup } from './project-layouts';

type Frame = { fit?: 'cover' | 'contain'; position?: string };
type Row = { ratio: number; columns?: string; mobileRatio?: number; stack?: boolean; frames?: Frame[] };

// Art direction follows the actual compositions. Technical drawings and complete
// assemblies opt out of cropping; focal points apply only to presentation copies.
const rows: Record<string, Record<string, Row>> = {
  visoo: {
    'gallery-0': { ratio: 2, stack: true, mobileRatio: .96, frames: [{fit:'contain'},{fit:'contain'}] },
    'gallery-1': { ratio: 7/6, frames: [{fit:'contain'}] },
    'gallery-2': { ratio: 1.7, columns:'5fr 7fr', stack:true, mobileRatio:1, frames:[{position:'52% 43%'},{fit:'contain'}] },
    'gallery-3': { ratio: 2, frames: [{fit:'contain'},{fit:'contain'}] },
    'gallery-4': { ratio: 2, frames: [{position:'55% 52%'},{fit:'contain'}] },
    'gallery-5': { ratio: 2, columns:'7fr 5fr', stack:true, mobileRatio:1, frames:[{fit:'contain'},{position:'50% 57%'}] },
    'gallery-6': { ratio: 1.65, stack:true, mobileRatio:.58, frames:[{fit:'contain'},{fit:'contain'},{fit:'contain'}] },
    'gallery-7': { ratio: 3/2, frames:[{position:'50% 58%'}] },
  },
  'eufy-c15': {
    'gallery-0': { ratio: 1.6, stack:true, mobileRatio:.8, frames:[{position:'50% 56%'},{position:'50% 57%'}] },
    'gallery-1': { ratio: 2.6, columns:'4fr 8fr', stack:true, mobileRatio:1, frames:[{fit:'contain'},{fit:'contain'}] },
    'gallery-2': { ratio: 4/3, frames:[{position:'50% 55%'}] },
    'gallery-3': { ratio: 1.6, frames:[{position:'50% 64%'},{position:'50% 59%'}] },
    'gallery-4': { ratio: 1.6, frames:[{position:'50% 58%'},{position:'50% 58%'}] },
    'gallery-5': { ratio: 1.5, stack:true, mobileRatio:.75, frames:[{fit:'contain'},{fit:'contain'}] },
    'gallery-6': { ratio: 2.25, stack:true, mobileRatio:.75, frames:[{fit:'contain'},{fit:'contain'},{fit:'contain'}] },
    'mowing-paths': { ratio: 1664/560, frames:[{fit:'contain'}] },
    'garden-context': { ratio: 2400/808, frames:[{fit:'contain'}] },
    'prototype-0': { ratio: 20/9, mobileRatio:10/9, frames:[{position:'50% 60%'},{position:'50% 57%'},{position:'50% 64%'},{position:'50% 45%'}] },
  },
  moca: {
    'system-0': { ratio: 1.5, stack:true, mobileRatio:.75, frames:[{fit:'contain'},{fit:'contain'}] },
    'wearable-0': { ratio: 3/2, frames:[{position:'51% 46%'}] },
    'wearable-1': { ratio: 2.25, columns:'8fr 4fr', stack:true, mobileRatio:1, frames:[{fit:'contain'},{position:'50% 54%'}] },
    'wearable-2': { ratio: 3/2, frames:[{fit:'contain'}] },
    'attachment-0': { ratio: 1080/600, frames:[{fit:'contain'}] },
    'sensor-0': { ratio: 4/3, frames:[{fit:'contain'}] },
    'sensor-1': { ratio: 1.5, stack:true, mobileRatio:.75, frames:[{fit:'contain'},{fit:'contain'}] },
    'charging-0': { ratio: 1.7, columns:'7fr 5fr', stack:true, mobileRatio:1, frames:[{fit:'contain'},{fit:'contain'}] },
    'application-0': { ratio: 2560/1429, frames:[{fit:'contain'}] },
    'closing-0': { ratio: 16/9, frames:[{fit:'contain'}] },
  },
  hyperpet: {
    'gallery-0': { ratio: 1.6, stack:true, mobileRatio:.8, frames:[{position:'50% 63%'},{position:'50% 63%'}] },
    'gallery-1': { ratio: 2, frames:[{position:'56% 68%'},{position:'56% 68%'}] },
    'gallery-2': { ratio: 1.6, stack:true, mobileRatio:.8, frames:[{position:'50% 64%'},{fit:'contain'}] },
    'gallery-3': { ratio: 2, stack:true, mobileRatio:1, frames:[{position:'50% 68%'},{position:'50% 82%'}] },
  },
  qinliy: {
    'gallery-0': { ratio: 1463/600, frames:[{fit:'contain'}] },
    'gallery-1': { ratio: 2800/2014, frames:[{fit:'contain'}] },
    'gallery-2': { ratio: 2.4, columns:'7fr 5fr', stack:true, mobileRatio:1, frames:[{position:'56% 50%'},{position:'50% 55%'}] },
    'gallery-3': { ratio: 2, stack:true, mobileRatio:2/3, frames:[{fit:'contain'},{fit:'contain'},{fit:'contain'}] },
  },
  'mova-fresh-20': {
    'gallery-0': { ratio: 1.25, stack:true, mobileRatio:.6, frames:[{fit:'contain'},{fit:'contain'}] },
    'gallery-1': { ratio: 2400/985, frames:[{fit:'contain'}] },
    'gallery-2': { ratio: 2400/1493, frames:[{fit:'contain'}] },
    'gallery-3': { ratio: 2.25, columns:'5fr 7fr', stack:true, mobileRatio:1, frames:[{fit:'contain'},{position:'50% 48%'}] },
    'gallery-4': { ratio: 2.2, columns:'7fr 5fr', stack:true, mobileRatio:1, frames:[{position:'50% 53%'},{position:'50% 53%'}] },
    'gallery-5': { ratio: 2, stack:true, mobileRatio:1, frames:[{position:'50% 48%'},{position:'50% 48%'}] },
    'gallery-6': { ratio: 2400/1434, frames:[{fit:'contain'}] },
  },
};

export function caseMediaLayout(project: string, chapter: string, group: GalleryGroup) {
  const row = rows[project]?.[chapter] ?? {ratio:group.images.length>1?2:3/2};
  const count = group.images.length;
  return {
    style: {'--row-ratio':row.ratio, '--row-columns':row.columns??`repeat(${Math.min(3,count)},minmax(0,1fr))`, '--mobile-frame-ratio':row.mobileRatio??1, '--row-count':count===4?2:1} as CSSProperties,
    stack: row.stack,
    frames: group.images.map((src,i)=>({src:displaySource(src),size:galleryImageSize(displaySource(src)),fit:row.frames?.[i]?.fit??'cover',position:row.frames?.[i]?.position??'50% 50%'})),
  };
}

export function caseHeroLayout(project: string, src: string): CSSProperties {
  const size=galleryImageSize(src);
  return {'--hero-ratio':project==='racing-x'?4/3:size?size[0]/size[1]:16/9,'--hero-position':project==='racing-x'?'50% 75%':'50% 50%'} as CSSProperties;
}
