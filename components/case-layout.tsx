import { Fragment, type ReactNode } from 'react';

export type CaseLayoutType = 'full' | 'aside' | 'pair' | 'feature';

export function CaseLayout({ layout, media, notes, side, emphasis, notesBelowMain = false }: {
  layout: CaseLayoutType;
  media: readonly ReactNode[];
  notes?: ReactNode;
  side?: 'start' | 'end';
  emphasis?: 'first' | 'second';
  notesBelowMain?: boolean;
}) {
  const copy = notes && <div className="case-layout-copy">{notes}</div>;
  return <div className="case-layout" data-layout={layout} data-side={side} data-emphasis={emphasis}>
    {layout === 'feature' ? <>
      <div className="case-layout-media">
        {media[0]}
        {notesBelowMain && copy}
      </div>
      <div className="case-layout-support">
        {media.slice(1).map((visual, index) => <Fragment key={index}>{visual}</Fragment>)}
        {!notesBelowMain && copy}
      </div>
    </> : <>
      {media.map((visual, index) => <div className="case-layout-media" key={index}>{visual}</div>)}
      {copy}
    </>}
  </div>;
}
