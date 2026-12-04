import { Children, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import { galleryImageSize } from '@/lib/gallery-media';
import { CaseAlbumIntro } from './case-album';
import { CaseVideo } from './case-video';
import { CaseViewer, type ViewerChapter } from './case-viewer';
import { MocaFieldDemos } from './moca-field-demos';
import './case-editorial-layout.css';

type Child = ReactElement<{
  children?: ReactNode;
  className?: string;
  id?: string;
  src?: string;
  lead?: ReactNode;
  meta?: ReactNode;
  item?: CasePage;
  'aria-label'?: string;
  'data-case-spread'?: string;
  'data-viewer-sequence'?: boolean;
  'data-viewer-group'?: boolean;
}>;
type Media = { node: Child; kind: 'image' | 'film' | 'demos' | 'sequence'; ratio?: number };
type EditorialGroup = { media: Media[]; copy: Child[]; together?: boolean };
type Labels = Record<string, readonly [string, string]>;
type ViewerDetails = Omit<Parameters<typeof CaseViewer>[0], 'chapters'>;

export const CaseEditorialContext = createContext<ViewerDetails | null>(null);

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
    gallery: ['Form', '整机形态'], 'navos-detail-title': ['Controls', '控制布局'],
    'launch-film': ['Film', '影片'], 'product-views': ['Studio views', '产品视角'],
    'form-exploration': ['Exploration', '探索'], 'navos-prototypes': ['Prototypes', '原型与实物'],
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
  if (node.type === MocaFieldDemos) return { node, kind: 'demos' };
  const item = node.props.item;
  if (node.type === CaseVideo || node.type === 'video' || item?.film || item?.chapter?.kind === 'video') return { node, kind: 'film' };
  const src = node.type === 'img' ? node.props.src : item?.group.images[0];
  if (src) {
    const size = galleryImageSize(src);
    return { node, kind: 'image', ratio: size ? size[0] / size[1] : item?.group.cardRatio };
  }
  return elements(node.props.children).map(mediaInside).find(Boolean);
}

function readSection(section: Child) {
  let current: EditorialGroup = { media: [], copy: [] };
  const groups = [current];
  function visit(nodes: ReactNode) {
    for (const node of elements(nodes)) {
      const { children, className, item } = node.props;
      if (['summary', 'h1'].includes(String(node.type))) continue;
      if (node.props['data-viewer-group']) {
        current = { media: [], copy: [], together: true };
        groups.push(current);
        visit(children);
        current = { media: [], copy: [] };
        groups.push(current);
      } else if (node.props['data-viewer-sequence']) {
        current.media.push({ node, kind: 'sequence' });
      } else if (['figure', 'picture', 'img', 'video', 'a'].includes(String(node.type)) || node.type === CaseVideo || node.type === MocaFieldDemos || item) {
        const visual = mediaInside(node);
        if (visual) current.media.push({ ...visual, node });
        else current.copy.push(node);
      } else if (className?.includes('case-album-note') || ['p', 'h2', 'h3', 'dl', 'ul', 'ol'].includes(String(node.type))) {
        current.copy.push(node);
      } else {
        visit(children);
      }
    }
  }
  visit(section.props.children);
  return groups.filter(({ media, copy }) => media.length || copy.length);
}

function pagesFor(media: Media[], process: boolean) {
  const pages: Media[][] = [];
  for (let index = 0; index < media.length;) {
    const next = media[index + 1];
    const third = media[index + 2];
    const lead = media[index];
    const pair = lead.kind === 'image' && next?.kind === 'image' &&
      (lead.ratio ?? 1.4) < 2.35 && (next.ratio ?? 1.4) < 2.35;
    const count = pair && process && third?.kind === 'image' && (third.ratio ?? 1.4) < 2.35 ? 3 : pair ? 2 : 1;
    pages.push(media.slice(index, index + count));
    index += count;
  }
  return pages;
}

export function CaseEditorialLayout({ children }: { children: ReactNode }) {
  const details = useContext(CaseEditorialContext);
  if (!details) return children;

  const { sections, intro } = readStory(children);
  const locale = details.zh ? 1 : 0;
  const labelMap = projectLabels[details.projectId ?? ''];
  const chapters: ViewerChapter[] = sections.flatMap((section, index): ViewerChapter[] => {
    const id = section.props.id || (section.type === 'footer' ? 'sources' : 'chapter');
    const key = id.replace(/^story-/, '');
    const name = (labelMap?.[key] ?? commonLabels[key])?.[locale];
    const description = section.props['aria-label'] || heading(section) || details.category;
    const label = name || description;
    const chapterId = id === 'chapter' ? `chapter-${index}` : id;
    const archive = id === 'sources' && section.type === 'footer';
    const cover = id === 'overview';
    const contactSheet = section.props['data-case-spread'] !== undefined;
    const process = /research|development|exploration|ecosystem|structure|charging|assembly|folding/.test(key);
    let content: ReactNode;

    if (contactSheet || archive) {
      content = <div data-viewer-spread className="case-editorial-spread" data-layout={archive ? 'archive' : 'photos'}>
        {section}
      </div>;
    } else {
      const spreads = readSection(section).flatMap(({ media, copy, together }) => {
        const pages = together || !media.length || (cover && media.length <= 2) ? [media] : pagesFor(media, process);
        return pages.map((page, index) => ({ page, notes: !cover && index === 0 ? copy : [] }));
      });
      if (!spreads.length) return [];
      content = spreads.map(({ page, notes }, pageIndex) => {
        const hasIntro = cover && pageIndex === 0 && Boolean(intro?.props.lead);
        const kind = cover ? 'cover' : page[0]?.kind ?? 'text';
        return <div key={pageIndex} data-viewer-spread className="case-editorial-spread"
          data-layout={kind} data-count={page.length} data-note={notes.length > 0 || undefined}
          data-detail={/detail|sensor|handle/.test(key) || undefined}>
          <div className="case-editorial-media">{page.map(({ node }, mediaIndex) =>
            <div className="case-editorial-visual" key={node.key ?? mediaIndex}>{node}</div>)}</div>
          {hasIntro && <div className="case-editorial-intro" data-viewer-scroll>
            {intro?.props.lead}
          </div>}
          {notes.length > 0 && <div className="case-editorial-copy" data-viewer-scroll>{notes}</div>}
        </div>;
      });
    }
    return [{ id: chapterId, label, description, content }];
  });

  const dark = details.projectId === 'navos-fx20' || details.projectId === 'eufy-c15';
  return <CaseViewer {...details} chapters={chapters} tone={dark ? 'dark' : undefined}/>;
}
