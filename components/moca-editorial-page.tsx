'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import { mocaDesignSource, mocaNewsSource, mocaProductSource } from '@/lib/case-editorial';
import { mocaCopy } from '@/lib/moca-editorial-copy';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { follow, type Navigate } from './reference-chrome';
import { EditorialVideo } from './editorial-video';
import './moca-editorial-page.css';

const asset = (name: string) => withBasePath('/projects/moca/' + name);

const images = {
  workstation: [3840, 2160, '动作捕捉工作站与整套设备', 'Motion capture workstation and equipment'],
  studies: [2571, 1752, '动捕服分色方案与机械外骨骼灵感参考', 'Suit panel studies and exoskeleton references'],
  suit: [1440, 2239, '动捕服正面、背面及侧面', 'Front, back and side views of the suit'],
  strap: [900, 1203, '绑带与传感器固定样件', 'Strap and sensor mount samples'],
  pattern: [900, 1203, '分片缝制的动捕服样衣', 'Cut and sewn suit prototype'],
  back: [1200, 898, '背部点位与样衣试穿', 'Fitting the prototype and checking back sensor positions'],
  mount: [1536, 2050, '传感器与硅胶底座正面', 'Front view of the sensor and silicone base'],
  release: [1536, 2050, '传感器与快拆夹分离', 'Sensor detached from the quick-release clip'],
  kit: [2400, 3201, '充电收纳盒内的传感器与天线', 'Sensors and antenna in the charging case'],
  closed: [1800, 2401, '闭合的充电盒', 'Closed charging case'],
  open: [1800, 2401, '打开的充电盒与传感器排列', 'Open case showing the sensor layout'],
  sensors: [3840, 2160, '带斜纹表面的 DAISCH 惯性传感器', 'DAISCH inertial sensors with diagonal grip texture'],
} as const;

