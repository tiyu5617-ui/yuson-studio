import type { MouseEvent, ReactNode } from 'react';
import { Maximize } from 'lucide-react';
import { visooPerspective, visooStoryImages, type VisooStoryImage } from '@/lib/visoo-story';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { visooOriginalCopy } from '@/lib/visoo-original-copy';
import { follow, type Navigate } from './reference-chrome';
import './visoo-editorial-story.css';

type Props = {
  title: string;
  category: string;
  year: string;
  language: Language;
  projectCopy: Pick<Project, 'decisions'>;
  sourceUrl?: string;
  film?: ReactNode;
  role: string;
  credits: string;
  go: Navigate;
  onExpand: (button: HTMLButtonElement, src: string, alt: string, animate: boolean) => void;
};

function Visual({ image, language, onExpand, priority = false }: Pick<Props, 'language' | 'onExpand'> & {
  image: VisooStoryImage;
  priority?: boolean;
}) {
  const alt = image.alt[language];
  return <button type="button" className="project-case-image visoo-story-image"
    aria-label={`${language === 'zh' ? '放大查看' : 'View full image'}: ${alt}`}
    onClick={event => onExpand(event.currentTarget, image.src, alt, event.detail !== 0)}>
    <img src={image.src} alt={alt} width={image.width} height={image.height} draggable={false}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}/>
    <Maximize className="project-case-expand" aria-hidden="true"/>
  </button>;
}

export function VisooEditorialStory({ title, category, year, language, projectCopy, sourceUrl, film, role, credits, go, onExpand }: Props) {
  const zh = language === 'zh';
  const images = visooStoryImages();
  const visual = { language, onExpand };
  const perspective = visooPerspective[language];
  const navigate = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => follow(event, href, go);

  return <div className="visoo-story">
    <section id="overview" className="visoo-story-hero" aria-label={title}>
      <div className="visoo-story-hero-frame case-hero" data-shared="visoo">
        <Visual image={images.hero} {...visual} priority/>
      </div>
    </section>

    <div className="visoo-story-inner">
      <section id="gallery" aria-labelledby="case-title">
        <header className="visoo-story-intro visoo-grid">
          <div className="visoo-story-identity" data-case-title-group>
            <h1 id="case-title" tabIndex={-1}>{title}</h1>
            <p className="visoo-story-meta">{category} <span aria-hidden="true">·</span> {year}</p>
          </div>
          <p className="visoo-story-lead" data-visoo-original="concept">{visooOriginalCopy.concept[language]}</p>
          <nav className="visoo-story-index" aria-label={zh ? '项目导航' : 'Project controls'}>
            <a href="#gallery-pair">{zh ? '项目图像' : 'Images'}</a>
            <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
          </nav>
        </header>

        <div id="gallery-pair" className="visoo-story-pair visoo-story-object-pair">
          {images.object.map(image => <figure key={image.id} id={image.id} className="case-story-item">
            <Visual image={image} {...visual}/>
          </figure>)}
        </div>
        {film && <figure id="film" className="visoo-story-film">
          {film}
          <figcaption className="visoo-story-caption visoo-grid">
            <p className="visoo-story-perspective">{perspective}</p>
            <p className="visoo-story-background" data-visoo-original="background">{visooOriginalCopy.background[language]}</p>
          </figcaption>
        </figure>}
      </section>

      <section id="story-development" className="visoo-story-spread" aria-labelledby="visoo-development-title">
        <div className="visoo-story-development-grid visoo-grid">
          <figure id={images.sketches.id} className="case-story-item visoo-story-sketches">
            <Visual image={images.sketches} {...visual}/>
          </figure>
          <div className="visoo-story-form-references" role="group" aria-labelledby="form-references">
            {images.formReferences.map(image => (
              <figure key={image.id} id={image.id} className="case-story-item">
                <Visual image={image} {...visual}/>
              </figure>
            ))}
          </div>
        </div>
        <div className="visoo-story-process-note visoo-grid">
          <p id="form-references" className="visoo-story-caption">{zh ? '形态意向图' : 'Form references'}</p>
          <h2 id="visoo-development-title">{zh ? '设计探索' : 'Design exploration'}</h2>
          <p lang="zh-CN" data-visoo-original="development">{visooOriginalCopy.development}</p>
        </div>
      </section>

      <section id="transformation" className="visoo-story-spread" aria-label={zh ? '连接、分离与手持' : 'Attached, detached and handheld'}>
        <ol className="visoo-story-plates visoo-story-states" role="list">
          {images.transformation.map(state => <li key={state.image.id}>
            <figure id={state.image.id} className="case-story-item">
              <Visual image={state.image} {...visual}/>
              <figcaption className="visoo-story-caption">
                <span>{state.title[language]}</span>
                <span>{state.description[language]}</span>
              </figcaption>
            </figure>
          </li>)}
        </ol>
      </section>

      <div className="visoo-story-spread">
        <section id="story-experience" className="visoo-story-pair visoo-story-experience"
          aria-label={zh ? '佩戴与手持' : 'Wearable and handheld'}>
          {images.experience.map(image => <figure key={image.id} id={image.id} className="case-story-item">
            <Visual image={image} {...visual}/>
          </figure>)}
        </section>
        <section id="story-details" className="visoo-story-details" aria-label={zh ? '连接与造型' : 'Connection and form'}>
          <div className="visoo-story-pair">
            {images.details.map(image => <figure key={image.id} id={image.id} className="case-story-item">
              <Visual image={image} {...visual}/>
            </figure>)}
          </div>
          <div className="visoo-story-pair visoo-story-caption">
            {projectCopy.decisions?.slice(0, 2).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>
      </div>

      <section id="story-system" className="visoo-story-spread" aria-label={zh ? '产品系统' : 'Product system'}>
        <div className="visoo-story-plates visoo-story-system-plates">
          <figure id={images.system.main.id} className="case-story-item">
            <Visual image={images.system.main} {...visual}/>
          </figure>
          <figure id={images.system.charging.id} className="case-story-item"
            data-charging-detail={images.system.charging.src.endsWith('/render-selection/charging-system.webp') || undefined}>
            <Visual image={images.system.charging} {...visual}/>
          </figure>
          <figure id={images.system.tripod.id} className="case-story-item">
            <Visual image={images.system.tripod} {...visual}/>
          </figure>
        </div>
        <figure id={images.system.overview.id} className="case-story-item visoo-story-system-overview">
          <Visual image={images.system.overview} {...visual}/>
          <figcaption className="visoo-story-caption">{projectCopy.decisions?.[2]}</figcaption>
        </figure>
      </section>

      <footer id="sources" className="visoo-story-colophon visoo-grid" aria-label={zh ? '项目详情' : 'Project details'}>
        <dl className="visoo-story-facts">
          {role && <div><dt>{zh ? '我的职责' : 'My role'}</dt><dd>{role}</dd></div>}
          {credits
            ? <div><dt>{zh ? '合作与署名' : 'Collaboration / Credits'}</dt><dd>{credits}</dd></div>
            : <div><dt>{zh ? '项目所有者' : 'Project owners'}</dt><dd>{visooOriginalCopy.owners.join(' / ')}</dd></div>}
        </dl>
        <nav className="visoo-story-next" aria-label={zh ? '继续浏览' : 'Continue browsing'}>
          <a href="/" onClick={navigate('/')}>{zh ? '返回首页' : 'Back to home'}</a>
          {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer">Behance <span aria-hidden="true">↗</span></a>}
        </nav>
      </footer>
    </div>
  </div>;
}
