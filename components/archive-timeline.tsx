'use client';

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { featuredArchivePhotos, type ArchiveItem } from '@/lib/visual-archive';
import { workStatementStyles } from '@/lib/work-gallery-layout';
import { ArchiveMasonry } from './archive-masonry';
import type { Language } from '@/lib/project-translations';
import type { SiteContent } from '@/lib/site-content';
import './archive-timeline.css';

const limit = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const touchAxis = (x: number, y: number) => Math.hypot(x, y) < 8 ? null : Math.abs(x) > Math.abs(y) * 1.15 ? 'x' : 'y';

export function ArchiveFocus({ item, index, total, zh, select, close, imageLabel, showOriginal = false }: {
  item: ArchiveItem; index: number; total: number; zh: boolean; select: (index: number) => void; close: () => void;
  imageLabel?: string; showOriginal?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{x: number; y: number; id: number} | null>(null);
  useLayoutEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);
  return <dialog ref={dialog} className="archive-focus" aria-label={zh ? '图片预览' : 'Image preview'}
    onClick={event => { if (event.target === event.currentTarget) close(); }}
    onCancel={e => { e.preventDefault(); close(); }} onKeyDown={e => {
      const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (delta) { e.preventDefault(); select(index + delta); }
    }}>
    <button className="archive-focus-close" type="button" autoFocus onClick={close}>{zh ? '关闭' : 'Close'}</button>
    <figure onPointerDown={e => {
      if (e.isPrimary && e.pointerType !== 'mouse') {
        start.current = {x:e.clientX, y:e.clientY, id:e.pointerId};
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }} onPointerCancel={() => { start.current = null; }} onPointerUp={e => {
      const down = start.current;
      start.current = null;
      if (!down || down.id !== e.pointerId) return;
      const distance = e.clientX - down.x;
      if (Math.abs(distance) > 36 && touchAxis(distance, e.clientY - down.y) === 'x') select(index - Math.sign(distance));
    }}>
      <img key={item.key} src={item.src} alt={imageLabel || item.description || (zh ? '档案图片 ' : 'Archive image ') + (index + 1)} draggable={false}/>
    </figure>
    <footer>
      <div className="archive-focus-notes">
        {item.description && <p>{item.description}</p>}
        {item.author && <span>{item.author}</span>}
        {/^https?:\/\//i.test(item.source) && <a href={item.source} target="_blank" rel="noreferrer">{zh ? '来源' : 'Source'}</a>}
        {item.tags && <small>{item.tags}</small>}
        {showOriginal && <a href={item.src} target="_blank" rel="noreferrer">{zh ? '查看原图' : 'View full image'}</a>}
      </div>
      <div className="archive-steps">
        <button disabled={index === 0} onClick={() => select(index-1)}>{zh ? '上一张' : 'Previous'}</button>
        <span aria-live="polite">{index+1} / {total}</span>
        <button disabled={index === total-1} onClick={() => select(index+1)}>{zh ? '下一张' : 'Next'}</button>
      </div>
    </footer>
  </dialog>;
}

export function SpatialArchive({ content, language }: { content: SiteContent; language: Language }) {
  const zh = language === 'zh';
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const items = useMemo(() => featuredArchivePhotos(content), [content]);
  const index = items.findIndex(item => item.key === selectedKey);
  const select = (at: number) => setSelectedKey(items[limit(at, 0, items.length - 1)]?.key ?? null);
  const title = { en: 'Things I find interesting.', zh: '一些我觉得有意思的东西。' };
  const { size, weight, leading, tracking } = workStatementStyles[language];
  return <main id="main" className="spatial-archive">
    <header className="spatial-archive-header">
      <h1 tabIndex={-1} style={{ fontSize: size, fontWeight: weight, lineHeight: leading, letterSpacing: tracking }}>{title[language]}</h1>
    </header>
    {!items.length ? <p className="spatial-archive-empty" role="status">{zh ? '暂无图片' : 'No images yet'}</p>
      : <ArchiveMasonry items={items} onOpen={select} label={i => (zh ? '查看图片 ' : 'View image ') + (i + 1)}/>}
    {items[index] && <ArchiveFocus item={items[index]} index={index} total={items.length} zh={zh}
      select={select} close={() => setSelectedKey(null)}/>}
  </main>;
}
