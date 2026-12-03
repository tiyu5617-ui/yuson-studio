import type { CaseCanvasNode, CaseCanvasSection } from './case-canvas-layout';
import type { Language } from './project-translations';
import { visooOriginalCopy } from './visoo-original-copy';
import { visooFilmPoster, visooPerspective, visooStoryImages, type VisooStoryImage } from './visoo-story';

type Options = {
  title: string;
  category: string;
  year: string;
  language: Language;
  decisions?: readonly string[];
  video?: string;
  sourceUrl?: string;
  role: string;
  credits: string;
};

export function visooCaseCanvas({ title, category, year, language, decisions = [], video, sourceUrl, role, credits }: Options): CaseCanvasSection<CaseCanvasNode>[] {
  const images = visooStoryImages();
  const t = (en: string, zh: string) => language === 'zh' ? zh : en;
  const visual = (
    image: VisooStoryImage, width: number, kind: CaseCanvasNode['kind'] = 'image',
    heading = image.alt[language], copy?: readonly string[],
  ): CaseCanvasNode => {
    const ratio = image.width && image.height ? image.width / image.height : 16 / 9;
    return { id: image.id, title: heading, width, height: Math.ceil(width / ratio) + (copy?.length ? 102 : 40), kind,
      image: { src: image.src, alt: image.alt[language], ratio }, copy };
  };
  const note = (id: string, heading: string, copy: readonly string[], kind: CaseCanvasNode['kind'] = 'text'): CaseCanvasNode =>
    ({ id, title: heading, kind, width: 296, height: 166, copy });
  const [attached, detached, handheld] = images.transformation.map(({ image, title, description }) =>
    visual(image, 318, 'detail', title[language], [description[language]]));
  const phase = (id: string, title: string, anchor: CaseCanvasNode, extras?: Omit<CaseCanvasSection<CaseCanvasNode>, 'id' | 'title' | 'anchor'>) =>
    ({ id, title, anchor, ...extras });

  return [
    phase('overview', t('Project overview', '项目概述'), {
      ...visual(images.hero, 588, 'overview', title, [visooOriginalCopy.concept[language]]), meta: [category, year].filter(Boolean).join(' · '),
    }, {
      below: [
        visual(images.object[0], 432, 'image', t('Frame and recording modules', '镜框与记录模块')),
        visual(images.object[1], 350, 'image', t('Wearing form', '佩戴形态')),
      ],
    }),
    phase('background', t('Design background', '设计背景'), note('background-copy', t('Design background', '设计背景'), [
      visooOriginalCopy.background[language], visooPerspective[language],
    ]), {
      offsetY: 40,
      below: video ? [{
        id: 'film', title: t('Product film', '产品短片'), kind: 'video', width: 504, height: 544,
        video: { src: video, poster: visooFilmPoster, ratio: 1 },
      }] : [],
    }),
    phase('development', t('Form exploration', '造型探索'), visual(images.sketches, 528, 'exploration', t('Original design sketches', '原始设计草图')), {
      offsetY: -18,
      above: [{ ...note('design-development', t('Design exploration', '设计探索'), [visooOriginalCopy.development], 'exploration'), copyLanguage: 'zh-CN' }],
      below: images.formReferences.map(image => visual(image, 228, 'exploration', t('Form reference', '形态意向图'))),
    }),
    phase('system', t('Modular system', '模块化系统'), visual(images.system.main, 448, 'system', t('Modular system', '模块化系统')), {
      offsetY: 46,
      above: [attached, detached],
      below: [handheld, visual(images.system.charging, 288, 'detail', t('Charging case', '充电盒'))],
    }),
    phase('experience', t('User experience', '使用体验'), visual(images.experience[0], 328, 'image', t('Wearable perspective', '佩戴视角')), {
      offsetY: -42,
      below: [
        visual(images.experience[1], 376, 'image', t('Handheld perspective', '手持视角')),
        visual(images.system.tripod, 312, 'detail', t('Tripod mounting', '三脚架适配')),
      ],
    }),
    phase('details', t('Connection & details', '连接与细节'), note('connection-copy', t('Connection and form', '连接与造型'), decisions.slice(0, 2)), {
      offsetY: 56,
      above: [visual(images.details[0], 318, 'detail', t('Frame connection', '镜框连接'))],
      below: [visual(images.details[1], 304, 'detail', t('Magnetic assembly', '磁吸组件'))],
    }),
    phase('final', t('Final design', '最终设计'), visual(images.system.overview, 594, 'final', t('Complete product system', '完整产品组合'), decisions.slice(2, 3)), {
      offsetY: -26,
    }),
    phase('archive', t('Project information', '项目档案'), {
      id: 'project-information', title: t('Project information', '项目档案'), kind: 'information', width: 302, height: 238,
      facts: [
        { label: t('Year', '年份'), value: year },
        ...(role ? [{ label: t('My role', '我的职责'), value: role }] : []),
        credits ? { label: t('Collaboration / Credits', '合作与署名'), value: credits } :
          { label: t('Project owners', '项目所有者'), value: visooOriginalCopy.owners.join(' / ') },
      ].filter(fact => fact.value),
      links: [
        ...(sourceUrl ? [{ label: 'Behance', url: sourceUrl }] : []),
        { label: t('Back to home', '返回首页'), url: '/' },
      ],
    }, { offsetY: 66 }),
  ];
}
