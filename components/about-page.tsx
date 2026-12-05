"use client";

import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Language } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { emptySiteContent, identityCopy, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { workProjectListing } from '@/lib/work-project-listing';
import { RecognitionCarousel } from './about-recognition';
import { CaseVideo } from './case-video';
import { CaseViewerWindow } from './case-viewer-window';
import { follow, PortfolioLanguage, type Navigate } from './reference-chrome';
import './about-page.css';

type AboutPageProps = {
  language: Language;
  navigate: Navigate;
  source?: DOMRect | null;
  onClose: () => void;
  onLanguage: (language: Language) => void;
};

const biographies = {
  en: [
    'I’m YUSON (永聪), an industrial designer based in Shenzhen. I’ve worked on smart hardware, consumer electronics, robotics and everyday products. I like learning what people need from each product, how it works and how it’s made.',
    'I enjoy turning ideas into physical objects, from exploring concepts and form to refining materials, processes and construction. I want the things I design to work as well in everyday use as they look.',
    'I stay curious about new technologies, materials and ways of making things. How objects fit into people’s lives is a question I want to keep exploring.',
    'Outside work, I enjoy film photography, cinema and science fiction. I often record the objects, light and details I notice in daily life. Sometimes those observations inspire my design work.',
  ],
  zh: [
    '我是永聪（YUSON），一名在深圳工作的工业设计师。我做过智能硬件、消费电子、机器人和日常用品。我喜欢接触不同的设计问题，了解产品背后的技术、使用需求与制造方式。',
    '我享受把想法变成实物的过程，从探索概念、推敲形态，到处理材料、工艺和结构细节。我希望做出的东西既在视觉上成立，也能经得起日常使用。',
    '我对新技术、新材料和不同的制造方式保持好奇。物件怎样融入人的日常生活，是我想继续探索的问题。',
    '工作之外，我喜欢胶片摄影、电影和科幻，也常记录日常的物件、光影与细节。有时，这些观察也会给设计带来灵感。',
  ],
};

export const aboutCopy = {
  en: {
    biography: biographies.en.join('\n\n'),
    introduction: 'Introduction',
    experience: 'Experience',
    projectExperience: 'Projects',
    education: 'Education',
    school: 'Huizhou University',
    subject: 'Product Design',
    designer: 'Industrial Designer',
    intern: 'Industrial Design Intern',
    archive: 'Photography archive',
    resume: 'Résumé',
    film: 'Original opening film',
    photoAlt: 'Black-and-white portrait of YUSON',
  },
  zh: {
    biography: biographies.zh.join('\n\n'),
    introduction: '自我介绍',
    experience: '工作经历',
    projectExperience: '项目经历',
    education: '教育背景',
    school: '惠州学院',
    subject: '产品设计',
    designer: '工业设计师',
    intern: '工业设计实习生',
    archive: '摄影档案',
    resume: '简历',
    film: '原开场短片',
    photoAlt: '永聪的黑白肖像',
  },
} as const;

const employment = [
  { studio: 'SUOSI', years: '2023–2026', role: 'designer' },
  { studio: 'Shejizou Industrial Design', years: '2021–2023', role: 'designer' },
  { studio: 'Zero Gravity Industrial Design', years: '2020–2021', role: 'intern' },
] as const;

const chapters = [
  { id: 'about-title', key: 'introduction' },
  { id: 'about-experience-title', key: 'experience' },
  { id: 'about-projects-title', key: 'projectExperience' },
] as const;

export function AboutPage({ language, navigate, source, onClose, onLanguage }: AboutPageProps) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const t = aboutCopy[language];
  const rail = useRef<HTMLDivElement>(null);
  const chapterJump = useRef<{ index: number; scrollTop: number } | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const name = siteText('en', 'home.name', identityCopy.en.name);
  const localName = siteText('zh', 'home.name', identityCopy.zh.name);
  const role = siteText(language, 'home.role', identityCopy[language].role);
  const introduction = siteText(language, 'about.biography', t.biography).trim().split(/\r?\n(?:[ \t]*\r?\n)+/);

  const syncSection = useCallback(() => {
    const viewport = rail.current;
    if (!viewport?.clientHeight) return;
    const jump = chapterJump.current;
    if (jump && Math.abs(viewport.scrollTop - jump.scrollTop) < 1) {
      setActiveSection(jump.index);
      return;
    }
    chapterJump.current = null;
    const top = viewport.getBoundingClientRect().top;
    const readingLine = top + Math.min(150, Math.max(56, viewport.clientHeight * .18));
    const atEnd = viewport.scrollTop > 0 && viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 2;
    const current = atEnd ? chapters.length - 1 : chapters.findLastIndex(({ id }) => {
      const heading = viewport.querySelector(`#${id}`);
      return heading !== null && heading.getBoundingClientRect().top <= readingLine;
    });
    setActiveSection(Math.max(0, current));
  }, []);

  useLayoutEffect(() => {
    const viewport = rail.current;
    if (!viewport) return;
    const savedScroll = window.history.state?.aboutProjectScroll;
    if (typeof savedScroll === 'number') viewport.scrollTo({ top: savedScroll, behavior: 'instant' });
    const observer = new ResizeObserver(syncSection);
    observer.observe(viewport);
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);
    return () => observer.disconnect();
  }, [syncSection]);

  function goToChapter(id: string, index: number) {
    const viewport = rail.current;
    const heading = viewport?.querySelector<HTMLElement>(`#${id}`);
    if (!viewport || !heading) return;
    const top = heading.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - 24;
    viewport.scrollTo({ top: index === 0 ? 0 : top, behavior: 'instant' });
    chapterJump.current = { index, scrollTop: viewport.scrollTop };
    heading.focus({ preventScroll: true });
    syncSection();
  }

  const openProject: Navigate = (path, opener, origin) => {
    window.history.replaceState({ ...window.history.state, aboutProjectScroll: rail.current?.scrollTop }, '');
    navigate(path, opener, origin);
  };

  return <CaseViewerWindow projectId="about" title={t.resume} zh={language === 'zh'} source={source}
    onClose={onClose} rail={rail}
    renderTitleBar={({ controls, startDrag, moveDrag, endDrag }) => <header className="case-viewer-band about-window-band"
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <div className="case-window-title-group">
        {controls}
        <div className="case-viewer-identity">
          <h1 id="case-window-title" tabIndex={-1}>{language === 'zh' ? localName : name} <span>/ {t.resume}</span></h1>
          <p>{role}</p>
        </div>
      </div>
      <nav className="case-viewer-dial about-window-index" aria-label={language === 'zh' ? '简历章节' : 'Résumé sections'}>
        {chapters.map(({ id, key }, index) => <button key={id} type="button" aria-controls={id}
          aria-current={index === activeSection ? 'location' : undefined} onClick={() => goToChapter(id, index)}>
          <span>{t[key]}</span>
          <span className="case-viewer-dial-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        </button>)}
      </nav>
      <PortfolioLanguage language={language} onLanguage={onLanguage}/>
    </header>}>
    <div className="about-page" ref={rail} role="region" aria-labelledby="case-window-title" tabIndex={0} onScroll={syncSection}>
      <div className="about-layout">
        <figure className="about-visual">
          <img className="about-photo" src="/yuson-about-portrait.png" width={1356} height={2048}
            alt={t.photoAlt} fetchPriority="high"/>
          <figcaption>
            <a href="/archive" onClick={event => follow(event, '/archive', navigate)}>{t.archive}</a>
          </figcaption>
        </figure>

        <div className="about-resume">
          <section className="about-intro" id="about-title" tabIndex={-1} aria-label={t.introduction}>
            <div className="about-prose">
              {introduction.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </section>

          <section className="about-experience" aria-labelledby="about-experience-title">
            <h2 className="about-chapter-title" id="about-experience-title" tabIndex={-1}>{t.experience}</h2>
            <ul className="about-entries" role="list">
              {employment.map(({ studio, years, role: job }) => <li className="about-entry" key={studio}>
                <span className="about-entry-name" lang="en">{studio}</span>
                <span>{t[job]}</span>
                <span className="about-year">{years}</span>
              </li>)}
            </ul>
            <h3 className="about-chapter-title about-education-title" id="about-education-title">{t.education}</h3>
            <div className="about-entry" aria-labelledby="about-education-title">
              <span className="about-entry-name">{t.school}</span>
              <span>{t.subject}</span>
            </div>
          </section>

          <section className="about-projects" aria-labelledby="about-projects-title">
            <h2 className="about-chapter-title" id="about-projects-title" tabIndex={-1}>{t.projectExperience}</h2>
            <ul className="about-entries" role="list">
              {projects.map(project => {
                const { id, title, category, year, yearNote } = workProjectListing(project, language);
                const path = `/project/${id}`;
                return <li className="about-entry" key={id}>
                  <a className="about-entry-name" href={path} onClick={event => follow(event, path, openProject, event.currentTarget)}>{title}</a>
                  <span>{category}</span>
                  <span className="about-year" title={yearNote}>{year}</span>
                </li>;
              })}
            </ul>
          </section>
        </div>
        <figure className="about-film">
          <CaseVideo src="/media/site-entry.mp4" poster="/media/resume-film-poster.webp"
            label={t.film} zh={language === 'zh'} suspended={false}/>
          <figcaption id="about-film-caption" tabIndex={-1}>{t.film}</figcaption>
        </figure>
        <RecognitionCarousel language={language}/>
      </div>
    </div>
  </CaseViewerWindow>;
}
