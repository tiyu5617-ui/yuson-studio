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
    [t('客户', 'Client'), t('戴世', 'DAISCH')],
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
            "传感器穿在身上时，既要保持定位，也要尽量少干扰动作。服装的分区从传感器位置出发。",
            "The sensors had to stay in place during movement and let the wearer move freely. Their positions became the starting point for the suit panels."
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
            "我从机械外骨骼借鉴了装甲的分块方式，用来组织服装上的传感器区域。",
            "I drew on the panel divisions of mechanical exoskeletons to organize the sensor areas on the suit."
          )}</figcaption>
        </figure>

        <section className="moca-wear">
          <figure>
            {plate('suit')}
            <figcaption className="visoo-artboard-copy">{t(
              "沿着传感器的分布调整分色边界和轮廓，让硬件和服装在视觉上连在一起。",
              "Colour breaks and contours follow the sensor positions, bringing the hardware and fabric together visually."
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
            "IMU 系统包含 17 个运动传感器和 2 个数据采集天线。外壳的斜纹便于抓握，顶部指示灯用来查看传感器状态。",
            "The IMU system includes 17 motion sensors and two data collection antennas. Diagonal ribs help with grip, and the light on top shows the sensor status."
          )}</p>
          {plate('release', 'moca-release')}
        </section>

        <figure className="moca-kit">
          {plate('kit')}
          <figcaption className="visoo-artboard-copy">{mocaCopy[language].charging.body}</figcaption>
        </figure>
        <div className="moca-pair">{plate('closed')}{plate('open')}</div>
      </div>
      {plate('sensors')}
    </div>
    <a className="visoo-next-link" href={withBasePath('/project/qinliy')}
      onClick={event => follow(event, '/project/qinliy', go)}>
      {t('下一个项目 · Qinliy', 'Next project · Qinliy')}
    </a>
  </main>;
}
