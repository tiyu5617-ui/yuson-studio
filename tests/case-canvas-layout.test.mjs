import assert from 'node:assert/strict';
import test from 'node:test';
import { layoutCaseCanvas, initialCaseCamera } from '../lib/case-canvas-layout.ts';

const node = (id, width, height) => ({ id, width, height });
const sections = [
  { id: 'cover', title: 'Cover', anchor: node('hero', 580, 350), above: [node('sketch', 410, 260)], below: [node('detail', 260, 200)] },
  { id: 'system', title: 'System', offsetY: 38, anchor: node('summary', 290, 200), below: [node('assembly', 620, 420)] },
];

test('reserves space for wider branches and measured text, and connects each branch to its chapter', () => {
  const layout = layoutCaseCanvas(sections, new Map([['hero', 440]]));
  const { nodes, edges, bounds } = layout;
  const hero = nodes.find(node => node.id === 'hero');
  const detail = nodes.find(node => node.id === 'detail');
  const sketch = nodes.find(node => node.id === 'sketch');
  const summary = nodes.find(node => node.id === 'summary');
  assert.equal(hero.height, 440);
  assert.ok(detail.y > hero.y + hero.height);
  assert.ok(sketch.y + sketch.height < hero.y);
  assert.ok(summary.x > hero.x + hero.width);
  assert.ok(bounds.y < 0 && bounds.width > summary.x + summary.width);
  assert.deepEqual(edges.map(({ source, target, branch }) => [source, target, branch]), [
    ['hero', 'sketch', true], ['hero', 'detail', true], ['hero', 'summary', false], ['summary', 'assembly', true],
  ]);
  assert.ok(edges.every(edge => /^M .* C /.test(edge.path) && !edge.path.includes('NaN')));
});

test('opens at readable scale, with the complete cover width available on mobile', () => {
  const hero = layoutCaseCanvas(sections).nodes[0];
  assert.ok(initialCaseCamera({ width: 1440, height: 820 }, hero).zoom >= .8);
  const mobile = initialCaseCamera({ width: 390, height: 730 }, hero);
  assert.ok(mobile.zoom > .5);
  assert.ok(mobile.x > 0 && mobile.x + hero.width * mobile.zoom < 390);
});
