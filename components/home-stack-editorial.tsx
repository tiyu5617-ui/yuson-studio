import type { MouseEvent } from 'react';
import type { Item, Locale } from '@/lib/home-layout';
import type { Project } from '@/lib/projects';

export const stackNumber = (value: number) => String(value).padStart(2, '0');
export const stackTitle = (card: Item, locale: Locale) => card.copy?.[locale] || card.name;

const guideCopy = {
  en: {
    practice: 'Design practice', disciplines: ['Industrial design', 'Product design', 'CMF design', 'Concept development', '3D visualization'],
    compactDisciplines: ['Industrial', 'Product', 'CMF', 'Concepts', '3D visuals'],
    portfolio: 'Portfolio', categories: ['Selected works', 'Personal explorations', 'Design archive'],
    philosophy: 'Design philosophy', statement: 'Exploring the relationship between objects, people and everyday life.',
    compactStatement: 'Objects, people and daily life.',
  },
  zh: {
    practice: '设计实践', disciplines: ['工业设计', '产品设计', 'CMF 设计', '概念开发', '三维可视化'],
    portfolio: '作品集', categories: ['精选作品', '个人探索', '设计归档'],
    philosophy: '设计理念', statement: '探索物件、人与日常生活之间的关系。',
  },
} as const;

export function HomeStackGuide({ locale }: { locale: Locale }) {
  const guide = guideCopy[locale];
  const compact = locale === 'en' ? guideCopy.en : undefined;
  return <div className="home-stack-guide">
    <div><p className="home-stack-guide-title">{guide.practice}</p>
      <ul>{guide.disciplines.map((item, index) => <li key={item}>
        {compact ? <><span className="home-stack-guide-discipline">{item}</span><span className="home-stack-guide-discipline-compact">{compact.compactDisciplines[index]}</span></> : item}
      </li>)}</ul>
    </div>
    <div><p className="home-stack-guide-title">{guide.portfolio}</p>
      <ul>{guide.categories.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
    <div><p className="home-stack-guide-title">{guide.philosophy}</p>
      <p className="home-stack-guide-statement">
        {compact ? <><span className="home-stack-guide-statement-full">{guide.statement}</span><span className="home-stack-guide-statement-compact">{compact.compactStatement}</span></> : guide.statement}
      </p>
    </div>
  </div>;
}

function ProjectNotes({ title, project, leaving = false }: {
  title: string; project?: Project; leaving?: boolean;
}) {
  return <div className="home-stack-notes" data-leaving={leaving || undefined} aria-hidden={leaving || undefined}>
    <h2>{title}</h2>
    {project && <>
      <p className="home-stack-category">{project.category}</p>
      <p className="home-stack-summary">{project.intro}</p>
    </>}
  </div>;
}

export function HomeStackProjectInfo({ title, project, outgoing, locale, index, path, open }: {
  title: string; project?: Project; outgoing?: { title: string; project?: Project; id: string };
  locale: Locale; index: number; path?: string;
  open?: (event: MouseEvent<HTMLAnchorElement>, path: string) => void;
}) {
  const zh = locale === 'zh';
  return <section className="home-stack-archive" aria-label={zh ? '当前作品档案' : 'Current project record'}>
    <p className="home-stack-kicker">{zh ? '精选作品' : 'Selected work'}</p>
    <div className="home-stack-notes-wrap" data-changing={Boolean(outgoing) || undefined}>
      <ProjectNotes key={index} title={title} project={project}/>
      {outgoing && <ProjectNotes key={`outgoing-${outgoing.id}`} {...outgoing} leaving/>}
    </div>
    {path && <a className="home-stack-text-link" data-home-case-opener="notes" href={path} onClick={event => open?.(event, path)}>
      {zh ? '查看项目' : 'View project'}
    </a>}
  </section>;
}

export function HomeStackFooter({ total, current, locale, changed, next }: {
  total: number; current: number; locale: Locale; changed: boolean; next: () => void;
}) {
  const zh = locale === 'zh';
  return <footer className="home-stack-footer">
    <span>© 2026 YUSON</span>
    <span className="home-stack-counter" aria-hidden="true"><span key={current} className={changed ? 'home-stack-number-change' : undefined}>{stackNumber(current + 1)}</span> / {stackNumber(total)}</span>
    {total > 1 && <button className="home-stack-explore home-stack-text-link" type="button" onClick={next}
      aria-label={zh ? '浏览下一件作品' : 'Browse next project'}>
      <span className="home-stack-explore-wide">{zh ? '滚动浏览' : 'Scroll to explore'}</span>
      <span className="home-stack-explore-compact">{zh ? '上滑看下一件' : 'Swipe up for next'}</span>
    </button>}
  </footer>;
}
