import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../lib/avatar-motion.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
vm.runInNewContext(compiled, { exports, Math });
const { createAvatarMotion } = exports;
const motion = createAvatarMotion();
let step = motion.tick(0);
assert.equal(step.autoRotate, true);
assert.ok(step.speed > 0 && step.speed < 0.02, 'Starts without an angular velocity jump.');
for (let now = 16; now <= 2000; now += 16) step = motion.tick(now);
assert.ok(step.speed > 0.29 && step.speed <= 0.33);
assert.ok(step.damping > 0.05 && step.damping < 0.08);
motion.begin();
assert.equal(motion.tick(2100).autoRotate, false, 'Dragging takes priority over auto rotation.');
motion.end(2200);
assert.equal(motion.tick(4500).speed, 0, 'Do not compete with the release inertia.');
assert.equal(motion.tick(4700).autoRotate, true);
assert.ok(motion.tick(4716).speed < 0.05, 'Resume with a smooth velocity ramp.');
motion.reduce(true);
step = motion.tick(5000);
assert.equal(step.autoRotate, false);
assert.equal(step.keepAlive, false);
assert.equal(step.speed, 0);
motion.reduce(false);
motion.suspend(true);
assert.equal(motion.tick(8000).keepAlive, false);
motion.suspend(false);
step = motion.tick(90000);
assert.equal(step.delta, 1 / 60, 'No hidden-tab time jump.');
motion.togglePause();
assert.equal(motion.tick(90016).autoRotate, false);
assert.equal(motion.tick(90032).keepAlive, false);
motion.togglePause();
assert.equal(motion.tick(90048).autoRotate, true);
motion.hold(90100);
assert.equal(motion.tick(92000).speed, 0);
assert.equal(motion.tick(93200).autoRotate, true);

function rotationAt(fps) {
    const clock = createAvatarMotion();
    let angle = 0;
    clock.tick(0);
    for (let frame = 1; frame <= fps * 4; frame++) {
        const sample = clock.tick(frame * 1000 / fps);
        angle += sample.speed * sample.delta;
    }
    return angle;
}
assert.ok(Math.abs(rotationAt(60) - rotationAt(120)) / rotationAt(60) < 0.005);
const styles = fs.readFileSync(new URL('../components/avatar-model.css', import.meta.url), 'utf8');
assert.match(styles, /canvas:focus,.avatar-model canvas:focus-visible\s*\{outline:none\}/);
assert.match(styles, /figcaption\s*\{[^}]*text-decoration:underline/);
console.log('PASS: gentle auto rotation, 60/120Hz timing, drag priority, delayed smooth resume, keyboard pause, reduced motion, hidden/offscreen reset and no canvas focus box.');
