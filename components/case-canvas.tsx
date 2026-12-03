"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Maximize } from 'lucide-react';
import { layoutCaseCanvas, type CaseCanvasNode, type CaseCanvasSection } from '@/lib/case-canvas-layout';
import { cameraForBounds, centerCamera, centerOf, mapProjection, screenToWorld, visibleWorld, type Point, type Rect, type Size, type View } from '@/lib/work-canvas-geometry';
import { CaseVideo } from './case-video';
import { useCaseCanvasCamera } from './case-canvas-camera';
import { follow, type Navigate } from './reference-chrome';
import './case-canvas.css';

type Props = {
  title: string;
  category: string;
  year: string;
  zh: boolean;
  sections: readonly CaseCanvasSection<CaseCanvasNode>[];
  hidden: boolean;
  suspended: boolean;
  go: Navigate;
  onRead: () => void;
  onExpand: (button: HTMLButtonElement, src: string, alt: string, animate: boolean) => void;
};

const miniSize = { width: 244, height: 106 };
const compactWidth = 760;

function caseRegion({ width, height }: Size): Rect {
  const inset = width <= compactWidth ? 16 : 38;
  const sidebar = width >= 1024 && height >= 595 ? 270 : 0;
  const top = width <= compactWidth ? 196 : 188;
  return { x: inset, y: top, width: Math.max(1, width - inset * 2 - sidebar), height: Math.max(1, height - top - 76) };
}

function NearVideo({ video, surface, label, zh, suspended }: {
  video: NonNullable<CaseCanvasNode['video']>;
  surface: RefObject<HTMLDivElement | null>;
  label: string;
  zh: boolean;
  suspended: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready || suspended || !frame.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setReady(true);
      observer.disconnect();
    }, { root: surface.current, rootMargin: '130px' });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [ready, surface, suspended]);
  return <div ref={frame} className="case-map-film" style={{ aspectRatio: video.ratio }}>
    {ready && <CaseVideo src={video.src} poster={video.poster} label={label} zh={zh} suspended={suspended}/>}
  </div>;
}

