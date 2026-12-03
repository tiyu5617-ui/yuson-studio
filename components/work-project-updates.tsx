import { useRef, useState, type Ref } from 'react';
import { getWorkProjectUpdates, type WorkUpdateCategory } from '@/lib/work-project-updates';
import { follow, type Navigate } from './reference-chrome';

const categories: Record<WorkUpdateCategory, [en: string, zh: string]> = {
  launch: ['Product launch', '产品发布'],
  exhibition: ['Exhibition', '展会亮相'],
  award: ['Design award', '设计奖项'],
  press: ['Press coverage', '媒体报道'],
  'design-feature': ['Design feature', '设计专题'],
  development: ['Development', '开发进展'],
};

const defaultCount = 3;

export function WorkProjectUpdates({ zh, projectIds, go, sectionRef }: {
  zh: boolean;
  projectIds: string[];
  go: Navigate;
  sectionRef: Ref<HTMLElement>;
}) {
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const updates = getWorkProjectUpdates(projectIds);
  if (!updates.length) return null;
  const dateFormat = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });

  return <section ref={sectionRef} className="work-project-updates" aria-labelledby="work-project-updates-label" data-expanded={expanded || undefined}>
    <header className="work-updates-heading">
      <h2 id="work-project-updates-label">{zh ? '项目动态' : 'Project updates'}</h2>
      {updates.length > 1 && <button type="button" aria-expanded={expanded} aria-controls="work-updates-list"
        data-short-only={updates.length <= defaultCount ? updates.length : undefined}
        onClick={() => {
          if (expanded && list.current) list.current.scrollTop = 0;
          setExpanded(!expanded);
        }}>{expanded ? zh ? '收起' : 'Show less' : zh ? '查看全部' : 'View all'}</button>}
    </header>
    <ol id="work-updates-list" ref={list} className="work-updates-list">
      {(expanded ? updates : updates.slice(0, defaultCount)).map(({ id, projectId, category, titleZh, titleEn, source, publishedAt, image, url }, index) => {
        const href = url ?? `/project/${projectId}`;
        return <li key={id}>
          <a href={href} target={url ? '_blank' : undefined} rel={url ? 'noopener noreferrer' : undefined}
            onClick={url ? undefined : event => follow(event, href, go)}>
            <img src={image} alt="" decoding="async" loading={index >= defaultCount ? 'lazy' : undefined}/>
            <div className="work-update-copy">
              <p className="work-update-category">{categories[category][zh ? 1 : 0]}</p>
              <p className="work-update-title">{zh ? titleZh : titleEn}</p>
              <p className="work-update-credit"><span>{source}</span><time dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time></p>
            </div>
          </a>
        </li>;
      })}
    </ol>
  </section>;
}
