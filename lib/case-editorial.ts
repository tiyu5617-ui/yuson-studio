import type { Project } from './projects';
import type { Language } from './project-translations';
import { galleryPlans, mocaGallery, mocaSuitRender, c15ProcessGallery, type GalleryGroup } from './project-layouts';
import { mocaCopy } from './moca-editorial-copy';
import { futureLabCaseCopy } from './future-lab-case-copy';

export type EditorialNote = {
  eyebrow: string;
  title?: string;
  paragraphs?: (string | undefined)[];
  sections?: { title: string; body?: string; items?: string[] }[];
  links?: { label: string; url: string }[];
};
export type EditorialChapter = {
  id: string;
  note: EditorialNote;
} & ({ kind: 'gallery'; group: GalleryGroup } | { kind: 'video'; src: string; label: string; poster?: string; source?: string } | { kind: 'demos' } | { kind: 'information' });
export const mocaProductSource = 'https://moca.daisch.com/product/';
export const mocaAssemblyFilm = 'https://moca.daisch.com/wp-content/uploads/2026/06/The-process-of-installing-the-sensor-onto-the-fixed-base.mp4';
export const mocaDesignSource = 'https://www.behance.net/gallery/256908695/DAISCH-Motion-Capture-Suit-IMU-Sensor-System';
export const mocaNewsSource = 'https://www.jfdaily.com/sgh/detail?id=4045762';
export const c15ProductSource = 'https://www.eufy.com/eu-en/eufy-c15-robotic-lawn-mower';

