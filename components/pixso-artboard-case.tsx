'use client';

import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import './pixso-artboard-case.css';

type Copy = { paragraphs: { heading?: string; body: string }[] };
type Fact = { label: string; lines: string[] };

const content = {
  'mova-fresh-20': {
    asset: 'toothbrush',
    title: 'Qinliy',
    heroHeight: 676,
    galleryHeight: 12167,
    headerHeight: 482,
    titleTop: 688,
    copyTop: 688,
    film: { x: 35, y: 0, width: 1366, height: 768, src: 'toothbrush-film.mp4', duration: 60 },
    zh: {
      paragraphs: [
        { heading: '建立统一语言以增强智能意识', body: '为了凸显产品更强的科技感，设计者在简洁的外形基础上切割出3D曲面纹理。一体成型采用多材料注塑工艺，并对用户界面进行精细调校，以抵消凸面镜效应。' },
        { heading: 'AI牙菌斑检测器和强力清洁电动牙刷', body: '人工智能识别技术用于对口腔内部环境进行健康检查，并通过牙刷实现从清洁到检测的口腔健康生态闭环。采用统一协调的设计方法，形成家族式语言。' },
      ],
      facts: [
        { label: '客户', lines: ['mova口腔清洁部'] },
        { label: '年份', lines: ['2025-2026'] },
        { label: '设计师', lines: ['潘柏元', '袁永聪', '黄俊伟'] },
        { label: '贡献', lines: ['概念开发', '工业设计', '用户体验', 'cmf制造', '制造量产'] },
      ],
      credit: '于所思完成的设计。',
    },
    en: {
      paragraphs: [
        { heading: 'A unified language for smarter oral care', body: 'To sharpen the product’s technological character, precise 3D-curved textures are cut into the clean outer form. A one-piece multi-material injection-moulding process shapes the housing, while the interface is finely tuned to offset the convex-mirror effect.' },
        { heading: 'AI plaque detection and powerful cleaning', body: 'AI recognition technology assesses the oral environment and turns the toothbrush into a closed loop from cleaning to detection. A coordinated design approach gives the family one shared visual language.' },
      ],
      facts: [
        { label: 'Client', lines: ['MOVA Oral Care'] },
        { label: 'Year', lines: ['2025–2026'] },
        { label: 'Designers', lines: ['Boyuan Pan', 'Yongcong Yuan', 'Junwei Huang'] },
        { label: 'Contribution', lines: ['Concept development', 'Industrial design', 'User experience', 'CMF', 'Manufacturing'] },
      ],
      credit: 'Designed at SUOSI.',
    },
  },
  carebene: {
    asset: 'rollator',
    title: 'Qinliy',
    heroHeight: 709,
    galleryHeight: 10585,
    headerHeight: 409,
    titleTop: 728,
    copyTop: 728,
    film: { x: 35, y: 2449, width: 675, height: 380, src: 'rollator-film.mp4', duration: 2.25 },
    zh: {
      paragraphs: [{ heading: '建立统一语言以增强智能意识', body: '世界首款可以整车折叠并可直接放入飞机行李架的助行车，飞机出行时携带无需托运，同时也能非常轻松的折叠存放在家用小汽车的后备箱，方便使用者日常高频自驾出行使用。' }],
      facts: [
        { label: '客户', lines: ['开步科技'] },
        { label: '年份', lines: ['2023–2024'] },
        { label: '设计师', lines: ['袁健燊', '袁永聪', '兀雨桐'] },
        { label: '贡献', lines: ['概念开发', '工业设计', '用户体验', 'cmf制造'] },
      ],
      credit: '于所思完成的设计。',
    },
    en: {
      paragraphs: [{ heading: 'A unified language for smarter care', body: 'The first rollator that folds as a complete unit and fits directly into an aircraft overhead bin — no checked baggage required. It also folds down easily into a car boot for convenient, frequent everyday drives.' }],
      facts: [
        { label: 'Client', lines: ['Kaibu Technology'] },
        { label: 'Year', lines: ['2023–2024'] },
        { label: 'Designers', lines: ['Jianshen Yuan', 'Yongcong Yuan', 'Yutong Wu'] },
        { label: 'Contribution', lines: ['Concept development', 'Industrial design', 'User experience', 'CMF'] },
      ],
      credit: 'Designed at SUOSI.',
    },
  },
} satisfies Record<string, {
  asset: string; title: string; heroHeight: number; galleryHeight: number; headerHeight: number;
  titleTop: number; copyTop: number; film: { x: number; y: number; width: number; height: number; src: string; duration: number };
  zh: Copy & { facts: Fact[]; credit: string };
  en: Copy & { facts: Fact[]; credit: string };
}>;

