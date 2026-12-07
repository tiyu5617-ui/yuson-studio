import type { CaseCopy } from './types';

export type VisooPlate = {
  src: string;
  size: readonly [number, number];
  alt: CaseCopy;
  caption?: CaseCopy;
};

export const visooProjectRoot = '/projects/visoo/';
export const visooFinalAssetRoot = visooProjectRoot + 'visual-study/';

export const visooChapters = {
  background: {
    number: '01', name: { zh: '设计背景', en: 'Design Background' },
    paragraphs: [
      { zh: '空间视频的出现，为影像记录带来了新的可能。随着摄像头与电子元件不断小型化，记录逐渐从传统相机走向更加日常、即时的使用状态。', en: 'Spatial video opened up new possibilities for recording. As cameras and electronic components became smaller, recording moved from conventional cameras toward more immediate, everyday use.' },
      { zh: '相比画质或功能的持续增加，我更关注拍摄设备与人的关系正在如何变化。当相机从手中进一步来到身体上，眼镜提供了一种特殊的可能——它天然接近人的观看视角。', en: 'My focus was on how the relationship between people and cameras was changing. As the camera moved from the hand onto the body, eyewear offered a particular possibility because it sits naturally close to the wearer’s point of view.' },
      { zh: '受到无线耳机独立使用、收纳与补能方式的启发，我开始思考记录设备与佩戴物件之间的关系：如何让记录融入日常，而不改变日常？', en: 'Wireless earbuds inspired me to consider how recording hardware could relate to a worn object. Their independent use, storage and charging raised a question. How can recording fit into everyday life without changing it?' },
    ],
  },
  research: {
    number: '02', name: { zh: '产品研究', en: 'Product Research' },
    paragraphs: [{ zh: '不同形态的影像设备，对应着不同的记录方式，也反映了设备与身体、使用场景之间的关系。', en: 'Different camera forms support different ways of recording and reflect how the device relates to the body and to the situation in which it is used.' }],
    conclusion: { zh: '保留眼镜原有的日常属性，同时让影像设备适应不同的记录需求。', en: 'Keep the everyday qualities of eyewear and let the camera adapt to different recording needs.' },
    provenance: { zh: '补充品类参考', en: 'Supplementary category references' },
  },
  exploration: {
    number: '03', name: { zh: '发散性设计探索', en: 'Design Exploration' },
    paragraphs: [
      { zh: '在设计初期，我并没有限定产品最终的形态，而是围绕眼镜与记录设备之间的关系展开不同方向的探索。', en: 'Early on, I explored several directions for the relationship between eyewear and recording devices, keeping the final form open.' },
      { zh: '通过对产品形态、佩戴方式及电子模块的不同组合进行尝试，寻找这种记录设备可能具有的形态与使用方式。', en: 'I tried different combinations of product forms, wearing positions and electronic modules to explore what the device could become and how it might be used.' },
    ],
  },
  direction: {
    number: '04', name: { zh: '方向选择', en: 'Design Direction' },
    paragraphs: [
      { zh: '一种更自然的融入。', en: 'A more natural fit.' },
      { zh: '在不同的设计方向中，我最终选择了更加接近日常眼镜的形态。', en: 'Of the directions I explored, I chose the one closest to everyday optical glasses.' },
      { zh: '相比强调科技属性的智能设备，或具有鲜明风格的太阳镜，我更希望 VISOO 是一件能够自然融入生活的物品，保留日常眼镜的熟悉感，让技术成为其中的一部分，而不是外观表达的主角。', en: 'I wanted VISOO to feel familiar in daily life. Its form draws on everyday eyewear, with the technology integrated into the object and kept visually quiet.' },
    ],
    keywords: 'Lightness · Transparency · Familiarity',
    provenance: { zh: '后期整理的设计意向参考', en: 'Visual direction references added for this edition' },
  },
  development: {
    number: '05', name: { zh: '形态深化', en: 'Form Development' },
    paragraphs: [{ zh: '在选定方向后，进一步推敲镜框比例、影像模块的体量及两者之间的形态关系。', en: 'After choosing the direction, I refined the frame proportions, the volume of the camera modules and how the two forms met.' }],
  },
  concept: {
    number: '06', name: { zh: '概念形成', en: 'Design Concept' },
    paragraphs: [
      { zh: '让眼镜依然是眼镜。', en: 'Keep glasses as glasses.' },
      { zh: '将影像记录功能集中于两个独立模块，在保留眼镜原有形态的同时，使记录设备获得更加灵活的使用方式。', en: 'Concentrating recording in two independent modules preserves the form of the glasses and gives the camera more ways to be used.' },
    ],
  },
  recording: {
    number: '07', name: { zh: '多形态记录', en: 'Recording Modes' },
    paragraphs: [{ zh: '通过独立的影像模块及配件组合，让同一套设备在佩戴、手持与固定拍摄之间切换，丰富日常影像记录的形式。', en: 'Independent camera modules and their supports let the same system move between wearable, handheld and stationary recording.' }],
  },
  charging: {
    number: '08', name: { zh: '收纳与补能', en: 'Storage & Charging' },
    paragraphs: [{ zh: '独立的记录模块搭配便携充电仓，使收纳与补能不再影响眼镜的日常佩戴。需要时取出，不使用时放回。', en: 'The portable charging case stores and charges the independent modules while the glasses can still be worn. Take them out when needed and return them after use.' }],
  },
  details: {
    number: '09', name: { zh: '设计细节', en: 'Design Details' },
    paragraphs: [{
      zh: '记录模块与镜框的连接、镜头与状态指示，以及透明镜框的比例与形态过渡。',
      en: 'The module attachment, camera window and indicator, and the proportions and transitions of the transparent frame.',
    }],
  },
  final: { number: '10', name: { zh: '最终设计', en: 'Final Design' } },
} as const;

