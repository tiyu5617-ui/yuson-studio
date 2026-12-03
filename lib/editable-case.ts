import type { CasePage } from './case-presentation';
import type { Language } from './project-translations';
import { siteImage, siteText } from './site-content';

export function casePageKey(projectId: string, pageId: string) {
  return `project.${projectId}.page.${pageId}`;
}

export function editableCasePage(page: CasePage, projectId: string, language: Language): CasePage {
  const key = casePageKey(projectId, page.id);
  const read = (field: string, value = '') => siteText(language, `${key}.${field}`, value);
  const images = page.group.images.map((src, index) => siteImage(`${key}.image.${index}`, src));
  const group = { ...page.group, images };
  const chapter = page.chapter?.kind === 'gallery' ? { ...page.chapter, group } :
    page.chapter?.kind === 'video' ? { ...page.chapter, label: read('caption', page.chapter.label) } : page.chapter;
  if (chapter?.kind === 'gallery') {
    group.label = [...page.group.label];
    const index = language === 'zh' ? 1 : 0;
    group.label[index] = read('caption', group.label[index]);
  }
  const note = {
    ...page.note,
    eyebrow: read('eyebrow', page.note.eyebrow),
    title: read('title', page.note.title),
    paragraphs: Array.from({ length: Math.max(2, page.note.paragraphs?.length ?? 0) }, (_, index) =>
      read(`paragraph.${index}`, page.note.paragraphs?.[index])),
    sections: page.note.sections?.map((section, index) => ({
      title: read(`section.${index}.title`, section.title),
      body: read(`section.${index}.body`, section.body),
      items: section.items?.map((item, itemIndex) => read(`section.${index}.item.${itemIndex}`, item)),
    })),
  };
  return { ...page, group, note, chapter: chapter ? { ...chapter, note } : undefined };
}
