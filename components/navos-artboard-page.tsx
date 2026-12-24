'use client';
import { Opening } from './case-opening';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { Passage } from './passage';
import type { Navigate } from './reference-chrome';
import { EditorialVideo } from './editorial-video';
import './navos-artboard-page.css';

const A = '/projects/navos-fx20/pixso-editorial/assets/';
const filmSrc = '/projects/navos-fx20/navos-fx20-launch.mp4';

type TR = { cn: string; en: string };
const designers = [
  { cn: '潘柏元', en: 'Pan Boyuan' },
  { cn: '兀雨桐', en: 'Wu Yutong' },
  { cn: '袁永聪', en: 'Yuan Yongcong' },
  { cn: '谢梓洋', en: 'Xie Ziyang' },
];

const contributions = [
  { cn: '概念开发', en: 'Concept development' },
  { cn: '工业设计', en: 'Industrial design' },
  { cn: '用户体验', en: 'User experience' },
];

const images: { id: string; x: number; y: number; w: number; h?: number; src: string; alt: TR; eager?: boolean }[] = [
  { id: 'hero', x: -1, y: 0, w: 1458, h: 676, src: A + 'desktop-hero-hd.webp', alt: { cn: '暗色影棚中并排放置的 NAVOS 飞行摇杆与油门控制器', en: 'NAVOS flight stick and throttle side by side in a dark studio' }, eager: true },
  { id: '1551', x: 32, y: 1920, w: 685, h: 914, src: A + 'render-1551.webp', alt: { cn: '浅蓝背景前的油门控制器正面细节', en: 'Throttle controller detail against a pale blue background' } },
  { id: '1644', x: 725, y: 1920, w: 685, h: 914, src: A + 'render-1644.webp', alt: { cn: '暗色背景前的飞行摇杆产品渲染', en: 'Flight stick product render on a dark background' } },
  { id: 'research', x: 35, y: 2886, w: 1374, h: 773, src: A + 'research-board-hd.webp', alt: { cn: 'HOTAS 竞品定位与设计语言研究图', en: 'HOTAS competitive landscape and design language research board' } },
  { id: 'sketch', x: 39, y: 3859, w: 796, h: 448, src: A + 'sketch-board-hd.webp', alt: { cn: '摇杆与油门的多方向概念草图', en: 'Concept sketches exploring joystick and throttle directions' } },
  { id: 'concept', x: 614, y: 4321, w: 795, h: 448, src: A + 'concept-board-hd.webp', alt: { cn: '驾驶舱参考与深化后的产品草图', en: 'Cockpit references and refined product sketches' } },
  { id: 'clay', x: 31, y: 4837, w: 1378, h: 411, src: A + 'clay-board-hd.webp', alt: { cn: '油门体块、摇杆造型与手工原型过程记录', en: 'Throttle volumes, joystick form studies and handmade prototypes' } },
  { id: 'clipboard', x: 31, y: 5236, w: 574, h: 323, src: A + 'generated-black-hd.webp', alt: { cn: '握持与操作测试的暗色过程照片', en: 'Dark process photographs from grip and operation tests' } },
  { id: 'generated', x: 835, y: 5236, w: 574, h: 323, src: A + 'generated-white-hd.webp', alt: { cn: '摇杆操作姿态的白底研究图', en: 'Joystick operation studies on a light background' } },
  { id: '1562', x: 35, y: 5720, w: 565, h: 753, src: A + 'render-1562.webp', alt: { cn: '暗色渐变背景前的飞行摇杆完整渲染', en: 'Full flight stick render against a dark gradient' } },
  { id: '1576', x: 618, y: 5720, w: 341, h: 455, src: A + 'render-1576.webp', alt: { cn: '飞行摇杆握把与红色扳机的近景渲染', en: 'Close-up of the flight stick grip and red trigger' } },
  { id: '1553', x: 35, y: 7146, w: 460, h: 614, src: A + 'render-1553.webp', alt: { cn: '浅色背景前的油门控制器斜侧面渲染', en: 'Three-quarter throttle render on a pale background' } },
  { id: '1585', x: 768, y: 7146, w: 641, h: 857, src: A + 'render-1585.webp', alt: { cn: '油门控制器顶部旋钮、拨键与红色按钮特写', en: 'Close-up of throttle dials, switches and red button' } },
  { id: '1612', x: 35, y: 8659, w: 565, h: 605, src: A + 'render-1612.webp', alt: { cn: '暗色渐变背景中的飞行摇杆侧面造型', en: 'Flight stick profile against a dark gradient' } },
  { id: '1561', x: 35, y: 9285, w: 563, h: 751, src: A + 'render-1561.webp', alt: { cn: '从正上方观察的油门底座控制区渲染', en: 'Top-down render of the throttle base control surface' } },
  { id: '8867', x: 524, y: 10391, w: 574, h: 784, src: A + 'photo-8867.webp', alt: { cn: '双手操作摇杆与油门的真实使用场景', en: 'Hands operating the flight stick and throttle in use' } },
  { id: '8852', x: 1114, y: 10391, w: 296, h: 409, src: A + 'photo-8852.webp', alt: { cn: '手持摇杆的侧面使用姿态', en: 'Side view of a hand holding the flight stick' } },
  { id: '8851', x: 1114, y: 10808, w: 294, h: 368, src: A + 'photo-8851.webp', alt: { cn: '手握油门控制器的手部操作特写', en: 'Close-up of a hand operating the throttle' } },
  { id: '8904', x: 334, y: 11453, w: 732, h: 809, src: A + 'photo-8904.webp', alt: { cn: 'NAVOS FX20 原型机与灰白外观样件的工作台记录', en: 'NAVOS FX20 prototypes and grey and white appearance samples on a workbench' } },
  { id: 'closing', x: -18, y: 12677, w: 1458, h: 816, src: A + 'closing-render-hd.webp', alt: { cn: '暗色背景下 NAVOS 飞行摇杆与油门的收尾渲染', en: 'Closing render of the NAVOS flight stick and throttle on black' } },
];

