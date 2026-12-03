import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pushWheelMotion, startWheelMotion, stepWheelMotion, wrapRailPosition } from '../lib/home-rail-motion.ts';

const rail = { stride: 625, viewport: 1817 };

test('a single wheel notch moves over several frames and settles at its target', () => {
  const motion = startWheelMotion(6000, 0);
  pushWheelMotion(motion, 24, 0, rail);
  const first = stepWheelMotion(motion, 16, rail);
  assert.ok(first.distance > 0 && first.distance < motion.target - motion.position);
  motion.position += first.distance;
  let result = first;
  for (let time = 32; time < 1000 && !result.settled; time += 16) {
    result = stepWheelMotion(motion, time, rail);
    motion.position += result.distance;
  }
  assert.equal(result.settled, true);
  assert.equal(result.glide, false);
  assert.ok(Math.abs(motion.position - motion.target) < .001);
});

test('a fast wheel stroke glides down to the idle speed', () => {
  const motion = startWheelMotion(6000, 0);
  pushWheelMotion(motion, 120, 0, rail);
  let result;
  for (let time = 16; time < 2400 && !result?.settled; time += 16) {
    result = stepWheelMotion(motion, time, rail);
    motion.position += result.distance;
  }
  assert.equal(result?.glide, true);
  assert.equal(result?.settled, true);
  assert.ok(motion.position > motion.target);
});

test('wheel reversals drop the forward velocity and cyclic edges retain the same offset', () => {
  const motion = startWheelMotion(6000, 0);
  pushWheelMotion(motion, 120, 0, rail);
  motion.position += stepWheelMotion(motion, 16, rail).distance;
  pushWheelMotion(motion, -120, 20, rail);
  assert.equal(motion.velocity, 0);
  assert.ok(stepWheelMotion(motion, 32, rail).distance < 0);
  assert.equal(wrapRailPosition(10510, 6000, 6000), 4510);
  assert.equal(wrapRailPosition(1490, 6000, 6000), 7490);
});
