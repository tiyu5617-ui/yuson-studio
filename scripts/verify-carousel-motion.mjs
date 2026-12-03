// Deterministic controller regression checks. Browser/layout QA remains separate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

class Events {
  listeners = new Map();
  addEventListener(name, fn) { if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  emit(name, event = {}) { for (const fn of this.listeners.get(name) ?? []) fn(event); }
  count() { return [...this.listeners.values()].reduce((sum, set) => sum + set.size, 0); }
}
const root = new Events();
root.dataset = {};
root.closest = () => null;
const capture = new Set();
root.setPointerCapture = id => capture.add(id);
root.hasPointerCapture = id => capture.has(id);
root.releasePointerCapture = id => { capture.delete(id); root.emit('lostpointercapture', { pointerId: id }); };
const cards = Array.from({ length: 9 }, () => {
  const values = new Map();
  return { values, style: { setProperty: (key, value) => values.set(key, value), removeProperty: key => values.delete(key) } };
});
const stage = { querySelectorAll: () => cards };
const mobile = Object.assign(new Events(), { matches: false });
const reduced = Object.assign(new Events(), { matches: false });
const doc = Object.assign(new Events(), { hidden: false });
const win = Object.assign(new Events(), { innerHeight: 900, matchMedia: query => query.includes('max-width') ? mobile : reduced });
let clock = 0, nextId = 0, cursor = 0, selected = 0, pendingRender = false, observerDisconnected = false;
const frames = new Map(), timers = new Map(), refs = [], effects = [], pendingEffects = [];
win.setTimeout = (fn, delay) => { const id = ++nextId; timers.set(id, { fn, at: clock + delay }); return id; };
win.clearTimeout = id => timers.delete(id);
const react = {
  useRef(value) { const index = cursor++; return refs[index] ??= { current: value }; },
  useEffect(fn, deps) {
    const index = cursor++;
    if (!effects[index] || deps.some((value, i) => !Object.is(value, effects[index].deps[i]))) {
      pendingEffects.push(() => { effects[index]?.cleanup?.(); effects[index] = { deps, cleanup: fn() }; });
    }
  },
};
const testModule = { exports: {} };
const source = fs.readFileSync(new URL('../components/use-project-carousel.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
vm.runInNewContext(compiled, {
  module: testModule, exports: testModule.exports,
  require: name => { assert.equal(name, 'react'); return react; },
  window: win, document: doc, performance: { now: () => clock },
  requestAnimationFrame: fn => { const id = ++nextId; frames.set(id, fn); return id; },
  cancelAnimationFrame: id => frames.delete(id),
  ResizeObserver: class { observe() {} disconnect() { observerDisconnected = true; } },
});
const onSelect = index => { selected = index; pendingRender = true; };
let api;
function render(index = selected) {
  cursor = 0;
  api = testModule.exports.useProjectCarousel(9, index, onSelect);
  api.carouselRef.current = root;
  api.stageRef.current = stage;
  while (pendingEffects.length) pendingEffects.shift()();
}
function advance(ms) {
  const end = clock + ms;
  while (clock < end) {
    clock = Math.min(clock + 1000 / 60, end);
    for (const [id, timer] of [...timers]) if (timer.at <= clock) { timers.delete(id); timer.fn(); }
    const scheduled = [...frames]; frames.clear();
    for (const [, fn] of scheduled) fn(clock);
    if (pendingRender) { pendingRender = false; render(); }
  }
}
const y = index => Number.parseFloat(cards[index].values.get('--motion-y'));
const event = extra => ({ target: root, preventDefault() { this.prevented = true; }, stopImmediatePropagation() { this.stopped = true; }, ...extra });
render();
api.select(1); advance(160);
assert.ok(y(0) < -1 && y(0) > -360, 'movement must include intermediate positions');
advance(1400); assert.equal(selected, 1); assert.equal(root.dataset.motion, 'idle');
api.select(5); advance(80); api.select(2); advance(1500);
assert.equal(selected, 2, 'latest selection wins during movement');
api.select(8); advance(1500); api.step(1); advance(1500); assert.equal(selected, 0, 'last project wraps to first');
win.emit('wheel', event({ deltaY: 120, deltaX: 0, deltaMode: 0 })); advance(1500); assert.equal(selected, 1);
win.emit('wheel', event({ deltaY: -120, deltaX: 0, deltaMode: 0 })); advance(1500); assert.equal(selected, 0);
for(let i=0;i<9;i++){win.emit('wheel',event({deltaY:120,deltaX:0,deltaMode:0}));advance(16);}
advance(1500);assert.equal(selected,1,'One wheel gesture, including its inertial tail, must not skip several projects.');
assert.ok(cards.every(card=>Math.abs(parseFloat(card.values.get('--motion-tilt')))<=75),'Folding cards retain their front face instead of flipping through it.');
api.select(0);advance(1500);
// Rebound belongs to the destination card: overshoot the center gently,
// then settle on the intended project, including the loop boundary.
for (const start of [0, 8]) {
    api.select(start); advance(1500);
    const destination = (start + 1) % 9;
    let minimum = Infinity;
    win.emit('wheel', event({ deltaY: 40, deltaX: 0, deltaMode: 0 }));
    for (let i = 0; i < 100; i++) {
        advance(16);
        minimum = Math.min(minimum, y(destination));
    }
    assert.ok(minimum < -20 && minimum > -40, 'destination card has a visible, bounded spring rebound at 900px viewport height');
    assert.equal(y(destination), 0, 'rebound must finish exactly at center');
    assert.equal(selected, destination, 'rebound must retain the intended project across the loop boundary');
}
api.select(0); advance(1500);
win.emit('wheel', event({ deltaY: 3, deltaX: 0, deltaMode: 0 })); advance(300);
assert.equal(y(0), 0, 'incidental trackpad noise must not nudge the card and snap it back');
api.select(0); advance(1500);
root.emit('pointerdown', event({ pointerId: 7, isPrimary: true, button: 0, clientX: 100, clientY: 400 }));
advance(16);
root.emit('pointermove', event({ pointerId: 7, clientX: 100, clientY: 180 }));
advance(32); assert.equal(root.dataset.dragging, 'true'); assert.ok(y(1) > 0 && y(1) < 360, 'card follows pointer before release');
root.emit('pointerup', event({ type: 'pointerup', pointerId: 7 }));
const click = event({}); root.emit('click', click); assert.equal(click.prevented, true, 'drag release must not navigate');
advance(1500); assert.equal(selected, 1); assert.equal(root.dataset.dragging, 'false'); assert.equal(capture.size, 0);
root.emit('pointerdown', event({ pointerId: 8, isPrimary: true, button: 0, clientX: 100, clientY: 400 }));
advance(16); root.emit('pointermove', event({ pointerId: 8, clientX: 100, clientY: 500 }));
root.emit('pointercancel', event({ type: 'pointercancel', pointerId: 8 })); advance(1500);
assert.equal(selected, 1); assert.equal(root.dataset.motion, 'idle');
reduced.matches = true; reduced.emit('change'); api.step(1);
assert.equal(selected, 2, 'reduced motion changes selection immediately'); assert.equal(frames.size, 0);
mobile.matches = true; mobile.emit('change'); api.select(4);
assert.equal(selected, 4); assert.equal(frames.size, 0); assert.equal(y(4), 0);
reduced.matches = false; reduced.emit('change');
win.innerHeight = 664; win.emit('resize');
root.emit('pointerdown', event({ pointerId: 9, isPrimary: true, button: 0, pointerType: 'touch', clientX: 290, clientY: 340 }));
advance(16); root.emit('pointermove', event({ pointerId: 9, clientX: 80, clientY: 325 }));
assert.equal(root.dataset.dragging, 'true', 'mobile horizontal swipe follows the same continuous geometry');
advance(32); assert.ok(y(5) > 0 && y(5) < 266);
root.emit('pointerup', event({ type: 'pointerup', pointerId: 9 })); advance(1500);
assert.equal(selected, 5); assert.equal(y(5), 0);
api.select(8); advance(1500); api.step(1); advance(1500);
assert.equal(selected, 0, 'mobile also wraps seamlessly');
win.emit('keydown', event({ key: 'End' })); advance(1500); assert.equal(selected, 8);
win.emit('keydown', event({ key: 'Home' })); advance(1500); assert.equal(selected, 0);
mobile.matches = false; win.innerHeight = 900; win.emit('resize');
assert.equal(y(0), 0, 'viewport changes retain the selected project');
api.select(1); advance(100);
win.emit('yuson:route-lock',{detail:true});
const frozen=y(0);advance(200);assert.equal(y(0),frozen,'A route transition freezes the actual card position.');
win.emit('yuson:route-lock',{detail:false});advance(1500);
assert.equal(root.dataset.motion,'idle','An interrupted route must resume and settle the carousel.');
root.emit('pointerdown',event({pointerId:19,isPrimary:true,button:0,clientX:100,clientY:400}));
root.emit('pointermove',event({pointerId:19,clientX:100,clientY:280}));advance(32);
assert.equal(capture.size,1);win.emit('yuson:route-lock',{detail:true});assert.equal(capture.size,0,'A route lock releases pointer capture.');
win.emit('yuson:route-lock',{detail:false});advance(1500);
for (const effect of effects) effect?.cleanup?.();
assert.equal(frames.size, 0); assert.equal(timers.size, 0); assert.equal(root.count() + win.count() + doc.count() + mobile.count() + reduced.count(), 0);
assert.equal(observerDisconnected, true);
console.log('PASS: intermediate motion, retargeting, loop, wheel, drag/click suppression, cancel, reduced motion, mobile swipe/loop/keyboard, responsive continuity, cleanup');
