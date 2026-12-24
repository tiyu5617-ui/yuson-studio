import { localizedProject, type Language } from './project-translations';
import type { Project } from './projects';
import { siteText } from './site-content';

const brands: Record<string, string> = {
  'eufy-c15': 'eufy',
  'navos-fx20': 'PXN',
  origo: 'COLORFUL',
  'mova-fresh-20': 'MOVA',
  moca: 'DAISCH',
};

export function workProjectListing(project: Project, language: Language) {
  const p = localizedProject(project, language);
  const zh = language === 'zh';
  const dates: Record<string,string> = {qinliy:'2023–2024',carebene:'2023–2024','navos-fx20':'2023–2024',moca:'2025–2026',origo:'2024–2025',hyperpet:'2023–2024'};
  const credit = p.id === 'visoo' ? (zh ? '概念设计' : 'Concept') :
    p.id === 'carebene' ? 'Carebene' : brands[p.id] ?? p.category;
  return {
    id: p.id,
    title: p.id === 'origo' ? 'iGame M15 Origo' : siteText(language, `project.${p.id}.title`, p.title),
    category: p.id === 'mova-fresh-20' ? (zh?'电动牙刷':'Electric toothbrush') : siteText(language, `project.${p.id}.category`, p.category),
    intro: siteText(language, `project.${p.id}.intro`, p.intro),
    credit,
    year: dates[p.id] ?? siteText(language, 'project.' + p.id + '.year', p.year),
    yearNote: undefined,
  };
}
