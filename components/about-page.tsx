'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { contactEmail } from '@/lib/site-profile';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { workProjectListing } from '@/lib/work-project-listing';
import { recognitions } from './about-recognition';
import { follow, type Navigate } from './reference-chrome';
import './about-page.css';

export const aboutCopy = {
  en: {
    biography: "I'm Yuson, an industrial designer based in Shenzhen. I enjoy turning ideas into tangible objects, with a focus on form, materials, and everyday use. I'm curious about emerging technologies and find inspiration in film photography, cinema, and science fiction.",
    experience: 'Work experience',
    education: 'Education',
    projects: 'Projects',
    recognition: 'Design recognition',
    school: 'Huizhou University',
    subject: 'Product Design',
    designer: 'Industrial Designer',
    intern: 'Industrial Design Intern',
    photoAlt: 'Black-and-white portrait of Yuson',
    unverified: 'The awarded project, year and count are awaiting verification.',
    diaProject: 'DAISCH MOCA Motion Capture Suit',
    diaAward: 'Design Intelligence Award (DIA)',
  },
  zh: {
    biography: '我是永聪，一名在深圳工作的工业设计师。我享受将想法变成实物，关注形态、材料与日常使用。对新技术保持好奇，也从胶片摄影、电影和科幻中寻找灵感。',
    experience: '工作经历',
    education: '教育背景',
    projects: '项目经历',
    recognition: '设计荣誉',
    school: '惠州学院',
    subject: '产品设计',
    designer: '工业设计师',
    intern: '工业设计实习生',
    photoAlt: '永聪的黑白肖像',
    unverified: '获奖项目、年份与数量待官方记录核实。',
    diaProject: '戴世 MOCA 动捕服',
    diaAward: 'DIA 中国设计智造大奖',
  },
} as const;

const employment = [
  { studio: { zh: '所思设计', en: 'SUOSI' }, years: '2023–2026', role: 'designer' },
  { studio: { zh: '设际邹', en: 'Shejizou Industrial Design' }, years: '2021–2023', role: 'designer' },
  { studio: { zh: '零重力设计', en: 'Zero Gravity Industrial Design' }, years: '2020–2021', role: 'intern' },
] as const;

function ResumeGroup({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <ul className="about-resume-entries" role="list">{children}</ul>
  </section>;
}

function ResumeRow({ year, yearNote, title, detail }: { year?: string; yearNote?: string; title: ReactNode; detail: string }) {
  return <li className="about-resume-row">
    <span className="about-resume-year" title={yearNote}>{year}</span>
    <div>
      {title}
      <span className="about-resume-detail"> / {detail}</span>
    </div>
  </li>;
}

function ResumeContact({ language }: { language: Language }) {
  const [status, setStatus] = useState<'copied' | 'failed'>();
  useEffect(() => {
    if (status !== 'copied') return;
    const timeout = window.setTimeout(() => setStatus(undefined), 2000);
    return () => window.clearTimeout(timeout);
  }, [status]);
  const zh = language === 'zh';
  const copyLabel = zh ? '复制邮箱' : 'Copy email';
  const message = status === 'copied' ? (zh ? '已复制' : 'Copied') :
    status === 'failed' ? (zh ? '复制失败，请重试' : 'Copy failed. Try again.') : '';

  return <footer id="contact" className="about-resume-row about-resume-contact">
    <div>
      <div className="about-resume-contact-email">
        <button type="button" aria-label={`${copyLabel} ${contactEmail}`} title={copyLabel} onClick={async () => {
          try {
            await navigator.clipboard.writeText(contactEmail);
            setStatus('copied');
          } catch {
            setStatus('failed');
          }
        }}>{contactEmail}</button>
        <span className="about-resume-contact-status" role="status">{message}</span>
      </div>
      <img src={withBasePath('/media/yuson-wechat-qr.png')} width={128} height={128} loading="lazy"
        alt={zh ? '微信二维码' : 'WeChat QR code'}/>
    </div>
  </footer>;
}

function observeResumeText(page: HTMLElement) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const introduction = page.querySelector('.about-resume-introduction');
  const targets = Array.from(page.querySelectorAll<HTMLElement>(
    '.about-resume-introduction, .about-resume-content h2, .about-resume-row',
  ), element => ({ element, opacity: 1, shift: 0 }));
  let frame = 0;

  const ease = (progress: number) => {
    const value = Math.max(0, Math.min(1, progress));
    return value * value * (3 - 2 * value);
  };

  function update() {
    frame = 0;
    const viewportHeight = window.innerHeight;
    const fadeBand = viewportHeight * .2;
    const scrollTop = window.scrollY;
    const focusedRow = page.querySelector(':focus-visible')?.closest('.about-resume-row');

    // Read every position first. Subtract the previous shift to use the original layout boundary.
    const positions = targets.map(({ element, shift }) => {
      const rect = element.getBoundingClientRect();
      return { top: rect.top - shift, bottom: rect.bottom - shift };
    });

    targets.forEach((target, index) => {
      const { top, bottom } = positions[index];
      // Keep the introduction fully visible at the top, including on very tall screens.
      const exitBand = target.element === introduction ? Math.min(fadeBand, bottom + scrollTop) : fadeBand;
      const reveal = ease((viewportHeight - top) / fadeBand);
      const exit = ease(bottom / exitBand);
      const focused = target.element === focusedRow;
      const opacity = focused ? 1 : Math.round(Math.min(reveal, exit) * 1000) / 1000;
      const shift = focused ? 0 : Math.round((exit - reveal) * 1000) / 100;

      if (target.opacity !== opacity) {
        target.element.style.opacity = opacity === 1 ? '' : String(opacity);
        target.opacity = opacity;
      }
      if (target.shift !== shift) {
        target.element.style.translate = shift === 0 ? '' : `0 ${shift}px`;
        target.shift = shift;
      }
    });
  }

  function schedule() {
    if (!reducedMotion.matches && !frame) frame = window.requestAnimationFrame(update);
  }

  function reset() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    for (const target of targets) {
      target.element.style.removeProperty('opacity');
      target.element.style.removeProperty('translate');
      target.opacity = 1;
      target.shift = 0;
    }
  }

  function onMotionChange() {
    if (reducedMotion.matches) reset();
    else schedule();
  }

  const resize = new ResizeObserver(schedule);
  resize.observe(page);
  for (const { element } of targets) resize.observe(element);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  page.addEventListener('focusin', schedule);
  page.addEventListener('focusout', schedule);
  reducedMotion.addEventListener('change', onMotionChange);
  if (!reducedMotion.matches) update();

  return () => {
    resize.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    page.removeEventListener('focusin', schedule);
    page.removeEventListener('focusout', schedule);
    reducedMotion.removeEventListener('change', onMotionChange);
    reset();
  };
}

