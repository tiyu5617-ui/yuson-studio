import {test} from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {projects} from '../lib/projects.ts';
import {localizedProject} from '../lib/project-translations.ts';
import {galleryPlans,displaySource} from '../lib/project-layouts.ts';
const publicFile=src=>new URL('../public'+src,import.meta.url);
test('all nine original project routes remain',()=>{
  assert.deepEqual(projects.map(p=>p.id),['visoo','eufy-c15','node','moca','qinliy','origo','mova-fresh-20','hyperpet','racing-x']);
});
test('gallery plans preserve every existing image without repeated filler',()=>{
  for(const project of projects){
    const displayed=[project.cover,...(galleryPlans[project.id]??[]).flatMap(group=>group.images)];
    for(const original of project.gallery)assert.ok(displayed.includes(original),`${project.id}: missing ${original}`);
    assert.equal(new Set(displayed).size,displayed.length,`${project.id}: duplicate images`);
  }
});
test('every referenced original, display copy and film exists',async()=>{
  const files=new Set(projects.flatMap(p=>[p.cover,...p.gallery,...(p.video?[p.video]:[])]));
  for(const group of Object.values(galleryPlans).flat())for(const src of group.images){files.add(src);files.add(displaySource(src));}
  await Promise.all([...files].map(src=>access(publicFile(src))));
});
test('Chinese preserves names, routes, links and content coverage',()=>{
  for(const project of projects){const zh=localizedProject(project,'zh');assert.equal(zh.id,project.id);assert.equal(zh.title,project.title);assert.equal(zh.links,project.links);assert.notEqual(zh.intro,project.intro);if(project.context)assert.notEqual(zh.context,project.context);for(const key of ['process','decisions','sections'])assert.equal(zh[key]?.length,project[key]?.length);}
});
test('one active stylesheet, no forced contain overrides, reduced motion guarded',async()=>{
  const css=await readFile(new URL('../app/portfolio-system.css',import.meta.url),'utf8');
  const component=await readFile(new URL('../components/portfolio-system.tsx',import.meta.url),'utf8');
  const entry=await readFile(new URL('../app/page.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(css,/object-fit\s*:\s*contain\s*!important/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(component,/prefers-reduced-motion: reduce/);
  assert.doesNotMatch(entry,/discovery-home|visoo-case|home-case-transition/);
  assert.doesNotMatch(component,/RigidWheelHome|EditorialC15|DiscoveryCaseStack/);
});
