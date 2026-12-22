'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { follow, type Navigate } from './reference-chrome';
import { EditorialVideo } from './editorial-video';
import './navos-artboard-page.css';

const A = '/projects/navos-fx20/pixso-editorial/assets/';
const filmSrc = '/projects/navos-fx20/navos-fx20-launch.mp4';

function atlas(W: number, H: number, x: number, y: number, w: number, h?: number): CSSProperties {
  return { position: 'absolute', left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, ...(h === undefined ? {} : { height: `${(h / H) * 100}%` }) };
}
function px(W: number, n: number) { return `calc(100cqw * ${n / W})`; }

type TR = { cn: string; en: string };
const T = {
  title: { cn: 'NAVOS FX20', en: 'NAVOS FX20' },
  tagline: { cn: '为桌面飞行模拟，重新设计双手的操控体验。', en: 'A new feel for desktop flight simulation.' },
  intro: { cn: "这套莱仕达桌面飞行模拟控制系统由飞行摇杆和油门控制器组成，分别由左右手操作。", en: "This desktop flight simulation system for PXN pairs a flight stick and a separate throttle for two-handed operation." },
  research: { cn: "竞品调研和客户沟通把方向收敛到初次接触飞行模拟的玩家。造型探索时，我弱化了传统飞控设备的军工感，让它更接近日常桌面上的电竞外设。", en: "Competitor research and conversations with PXN helped us focus the design on people new to flight simulation. I softened the military look of conventional controls and drew on the forms of desktop gaming peripherals." },
  ergonomics: {
    cn: '由于飞行模拟涉及大量功能的双手协同操作，按键的可触达性与握持舒适度成为设计重点。在过程中我通过反复打板和实际握持测试，不断调整手柄形态及按键位置。',
    en: 'Flight simulation requires two-handed coordination across many controls, so button reach and grip comfort were central. Hands-on mock-ups and grip tests repeatedly refined the grip shape and button layout.',
  },
  stick: { cn: "我通过底座的轮廓和细节处理减轻摇杆的军工感，握把仍保留明确的操控方向。", en: "I softened the military character through the contours and details of the base while keeping the grip's directionality clear." },
  throttle: { cn: "油门控制器采用饱满的体块、连续曲面和少量亮色点缀。", en: "The throttle uses fuller volumes, continuous surfaces and a few bright accents." },
  renders: { cn: '渲染展示', en: 'RENDERED STUDIES' },
  reality: { cn: '从设计到现实', en: 'FROM DESIGN TO REALITY' },
  realityBody: { cn: "我们用实体样机一起测试摇杆与油门，检查双手握持时能否顺手触达各个控件。", en: "We tested the stick and throttle together on physical prototypes to check which controls people could reach with both hands in position." },
  client: { cn: '客户', en: 'CLIENT' }, clientV: { cn: '莱仕达', en: 'PXN' },
  year: { cn: '年份', en: 'YEAR' }, yearV: { cn: '2024', en: '2024' },
  designers: { cn: '设计师', en: 'DESIGNERS' },
  contribution: { cn: '贡献', en: 'CONTRIBUTION' },
  credit: { cn: '于所思完成的设计。', en: 'Designed at SUOSI.' },
} satisfies Record<string, TR>;
type Key = keyof typeof T;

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

function Facts({ W, H, zh, mobile = false }: { W: number; H: number; zh: boolean; mobile?: boolean }) {
  const entries = [
    { label: T.client, values: [T.clientV], x: 330, mobileY: 754 },
    { label: T.year, values: [T.yearV], x: 579, mobileY: 823 },
    { label: T.designers, values: designers, x: 798, mobileY: 869 },
    { label: T.contribution, values: contributions, x: 1047, mobileY: 949 },
  ];
  const loc = (text: TR) => zh ? text.cn : text.en;

  return <dl className={`nvxa-facts nvxa-facts-${mobile ? 'm' : 'd'}`}>
    {entries.map(({ label, values, x, mobileY }) => <div key={label.en} style={atlas(W, H, mobile ? 21 : x, mobile ? mobileY : 962, mobile ? 348 : 200)}>
      <dt>{loc(label)}</dt>
      <dd>{values.map(value => <span key={value.en}>{loc(value)}</span>)}</dd>
    </div>)}
  </dl>;
}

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

function Image({ id, x, y, w, h, src, alt, eager, W, H, zh }: { id: string; x: number; y: number; w: number; h?: number; src: string; alt: TR; eager?: boolean; W: number; H: number; zh: boolean }) {
  return <img className="nvxa-img" data-view={id}
    style={atlas(W, H, x, y, w, h)} src={withBasePath(src)} alt={zh ? alt.cn : alt.en} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined}/>;
}
function Txt({ x, y, w, W, H, size, line, color, weight = 400, children, className = '' }: { x: number; y: number; w: number; W: number; H: number; size: number; line: number; color?: string; weight?: number; children: React.ReactNode; className?: string }) {
  return <div className={'nvxa-txt ' + className} style={{ ...atlas(W, H, x, y, w), fontSize: px(W, size), lineHeight: px(W, line), color: color ?? '#000', fontWeight: weight }}>{children}</div>;
}
function Film({ x, y, w, h, W, H, zh }: { x: number; y: number; w: number; h: number; W: number; H: number; zh: boolean }) {
  return <div className="nvxa-film editorial-video-frame" style={atlas(W, H, x, y, w, h)}>
    <EditorialVideo src={withBasePath(filmSrc)} poster={withBasePath('/projects/navos-fx20/launch-poster.webp')}
      width={1280} height={720} zh={zh}
      label={zh ? 'PXN NAVOS FX20 飞行模拟系列上市影片' : 'PXN NAVOS FX20 flight simulation series launch film'}/>
  </div>;
}

