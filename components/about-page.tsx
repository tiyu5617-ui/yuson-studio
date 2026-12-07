"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import type { Language } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { workProjectListing } from '@/lib/work-project-listing';
import { RecognitionCarousel } from './about-recognition';
import { CaseVideo } from './case-video';
import { follow, PortfolioLanguage, type Navigate } from './reference-chrome';
import './about-page.css';

type AboutPageProps = {
  language: Language;
  navigate: Navigate;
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
    work: 'Work',
    experience: 'Work experience',
    projectExperience: 'Projects',
    education: 'Education',
    school: 'Huizhou University',
    subject: 'Product Design',
    designer: 'Industrial Designer',
    intern: 'Industrial Design Intern',
    resume: 'Résumé',
    film: 'Industrial design short film',
    philosophy: 'Design philosophy',
    filmNote: 'The film begins with a hand and a tool. My approach to industrial design starts there too. I observe how people use an object and let that action guide its form, materials and construction.',
    showPhoto: 'View portrait',
    photoAlt: 'Black-and-white portrait of YUSON',
  },
  zh: {
    biography: biographies.zh.join('\n\n'),
    introduction: '自我介绍',
    work: '工作经历',
    experience: '工作经历',
    projectExperience: '项目经历',
    education: '教育背景',
    school: '惠州学院',
    subject: '产品设计',
    designer: '工业设计师',
    intern: '工业设计实习生',
    resume: '简历',
    film: '工业设计短片',
    philosophy: '设计理念',
    filmNote: '短片从一只手和一件工具出发。我的工业设计也从这里开始。先观察人怎样使用物件，再让动作和需求决定产品的形态、材料与结构。',
    showPhoto: '查看照片',
    photoAlt: '永聪的黑白肖像',
  },
} as const;

const employment = [
  { studio: 'SUOSI', years: '2023–2026', role: 'designer' },
  { studio: 'Shejizou Industrial Design', years: '2021–2023', role: 'designer' },
  { studio: 'Zero Gravity Industrial Design', years: '2020–2021', role: 'intern' },
] as const;

export function AboutPage({ language, navigate, onClose, onLanguage }: AboutPageProps) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const t = aboutCopy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const projectDisclosure = useRef<HTMLDetailsElement>(null);
  const [closing, setClosing] = useState(false);
  const [introPinned, setIntroPinned] = useState(false);
  const [introHovered, setIntroHovered] = useState(false);
  const introVisible = introPinned || introHovered;
  const introduction = siteText(language, 'about.biography', t.biography).trim().split(/\r?\n(?:[ \t]*\r?\n)+/);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
    const savedScroll = window.history.state?.aboutProjectScroll;
    if (typeof savedScroll === 'number' && projectDisclosure.current) {
      projectDisclosure.current.open = true;
      rail.current?.scrollTo({ top: savedScroll, behavior: 'instant' });
    }
    return () => modal.close();
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    if (!closing || !modal) return;
    const duration = getComputedStyle(modal).getPropertyValue('--about-overlay-duration').trim();
    const ms = (Number.parseFloat(duration) || 0) * (duration.endsWith('ms') ? 1 : 1000);
    const timer = window.setTimeout(() => {
      modal.close();
      onClose();
    }, ms);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  const openProject: Navigate = (path, opener, origin) => {
    window.history.replaceState({ ...window.history.state, aboutProjectScroll: rail.current?.scrollTop }, '');
    navigate(path, opener, origin);
  };

  return <dialog className="about-overlay" ref={dialog} aria-labelledby="about-resume-heading" data-closing={closing || undefined}
    onCancel={event => { event.preventDefault(); setClosing(true); }}
    onClick={event => {
      if (event.target === event.currentTarget || event.target === rail.current ||
        (event.target instanceof HTMLElement && event.target.classList.contains('about-layout'))) setClosing(true);
    }}>
    <div className="about-overlay-actions" inert={closing}>
      <PortfolioLanguage language={language} onLanguage={onLanguage}/>
      <button type="button" className="about-overlay-close" aria-label={language === 'zh' ? '关闭简历' : 'Close résumé'}
        ref={closeButton} onClick={() => setClosing(true)}><X aria-hidden="true"/></button>
    </div>
    <div className="about-page" ref={rail} tabIndex={0} inert={closing}>
      <div className="about-layout">
        <div className="about-visual" data-intro={introVisible || undefined}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setIntroHovered(true); }}
          onPointerLeave={() => setIntroHovered(false)}>
          <div className="about-portrait-image" aria-hidden={introVisible}>
            <img className="about-photo" src="/yuson-about-portrait.png" width={1356} height={2048}
              alt={t.photoAlt} fetchPriority="high"/>
          </div>
          <section className="about-intro" id="about-title" aria-labelledby="about-intro-heading" aria-hidden={!introVisible}>
            <h2 id="about-intro-heading">{t.introduction}</h2>
            <div className="about-prose">
              {introduction.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </section>
          <button className="about-intro-toggle" type="button"
            aria-controls="about-title" aria-expanded={introVisible}
            onClick={() => { setIntroPinned(!introVisible); setIntroHovered(false); }}>
            {introVisible ? t.showPhoto : t.introduction}
          </button>
        </div>

        <div className="about-history">
          <section className="about-resume" aria-labelledby="about-resume-heading">
            <h2 id="about-resume-heading" className="about-card-heading">{t.resume}</h2>
            <details className="about-resume-group" name="about-resume" open>
              <summary id="about-experience-title">{t.experience}</summary>
              <ul className="about-entries" role="list">
                {employment.map(({ studio, years, role: job }) => <li className="about-entry" key={studio}>
                  <span className="about-entry-name" lang="en">{studio}</span>
                  <span className="about-entry-role">{t[job]}</span>
                  <span className="about-year">{years}</span>
                </li>)}
              </ul>
            </details>

            <details className="about-resume-group" name="about-resume">
              <summary id="about-education-title">{t.education}</summary>
              <div className="about-entry">
                <span className="about-entry-name">{t.school}</span>
                <span className="about-entry-role">{t.subject}</span>
              </div>
            </details>

            <details className="about-resume-group about-projects" name="about-resume" ref={projectDisclosure}>
              <summary id="about-projects-title">{t.projectExperience}</summary>
              <ul className="about-entries" role="list">
                {projects.map(project => {
                  const { id, title, category, year, yearNote } = workProjectListing(project, language);
                  const path = `/project/${id}`;
                  return <li className="about-entry" key={id}>
                    <a className="about-entry-name" href={path} onClick={event => follow(event, path, openProject, event.currentTarget)}>{title}</a>
                    <span className="about-entry-role">{category}</span>
                    <span className="about-year" title={yearNote}>{year}</span>
                  </li>;
                })}
              </ul>
            </details>
          </section>
          <RecognitionCarousel language={language}/>
        </div>

        <figure className="about-film">
          <CaseVideo src="/media/site-entry.mp4" poster="/media/resume-film-poster.webp"
            label={t.film} zh={language === 'zh'} suspended={closing} autoPlay loop showControls={false}/>
          <figcaption id="about-film-caption">
            <h2>{t.philosophy}</h2>
            <p>{t.filmNote}</p>
          </figcaption>
        </figure>
      </div>
    </div>
  </dialog>;
}