/** One ordered chapter model drives both media and the synchronized notes. */
export function caseEditorial(p: Project, language: Language) {
  const zh = language === 'zh', l = zh ? 1 : 0;
  const chapters: EditorialChapter[] = [];
  const future = futureLabCaseCopy(p.id, language);
  const hero: EditorialNote = { eyebrow: zh ? '项目信息' : 'Information', title: p.intro,
    paragraphs: future ? [future.opening, future.outcome ?? p.intent] : [p.context, p.intent] };
  const addGallery = (id: string, group: GalleryGroup, paragraphs?: (string | undefined)[], note?: EditorialNote) => {
    chapters.push({ id, kind: 'gallery', group, note: note ?? {
      eyebrow: group.eyebrow?.[l] ?? group.label[l], title: group.title?.[l],
      paragraphs: group.description ? [group.description[l]] : paragraphs,
    } });
  };
  if (p.id === 'moca') {
    const c = mocaCopy[language];

    const mocaNote = (key: 'system'|'wearable'|'sensor'|'charging'|'motion', eyebrow: string, url?: string, label?: string): EditorialNote => ({
      eyebrow, title: c[key].title, paragraphs: [c[key].body], links: url ? [{url,label:label??eyebrow}] : undefined,
    });
    const system = mocaNote('system', 'System Overview', mocaProductSource, c.systemSource);
    const wearable = mocaNote('wearable', 'Wearable Experience');
    const sensor = mocaNote('sensor', 'IMU Sensor', mocaDesignSource, c.sensorSource);
    const charging = mocaNote('charging', 'Charging System');
    const motion = mocaNote('motion', 'Motion & Application', mocaProductSource, c.filmSource);
    const add = (prefix: string, groups: GalleryGroup[], note: EditorialNote) => groups.forEach((group,i) => addGallery(`${prefix}-${i}`,group,undefined,note));
    add('system', mocaGallery.system, system);
    add('wearable', mocaGallery.wearable, wearable);
    addGallery('suit-three-view', {
      layout: 'single', images: [mocaSuitRender], label: ['Suit rendering · Front, back and side', '服装渲染 · 正面、背面与侧面'],
    });
    add('attachment', mocaGallery.attachment, { ...wearable, links:[{url:mocaNewsSource,label:zh?'安装实拍 / 上观新闻':'Attachment photograph / Shangguan News'}] });
    add('sensor', mocaGallery.sensor, sensor);
    add('charging', mocaGallery.charging, charging);
    add('charging-detail', mocaGallery.chargingDetail, charging);
    add('application', mocaGallery.applications, motion);
    chapters.push({id:'motion-demos',kind:'demos',note:{...motion,links:[{url:mocaNewsSource,label:zh?'演示素材 / 上观新闻':'Demonstration footage / Shangguan News'}]}});
    chapters.push({id:'assembly-film',kind:'video',src:mocaAssemblyFilm,label:c.filmLabel,source:mocaProductSource,note:motion});
    add('closing',mocaGallery.closing,{eyebrow:zh?'完整系统':'Complete system',paragraphs:[p.outcome]});
  } else {
    // Map existing project copy to the relevant images, never use VISOO's copy for another project.
    const descriptionMap: Record<string, (string | undefined)[][]> = {
      visoo: [[],[],[p.decisions?.[1]],[p.process?.[1]],[p.decisions?.[0]],[p.decisions?.[2]],[p.process?.[2]],[p.outcome]],
      'eufy-c15': [[p.decisions?.[0]],[p.decisions?.[1]],[p.decisions?.[2]],[p.decisions?.[2]],[p.decisions?.[2]],[],[p.outcome]],
      qinliy: [[p.intent],[p.decisions?.[0]],[p.decisions?.[2]],[p.decisions?.[1],p.outcome]],
      hyperpet: [[p.decisions?.[0]],[p.decisions?.[2]],[p.decisions?.[1]],[p.context]],
      'mova-fresh-20': [[p.sections?.[2]?.body],[p.sections?.[0]?.body],[p.sections?.[0]?.body],[p.sections?.[1]?.body,p.sections?.[0]?.body],[],[p.sections?.[2]?.body],[p.intent]],
    };
    (galleryPlans[p.id]??[]).forEach((group,i)=>addGallery(`gallery-${i}`,group,descriptionMap[p.id]?.[i]));
    if (p.id === 'eufy-c15') {
      const contextNote: EditorialNote = {eyebrow:zh?'使用场景':'Product in context',title:p.category,links:[{url:c15ProductSource,label:zh?'官方产品与辅助素材 / eufy':'Official product & supporting media / eufy'}]};
      chapters.push({id:'context-film',kind:'video',src:'/projects/c15/official-use.mp4',label:zh?'官方演示短片 / eufy · 约 5 秒':'Official demonstration / eufy · approx. 5 seconds',source:c15ProductSource,note:contextNote});
      addGallery('mowing-paths',{layout:'single',images:['/projects/c15/official-mowing-paths.webp'],label:['Mowing paths / eufy official visual','割草路径 / eufy 官方图像']},undefined,contextNote);
      addGallery('garden-context',{layout:'single',images:['/projects/c15/official-garden-context.webp'],label:['Garden context / eufy official visual','庭院场景 / eufy 官方图像']},undefined,contextNote);
      c15ProcessGallery.forEach((group,i)=>addGallery(`prototype-${i}`,group,[p.process?.[2]]));
    }
    if (p.video && p.id !== 'eufy-c15') chapters.push({id:'film',kind:'video',src:p.video,poster:p.cover,label:`${zh?'产品影片':'Product film'} / ${p.title}`,note:{eyebrow:zh?'产品影片':'Product film',paragraphs:[p.outcome??p.intent??p.context]}});
  }
  // VISOO keeps its existing concise ending. All other case notes retain their full original information.
  if (p.id !== 'visoo') {
    const c = p.id === 'moca' ? mocaCopy[language] : undefined;
    const sections: NonNullable<EditorialNote['sections']> = [];
    if (p.role) sections.push({title:zh?'设计职责':'Contribution',body:p.role});
    if (p.process?.length) sections.push({title:zh?'设计过程':'Development',items:p.process});
    if (p.decisions?.length) sections.push({title:zh?'设计判断':'Design decisions',items:p.decisions});
    if (p.sections) sections.push(...p.sections);
    if (p.sources) sections.push(...p.sources.map(source=>({title:source.title,body:`${source.sourceType} · ${source.publishedDate} · ${source.usageRole}`})));
    const links = [...(p.links??[]).map(link=>({url:link.url,label:zh?(link.labelZh??link.label):link.label})),...(p.sources??[]).map(s=>({url:s.url,label:`${s.title} · ${s.publishedDate}`}))];
    chapters.push({id:'sources',kind:'information',note:{eyebrow:zh?'项目信息':'Project information',title:p.title,paragraphs:c?[c.credits,c.sourceNote]:[`${p.year} / ${p.category}`,p.credits,p.note,p.outcome,...(!sections.length?[p.context,p.intent]:[])],sections,links:links.filter((link,i)=>links.findIndex(other=>other.url===link.url)===i)}});
  }
  return { hero, chapters };
}
