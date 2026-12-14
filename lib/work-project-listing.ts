import { carebeneCredits } from './carebene-story';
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
  const sourcedYear = p.id === 'carebene' ? carebeneCredits.briefYear : p.id === 'navos-fx20' ? '2026' : '';
  const credit = p.id === 'visoo' ? (zh ? '概念设计' : 'Concept') :
    p.id === 'carebene' ? carebeneCredits.client[zh ? 1 : 0] : brands[p.id] ?? p.category;
  return {
    id: p.id,
    title: siteText(language, `project.${p.id}.title`, p.title),
    category: siteText(language, `project.${p.id}.category`, p.category),
    intro: siteText(language, `project.${p.id}.intro`, p.intro),
    credit,
    year: siteText(language, `project.${p.id}.year`, p.year || sourcedYear),
    yearNote: sourcedYear ? p.id === 'carebene'
      ? zh ? '设计需求书年份' : 'Design brief year'
      : zh ? 'PXN 在 FlightSimExpo 2026 公开亮相' : 'PXN unveiling at FlightSimExpo 2026' : undefined,
  };
}
