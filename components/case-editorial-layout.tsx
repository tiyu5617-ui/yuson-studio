import { Children, cloneElement, createContext, Fragment, isValidElement, useContext, type ReactElement, type ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import { galleryImageSize } from '@/lib/gallery-media';
import { displaySource } from '@/lib/project-layouts';
import { CaseAlbumIntro } from './case-album';
import { CaseLayout, type CaseLayoutType } from './case-layout';
import type { CaseThumbnail } from './case-thumbnails';
import { CaseVideo } from './case-video';
import { CaseViewer, type CaseViewerDetails } from './case-viewer';
import { MocaFieldDemos } from './moca-field-demos';

type Child = ReactElement<{
  children?: ReactNode;
  className?: string;
  id?: string;
  src?: string;
  poster?: string;
  previewSrc?: string;
  lead?: ReactNode;
  meta?: ReactNode;
  item?: CasePage;
  'aria-label'?: string;
  'data-case-spread'?: string;
  'data-case-layout'?: CaseLayoutType;
  'data-viewer-sequence'?: boolean;
  'data-viewer-group'?: boolean;
  'data-case-reading-stop'?: boolean;
}>;
type Media = {
  node: Child;
  src?: string;
  ratio?: number;
  kind: 'image' | 'film' | 'collection';
};
type Group = { media: Media[]; copy: ReactNode[]; layout?: CaseLayoutType };
type Labels = Record<string, readonly [string, string]>;

export const CaseEditorialContext = createContext<CaseViewerDetails | null>(null);

const commonLabels: Labels = {
  overview: ['Overview', '概述'],
  gallery: ['Form', '形态'],
  details: ['Details', '细节'],
  development: ['Exploration', '探索'],
  'final-design': ['Final design', '最终方案'],
  experience: ['Experience', '体验'],
  film: ['Film', '影片'],
  home: ['At home', '居家'],
  sources: ['Credits', '资料'],
};

const projectLabels: Record<string, Labels> = {
  'eufy-c15': {
    'final-design': ['Form', '整机形态'], research: ['Exploration', '探索'], ecosystem: ['System', '系统'],
  },
  'navos-fx20': {
    gallery: ['Form', '整机形态'], 'launch-film': ['Film', '影片'],
    'navos-prototypes': ['Prototypes', '原型与实物'],
  },
  moca: {
    exploration: ['Exploration', '探索'], wearable: ['Wearable', '穿戴'], sensor: ['Sensors', '传感器'],
    charging: ['Charging', '充电'], 'final-design': ['Workflow', '操作流程'], application: ['Motion', '动作体验'],
  },
  qinliy: { water: ['Filtration', '过滤'], assembly: ['Assembly', '装配'] },
  origo: { development: ['Form', '形态'], 'final-design': ['CMF', '表面与材质'], functional: ['Functions', '功能'], lineup: ['Series', '全系列'] },
  'mova-fresh-20': {
    'shared-form': ['Shared form', '系列形态'], vision: ['Vision AI', 'Vision AI'], neo: ['NEO', 'NEO'], packaging: ['Accessories', '随行配件'],
  },
  hyperpet: { structure: ['Structure', '结构'] },
  carebene: {
    folding: ['Folding', '折叠'], scenarios: ['Travel', '旅行收纳'], 'in-context': ['Experience', '日常出行'],
    'concept-development': ['Concept', '选定方案'], 'final-refinement': ['Dimensions', '整车尺寸'],
    'carebene-prototype': ['Prototype', '实体原型'],
  },
};

function elements(children: ReactNode): Child[] {
  return Children.toArray(children).filter((node): node is Child => isValidElement(node));
}

function textContent(node: ReactNode): string {
  return Children.toArray(node).map(child => isValidElement<Child['props']>(child)
    ? textContent(child.props.children)
    : typeof child === 'string' || typeof child === 'number' ? String(child) : '').join('').trim();
}

function heading(node: Child): string {
  if (['summary', 'h2', 'h3'].includes(String(node.type))) return textContent(node.props.children);
  return elements(node.props.children).map(heading).find(Boolean) ?? '';
}

function readStory(children: ReactNode) {
  const sections: Child[] = [];
  let intro: Child | undefined;
  function visit(nodes: ReactNode) {
    for (const node of elements(nodes)) {
      if (node.type === CaseAlbumIntro) intro = node;
      else if (node.type === 'section' || node.type === 'details' || node.type === 'footer') sections.push(node);
      else visit(node.props.children);
    }
  }
  visit(children);
  return { sections, intro };
}

function mediaInside(node: Child): Media | undefined {
  const { item, src, previewSrc, poster, children } = node.props;
  if (node.type === MocaFieldDemos) return { node, kind: 'collection' };
  if (node.type === CaseVideo || node.type === 'video') return { node, src: poster, kind: 'film' };
  if (item?.chapter?.kind === 'video') return { node, src: item.chapter.poster, kind: 'film' };
  const original = item?.group.images[0];
  const image = node.type === 'img' ? src : previewSrc ?? (original && displaySource(original));
  if (item?.film) return { node, src: image, kind: 'film' };
  if (image) {
    const size = galleryImageSize(image) ?? (original && galleryImageSize(original));
    return {
      node, src: image,
      kind: (item?.group.images.length ?? 1) > 1 ? 'collection' : 'image',
      ratio: size ? size[0] / size[1] : item?.group.cardRatio,
    };
  }
  return elements(children).map(mediaInside).find(Boolean);
}

function isVisual(node: Child) {
  return ['figure', 'picture', 'img', 'video'].includes(String(node.type)) ||
    node.type === CaseVideo || node.type === MocaFieldDemos || Boolean(node.props.item);
}

function readSection(section: Child) {
  const layout = section.props['data-case-layout'];
  let current: Group = { media: [], copy: [], layout };
  const groups: Group[] = [];
  function flush(layout?: CaseLayoutType) {
    if (current.media.length || current.copy.length) groups.push(current);
    current = { media: [], copy: [], layout };
  }
  function addVisual(visual: Media) {
    if (current.media.length && current.copy.length && !current.layout) flush();
    current.media.push(visual);
  }
  function visit(nodes: ReactNode, grouped = false) {
    for (const node of elements(nodes)) {
      const { children, className, item } = node.props;
      const type = String(node.type);
      if (type === 'h1') continue;
      const authored = node.props['data-case-layout'];
      if (authored || node.props['data-viewer-group'] || className?.includes('case-photo-row')) {
        flush(authored);
        visit(children, true);
        flush();
      } else if (node.props['data-viewer-sequence']) {
        addVisual({ node, kind: 'collection', src: mediaInside(node)?.src });
      } else if (isVisual(node) || item || type === 'a') {
        const visual = mediaInside(node);
        if (visual) addVisual({ ...visual, node });
        else current.copy.push(node);
      } else if (type === 'summary') {
        current.copy.push(<h3 key={node.key}>{children}</h3>);
      } else if (className?.includes('case-album-note') || ['p', 'h2', 'h3', 'dl', 'ul', 'ol'].includes(type)) {
        current.copy.push(node);
      } else {
        const direct = elements(children);
        // Keep source rows together, and leave adjacent captions in the same group.
        if (!grouped && current.media.length && direct.filter(isVisual).length >= 2) flush();
        visit(children, grouped);
      }
    }
  }
  visit(section.props.children, Boolean(layout));
  flush();
  return groups;
}

function rowsFor(media: Media[], layout: CaseLayoutType | undefined, cover: boolean): Media[][] {
  if (!media.length) return [[]];
  if (cover) return media.length === 2 ? [media] : media.map(item => [item]);
  const rows: Media[][] = [];
  if (layout === 'feature' && media.length >= 3) rows.push(media.slice(0, 3));
  for (let index = rows[0]?.length ?? 0; index < media.length;) {
    const first = media[index], second = media[index + 1];
    const canPair = layout !== 'full' && first.kind === 'image' && second?.kind === 'image' &&
      (first.ratio ?? 1.4) < 2.32 && (second.ratio ?? 1.4) < 2.32;
    const count = canPair ? 2 : 1;
    rows.push(media.slice(index, index + count));
    index += count;
  }
  return rows;
}

function pairEmphasis(row: Media[]) {
  if (row.length !== 2) return undefined;
  const ratio = (row[0].ratio ?? 1.4) / (row[1].ratio ?? 1.4);
  return ratio > 1.28 ? 'first' : ratio < .78 ? 'second' : undefined;
}

export function CaseEditorialLayout({ children }: { children: ReactNode }) {
  const details = useContext(CaseEditorialContext);
  if (!details) return children;

  const { sections, intro } = readStory(children);
  const locale = details.zh ? 1 : 0;
  const labelMap = projectLabels[details.projectId];
  const thumbnails: CaseThumbnail[] = [];
  const content = sections.flatMap((section, index) => {
    const sourceId = section.props.id || (section.type === 'footer' ? 'sources' : 'chapter-' + index);
    const id = 'viewer-' + sourceId;
    if (section.type === 'footer') {
      return cloneElement(section, { key: id, id, className: 'case-reader-credits', 'data-case-reading-stop': true });
    }

    const key = sourceId.replace(/^story-/, '');
    const title = heading(section);
    const description = section.props['aria-label'] || title || details.category;
    const label = (labelMap?.[key] ?? commonLabels[key])?.[locale] || description;
    const cover = sourceId === 'overview';
    const groups = readSection(section);
    const src = groups.flatMap(group => group.media).find(item => item.src)?.src;
    if (src) thumbnails.push({ id, src, label: cover ? details.zh ? '项目概述' : 'Project overview' : label });
    if (!groups.length) return [];

    const rows = groups.flatMap(({ media, copy, layout }) => {
      const rows = rowsFor(media, layout, cover);
      return rows.map((row, rowIndex) => ({
        row,
        notes: rowIndex === rows.length - 1 ? copy : [],
        type: row.length === 3 ? 'feature' : row.length === 2 ? 'pair' : 'full',
        intent: layout,
      } as const));
    });
    const phaseNote = section.props['data-case-spread'];
    return <section key={id} id={id} data-case-reading-stop className="case-phase" aria-label={description}>
      {!cover && !title && <h2 className="case-section-title">{label}</h2>}
      {rows.map(({ row, notes, type, intent }, rowIndex) => {
        const introNote = cover && rowIndex === 0 && intro?.props.lead;
        const copy = introNote || notes.length > 0 ? <>{introNote}{notes.map((note, position) => <Fragment key={position}>{note}</Fragment>)}</> : undefined;
        const fitAside = row.length === 1 && copy && !cover && intent !== 'full' &&
          row[0].kind !== 'collection' && (row[0].ratio ?? 1.4) < 2.32;
        return <CaseLayout key={rowIndex} layout={fitAside ? 'aside' : type} emphasis={pairEmphasis(row)}
          media={row.map(item => item.node)} notes={copy}/>;
      })}
      {phaseNote && <div className="case-layout-copy"><p>{phaseNote}</p></div>}
    </section>;
  });

  return <CaseViewer {...details} thumbnails={thumbnails}>{content}</CaseViewer>;
}
