import type { Project } from './projects';
import type { Language } from './project-translations';
import { caseEditorial, type EditorialChapter, type EditorialNote } from './case-editorial';
import { caseMediaLayout } from './case-media-layout';
import type { GalleryGroup } from './project-layouts';

export type ArtDirection = {
  fit: 'cover' | 'contain'; position: string;
  mobileFit: 'cover' | 'contain'; mobilePosition: string;
};
export type CaseSlide = {
  id: string; note: EditorialNote; group: GalleryGroup;
  frames: ArtDirection[]; columns: string; mobileColumns: string;
  mobileRatio: number; film?: string;
};

// Presentation copies only: originals remain available in the full-image dialog.
// Main renders fill their frame. Original diagrams remain in the uncropped appendix.
const focal: Record<string, Partial<Pick<ArtDirection,'position'|'mobilePosition'>>> = {
  '/projects/visoo/visoo-hero.webp': {position:'50% 54%',mobilePosition:'50% 56%'},
  '/projects/visoo/visoo-01.webp': {position:'53% 39%',mobilePosition:'53% 36%'},
  '/projects/visoo/visoo-06.webp': {position:'57% 53%',mobilePosition:'55% 51%'},
  '/projects/visoo/visoo-09.webp': {position:'50% 62%',mobilePosition:'50% 62%'},
  '/projects/c15/c15-02.webp': {position:'50% 64%',mobilePosition:'50% 65%'},
  '/projects/racing-x.webp': {position:'50% 75%',mobilePosition:'50% 74%'},
  '/projects/hyperpet/hyperpet-01.webp': {position:'50% 66%',mobilePosition:'50% 67%'},
  '/projects/hyperpet/hyperpet-08.webp': {position:'50% 68%',mobilePosition:'50% 68%'},
  '/projects/hyperpet/hyperpet-09.webp': {position:'50% 82%',mobilePosition:'50% 82%'},
  '/projects/mova-vision.webp': {position:'52% 51%',mobilePosition:'52% 48%'},
  '/projects/mova-01-neo-toothbrush.png': {position:'50% 10%',mobilePosition:'50% 10%'},
  '/projects/mova-vision-detail.jpg': {position:'52% 46%',mobilePosition:'54% 42%'},
  '/projects/moca/moca-01.webp': {mobilePosition:'50% 50%'},
  '/projects/moca/moca-06.webp': {position:'52% 44%',mobilePosition:'53% 42%'},
  '/projects/moca/moca-07.jpg': {position:'53% 45%',mobilePosition:'52% 42%'},
  '/projects/moca/moca-11.jpg': {position:'50% 54%',mobilePosition:'50% 52%'},
  '/projects/moca/moca-10.webp': {position:'50% 0%',mobilePosition:'50% 0%'},
  '/projects/moca/moca-home-cover.png': {position:'62% 50%',mobilePosition:'60% 50%'},
};

