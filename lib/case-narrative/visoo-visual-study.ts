import type { CaseCopy } from './types';

export const visooStudyRoot = '/projects/visoo/visual-study/';

export type VisualPhaseCopy = { title: CaseCopy; description?: CaseCopy; provenance: CaseCopy };

export const visooPhaseCopy = {
  background: {
    title: { zh: '取景，从眼前到手中', en: 'Recording, from the eye to the hand' },
    description: { zh: '从随身到手持，三种设备形态对应三种取景关系。', en: 'Three camera types show what happens when the recording position moves from the body to the hand.' },
    provenance: { zh: '后期补充品类参考 · 定性分析', en: 'Retrospective category references and qualitative analysis' },
  },
  scenarios: {
    title: { zh: '随行动记录，或主动取景', en: 'A view to follow or to set' },
    provenance: { zh: '外部场景参考', en: 'External scenarios, for reference' },
  },
  exploration: {
    title: { zh: '镜框、连接与独立模组', en: 'Frame, attachment, module' },
    description: { zh: '把原始草图拆成三个可单独阅读的造型方向。', en: 'Three lines of exploration pulled from the original sketch board.' },
    provenance: { zh: '原始草图局部', en: 'Crops from the original sketches' },
  },
  concept: {
    title: { zh: '让相机在不同载体之间切换', en: 'A camera that changes support' },
    description: { zh: '镜架继续负责佩戴，记录功能独立到可以换位的模块。', en: 'Eyewear stays the wearable support while the recording function moves into detachable modules.' },
    provenance: { zh: '依据原始概念制作的补充示意 · 待确认', en: 'Supplementary diagram based on the original concept, pending review' },
  },
  system: {
    title: { zh: '同一组记录模块', en: 'One set of recording modules' },
    description: { zh: '双模块接上镜架用于佩戴，转入充电盒后接续收纳和手持。', en: 'The modules seat on the frame for wearing or in the case for storage and handheld use.' },
    provenance: { zh: '原始产品抠图 · 补充系统关系示意', en: 'Original product cutouts and a supplementary system diagram' },
  },
  experience: {
    title: { zh: '佩戴、拆卸、手持取景', en: 'Wear, detach, frame by hand' },
    provenance: { zh: '原片帧与项目使用图', en: 'Stills from the original film and a project use image' },
  },
  details: {
    title: { zh: '镜腿与光学窗口', en: 'At the temple and the lens' },
    description: { zh: '透明外缘、浅色壳体与深色窗口，把结构层次集中在镜腿前端。', en: 'The transition from clear edges to pale housing and dark lenses defines the visible layering.' },
    provenance: { zh: '原始渲染局部 · 补充细节标注', en: 'Original render crops and supplementary annotations' },
  },
  final: {
    title: { zh: 'VISOO 最终设计', en: 'The complete VISOO system' },
    provenance: { zh: '原始项目渲染', en: 'Original project render' },
  },
} satisfies Record<string, VisualPhaseCopy>;

type Plate = {
  file: string;
  size: readonly [number, number];
  label: CaseCopy;
  note: CaseCopy;
};

type ReferencePlate = Plate & {
  author: string;
  source: string;
  license: { name: string; url: string };
  treatment: CaseCopy;
};

const ccBy = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const ccBySa = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const pexels = { name: 'Pexels License', url: 'https://www.pexels.com/license/' };
const cropped = { zh: '重裁与缩放', en: 'Cropped and resized' };
const scenarioTreatment = { zh: '缩放，页面轻度调色', en: 'Resized with subtle color grading in the layout' };

