"use client";

import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { CaseCanvasNode, CaseCanvasSection } from '@/lib/case-canvas-layout';
import type { CaseCopy } from '@/lib/case-narrative/types';
import {
  recordingLabels, selectedDirectionSketches, visooChapters, visooEpilogue, visooProjectPlates, type VisooPlate,
} from '@/lib/case-narrative/visoo-final';
import {
  visooBackgroundReferences, visooDirectionReferences, visooReferenceLicenses, visooResearchReferences,
} from '@/lib/case-narrative/visoo-final-references';
import { projects } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { CaseViewer } from './case-viewer';
import { CaseVideo } from './case-video';
import { follow, type Navigate } from './reference-chrome';
import './visoo-final-study.css';

type ProjectImage = NonNullable<CaseCanvasNode['image']>;
type Chapter = keyof typeof visooChapters;

function ProjectPlate({ image, className, priority, children }: {
  image: ProjectImage;
  className?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  return <figure className={className} style={{ '--visoo-image-ratio': image.ratio } as CSSProperties}>
    <img src={withBasePath(image.src)} alt={image.alt} style={{ aspectRatio: image.ratio }}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} draggable={false}/>
    {children && <figcaption>{children}</figcaption>}
  </figure>;
}

function Plate({ plate, language, className, children }: {
  plate: VisooPlate;
  language: Language;
  className?: string;
  children?: ReactNode;
}) {
  return <figure className={className} style={{ '--visoo-image-ratio': plate.size[0] / plate.size[1] } as CSSProperties}>
    <img src={withBasePath(plate.src)} width={plate.size[0]} height={plate.size[1]}
      alt={plate.alt[language]} loading="lazy" draggable={false}/>
    {children && <figcaption>{children}</figcaption>}
  </figure>;
}

function Copy({ paragraphs, language, className }: {
  paragraphs: readonly CaseCopy[];
  language: Language;
  className?: string;
}) {
  return <div className={className ? 'visoo-copy ' + className : 'visoo-copy'}>
    {paragraphs.map(paragraph => <p key={paragraph.en}>{paragraph[language]}</p>)}
  </div>;
}

function Heading({ chapter, language }: { chapter: Chapter; language: Language }) {
  const { name, number } = visooChapters[chapter];
  return <h2 className="visoo-chapter-title">{number} / {name[language]}</h2>;
}

const chapterIds: Record<Chapter, string> = {
  background: 'background', research: 'research', exploration: 'exploration', direction: 'direction',
  development: 'development', concept: 'concept', recording: 'recording-modes',
  charging: 'storage-charging', details: 'details', final: 'final-design',
};
const idPrefix = 'visoo-reader-';
const id = (chapter: Chapter) => idPrefix + chapterIds[chapter];
const legacySections = {
  [idPrefix + 'system']: id('concept'),
  [idPrefix + 'experience']: id('recording'),
  [idPrefix + 'charging']: id('charging'),
  [idPrefix + 'final']: id('final'),
  [idPrefix + 'form']: id('final'),
};

function ReferenceSources({ language }: { language: Language }) {
  const references = [...visooBackgroundReferences, ...visooResearchReferences, ...visooDirectionReferences];
  const zh = language === 'zh';
  return <details className="visoo-reference-sources">
    <summary>{zh ? '参考图来源与授权' : 'Photo credits and licenses'}</summary>
    <p>{zh ? '外部摄影在本次编辑中补充，用于说明品类与设计意向。' :
      'External photographs were added for this edition to illustrate product categories and visual direction.'}</p>
    <ul>{references.map(reference => <li key={reference.src}>
      <a href={reference.page} target="_blank" rel="noreferrer">{reference.subject}</a>
      {' · '}{reference.author}{' · '}
      <a href={visooReferenceLicenses[reference.license]} target="_blank" rel="noreferrer">{reference.license}</a>
      {' · '}{reference.edits[language]}
    </li>)}</ul>
  </details>;
}

