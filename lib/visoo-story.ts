import { casePageKey } from './editable-case';
import { galleryImageSize } from './gallery-media';
import type { Language } from './project-translations';
import { siteImage } from './site-content';
import { visooPortraits } from './visoo-portraits';

const root = '/projects/visoo/';

type Bilingual = Record<Language, string>;

export const visooFilmPoster = root + 'visoo-05.webp';
export const visooPerspective: Bilingual = {
  en: 'Designed to move naturally between wearable and handheld perspectives.',
  zh: '在佩戴视角和手持视角之间自然切换。',
};

function image(id: string, file: string, alt: Bilingual) {
  const original = root + file;
  const selected = visooPortraits.find(item => item.src === original);
  const src = siteImage(`${casePageKey('visoo', id)}.image.0`, original);
  const size = galleryImageSize(src) ?? (selected ? [selected.width, selected.height] : galleryImageSize(original));
  return { id, src, alt, width: size?.[0], height: size?.[1] };
}

export function visooStoryImages() {
  return {
    hero: image('hero', 'visoo-hero.webp', {
      en: 'Front view of the VISOO glasses with the recording modules attached',
      zh: 'VISOO 眼镜与已连接的记录模块正面渲染',
    }),
    object: [
      image('gallery-2-1', 'render-selection/frame-angle.webp', {
        en: 'Three-quarter view of the VISOO frame and recording modules',
        zh: 'VISOO 镜框与记录模块的斜角渲染',
      }),
      image('gallery-2-0', 'render-selection/wearing-form.webp', {
        en: 'VISOO glasses worn on a dark model head',
        zh: '深色模特头部佩戴 VISOO 眼镜',
      }),
    ],
    transformation: [
      {
        image: image('gallery-3-0', 'visoo-04.webp', {
          en: 'Recording modules attached to the sides of the VISOO frame',
          zh: '记录模块连接于 VISOO 镜框两侧',
        }),
        title: { en: 'Attached', zh: '连接' },
        description: { en: 'The modules attach magnetically to the frame.', zh: '记录模块磁吸于镜框两侧。' },
      },
      {
        image: image('gallery-3-1', 'visoo-05.webp', {
          en: 'Recording modules separated from the VISOO frame',
          zh: '记录模块与 VISOO 镜框分离',
        }),
        title: { en: 'Detached', zh: '分离' },
        description: { en: 'Lift the modules away from the eyewear.', zh: '将记录模块从眼镜上取下。' },
      },
      {
        image: image('handheld-assembly', 'render-selection/charging-system.webp', {
          en: 'Exploded view of the VISOO battery case and grip',
          zh: 'VISOO 电池盒与握柄的分解渲染',
        }),
        title: { en: 'Handheld', zh: '手持' },
        description: { en: 'Battery case and grip, shown in an exploded view.', zh: '电池盒与握柄的分解视图。' },
      },
    ],
    experience: [
      image('gallery-6-0', 'usage-wear.webp', {
        en: 'Person wearing the VISOO glasses',
        zh: '佩戴 VISOO 眼镜的人物照片',
      }),
      image('gallery-6-1', 'usage-handheld.webp', {
        en: 'The VISOO recording system held in one hand',
        zh: '单手握持 VISOO 记录设备',
      }),
    ],
    details: [
      image('gallery-4-0', 'render-selection/connection-detail.webp', {
        en: 'Close-up of the VISOO temple and frame connection',
        zh: 'VISOO 镜腿与镜框连接处的特写',
      }),
      image('gallery-4-1', 'render-selection/magnetic-assembly.webp', {
        en: 'Detail of the magnetic assembly',
        zh: '磁吸组件的局部拆解图',
      }),
    ],
    system: {
      overview: image('system-overview', 'system-overview.png', {
        en: 'Complete VISOO system with the glasses, charging case and grip',
        zh: 'VISOO 眼镜、充电盒与握柄的完整设备组合',
      }),
      main: image('gallery-5-0', 'visoo-08.webp', {
        en: 'VISOO charging case and detached recording modules',
        zh: 'VISOO 充电盒与独立记录模块的组合渲染',
      }),
      charging: image('gallery-5-1', 'render-selection/charging-system.webp', {
        en: 'Detail of the charging case from the handheld assembly render',
        zh: '手持组件渲染中的充电盒局部',
      }),
      tripod: image('gallery-6-2', 'render-selection/tripod-form.webp', {
        en: 'VISOO recording system supported by its tripod',
        zh: '装在三脚架上的 VISOO 记录设备',
      }),
    },
    sketches: image('gallery-1', 'visoo-sketch-exploration.webp', {
      en: 'Original VISOO studies of the frame, modules and attachment points',
      zh: 'VISOO 镜框、记录模块和连接位置的原始探索草图',
    }),
    formReferences: [
      image('form-reference-01', 'form-reference-01.jpg', {
        en: 'Slender dark object with a loop strap and metal tip',
        zh: '带环形挂绳与金属端头的深色细长物件',
      }),
      image('form-reference-02', 'form-reference-02.jpg', {
        en: 'Wearable visor with a sculpted light-colored frame',
        zh: '配有浅色曲面支架的可穿戴面罩',
      }),
    ],
  };
}

export type VisooStoryImage = ReturnType<typeof image>;

export const visooFinalCreditKeys = { role: 'project.visoo.role', credits: 'project.visoo.credits' } as const;
