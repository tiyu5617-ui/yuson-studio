import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filmAlbums, filmPhotos, withFilmPhoto, withoutFilmPhoto } from '../lib/film-archive.ts';

test('film photos preserve insertion order, deduplicate, and leave case overrides intact', () => {
  const content = { revision: 'one', text: { 'en.home.name': 'YUSON' }, images: { 'project.visoo.cover': '/cover.webp' } };
  const first = withFilmPhoto(content, '/editor-media/first.jpg');
  const second = withFilmPhoto(first, '/editor-media/second.jpg');
  assert.deepEqual(filmPhotos(second).map(photo => photo.src), ['/editor-media/first.jpg', '/editor-media/second.jpg']);
  assert.equal(withFilmPhoto(second, '/editor-media/first.jpg'), second);
  const remaining = withoutFilmPhoto(second, filmPhotos(first)[0].key);
  assert.equal(remaining.images['project.visoo.cover'], '/cover.webp');
  assert.deepEqual(remaining.text, content.text);
  assert.deepEqual(filmPhotos(remaining).map(photo => photo.src), ['/editor-media/second.jpg']);
});

test('Contax albums start at photos 1 and 39 and keep their members during photo edits', () => {
  const source = number => `/editor-media/photo-${number}.jpg`;
  const content = Array.from({ length: 74 }).reduce((draft, _, index) => withFilmPhoto(draft, source(index + 1)),
    { revision: 'one', text: {}, images: {} });
  const [g1, tvs] = filmAlbums(content);
  assert.equal(g1.photos.length, 38);
  assert.equal(tvs.firstNumber, 39);
  assert.equal(tvs.photos[0].src, source(39));

  const removed = withoutFilmPhoto(content, g1.photos[0].key);
  assert.equal(filmAlbums(removed)[1].photos[0].src, source(39));

  const addedG1 = withFilmPhoto(removed, source('g1'), 'g1');
  assert.equal(filmAlbums(addedG1)[0].photos.at(-1).src, source('g1'));
  assert.equal(filmAlbums(addedG1)[1].photos[0].src, source(39));

  const earlyTvs = withFilmPhoto({ revision: 'one', text: {}, images: {} }, source('tvs'), 'tvs');
  assert.equal(filmAlbums(earlyTvs)[0].photos.length, 0);
  assert.equal(filmAlbums(earlyTvs)[1].photos[0].src, source('tvs'));
});
