import { withBasePath } from './base-path';
import { withFilmPhoto, withoutFilmPhoto } from './film-archive';
import type { SiteContent } from './site-content';
import sizes from './archive-image-sizes.json';

export type ArchiveCategory = 'photography' | 'collection';
export type ArchiveNotes = { author: string; source: string; description: string; tags: string };
export type ArchiveItem = {
  key: string; src: string; category: ArchiveCategory; preview?: string;
  width?: number; height?: number; gridOrder?: number;
} & ArchiveNotes;

const collected = 'archive.collection.';
const film = 'archive.film.';
const imageSizes: Record<string, number[]> = sizes;
export const blankNotes: ArchiveNotes = { author: '', source: '', description: '', tags: '' };

export function archiveItems(content: SiteContent): ArchiveItem[] {
  return Object.entries(content.images).flatMap(([key, src]) => {
    if (!key.startsWith(film) && !key.startsWith(collected)) return [];
    const file = src.split('/').at(-1) ?? '';
    const size = imageSizes[file];
    return [{
      key, src, category: key.startsWith(collected) ? 'collection' : 'photography',
      // The optional third value curates the grid opening without reordering the film sequence.
      width: size?.[0], height: size?.[1], gridOrder: size?.[2],
      preview: size ? withBasePath('/media/archive-previews/' + file) : undefined,
      author: content.text[key + '.author'] ?? '', source: content.text[key + '.source'] ?? '',
      description: content.text[key + '.description'] ?? '', tags: content.text[key + '.tags'] ?? '',
    }];
  });
}

export function saveArchiveNotes(content: SiteContent, key: string, notes: ArchiveNotes): SiteContent {
  const text = { ...content.text };
  for (const [field, raw] of Object.entries(notes)) {
    const value = raw.trim();
    if (value) text[key + '.' + field] = value;
    else delete text[key + '.' + field];
  }
  return { ...content, text };
}

export function addArchiveItem(content: SiteContent, src: string, category: ArchiveCategory, notes: ArchiveNotes) {
  const key = (category === 'collection' ? collected : film) + src.split('/').at(-1);
  if (Object.hasOwn(content.images, key)) return content;
  const next = category === 'photography' ? withFilmPhoto(content, src)
    : { ...content, images: { ...content.images, [key]: src } };
  return saveArchiveNotes(next, key, notes);
}

export function removeArchiveItem(content: SiteContent, key: string): SiteContent {
  if (!Object.hasOwn(content.images, key)) return content;
  if (key.startsWith(film)) return saveArchiveNotes(withoutFilmPhoto(content, key), key, blankNotes);
  if (!key.startsWith(collected)) return content;
  const images = { ...content.images };
  delete images[key];
  return saveArchiveNotes({ ...content, images }, key, blankNotes);
}
