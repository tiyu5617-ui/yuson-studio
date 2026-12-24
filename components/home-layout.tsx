'use client';

import type { CSSProperties, DragEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from 'react';
import { freeBox, inDeviceOrder, layerLayout, type Device, type HomeDocument, type Item, type Layer, type Layout, type Locale } from '@/lib/home-layout';
import { resolveTypeStyle, typographyVariables, type Typography } from '@/lib/typography';
import { projects } from '@/lib/projects';
import { withBasePath } from '@/lib/base-path';
import { HomeProjectRail } from './home-project-rail';
import { HomeProjectStack } from './home-project-stack';
import { ProjectCoverMedia } from './project-cover-media';
import type { workProjectListing } from '@/lib/work-project-listing';
import './home-layout.css';

type WorkListing = ReturnType<typeof workProjectListing>;

export type HomeCanvasControls = {
  selected: string;
  supplemental: string[];
  cropId: string;
  guides: boolean;
  select: (id: string, scroll?: boolean, additive?: boolean) => void;
  write: (id: string, text: string) => void;
  drop: (event: DragEvent, section: string, before?: string) => void;
  drag: (event: DragEvent, id: string) => void;
  resize: (event: PointerEvent<HTMLButtonElement>, id: string, axis: 'width' | 'height') => void;
  freeDrag: (event: PointerEvent<HTMLElement>, id: string, axis?: 'width' | 'height') => void;
  cropDrag: (event: PointerEvent<HTMLElement>, id: string) => void;
  nudge: (event: KeyboardEvent, id: string) => void;
};

const margin = (layout: Layout): CSSProperties => ({
  marginBlockStart: layout.top, marginInlineEnd: layout.right,
  marginBlockEnd: layout.bottom, marginInlineStart: layout.left,
});

type HomeStyle = CSSProperties & Record<`--home-${string}`, string | undefined>;

function viewportLengths(style: HomeStyle): CSSProperties {
  return Object.fromEntries(Object.entries(style).filter(([, value]) => value !== undefined).map(([name, value]) =>
    [name, typeof value === 'string' ? value.replace(/(-?[\d.]+)vw\b/g, '$1cqw')
      .replace(/(-?[\d.]+)s?vh\b/g, 'calc($1 * var(--home-vh))') : value]));
}

function layerActions(layer: Layer, controls: HomeCanvasControls | undefined, parentLocked = false) {
  if (!controls) return {};
  return {
    'data-selected': controls.selected === layer.id || controls.supplemental.includes(layer.id) || undefined,
    'data-hidden': layer.hidden || undefined,
    'data-locked': layer.locked || parentLocked || undefined,
    onClick: (event: MouseEvent) => { event.stopPropagation(); controls.select(layer.id, false, event.shiftKey); },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        event.stopPropagation();
        controls.select(layer.id, false, event.shiftKey);
      }
    },
    tabIndex: 0,
  };
}