// These are retrospective category and scene references added for this edition.
export const deviceReferences = [
  {
    file: 'reference-product-ray-ban-meta-gen-1.webp', size: [1200, 900],
    label: { zh: 'Ray-Ban Meta 第一代', en: 'Ray-Ban Meta Gen 1' },
    note: { zh: '镜框佩戴 · 取景随头部转动', en: 'Worn as eyewear · view follows the head' },
    source: 'https://commons.wikimedia.org/wiki/File:Ray-Ban_Meta_Gen_1_smart_glasses_with_charging_case.jpg',
    author: 'CCadio', license: ccBy, treatment: cropped,
  },
  {
    file: 'reference-product-gopro-hero13-black.webp', size: [1200, 900],
    label: { zh: 'GoPro HERO13 Black', en: 'GoPro HERO13 Black' },
    note: { zh: '独立机身 · 通过支架选择机位', en: 'Separate camera body · mount sets the position' },
    source: 'https://commons.wikimedia.org/wiki/File:GoPro_H%C3%A9ro_13_Black_-_02.jpg',
    author: 'François de Dijon', license: ccBySa, treatment: cropped,
  },
  {
    file: 'reference-product-dji-osmo-pocket.webp', size: [1200, 900],
    label: { zh: 'DJI Osmo Pocket 初代', en: 'DJI Osmo Pocket, first generation' },
    note: { zh: '手握机身 · 通过云台镜头主动构图', en: 'Handheld body · gimbal head for deliberate framing' },
    source: 'https://commons.wikimedia.org/wiki/File:DJI_Osmo_Pocket.jpg',
    author: 'Jedesto', license: ccBySa,
    treatment: { zh: '重裁、缩放与补边', en: 'Cropped, resized and padded' },
  },
] satisfies readonly ReferencePlate[];

export const sceneReferences = [
  {
    file: 'reference-scene-pov.webp', size: [1200, 800],
    label: { zh: '让视角随行动前进', en: 'A view that moves with the person' },
    note: { zh: '第一视角 · 双手继续完成眼前的动作', en: 'First-person view · hands stay with the activity' },
    source: 'https://www.pexels.com/photo/close-up-of-bicycle-handlebars-on-sunny-day-33865638/',
    author: 'Jonathan Borba', license: pexels, treatment: scenarioTreatment,
  },
  {
    file: 'reference-scene-eyewear.webp', size: [1400, 933],
    label: { zh: '进入日常佩戴', en: 'An everyday object' },
    note: { zh: '眼镜首先要融入已有的佩戴习惯', en: 'The frame fits into an existing habit' },
    source: 'https://www.pexels.com/photo/a-cup-of-coffee-and-eyeglasses-beside-a-laptop-keyboard-5208875/',
    author: 'kaboompics', license: pexels, treatment: scenarioTreatment,
  },
  {
    file: 'reference-scene-handheld.webp', size: [1200, 800],
    label: { zh: '把机位从视线中释放', en: 'Aim independently of the line of sight' },
    note: { zh: '手持 · 可以先看画面，再决定角度', en: 'Handheld · check the frame before committing to an angle' },
    source: 'https://www.pexels.com/photo/person-filming-outdoors-with-smartphone-camera-33928939/',
    author: 'Ehaan Dewa', license: pexels, treatment: scenarioTreatment,
  },
] satisfies readonly ReferencePlate[];

export const sketchStudies = [
  {
    file: 'original-sketch-frame-families.webp', size: [518, 346],
    label: { zh: '镜框轮廓', en: 'Frame silhouettes' },
    note: { zh: '镜圈比例与镜腿过渡', en: 'Rim proportions and temple transitions' },
  },
  {
    file: 'original-sketch-temple-placement.webp', size: [550, 313],
    label: { zh: '镜腿安装位置', en: 'Temple placement' },
    note: { zh: '记录模块与连接点的关系', en: 'Camera placement around the attachment point' },
  },
  {
    file: 'original-sketch-module-shapes.webp', size: [435, 285],
    label: { zh: '独立模块外形', en: 'Detachable module forms' },
    note: { zh: '圆润外壳与配套部件的体量', en: 'Volume of the rounded housing and companion parts' },
  },
] satisfies readonly Plate[];

