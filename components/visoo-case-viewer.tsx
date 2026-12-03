import type { CSSProperties, ReactNode } from 'react';
import type { CaseCanvasNode, CaseCanvasSection } from '@/lib/case-canvas-layout';
import { visooOriginalCopy } from '@/lib/visoo-original-copy';
import { CaseViewer, type ViewerChapter } from './case-viewer';
import { CaseVideo } from './case-video';
import './visoo-case-viewer.css';

function ImagePlate({ node, className = '', children, priority = false }: {
  node: CaseCanvasNode;
  className?: string;
  children?: ReactNode;
  priority?: boolean;
}) {
  if (!node.image) return null;
  return <figure className={`visoo-viewer-plate ${className}`}
    style={{ '--image-ratio': node.image.ratio } as CSSProperties}>
    <img src={node.image.src} alt={node.image.alt} draggable={false}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}/>
    {children}
  </figure>;
}

function Paragraphs({ node }: { node: CaseCanvasNode }) {
  return node.copy?.map(paragraph => <p key={paragraph} lang={node.copyLanguage}>{paragraph}</p>);
}

function MindMap({ title, kind, left, center, right }: {
  title: string;
  kind: 'exploration' | 'system';
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}) {
  return <div className="visoo-viewer-spread visoo-mind-map" data-map={kind}>
    <h2>{title}</h2>
    <div className="visoo-map-board">
      <div className="visoo-map-group" data-branches={kind === 'exploration' || undefined}>{left}</div>
      <div className="visoo-map-lines" data-shape={kind === 'exploration' ? 'join' : 'straight'} aria-hidden="true"><i/><i/></div>
      <div className="visoo-map-group">{center}</div>
      <div className="visoo-map-lines" data-shape="split" aria-hidden="true"><i/><i/></div>
      <div className="visoo-map-group" data-branches="true">{right}</div>
    </div>
  </div>;
}

function MapImage({ node, caption = node.title, children }: {
  node: CaseCanvasNode;
  caption?: string;
  children?: ReactNode;
}) {
  return <ImagePlate node={node} className="visoo-map-image">
    <figcaption><span>{caption}</span>{children}</figcaption>
  </ImagePlate>;
}