function HomeElement({ item, device, locale, typography, controls, section, parentLocked, eagerImage, firstImage, workClick, workProject, freeform, order, rail = false, video, videoActive = true }:
  { item: Item; device: Device; locale: Locale; controls?: HomeCanvasControls; section: string;
    parentLocked: boolean; eagerImage: boolean; firstImage: boolean; workClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
    freeform: boolean; order: number; rail?: boolean; video?: string; videoActive?: boolean; typography?: Typography; workProject?: WorkListing }) {
  const layout = layerLayout(item, device);
  const role = item.heading === 'h1' ? 'display' : item.heading === 'h2' ? 'section' : 'body';
  const type = item.type === 'text' ? resolveTypeStyle(typography, layout.typeStyle ?? role, locale, role) : undefined;
  const span = Math.min(layout.span ?? 1, 5 - (layout.column ?? 1));
  const locked = parentLocked || item.locked;
  const selected = controls?.selected === item.id;
  const cropActive = Boolean(controls?.cropId === item.id && !locked);
  const box = freeform ? freeBox(layout, order) : null;
  const actions = layerActions(item, controls, parentLocked);
  const copy = item.copy?.[locale] ?? '';
  let content: ReactNode;
  if (item.type === 'image') {
    content = item.src && video ? <ProjectCoverMedia rail id={item.projectId ?? item.id} cover={withBasePath(item.src)} video={video}
      active={videoActive} near={eagerImage} position="center" alt={copy}/> : item.src ? <div className="home-image-frame">
      <img src={withBasePath(item.src)} alt={copy} draggable={false}
        decoding="async" loading={eagerImage ? 'eager' : 'lazy'} fetchPriority={firstImage ? 'high' : 'auto'}/>
      {cropActive && <div className="home-crop-guides" aria-hidden="true"/>}
    </div> :
      controls && <div className="home-canvas-placeholder">拖入图片或从素材库添加</div>;
  } else if (item.type === 'text') {
    const Tag = item.heading ?? 'p';
    content = item.workLink && !controls ? <a href="/cases" onClick={workClick}>{copy}</a> : <Tag
      {...(Tag === 'h1' && !controls ? { tabIndex: -1 } : {})}
      onDoubleClick={controls && !locked ? event => {
        const node = event.currentTarget;
        node.contentEditable = 'plaintext-only';
        node.focus();
      } : undefined}
      onBlur={controls && !locked ? event => {
        const node = event.currentTarget;
        if (!node.isContentEditable) return;
        node.removeAttribute('contenteditable');
        const paragraphs = Array.from(node.children).filter(child => child.classList.contains('home-text-paragraph'));
        const text = paragraphs.length && paragraphs.length === node.childNodes.length
          ? paragraphs.map(paragraph => paragraph.textContent).join('\n\n') : node.innerText;
        if (text !== copy) controls.write(item.id, text);
      } : undefined}
      onKeyDown={controls ? event => {
        if (event.currentTarget.isContentEditable && event.key === 'Escape') {
          event.currentTarget.textContent = copy;
          event.currentTarget.blur();
        }
      } : undefined}
      suppressContentEditableWarning>{copy.split(/\n{2,}/).map((paragraph, index) =>
        <span className="home-text-paragraph" key={index}>{paragraph}</span>)}</Tag>;
  }
  if (item.src && workProject && !controls) {
    const path = `/project/${workProject.id}`;
    content = <a className="work-cover-link" href={withBasePath(path)}
      data-work-photo={item.src.startsWith('/projects/work-gallery/') ? workProject.id : undefined}
      aria-label={workProject.title} onClick={workClick} draggable={false}>
      {content}
      <span className="work-cover-caption" aria-hidden="true">
        <span className="work-cover-title">{workProject.title}</span>
        {(workProject.credit || workProject.year) && <span className="work-cover-detail">
          {workProject.credit && <span className="work-cover-credit">{workProject.credit}</span>}
          {workProject.year && <span>{workProject.id==='navos-fx20'?'2026':workProject.year}</span>}
        </span>}
      </span>
    </a>;
  }
  return <div
    className={`home-canvas-item home-canvas-${item.type}${item.type === 'image' ? ' home-fragment-media' : ''}`}
    data-natural={layout.fit === 'natural' || undefined}
    data-framed={item.type === 'image' && layout.fit !== 'natural' && Boolean(rail || box || layout.ratio || (layout.height && layout.height !== 'auto')) || undefined}
    data-cropping={cropActive || undefined}
    data-free-item={freeform || undefined}
    data-home-id={controls ? item.id : undefined}
    {...actions}
    onPointerDown={controls && (cropActive || freeform) && !locked ? event => {
      if (event.shiftKey || (event.target as HTMLElement).closest('button, [contenteditable]')) return;
      if (cropActive) controls.cropDrag(event, item.id);
      else controls.freeDrag(event, item.id);
    } : undefined}
    onKeyDown={controls && (freeform || cropActive) && !locked ? event => {
      actions.onKeyDown?.(event);
      if (event.target === event.currentTarget) controls.nudge(event, item.id);
    } : actions.onKeyDown}
    onDragOver={controls && !parentLocked ? event => { if (!event.dataTransfer.types.includes('Files')) event.preventDefault(); } : undefined}
    onDrop={controls && !parentLocked ? event => controls.drop(event, section, item.id) : undefined}
    style={viewportLengths({
      ...(box ? {
        left: `${box.freeX}%`, top: `${box.freeY}%`, width: `${box.freeWidth}%`,
        height: item.type === 'text' || layout.fit === 'natural' ? undefined : `${box.freeHeight}%`,
      } : {
        gridColumn: layout.column ? `${layout.column} / span ${span}` : `span ${span}`,
        gridRowStart: layout.row || undefined, ...margin(layout), maxWidth: layout.width,
        justifySelf: layout.gridX, alignSelf: layout.gridY, width: layout.gridX ? layout.width ?? '100%' : undefined,
        height: layout.fit === 'natural' ? undefined : layout.height,
        aspectRatio: item.type === 'image' && layout.fit !== 'natural' ? layout.ratio : undefined,
      }),
      '--home-fit': layout.fit === 'natural' ? 'contain' : layout.fit ?? 'cover',
      '--home-object-position': `${layout.x ?? 50}% ${layout.y ?? 50}%`,
      '--home-crop-zoom': String(layout.fit && layout.fit !== 'cover' ? 1 : layout.cropZoom ?? 1),
      '--home-paragraph-gap': layout.paragraphGap ?? type?.paragraphGap,
      fontSize: layout.size ?? type?.size,
      fontWeight: layout.weight === undefined ? type?.weight : Math.min(700, layout.weight),
      lineHeight: layout.leading ?? type?.leading,
      letterSpacing: layout.tracking ?? type?.tracking, color: layout.color ?? type?.color, textAlign: layout.align,
    })}>
    {content}
    {controls && selected && !controls.supplemental.length && !cropActive && <>
      <span className="home-layer-size">{rail ? layout.ratio ?? '4 / 5' : box ? `${box.freeWidth}% · ${box.freeHeight}%` :
        `${span} / 4${layout.height ? ` · ${layout.height}` : layout.ratio ? ` · ${layout.ratio}` : ''}`}</span>
      {!locked && <>
        <button className="home-layer-grab" type="button" draggable onDragStart={event => controls.drag(event, item.id)}
          onClick={event => event.stopPropagation()} title="拖动图层" aria-label="拖动图层">⋮⋮</button>
        {!rail && <button className="home-resize-width" type="button" aria-label={box ? '拖动调整宽度' : '拖动调整跨列宽度'} title={box ? '调整宽度' : '调整跨列宽度'}
          onPointerDown={event => box ? controls.freeDrag(event, item.id, 'width') : controls.resize(event, item.id, 'width')}/>}
        {!rail && item.type !== 'text' && layout.fit !== 'natural' && <button className="home-resize-height" type="button" aria-label="拖动调整高度" title="调整高度"
          onPointerDown={event => box ? controls.freeDrag(event, item.id, 'height') : controls.resize(event, item.id, 'height')}/>}
      </>}
    </>}
  </div>;
}

