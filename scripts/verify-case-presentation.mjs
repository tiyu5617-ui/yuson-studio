import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import ts from 'typescript';
import assert from 'node:assert/strict';
const cache=new Map();
function load(name){
 const file=path.resolve('lib',`${name.replace(/^\.\//,'').replace(/\.ts$/,'')}.ts`);
 if(cache.has(file))return cache.get(file);
 const module={exports:{}};cache.set(file,module.exports);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:load,console});
 return module.exports;
}
const {projects}=load('projects'),{localizedProject}=load('project-translations');
const {caseStoryboard}=load('case-storyboard'),{casePresentation}=load('case-presentation');
for(const project of projects)for(const language of ['en','zh']){
 const story=caseStoryboard(localizedProject(project,language),language),pages=casePresentation(story);
 assert.equal(pages.length,story.slides.length+story.appendix.length);
 assert.equal(new Set(pages.map(page=>page.id)).size,pages.length,`${project.id}: unique horizontal pages`);
 for(const chapter of story.appendix){
  const page=pages.find(page=>page.id===chapter.id);
  assert.equal(page.chapter,chapter,`${project.id}: complete original chapter survives`);
  assert.equal(page.note,chapter.note,`${project.id}: synchronized original annotation`);
  if(chapter.kind==='gallery')assert.equal(page.group,chapter.group);
 }
 for(const page of pages){
  assert.ok(page.group.images[0],`${project.id}: stable background on every page`);
  for(const src of page.group.images)assert.ok(fs.existsSync(`public${src}`),`Missing image: ${src}`);
 }
 console.log(`${project.id} / ${language}: ${pages.length} horizontal pages, ${story.appendix.length} supporting chapters preserved`);
}
console.log('PASS: all nine bilingual cases keep every render, process image, film, source and information chapter in one horizontal sequence.');