const projectImage = (file: string, size: VisooPlate['size'], alt: CaseCopy, caption?: CaseCopy): VisooPlate =>
  ({ src: visooProjectRoot + file, size, alt, caption });

export const visooProjectPlates = {
  independentModules: projectImage('visoo-07.webp', [2800, 2800],
    { zh: '并列的两枚 VISOO 独立影像模块', en: 'Two independent VISOO camera modules side by side' },
    { zh: '独立影像模块', en: 'Independent Camera Modules' }),
  modulesAttached: projectImage('visoo-04.webp', [2800, 2800],
    { zh: '两枚影像模块连接在透明镜框两侧', en: 'Both camera modules attached to the transparent frame' }),
  // These square crops keep the complete grip and all tripod feet inside the frame.
  handheld: projectImage('visual-study/final-mode-handheld.webp', [960, 960],
    { zh: '充电仓与合拢握柄组装后的手持形态', en: 'The case attached to the closed grip in one hand' }),
  stationary: projectImage('visual-study/final-mode-stationary.webp', [1644, 1644],
    { zh: '装有记录设备的三脚架完全展开', en: 'The recording system on its fully deployed tripod' }),
  temple: projectImage('visual-study/original-detail-temple-junction.webp', [1870, 1235],
    { zh: '记录模块与镜框接触位置', en: 'Where the recording module meets the frame' },
    { zh: '记录模块与镜框的连接关系。', en: 'Module Attachment' }),
  lens: projectImage('visual-study/original-detail-camera-window.webp', [1740, 1020],
    { zh: '双模块的镜头窗口与外壳', en: 'Lens windows and housings on the two modules' },
    { zh: '镜头与状态指示区域。', en: 'Camera & Indicator' }),
  bridge: projectImage('visual-study/final-frame-detail.webp', [920, 580],
    { zh: '透明镜圈、鼻梁与鼻托细节', en: 'Translucent rims, bridge and nose pads' },
    { zh: '通透的镜框与克制的形态语言。', en: 'Frame & Transparency' }),
  finalHero: projectImage('visoo-03.webp', [2800, 2800],
    { zh: '从斜前方观看装有记录模块的 VISOO', en: 'Three-quarter view of VISOO with the camera modules attached' }),
  finalDetached: projectImage('visoo-05.webp', [2800, 2800],
    { zh: '两枚记录模块与透明镜框分离', en: 'The two recording modules detached from the translucent frame' }),
};

export const recordingLabels = [
  { name: { zh: '佩戴式记录', en: 'Wearable' }, note: { zh: '接近人眼的第一视角', en: 'First-person view near eye level' } },
  { name: { zh: '手持式记录', en: 'Handheld' }, note: { zh: '主动取景', en: 'Deliberate framing' } },
  { name: { zh: '固定式记录', en: 'Stationary' }, note: { zh: '固定视角', en: 'Fixed viewpoint' } },
] as const;

// Add the original selected-direction board and optional detail here when supplied by the designer.
export const selectedDirectionSketches: readonly VisooPlate[] = [];

export const visooEpilogue = {
  title: { zh: '从概念到实践', en: 'From Concept to Practice' },
  paragraphs: [
    { zh: 'VISOO 是一次关于可穿戴影像设备的概念探索。', en: 'VISOO was a concept exploration of wearable recording devices.' },
    { zh: '项目完成之后，我们团队迎来了光帆耳机的商业设计项目，也让我有机会将对可穿戴设备的思考延续到实际的产品设计中。', en: 'After completing VISOO, our team took on a commercial design project for 光帆 earphones. It gave me the opportunity to carry my thinking about wearables into product design practice.' },
  ],
  // Enable only when the genuine project resolves through the site's project registry.
  next: undefined as { projectId: string; plate: VisooPlate } | undefined,
};
