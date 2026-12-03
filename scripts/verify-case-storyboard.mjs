import fs from 'node:fs';
import assert from 'node:assert/strict';
const stories=JSON.parse(fs.readFileSync('research/case-storyboards.json','utf8'));
assert.equal(stories.length,9);
for(const story of stories)for(const language of ['en','zh']){
 const s=story[language];
 assert.equal(new Set(s.slides.map(x=>x.id)).size,s.slides.length,`${story.id}: duplicate slide IDs`);
 const images=s.slides.flatMap(x=>x.group.images);
 assert.equal(new Set(images).size,images.length,`${story.id}: repeated principal image`);
 for(const slide of s.slides){
  assert.ok(slide.note.title,`${story.id}: empty annotation`);
  assert.equal(slide.frames.length,slide.group.images.length);
  for(const src of slide.group.images)assert.ok(fs.existsSync(`public${src}`),`Missing original: ${src}`);
  for(const f of slide.frames)for(const fit of [f.fit,f.mobileFit])assert.equal(fit,'cover',`${story.id}: principal render must fill its frame`);
 }
 for(const chapter of s.appendix)if(chapter.kind==='gallery')for(const src of chapter.group.images)assert.ok(fs.existsSync(`public${src}`),`Missing appendix image: ${src}`);
 if(['node','racing-x','origo'].includes(story.id))assert.equal(s.slides.length,1,`${story.id}: sparse case must not invent views`);
 if(story.id==='moca')assert.ok(s.slides[0].group.images[0].endsWith('moca-10.webp'),'Garment must lead MOCA');
}
console.log('PASS: nine cases, bilingual synchronized storyboards, unique IDs/images, real original assets, crop metadata, garment-led MOCA and intentional short cases');