function Desktop({ zh }: { zh: boolean }) {
  const W = 1440, H = 13483; const t = (k: Key) => zh ? T[k].cn : T[k].en;
  return <div className={`nvxa-canvas nvxa-desk${zh ? '' : ' nvxa-en'}`} lang={zh ? 'zh-CN' : 'en'}>
    <div className="nvxa-bg" style={atlas(W, H, -181, 0, 1796, 676)}/>
    <div className="nvxa-black" style={atlas(W, H, 36, 5241, 848, 318)}/>
    {images.map(im => <Image key={im.id} {...im} W={W} H={H} zh={zh}/>)}
    <Txt W={W} H={H} x={330} y={734} w={280} size={25} line={28} weight={900}>{t('title')}</Txt>
    <Txt W={W} H={H} x={710} y={737} w={381} size={16} line={20} weight={500}>{t('tagline')}</Txt>
    <Txt W={W} H={H} x={710} y={777} w={381} size={10} line={20} color="#646867" className="nvxa-body">{t('intro')}</Txt>
    <Facts W={W} H={H} zh={zh}/>
    <Txt W={W} H={H} x={570} y={1078} w={280} size={10} line={15} color="#646867" className="nvxa-body nvxa-credit">{t('credit')}</Txt>
    <Film W={W} H={H} x={36} y={1117} w={1375} h={774} zh={zh}/>
    <Txt W={W} H={H} x={387} y={3680} w={629} size={14} line={23} color="#646867" className="nvxa-body">{t('research')}</Txt>
    <Txt W={W} H={H} x={206} y={5580} w={988} size={14} line={20} color="#646867" className="nvxa-body">{t('ergonomics')}</Txt>
    <Txt W={W} H={H} x={1091} y={6417} w={296} size={14} line={23} color="#646867" className="nvxa-body">{t('stick')}</Txt>
    <Txt W={W} H={H} x={35} y={7943} w={460} size={14} line={23} color="#646867" className="nvxa-body">{t('throttle')}</Txt>
    <Txt W={W} H={H} x={36} y={10726} w={237} size={14} line={23} color="#000" weight={700}>{t('reality')}</Txt>
    <Txt W={W} H={H} x={36} y={10762} w={237} size={12} line={23} color="#646867" className="nvxa-body">{t('realityBody')}</Txt>
  </div>;
}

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

function Mobile({ zh }: { zh: boolean }) {
  const W = 390, H = 7387; const t = (k: Key) => zh ? T[k].cn : T[k].en;
  return <div className={`nvxa-canvas nvxa-mob${zh ? '' : ' nvxa-en'}`} lang={zh ? 'zh-CN' : 'en'}>
    {mobileImages.map(im => <Image key={im.id} {...im} W={W} H={H} zh={zh}/>)}
    <Txt W={W} H={H} x={18} y={531} w={320} size={16} line={28} weight={900}>{t('title')}</Txt>
    <Txt W={W} H={H} x={21} y={594} w={351} size={13} line={20} weight={500}>{t('tagline')}</Txt>
    <Txt W={W} H={H} x={21} y={634} w={351} size={13} line={21} color="#646867" className="nvxa-body">{t('intro')}</Txt>
    <Facts W={W} H={H} zh={zh} mobile/>
    <Film W={W} H={H} x={19} y={1036} w={351} h={198} zh={zh}/>
    <Txt W={W} H={H} x={51} y={1811} w={287} size={12} line={23} color="#646867" className="nvxa-body">{t('research')}</Txt>
    <Txt W={W} H={H} x={61} y={3045} w={269} size={12} line={16} color="#646867" className="nvxa-body nvxa-ergonomics">{t('ergonomics')}</Txt>
    <Txt W={W} H={H} x={21} y={3145} w={237} size={14} line={23} weight={700}>{t('renders')}</Txt>
    <Txt W={W} H={H} x={45} y={3960} w={296} size={12} line={23} color="#646867" className="nvxa-body">{t('stick')}</Txt>
    <Txt W={W} H={H} x={21} y={4896} w={322} size={12} line={23} color="#646867" className="nvxa-body">{t('throttle')}</Txt>
    <Txt W={W} H={H} x={21} y={5979} w={237} size={14} line={23} weight={700}>{t('reality')}</Txt>
    <Txt W={W} H={H} x={49} y={6822} w={294} size={12} line={23} color="#666" className="nvxa-body">{t('realityBody')}</Txt>
  </div>;
}

/** Rebuilt from live Pixso layers: desktop 29:11 (1440×13483) and mobile 29:97 (390×7387).
 *  Raster compositions come from the user's original renders; text stays live and bilingual. */
export function NavosArtboardPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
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
  return <main ref={page} id="main" className="visoo-page nvxa-page" aria-label={project.title} tabIndex={-1}>
    <h1 className="nvxa-sr-only">{project.title}</h1>
    <div className="nvxa-desktop"><Desktop zh={zh}/></div>
    <div className="nvxa-mobile"><Mobile zh={zh}/></div>
    <a className="visoo-next-link" href={withBasePath('/project/moca')} onClick={event => follow(event, '/project/moca', go)}>{zh ? '下一个项目 · DAISCH MOCA' : 'Next project · DAISCH MOCA'}</a>
  </main>;
}
