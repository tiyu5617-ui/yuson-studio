import type { CaseCopy } from './types';
import { visooFinalAssetRoot, type VisooPlate } from './visoo-final';

type License = 'CC BY 4.0' | 'CC BY-SA 4.0' | 'Pexels License';
type Reference = VisooPlate & {
  subject: string;
  author: string;
  page: string;
  license: License;
  edits: CaseCopy;
};

export const visooReferenceLicenses: Record<License, string> = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'Pexels License': 'https://www.pexels.com/license/',
};

const commons = 'https://commons.wikimedia.org/wiki/File:';
const pexels = 'https://www.pexels.com/photo/';
const crop = { zh: '裁切、调整尺寸并转为 WebP', en: 'Cropped, resized and converted to WebP' };
const resize = { zh: '调整尺寸并转为 WebP', en: 'Resized and converted to WebP' };

function reference(file: string, size: VisooPlate['size'], data: Omit<Reference, 'src' | 'size'>): Reference {
  return { src: visooFinalAssetRoot + file, size, ...data };
}

export const visooBackgroundReferences = [
  reference('final-background-wear.webp', [960, 1200], {
    subject: 'Youna Kang in Ray-Ban Meta glasses',
    alt: { zh: '活动现场佩戴 Ray-Ban Meta 眼镜的 Youna Kang', en: 'Youna Kang wearing Ray-Ban Meta glasses at an event' },
    caption: { zh: '可穿戴记录', en: 'Wearable recording' },
    author: 'Tessa Bury', page: commons + 'Youna_Kang_in_Ray-Ban_Meta_Glasses.jpg', license: 'CC BY 4.0', edits: crop,
  }),
  reference('final-background-earbuds.webp', [960, 1200], {
    subject: 'Wireless earbuds and charging case',
    alt: { zh: '两枚蓝色耳机放在打开的充电盒旁', en: 'Two blue earbuds beside an open charging case' },
    caption: { zh: '独立使用与收纳', en: 'Independent device' },
    author: 'Betül Üstün', page: pexels + 'close-up-of-wireless-earphones-and-case-16703772/', license: 'Pexels License', edits: crop,
  }),
];

export const visooResearchReferences = [
  reference('editorial-ref-ray-ban.webp', [1240, 406], {
    subject: 'Ray-Ban Meta', alt: { zh: 'Ray-Ban Meta 第一代眼镜', en: 'First-generation Ray-Ban Meta glasses' },
    caption: { zh: '佩戴式记录', en: 'Wearable' },
    author: 'CCadio', page: commons + 'Ray-Ban_Meta_Gen_1_smart_glasses_with_charging_case.jpg', license: 'CC BY 4.0',
    edits: { zh: '抠出眼镜并转为 WebP', en: 'Isolated the glasses on transparency and converted to WebP' },
  }),
  reference('editorial-ref-go3.webp', [623, 873], {
    subject: 'Insta360 GO 3', alt: { zh: 'Insta360 GO 3 与打开屏幕的 Action Pod', en: 'Insta360 GO 3 in the Action Pod with its screen flipped up' },
    caption: { zh: '独立式微型相机', en: 'Attachable' },
    author: 'Lexi Liang', page: commons + 'Insta360_GO3.png', license: 'CC BY-SA 4.0',
    edits: { zh: '裁去透明留白并转为 WebP', en: 'Trimmed the transparent padding and converted to WebP' },
  }),
  reference('editorial-ref-pocket3.webp', [271, 905], {
    subject: 'DJI Osmo Pocket 3', alt: { zh: 'DJI Osmo Pocket 3 的云台、镜头与握柄', en: 'The gimbal, lens and grip of the DJI Osmo Pocket 3' },
    caption: { zh: '手持式记录', en: 'Handheld' },
    author: 'Solomon203', page: commons + 'DJI_Osmo_Pocket_3_at_Cultural_%26_Creative_Blvd._20260403_134227.jpg', license: 'CC BY-SA 4.0',
    edits: { zh: '沿真实轮廓抠出机身与握柄并转为 WebP', en: 'Isolated the camera and grip on transparency and converted to WebP' },
  }),
];

export const visooDirectionReferences = [
  reference('final-direction-01.webp', [900, 1350], {
    subject: 'Woman wearing eyeglasses', alt: { zh: '柔和窗光下佩戴半透明镜框的人像', en: 'A portrait with translucent frames in soft window light' },
    author: 'Cristobal Escobar', page: pexels + 'woman-wearing-eyeglasses-1841847/', license: 'Pexels License', edits: resize,
  }),
  reference('final-direction-02.webp', [788, 352], {
    subject: 'Eyeglasses on white', alt: { zh: '细金属镜框的正视图', en: 'A front view of thin metal frames' },
    author: 'GlassesShop GS', page: pexels + 'eyeglasses-on-white-25651729/', license: 'Pexels License', edits: crop,
  }),
  reference('final-direction-03.webp', [810, 608], {
    subject: 'Yellow frame eyeglasses', alt: { zh: '半透明琥珀色镜圈与铰链局部', en: 'Translucent amber rim and hinge detail' },
    author: 'icon0 com', page: pexels + 'yellow-frame-eyeglasses-on-white-surface-1393307/', license: 'Pexels License', edits: crop,
  }),
  reference('final-direction-04.webp', [900, 750], {
    subject: 'White cup and saucer', alt: { zh: '米白色低对比光线下的陶瓷杯与碟', en: 'A ceramic cup and saucer in soft neutral light' },
    author: 'Artem Podrez', page: pexels + 'a-white-cup-on-a-saucer-6800935/', license: 'Pexels License', edits: crop,
  }),
];
