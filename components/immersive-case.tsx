"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink, List, Maximize, X } from 'lucide-react';
import { projects, type Project } from '@/lib/projects';
import { localizedProject, type Language } from '@/lib/project-translations';
import type { EditorialChapter, EditorialNote } from '@/lib/case-editorial';
import { caseStoryboard } from '@/lib/case-storyboard';
import { casePresentation, type CasePage } from '@/lib/case-presentation';
import { caseStorySections } from '@/lib/case-story-sections';
import { displaySource } from '@/lib/project-layouts';
import { galleryImageSize } from '@/lib/gallery-media';
import { casePageKey, editableCasePage } from '@/lib/editable-case';
import { siteText } from '@/lib/site-content';
import { MocaFieldDemos } from './moca-field-demos';
import { CaseVideo } from './case-video';
import { IconLink } from './icon-link';
import { follow, type Navigate } from './reference-chrome';
import { CaseEditorialContext, CaseEditorialLayout } from './case-editorial-layout';
import { VisooCaseViewer } from './visoo-case-viewer';

import { C15EditorialStory } from './c15-editorial-story';
import { MocaCaseContent } from './moca-case-content';
import { NavosImageStory } from './navos-image-story';
import { CarebeneEditorialStory } from './carebene-editorial-story';
import { OrigoEditorialStory } from './origo-editorial-story';
import { HyperpetEditorialStory } from './hyperpet-editorial-story';
import { QinliyEditorialStory } from './qinliy-editorial-story';
import { MovaEditorialStory } from './mova-editorial-story';
import { visooFinalCreditKeys } from '@/lib/visoo-story';
import { visooCaseCanvas } from '@/lib/visoo-case-canvas';
import './case-project.css';
import './portfolio-editorial-media.css';

type ExpandImage = (button: HTMLButtonElement, src: string, alt: string, animate: boolean, monochrome?: boolean) => void;

function pageRatio(page: CasePage) {
  if (page.chapter?.kind === 'video' || page.film) return 16 / 9;
  const sizes = page.group.images.map(src => galleryImageSize(displaySource(src)) ?? galleryImageSize(src));
  if (sizes.length > 1) return Math.min(2.1, Math.max(.8, (sizes[0] ? sizes[0][0] / sizes[0][1] : 1) * 2));
  const size = sizes[0];
  return size ? size[0] / size[1] : page.group.cardRatio ?? 1.5;
}

function storyRows(pages: CasePage[]) {
  const rows: CasePage[][] = [];
  const canPair = (page: CasePage) => !page.film && !page.chapter && page.group.images.length === 1;
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i], next = pages[i + 1];
    const ratio = pageRatio(page);
    const samePresentation = next && ((!page.group.white && !next.group.white) || page.group.label === next.group.label);
    const pair = samePresentation && canPair(page) && canPair(next) && Math.abs(Math.log(ratio / pageRatio(next))) < .42;
    rows.push(pair ? [page, pages[++i]] : [page]);
  }
  return rows;
}

function SourceLinks({ links }: { links: NonNullable<EditorialNote['links']> }) {
  return <div className="project-case-source-links">
    {links.map(link => <IconLink key={link.url} href={link.url} label={link.label} icon={ExternalLink}/>)}
  </div>;
}

function CaseMedia({ item, title, zh, opening, suspended, onExpand, previewSrc }: {
  item: CasePage; title: string; zh: boolean; opening: boolean; suspended: boolean; onExpand: ExpandImage; previewSrc?: string;
}) {
  const chapter: EditorialChapter | undefined = item.chapter;
  if (chapter?.kind === 'demos') return <div className="project-case-demos" data-native-scroll><MocaFieldDemos language={zh ? 'zh' : 'en'}/></div>;
  if (chapter?.kind === 'video') return <CaseVideo src={chapter.src} poster={chapter.poster} label={chapter.label} zh={zh} suspended={suspended}/>;
  if (chapter?.kind === 'information') return null;
  if (item.film) return <CaseVideo src={item.film} poster={displaySource(item.group.images[0])} label={title} zh={zh} suspended={suspended}/>;

  return <div className="project-case-media-grid" data-multi={item.group.images.length > 1}
    data-monochrome={item.group.monochrome || undefined}>
    {item.group.images.map((src, index) => {
      const frame = item.frames[index];
      const label = item.group.label[zh ? 1 : 0];
      const alt = title === label ? title : `${title} / ${label}${item.group.images.length > 1 ? ` ${index + 1}` : ''}`;
      const image = previewSrc ?? displaySource(src);
      const size = galleryImageSize(image) ?? galleryImageSize(src);
      const style = {
        '--case-position': frame?.position ?? '50% 50%',
        '--case-mobile-position': frame?.mobilePosition ?? frame?.position ?? '50% 50%',
      } as CSSProperties;
      return <button type="button" className="project-case-image" key={src} style={style}
        aria-label={`${zh ? '放大查看' : 'View full image'}: ${alt}`}
        onClick={event => onExpand(event.currentTarget, src, alt, event.detail !== 0, item.group.monochrome)}>
        <img src={image} alt={alt} width={size?.[0]} height={size?.[1]} draggable={false} loading={opening ? 'eager' : 'lazy'} fetchPriority={opening ? 'high' : 'auto'}/>
        <Maximize className="project-case-expand" aria-hidden="true"/>
      </button>;
    })}
  </div>;
}

