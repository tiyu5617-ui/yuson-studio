'use client';

import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { CaseVideo } from './case-video';
import './origo-artboard-page.css';

const highResolutionImages = new Set(['63-3','63-6','63-9','74-914','79-2','79-3','79-4','63-1','63-1-mobile']);
const asset = (name: string) => withBasePath('/projects/origo/pixso/' + name + (highResolutionImages.has(name) ? '-hd.webp' : '.webp'));
const rectangle = (x: number, y: number, width: number, height?: number) => ({
  '--origo-x': x, '--origo-y': y, '--origo-width': width, '--origo-height': height,
}) as CSSProperties;

export function OrigoArtboardPage({ language }: { language: Language }) {
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  const plate = (node: string, x: number, y: number, width: number, height: number,
    cn: string, en: string, group = '') => (
    <figure className={'origo-slot origo-plate ' + group} data-pixso={node} style={rectangle(x, y, width, height)}>
      <img src={asset(node.replace(':', '-'))} width={width} height={height} alt={t(cn, en)} loading="lazy" decoding="async"/>
    </figure>
  );
  const note = (node: string, x: number, y: number, cn: string, en: string) => (
    <p className="origo-slot origo-note" data-pixso={node} style={rectangle(x, y, 413)}>{t(cn, en)}</p>
  );
  const facts = [
    [330, t('客户', 'Client'), [t('七彩虹', 'Colorful')]],
    [555, t('年份', 'Year'), ['2024–2025']],
    [780, t('设计师', 'Design team'), [t('肖定域', 'Xiao Dingyu'), t('袁永聪', 'Yuan Yongcong'), t('谢梓洋', 'Xie Ziyang')]],
    [1005, t('项目范围', 'Project scope'), [t('概念开发', 'Concept development'), t('工业设计', 'Industrial design'), t('用户体验', 'User experience'), t('制造量产', 'Production')]],
  ] as const;

  return <main id="main" className="origo-page visoo-page" lang={zh ? 'zh-CN' : 'en'} tabIndex={-1}>
    <div className="origo-board">
      <figure className="origo-cover" data-pixso="63:1">
        <picture>
          <source media="(max-width: 820px)" srcSet={asset('63-1-mobile')}/>
          <img data-route-hero src={asset('63-1')} width="1440" height="749" decoding="async" fetchPriority="high"
            alt={t('两款配色的 iGame Origo 笔记本', 'iGame Origo laptops in two finishes')}/>
        </picture>
      </figure>
      <header className="origo-intro">
        <h1 className="origo-slot" data-pixso="52:7" style={rectangle(330, 734, 345)}>iGame M16 Origo</h1>
        <div className="origo-slot origo-summary" data-pixso="52:8" style={rectangle(710, 734, 420)}>
          <h2>{t("为游戏和日常工作共用的笔记本", "A laptop for work and play")}</h2>
          <p>{t("七彩虹与所思一起探索 Origo 系列，希望同一台性能笔记本放在游戏桌和工作桌上都合适。", "Colorful and SUOSI explored how the Origo series could work on both a gaming desk and a work desk.")}</p>
          <p>{t("我们把上盖的辨识度留给星环弧线和光线变化，把转轴、散热和接口集中到后缘，让打开后的操作区保持简洁。", "We kept the lid recognizable through the orbital arc and its changing reflections. The hinge, vents and ports gather along the rear edge to leave the working surface clear.")}</p>
        </div>
        <dl className="origo-facts">
          {facts.map(([x, term, values]) => <div className="origo-slot" style={rectangle(x, 930, 201)} key={term}>
            <dt>{term}</dt>{values.map(v => <dd key={v}>{v}</dd>)}
          </div>)}
        </dl>
        <p className="origo-slot origo-credit" data-pixso="52:15" style={rectangle(555, 1078, 330)}>
          {t('于所思完成的设计。', 'Designed at SUOSI.')}
        </p>
      </header>
      <section className="origo-slot origo-feature" data-pixso="63:4" style={rectangle(34, 1118, 1374, 773)}
        aria-label={t('iGame M15 Origo · 系列外观短片', 'iGame M15 Origo · Series design film')}>
        <CaseVideo src={withBasePath('/projects/origo/colorful-laptop-video-h264.mp4')} poster={asset('63-4')}
          label={t('iGame M15 Origo · 系列外观短片', 'iGame M15 Origo · Series design film')} zh={zh} suspended={false} autoPlay loop/>
        <p className="origo-film-caption">{t('iGame M15 Origo · 系列外观短片', 'iGame M15 Origo · Series design film')}</p>
      </section>
      <div className="origo-band">
        {plate('63:10', 87, 2091, 514, 386, '闭合的笔记本上盖', 'The closed laptop lid')}
        {plate('63:11', 721, 1986, 680, 810, '黑洞弧光参考', 'Black-hole light arc reference')}
        {note('63:12', 87, 2727, '弧线和细微的反光让闭合的上盖也有清晰的辨识度。', 'The arc and subtle reflections give the closed lid a recognizable profile.')}
      </div>
      <div className="origo-band">
        {plate('63:3', 34, 3056, 665, 886, '银色机身斜视', 'Angled view of the silver chassis')}
        {plate('63:6', 719, 3056, 681, 886, '键盘与触控板俯视', 'Overhead view of the keyboard and trackpad')}
        {note('63:14', 928, 4000, '键盘、触控板和掌托的布局留出了完整的操作区域。', 'The layout of the keyboard, trackpad and palm rest keeps the working surface open.')}
      </div>
      <div className="origo-band">
        {plate('63:9', 34, 4298, 680, 891, '底壳、进风口与脚垫', 'Underside, air intakes and feet')}
        {plate('63:8', 728, 4298, 668, 368, '机身侧面接口', 'Ports on the side of the laptop')}
        {note('63:13', 885, 5049, '从机身侧面和底部，可以看到散热、接口和转轴集中在后缘。', 'The side and underside show how the ports, ventilation and hinge gather along the rear edge.')}
        {plate('79:1', 34, 5022, 1082, 794, '银色上盖与转轴特写', 'Close view of the silver lid and hinge')}
        {plate('74:914', 843, 5244, 557, 313, '机身后缘的灯条', 'Light bar on the rear edge')}
      </div>
      <div className="origo-band origo-band-media">
        {plate('79:2', 188, 6016, 1044, 652, '银色和深色机身渲染', 'Silver and dark chassis renders')}
        {plate('79:3', 183, 6763, 1051, 657, '暖光环境中的笔记本渲染', 'Laptop render in warm light')}
        {plate('79:4', 183, 7546, 1044, 1044, '手持银色 Origo', 'Silver Origo held in hand')}
        <div className="origo-pair">
          {plate('79:16', 182, 8691, 517, 520, '屏幕与机身展示', 'Screen and chassis presentation')}
          {plate('79:18', 720, 8691, 516, 519, '外观设计展示', 'Enclosure design presentation')}
        </div>
        {plate('79:19', 183, 9233, 1056, 568, '实拍片中的银色上盖', 'Silver lid in the live-action footage')}
        {plate('79:20', 188, 9859, 1005, 556, '实拍片中的桌面场景', 'Desk scene in the live-action footage')}
        {plate('79:15', 183, 10494, 1051, 748, '灯光下的笔记本实拍', 'Live-action photograph of the laptop under light')}
        <section className="origo-slot origo-feature origo-campaign" data-pixso="79:21"
          style={rectangle(183, 11419, 1051)} aria-label={t('Origo 系列产品宣传片', 'Origo series campaign film')}>
          <CaseVideo src={withBasePath('/projects/origo/pixso/campaign.mp4')} poster={asset('campaign-poster')}
            label={t('Origo 系列产品宣传片', 'Origo series campaign film')} zh={zh} suspended={false} autoPlay loop/>
        </section>
      </div>
      <div className="origo-slot origo-closing" data-pixso="79:23" style={rectangle(0, 12272, 1440, 708)}>
        <img src={asset('79-22')} data-pixso="79:22" width="878" height="559" loading="lazy" decoding="async"
          alt={t('并置的银色与深色 Origo 产品渲染', 'Silver and dark Origo product renders together')}/>
      </div>
    </div>
  </main>;
}