export const conceptSteps = [
  {
    file: 'diagram-concept-eyewear.svg', size: [440, 300],
    label: { zh: '镜架承担佩戴', en: 'Start with the frame' },
    note: { zh: '将相机移到接近视线的高度', en: 'Put the camera near the wearer’s eyeline' },
  },
  {
    file: 'diagram-concept-detachable.svg', size: [440, 300],
    label: { zh: '记录功能独立', en: 'Separate the camera' },
    note: { zh: '把记录模块移到可拆的镜腿连接处', en: 'Move recording to detachable temple modules' },
  },
  {
    file: 'diagram-concept-system.svg', size: [440, 300],
    label: { zh: '让模块切换载体', en: 'Change the support' },
    note: { zh: '同一组模块连接镜架或手持装置', en: 'The same modules move between eyewear and grip' },
  },
] satisfies readonly Plate[];

export const moduleLabels = [
  { title: { zh: '镜架', en: 'Frame' }, note: { zh: '贴近观看方向的佩戴载体', en: 'Worn support near the line of sight' } },
  { title: { zh: '双记录模块', en: 'Recording modules' }, note: { zh: '装到镜架或收纳于充电盒', en: 'Seat on the frame or in the case' } },
  { title: { zh: '充电盒与握柄', en: 'Case and grip' }, note: { zh: '接续收纳与手持使用', en: 'Continue into storage and handheld use' } },
] as const;

export const recordingModulesCutout = {
  file: 'original-cutout-recording-modules.webp', size: [589, 412],
  label: { zh: '两枚分离的 VISOO 记录模块', en: 'Two detached VISOO recording modules' },
} as const;

export const useSequence = [
  {
    file: 'original-film-attached.webp', size: [960, 960],
    label: { zh: '模块就位', en: 'Wear' },
    note: { zh: '两侧模块沿镜腿贴合', en: 'The two modules sit against the temples' },
  },
  {
    file: 'original-film-detached.webp', size: [960, 960],
    label: { zh: '分离相机', en: 'Detach' },
    note: { zh: '从镜架取下两个记录模块', en: 'Lift the two recording modules away' },
  },
  {
    file: 'original-use-handheld-flow.webp', size: [1200, 960],
    label: { zh: '手持取景', en: 'Frame by hand' },
    note: { zh: '充电盒与握柄接续手持拍摄', en: 'The case and grip support handheld shooting' },
  },
] satisfies readonly Plate[];

export const detailStudies = [
  {
    file: 'original-detail-temple-junction.webp', size: [1870, 1235],
    label: { zh: '镜腿与模组的交界', en: 'Temple and housing junction' },
    note: { zh: '浅色模组沿镜腿延伸，镜圈保持连续。', en: 'The pale housing extends along the temple, leaving the rim continuous.' },
  },
  {
    file: 'original-detail-camera-window.webp', size: [1740, 1020],
    label: { zh: '深色相机窗口', en: 'Dark camera windows' },
    note: { zh: '深色窗口被浅色壳体包围，和镜架的通透外缘形成反差。', en: 'The dark windows sit inside pale shells, contrasting with the clear frame edges.' },
  },
] satisfies readonly Plate[];

// Visual samples derived from the render palette. Actual finish and material specifications are pending.
export const cmfSamples = [
  { color: '#dce6df', label: { zh: '透明偏冷的镜架', en: 'Cool translucent frame' }, note: { zh: '可见边缘高光', en: 'Visible edge highlights' } },
  { color: '#bdc9be', label: { zh: '浅灰绿模组外壳', en: 'Pale gray-green housing' }, note: { zh: '柔和的漫反射观感', en: 'Soft diffuse appearance' } },
  { color: '#273732', label: { zh: '深色光学窗口', en: 'Dark optical windows' }, note: { zh: '局部对比集中在镜头处', en: 'Contrast concentrates at the lenses' } },
] as const;