export function caseStoryboard(p: Project, language: Language) {
  const zh=language==='zh',l=zh?1:0;
  const editorial=caseEditorial(p,language);
  const slides:CaseSlide[]=[];
  const appendix:EditorialChapter[]=[];
  const add=(id:string,group:GalleryGroup,note:EditorialNote,film?:string)=>{
    const layout=caseMediaLayout(p.id,id,group);
    const frames=group.images.map((src,i)=>{
      const prior=layout.frames[i];
      return {position:prior.position,mobilePosition:prior.position,...focal[src],fit:'cover',mobileFit:'cover'} as ArtDirection;
    });
    const count=group.images.length;
    const editedNote={...note,title:note.title??group.title?.[l]??group.label[l],paragraphs:note.paragraphs?.filter(Boolean).slice(0,2)};
    const ratioFor=()=>p.id==='moca'?.85:p.id==='mova-fresh-20'?.8:p.id==='eufy-c15'?1.35:1.12;
    const imageNote=(src:string):EditorialNote=>{
      if(p.id!=='moca')return editedNote;
      if(src.endsWith('moca-07.jpg'))return {eyebrow:zh?'数字人体渲染':'Digital body rendering',title:zh?'节点与身体的位置关系。':'Placing nodes around the body.',paragraphs:[zh?'数字人体渲染呈现传感节点与身体部位之间的布置关系。此图不代表实测动作捕捉结果。':'This digital body rendering explores the placement of sensor nodes around the body. It is a design visualization, not a measured motion capture result.']};
      if(src.endsWith('moca-11.jpg'))return {eyebrow:zh?'服装连接界面':'Garment attachment',title:zh?'连接服装与可拆节点。':'Connecting garment and module.',paragraphs:[zh?'快拆夹与服装上的硅胶底座衔接，形成清晰的安装关系。点位标记帮助识别每个模块的固定位置。':'A quick-release clip meets the suit’s silicone base. Position markers help identify where each detachable module belongs.'],links:editedNote.links};
      if(src.includes('wearable-motion-concept'))return {eyebrow:zh?'运动场景 · 概念视觉':'Motion context · concept visualization',title:zh?'从身体动作到应用语境。':'From movement to application.',paragraphs:[zh?'这张概念视觉将动捕服置于人与机器人协同运动的场景中，用于说明应用语境，并非实测演示。':'This concept visual places the suit in a shared human and robot movement scenario. It illustrates an application context rather than a recorded performance.']};
      return editedNote;
    };
    if(count>1){
      group.images.forEach((src,i)=>slides.push({id:`${id}-${i}`,group:{...group,layout:'single',images:[src]},note:imageNote(src),frames:[frames[i]],columns:'1fr',mobileColumns:'1fr',mobileRatio:ratioFor()}));
      return;
    }
    slides.push({id,group,note:imageNote(group.images[0]),frames,
      columns:count===3?'repeat(3,minmax(0,1fr))':count===2?'repeat(2,minmax(0,1fr))':'1fr',
      mobileColumns:'1fr',mobileRatio:ratioFor(),film});
  };
  const cover = p.id==='visoo'?'/projects/visoo/visoo-02.webp':p.id==='moca'?p.cover:p.caseHero??p.cover;
  const heroFilm = p.id === 'visoo' || p.id === 'eufy-c15' ? p.video : undefined;
  add('hero',{layout:'single',images:[cover],label:[p.title,p.title]},editorial.hero,heroFilm);
  for(const chapter of editorial.chapters){
    if(chapter.kind!=='gallery'){appendix.push(chapter);continue;}
    const supplementary=p.id==='visoo'&&['gallery-0','gallery-1'].includes(chapter.id)
      ||p.id==='eufy-c15'&&['mowing-paths','garden-context','prototype-0'].includes(chapter.id)
      ||p.id==='moca'&&['attachment-0','application-0'].includes(chapter.id);
    if(supplementary){appendix.push(chapter);continue;}
    const group = p.id==='visoo'&&chapter.id==='gallery-7'?{...chapter.group,images:[p.cover]}:chapter.group;
    add(chapter.id,group,chapter.note);
    // Module family is introduced by its own full-width render, after the garment.
    if(p.id==='moca'&&chapter.id==='wearable-2')add('sensor-introduction',{layout:'single',images:['/projects/moca/moca-01.webp'],label:['Sensor form','传感器形态']}, {
      eyebrow:zh?'传感器形态':'Sensor form',title:zh?'穿戴之外，独立的硬件语言。':'A hardware identity of its own.',
      paragraphs:[zh?'圆角壳体、斜向纹理与顶部状态灯，将一组可拆节点组织为统一的产品家族。':'Rounded housings, diagonal texture and a top status light give the detachable nodes a consistent family identity.']});
  }
  if(p.id==='moca'){
    // Supporting footage has a distinct job; avoid repeating the application copy.
    for(const chapter of appendix){
      if(chapter.id==='motion-demos')chapter.note={eyebrow:zh?'实际演示':'Recorded demonstrations',paragraphs:[zh?'穿戴动作与数字角色同步，以及机器人运动实拍。来自上观新闻报道。':'Recorded suit-to-character synchronization and robot movement, from Shangguan News coverage.'],links:chapter.note.links};
      if(chapter.id==='assembly-film')chapter.note={eyebrow:zh?'节点安装':'Module attachment',paragraphs:[zh?'官方短片展示传感器与服装固定底座的安装关系。':'The official clip shows how the sensor meets its mounting base on the garment.'],links:chapter.note.links};
    }
    const caseOpening=slides.findIndex(s=>s.id==='system-0-1');
    if(caseOpening>=0&&slides.some(s=>s.id==='charging-0-0')){
      const [caseSlide]=slides.splice(caseOpening,1);
      const chargingIndex=slides.findIndex(s=>s.id==='charging-0-0');
      slides.splice(chargingIndex,0,{...caseSlide,note:slides[chargingIndex].note});
    }
  }
  if(p.id==='eufy-c15'){
    const research: [string,string,string,string][] = [
      ['style-research','c15-research-01.webp','Style research matrix','造型研究矩阵'],
      ['visual-language','c15-research-02.webp','Moodboard and visual language','情绪板与视觉语言'],
      ['competitive-analysis','c15-research-03.png','Competitive analysis','竞品分析'],
      ['design-exploration','c15-sketch-exploration-dark.webp','Form exploration','形态探索'],
      ['modeling-constraints','c15-research-04.png','Modeling constraints','建模约束研究'],
      ['final-side-profile','c15-02.webp','Complete product / side profile','完整产品 / 侧向轮廓'],
    ];
    appendix.unshift(...research.map(([id, file, en, cn]): EditorialChapter => ({
      id, kind:'gallery', group:{layout:'single',images:['/projects/c15/'+file],label:[en,cn]},
      note:{eyebrow:zh?cn:en},
    })));
  }
  return {slides,appendix,hero:editorial.hero};
}