export function VisooCaseViewer({ title, year, category, zh, sections, onClose, windowSource }: {
  title: string;
  year: string;
  category: string;
  zh: boolean;
  sections: CaseCanvasSection<CaseCanvasNode>[];
  onClose: () => void;
  windowSource?: DOMRect | null;
}) {
  const [overview, background, exploration, system, experience, details, final, archive] = sections;
  const [angle, model] = overview.below!;
  const [attached, detached] = system.above!;
  const [handheld, housing] = system.below!;
  const [handheldUse, tripod] = experience.below!;
  const film = background.below?.[0];
  const detailImages = [details.above![0], details.below![0]];
  const t = (en: string, cn: string) => zh ? cn : en;
  const [sketchScope, moduleDecision] = visooOriginalCopy.development.split('。', 2);
  const formCaptions = [t('Slender form', '细长体量'), t('Wearable frame', '可穿戴框体')];
  const chapters: ViewerChapter[] = [
    {
      id: overview.id,
      label: t('Overview', '概述'),
      description: category,
      content: <>
        <div className="visoo-viewer-spread visoo-viewer-cover">
          <ImagePlate node={overview.anchor} className="case-hero" priority>
            <figcaption className="visoo-viewer-cover-note">
              {t('A spatial video camera\nfor eyewear and handheld use.', '从眼镜佩戴到手持拍摄的空间视频相机。')}
            </figcaption>
          </ImagePlate>
        </div>
        <div className="visoo-viewer-spread visoo-viewer-object">
          <ImagePlate node={angle} className="visoo-object-angle">
            <figcaption className="visoo-overlay-note"><Paragraphs node={overview.anchor}/></figcaption>
          </ImagePlate>
          <ImagePlate node={model} className="visoo-object-profile"/>
        </div>
      </>,
    },
    {
      id: background.id,
      label: t('Background', '背景'),
      description: t('Spatial video and the wearer’s point of view', '空间视频与佩戴者视角'),
      content: <>
        <div className="visoo-viewer-spread visoo-viewer-background">
          <div className="visoo-background-lead">
            {film?.video && <figure className="visoo-viewer-plate visoo-viewer-film">
              <CaseVideo src={film.video.src} poster={film.video.poster} label={film.title} zh={zh} suspended={false}/>
            </figure>}
            <div className="visoo-viewer-copy"><p>{background.anchor.copy?.[0]}</p></div>
          </div>
          <div className="visoo-background-context">
            <figure className="visoo-viewer-plate">
              <img src="/projects/visoo/visoo-category-references.webp" width={1596} height={1668}
                alt={t('Original comparison of compact recording devices', '原始空间视频拍摄设备品类参考图')} loading="lazy" draggable={false}/>
            </figure>
            <div className="visoo-viewer-copy">
              {visooOriginalCopy.category[zh ? 'zh' : 'en'].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </div>
      </>,
    },
    {
      id: exploration.id,
      label: t('Exploration', '探索'),
      description: t('Frame, camera placement and attachment', '镜框、相机位置与连接方式'),
      content: <MindMap title={exploration.title} kind="exploration"
        left={exploration.below?.map((node, index) => <MapImage key={node.id} node={node} caption={formCaptions[index]}/>)}
        center={<MapImage node={exploration.anchor}/>}
        right={<>
          <div className="visoo-map-note"><h3>{t('Camera placement', '相机放在哪')}</h3>
            <p>{t('The sketches test where a camera can sit on the frame and how it attaches.', `${sketchScope}。`)}</p>
          </div>
          <div className="visoo-map-note"><h3>{t('Separate camera module', '相机做成独立模块')}</h3>
            <p>{t('A separate module lets the camera be worn on the glasses or used independently.', `${moduleDecision}。`)}</p>
          </div>
        </>}/>,
    },
    {
      id: system.id,
      label: t('System', '系统'),
      description: t('Magnetic modules, frame and battery case', '磁吸记录模块、镜框与充电盒'),
      content: <>
        <MindMap title={system.title} kind="system"
          left={<MapImage node={system.anchor} caption={t('Charging case and modules', '充电盒与记录模块')}/>}
          center={<MapImage node={detached} caption={t('Detachable recording modules', '可拆卸记录模块')}><Paragraphs node={detached}/></MapImage>}
          right={<>
            <MapImage node={attached} caption={t('Wearable · Frame', '佩戴 · 镜框')}><Paragraphs node={attached}/></MapImage>
            <MapImage node={handheld} caption={t('Handheld · Charging case', '手持 · 充电盒')}>
              <p>{t('Holds the detached modules for handheld recording.', '分离后的模块可放入充电盒，进行手持拍摄。')}</p>
              <Paragraphs node={handheld}/>
            </MapImage>
          </>}/>
        {handheld.image?.src !== housing.image?.src && <div className="visoo-viewer-spread visoo-map-extra">
          <ImagePlate node={housing}/>
        </div>}
      </>,
    },
    {
      id: experience.id,
      label: t('Experience', '体验'),
      description: t('Wearable, handheld and tripod-mounted use', '佩戴、手持与三脚架使用'),
      content: <div className="visoo-viewer-spread visoo-viewer-use">
        <ImagePlate node={experience.anchor} className="visoo-use-wear"/>
        <ImagePlate node={handheldUse} className="visoo-use-hand"/>
        <ImagePlate node={tripod} className="visoo-use-tripod"/>
        <div className="visoo-viewer-copy"><p>{background.anchor.copy?.[1]}</p></div>
      </div>,
    },
    {
      id: details.id,
      label: t('Details', '细节'),
      description: t('Frame connection and magnetic assembly', '镜框连接与磁吸组件'),
      content: <div className="visoo-viewer-spread visoo-viewer-detail">
        {detailImages.map((node, index) => <ImagePlate node={node} key={node.id}>
          <figcaption className="visoo-overlay-note"><p>{details.anchor.copy?.[index]}</p></figcaption>
        </ImagePlate>)}
      </div>,
    },
    {
      id: final.id,
      label: t('Final', '成果'),
      description: t('The complete product system', '完整产品组合'),
      content: <>
        <div className="visoo-viewer-spread visoo-viewer-final">
          <ImagePlate node={final.anchor}>
            <figcaption className="visoo-overlay-note"><Paragraphs node={final.anchor}/></figcaption>
          </ImagePlate>
        </div>
        <footer className="visoo-viewer-spread visoo-viewer-colophon">
          <div className="visoo-viewer-copy">
            <h2>{archive.title}</h2>
            <dl>{archive.anchor.facts?.map(({ label, value }) =>
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            {archive.anchor.links?.filter(link => !link.url.startsWith('/')).map(link =>
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}
          </div>
        </footer>
      </>,
    },
  ];

  return <CaseViewer title={title} year={year} category={category} zh={zh} chapters={chapters}
    onClose={onClose} windowSource={windowSource}/>;
}
