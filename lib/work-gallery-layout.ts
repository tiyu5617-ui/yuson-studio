import type { HomeDocument, Item } from './home-layout';

const revisedCoverFiles = new Map([
  ['visoo/visoo-hero.webp', 'work-gallery/visoo-system.webp'],
  ['work-gallery/visoo.webp', 'work-gallery/visoo-system.webp'],
  ['c15/c15-landscape-hero.webp', 'work-gallery/eufy-c15.webp'],
  ['navos-fx20/studio-stick-red.webp', 'work-gallery/navos-fx20.webp'],
  ['origo/hero-silver-angle.webp', 'work-gallery/origo.webp'],
  ['mova-display/mova-07-usage.webp', 'work-gallery/mova-fresh-20.webp'],
  ['moca/moca-suit-three-view.webp', 'work-gallery/moca.webp'],
  ['hyperpet/work-card.jpg', 'work-gallery/hyperpet.webp'],
]);

const covers = [
  ['visoo', 'VISOO', 'visoo/visoo-hero.webp', '8 / 5', 50, 50, 1],
  ['eufy-c15', 'eufy C15', 'c15/c15-landscape-hero.webp', '8 / 5', 51, 50, 1.01],
  ['navos-fx20', 'NAVOS FX20', 'navos-fx20/studio-stick-red.webp', '8 / 5', 54, 50, 1],
  ['origo', 'iGame M15 Origo', 'origo/hero-silver-angle.webp', '8 / 5', 48, 50, 1],
  ['qinliy', 'Qinliy', 'qinliy/qinliy-01.webp', '7 / 5', 51, 50, 1],
  ['mova-fresh-20', 'MOVA Fresh 20 Series', 'mova-display/mova-07-usage.webp', '7 / 5', 49, 52, 1],
  ['moca', 'DAISCH MOCA', 'moca/moca-suit-three-view.webp', '3 / 4', 50, 56, 1],
  ['hyperpet', 'HyperPet', 'hyperpet/work-card.jpg', '3 / 4', 50, 50, 1],
  ['carebene', 'Carebene', 'carebene/work-card.jpg', '4 / 5', 50, 50, 1],
] as const;

export const workStatementStyles = {
  en: { size: 'clamp(25px, 2.36vw, 43px)', weight: 500, leading: 1.2, tracking: '0' },
  zh: { size: 'clamp(23px, 2.3vw, 37px)', weight: 400, leading: 1.48, tracking: '0' },
} as const;

export const workGalleryStart: HomeDocument = {
  version: 1,
  page: { id: 'work', name: '作品画廊', layout: { top: 'clamp(104px, 14vh, 158px)', left: '5vw', right: '5vw', bottom: '72px', gap: '12px', rowGap: '12px', height: '0' },
    overrides: { mobile: { top: '100px', left: '16px', right: '16px', bottom: '48px', gap: '8px', rowGap: '8px' } } },
  typography: { custom: { 'custom-work-statement': { name: 'Work 首屏理念', base: 'display', values: workStatementStyles } } },
  sections: [
    { id: 'work-intro', name: '设计理念', type: 'section',
      layout: { height: 'clamp(193px, 29.5vh, 350px)' }, overrides: { mobile: { height: '158px' } },
      items: [{ id: 'work-statement', name: '首屏文字', type: 'text', heading: 'h1',
        copy: {
          en: 'Exploring the relationship\nbetween objects, people\nand everyday life.',
          zh: '探索物件、人与\n日常生活之间的关系。',
        },
        layout: { span: 4, gridX: 'center', width: '640px', align: 'center', typeStyle: 'custom-work-statement' },
      }] },
    { id: 'work-covers', name: '作品封面', type: 'section', layout: {},
      items: covers.map(([projectId, name, file, ratio, x, y, cropZoom]): Item => ({
        id: `work-${projectId}`, type: 'image', name, projectId,
        src: `/projects/${revisedCoverFiles.get(file) ?? file}`,
        layout: { span: 2, ratio, fit: 'cover', x, y, cropZoom },
        overrides: { mobile: { span: 4 } },
      })) },
  ],
};

export function updateWorkCoverPhotos(document: HomeDocument): HomeDocument {
  return {
    ...document,
    sections: document.sections.map(section => section.id !== 'work-covers' ? section : {
      ...section,
      items: section.items.map(item => {
        const file = item.src?.startsWith('/projects/') && revisedCoverFiles.get(item.src.slice('/projects/'.length));
        return file ? { ...item, src: `/projects/${file}` } : item;
      }),
    }),
  };
}