export function VisooCaseViewer({ title, year, category, zh, sections, onLanguage, onClose, windowSource, go }: {
  title: string;
  year: string;
  category: string;
  zh: boolean;
  sections: CaseCanvasSection<CaseCanvasNode>[];
  onLanguage: (language: Language) => void;
  onClose: () => void;
  windowSource?: DOMRect | null;
  go: Navigate;
}) {
  const [overview, background, exploration, system, experience, , final, archive] = sections;
  const wearingForm = overview.below![1];
  const handheldPortrait = experience.below![0].image!;
  const film = background.below?.[0]?.video;
  const language: Language = zh ? 'zh' : 'en';
  const t = (en: string, cn: string) => zh ? cn : en;
  const reference = visooChapters;
  const plates = visooProjectPlates;
  const coverId = idPrefix + 'overview';
  const next = visooEpilogue.next;
  const nextProject = next && projects.find(project => project.id === next.projectId);
  const nextPath = nextProject ? '/project/' + nextProject.id : undefined;

  useEffect(() => {
    function restoreSection() {
      const hash = window.location.hash.slice(1);
      if (!hash.startsWith(idPrefix)) return;
      const target = document.getElementById(legacySections[hash] ?? hash);
      const viewport = target?.closest<HTMLElement>('.case-reader-scroll');
      if (!target || !viewport) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      viewport.scrollTo({ top: viewport.scrollTop + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 12,
        behavior: 'instant' });
    }
    const frame = requestAnimationFrame(restoreSection);
    window.addEventListener('hashchange', restoreSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', restoreSection);
    };
  }, []);

  function modeCaption(position: number) {
    const { name, note } = recordingLabels[position];
    return <><span>{name[language]}</span>{note[language]}</>;
  }

  return <CaseViewer projectId="visoo" title={title} year={year} category={category} zh={zh} thumbnails={[]}
    onLanguage={onLanguage} onClose={onClose} windowSource={windowSource}>
    <section id={coverId} data-case-reading-stop aria-label={overview.title} className="visoo-final-chapter visoo-cover">
      <ProjectPlate image={overview.anchor.image!} className="visoo-cover-plate" priority/>
      <header className="visoo-cover-caption">
        <div><h2>{title}</h2><p>{t('Modular Recording System', '模块化影像记录系统')}</p></div>
        <p>{t('Concept Design', '概念设计')} / {year}</p>
      </header>
    </section>

    <div className="visoo-context-spread">
      <section id={id('background')} data-case-reading-stop aria-label={reference.background.name[language]}
        className="visoo-final-chapter visoo-background">
        <div className="visoo-background-copy"><Heading chapter="background" language={language}/>
          <Copy paragraphs={reference.background.paragraphs} language={language}/>
        </div>
        <Plate plate={visooBackgroundReferences[0]} language={language} className="visoo-context-wear"/>
        <Plate plate={visooBackgroundReferences[1]} language={language} className="visoo-context-charge"/>
      </section>

      <section id={id('research')} data-case-reading-stop aria-label={reference.research.name[language]}
        className="visoo-final-chapter visoo-research">
        <div className="visoo-research-copy"><Heading chapter="research" language={language}/>
          <Copy paragraphs={reference.research.paragraphs} language={language}/>
          <p className="visoo-research-conclusion">{reference.research.conclusion[language]}</p>
          <p className="visoo-source-note">{reference.research.provenance[language]}</p>
        </div>
        <div className="visoo-research-photos">
          {visooResearchReferences.map(plate => <Plate key={plate.src} plate={plate} language={language}>
            <span>{plate.subject}</span>{plate.caption?.[language]}
          </Plate>)}
        </div>
      </section>
    </div>

    <section id={id('exploration')} data-case-reading-stop aria-label={reference.exploration.name[language]}
      className="visoo-final-chapter visoo-exploration">
      <figure className="visoo-exploration-board">
        <a href={withBasePath(exploration.anchor.image!.src)} target="_blank" rel="noreferrer"
          aria-label={t('Open the full original sketch in a new tab', '在新标签页查看完整原始草图')}>
          <img src={withBasePath(exploration.anchor.image!.src)} alt={exploration.anchor.image!.alt}
            width={1890} height={1620} loading="lazy" draggable={false}/>
        </a>
      </figure>
      <div className="visoo-exploration-copy"><Heading chapter="exploration" language={language}/>
        <Copy paragraphs={reference.exploration.paragraphs} language={language}/>
      </div>
    </section>

    <div className="visoo-direction-spread">
      <section id={id('direction')} data-case-reading-stop aria-label={reference.direction.name[language]}
        className="visoo-final-chapter visoo-direction">
        <Plate plate={visooDirectionReferences[0]} language={language} className="visoo-direction-wear"/>
        <Plate plate={visooDirectionReferences[2]} language={language} className="visoo-direction-material"/>
        <div className="visoo-direction-pair">
          <Plate plate={visooDirectionReferences[1]} language={language} className="visoo-direction-frame"/>
          <Plate plate={visooDirectionReferences[3]} language={language} className="visoo-direction-object"/>
        </div>
        <div className="visoo-direction-copy"><Heading chapter="direction" language={language}/>
          <Copy paragraphs={reference.direction.paragraphs} language={language}/>
          <p className="visoo-source-note">{reference.direction.provenance[language]}</p>
        </div>
      </section>

      <section id={id('development')} data-case-reading-stop aria-label={reference.development.name[language]}
        className="visoo-final-chapter visoo-development">
        <Heading chapter="development" language={language}/>
        <Copy paragraphs={reference.development.paragraphs} language={language} className="visoo-development-copy"/>
        {selectedDirectionSketches.map((plate, index) =>
          <Plate key={plate.src} className={index === 0 ? 'visoo-development-main' : 'visoo-development-secondary'}
            plate={plate} language={language}/>)}
      </section>
    </div>

    <section id={id('concept')} data-case-reading-stop aria-label={reference.concept.name[language]}
      className="visoo-final-chapter visoo-concept">
      <Plate className="visoo-module-plate" plate={plates.independentModules} language={language}/>
      <div className="visoo-concept-context">
        <Plate plate={plates.modulesAttached} language={language}/>
        <div className="visoo-concept-copy">
          <Heading chapter="concept" language={language}/>
          <Copy paragraphs={reference.concept.paragraphs} language={language}/>
        </div>
      </div>
    </section>

    <section id={id('recording')} data-case-reading-stop aria-label={reference.recording.name[language]}
      className="visoo-final-chapter visoo-recording">
      <div className="visoo-recording-copy"><Heading chapter="recording" language={language}/>
        <Copy paragraphs={reference.recording.paragraphs} language={language}/>
      </div>
      <div className="visoo-modes">
        <ProjectPlate image={wearingForm.image!}>{modeCaption(0)}</ProjectPlate>
        <Plate plate={plates.handheld} language={language}>{modeCaption(1)}</Plate>
        <Plate plate={plates.stationary} language={language}>{modeCaption(2)}</Plate>
      </div>
    </section>

    <div className="visoo-hardware-spread">
      <section id={id('charging')} data-case-reading-stop aria-label={reference.charging.name[language]}
        className="visoo-final-chapter visoo-charging">
        <Heading chapter="charging" language={language}/>
        <ProjectPlate image={system.anchor.image!} className="visoo-charging-plate"/>
        <Copy paragraphs={reference.charging.paragraphs} language={language} className="visoo-charging-copy"/>
      </section>

      <section id={id('details')} data-case-reading-stop aria-label={reference.details.name[language]}
        className="visoo-final-chapter visoo-details">
        <Heading chapter="details" language={language}/>
        <Plate plate={plates.temple} language={language} className="visoo-temple-plate"/>
        <div className="visoo-detail-closeups">
          <Plate plate={plates.lens} language={language}/>
          <Plate plate={plates.bridge} language={language}/>
        </div>
        <Copy paragraphs={reference.details.paragraphs} language={language} className="visoo-detail-copy"/>
      </section>
    </div>

    <section id={id('final')} data-case-reading-stop aria-label={reference.final.name[language]}
      className="visoo-final-chapter visoo-final-gallery">
      <Heading chapter="final" language={language}/>
      <div className="visoo-gallery-triptych">
        <ProjectPlate image={experience.anchor.image!} className="visoo-gallery-wear"/>
        <Plate plate={plates.finalHero} language={language} className="visoo-gallery-hero"/>
        <ProjectPlate image={handheldPortrait} className="visoo-gallery-handheld"/>
      </div>
      <div className="visoo-gallery-system">
        <ProjectPlate image={final.anchor.image!} className="visoo-gallery-family"/>
        <Plate plate={plates.finalDetached} language={language} className="visoo-gallery-detached"/>
      </div>
      <div className="visoo-gallery-meta">
        <h3>{title} / {t('Modular Recording System', '模块化影像记录系统')}</h3>
        <p>{t('Concept Design', '概念设计')} / {year}</p>
      </div>
      <div className="visoo-gallery-credits">
        <dl>{archive.anchor.facts?.filter(fact => fact.value !== year).map(({ label, value }) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {archive.anchor.links?.filter(link => !link.url.startsWith('/')).map(link =>
          <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}
      </div>
      {film && <details id={idPrefix + 'film'} className="visoo-gallery-film">
        <summary>{t('Original product film', '原始产品短片')}</summary>
        <figure style={{ '--case-film-ratio': film.ratio } as CSSProperties}>
          <CaseVideo src={film.src} poster={film.poster} label={t('VISOO product film', 'VISOO 产品短片')}
            zh={zh} suspended={false} preload="none"/>
        </figure>
      </details>}
    </section>

    <footer className="visoo-final-chapter visoo-epilogue">
      <div className="visoo-epilogue-copy"><h2 className="visoo-chapter-title">{visooEpilogue.title[language]}</h2>
        <Copy paragraphs={visooEpilogue.paragraphs} language={language}/>
      </div>
      {next && nextPath && <a className="visoo-epilogue-next" href={withBasePath(nextPath)}
        onClick={event => follow(event, nextPath, go, event.currentTarget)}>
        <Plate plate={next.plate} language={language}>{t('Next Project / 光帆耳机', '下一个项目 / 光帆耳机')}</Plate>
      </a>}
      <ReferenceSources language={language}/>
    </footer>
  </CaseViewer>;
}