const mobileImages: { id: string; x: number; y: number; w: number; h: number; src: string; alt: TR; eager?: boolean }[] = [
  { id: 'hero', x: 0, y: 0, w: 390, h: 462, src: A + 'mobile-hero.webp', alt: { cn: '暗色影棚中并排放置的 NAVOS 飞行摇杆与油门控制器', en: 'NAVOS flight stick and throttle side by side in a dark studio' }, eager: true },
  { id: '1551', x: 19, y: 1248, w: 174, h: 233, src: A + 'render-1551.webp', alt: { cn: '浅蓝背景前的油门控制器正面细节', en: 'Throttle controller detail against a pale blue background' } },
  { id: '1644', x: 196, y: 1248, w: 174, h: 233, src: A + 'render-1644.webp', alt: { cn: '暗色背景前的飞行摇杆产品渲染', en: 'Flight stick product render on a dark background' } },
  { id: 'research', x: 18, y: 1575, w: 352, h: 198, src: A + 'research-board-hd.webp', alt: { cn: 'HOTAS 竞品定位与设计语言研究图', en: 'HOTAS competitive landscape and design language research board' } },
  { id: 'sketch', x: 19, y: 2007, w: 354, h: 199, src: A + 'sketch-board-hd.webp', alt: { cn: '摇杆与油门的多方向概念草图', en: 'Concept sketches exploring joystick and throttle directions' } },
  { id: 'concept', x: 18, y: 2240, w: 352, h: 198, src: A + 'concept-board-hd.webp', alt: { cn: '驾驶舱参考与深化后的产品草图', en: 'Cockpit references and refined product sketches' } },
  { id: 'clay', x: 19, y: 2521, w: 352, h: 105, src: A + 'clay-board-hd.webp', alt: { cn: '油门体块、摇杆造型与手工原型过程记录', en: 'Throttle volumes, joystick form studies and handmade prototypes' } },
  { id: 'clipboard', x: 19, y: 2623, w: 352, h: 198, src: A + 'generated-black-hd.webp', alt: { cn: '握持与操作测试过程照片', en: 'Process photographs from grip and operation tests' } },
  { id: 'generated', x: 19, y: 2820, w: 351, h: 198, src: A + 'generated-white-hd.webp', alt: { cn: '摇杆操作姿态研究图', en: 'Joystick operation studies' } },
  { id: '1562', x: 19, y: 3178, w: 352, h: 469, src: A + 'render-1562.webp', alt: { cn: '暗色渐变背景前的飞行摇杆完整渲染', en: 'Full flight stick render against a dark gradient' } },
  { id: '1576', x: 18, y: 3654, w: 206, h: 274, src: A + 'render-1576.webp', alt: { cn: '飞行摇杆握把与红色扳机的近景渲染', en: 'Close-up of the flight stick grip and red trigger' } },
  { id: '1585', x: 20, y: 4069, w: 350, h: 467, src: A + 'render-1585.webp', alt: { cn: '油门控制器顶部旋钮、拨键与红色按钮特写', en: 'Close-up of throttle dials, switches and red button' } },
  { id: '1553', x: 20, y: 4577, w: 204, h: 272, src: A + 'render-1553.webp', alt: { cn: '浅色背景前的油门控制器斜侧面渲染', en: 'Three-quarter throttle render on a pale background' } },
  { id: '1612', x: 21, y: 5024, w: 349, h: 373, src: A + 'render-1612.webp', alt: { cn: '暗色渐变背景中的飞行摇杆侧面造型', en: 'Flight stick profile against a dark gradient' } },
  { id: '1561', x: 21, y: 5410, w: 348, h: 464, src: A + 'render-1561.webp', alt: { cn: '从正上方观察的油门底座控制区渲染', en: 'Top-down render of the throttle base control surface' } },
  { id: '8867', x: 20, y: 6006, w: 226, h: 310, src: A + 'photo-8867.webp', alt: { cn: '双手操作摇杆与油门的真实使用场景', en: 'Hands operating the flight stick and throttle in use' } },
  { id: '8852', x: 253, y: 6006, w: 117, h: 162, src: A + 'photo-8852.webp', alt: { cn: '手持摇杆的侧面使用姿态', en: 'Side view of a hand holding the flight stick' } },
  { id: '8851', x: 253, y: 6170, w: 116, h: 146, src: A + 'photo-8851.webp', alt: { cn: '手握油门控制器的手部操作特写', en: 'Close-up of a hand operating the throttle' } },
  { id: '8904', x: 20, y: 6333, w: 350, h: 386, src: A + 'photo-8904.webp', alt: { cn: 'NAVOS FX20 原型机与灰白外观样件的工作台记录', en: 'NAVOS FX20 prototypes and appearance samples on a workbench' } },
  { id: '1645', x: -12, y: 7127, w: 424, h: 490, src: A + 'render-1645.webp', alt: { cn: '暗色背景下油门握把局部特写渲染', en: 'Close-up throttle grip render on a dark background' } },
];

