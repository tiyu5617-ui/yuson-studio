import type { ReactNode } from 'react';
import './case-album.css';

export function CaseAlbumIntro({ title, meta, lead, children }: {
  title: string;
  meta?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return <header className="case-album-intro">
    <div className="case-album-identity" data-case-title-group>
      <h1 id="case-title" tabIndex={-1}>{title}</h1>
      {meta && <p className="case-album-meta">{meta}</p>}
    </div>
    {lead && <div className="case-album-lead">{lead}</div>}
    {children && <div className="case-album-index">{children}</div>}
  </header>;
}
