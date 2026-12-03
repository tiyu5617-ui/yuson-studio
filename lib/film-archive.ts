import type { SiteContent } from './site-content';

const prefix = 'archive.film.';
const splitKey = 'archive.contax-g1-count';
const originalSplit = 38;

export type FilmAlbum = 'g1' | 'tvs';

export function filmPhotos(content: SiteContent) {
  return Object.entries(content.images)
    .filter(([key]) => key.startsWith(prefix))
    .map(([key, src]) => ({ key, src }));
}

function filmSplit(content: SiteContent, total: number) {
  const count = Number(content.text[splitKey] ?? originalSplit);
  return Math.min(total, Number.isInteger(count) && count >= 0 ? count : originalSplit);
}

export function filmAlbums(content: SiteContent) {
  const photos = filmPhotos(content);
  const split = filmSplit(content, photos.length);
  return [
    { id: 'g1', photos: photos.slice(0, split), firstNumber: 1 },
    { id: 'tvs', photos: photos.slice(split), firstNumber: split + 1 },
  ] as const;
}

export function withFilmPhoto(content: SiteContent, src: string, album?: FilmAlbum): SiteContent {
  const key = prefix + src.split('/').at(-1);
  if (Object.hasOwn(content.images, key)) return content;
  const images = { ...content.images, [key]: src };
  if (!album) return { ...content, images };

  const photos = filmPhotos(content);
  const split = filmSplit(content, photos.length);
  const firstTvsKey = photos[split]?.key;
  const text = { ...content.text, [splitKey]: String(split + (album === 'g1' ? 1 : 0)) };
  if (album !== 'g1' || !firstTvsKey) return { ...content, text, images };

  const entries = Object.entries(content.images);
  entries.splice(entries.findIndex(([entry]) => entry === firstTvsKey), 0, [key, src]);
  return { ...content, text, images: Object.fromEntries(entries) };
}

export function withoutFilmPhoto(content: SiteContent, key: string): SiteContent {
  if (!key.startsWith(prefix) || !Object.hasOwn(content.images, key)) return content;
  const images = { ...content.images };
  delete images[key];
  const photos = filmPhotos(content);
  const split = filmSplit(content, photos.length);
  const removedFromG1 = photos.findIndex(photo => photo.key === key) < split;
  const needsSplit = photos.length > split || Object.hasOwn(content.text, splitKey);
  const text = removedFromG1 && needsSplit ? { ...content.text, [splitKey]: String(split - 1) } : content.text;
  return { ...content, text, images };
}
