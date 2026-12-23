"use client";

import type { ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { CaseViewerWindow } from './case-viewer-window';
import { useCaseThumbnails, type CaseThumbnail } from './case-thumbnails';
import { PortfolioLanguage } from './reference-chrome';
import { ThemeSwatches } from './home-v5-navigation';
import { CaseSiteFooter } from './case-site-footer';
import './visoo-case-viewer.css';
import './case-reading.css';

export type CaseViewerDetails = {
  projectId: string;
  title: string;
  year: string;
  category: string;
  zh: boolean;
  onLanguage: (language: Language) => void;
  onClose: () => void;
  windowSource?: DOMRect | null;
};

export function CaseViewer({ projectId, title, year, category, zh, thumbnails, onLanguage, onClose, windowSource, children }: CaseViewerDetails & {
  thumbnails: readonly CaseThumbnail[];
  children: ReactNode;
}) {
  const { rail, index, current, jump, onIndexKey } = useCaseThumbnails(thumbnails);

  return <CaseViewerWindow projectId={projectId} title={title} zh={zh} source={windowSource} onClose={onClose} rail={rail}
    renderTitleBar={({ controls, startDrag, moveDrag, endDrag }) => <header className="case-viewer-band case-reader-band"
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <div className="case-window-title-group">
        {controls}
        <div className="case-viewer-identity">
          <h1 id="case-window-title" tabIndex={-1} title={year ? title + ' / ' + year : title}>
            {title}{year && <> <span>/ {year}</span></>}
          </h1>
          <p>{category}</p>
        </div>
      </div>
      <PortfolioLanguage language={zh ? 'zh' : 'en'} onLanguage={onLanguage}/>
      <ThemeSwatches language={zh ? 'zh' : 'en'} className="case-window-theme"/>
    </header>}>
    <div className="case-reader" data-unindexed={thumbnails.length === 0 || undefined}>
      {thumbnails.length > 0 && <nav ref={index} className="case-reader-index" aria-label={zh ? '案例缩略图' : 'Case study thumbnails'}>
        {thumbnails.map(({ id, src, label }, position) => <button key={id} type="button" aria-controls={id}
          aria-label={label} aria-current={position === current ? 'location' : undefined}
          tabIndex={position === current ? 0 : -1}
          onClick={() => jump(position)} onKeyDown={event => onIndexKey(event, position)}>
          <img src={withBasePath(src)} alt="" width={60} height={42} draggable={false} decoding="async"/>
        </button>)}
      </nav>}
      <div ref={rail} className="case-reader-scroll" data-case-reading-flow tabIndex={0}
        role="region" aria-label={zh ? '案例内容' : 'Case study content'}>
        <article className="case-reader-content">{children}</article>
        <CaseSiteFooter projectId={projectId} language={zh ? 'zh' : 'en'}/>
      </div>
    </div>
  </CaseViewerWindow>;
}
