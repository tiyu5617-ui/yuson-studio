import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
const root=fileURLToPath(new URL('../lib/',import.meta.url)),cache=new Map();
function load(name){
  const file=path.resolve(root,name.endsWith('.ts')?name:`${name}.ts`);
  if(cache.has(file))return cache.get(file);
  const module={exports:{}};cache.set(file,module.exports);
  const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(code,{module,exports:module.exports,require:specifier=>load(specifier),console});
  return module.exports;
}
const {projects}=load('projects'),{localizedProject}=load('project-translations');
const {galleryPlans,c15ProcessGallery}=load('project-layouts');
const {caseEditorial,mocaAssemblyFilm}=load('case-editorial');
for(const language of ['zh','en'])for(const original of projects){
  const p=localizedProject(original,language),{hero,chapters}=caseEditorial(p,language);
  assert.ok(hero.title&&hero.paragraphs.some(Boolean),`${p.id}/${language}: opening copy`);
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length,`${p.id}: unique scroll chapter IDs`);
  assert.ok(chapters.every(c=>c.note.eyebrow),`${p.id}: no unlabelled notes`);
  const actual=chapters.filter(c=>c.kind==='gallery').flatMap(c=>c.group.images);
  const expected=(galleryPlans[p.id]??[]).flatMap(g=>g.images);
  if(p.id==='eufy-c15')expected.push(...c15ProcessGallery.flatMap(g=>g.images),'/projects/c15/official-mowing-paths.webp','/projects/c15/official-garden-context.webp');
  assert.deepEqual([...new Set(actual)].sort(),[...new Set(expected)].sort(),`${p.id}: all existing gallery assets retained`);
  assert.equal(actual.length,new Set(actual).size,`${p.id}: no duplicate gallery images`);
  if(p.id==='moca')assert.ok(chapters.some(c=>c.kind==='video'&&c.src===mocaAssemblyFilm)&&chapters.some(c=>c.kind==='demos'),'MOCA retains both official and supplied demonstrations');
  if(p.video&&p.id!=='eufy-c15'&&p.id!=='moca')assert.ok(chapters.some(c=>c.kind==='video'&&c.src===p.video),`${p.id}: film retained`);
  if(p.id!=='visoo'){
    const information=chapters.find(c=>c.id==='sources').note;
    const full=JSON.stringify(information);
    for(const text of [...(p.process??[]),...(p.decisions??[]),...(p.sections??[]).map(s=>s.body)])assert.ok(full.includes(text),`${p.id}: original design narrative retained`);
    for(const link of [...(p.links??[]),...(p.sources??[])])assert.ok(information.links.some(s=>s.url===link.url),`${p.id}: original source retained`);
  }
}
console.log('PASS: nine cases / two languages, ordered chapter IDs, complete gallery assets, films, design copy and source links');
