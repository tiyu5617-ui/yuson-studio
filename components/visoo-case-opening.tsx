"use client";
import { AlignLeft, ArrowLeft, ArrowUpRight, Images, Info, Workflow } from 'lucide-react';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { IconLink } from '@/components/icon-link';
import { VisooPortraitStage } from '@/components/visoo-portrait-stage';
import { galleryImageSize } from '@/lib/gallery-media';
import './visoo-case-opening.css';

type Props = {
  project: Project;
  language: Language;
  index: number;
  count: number;
  next: { id: string; title: string };
  navigate: (path: string) => void;
  onExpand: (src: string, alt: string, button: HTMLButtonElement) => void;
};

/** A VISOO-only composition; the shared case body and routes stay intact. */
export function VisooCaseOpening({ project: p, language, index, count, next, navigate, onExpand }: Props) {
  const zh = language === 'zh';
  const size = galleryImageSize(p.caseHero ?? p.cover);
  return <section className="visoo-composition" aria-labelledby="case-title">
    <figure className="case-hero visoo-overview-image" data-shared={p.id}>
      <img src={p.caseHero ?? p.cover} width={size?.[0]} height={size?.[1]} alt={`${p.title} / ${p.category}`} fetchPriority="high"/>
    </figure>
    <aside className="visoo-information case-identity">
      <div className="visoo-information-topline"><span>{zh ? '空间视频相机' : 'Spatial video camera'}</span><span>{p.year}</span></div>
      <div className="visoo-information-copy">
        <h1 id="case-title" tabIndex={-1}>{p.title}</h1>
        <p className="visoo-information-category">{p.caseSubtitle ?? p.category}</p>
        <p className="visoo-information-intro">{p.intro}</p>
        {p.intent && <p className="visoo-information-intent">{p.intent}</p>}
        {p.role && <dl className="visoo-contribution"><dt>{zh ? '设计职责' : 'Contribution'}</dt><dd>{p.role}</dd></dl>}
      </div>
      <div className="visoo-information-bottom">
        <nav className="visoo-section-links case-nav" aria-label={zh ? '案例章节' : 'Case sections'}>
          <div><IconLink href="#overview" label={zh ? '概览' : 'Overview'} icon={AlignLeft}/><IconLink href="#gallery" label={zh ? '图像' : 'Gallery'} icon={Images}/><IconLink href="#development" label={zh ? '设计思路' : 'Design approach'} icon={Workflow}/><IconLink href="#sources" label={zh ? '项目信息' : 'Project information'} icon={Info}/></div>
        </nav>
        <div className="visoo-information-footer">
          <span>{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · YUSON / SUOSI</span>
          <nav className="visoo-route-links" aria-label={zh ? '案例导航' : 'Case navigation'}><IconLink href="/" navigate={navigate} label={zh ? '返回首页' : 'Back to index'} icon={ArrowLeft}/><IconLink href={`/project/${next.id}`} navigate={navigate} label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`} icon={ArrowUpRight}/></nav>
        </div>
      </div>
    </aside>
    <VisooPortraitStage language={language} onExpand={onExpand}/>
    <VisooPortraitStage mobile language={language} onExpand={onExpand}/>
  </section>;
}
