'use client';
import { Opening } from './case-opening';

import { useSyncExternalStore, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { follow, type Navigate } from './reference-chrome';
import { EditorialVideo } from './editorial-video';
import { desktopBoard, mobileBoard, type Artboard, type ArtboardLayer } from './visoo-artboards';
import './visoo-editorial-page.css';
import './visoo-scroll-reveal.css';

const media = (asset: string) => withBasePath('/projects/visoo/pixso-layout/' + asset);
const unit = (pixels: number) => `calc(${pixels} * var(--visoo-unit))`;
const isSecondaryTone = (color: string) => color.toLowerCase() === '#646866' || color.toLowerCase() === '#6b6b6b';

// Each band owns its vertical spacing. Grid overlap is reserved for artwork and
// captions that share a part of the composition in the source artboard.
const desktopBands = [0, 1118, 1977, 3047, 3863, 4600, 5650, 6480, 7070, 9340, 10450, 11712];
type Band = { start: number; style: CSSProperties; layers: { layer: ArtboardLayer; style: CSSProperties }[] };

function arrangeDesktopBands(board: Artboard, language: Language): Band[] {
  return desktopBands.map((start, index) => {
    const end = desktopBands[index + 1] ?? board.height;
    const layers = board.layers.filter(({ at: [, y], ...layer }) => !(layer.kind === 'text' && layer.footer) && (index === 0 || y >= start) && y < end);
    const layerEnd = ({ at: [, y, , height] }: ArtboardLayer) => Math.min(end, y + height);
    const lines = [...new Set([start, end, ...layers.flatMap(layer =>
      [Math.max(start, layer.at[1]), layerEnd(layer)])])].sort((a, b) => a - b);
    const rows = lines.slice(1).map((line, i) => {
      const gap = unit(start === 7070 && line === end ? Math.min(96, line - lines[i]) : line - lines[i]);
      return `minmax(${gap}, auto)`;
    }).join(' ');
    return { start, style: { gridTemplateRows: rows }, layers: layers.map(layer => {
      const [x, y, width, height] = layer.at;
      const factColumn = [[13], [15], [16, 18], [17, 19]].findIndex(group => layer.kind === 'text' && group.includes(layer.z));
      const rowStart = lines.indexOf(Math.max(start, y)) + 1;
      const rowEnd = lines.indexOf(layerEnd(layer)) + 1;
      const style = {
        gridRow: `${rowStart} / ${rowEnd}`, marginInlineStart: unit(factColumn < 0 ? x : 340 + 225 * factColumn),
        marginBlockStart: unit(Math.min(0, y - start)),
        width: unit(factColumn < 0 ? language === 'en' && layer.kind === 'text' ? layer.enWidth ?? width : width : 201),
        '--layer-height': unit(height), zIndex: layer.z,
      } as CSSProperties;
      return { layer, style };
    }) };
  });
}

const figureGap = 'var(--visoo-mobile-figure-gap)';
const sectionGap = 'var(--visoo-mobile-section-gap)';

// The larger pauses are part of the original mobile composition. Figure
// captions use a shared gap and the copy no longer reserves a fixed row height.
const mobileGaps: Record<number, number | string> = {
  2: 66, 1: 24, 9: sectionGap, 7: 0,
  6: figureGap, 15: 32, 16: figureGap, 17: 24, 20: 38,
  18: figureGap, 19: 7, 23: 108, 21: figureGap,
  24: 95, 25: 23, 26: figureGap, 27: sectionGap, 30: figureGap,
  35: 90, 31: figureGap, 34: 22, 100: figureGap, 33: 50, 32: 66,
  40: figureGap, 38: sectionGap, 37: 24, 39: figureGap,
};

function arrangeMobileBands(board: Artboard): Band[] {
  const rows = new Map<number, ArtboardLayer[]>();
  const background = board.layers.find(layer => layer.kind === 'fill');
  for (const layer of board.layers) {
    if (layer.kind === 'fill' || (layer.kind === 'text' && layer.footer)) continue;
    const y = layer.at[1];
    const row = rows.get(y);
    if (row) row.push(layer);
    else rows.set(y, [layer]);
  }
  return Array.from(rows, ([start, layers]) => {
    const first = layers[0];
    const gap = mobileGaps[first.z] ?? 0;
    const spacing = typeof gap === 'number' ? unit(gap) : gap;
    const isFooter = first.kind === 'text' && first.footer;
    const style: CSSProperties = {
      marginBlockStart: isFooter ? 0 : spacing,
      backgroundColor: background && start >= background.at[1] ? background.color : undefined,
      paddingBlock: isFooter ? `${spacing} ${unit(11)}` : undefined,
    };
    return { start, style, layers: layers.map(layer => {
      const [x, y, width, height] = layer.at;
      return { layer, style: {
        gridRow: 1, marginInlineStart: unit(x), marginBlockStart: unit(Math.min(0, y)),
        width: unit(width), '--layer-height': unit(height), zIndex: layer.z,
      } as CSSProperties };
    }) };
  });
}

function MobileCopy({ layer, language }: {
  layer: Extract<ArtboardLayer, { kind: 'text' }>; language: Language;
}) {
  const original = layer.runs.map(run => run[language]).join('');
  const split = layer.mobileLead ? original.indexOf('\n') : -1;
  const lead = split >= 0 ? original.slice(0, split) : '';
  const body = (split >= 0 ? original.slice(split + 1) : original).trim();
  const bodyColor = layer.runs.at(-1)?.color;
  const finalPhrase = language === 'zh'
    ? /(?:\p{Script=Han}[，。！？、；：）》”’」』]?){4}$/u
    : /\S+[ \t]+\S+$/u;
  return <>
    {lead && <span className={`visoo-mobile-lead${isSecondaryTone(layer.runs[0].color) ? ' is-muted' : ''}`} data-case-type="section">{lead}</span>}
    {body.split(/\n{2,}/).map((paragraph, index) => {
      const ending = paragraph.match(finalPhrase);
      return <span className={`visoo-mobile-paragraph${isSecondaryTone(bodyColor ?? '') ? ' is-muted' : ''}`} key={index} style={{ color: bodyColor }}>
        {ending ? <>
          {paragraph.slice(0, ending.index)}
          <span className="visoo-mobile-ending">{ending[0]}</span>
        </> : paragraph}
      </span>;
    })}
  </>;
}

function ProductFilm({ asset, src, label, style, zh }: {
  asset: string; src: string; label: string; style: CSSProperties; zh: boolean;
}) {
  return <div className="visoo-layer visoo-film editorial-video-frame" style={style}>
    <EditorialVideo label={label} src={withBasePath(src)} poster={media(asset)} zh={zh}/>
  </div>;
}

function CaseArtboard({ board, language, project, title, mobile, go }: {
  board: Artboard; language: Language; project: Project; title: string; mobile: boolean; go: Navigate;
}) {
  const zh = language === 'zh';
  const suffix = mobile ? 'mobile' : 'desktop';
  const filmLabel = zh ? 'VISOO 产品影片' : 'VISOO product film';
  const projectLink = project.links?.[0]?.url;
  const bands = mobile ? arrangeMobileBands(board).filter(b=>b.start>=982) : arrangeDesktopBands(board, language).slice(1);
  const cover=board.layers.find(l=>l.kind==='image');
  const intro=desktopBoard.layers.find(l=>l.z===5);
  const info=mobileBoard.layers.find(l=>l.kind==='details');
  if(cover?.kind!=='image'||intro?.kind!=='text'||info?.kind!=='details')return null;
  const facts=info.entries.map(e=>[e.label[language],...e.value[language].split('\n')]);

  return <div className={`visoo-artboard visoo-artboard-${suffix}`}
    style={{ '--board-width': board.width } as CSSProperties}>
    <Opening language={language} title={projectLink?<a href={projectLink} target="_blank" rel="noreferrer">{title}</a>:title}
      hero={<img data-route-hero src={media(cover.asset)} alt={cover.alt[language]} width={cover.at[2]} height={cover.at[3]} fetchPriority="high"/>}
      lead={intro.runs[0][language]} paragraphs={intro.runs[2][language].split('\n')} facts={[facts[0],facts[2],facts[1],facts[3]]}/>
    <div className="visoo-artboard-canvas">
      {bands.map(({ start, style: bandStyle, layers }) => <section className="visoo-artboard-band" key={start}
        style={bandStyle}>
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
          ? <ProductFilm key={key} asset={layer.asset} src={project.video} label={filmLabel} style={style} zh={zh} />
          : <img key={key} src={media(layer.asset)} className="visoo-layer visoo-image" style={style} alt={filmLabel} />;
        if (layer.kind === 'details') return <dl key={key} className="visoo-layer visoo-mobile-details" style={style}>
          {[layer.entries[0], layer.entries[2], layer.entries[1], layer.entries[3]].map(({ label, value }) => <div key={label.en}>
            <dt>{label[language]}</dt>
            <dd>{value[language]}</dd>
          </div>)}
          <div className="studio-note">{language==="zh"?"于所思完成的设计。":"Designed at SUOSI."}</div>
        </dl>;
        const Component = layer.title ? 'h1' : layer.footer ? 'footer' : 'p';
        const mobileRole = mobile ? layer.mobileRole ?? (layer.title ? 'title' : undefined) : undefined;
        const mobileSize = mobileRole ? `var(--visoo-mobile-${mobileRole}-size)` : undefined;
        const role = layer.title ? 'title' : layer.footer ? undefined : mobile
          ? layer.z === 38 ? 'conclusion' : mobileRole === 'label' ? 'section' : mobileRole === 'caption' ? 'caption' : 'body'
          : [6, 12, 20, 38].includes(layer.z) ? 'caption'
          : [11, 14].includes(layer.z) ? 'section'
          : layer.z === 41 ? 'conclusion' : 'body';
        return <Component key={key} className="visoo-layer visoo-artboard-copy" id={layer.title ? `visoo-title-${suffix}` : undefined}
          data-mobile-type={mobileRole} data-case-type={role}
          style={{ ...style, textAlign: layer.center ? 'center' : 'left', fontSize: mobileSize ?? unit(layer.runs[0].size),
            fontWeight: layer.runs[0].weight, lineHeight: mobileRole ? undefined : unit(layer.leading) }}>
          {mobile && !layer.title && !layer.footer ? <>{layer.z===1 && <span className="visoo-subtitle">{language==="zh"?"打破智能眼镜的形态与续航限制":"Break free of the limits of all-in-one smart glasses"}</span>}<MobileCopy layer={layer} language={language} /></> :
          layer.runs.map((run, index) => <span key={index} className={`visoo-copy-run${isSecondaryTone(run.color) ? ' is-muted' : ''}`}
            data-case-type={!run[language].trim() || mobile || layer.footer ? undefined
              : layer.z === 5 && index === 0 ? 'background'
              : [13, 15, 16, 17, 18, 19].includes(layer.z) ? run.weight === 500 ? 'label' : 'value'
              : layer.z === 7 && index === 0 ? 'section' : role}
            style={layer.footer ? { color: run.color, fontSize: mobileSize ? 'inherit' : unit(run.size), fontWeight: run.weight } : undefined}>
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

const small = () => matchMedia('(max-width: 760px)').matches;
function subscribeSize(update: () => void) {
  const query = matchMedia('(max-width: 760px)');
  query.addEventListener('change',update);
  return () => query.removeEventListener('change',update);
}
export function VisooEditorialPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const mobile = useSyncExternalStore(subscribeSize,small,()=>false);
  const title = siteText(language, 'project.visoo.title', project.title);
  return <main id="main" className="visoo-page" aria-label={title} tabIndex={-1}>
    <CaseArtboard board={mobile ? mobileBoard : desktopBoard} language={language} project={project} title={title} mobile={mobile} go={go} />

  </main>;
}
