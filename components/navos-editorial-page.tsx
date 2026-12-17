'use client';

import { useEffect } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Project } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { follow, type Navigate } from './reference-chrome';
import './navos-editorial-page.css';

const root = '/projects/navos-fx20/';

/** NAVOS 20 — flight-control editorial layout, art-directed from the new Pixso desktop/mobile boards. */
export function NavosEditorialPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('.reference-stage');
    stage?.setAttribute('data-navos-dark-header', '');
    return () => stage?.removeAttribute('data-navos-dark-header');
  }, []);
  const film = withBasePath(root + 'navos-fx20-launch.mp4');
  const poster = withBasePath(root + 'editorial/desk.webp');

  function picture(name: string, width: number, height: number, className: string, cn: string, en: string, priority = false) {
    const src = withBasePath(root + name);
    return <figure className={`n20-picture ${className}`}>
      <img src={src} width={width} height={height} alt={t(cn, en)} loading={priority ? 'eager' : 'lazy'} decoding="async"/>
    </figure>;
  }

  function filmFigure(className: string, label: string) {
    return <figure className={`n20-film ${className}`}>
      <video src={film} poster={poster} width={2560} height={1432} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture aria-label={label}/>
    </figure>;
  }

  const facts = [
    [t('项目','Project'), t('NAVOS 20 飞行模拟外设','NAVOS 20 flight simulation controls')],
    [t('客户','Client'), 'PXN · 莱仕达'],
    [t('设计','Design'), t('桌面飞行模拟摇杆与油门控制器','Desktop joystick and throttle controllers')],
    [t('年份','Year'), '2026'],
  ];

  return <main id="main" className="visoo-page n20-page" aria-label={project.title} tabIndex={-1}>
    <div className="visoo-artboard n20-artboard"><div className={`n20-book n20-book--${language}`} lang={zh ? 'zh-CN' : 'en'}>
      <header className="n20-hero">
        <img src={withBasePath(root + 'studio-set-dark.webp')} width={2560} height={1432} alt={t('暗色影棚中的 NAVOS 飞行摇杆与油门控制器，底部有冷色地面反光','NAVOS flight stick and throttle on a dark studio floor with cool reflections')} loading="eager" fetchPriority="high"/>
      </header>

      <section className="n20-intro">
        <div className="n20-intro-grid">
          <div><p className="n20-kicker">PXN · FLIGHT SIMULATION</p><h1>{t('NAVOS 20','NAVOS 20')}</h1></div>
          <div className="n20-intro-copy">
            <p className="n20-lead">{t('为下一代桌面飞行模拟，重新设计双手的操控姿态。','A new grip on desktop flight simulation.')}</p>
            <p>{t('这是为莱仕达设计的一套桌面飞行模拟摇杆与油门控制器。以航空操控为灵感，将精密的操作界面、机械切面与统一的产品语言，融入双手可触及的桌面飞行体验。','A desktop flight simulation joystick and throttle set designed for PXN. Drawing on aircraft controls, mechanical facets and a shared design language, precision and motion come together at the fingertips.')}</p>
          </div>
        </div>
        <dl className="n20-facts">{facts.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>

      <section className="n20-film-feature" aria-label={t('NAVOS 20 上市影片','NAVOS 20 launch film')}>
        {filmFigure('n20-film-top', t('莱仕达 NAVOS FX20 飞行模拟系列上市影片','PXN NAVOS FX20 flight simulation series launch film'))}
        <div className="n20-film-caption"><span>01</span><p>{t('从第一人称视角，进入 NAVOS 的飞行控制语言。','Enter the NAVOS flight-control language, seen from the pilot’s perspective.')}</p><p className="n20-caption-en">PXN NAVOS FX20 · Launch film</p></div>
      </section>

      <section className="n20-duo n20-duo-opening" aria-label={t('产品全貌','Product overview')}>
        {picture('stick-controls.webp', 1800, 2400, 'n20-duo-a', '深邃的握把与摇杆底座，橙色灯环点亮控制区', 'Dark grip and joystick base, with an amber ring illuminating the control zone')}
        {picture('studio-stick-red.webp', 2560, 1432, 'n20-duo-b', '蓝黑渐变背景前的摇杆与油门','Joystick and throttle against a blue-black gradient')}
      </section>

      <section className="n20-dark n20-research">
        {picture('editorial/positioning.png', 3840, 2160, 'n20-wide', 'HOTAS 竞品定位与设计语言研究图，对照飞行控制器、座舱与工业设计参考', 'HOTAS competitive landscape and design language research, comparing flight controls, cockpits and industrial-design references')}
      </section>

      <section className="n20-paper n20-studies">
        <div className="n20-section-head"><span>02</span><h2>{t('草图探索','Sketch exploration')}</h2><p>{t('早期方向探索了握把轮廓、底座体量，以及摇杆与油门的并置关系。','Early studies explored grip silhouettes, base volumes and the relationship between stick and throttle.')}</p></div>
        {picture('editorial/sketch-exploration.webp', 1200, 675, 'n20-wide', '摇杆与油门多方向概念草图总览','Overview of exploratory concept sketches for the stick and throttle')}
        {picture('editorial/concept-refinement.webp', 1200, 675, 'n20-wide n20-offset-up', '座舱参考与深化后的摇杆、底座方案草图','Cockpit references and refined joystick and base concept sketches')}
      </section>

      <section className="n20-dark n20-process">
        {picture('editorial/clay.webp', 2956, 803, 'n20-wide', '油门体块、摇杆轮廓与油泥打印样件的开发过程拼贴','Development collage of throttle volumes, joystick profiles and physical mock-ups')}
        <div className="n20-process-note"><span>FORM / ITERATION</span><p>{t('从切削体块到手工样件，形态在一次次握持中被校准。','From cut volumes to handmade mock-ups, form was tuned through one grip after another.')}</p></div>
      </section>

      <section className="n20-portraits">
        {picture('editorial/detail-stick-head.webp', 2400, 1800, 'n20-portrait-a', '摇杆顶部控制区特写：双段扳机、拇指键与机械转轴','Close-up of the joystick head: dual-stage trigger, thumb controls and mechanical pivot')}
        {picture('editorial/detail-stick-base.webp', 2400, 1800, 'n20-portrait-b', '摇杆手托与底座侧面的橙色环形灯','Joystick palm rest and the amber ring light around the base')}
        <div className="n20-quiet-note"><span>DETAIL / 01</span><p>{t('黑灰外壳、细密纹理与局部橙色灯光，在暗色背景中勾勒出精准的操控边界。','Black and graphite shells, fine surface textures and touches of orange light define precise control edges in the dark.')}</p></div>
      </section>

      <section className="n20-gallery">
        <div className="n20-gallery-head"><span>03</span><h2>{t('设计与实物','Design to reality')}</h2><p>{t('从三维建模到油泥、打磨与打印样件，造型在真实的握持与操作中逐步收敛。','From 3D modelling to clay, sanding and printed prototypes, the form converged through real hands and real operation.')}</p></div>
        {picture('studio-set-dark.webp', 2560, 1432, 'n20-wide', '暗色环境中并排陈列的摇杆与油门控制器','Joystick and throttle set displayed together in a dark environment')}
        {picture('prototype-workbench.webp', 1920, 1440, 'n20-wide', '桌面上的摇杆与油门原型机，灰色与白色外壳分件排列','Joystick and throttle prototypes arranged on a workbench, grey and white shells separated')}
      </section>

      <section className="n20-dark n20-hands">
        {picture('editorial/two-hands.webp', 1675, 939, 'n20-hands-a', '双手握持摇杆与油门底座的操作姿态示意','Illustration of hands operating the joystick and throttle bases')}
        {picture('studio-stick-in-hand.webp', 2560, 1432, 'n20-hands-b', '手握摇杆的橙色灯环细节','Hand holding the joystick, highlighting the amber base lighting')}
        <div className="n20-hands-copy"><span>04 / ERGONOMICS</span><p>{t('握持姿态、手托角度与按键距离围绕双手自然展开。摇杆负责俯仰与滚转，油门以独立控制区承接动力与视野。','Grip posture, palm-rest angle and button reach are shaped around both hands. The stick carries pitch and roll; the throttle gathers power and view controls into its own command surface.')}</p></div>
      </section>

      <section className="n20-paper n20-textures">
        <div className="n20-gallery-head"><span>05</span><h2>{t('触手可及的控制','Controls within reach')}</h2><p>{t('同一套切面、色彩与细节语言，让两件设备成为一套完整的飞行控制系统。','One shared language of facets, colour and detail makes the two devices a single flight-control system.')}</p></div>
        {picture('editorial/detail-throttle-side.webp', 2400, 1800, 'n20-wide', '油门控制器侧面控制区特写，暗色机身上的拨轮、开关与红色按键','Throttle side controls with dials, switches and a red button on dark housing')}
        {picture('editorial/detail-throttle-buttons.webp', 2400, 1800, 'n20-wide', '油门控制器顶部的多向开关与圆环形细节','Multi-directional switches and circular dials on top of the throttle')}
        {picture('editorial/simulator-in-use.webp', 3200, 1800, 'n20-wide', '桌面飞行模拟场景中的双手操作与摇杆油门摆放','Hands operating a desktop flight simulation setup with stick and throttle')}
      </section>

      {filmFigure('n20-film-bottom', t('NAVOS FX20 飞行控制产品影片','NAVOS FX20 flight-control product film'))}
    </div></div>
    <a className="visoo-next-link" href={withBasePath('/project/moca')} onClick={event => follow(event, '/project/moca', go)}>{zh ? '下一个项目 · DAISCH MOCA' : 'Next project · DAISCH MOCA'}</a>
  </main>;
}