export function CaseCanvas({ title, category, year, zh, sections, hidden, suspended, go, onRead, onExpand }: Props) {
  const surface = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const connections = useRef<SVGSVGElement>(null);
  const mapViewport = useRef<SVGRectElement>(null);
  const zoomText = useRef<HTMLOutputElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const indexToggle = useRef<HTMLButtonElement>(null);
  const overlays = useRef<{ element: HTMLElement; rectangle: DOMRect }[]>([]);
  const mapDrag = useRef<{ pointer: number; origin: Point; offset: Point; inside: boolean; moved: boolean } | null>(null);
  const [measured, setMeasured] = useState<ReadonlyMap<string, number>>(() => new Map());
  const [selected, setSelected] = useState<string>();
  const [currentSection, setCurrentSection] = useState(sections[0].id);
  const reportedSection = useRef(sections[0].id);
  const [indexOpen, setIndexOpen] = useState(false);
  const layout = useMemo(() => layoutCaseCanvas(sections, measured), [sections, measured]);
  const cover = layout.nodes[0];
  const projection = mapProjection(layout.bounds, miniSize);
  const t = (en: string, cn: string) => zh ? cn : en;

  function reportSection(sectionId: string) {
    if (reportedSection.current === sectionId) return;
    reportedSection.current = sectionId;
    setCurrentSection(sectionId);
  }

  function paint(view: View, size: Size) {
    if (hidden || !size.width) return;
    if (plane.current) plane.current.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
    if (connections.current) {
      const stroke = String(Math.max(1.2, .8 / view.zoom));
      if (connections.current.style.getPropertyValue('--case-map-edge-width') !== stroke) {
        connections.current.style.setProperty('--case-map-edge-width', stroke);
      }
    }
    if (zoomText.current) {
      const percentage = `${Math.round(view.zoom * 100)}%`;
      if (zoomText.current.textContent !== percentage) zoomText.current.textContent = percentage;
    }
    const visible = visibleWorld(view, size);
    const rectangle = mapViewport.current;
    if (rectangle) {
      rectangle.setAttribute('x', String(projection.x + visible.x * projection.zoom));
      rectangle.setAttribute('y', String(projection.y + visible.y * projection.zoom));
      rectangle.setAttribute('width', String(visible.width * projection.zoom));
      rectangle.setAttribute('height', String(visible.height * projection.zoom));
    }

    const intersects = (node: Rect, area: Rect) => node.x < area.x + area.width && node.x + node.width > area.x &&
      node.y < area.y + area.height && node.y + node.height > area.y;
    for (const { element, rectangle } of overlays.current) {
      const area = { ...screenToWorld(rectangle, view), width: rectangle.width / view.zoom, height: rectangle.height / view.zoom };
      const covered = rectangle.width > 0 && layout.nodes.some(node => intersects(node, area));
      if (element.hasAttribute('data-underlay') !== covered) element.toggleAttribute('data-underlay', covered);
    }

    const region = caseRegion(size);
    const selectedNode = selected && layout.nodes.find(node => node.id === selected);
    if (selectedNode && intersects(selectedNode, visible)) {
      reportSection(selectedNode.sectionId);
      return;
    }
    const focal = screenToWorld({ x: region.x + region.width * .4, y: region.y + region.height / 2 }, view);
    let nearest = sections[0].id;
    let closest = Infinity;
    for (const [sectionId, anchor] of layout.anchors) {
      const dx = Math.max(anchor.x - focal.x, focal.x - anchor.x - anchor.width, 0);
      const dy = Math.max(anchor.y - focal.y, focal.y - anchor.y - anchor.height, 0);
      const score = dx + dy * .11;
      if (score >= closest) continue;
      nearest = sectionId;
      closest = score;
    }
    reportSection(nearest);
  }

  const camera = useCaseCanvasCamera(surface, cover, hidden, paint);
  const { view, size } = camera;

  useLayoutEffect(() => {
    const element = plane.current;
    if (hidden || !element) return;
    const observer = new ResizeObserver(entries => {
      setMeasured(previous => {
        const next = new Map(previous);
        for (const { target } of entries) {
          const node = target as HTMLElement;
          if (node.dataset.caseNode && node.offsetHeight) next.set(node.dataset.caseNode, node.offsetHeight);
        }
        return next.size === previous.size && [...next].every(([id, height]) => previous.get(id) === height) ? previous : next;
      });
    });
    element.querySelectorAll('[data-case-node]').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [hidden, sections]);

  useLayoutEffect(() => {
    if (hidden || !shell.current) return;
    const root = shell.current;
    const layers = [...root.querySelectorAll<HTMLElement>('[data-case-overlay]')];
    const measure = () => { overlays.current = layers.map(element => ({ element, rectangle: element.getBoundingClientRect() })); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    layers.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [hidden, indexOpen, zh]);

  useLayoutEffect(() => {
    paint(view.current, size.current);
  });

  function locate(node: (typeof layout.nodes)[number]) {
    setSelected(node.id);
    reportSection(node.sectionId);
    camera.moveTo(cameraForBounds(node, caseRegion(size.current), 1.13));
  }

  function chooseSection(id: string) {
    const anchor = layout.anchors.get(id);
    if (!anchor) return;
    setIndexOpen(false);
    locate(anchor);
    if (indexOpen) indexToggle.current?.focus({ preventScroll: true });
  }

  function mapPoint(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return screenToWorld({
      x: (event.clientX - rect.left) * miniSize.width / rect.width,
      y: (event.clientY - rect.top) * miniSize.height / rect.height,
    }, projection);
  }

  function centerOnMap(world: Point, smooth: boolean) {
    camera.moveTo(centerCamera(world, centerOf({ x: 0, y: 0, ...size.current }), view.current.zoom), smooth);
  }

  function mapDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || mapDrag.current) return;
    const point = mapPoint(event);
    const visible = visibleWorld(view.current, size.current);
    const center = centerOf(visible);
    const inside = point.x >= visible.x && point.x <= visible.x + visible.width &&
      point.y >= visible.y && point.y <= visible.y + visible.height;
    const offset = inside ? { x: center.x - point.x, y: center.y - point.y } : { x: 0, y: 0 };
    mapDrag.current = { pointer: event.pointerId, origin: { x: event.clientX, y: event.clientY }, offset, inside, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!inside) centerOnMap(point, true);
  }

  function mapMove(event: PointerEvent<SVGSVGElement>) {
    const drag = mapDrag.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.origin.x, event.clientY - drag.origin.y) < 3) return;
    drag.moved = true;
    const point = mapPoint(event);
    centerOnMap({ x: point.x + drag.offset.x, y: point.y + drag.offset.y }, false);
  }

  function endMapDrag(event: PointerEvent<SVGSVGElement>) {
    const drag = mapDrag.current;
    if (drag?.pointer !== event.pointerId) return;
    mapDrag.current = null;
    if (event.type === 'pointerup' && drag.inside && !drag.moved) centerOnMap(mapPoint(event), true);
  }

  const zoomStep = (factor: number) => camera.zoomTo(view.current.zoom * factor);
  const fit = () => {
    setSelected(undefined);
    camera.moveTo(cameraForBounds(layout.bounds, caseRegion(size.current), 1));
  };
  const reset = () => {
    setSelected(undefined);
    setIndexOpen(false);
    camera.reset();
  };
  const panKeys = (key: string) => {
    const current = view.current;
    const delta = key === 'ArrowLeft' ? [100, 0] : key === 'ArrowRight' ? [-100, 0] :
      key === 'ArrowUp' ? [0, 100] : key === 'ArrowDown' ? [0, -100] : null;
    if (!delta) return false;
    camera.moveTo({ ...current, x: current.x + delta[0], y: current.y + delta[1] }, false);
    return true;
  };

  return <div className="case-map" ref={shell} hidden={hidden}>
    <div className="case-map-surface" ref={surface} tabIndex={0} role="region"
      aria-label={t('Case study canvas', '项目案例画布')}
      onPointerDown={camera.onPointerDown} onPointerMove={camera.onPointerMove}
      onPointerUp={camera.endPointer} onPointerCancel={camera.endPointer} onLostPointerCapture={camera.endPointer}
      onClickCapture={event => {
        if (event.detail && camera.suppressClick.current) {
          camera.suppressClick.current = false;
          event.stopPropagation();
          event.preventDefault();
        }
      }}
      onClick={event => {
        if (!(event.target as Element).closest('[data-case-node]')) setSelected(undefined);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && selected) {
          event.preventDefault();
          setSelected(undefined);
        }
        if (event.currentTarget === event.target && panKeys(event.key)) event.preventDefault();
      }}>
      <div className="case-map-plane" ref={plane} onPlayCapture={event => {
        plane.current?.querySelectorAll('video').forEach(video => { if (video !== event.target) video.pause(); });
      }}>
        <svg className="case-map-connections" ref={connections} aria-hidden="true">
          {layout.edges.map(edge => <g key={edge.target} data-branch={edge.branch}
            data-selected={selected === edge.source || selected === edge.target}>
            <path d={edge.path}/>
            <circle cx={edge.from.x} cy={edge.from.y} r="2.7"/>
            <circle cx={edge.to.x} cy={edge.to.y} r="2.7"/>
          </g>)}
        </svg>
        {layout.nodes.map(node => <article key={node.id} className="case-map-node" data-case-node={node.id}
          data-kind={node.kind} data-selected={selected === node.id}
          style={{ left: node.x, top: node.y, width: node.width }} tabIndex={0}
          aria-labelledby={`case-node-${node.id}`}
          onFocus={event => {
            if (!(event.target as Element).matches(':focus-visible')) return;
            const region = caseRegion(size.current);
            const { x, y, zoom } = view.current;
            if (node.x * zoom + x < region.x - 4 || node.x * zoom + x + node.width * zoom > region.x + region.width + 4 ||
              node.y * zoom + y < region.y - 4 || node.y * zoom + y + node.height * zoom > region.y + region.height + 4) locate(node);
          }}
          onClick={() => { setSelected(node.id); reportSection(node.sectionId); }}
          onDoubleClick={event => { if (!(event.target as Element).closest('a,button,video,input')) locate(node); }}
          onKeyDown={event => {
            if (event.target === event.currentTarget && event.key === 'Enter') {
              event.preventDefault();
              locate(node);
            }
          }}>
          <header className="case-map-node-heading">
            <h2 id={`case-node-${node.id}`}>{node.title}</h2>
            {node.image && <button type="button" className="case-map-expand"
              aria-label={`${t('View full image', '放大查看')} · ${node.image.alt}`}
              onClick={event => onExpand(event.currentTarget, node.image!.src, node.image!.alt, event.detail !== 0)}>
              <Maximize aria-hidden="true"/>
            </button>}
          </header>
          {node.image && <img className="case-map-node-image" src={node.image.src} alt={node.image.alt}
            style={{ aspectRatio: node.image.ratio }} draggable={false} decoding="async"
            loading={node === cover ? 'eager' : 'lazy'} fetchPriority={node === cover ? 'high' : undefined}/>}
          {node.video && <NearVideo video={node.video} surface={surface} label={node.title} zh={zh} suspended={hidden || suspended}/>}
          {(node.meta || node.copy?.length || node.facts?.length || node.links?.length) ? <div className="case-map-copy">
            {node.meta && <p className="case-map-node-meta">{node.meta}</p>}
            {node.copy?.map(paragraph => <p key={paragraph} lang={node.copyLanguage}>{paragraph}</p>)}
            {node.facts && <dl>{node.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
            {node.links && <div className="case-map-links">{node.links.map(({ url, label }) =>
              url.startsWith('/') ? <a key={url} href={url} onClick={event => follow(event, url, go)}>{label}</a>
                : <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>)}</div>}
          </div> : null}
        </article>)}
      </div>
    </div>

    <header className="case-map-identity" data-case-overlay="">
      <p>{t('Work / Case study', '作品 / 项目案例')}</p>
      <h1 id={hidden ? undefined : 'case-title'} tabIndex={-1}>{title}</h1>
      <p>{[category, year].filter(Boolean).join(' · ')}</p>
    </header>
    <a className="case-map-back" data-case-overlay="" href="/cases" onClick={event => follow(event, '/cases', go)}>{t('Back to works', '返回作品')}</a>
    <button className="case-map-index-toggle" type="button" ref={indexToggle} data-case-overlay="" aria-expanded={indexOpen} aria-controls="case-map-side"
      onClick={() => setIndexOpen(open => !open)}>{indexOpen ? t('Close index', '关闭索引') : t('Case index', '案例索引')}</button>
    <div className="case-map-side" id="case-map-side" data-open={indexOpen} onKeyDown={event => {
      if (event.key !== 'Escape' || !indexOpen) return;
      event.preventDefault();
      setIndexOpen(false);
      indexToggle.current?.focus({ preventScroll: true });
    }}>
      <nav className="case-map-index" data-case-overlay="" aria-labelledby="case-map-index-title">
        <h2 id="case-map-index-title">{t('Case index', '案例索引')}</h2>
        <ol>{sections.map((section, index) => <li key={section.id}>
          <button type="button" aria-current={currentSection === section.id ? 'location' : undefined} onClick={() => chooseSection(section.id)}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{section.title}
          </button>
        </li>)}</ol>
      </nav>
      <div className="case-map-overview" data-case-overlay="">
        <h2>{t('Canvas overview', '画布概览')}</h2>
        <svg className="case-map-minimap" viewBox={`0 0 ${miniSize.width} ${miniSize.height}`} role="group"
          tabIndex={0} aria-label={t('Canvas overview. Use arrow keys to pan.', '画布概览。可用方向键平移。')}
          onPointerDown={mapDown} onPointerMove={mapMove} onPointerUp={endMapDrag}
          onPointerCancel={endMapDrag} onLostPointerCapture={endMapDrag}
          onKeyDown={event => { if (panKeys(event.key)) event.preventDefault(); }}>
          <g transform={`translate(${projection.x} ${projection.y}) scale(${projection.zoom})`} aria-hidden="true">
            {layout.edges.map(edge => <path key={edge.target} d={edge.path} data-branch={edge.branch}/>)}
            {layout.nodes.map(node => <rect key={node.id} x={node.x} y={node.y} width={node.width} height={node.height}
              data-map-node="" data-selected={selected === node.id}/>)}
          </g>
          <rect ref={mapViewport} className="case-map-minimap-viewport" aria-hidden="true"/>
        </svg>
      </div>
    </div>
    <div className="case-map-toolbar" role="group" aria-label={t('Canvas tools', '画布工具')}>
      <button type="button" className="case-map-zoom" onClick={() => zoomStep(1 / 1.22)} aria-label={t('Zoom out', '缩小')}>−</button>
      <output ref={zoomText} aria-live="off" aria-label={t('Zoom percentage', '缩放比例')}>100%</output>
      <button type="button" className="case-map-zoom" onClick={() => zoomStep(1.22)} aria-label={t('Zoom in', '放大')}>+</button>
      <button type="button" onClick={fit}>{t('Fit view', '适应视图')}</button>
      <button type="button" onClick={reset}>{t('Reset', '重置')}</button>
      <button type="button" onClick={onRead}>{t('Reading view', '阅读模式')}</button>
    </div>
  </div>;
}
