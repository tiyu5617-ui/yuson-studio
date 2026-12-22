'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import { c15BehanceSource, c15EditorialCopy } from '@/lib/c15-original-copy';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { follow, type Navigate } from './reference-chrome';
import { EditorialVideo } from './editorial-video';
import './c15-editorial-story.css';

const root = '/projects/c15/pixso/';

/** C15 as a VISOO-family immersive editorial page, art-directed from Pixso 6:6 / 25:96. */
export function C15EditorialPage({ project, language, go }: { project: Project; language: Language; go: Navigate }) {
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const zh = language === 'zh';
  const copy = c15EditorialCopy[language];
  const title = siteText(language, 'project.eufy-c15.title', project.title);
  const t = (cn: string, en: string) => zh ? cn : en;

  // Invisible word joiners protect terms that should not break across lines in Chinese.
  const keepPhrases = (text: string, phrases: string[]) => phrases.reduce((value, phrase) =>
    value.replaceAll(phrase, Array.from(phrase).join('\u2060')), text);
  const detailCopy = keepPhrases(copy.detailCaption, zh ? ['我让', '机器人头部', '更有力量感', '亲和感。'] : []);
  const fieldCopy = keepPhrases(copy.fieldBody, zh ? ['最终量产', '设计画面', '户外环境'] : []);
  const structureCopy = keepPhrases(copy.structureCaption, zh
    ? ['视觉模组', '视野范围', '内部堆叠', '防水结构', '共同', '造型空间', '全新的底盘', '产品姿态', '创造条件']
    : []);

  // The shared header becomes light over the dark opening of the mobile cover only,
  // then returns to VISOO's black ink as soon as the page reaches the white canvas.
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('.reference-stage');
    const hero = document.querySelector<HTMLElement>('.c15-hero');
    if (!stage || !hero) return;
    const media = matchMedia('(max-width: 760px)');
    const sync = () => stage.toggleAttribute('data-c15-dark-header', media.matches && window.scrollY < hero.offsetHeight * .46);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    media.addEventListener('change', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      media.removeEventListener('change', sync);
      stage.removeAttribute('data-c15-dark-header');
    };
  }, []);

  function plate(name: string, width: number, height: number, alt: string, className: string, priority = false, source = root + name + '.webp') {
    const src = withBasePath(source);
    return <figure className={`c15-figure ${className}`}>
      <img src={src} width={width} height={height} alt={alt}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"/>
    </figure>;
  }

  return <main id="main" className="visoo-page c15-page" aria-label={title} tabIndex={-1}>
    <div className="visoo-artboard c15-artboard">
      <div className={`c15-book c15-book--${language}`} lang={zh ? 'zh-CN' : 'en'}>
        <header className="c15-hero">
          {plate('hero-side', 1282, 1112,
            t('eufy C15 智能割草机器人侧面产品图：浅灰背景上的银黑机身、红色按键与驱动轮',
              'Side view of the eufy C15 robotic lawn mower against light grey, showing its silver body, red button and drive wheel'),
            'c15-hero-desktop', true)}
          {plate('hero-mobile', 780, 924,
            t('eufy C15 正面视觉模组特写，黑色传感器区域与 eufy 标志位于深蓝渐变背景前',
              'Close-up of the eufy C15 front vision module and eufy mark against a deep blue gradient'),
            'c15-hero-mobile', true)}
        </header>

        <section className="c15-overview" aria-labelledby="c15-project-title">
          <div className="c15-overview-grid">
            <h1 id="c15-project-title" className="c15-project-title">
              <a href={c15BehanceSource} target="_blank" rel="noreferrer" title={title + ' · Behance'}><span lang="en">{title}</span></a>
            </h1>
            <div className="c15-overview-copy">
              <p className="c15-overview-lead">{copy.lead}</p>
              <p className="c15-overview-body">{copy.overview}</p>
            </div>
          </div>
          <dl className="c15-facts">
            <div className="c15-fact c15-fact-client"><dt>{copy.labels.client}</dt><dd>{copy.client}</dd></div>
            <div className="c15-fact c15-fact-year"><dt>{copy.labels.year}</dt><dd>{project.year}</dd></div>
            <div className="c15-fact c15-fact-designers"><dt>{copy.labels.designers}</dt>
              <dd>{copy.designers.map(name => <span key={name}>{name}</span>)}</dd>
            </div>
            <div className="c15-fact c15-fact-contribution"><dt>{copy.labels.contribution}</dt>
              <dd>{copy.contribution.map(item => <span key={item}>{item}</span>)}</dd>
            </div>
          </dl>
          <p className="c15-colophon">{copy.colophon}</p>
        </section>

        <figure className="c15-figure c15-film-product editorial-video-frame">
          <EditorialVideo className="c15-product-video" src={withBasePath(root + 'film-product.mp4')} poster={withBasePath(root + 'film-product.webp')}
            width={1280} height={720} zh={zh}
            label={t('eufy C15 在暗色影棚中行驶的产品影片', 'Product film of eufy C15 driving in a dark studio setting')}>
            {t('您的浏览器不支持视频播放。', 'Your browser does not support video playback.')}
          </EditorialVideo>
        </figure>

        {plate('vision-studio', 2098, 2806,
          t('eufy C15 正面特写：深蓝渐变背景下的视觉感知模组、散热格栅与 eufy 标志',
            'Front close-up of C15’s vision module, grille and eufy wordmark against a deep blue gradient'),
          'c15-vision-studio')}

        {plate('research-positioning', 2104, 1180,
          t('C15 品类定位与风格定位研究图，对照安静、科技、活泼与力量等维度',
            'C15 category and style positioning map across quiet, technology, liveliness and ruggedness'),
          'c15-research-positioning')}

        <section className="c15-dark-stage" aria-label={t('研究与形态探索', 'Research and form exploration')}>
          {plate('reference-language', 2098, 1180,
            t('深色背景上的 C15 视觉模组与多张参考产品图，说明亲和防护、智能视场与家族化语言',
              'C15 vision module beside reference product imagery on a dark background, illustrating protective form, intelligent FOV and family styling'),
            'c15-dark-picture')}
          {plate('reference-moodboard', 2098, 1180,
            t('深色背景上的三组交通工具参考照片，对应防护造型语言、智能视场与家族化风格',
              'Three pairs of vehicle references on a black background for protective form language, intelligent FOV and family styling'),
            'c15-dark-picture')}
          <div className="c15-exploration">
            <h2 className="c15-exploration-title">{copy.explorationTitle}</h2>
            <p className="c15-exploration-caption c15-exploration-lead">{copy.explorationCaption}</p>
            {plate('sketches-desktop', 1468, 984,
              t('浅灰底上的 C15 造型草图总览，多种比例与曲面方向的缩略研究',
                'Overview sheet of C15 form sketches on pale grey, exploring proportions and surface directions'),
              'c15-sketches c15-sketches-desktop')}
            {plate('sketches-mobile-hd', 774, 374,
              t('黑底上的 C15 造型草图总览，中央三张较大的比例探索与周围的小稿',
                'Overview of C15 sketches on black, with three larger form studies surrounded by smaller exploratory sketches'),
              'c15-sketches c15-sketches-mobile')}
            {plate('structure-studies', 2074, 610,
              t('黑色背景上的三组 C15 结构研究渲染，展示视觉模组、内部堆叠与防水结构的不同视图',
                'Three structural study renders on black, showing views of the vision module, internal package and waterproof enclosure'),
              'c15-structure-studies')}
            <p className="c15-exploration-caption c15-exploration-end">{structureCopy}</p>
          </div>
        </section>

        {plate('form-studio', 2098, 2798,
          t('深色演播场景中低角度拍摄的 eufy C15，展示前部视觉模组与车身曲面',
            'Low-angle studio view of eufy C15 in a dark setting, highlighting the front vision module and body surfaces'),
          'c15-form-studio')}

        <div className="c15-detail-study">
          {plate('detail-controls', 988, 1318,
            t('C15 机身控制区域近景：银色上盖、红色停止键、旋钮与视觉模组',
              'Close-up of C15 controls: silver upper shell, red stop button, dial and vision module'),
            'c15-detail-controls')}
          {plate('detail-vision', 1716, 1318,
            t('深蓝背景中的 C15 视觉模组近景，强调摄像头窗口与车身曲面的过渡',
              'Close-up of C15 vision module against deep blue, emphasising the camera housing and surface transitions'),
            'c15-detail-vision')}
          <p className="c15-detail-note">{detailCopy}</p>
        </div>

        <div className="c15-station">
          {plate('station-cover', 892, 1200,
            t('eufy C15 充电基站顶盖的正面俯视产品图，浅灰蓝背景',
              'Top view of eufy C15 charging station canopy against pale blue-grey'),
            'c15-station-cover')}
          {plate('station-base', 892, 1224,
            t('取下顶盖后的充电基站底座透视图，浅灰蓝背景',
              'Perspective view of the charging station base with canopy removed, pale blue-grey background'),
            'c15-station-base')}
          {plate('station-docked', 1834, 2446,
            t('深色场景中停靠在充电基站的 eufy C15，基站上盖打开',
              'eufy C15 docked at its charging station with canopy open in a dark studio'),
            'c15-station-docked')}
        </div>

        <figure className="c15-figure c15-film-docking editorial-video-frame">
          <EditorialVideo className="c15-docking-video" src={withBasePath(root + 'film-docking.mp4')} poster={withBasePath(root + 'film-docking.webp')}
            width={2742} height={1430} zh={zh}
            label={t('eufy C15 自动返回充电基站并停靠的延时影片', 'Time-lapse film of eufy C15 returning to its charging station and docking')}>
            {t('您的浏览器不支持视频播放。', 'Your browser does not support video playback.')}
          </EditorialVideo>
        </figure>
        <p className="c15-charging-caption">{copy.automaticCharging}</p>

        <section className="c15-field-story" aria-labelledby="c15-field-title">
          <div className="c15-field-caption">
            <h2 id="c15-field-title">{copy.fieldTitle}</h2>
            <p>{fieldCopy}</p>
          </div>
          {plate('field-main', 1300, 1582,
            t('户外草地上从斜上方拍摄的 eufy C15，周围有小花与斑驳阳光',
              'Oblique view of eufy C15 on a wildflower lawn in dappled sunlight'),
            'c15-field-main')}
          <div className="c15-field-thumbs">
            {plate('field-detail-control', 626, 782,
              t('草坪近景中的 C15 红色停止键与银色机身细节',
                'Close-up of C15’s red stop button and silver upper shell in the grass'),
              'c15-field-detail')}
            {plate('field-detail-wheel', 626, 782,
              t('花丛间 C15 驱动轮的户外近景',
                'Outdoor close-up of C15’s drive wheel among wildflowers'),
              'c15-field-detail')}
          </div>
        </section>

        <section className="c15-reflection" aria-label={t('设计回顾', 'Design reflection')}>
          {copy.reflection.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>

        {plate('closing-portrait', 2200, 1238,
          t('从上方俯视的 eufy C15 正视图，银黑机身置于浅灰到深蓝的渐变背景',
            'Top-down portrait of eufy C15, its silver and black form against a pale-to-deep-blue gradient'),
          'c15-closing-portrait', false, '/projects/c15-display/eufy-11-13-hd.webp')}
      </div>
    </div>
    <a className="visoo-next-link" href={withBasePath('/project/navos-fx20')}
      onClick={event => follow(event, '/project/navos-fx20', go)}>
      {zh ? '下一个项目 · NAVOS FX20' : 'Next project · NAVOS FX20'}
    </a>
  </main>;
}
