'use client';
import { Opening } from './case-opening';

import { Passage } from './passage';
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
      <Opening trial="moca" language={language} section="5.1" title={<a href={mocaDesignSource} target="_blank" rel="noreferrer">{title}</a>}
        facts={facts.map(([label,value])=>[label,...value.split('\n')])} hero={<div className="moca-cover">{plate('workstation')}</div>}/>
      <div className="moca-spread">
        <a className="moca-demos" href={mocaNewsSource} target="_blank" rel="noreferrer">
          {demo('wearable-demo', t('真人穿戴演示 · 上观新闻', 'Motion capture demonstration · Shangguan News'))}
          {demo('digital-motion', t('数字模型同步动作', 'The corresponding movement of the digital model'))}
        </a>
        <Passage id="5.2" language={language}/>
        <figure className="moca-studies">
          <div className="moca-drawings">{plate('studies')}</div>
          <div className="moca-inspiration" aria-hidden="true">{plate('studies')}</div>
          <figcaption><Passage id="5.3" language={language}/></figcaption>
        </figure>

        <section className="moca-wear">
          <figure>
            {plate('suit')}
            <figcaption><Passage id="5.4" language={language}/></figcaption>
          </figure>
          <figure className="moca-samples">
            {plate('strap')}{plate('pattern')}{plate('back')}

          </figure>
        </section>

        <section className="moca-hardware">
          <figure className="moca-fitting">
            <img className="visoo-image" src={asset('field-sensor-attachment.webp')} width={1080} height={600} loading="lazy"
              alt={t('将传感器安装在肩部底座上', 'Attaching a sensor to the shoulder mount')}/>
            <figcaption><Passage id="5.5" language={language}/></figcaption>
          </figure>
          {plate('mount', 'moca-mount')}
          <div className="moca-install visoo-film editorial-video-frame">
            <EditorialVideo src={asset('official-sensor-installation.mp4')} poster={asset('sensor-installation-poster.webp')}
              width={1112} height={834} zh={zh} label={t('传感器与底座的安装演示', 'Attaching the sensor to its base')}
              source={{ href: mocaProductSource, label: t('查看官方传感器资料', 'View official sensor information') }}/>
          </div>
          <div className="moca-description"><Passage id="5.6" language={language}/></div>
          {plate('release', 'moca-release')}
        </section>

        <figure className="moca-kit">
          {plate('kit')}
          <figcaption><Passage id="5.7" language={language}/></figcaption>
        </figure>
        <div className="moca-pair">{plate('closed')}{plate('open')}</div>
      </div>
      <Passage id="5.8" language={language}/>
      {plate('sensors')}
    </div>

  </main>;
}