export function HomeLayout({ doc, device, locale, controls, deviceHeight, workClick, initialStackItem, workProjects, workGalleryEnd, entrance }:
  { doc: HomeDocument; device: Device; locale: Locale; controls?: HomeCanvasControls; deviceHeight?: number; initialStackItem?: string; entrance?: boolean;
    workClick?: (event: MouseEvent<HTMLAnchorElement>, route?: string) => void; workProjects?: ReadonlyMap<string, WorkListing>;
    workGalleryEnd?: ReactNode }) {
  const page = layerLayout(doc.page, device);
  const sections = inDeviceOrder(doc.sections, device).filter(section => controls || !section.hidden);
  const nearTop = sections.filter(section => !section.hidden).flatMap(section => inDeviceOrder(section.items, device))
    .filter(item => item.type === 'image' && item.src && !item.hidden).slice(0, 4);
  return <div className={`home-layout-root${controls ? ' home-layout-editing' : ''}`} data-device={device}
    lang={locale === 'zh' ? 'zh-CN' : 'en'}
    style={{ ...typographyVariables(doc.typography, locale), '--home-vh': deviceHeight ? `${deviceHeight / 100}px` : '1svh' } as CSSProperties}>
    <div className="home-layout-content" data-home-id={controls ? doc.page.id : undefined}
      onClick={controls ? () => controls.select(doc.page.id) : undefined}
      style={viewportLengths({ paddingBlockStart: page.top, paddingInlineEnd: page.right, paddingBlockEnd: page.bottom,
        paddingInlineStart: page.left, rowGap: page.height, '--home-column-gap': page.gap,
        '--home-row-gap': page.rowGap ?? page.gap })}>
      {sections.map(section => {
        const layout = layerLayout(section, device);
        if (section.presentation === 'stack') {
          const cards = inDeviceOrder(section.items, device).filter(item => item.type === 'image' && (controls || !item.hidden && item.src));
          return <section key={section.id} className="home-canvas-section home-stack-section"
            data-home-id={controls ? section.id : undefined} {...layerActions(section, controls)}
            onDragOver={controls && !section.locked ? event => { if (!event.dataTransfer.types.includes('Files')) event.preventDefault(); } : undefined}
            onDrop={controls && !section.locked ? event => controls.drop(event, section.id) : undefined}
            style={viewportLengths({ minHeight: layout.height, '--home-stack-width': layout.width })}>
            <HomeProjectStack cards={cards} locale={locale} editing={Boolean(controls)} selected={controls?.selected}
              select={controls?.select} open={workClick} initialItem={initialStackItem} entrance={entrance}
              link={item => projects.some(project => project.id === item.projectId) ? `/project/${item.projectId}` : undefined}
              render={(item, active, depth) => {
                const project = !controls && projects.find(project => project.id === item.projectId);
                const video = project && (project.id === 'visoo' || project.id === 'eufy-c15') && project.cardVideo !== false
                  ? project.cardVideo ?? project.video : undefined;
                return <HomeElement item={item} device={device} locale={locale} controls={controls}
                  section={section.id} parentLocked={Boolean(section.locked)} freeform={false} order={depth} rail
                  video={video} videoActive={active} firstImage={active} eagerImage={depth < 4} workClick={workClick}/>;
              }}/>
          </section>;
        }
        if (section.presentation === 'rail') {
          const cards = inDeviceOrder(section.items, device).filter(item => controls || !item.hidden);
          return <section key={section.id} className="home-canvas-section home-project-section"
            data-home-id={controls ? section.id : undefined} {...layerActions(section, controls)}
            onDragOver={controls && !section.locked ? event => { if (!event.dataTransfer.types.includes('Files')) event.preventDefault(); } : undefined}
            onDrop={controls && !section.locked ? event => controls.drop(event, section.id) : undefined}
            style={viewportLengths({ '--home-rail-gap': layout.gap, '--home-rail-start': layout.left,
              '--home-rail-end': layout.right, '--home-rail-bottom': layout.bottom, minHeight: layout.height })}>
            <HomeProjectRail editing={Boolean(controls)} count={cards.length} label={locale === 'zh' ? '精选项目' : 'Selected projects'}
              render={copy => cards.map((item, order) => {
                const itemLayout = layerLayout(item, device);
                const title = item.copy?.[locale] || item.name;
                const project = item.type === 'image' && projects.find(project => project.id === item.projectId);
                const path = project ? `/project/${project.id}` : undefined;
                const video = !controls && project && (project.id === 'visoo' || project.id === 'eufy-c15') && project.cardVideo !== false
                  ? project.cardVideo ?? project.video : undefined;
                const style = viewportLengths({ '--home-rail-card-width': itemLayout.width });
                const content = <>
                  {item.type === 'image' && <span className="home-project-caption">{title}</span>}
                  <HomeElement item={item} device={device} locale={locale} controls={controls}
                    section={section.id} parentLocked={Boolean(section.locked)} freeform={false} order={order} rail video={video}
                    firstImage={copy === 0 && order === 0} eagerImage={copy === 0 && order < 4} workClick={workClick}/>
                </>;
                return path && !controls ? <a key={item.id} className="home-project-card" href={path} aria-label={title}
                  draggable={false} tabIndex={copy === 0 ? undefined : -1} onClick={event => workClick?.(event, path)} style={style}>{content}</a> :
                  <div key={item.id} className="home-project-card" style={style}>{content}</div>;
              })}/>
          </section>;
        }
        return <section key={section.id} className="home-canvas-section" data-home-id={controls ? section.id : undefined}
          data-gallery-covers={workProjects && section.id === 'work-covers' || undefined}
          data-freeform={layout.freeform || undefined}
          aria-label={controls ? section.name : undefined} {...layerActions(section, controls)}
          onDragOver={controls && !section.locked ? event => { if (!event.dataTransfer.types.includes('Files')) event.preventDefault(); } : undefined}
          onDrop={controls && !section.locked ? event => controls.drop(event, section.id) : undefined}
          style={viewportLengths({
            maxWidth: layout.width, minHeight: layout.height, ...margin(layout), alignItems: layout.flow,
            aspectRatio: layout.freeform ? layout.boardRatio ?? '4 / 3' : undefined,
            columnGap: layout.gap, rowGap: layout.rowGap,
          })}>
          {controls?.guides && <div className="home-grid-guides" aria-hidden="true">{[0, 1, 2, 3].map(column => <i key={column}/>)}</div>}
          {inDeviceOrder(section.items, device).map((item, order) => {
            const workProject = item.projectId ? workProjects?.get(item.projectId) : undefined;
            return (controls || !item.hidden) && <HomeElement key={item.id}
              item={item} device={device} locale={locale} typography={doc.typography} controls={controls} firstImage={item === nearTop[0]} eagerImage={nearTop.includes(item)}
              section={section.id} parentLocked={Boolean(section.locked)}
              workClick={workProject ? event => workClick?.(event, `/project/${workProject.id}`) : workClick}
              workProject={workProject} freeform={Boolean(layout.freeform)} order={order}/>;
          })}
          {section.id === 'work-covers' && workGalleryEnd}
          {controls && controls.selected === section.id && !section.locked &&
            <button className="home-layer-grab" type="button" draggable onDragStart={event => controls.drag(event, section.id)}
              onClick={event => event.stopPropagation()} title="拖动模块" aria-label="拖动模块">⋮⋮</button>}
        </section>;
      })}
    </div>
  </div>;
}
