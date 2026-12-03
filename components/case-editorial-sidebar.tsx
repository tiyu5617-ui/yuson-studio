"use client";
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ExternalLink, Info } from 'lucide-react';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import type { EditorialNote, EditorialChapter } from '@/lib/case-editorial';
import { IconLink } from '@/components/icon-link';
import './case-editorial.css';

type Props = { project: Project; language: Language; hero: EditorialNote; chapters: EditorialChapter[]; next: { id: string; title: string }; navigate: (path: string) => void };
export function CaseEditorialSidebar({ project: p, language, hero, chapters, next, navigate }: Props) {
 const zh = language === 'zh';
 const sidebar = useRef<HTMLElement>(null);
 const notes = useRef<HTMLElement>(null);
 const [activeSection, setActiveSection] = useState('hero');
 const [showInformation, setShowInformation] = useState(false);
 useEffect(() => { setShowInformation(false); }, [activeSection]);
 useEffect(() => {
   const main = sidebar.current?.closest('main');
   if (!main) return;
   const targets = [...main.querySelectorAll<HTMLElement>('[data-case-section]')];
   const desktop = window.matchMedia('(min-width:901px)');
   let observer: IntersectionObserver | undefined;
   let endObserver: IntersectionObserver | undefined;
   let frame = 0;
   const connect = () => {
     observer?.disconnect();
     endObserver?.disconnect();
     // A stable reading band avoids chapter oscillation when note lengths differ.
     // The mobile panel is capped at 42svh, safely below this band.
     const notesHeight = desktop.matches ? 0 : notes.current?.getBoundingClientRect().height ?? 0;
     main.style.setProperty('--case-notes-space', `${Math.ceil(notesHeight + 32)}px`);
     const height = window.innerHeight;
     const anchor = height * (desktop.matches ? .3 : .32);
     const band = desktop.matches ? height * .05 : 28;
     const footer = main.querySelector('.case-project-switch');
     const sync = () => {
       const end = footer?.getBoundingClientRect();
       // The last film cannot reach the upper reading band at the page end.
       const atEnd = !desktop.matches && window.scrollY > 24 && end && end.top < height - notesHeight - 24 && end.bottom > 0;
       const current = atEnd ? targets.at(-1) : [...targets].reverse().find(target => target.getBoundingClientRect().top <= anchor + band) ?? targets[0];
       setActiveSection(current?.dataset.caseSection ?? 'hero');
     };
     sync();
     observer = new IntersectionObserver(sync, { rootMargin: `${-(anchor - band)}px 0px ${-(height - anchor - band)}px 0px`, threshold: 0 });
     targets.forEach(target => observer?.observe(target));
     if (!desktop.matches && footer) {
       endObserver = new IntersectionObserver(sync, { rootMargin: `0px 0px ${-(notesHeight + 24)}px 0px`, threshold: 0 });
       endObserver.observe(footer);
     }
   };
   const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(connect); };
   const resize = new ResizeObserver(schedule);
   if (notes.current) resize.observe(notes.current);
   connect();
   desktop.addEventListener('change', schedule);
   window.addEventListener('resize', schedule);
   return () => {
     observer?.disconnect(); endObserver?.disconnect(); resize.disconnect(); cancelAnimationFrame(frame);
     main.style.removeProperty('--case-notes-space');
     desktop.removeEventListener('change', schedule); window.removeEventListener('resize', schedule);
   };
 }, [p.id]);
 const information = chapters.find(chapter=>chapter.id==='sources')?.note;
 const note = showInformation && information ? information : chapters.find(chapter=>chapter.id===activeSection)?.note ?? hero;
 return <aside ref={sidebar} className="case-identity case-editorial-sidebar" data-native-scroll aria-labelledby="case-title">
   <header className="case-editorial-heading"><h1 id="case-title" tabIndex={-1}>{p.title}</h1><span>{p.year}</span></header>
   <p className="case-editorial-category">{p.caseSubtitle ?? p.category}</p>
   <nav className="identity-actions case-actions" aria-label={zh ? '案例导航' : 'Case navigation'}><IconLink href="/" navigate={navigate} label={zh ? '返回首页' : 'Back to index'} icon={ArrowLeft} className="case-back"/><IconLink href={`/project/${next.id}`} navigate={navigate} label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`} icon={ArrowUpRight}/>{information&&<button type="button" className="identity-icon navigation-icon" aria-label={zh?'项目信息':'Project information'} aria-pressed={showInformation} onClick={()=>setShowInformation(value=>!value)}><Info aria-hidden="true"/><span className="icon-tooltip">{zh?'项目信息':'Project information'}</span></button>}</nav>
   <section ref={notes} id="overview" className="case-scroll-copy" tabIndex={0} aria-label={zh ? '当前图组说明' : 'Current image notes'}>
     <div key={`${showInformation?'information':activeSection}-${language}`} className="case-story-reveal" data-current-section={showInformation?'sources':activeSection}>
       <p className="case-story-eyebrow">{note.eyebrow}</p>
       <div className="case-detail-copy">
         {note.title && <h2 className="case-editorial-intro">{note.title}</h2>}
         {note.paragraphs?.filter(Boolean).map(text => <p key={text}>{text}</p>)}
         {note.sections?.map(section=><div className="case-note-section" key={section.title}><h3>{section.title}</h3>{section.body&&<p>{section.body}</p>}{section.items&&<ol>{section.items.map(item=><li key={item}>{item}</li>)}</ol>}</div>)}
         {!!note.links?.length&&<div className="case-note-links">{note.links.map(link=><IconLink key={link.url} href={link.url} label={link.label} icon={ExternalLink}/>)}</div>}
       </div>
     </div>
   </section>
 </aside>;
}
