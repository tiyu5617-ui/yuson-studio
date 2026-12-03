import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

class Events {
  listeners = new Map();
  addEventListener(name, callback) {
    if (!this.listeners.has(name)) this.listeners.set(name, new Set());
    this.listeners.get(name).add(callback);
  }
  removeEventListener(name, callback) { this.listeners.get(name)?.delete(callback); }
  emit(name) { this.listeners.get(name)?.forEach(callback => callback()); }
  count() { return [...this.listeners.values()].reduce((sum, set) => sum + set.size, 0); }
}

const source = readFileSync(new URL('../components/project-cover-media.tsx', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;
const frame = { dataset: { videoReady: 'false' } };
const player = Object.assign(new Events(), {
  paused: true, loads: 0, plays: 0, attributes: new Map(),
  getAttribute(name) { return this.attributes.get(name) ?? null; },
  set src(value) { this.attributes.set('src', value); },
  load() { this.loads++; },
  play() { this.paused = false; this.plays++; return Promise.resolve(); },
  pause() { this.paused = true; },
});
const document = Object.assign(new Events(), { hidden: false });
const preference = Object.assign(new Events(), { matches: false });
const testModule = { exports: {} };
let refs = [], effects = [];
vm.runInNewContext(compiled, {
  exports: testModule.exports,
  require(name) {
    if (name === 'react') return {
      useRef: () => ({ current: refs.shift() }),
      useEffect: effect => effects.push(effect),
    };
    if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
    throw new Error(`Unexpected import: ${name}`);
  },
  window: { matchMedia: () => preference }, document,
});
function mount(active, video = '/existing-project.mp4') {
  refs = [frame, player]; effects = [];
  testModule.exports.ProjectCoverMedia({ id: 'existing', cover: '/cover.webp', video, active, near: true, position: 'center' });
  const cleanups = effects.map(effect => effect()).filter(Boolean);
  return () => cleanups.forEach(cleanup => cleanup());
}

let cleanup = mount(false);
assert.equal(player.loads, 0, 'Inactive covers must not download videos');
assert.equal(player.paused, true);
cleanup();

cleanup = mount(true);
assert.equal(player.loads, 1);
assert.equal(player.paused, false);
assert.equal(frame.dataset.videoReady, 'false', 'Poster remains until a real playing event');
player.emit('playing');
assert.equal(frame.dataset.videoReady, 'true');
preference.matches = true; preference.emit('change');
assert.equal(player.paused, true);
assert.equal(frame.dataset.videoReady, 'false');
preference.matches = false; preference.emit('change');
assert.equal(player.paused, false);
player.emit('playing');
document.hidden = true; document.emit('visibilitychange');
assert.equal(player.paused, true);
assert.equal(frame.dataset.videoReady, 'false');
document.hidden = false; document.emit('visibilitychange');
player.emit('playing'); player.emit('error');
assert.equal(frame.dataset.videoReady, 'false', 'Media errors retain the image fallback');
cleanup();
assert.equal(player.paused, true);
assert.equal(player.count() + preference.count() + document.count(), 0, 'Cleanup must remove all listeners');

const playsBefore = player.plays;
preference.matches = true;
cleanup = mount(true);
assert.equal(player.plays, playsBefore, 'Reduced-motion visitors must not autoplay');
cleanup();
console.log('PASS: lazy video loading, poster handoff, active-only playback, reduced motion, visibility, errors and cleanup');