export function NavosArtboardPage({ language }: { project: Project; language: Language; go: Navigate }) {
  const zh = language === 'zh';
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const stage = page.current?.closest('.reference-stage');
    const marks = page.current?.querySelectorAll('[data-view="hero"], [data-view="closing"], [data-view="1645"]');
    if (!stage || !marks) return;
    const syncHeader = () => stage.toggleAttribute('data-navos-dark-header', [...marks].some(mark => {
      const { top, bottom } = mark.getBoundingClientRect();
      return top < 28 && bottom > 36;
    }));
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader);
    return () => {
      window.removeEventListener('scroll', syncHeader);
      window.removeEventListener('resize', syncHeader);
      stage.removeAttribute('data-navos-dark-header');
    };
  }, []);
  const mobile = useSyncExternalStore(subscribe,()=>matchMedia(query).matches,()=>false);
  const W=mobile?390:1440;
  function group(...ids:string[]){
    const list=(mobile?mobileImages:images).filter(im=>ids.includes(im.id));
    const top=Math.min(...list.map(im=>im.y));
    const height=Math.max(...list.map(im=>im.y+im.h!))-top;
    return <div className="plate-group" style={{aspectRatio: W+'/'+height}}>
      {list.map(im=>{
        const src=withBasePath(im.src);
        const style={left:im.x/W*100+'%',top:(im.y-top)/height*100+'%',width:im.w/W*100+'%',height:im.h!/height*100+'%'};
        const picture=<img className="nvxa-img" data-view={im.id} src={src} alt={zh?im.alt.cn:im.alt.en}
          loading={im.eager?'eager':'lazy'} decoding="async"/>;
        return ['research','sketch','concept'].includes(im.id)?
          <a key={im.id} href={src} style={style} target="_blank" rel="noreferrer">{picture}</a>:
          <div key={im.id} style={style}>{picture}</div>
      })}
    </div>
  }
  const local=(v:TR)=>zh?v.cn:v.en;
  return <main ref={page} id="main" className="visoo-page nvxa-page flow-story" lang={zh?'zh-CN':'en'} tabIndex={-1}>
    <Opening hero={group('hero')} title="NAVOS FX20" lead={zh?'为桌面飞行模拟，重新设计双手的操控体验。':'A new feel for desktop flight simulation.'} language={language} section="4.1" status={zh?'2026 年量产':'Production began in 2026'}
      facts={[[zh?'客户':'Client',zh?'莱仕达':'PXN'],[zh?'年份':'Year','2023–2024'],[zh?'设计师':'Designers',...designers.map(local)],[zh?'贡献':'Contribution',...contributions.map(local)]]}/>
    <div className="editorial-video-frame flight-film">
      <EditorialVideo src={withBasePath(filmSrc)} poster={withBasePath('/projects/navos-fx20/launch-poster.webp')}
        width={1280} height={720} zh={zh} label="PXN NAVOS FX20"/>
    </div>
    {group('1551','1644')}
    {group('research')}
    <Passage id="4.2" language={language}/>
    {group('sketch','concept')}
    <Passage id="4.3" language={language}/>
    <Passage id="4.4" language={language}/>
    {group('clay','clipboard','generated')}
    <Passage id="4.5" language={language}/>
    <section className="flow-side stick">{group('1562','1576')}<Passage id="4.6" language={language}/></section>
    {group('1553','1585')}
    <Passage id="4.7" language={language}/>
    <section className="flow-side profile">{group('1612','1561')}<Passage id="4.8" language={language}/></section>
    <section className="flow-side real">{group('8867','8852','8851')}<p>{zh?'摇杆与油门控制器的联合握持测试。':'Joint grip tests with the flight stick and throttle.'}</p></section>
    {group('8904')}
    <Passage id="4.10" language={language}/>
    {group(mobile?'1645':'closing')}
  </main>
}
const query='(max-width: 760px)';
function subscribe(update:()=>void){
  const m=matchMedia(query);
  m.addEventListener('change',update);
  return ()=>m.removeEventListener('change',update);
}
