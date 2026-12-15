'use client';

import { useSyncExternalStore, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { follow, type Navigate } from './reference-chrome';
import { desktopBoard, mobileBoard, type Artboard, type ArtboardLayer } from './visoo-artboards';
import './visoo-editorial-page.css';

const media = (asset: string) => withBasePath('/projects/visoo/pixso-layout/' + asset);
const unit = (pixels: number) => `calc(${pixels} * var(--visoo-unit))`;

// Each band owns its vertical spacing. Grid overlap is reserved for artwork and
// captions that share a part of the composition in the source artboard.
const desktopBands = [0, 676, 1977, 3047, 3863, 4600, 5650, 6480, 7070, 9340, 10450, 11712];
const mobileBands = [0, 465, 960, 1700, 2054, 2600, 3000, 3835, 4180, 4880, 5175, 5671];

function arrangeBands(board: Artboard, starts: number[], language: Language) {
  return starts.map((start, index) => {
    const end = starts[index + 1] ?? board.height;
    const layers = board.layers.filter(({ at: [, y] }) => (index === 0 || y >= start) && y < end);
    const growRows = board === mobileBoard || language === 'en';
    function layerEnd(layer: ArtboardLayer) {
      const [, y, , height] = layer.at;
      const originalEnd = Math.min(end, y + height);
      if (board !== mobileBoard || layer.kind !== 'text') return originalEnd;
      const nextImage = layers.find(other =>
        (other.kind === 'image' || other.kind === 'film') && other.at[1] > y);
      // Give the copy its own track before the following image. A taller
      // paragraph expands this track while keeping the gap below it.
      return nextImage
        ? Math.min(originalEnd, Math.max(y + 1, nextImage.at[1] - 8))
        : originalEnd;
    }
    const lines = [...new Set([start, end, ...layers.flatMap(layer =>
      [Math.max(start, layer.at[1]), layerEnd(layer)])])].sort((a, b) => a - b);
    const rows = lines.slice(1).map((line, i) => {
      const gap = unit(line - lines[i]);
      return growRows ? `minmax(${gap}, auto)` : gap;
    }).join(' ');
    return { start, rows, layers: layers.map(layer => {
      const [x, y, width, height] = layer.at;
      const rowStart = lines.indexOf(Math.max(start, y)) + 1;
      const rowEnd = lines.indexOf(layerEnd(layer)) + 1;
      const style = {
        gridRow: `${rowStart} / ${rowEnd}`, marginInlineStart: unit(x),
        marginBlockStart: unit(Math.min(0, y - start)),
        width: unit(language === 'en' && layer.kind === 'text' ? layer.enWidth ?? width : width),
        '--layer-height': unit(height), zIndex: layer.z,
      } as CSSProperties;
      return { layer, style };
    }) };
  });
}

function ProductFilm({ asset, src, label, style }: {
  asset: string; src: string; label: string; style: CSSProperties;
}) {
  return <div className="visoo-layer visoo-film" style={style}>
    <video aria-label={label} src={withBasePath(src)} poster={media(asset)}
      autoPlay muted loop playsInline preload="metadata" />
  </div>;
}

function CaseArtboard({ board, language, project, title, mobile, go }: {
  board: Artboard; language: Language; project: Project; title: string; mobile: boolean; go: Navigate;
}) {
  const zh = language === 'zh';
  const suffix = mobile ? 'mobile' : 'desktop';
  const filmLabel = zh ? 'VISOO 产品影片' : 'VISOO product film';
  const projectLink = project.links?.[0]?.url;
  const bands = arrangeBands(board, mobile ? mobileBands : desktopBands, language);

  return <div className={`visoo-artboard visoo-artboard-${suffix}`}
    style={{ '--board-width': board.width } as CSSProperties}>
    <div className="visoo-artboard-canvas">
      {bands.map(({ start, rows, layers }) => <section className="visoo-artboard-band" key={start}
        style={{ gridTemplateRows: rows }}>
      {layers.map(({ layer, style }) => {
        const key = layer.z;
        if (layer.kind === 'fill') return <div key={key} className="visoo-layer visoo-fill"
          style={{ ...style, backgroundColor: layer.color }} aria-hidden="true" />;
        if (layer.kind === 'image') {
          const hero = layer.at[1] < 0;
          return <img key={key} className="visoo-layer visoo-image" style={style} src={media(layer.asset)}
            alt={layer.alt[language]} loading={hero ? 'eager' : 'lazy'} decoding="async" fetchPriority={hero ? 'high' : undefined} />;
        }
        if (layer.kind === 'film') return project.video
          ? <ProductFilm key={key} asset={layer.asset} src={project.video} label={filmLabel} style={style} />
          : <img key={key} src={media(layer.asset)} className="visoo-layer visoo-image" style={style} alt={filmLabel} />;
        if (layer.kind === 'details') return <dl key={key} className="visoo-layer visoo-mobile-details" style={style}>
          {layer.entries.map(({ label, value }) => <div key={label.en}>
            <dt>{label[language]}</dt>
            <dd>{value[language]}</dd>
          </div>)}
        </dl>;
        const Component = layer.title ? 'h1' : layer.footer ? 'footer' : 'p';
        const mobileRole = mobile ? layer.mobileRole ?? (layer.title ? 'title' : undefined) : undefined;
        const mobileSize = mobileRole ? `var(--visoo-mobile-${mobileRole}-size)` : undefined;
        return <Component key={key} className="visoo-layer visoo-artboard-copy" id={layer.title ? `visoo-title-${suffix}` : undefined}
          style={{ ...style, textAlign: layer.center ? 'center' : 'left', fontSize: mobileSize ?? unit(layer.runs[0].size),
            fontWeight: layer.runs[0].weight, lineHeight: mobileRole ? 1.55 : unit(layer.leading) }}>
          {layer.runs.map((run, index) => <span key={index}
            style={{ color: run.color, fontSize: mobileSize ? 'inherit' : unit(run.size), fontWeight: run.weight }}>
            {layer.title ? (projectLink
              ? <a title="VISOO · Behance" href={projectLink} target="_blank" rel="noreferrer">{title}</a>
              : title) : layer.footer
              ? <a href={withBasePath('/')} onClick={event => follow(event, '/', go)}>{run[language]}</a>
              : run[language]}
          </span>)}
        </Component>;
      })}
      </section>)}
    </div>
  </div>;
}

export function VisooEditorialPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const title = siteText(language, 'project.visoo.title', project.title);
  return <main id="main" className="visoo-page" aria-label={title} tabIndex={-1}>
    <CaseArtboard board={desktopBoard} language={language} project={project} title={title} mobile={false} go={go} />
    <CaseArtboard board={mobileBoard} language={language} project={project} title={title} mobile go={go} />
    <a className="visoo-next-link" href={withBasePath('/project/eufy-c15')}
      onClick={event => follow(event, '/project/eufy-c15', go)}>
      {language === 'zh' ? '下一个项目 · eufy C15' : 'Next project · eufy C15'}
    </a>
  </main>;
}
