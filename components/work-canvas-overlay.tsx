import type { KeyboardEventHandler, PointerEventHandler, Ref } from 'react';
import type { Navigate } from './reference-chrome';
import { WorkProjectUpdates } from './work-project-updates';

type IndexProject = { id: string; title: string; year: string; yearNote?: string };

export function WorkCanvasOverlay({ zh, entries, selected, open, onToggle, onLocate, onShowMap, go, indexRef, updatesRef, mapRef, toggleRef,
  onMapDown, onMapMove, onMapEnd, onMapCancel, onMapKey }: {
  zh: boolean;
  entries: IndexProject[];
  selected: string | null;
  open: boolean;
  onToggle: () => void;
  onLocate: (id: string) => void;
  onShowMap: () => void;
  go: Navigate;
  indexRef: Ref<HTMLElement>;
  updatesRef: Ref<HTMLElement>;
  mapRef: Ref<HTMLCanvasElement>;
  toggleRef: Ref<HTMLButtonElement>;
  onMapDown: PointerEventHandler<HTMLCanvasElement>;
  onMapMove: PointerEventHandler<HTMLCanvasElement>;
  onMapEnd: PointerEventHandler<HTMLCanvasElement>;
  onMapCancel: PointerEventHandler<HTMLCanvasElement>;
  onMapKey: KeyboardEventHandler<HTMLCanvasElement>;
}) {
  const years = entries.flatMap(entry => entry.year.match(/\b\d{4}\b/g) ?? []).sort();
  const first = years[0], last = years.at(-1);
  const range = first && (first === last ? first : `${first}–${last}`);
  const indexLabel = zh ? '作品索引' : 'Project index';
  const overviewLabel = zh ? '画布概览' : 'Canvas overview';
  const number = String(entries.length).padStart(2, '0');

  return <aside className="work-canvas-overlay" data-open={open || undefined}>
    <button ref={toggleRef} className="work-index-toggle" type="button" aria-expanded={open}
      aria-controls="work-canvas-overlay-content" onClick={onToggle}>{zh ? indexLabel : 'Index'}</button>
    <div id="work-canvas-overlay-content" className="work-overlay-content">
      <nav className="work-project-index" ref={indexRef} aria-labelledby="work-project-index-label" data-selection={Boolean(selected)}>
        <div className="work-index-intro">
          <div className="work-index-intro-heading">
            <h2 id="work-project-index-label">{indexLabel}</h2>
            <button className="work-index-show-map" type="button" onClick={onShowMap}>{overviewLabel}</button>
          </div>
          <p className="work-index-title">{zh ? '精选作品' : 'Selected works.'}</p>
          <p>{zh ? '工业设计' : 'Industrial design'}{range && <> / <span className="work-index-number">{range}</span></>}</p>
          <p>{zh ? '共' : ''}<span className="work-index-number">{zh ? entries.length : number}</span>
            {zh ? '个项目' : entries.length === 1 ? ' Project' : ' Projects'}</p>
        </div>
        <ol>
          {entries.map(({ id, title, year, yearNote }, index) => <li key={id}>
            <button type="button" aria-pressed={selected === id} onClick={() => onLocate(id)}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>{title}</span>
              <span title={yearNote}>{year}</span>
            </button>
          </li>)}
        </ol>
      </nav>
      <WorkProjectUpdates zh={zh} projectIds={entries.map(entry => entry.id)} go={go} sectionRef={updatesRef}/>
      <section className="work-canvas-overview" aria-labelledby="work-canvas-overview-label">
        <h2 id="work-canvas-overview-label">{overviewLabel}</h2>
        <p id="work-canvas-map-help" className="work-canvas-sr">{zh
          ? '点击定位，拖动画框或按方向键平移。'
          : 'Click to center the canvas. Drag the viewport or use the arrow keys to pan.'}</p>
        <canvas className="work-canvas-map" ref={mapRef} tabIndex={0} role="region" aria-label={overviewLabel}
          aria-describedby="work-canvas-map-help" onPointerDown={onMapDown} onPointerMove={onMapMove}
          onPointerUp={onMapEnd} onPointerCancel={onMapCancel} onLostPointerCapture={onMapCancel} onKeyDown={onMapKey}/>
      </section>
    </div>
  </aside>;
}
