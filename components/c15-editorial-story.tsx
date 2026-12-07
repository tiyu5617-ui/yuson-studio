import type { CSSProperties, ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import { c15BehanceSource, c15OriginalCopy as original, c15TranslatedCopy } from '@/lib/c15-original-copy';
import { galleryImageSize } from '@/lib/gallery-media';
import { displaySource } from '@/lib/project-layouts';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { CaseAlbumIntro } from './case-album';
import { follow, type Navigate } from './reference-chrome';
import { CaseEditorialLayout } from './case-editorial-layout';
import './c15-editorial-story.css';

type ProjectLink = { href: string; title: string };
type Props = {
  project: Project;
  title: string;
  category: string;
  pages: CasePage[];
  language: Language;
  previous: ProjectLink;
  next: ProjectLink;
  go: Navigate;
  renderImage: (page: CasePage, options?: { priority?: boolean; previewSrc?: string }) => ReactNode;
  renderVideo: (src: string, poster: string, label: string) => ReactNode;
};

function plateColumns(ratios: number[]) {
  return ratios.map(ratio => `minmax(0, ${ratio}fr)`).join(' ');
}

export function C15EditorialStory({ project, title, category, pages, language, previous, next, go, renderImage, renderVideo }: Props) {
  const zh = language === 'zh';
  const byId = new Map(pages.map(page => [page.id, page]));
  const storyText = (part: Exclude<keyof typeof c15TranslatedCopy, 'referenceLabels'>) =>
    <p lang={zh ? 'zh-CN' : 'en'} data-c15-original={part}>{zh ? c15TranslatedCopy[part] : original[part]}</p>;
  const image = (page: CasePage, options?: { priority?: boolean; previewSrc?: string }, caption?: ReactNode) =>
    <figure key={page.id} id={page.id} className="case-story-item">
      {renderImage(page, options)}
      {caption && <figcaption className="case-album-caption">{caption}</figcaption>}
    </figure>;
  const row = (ids: string[], className = '') => {
    const items = ids.flatMap(id => {
      const page = byId.get(id);
      return page ? [page] : [];
    });
    const sizes = items.map(page => galleryImageSize(displaySource(page.group.images[0])));
    const columns = plateColumns(sizes.map(size => size ? size[0] / size[1] : 4 / 3));
    return <div className={`c15-album-row ${className}`}
      data-case-layout={className === 'c15-docking-states' ? 'feature' : undefined}
      style={{ '--c15-plate-columns': columns } as CSSProperties}
      onLoadCapture={sizes.every(Boolean) ? undefined : event => {
        const row = event.currentTarget;
        const images = Array.from(row.querySelectorAll<HTMLImageElement>('.project-case-image img'));
        if (images.length === items.length && images.every(img => img.naturalWidth && img.naturalHeight)) {
          row.style.setProperty('--c15-plate-columns', plateColumns(images.map(img => img.naturalWidth / img.naturalHeight)));
        }
      }}>
      {items.map(page => image(page, undefined, page.id === 'competitive-analysis'
        ? <span>{(zh ? c15TranslatedCopy.referenceLabels : original.referenceLabels).join(' / ')}</span> : undefined))}
    </div>;
  };
  const dockingView = byId.get('gallery-6-1');
  const hero = dockingView && { ...dockingView, id: 'c15-docking-hero' };
  const oldHero = byId.get('hero');
  const sensingDetail = oldHero && oldHero.group.images[0] !== project.cover ? 'hero' : 'gallery-2';
  const constraints = byId.get('modeling-constraints');
  const officialFilm = byId.get('context-film')?.chapter;
  const prototype = byId.get('prototype-0');
  const pressLink = project.links?.[0];
  const productLink = project.links?.[1];
  const homeLabel = zh ? '返回首页' : 'Back to home';

  return <CaseEditorialLayout><div className="c15-story case-album">
    <section id="overview" className="c15-story-hero" aria-label={title}>
      {hero && <div className="case-hero" data-shared={project.id}>
        {image(hero, { priority: true, previewSrc: '/projects/c15/c15-docking-stage.webp' })}
      </div>}
    </section>

    <div className="case-album-inner">
      <div id="gallery">
        <CaseAlbumIntro title={title} meta={`${category} · ${project.year}`}
          lead={storyText('overview')}>
          <a href="#story-research">{zh ? '设计过程' : 'Design process'}</a>
          <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
        </CaseAlbumIntro>
        <section id="story-final-design" aria-label={zh ? '整机形态' : 'Product form'}>
          {row(['gallery-0-0', 'gallery-1-0'], 'c15-form-spread')}
          <div className="case-album-note">
            {storyText('form')}
          </div>
        </section>
      </div>

      <div className="c15-album-spread">
        <section id="story-details" aria-label={zh ? '感知模组、格栅与控制区' : 'Sensing module, grille and controls'}>
          {row([sensingDetail, 'gallery-3-0'], 'c15-sensing-spread')}
          {row(['gallery-4-0', 'gallery-4-1'], 'c15-mechanics-spread')}
        </section>
        {project.video && <section id="story-film" className="c15-film-spread" aria-label={zh ? '造型与控制区' : 'Form and controls'}>
          <figure id="film" className="case-story-item">
            {renderVideo(project.video, '/projects/c15-display/eufy-11-13.webp', zh ? 'C15 产品设计短片' : 'C15 product design film')}
          </figure>
        </section>}
      </div>

      <section id="story-research" className="c15-album-spread" aria-labelledby="c15-process-title">
        {row(['style-research'])}
        {row(['visual-language', 'competitive-analysis'], 'c15-reference-spread')}
        <div id="story-development" className="c15-album-subspread" data-viewer-group>
          {row(['design-exploration'])}
          <div className="case-album-note c15-process-note">
            <h2 id="c15-process-title">{zh ? '设计探索' : 'Design exploration'}</h2>
            <div>{project.process?.slice(0, 2).map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          </div>
        </div>
        {prototype && <div id="story-prototype" className="c15-album-subspread c15-prototype-spread" data-viewer-group>
          {image(prototype)}
          {project.process?.[2] && <p className="case-album-caption">{project.process[2]}</p>}
        </div>}
      </section>

      <section id="story-ecosystem" className="c15-album-spread" aria-label={zh ? '摄像头视场与充电系统' : 'Camera field of view and charging system'}>
        <div data-viewer-group>
          {constraints && image(constraints, { previewSrc: constraints.group.images[0] === '/projects/c15/c15-research-04.png'
            ? '/projects/c15/c15-09.webp' : undefined })}
          <div className="case-album-note">
            {storyText('fieldOfView')}
          </div>
        </div>
        <div className="c15-album-subspread">
          {row(['gallery-5-0', 'gallery-5-1'], 'c15-dock-spread')}
          {row(['gallery-6-0', 'gallery-6-2', 'gallery-6-1'], 'c15-docking-states')}
        </div>
      </section>

      <section id="story-experience" className="c15-album-spread" aria-label={zh ? '庭院中的割草路径' : 'Mowing in the garden'}>
        {officialFilm?.kind === 'video' && <figure id="context-film" className="case-story-item c15-field-film">
          {renderVideo(officialFilm.src, '/projects/c15/official-use-poster.webp', officialFilm.label)}
          <figcaption className="case-album-caption">{zh ? '庭院割草演示 / eufy 官方短片' : 'Mowing demonstration / eufy official footage'}</figcaption>
        </figure>}
        <div data-viewer-group>
          {row(['mowing-paths', 'garden-context'], 'c15-field-spread')}
          <div className="case-album-note c15-field-note">
            {storyText('navigation')}
            {storyText('use')}
          </div>
        </div>
      </section>

      <footer id="sources" className="case-album-colophon case-album-footer-grid" aria-label={zh ? '项目详情' : 'Project details'}>
        <div className="c15-project-facts">
          {project.outcome && <p>{project.outcome}</p>}
          <dl>
            <div><dt>{zh ? '项目类型' : 'Category'}</dt><dd>{zh ? '智能清洁' : original.category} · {original.year}</dd></div>
            <div><dt>{zh ? '设计团队' : 'Designers'}</dt><dd>{original.designers.join(' / ')}</dd></div>
          </dl>
        </div>
        <div>
          <nav className="case-album-footer-links" aria-label={zh ? '项目来源' : 'Project sources'}>
            <a href={c15BehanceSource} target="_blank" rel="noreferrer">Behance ↗</a>
            {pressLink && <a href={pressLink.url} target="_blank" rel="noreferrer">{zh ? '项目发布文章' : pressLink.label} ↗</a>}
            {productLink && <a href={productLink.url} target="_blank" rel="noreferrer">{zh ? productLink.labelZh ?? productLink.label : productLink.label} ↗</a>}
          </nav>
          <nav className="case-album-footer-links" aria-label={zh ? '浏览其他项目' : 'Browse projects'}>
            <a href={previous.href} onClick={event => follow(event, previous.href, go)} aria-label={`${zh ? '上一个项目' : 'Previous project'}: ${previous.title}`}>{previous.title} ↖</a>
            <a href="/" onClick={event => follow(event, '/', go)}>{homeLabel}</a>
            <a href={next.href} onClick={event => follow(event, next.href, go)} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>{next.title} ↗</a>
          </nav>
        </div>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
