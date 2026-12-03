import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../lib/panel-fabric.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports});
const {createFabricEdges,stepFabric,fabricOutline}=module.exports;
const edges=createFabricEdges();edges[3].velocity=-90;
let crossed=false;
for(let i=0;i<600;i++){
 stepFabric(edges,[0,0,0,0],1/120);
 assert.ok(edges.every(edge=>Number.isFinite(edge.position)&&Math.abs(edge.position)<=24));
 if(edges[3].position>0)crossed=true;
}
assert.ok(crossed,'a released surface has a small elastic return');
assert.ok(edges.every(edge=>Math.abs(edge.position)<.01&&Math.abs(edge.velocity)<.03),'surface comes to rest');
for(let i=0;i<300;i++)stepFabric(edges,[1000,-1000,1000,-1000],2);
assert.ok(edges.every(edge=>Math.abs(edge.position)<=24&&Math.abs(edge.velocity)<=160),'large drag and delayed frames remain bounded');
const outline=fabricOutline(1280,720,edges.map(edge=>edge.position));
assert.ok(!outline.includes('NaN')&&outline.endsWith('Z'),'skin outline stays closed and finite');
assert.notEqual(fabricOutline(1280,720,[0,0,0,0]),outline,'pull changes only the skin outline');
console.log('PASS: bounded fabric springs, elastic return, convergence, delayed frames and closed outline');
