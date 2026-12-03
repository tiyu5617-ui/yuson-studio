import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

class Events {
  listeners = new Map();
  addEventListener(name, fn) { if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  emit(name, event = {}) { for (const fn of this.listeners.get(name) ?? []) fn(event); }
  count() { return [...this.listeners.values()].reduce((n, listeners) => n + listeners.size, 0); }
}
class Element { closest() { return null; } }
const desktop = Object.assign(new Events(), {matches:true});
const reduced = Object.assign(new Events(), {matches:false});
const win = Object.assign(new Events(), {scrollY:0, innerHeight:900, matchMedia:q => q.includes('min-width') ? desktop : reduced});
win.scrollTo = ({top}) => { win.scrollY = Math.round(top); };
let modal = false, cleanup, now = 0, next = 0;
const frames = new Map();
const doc = Object.assign(new Events(), {hidden:false, documentElement:{scrollHeight:6000}, querySelector:() => modal ? {} : null});
const module = {exports:{}};
const source = fs.readFileSync(new URL('../components/use-page-scroll.ts',import.meta.url),'utf8');
vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, {
  module, exports:module.exports, require:name => { assert.equal(name,'react'); return {useEffect:fn => {cleanup=fn();}}; },
  window:win, document:doc, Element, Math, performance:{now:()=>now},
  requestAnimationFrame:fn => {const id=++next;frames.set(id,fn);return id;}, cancelAnimationFrame:id=>frames.delete(id),
});
const advance = ms => { const end=now+ms; while(now<end) {now=Math.min(end,now+1000/60);const pending=[...frames];frames.clear();for(const[,fn]of pending)fn(now);} };
const wheel = (deltaY, extra={}) => { const e={deltaY,deltaX:0,deltaMode:0,target:new Element(),preventDefault(){this.prevented=true;},...extra};win.emit('wheel',e);return e; };
module.exports.usePageScroll('/project/eufy-c15');
assert.equal(wheel(120).prevented,true);advance(17);
assert.ok(win.scrollY>0&&win.scrollY<120,'Wheel movement has real intermediate positions.');
advance(700);assert.equal(win.scrollY,120);assert.equal(frames.size,0,'Settled pages stop scheduling frames.');
wheel(500);advance(34);const beforeReverse=win.scrollY;wheel(-60);advance(17);
assert.ok(win.scrollY<beforeReverse,'Reversing the wheel cancels the queued forward tail immediately.');
advance(700);
wheel(500);win.scrollY=900;advance(17);assert.equal(win.scrollY,900,'Native jumps/scrollbars override an active wheel tail.');
modal=true;assert.equal(wheel(120).prevented,undefined);advance(17);assert.equal(win.scrollY,900);modal=false;
wheel(120);win.emit('keydown',{key:'PageDown'});assert.equal(frames.size,0,'Keyboard paging remains native.');
reduced.matches=true;reduced.emit('change');assert.equal(wheel(120).prevented,undefined);assert.equal(frames.size,0);
reduced.matches=false;desktop.matches=false;desktop.emit('change');assert.equal(wheel(120).prevented,undefined,'Touch/narrow viewports remain native.');
desktop.matches=true;assert.equal(wheel(120,{ctrlKey:true}).prevented,undefined,'Browser zoom is never intercepted.');
const galleryTarget = Object.assign(new Element(), {closest: selector => selector.includes('data-scroll-driven') ? {dataset:{scrollDriven:'.82'}} : null});
const galleryStart = win.scrollY;
assert.equal(wheel(0,{deltaX:100,target:galleryTarget}).prevented,true);
advance(1200);
assert.equal(win.scrollY,galleryStart+74,'Horizontal trackpad input drives the vertical position of the pinned gallery.');
win.emit('yuson:route-lock',{detail:true});assert.equal(wheel(120).prevented,undefined);assert.equal(frames.size,0);
win.emit('yuson:route-lock',{detail:false});wheel(120);cleanup();
assert.equal(frames.size,0);assert.equal(win.count()+doc.count()+desktop.count()+reduced.count(),0);
console.log('PASS: intermediate wheel movement, immediate reversal, settled idle, native jumps, modal, keyboard, touch, zoom, reduced motion, route lock and cleanup');
