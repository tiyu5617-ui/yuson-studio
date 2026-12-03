import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import ts from 'typescript';
const root=process.cwd(),cache=new Map();
function load(name){const file=path.resolve(root,'lib',name.endsWith('.ts')?name:`${name}.ts`);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,require:load,console});return module.exports;}
const {projects}=load('projects'),{localizedProject}=load('project-translations'),{caseStoryboard}=load('case-storyboard');
fs.mkdirSync('research',{recursive:true});
const stories=projects.map(p=>({id:p.id,en:caseStoryboard(localizedProject(p,'en'),'en'),zh:caseStoryboard(localizedProject(p,'zh'),'zh')}));
fs.writeFileSync('research/case-storyboards.json',JSON.stringify(stories,null,2));
let md='# Case Storyboards · 2026-11-03\n\nOne activeIndex drives image, note, progress and backdrop. Native vertical scrolling; horizontal pointer drag/touch/keyboard navigation. No automatic slide advance. Original source files remain untouched.\n\n';
for(const story of stories){md+=`## ${story.id}\n\n|Order|Image(s)|Annotation|Desktop / mobile art direction|\n|---|---|---|---|\n`;story.en.slides.forEach((s,i)=>{md+=`|${i+1}|${s.group.images.join('<br>')}|${s.note.title}<br>${s.note.paragraphs?.join(' ')??''}|${s.frames.map(f=>`${f.fit} ${f.position} / ${f.mobileFit} ${f.mobilePosition}`).join('<br>')}|\n`;});md+=`\nAppendix retains: ${story.en.appendix.map(a=>a.id).join(', ')}.\n\n`;}
fs.writeFileSync('research/portfolio-content-storyboard.md',md);
const moca=stories.find(p=>p.id==='moca');
fs.writeFileSync('research/moca-content-storyboard.md','# MOCA image storyboard\n\n'+md.split('## moca')[1].split('## qinliy')[0]);
fs.writeFileSync('research/moca-final-copy.md','# MOCA edited copy · English / 中文\n\n'+moca.en.slides.map((s,i)=>`## ${i+1}. ${s.note.title}\n\n${s.note.paragraphs?.join('\n\n')??''}\n\n**${moca.zh.slides[i].note.title}**\n\n${moca.zh.slides[i].note.paragraphs?.join('\n\n')??''}\n\nImage: ${s.group.images.join(', ')}\n\nSource: ${s.note.links?.map(l=>l.url).join(', ')||'Local project archive; editorial description of the visible render.'}`).join('\n\n'));
console.log(stories.map(p=>`${p.id}: ${p.en.slides.length} main slides / ${p.en.appendix.length} appendix sections`).join('\n'));
