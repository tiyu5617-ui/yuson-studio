import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

class Element {
  constructor(name='heading') { this.name=name; this.style={}; this.dataset={}; this.children=[]; this.animations=[]; this.connected=false; }
  getBoundingClientRect() { return {left:24,top:24,width:280,height:48}; }
  cloneNode() { const copy=new Element(this.name); copy.children=this.children.map(child=>child.cloneNode()); return copy; }
  removeAttribute() {}
  setAttribute() {}
  querySelectorAll() { return this.children; }
  closest() { return this.container; }
  remove() { this.connected=false; }
  animate(keyframes,options) {
    let finish,reject;
    const animation={keyframes,options,finished:new Promise((resolve,no)=>{finish=resolve;reject=no;}),cancel(){reject(new Error('cancelled'));},finish(){finish();}};
    this.animations.push(animation); return animation;
  }
}
const body={children:[],appendChild(element){element.connected=true;this.children.push(element);}};
let source=new Element('home'), selector='';
source.children=[new Element('name'),new Element('role')];
const document={body,querySelector(query){
  if(query==='.shared-identity-overlay')return body.children.find(el=>el.connected&&el.className==='designer-heading shared-identity-overlay')??null;
  if(query==='main .carousel-stage')return null;
  selector=query;return source;
}};
const module={exports:{}};
const script=fs.readFileSync(new URL('../components/shared-media-transition.ts',import.meta.url),'utf8');
vm.runInNewContext(ts.transpileModule(script,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{
  module,exports:module.exports,document,
  getComputedStyle:()=>({fontSize:'44px',fontWeight:'500',lineHeight:'48px',letterSpacing:'-1px',color:'#171717',opacity:'1'}),
});
const capture=module.exports.captureSharedChrome;
const signal={aborted:false};
// The original failure: a custom heading was not found, so the old name never faded.
const missing=capture();
const old=body.children.at(-1);
missing.move(null,signal);
assert.ok(selector.includes('#case-title'),'custom case headings are valid capture sources');
assert.equal(old.animations.length,1,'old identity fades even with no destination heading');
assert.equal(old.animations[0].keyframes.at(-1).opacity,0);
assert.ok(old.animations[0].options.duration<=200,'outgoing type retires before destination reveal');
old.animations[0].finish();await Promise.resolve();
assert.equal(old.connected,false,'completed outgoing identity is removed before media handoff');
missing.dispose();

// The new centered notes must keep their own translateY(-50%) positioning.
const container=new Element('visoo');
container.classList={contains:name=>name==='case-editorial-sidebar'};
container.children=['header','category','navigation','centered notes'].map(name=>new Element(name));
const title=new Element('custom title');title.container=container;
const centered=capture();centered.move(title,signal);
for(const child of container.children){
  const animation=child.animations[0];
  assert.ok(animation.options.delay>=230,'new identity waits until outgoing type has retired');
  assert.ok(animation.keyframes.every(frame=>!('transform' in frame)),'centered notes retain their CSS transform');
}
centered.dispose();
assert.equal(body.children.filter(el=>el.connected).length,0,'navigation cleanup leaves no cloned identities');
assert.equal(container.dataset.sharedIdentity,undefined);

// Abort before move still permits complete cleanup.
const interrupted=capture();interrupted.move(title,{aborted:true});interrupted.dispose();
assert.equal(body.children.filter(el=>el.connected).length,0);
console.log('PASS: custom headings, missing destination, early ghost removal, non-overlapping type, centered notes, abort and cleanup');