export function MocaEditorialPage({ project, language, go }: {
  project: Project; language: Language; go: Navigate;
}) {
  const root = useRef<HTMLElement>(null);
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const title = siteText(language, 'project.moca.title', project.title);
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  const facts = [
    [t('客户', 'Client'), t('概念设计', 'Concept design')],
    [t('年份', 'Year'), '2025–2026'],
    [t('设计师', 'Designers'), t('潘柏元\n袁永聪\n谢梓洋', 'Boyuan Pan\nYongcong Yuan\nZiyang Xie')],
    [t('贡献', 'Contribution'), t('概念开发\n工业设计\n用户体验\n制造量产', 'Concept development\nIndustrial design\nUser experience\nProduction')],
  ];

  useEffect(() => {
    const stage = root.current?.closest('.reference-stage');
    const cover = root.current?.querySelector('.moca-cover');
    if (!stage || !cover) return;
    const sync = () => stage.toggleAttribute('data-moca-cover', cover.getBoundingClientRect().bottom > 48);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      stage.removeAttribute('data-moca-cover');
    };
  }, []);

  function plate(name: keyof typeof images, className = '') {
    const [width, height, cn, en] = images[name];
    const hero = name === 'workstation';
    return <img className={`visoo-image ${className}`} src={asset('pixso/' + name + '.webp')}
      width={width} height={height} alt={t(cn, en)} decoding="async"
      loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'}/>;
  }

  function demo(name: string, alt: string) {
    return <picture className="visoo-image">
      <source media="(prefers-reduced-motion: reduce)" srcSet={asset(name + '-poster.webp')}/>
      <img src={asset(name + '.gif')} width={426} height={240} loading="lazy" alt={alt}/>
    </picture>;
  }

  return <main id="main" ref={root} className="visoo-page moca-page" aria-labelledby="moca-title" tabIndex={-1}>
    <div className="visoo-artboard">
      <header className="moca-cover">{plate('workstation')}</header>
      <section className="moca-intro">
        <h1 id="moca-title"><a href={mocaDesignSource} target="_blank" rel="noreferrer">{title}</a></h1>
        <div>
          <h2 className="visoo-artboard-copy">{t('面向具身智能的可穿戴交互硬件', 'Wearable interfaces for embodied AI')}</h2>
          <p className="visoo-artboard-copy">{t(
            '戴世作为长期服务于汽车与工业领域的传感器企业，希望将惯性传感技术拓展到具身智能场景，用于机器人遥操作与人体动作数据采集。基于这一目标，我们与团队合作设计了一套包含传感器、穿戴服装与固定结构在内的可穿戴动捕系统。',
            'DAISCH has long developed sensors for automotive and industrial applications. To extend its inertial sensing technology to robot teleoperation and human motion data collection, we worked with the team to design a wearable capture system comprising sensors, a suit and mounting hardware.'
          )}</p>
          <p className="visoo-artboard-copy">{t(
            '在满足工程约束的前提下，我们希望尽可能降低传感器的物理存在感。通过服装分色与结构设计，我们将传感器布局转化为机械外骨骼式的视觉语言，让设备既融入人体动作，又传达面向机器人行业的专业属性，实现穿戴体验与技术表达之间的平衡。',
            'Within the engineering constraints, we wanted wearers to feel the sensors as little as possible. The suit’s colour blocking and panel seams trace the sensor layout like a mechanical exoskeleton, allowing the suit to move with the body while expressing its connection to robotics.'
          )}</p>
        </div>
        <dl className="visoo-mobile-details moca-facts">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="visoo-artboard-copy moca-credit">{t('于所思完成的设计。', 'Designed at SUOSI.')}</p>
      </section>

      <div className="moca-spread">
        <a className="moca-demos" href={mocaNewsSource} target="_blank" rel="noreferrer">
          {demo('wearable-demo', t('真人穿戴演示 · 上观新闻', 'Motion capture demonstration · Shangguan News'))}
          {demo('digital-motion', t('数字模型同步动作', 'The corresponding movement of the digital model'))}
        </a>
        <figure className="moca-studies">
          <div className="moca-drawings">{plate('studies')}</div>
          <div className="moca-inspiration" aria-hidden="true">{plate('studies')}</div>
          <figcaption className="visoo-artboard-copy">{t(
            '以机械外骨骼为设计灵感，将传感器的功能布局转化为装甲式的服装分型，在弱化独立器件存在感的同时，建立与机器人之间的视觉关联。',
            'Taking inspiration from mechanical exoskeletons, we mapped the sensors onto armour-like panels. The individual devices recede into the garment, while the silhouette echoes the robot.'
          )}</figcaption>
        </figure>

        <section className="moca-wear">
          <figure>
            {plate('suit')}
            <figcaption className="visoo-artboard-copy">{t(
              '以传感器的分布定义服装的分色与轮廓，使原本独立的硬件模块在视觉上融入服装，形成统一的机械装备形态。',
              'Sensor positions define the colour breaks and contours of the suit. Together, the hardware and fabric read as one piece of equipment.'
            )}</figcaption>
          </figure>
          <figure className="moca-samples">
            {plate('strap')}{plate('pattern')}{plate('back')}
            <figcaption className="visoo-artboard-copy">{t(
              '为确保传感器在运动中的定位稳定，我们和服装厂多次沟通打样，尝试多种固定方式后，最终采用魔术贴与卡扣结合的结构，兼顾传感器的固定稳定性与拆装便捷性。',
              'We tested several fastening methods over successive rounds of sampling with the garment factory. Combining hook-and-loop fasteners with a clip kept the sensors in place during movement and made them easy to remove.'
            )}</figcaption>
          </figure>
        </section>

        <section className="moca-hardware">
          <figure className="moca-fitting">
            <img className="visoo-image" src={asset('field-sensor-attachment.webp')} width={1080} height={600} loading="lazy"
              alt={t('将传感器安装在肩部底座上', 'Attaching a sensor to the shoulder mount')}/>
            <figcaption className="visoo-artboard-copy">{t(
              '通过魔术贴与绑带将硅胶底座固定在指定区域，再通过卡扣把传感器快速装上或取下，让硬件跟衣服变成一套完整的穿戴系统。',
              'Straps and hook-and-loop fasteners hold the silicone base at each marked position. The sensor clips on and off the base, connecting the hardware directly to the suit.'
            )}</figcaption>
          </figure>
          {plate('mount', 'moca-mount')}
          <div className="moca-install visoo-film editorial-video-frame">
            <EditorialVideo src={asset('official-sensor-installation.mp4')} poster={asset('sensor-installation-poster.webp')}
              width={1112} height={834} zh={zh} label={t('传感器与底座的安装演示', 'Attaching the sensor to its base')}
              source={{ href: mocaProductSource, label: t('查看官方传感器资料', 'View official sensor information') }}/>
          </div>
          <p className="visoo-artboard-copy moca-description">{t(
            '配套的 IMU 传感器系统包含 17 个运动传感器和 2 个数据采集天线。传感器设计采用极简工业美学，哑光深灰色机身搭配斜纹纹理，增强了握持感，同时强化了整体的科技感。顶部状态指示灯提供清晰的反馈，且不会在拍摄过程中分散注意力。快拆夹与服装上的硅胶底座精准贴合，确保安装稳固高效。',
            'The IMU system includes 17 motion sensors and two data collection antennas. Diagonal ribs on the matte dark grey housing improve grip and give the sensors a restrained technical character. A status light on top offers clear feedback without distracting the wearer during capture. The quick-release clip fits the suit’s silicone base precisely for fast, secure attachment.'
          )}</p>
          {plate('release', 'moca-release')}
        </section>

        <figure className="moca-kit">
          {plate('kit')}
          <figcaption className="visoo-artboard-copy">{mocaCopy[language].charging.body}</figcaption>
        </figure>
        <div className="moca-pair">{plate('closed')}{plate('open')}</div>
        <section className="moca-reflection">
          <p className="visoo-artboard-copy">{t(
            '回过头来看，这次项目让我重新认识了时间分配的重要性。尤其是在三维建模阶段，如何更高效地验证想法，以及如何在有限的时间内做出合理的取舍，都是我需要继续提升的地方。',
            'Looking back, this project made me rethink how I allocate time, especially during 3D modelling. I want to get better at testing ideas quickly and deciding what to prioritise when time is limited.'
          )}</p>
          <p className="visoo-artboard-copy">{t(
            '虽然过程中留下了一些遗憾，但也正是这次经历，让我对这类项目的设计流程有了更清晰的认识。我想，这些收获对之后的设计工作同样重要。',
            'There are things I wish I had done differently. Working through them gave me a clearer understanding of how to approach projects like this, and I’ll carry those lessons into future work.'
          )}</p>
        </section>
      </div>
      {plate('sensors')}
    </div>
    <a className="visoo-next-link" href={withBasePath('/project/qinliy')}
      onClick={event => follow(event, '/project/qinliy', go)}>
      {t('下一个项目 · Qinliy', 'Next project · Qinliy')}
    </a>
  </main>;
}
