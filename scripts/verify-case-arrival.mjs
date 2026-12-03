import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
let reduced=false,events=[];
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../components/case-arrival.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{
 module,exports:module.exports,window:{matchMedia:()=>({matches:reduced})},CustomEvent:class{constructor(type){this.type=type;}}
});
const play=module.exports.playCaseArrival,panel={dispatchEvent:event=>events.push(event.type)},controller=new AbortController();
play(panel,controller.signal);assert.deepEqual(events,['yuson:case-arrival']);
reduced=true;play(panel,controller.signal);assert.equal(events.length,1);
reduced=false;controller.abort();play(panel,controller.signal);play(null,new AbortController().signal);assert.equal(events.length,1);
console.log('PASS: panel-owned fabric handoff, reduced motion, aborted navigation and absent panel');
