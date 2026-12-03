import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectRoute } from '../lib/reference-interactions.ts';

test('project navigation keeps existing URLs and recognizes case aliases', () => {
  assert.equal(projectRoute('/cases/'), '/cases');
  assert.equal(projectRoute('/cases/visoo/'), '/project/visoo');
  assert.equal(projectRoute('/project/node'), '/project/navos-fx20');
  assert.equal(projectRoute('/cases/node/'), '/project/navos-fx20');
  assert.equal(projectRoute('/resume'), '/about');
  assert.equal(projectRoute('/archive/'), '/archive');
});
