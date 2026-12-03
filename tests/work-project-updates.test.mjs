import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { getWorkProjectUpdates, workProjectUpdates } from '../lib/work-project-updates.ts';

test('Work only shows updates for projects on its canvas, newest first', () => {
  const updates = getWorkProjectUpdates(['moca', 'navos-fx20', 'eufy-c15']);
  assert.deepEqual(updates.slice(0, 3).map(update => update.projectId), ['moca', 'navos-fx20', 'eufy-c15']);
  assert.deepEqual(updates.map(update => update.publishedAt), updates.map(update => update.publishedAt).sort().reverse());
  assert.deepEqual(getWorkProjectUpdates(['unrelated-project']), []);
});

test('configured updates have unique IDs, dated sources and real local thumbnails', () => {
  assert.ok(workProjectUpdates.length > 3);
  assert.equal(new Set(workProjectUpdates.map(update => update.id)).size, workProjectUpdates.length);
  for (const update of workProjectUpdates) {
    assert.equal(new Date(update.publishedAt).toISOString().slice(0, 10), update.publishedAt);
    assert.ok(update.source && update.titleZh && update.titleEn);
    if (update.url) assert.equal(new URL(update.url).protocol, 'https:');
    assert.ok(existsSync(new URL('../public' + update.image, import.meta.url)), update.image);
  }
});