export function CaseStudy({ project, language, go, onLanguage, onClose, windowSource }: {
  project: Project; language: Language; go: Navigate; onLanguage: (language: Language) => void;
  onClose: () => void; windowSource?: DOMRect | null;
}) {
  const p = useMemo(() => localizedProject(project, language), [project, language]);
  const slides = useMemo(() => casePresentation(caseStoryboard(p, language)).map(page => editableCasePage(page, p.id, language)), [p, language]);
  const opening = slides[0];
  const isVisoo = p.id === 'visoo';
  const chapters = caseStorySections(p, slides.slice(1), language);
  const archive = slides.find(page => page.chapter?.kind === 'information');
  const title = siteText(language, `project.${p.id}.title`, p.title);
  const zh = language === 'zh';
  const category = siteText(language, `project.${p.id}.category`, p.category);
  const index = projects.findIndex(item => item.id === p.id);
  const next = projects[(index + 1) % projects.length];
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const source = p.links?.[0] ?? p.sources?.[0];
  const visooRole = isVisoo ? siteText(language, visooFinalCreditKeys.role, '') : '';
  const visooCredits = isVisoo ? siteText(language, visooFinalCreditKeys.credits, '') : '';
  const mapSections = useMemo(() => isVisoo ? visooCaseCanvas({
    title, category, year: p.year, language, decisions: p.decisions, video: p.video, sourceUrl: source?.url,
    role: visooRole, credits: visooCredits,
  }) : [], [isVisoo, title, category, p, language, source?.url, visooRole, visooCredits]);
  const [expanded, setExpanded] = useState<{ src: string; alt: string; animate: boolean; monochrome?: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const modal = dialog.current;
    if (!expanded || !modal) return;
    const overflow = document.body.style.overflow;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    document.body.style.overflow = 'hidden';
    modal.showModal();
    if (expanded.animate && !motion.matches) {
      const easing = getComputedStyle(modal).getPropertyValue('--ease').trim();
      modal.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing });
      modal.querySelector('img')?.animate([{ transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 220, easing });
    }
    const reduceMotion = () => {
      if (!motion.matches) return;
      if (modal.dataset.closing) setExpanded(null);
      modal.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    };
    motion.addEventListener('change', reduceMotion);
    return () => {
      motion.removeEventListener('change', reduceMotion);
      modal.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      modal.close();
      document.body.style.overflow = overflow;
      opener.current?.focus({ preventScroll: true });
    };
  }, [expanded]);

  const expand: ExpandImage = (button, src, alt, animate, monochrome) => {
    opener.current = button;
    setExpanded({ src, alt, animate, monochrome });
  };
  const closeImage = (animate: boolean) => {
    const modal = dialog.current;
    if (!modal || !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setExpanded(null);
      return;
    }
    if (modal.dataset.closing) return;
    modal.dataset.closing = 'true';
    const image = modal.querySelector('img');
    const opacity = getComputedStyle(modal).opacity;
    const transform = image ? getComputedStyle(image).transform : 'none';
    modal.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const easing = getComputedStyle(modal).getPropertyValue('--ease').trim();
    const timing = { duration: 160, easing, fill: 'forwards' } as const;
    image?.animate([{ transform }, { transform: 'scale(.985)' }], timing);
    modal.animate([{ opacity }, { opacity: 0 }], timing).finished.then(() => {
      if (dialog.current === modal) setExpanded(null);
    }).catch(() => {});
  };
  const overview = opening.note;
  const paragraphs = overview.paragraphs?.filter(Boolean) ?? [];
  const plainImage = (page: CasePage) =>
    !page.film && (!page.chapter || page.chapter.kind === 'gallery') && page.group.images.length === 1;
  const imagePages = chapters.flatMap(chapter => chapter.media.filter(plainImage));
  const featureChapter = [
    chapters.find(chapter => chapter.id === 'system'),
    chapters.find(chapter => chapter.id === 'final-design'),
    ...chapters,
  ].find(chapter => (chapter?.media.filter(plainImage).length ?? 0) >= 2);
  const featured = (featureChapter?.media.filter(plainImage) ?? imagePages).slice(0, 2).sort((a, b) => pageRatio(b) - pageRatio(a));
  const heroImage = { ...opening, film: undefined };
  const process = chapters.find(chapter => chapter.id === 'development' && ['eufy-c15', 'origo'].includes(p.id));
  const detailPage = imagePages.find(page => !featured.includes(page) && !process?.media.includes(page)) ?? featured[0];
  const archiveSections = archive?.note.sections?.filter(section => section.body !== p.role);
  const archiveParagraphs = (archive?.note.paragraphs ?? [p.credits]).filter((paragraph, i, values) =>
    paragraph && values.indexOf(paragraph) === i && paragraph !== `${p.year} / ${p.category}` && !paragraphs.includes(paragraph));
  const sourceLinks = archive?.note.links ?? p.links?.map(link => ({ label: zh ? link.labelZh ?? link.label : link.label, url: link.url })) ?? [];
  const detailRows: NonNullable<EditorialNote['sections']> = [
    { title: zh ? '项目类型' : 'Project type', body: category },
    { title: zh ? '年份' : 'Year', body: p.year },
    ...(archiveSections ?? []),
  ];

  const renderMedia = (item: CasePage) => <CaseMedia item={item} title={title} zh={zh} opening={false}
    suspended={Boolean(expanded)} onExpand={expand}/>;

  const renderRows = (pages: CasePage[], leadingPair = false) =>
    (leadingPair ? [pages] : storyRows(pages)).map(row => {
      const ratios = row.map(pageRatio);
      const rowStyle = { '--row-columns': ratios.map(ratio => `minmax(0, ${ratio}fr)`).join(' ') } as CSSProperties;
      return <div className="case-story-row" key={row[0].id} style={rowStyle} data-pair={row.length > 1}>
        {row.map((item, i) => <figure key={item.id} id={item.id} className="case-story-item"
          style={{ '--case-media-ratio': ratios[i] } as CSSProperties}
          data-paper={item.group.white || undefined} data-demos={item.chapter?.kind === 'demos' || undefined}>
          <div className="case-story-frame">{renderMedia(item)}</div>
        </figure>)}
      </div>;
    });

  const renderChapter = (chapter: (typeof chapters)[number]) => {
    const lead = chapter.media[0];
    const heading = siteText(language, `${casePageKey(p.id, lead.id)}.title`, chapter.title || chapter.label) || chapter.label;
    const copy = [...new Set([chapter.body, ...chapter.media.flatMap(item => item.note.paragraphs ?? [])].filter(Boolean))];
    const captions = [...new Set(chapter.media.map((item, index) => {
      const caption = item.chapter?.kind === 'gallery' && item.group.white ? item.group.label[zh ? 1 : 0] :
        index > 0 ? item.note.title || item.note.eyebrow : undefined;
      return caption === heading || caption === chapter.label ? undefined : caption;
    }).filter(Boolean))];
    const links = [...new Map(chapter.media.flatMap(item => item.note.links ?? []).map(link => [link.url, link])).values()];
    const remaining = chapter.media.filter(item => !featured.includes(item));
    return <section key={chapter.id} id={`story-${chapter.id}`} className="case-story-section" aria-labelledby={`heading-${chapter.id}`}>
      {remaining.length > 0 && <div className="case-story-visuals">{renderRows(remaining)}</div>}
      <div className="case-story-heading">
        <h2 id={`heading-${chapter.id}`}>{heading}</h2>
        {copy.length > 0 && <div className="case-story-lead">{copy.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
        {captions.length > 0 && <p className="case-story-credit">{captions.join(' / ')}</p>}
        {links.length > 0 && <SourceLinks links={links}/>}
      </div>
    </section>;
  };

  const homeLabel = zh ? '返回首页' : 'Back to home';
  const previousLabel = `${zh ? '上一个项目' : 'Previous project'}: ${localizedProject(previous, language).title}`;
  const nextLabel = `${zh ? '下一个项目' : 'Next project'}: ${localizedProject(next, language).title}`;

  if (isVisoo) {
    return <VisooCaseViewer title={title} year={p.year} category={category} zh={zh} sections={mapSections} onClose={onClose} go={go}
      onLanguage={onLanguage} windowSource={windowSource}/>;
  }

  return <CaseEditorialContext value={{ projectId: p.id, title, year: p.year, category, zh, onLanguage, onClose, windowSource }}>
    {p.id === 'eufy-c15' ? <C15EditorialStory
      project={p} title={title} category={category} pages={slides} language={language} go={go}
      previous={{ href: `/project/${previous.id}`, title: localizedProject(previous, language).title }}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, options) => <CaseMedia item={{ ...item, film: undefined }} title={title} zh={zh}
        opening={options?.priority ?? false}
        previewSrc={options?.previewSrc}
        suspended={Boolean(expanded)} onExpand={expand}/>}
      renderVideo={(src, poster, label) => <CaseVideo src={src} poster={poster} label={label} zh={zh}
        suspended={Boolean(expanded)} preload="metadata"/>}/> : p.id === 'moca' ? <MocaCaseContent
      title={title} category={category} language={language} pages={slides} go={go}
      previous={{ href: `/project/${previous.id}`, title: localizedProject(previous, language).title }}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)}
        suspended={Boolean(expanded)} onExpand={expand}/>}
      renderVideo={(src, poster, label) => <CaseVideo src={src} poster={poster} label={label} zh={zh}
        suspended={Boolean(expanded)}/>}/> : p.id === 'qinliy' ? <QinliyEditorialStory
      title={title} year={p.year} language={language} pages={slides} sourceUrl={source?.url} go={go}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)}
        suspended={Boolean(expanded)} onExpand={expand}/>}
      renderVideo={(src, poster, label) => <CaseVideo src={src} poster={poster} label={label} zh={zh}
        suspended={Boolean(expanded)}/>}/> : p.id === 'mova-fresh-20' ? <MovaEditorialStory
      title={title} language={language} pages={slides} sources={p.sources ?? []} go={go}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)}
        suspended={Boolean(expanded)} onExpand={expand}/>}/> : p.id === 'hyperpet' ? <HyperpetEditorialStory
      title={title} year={p.year} language={language} hero={heroImage} sourceUrl={source?.url} go={go}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)}
        previewSrc={priority ? '/projects/hyperpet/hero-wide.webp' : undefined}
        suspended={Boolean(expanded)} onExpand={expand}/>}/> : p.id === 'carebene' ? <CarebeneEditorialStory
      title={title} category={category} language={language} hero={heroImage}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority, previewSrc) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)} previewSrc={previewSrc}
        suspended={Boolean(expanded)} onExpand={expand}/>}/> : p.id === 'origo' ? <OrigoEditorialStory
      title={title} language={language} template={heroImage} video={p.video}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      renderImage={(item, priority, previewSrc) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)} previewSrc={previewSrc}
        suspended={Boolean(expanded)} onExpand={expand}/>}
      renderVideo={(src, poster, label) => <CaseVideo src={src} poster={poster} label={label} zh={zh}
        suspended={Boolean(expanded)} preload="metadata"/>}/> : p.id === 'navos-fx20' ? <NavosImageStory
      title={title} category={category} lead={paragraphs[0] || overview.title || p.intro} language={language} template={heroImage}
      film={chapters.length > 0 && chapters.map(renderChapter)}
      previous={{ href: `/project/${previous.id}`, title: localizedProject(previous, language).title }}
      next={{ href: `/project/${next.id}`, title: localizedProject(next, language).title }}
      go={go} renderImage={(item, priority) => <CaseMedia item={item} title={title} zh={zh} opening={Boolean(priority)}
        suspended={Boolean(expanded)} onExpand={expand}/>}/> : <CaseEditorialLayout>
    <section id="overview" className="project-case-hero">
      <div className="project-case-inner">
        <div className="project-case-opening case-hero" data-shared={p.id}
          style={{ '--case-hero-ratio': pageRatio(heroImage) } as CSSProperties}>
          <CaseMedia item={heroImage} title={title} zh={zh} opening
            suspended={Boolean(expanded)} onExpand={expand}/>
        </div>
      </div>
    </section>
    <header className="project-case-inner case-identity project-case-identity">
      <div className="project-case-titles" data-case-title-group>
        <h1 id="case-title" tabIndex={-1}>{title}</h1>
        <p>{category}</p>
        {p.year && <p>{p.year}</p>}
        <nav className="project-case-actions" aria-label={zh ? '项目导航' : 'Project controls'}>
          <IconLink href="/" navigate={go} label={homeLabel} icon={ArrowLeft}/>
          {chapters.length > 0 && <IconLink href="#gallery" label={zh ? '浏览项目图像' : 'Browse project images'} icon={ArrowDown}/>}
          <IconLink href="#sources" label={zh ? '项目详情' : 'Project details'} icon={List}/>
          {source && <IconLink href={source.url} label={zh ? '查看项目来源' : 'View project source'} icon={ExternalLink}/>}
        </nav>
      </div>
      <div className="project-case-summary">
        {paragraphs[0] && <p>{paragraphs[0]}</p>}
        <dl className="project-case-meta">
          {p.role && <div><dt>{zh ? '设计职责' : 'Contribution'}</dt><dd>{p.role}</dd></div>}
          {featureChapter && featureChapter.label !== category && <div>
            <dt>{zh ? '关键词' : 'Keywords'}</dt><dd>{category} / {featureChapter.label}</dd>
          </div>}
        </dl>
      </div>
      {detailPage && <div className="project-case-thumbnail">{renderMedia(detailPage)}</div>}
    </header>
    <div id="gallery" className="project-case-gallery">
      <div className="project-case-inner">
        {featured.length > 0 && <div className="project-case-pair">{renderRows(featured, true)}</div>}
        {(overview.title || paragraphs.length > 1) && <section className="project-case-intro">
          {overview.title && <h2>{overview.title}</h2>}
          {paragraphs.slice(1).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </section>}
        {chapters.filter(chapter => chapter !== process).map(renderChapter)}
        {opening.film && !chapters.some(chapter => chapter.media.some(item => item.chapter?.kind === 'video' && item.chapter.src === opening.film)) &&
          <section className="case-story-section">
            <div className="case-story-frame" style={{ '--case-media-ratio': 16 / 9 } as CSSProperties}>
              <CaseVideo src={opening.film} poster={displaySource(opening.group.images[0])} label={title} zh={zh} suspended={Boolean(expanded)}/>
            </div>
            <div className="case-story-heading"><h2>{zh ? '产品影片' : 'Product film'}</h2></div>
          </section>}
      </div>
    </div>
    <section id="sources" className="project-case-details" aria-labelledby="case-story-sources">
      <div className="project-case-inner">
        <h2 id="case-story-sources">{zh ? '项目详情' : 'Project details'}</h2>
        <div className="project-case-detail-grid">
          {process ? <div className="project-case-process">{renderChapter(process)}</div> :
            detailPage && <div className="project-case-process">{renderMedia(detailPage)}</div>}
          <div className="project-case-facts">
            <dl className="project-case-fact-list">
              {detailRows.filter(row => row.body || row.items?.length).map((row, i) => <div key={i}><dt>{row.title}</dt>
                <dd>
                  {row.body && <p>{row.body}</p>}
                  {!!row.items?.length && <ul>{row.items.map((item, j) => <li key={j}>{item}</li>)}</ul>}
                </dd>
              </div>)}
            </dl>
            {archiveParagraphs.map((text, i) => <p key={i}>{text}</p>)}
            {sourceLinks.length > 0 && <SourceLinks links={sourceLinks}/>}
          </div>
        </div>
      </div>
    </section>
    <footer className="project-case-inner project-case-footer">
      <IconLink href="/" navigate={go} label={homeLabel} icon={X}/>
      <nav className="project-case-neighbors" aria-label={zh ? '浏览其他项目' : 'Browse projects'}>
        <IconLink href={`/project/${previous.id}`} navigate={go} label={previousLabel} icon={ArrowLeft}/>
        <IconLink href={`/project/${next.id}`} navigate={go} label={nextLabel} icon={ArrowRight}/>
      </nav>
    </footer>
    </CaseEditorialLayout>}
    {expanded && <dialog className="image-dialog case-image-dialog" ref={dialog} data-monochrome={expanded.monochrome || undefined}
      aria-label={zh ? '查看原图' : 'View full image'}
      onCancel={event => { event.preventDefault(); closeImage(false); }}
      onClick={event => { if (event.target === event.currentTarget) closeImage(event.detail !== 0); }}>
      <button type="button" className="image-dialog-close" autoFocus aria-label={zh ? '关闭' : 'Close'}
        onClick={event => closeImage(event.detail !== 0)}><X aria-hidden="true"/></button>
      <img src={expanded.src} alt={expanded.alt}/>
    </dialog>}
  </CaseEditorialContext>;
}
