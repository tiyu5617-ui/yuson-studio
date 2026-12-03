import type { EditorialChapter } from './case-editorial';
import type { CaseSlide } from './case-storyboard';
import { galleryImageSize } from './gallery-media';
import { displaySource } from './project-layouts';

export type CasePage = CaseSlide & { chapter?: EditorialChapter };

export function casePageRatio(page: CasePage) {
  if (page.chapter?.kind === 'information') return 1.25;
  if (page.film || page.chapter) return 1.6;
  if (page.group.cardRatio) return page.group.cardRatio;
  const original = page.group.images[0];
  const size = galleryImageSize(displaySource(original)) ?? galleryImageSize(original);
  return size ? Math.max(.58, Math.min(2.35, size[0] / size[1])) : 1.6;
}

/** The supporting archive belongs to the same horizontal reading sequence. */
export function casePresentation(story: { slides: CaseSlide[]; appendix: EditorialChapter[] }): CasePage[] {
  const pages: CasePage[] = [...story.slides];
  for (const chapter of story.appendix) {
    const previous = pages[pages.length - 1];
    pages.push({
      ...previous,
      id: chapter.id,
      film: undefined,
      chapter,
      note: chapter.note,
      group: chapter.kind === 'gallery' ? chapter.group : previous.group,
      mobileRatio: chapter.kind === 'video' ? 16 / 9 : chapter.kind === 'information' ? 1 : previous.mobileRatio,
    });
  }
  return pages;
}
