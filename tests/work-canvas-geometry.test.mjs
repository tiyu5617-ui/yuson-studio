import assert from 'node:assert/strict';
import test from 'node:test';
import { boundsOf, cameraForBounds, desktopCamera, mapProjection, screenToWorld, visibleWorld, workCameraEase } from '../lib/work-canvas-geometry.ts';

test('the desktop preset shifts only the horizontal camera', () => {
  const size = { width: 1600, height: 840 };
  const original = desktopCamera(size, 1410, false);
  const shifted = desktopCamera(size, 1410, true);
  assert.equal(shifted.zoom, original.zoom);
  assert.equal(shifted.y, original.y);
  assert.equal(shifted.x + 705 * shifted.zoom, size.width * .34);
});

test('camera fitting includes the complete project group inside the usable screen', () => {
  const bounds = boundsOf([{ x: -300, y: 200, width: 480, height: 300 }, { x: -70, y: 470, width: 220, height: 160 }]);
  const region = { x: 30, y: 20, width: 520, height: 340 };
  const camera = cameraForBounds(bounds, region, 1);
  assert.ok(Math.abs(bounds.y * camera.zoom + camera.y - region.y) < 1e-9);
  assert.ok(Math.abs((bounds.y + bounds.height) * camera.zoom + camera.y - region.y - region.height) < 1e-9);
  assert.equal(bounds.width, 480);
});

test('the minimap projects dragged tiles and an off-board viewport into one reversible world', () => {
  const tile = { x: -180, y: 35, width: 190, height: 75 };
  const camera = { x: -340, y: -260, zoom: .5 };
  const viewport = visibleWorld(camera, { width: 1000, height: 500 });
  const mapping = mapProjection(boundsOf([tile, viewport]), { width: 300, height: 164 });
  for (const world of [tile, viewport]) {
    const projected = { x: mapping.x + world.x * mapping.zoom, y: mapping.y + world.y * mapping.zoom };
    const point = screenToWorld(projected, mapping);
    assert.ok(Math.abs(point.x - world.x) < 1e-9);
    assert.ok(Math.abs(point.y - world.y) < 1e-9);
    assert.ok(projected.x > 0 && projected.y > 0);
    assert.ok(projected.x + world.width * mapping.zoom < 300);
    assert.ok(projected.y + world.height * mapping.zoom < 164);
  }
});

test('the camera easing matches the requested bezier and preserves both endpoints', () => {
  assert.equal(workCameraEase(0), 0);
  assert.equal(workCameraEase(1), 1);
  assert.ok(Math.abs(workCameraEase(.5) - .961) < .002);
});