type DesignId = keyof typeof content;

function FactList({ facts }: { facts: Fact[] }) {
  return <dl className="pixso-facts">
    {facts.map((fact, index) => <div key={fact.label} className={`pixso-fact pixso-fact-${index + 1}`}>
      <dt>{fact.label}</dt>
      <dd>{fact.lines.map(line => <span key={line}>{line}</span>)}</dd>
    </div>)}
  </dl>;
}

function Intro({ copy }: { copy: Copy }) {
  return <>{copy.paragraphs.map(paragraph => <div key={paragraph.body}>
    {paragraph.heading && <h2>{paragraph.heading}</h2>}
    <p>{paragraph.body}</p>
  </div>)}</>;
}

export function PixsoArtboardCase({ project, language }: { project: Project; language: Language }) {
  const id = project.id as DesignId;
  const design = content[id];
  if (!design) return null;
  const text = design[language];
  const src = (part: 'hero' | 'gallery') => withBasePath(`/projects/pixso-editorial/${design.asset}-${part}.webp`);
  const vars = {
    '--pixso-header-h': design.headerHeight,
    '--pixso-title-top': design.titleTop - design.heroHeight,
    '--pixso-copy-top': design.copyTop - design.heroHeight,
    '--pixso-facts-top': 962 - design.heroHeight,
    '--pixso-credit-top': 1084 - design.heroHeight,
  } as CSSProperties;
  const alt = language === 'zh'
    ? `${project.title} 产品与使用场景全记录`
    : `${project.title} product and use-scenario image sequence`;
  const filmStyle = {
    left: `${design.film.x / 1440 * 100}%`,
    top: `${design.film.y / design.galleryHeight * 100}%`,
    width: `${design.film.width / 1440 * 100}%`,
    height: `${design.film.height / design.galleryHeight * 100}%`,
  } as CSSProperties;
  const film = <video className="pixso-gallery-film" style={filmStyle}
    src={withBasePath(`/projects/pixso-editorial/${design.film.src}`)}
    autoPlay muted loop playsInline preload="metadata"
    aria-label={language === 'zh' ? `${project.title} 产品演示影片` : `${project.title} product film`}/>;

  return <main id="main" className="visoo-page pixso-case-page" aria-label={project.title} tabIndex={-1}>
    <article className="pixso-case-artboard" style={vars}>
      <img className="pixso-hero" src={src('hero')} width={1440} height={design.heroHeight}
        alt={alt} decoding="async" fetchPriority="high" />
      <header className="pixso-case-header">
        <h1 className="pixso-title">{design.title}</h1>
        <div className="pixso-copy"><Intro copy={text}/></div>
        <FactList facts={text.facts}/>
        <p className="pixso-credit">{text.credit}</p>
      </header>
      <div className="pixso-gallery-stage">
        <img className="pixso-gallery" src={src('gallery')} width={1440} height={design.galleryHeight}
          alt={alt} loading="lazy" decoding="async" />
        {film}
      </div>
    </article>

    <article className="pixso-case-mobile" aria-label={project.title}>
      <img className="pixso-mobile-hero" src={src('hero')} width={1440} height={design.heroHeight}
        alt={alt} decoding="async" fetchPriority="high" />
      <header className="pixso-mobile-header">
        <h1 className="pixso-mobile-title">{design.title}</h1>
        <div className="pixso-mobile-copy"><Intro copy={text}/></div>
        <FactList facts={text.facts}/>
        <p className="pixso-mobile-credit">{text.credit}</p>
      </header>
      <div className="pixso-gallery-stage pixso-mobile-gallery-stage">
        <img className="pixso-gallery pixso-mobile-gallery" src={src('gallery')} width={1440} height={design.galleryHeight}
          alt={alt} loading="lazy" decoding="async" />
        {film}
      </div>
    </article>
  </main>;
}
