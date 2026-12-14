'use client';

import { useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import { galleryImageSize } from '@/lib/gallery-media';
import { localizedProject, type Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { visooFinalCreditKeys, visooStoryImages } from '@/lib/visoo-story';
import { follow, type Navigate } from './reference-chrome';
import './visoo-editorial-page.css';

const copy = {
  zh: {
    idea: '眼镜本身，依然是眼镜',
    form: '从镜框到独立模块',
    connection: '戴上与取下之间',
    camera: '一台相机，多种视角',
    system: '收纳、充电，再出发',
    film: '产品影片',
    contribution: '设计职责',
    credits: '项目署名',
    original: 'Behance 项目',
    back: '返回作品',
    next: '下一个项目',
    templeAlt: '镜腿与镜框连接细节',
    modulesAlt: '两枚独立记录模块',
    wearingAlt: 'VISOO 眼镜佩戴在深色头模上的产品渲染',
    tripodAlt: 'VISOO 相机安装在三脚架上的正面视图',
    caseAlt: '充电盒完整外观',
  },
  en: {
    idea: 'Eyewear stays eyewear',
    form: 'From frames to modules',
    connection: 'Made to detach',
    camera: 'One camera, different perspectives',
    system: 'Ready for the next use',
    film: 'Product film',
    contribution: 'Contribution',
    credits: 'Credits',
    original: 'Behance project',
    back: 'Back to Work',
    next: 'Next project',
    templeAlt: 'Detail of the junction between the temple and frame',
    modulesAlt: 'Two independent recording modules',
    wearingAlt: 'VISOO glasses shown on a dark mannequin head',
    tripodAlt: 'Front view of the VISOO camera mounted on a tripod',
    caseAlt: 'Exterior of the VISOO charging case',
  },
} as const;

type ProductImage = { src: string; alt: string; width?: number; height?: number };

function original(file: string, alt: string): ProductImage {
  const src = `/projects/visoo/${file}`;
  const [width, height] = galleryImageSize(src) ?? [];
  return { src, alt, width, height };
}

function VisooImage({ image, hero }: { image: ProductImage; hero?: boolean }) {
  return <figure className={hero ? 'visoo-page-hero' : undefined}>
    <img src={withBasePath(image.src)} alt={image.alt} width={image.width} height={image.height}
      loading={hero ? 'eager' : 'lazy'} decoding="async" fetchPriority={hero ? 'high' : undefined}/>
  </figure>;
}

export function VisooEditorialPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const t = copy[language];
  const p = localizedProject(project, language);
  const media = visooStoryImages();
  const localized = ({ alt, ...image }: typeof media.hero): ProductImage => ({ ...image, alt: alt[language] });
  const hero = original('visoo-hero.webp', media.hero.alt[language]);
  const contribution = siteText(language, visooFinalCreditKeys.role, p.role ?? '');
  const credits = siteText(language, visooFinalCreditKeys.credits, p.credits ?? '');
  const title = siteText(language, 'project.visoo.title', p.title);
  const intro = siteText(language, 'project.visoo.intro', p.intro);
  const category = siteText(language, 'project.visoo.category', p.category);
  const year = siteText(language, 'project.visoo.year', p.year);

  return <main id="main" className="visoo-page" aria-labelledby="visoo-page-title">
    <header className="visoo-page-inset visoo-page-intro">
      <h1 id="visoo-page-title" tabIndex={-1}>{title}</h1>
      <p className="visoo-page-meta">{year} / {category}</p>
      <p className="visoo-page-lead">{intro}</p>
    </header>
    <VisooImage image={hero} hero/>

    <section className="visoo-page-inset visoo-page-section visoo-page-pair visoo-page-copy-pair" aria-labelledby="visoo-idea">
      <div className="visoo-page-copy">
        <h2 id="visoo-idea">{t.idea}</h2>
        <p>{p.context}</p>
        <dl className="visoo-page-credits">
          <div><dt>{t.contribution}</dt><dd>{contribution}</dd></div>
          <div><dt>{t.credits}</dt><dd>{credits}</dd></div>
        </dl>
      </div>
      <VisooImage image={original('visoo-01.webp', t.wearingAlt)}/>
    </section>

    <section className="visoo-page-inset visoo-page-section" aria-labelledby="visoo-form">
      <div className="visoo-page-copy">
        <h2 id="visoo-form">{t.form}</h2>
        <p>{p.decisions?.[1]}</p>
      </div>
      <VisooImage image={original('visoo-sketch-exploration.webp', media.sketches.alt[language])}/>
    </section>

    <section className="visoo-page-inset visoo-page-section" aria-labelledby="visoo-connection">
      <div className="visoo-page-copy">
        <h2 id="visoo-connection">{t.connection}</h2>
        <p>{p.decisions?.[0]}</p>
      </div>
      <div className="visoo-page-pair">
        {media.transformation.slice(0, 2).map(({ image }) => <VisooImage key={image.id} image={localized(image)}/>)}
      </div>
      <div className="visoo-page-pair">
        <VisooImage image={original('visoo-06.webp', t.templeAlt)}/>
        <VisooImage image={original('visoo-07.webp', t.modulesAlt)}/>
      </div>
    </section>

    <section className="visoo-page-inset visoo-page-section" aria-labelledby="visoo-camera">
      <div className="visoo-page-copy">
        <h2 id="visoo-camera">{t.camera}</h2>
        <p>{p.process?.[2]}</p>
      </div>
      <div className="visoo-page-pair visoo-page-use">
        <VisooImage image={localized(media.experience[1])}/>
        <VisooImage image={original('usage-tripod.png', t.tripodAlt)}/>
      </div>
    </section>

    <section className="visoo-page-inset visoo-page-section" aria-labelledby="visoo-system">
      <div className="visoo-page-copy">
        <h2 id="visoo-system">{t.system}</h2>
        <p>{p.decisions?.[2]}</p>
      </div>
      <div className="visoo-page-pair visoo-page-charging">
        <VisooImage image={original('visoo-08.webp', media.system.main.alt[language])}/>
        <VisooImage image={original('visoo-09.webp', t.caseAlt)}/>
      </div>
      <VisooImage image={original('visoo-system-original.webp', media.system.overview.alt[language])}/>
    </section>

    {p.video && <section className="visoo-page-inset visoo-page-section" aria-labelledby="visoo-film">
      <h2 id="visoo-film">{t.film}</h2>
      <video src={withBasePath(p.video)} poster={withBasePath(hero.src)} controls playsInline preload="none"/>
    </section>}

    <footer className="visoo-page-inset visoo-page-footer">
      {p.links?.map(link => <a className="visoo-page-original" key={link.url} href={link.url} target="_blank" rel="noreferrer">{t.original}</a>)}
      <nav aria-label={language === 'zh' ? '项目导航' : 'Project navigation'}>
        <a href={withBasePath('/cases')} onClick={event => follow(event, '/cases', go)}>{t.back}</a>
        <a href={withBasePath('/project/eufy-c15')} onClick={event => follow(event, '/project/eufy-c15', go)}>
          <span>{t.next}</span><span>eufy C15</span>
        </a>
      </nav>
    </footer>
  </main>;
}