export function AboutPage({ language, navigate }: { language: Language; navigate: Navigate }) {
  const pageRef = useRef<HTMLElement>(null);
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  useLayoutEffect(() => {
    if (pageRef.current) return observeResumeText(pageRef.current);
  }, []);
  const t = aboutCopy[language];
  const introduction = siteText(language, 'about.biography', t.biography).trim().replace(/\s*\r?\n\s*/g, ' ');

  return <main id="main" className="about-editorial" ref={pageRef}>
    <h1 className="about-resume-introduction" tabIndex={-1}>{introduction}</h1>
    <img className="about-resume-portrait" src={withBasePath('/yuson-about-portrait.png')} width={1356} height={2048}
      alt={t.photoAlt} fetchPriority="high"/>
    <div className="about-resume-content" id="experience">
      <ResumeGroup id="about-experience-title" title={t.experience}>
        {employment.map(({ studio, years, role }) => <ResumeRow key={studio.en}
          year={years} title={studio[language]} detail={t[role]}/>)}
      </ResumeGroup>
      <ResumeGroup id="about-education-title" title={t.education}>
        <ResumeRow title={t.school} detail={t.subject}/>
      </ResumeGroup>
      <ResumeGroup id="about-projects-title" title={t.projects}>
        {projects.map(project => {
          const { id, title, category, year, yearNote } = workProjectListing(project, language);
          const path = `/project/${id}`;
          return <ResumeRow key={id} year={year} yearNote={yearNote} detail={category}
            title={<a href={withBasePath(path)} onClick={event => follow(event, path, navigate, event.currentTarget)}>{title}</a>}/>;
        })}
      </ResumeGroup>
      <ResumeGroup id="about-recognition-title" title={t.recognition}>
        <ResumeRow detail={t.diaAward} title={
          <a href={withBasePath('/project/moca')} onClick={event => follow(event, '/project/moca', navigate, event.currentTarget)}>
            {t.diaProject}
          </a>
        }/>
        {recognitions.map(recognition => recognition.projects.length ? recognition.projects.map(project => {
          const credit = project.credit[language];
          const year = /^\d{4}/.exec(credit)?.[0];
          const detail = credit.replace(/^\d{4}\s*(?:·\s*)?/, '');
          return <ResumeRow key={project.source} year={year}
            title={<a href={project.source} target="_blank" rel="noreferrer">{project.name}</a>}
            detail={recognition.id === 'behance' ? `Behance · ${detail}` : detail}/>;
        }) : <ResumeRow key={recognition.id} detail={t.unverified}
          title={<a href="https://ifdesign.com/en/winner-ranking" target="_blank" rel="noreferrer">{recognition.name[language]}</a>}/>)}
      </ResumeGroup>
      <ResumeContact language={language}/>
    </div>
  </main>;
}
