import type { CasePage } from './case-presentation';
import type { Project } from './projects';
import type { Language } from './project-translations';

type Bilingual = [en: string, zh: string];
type Section = {
  id: string;
  label: Bilingual;
  media: string[];
  title?: Bilingual;
  body?: Bilingual;
  split?: boolean;
};

const sections: Record<string, Section[]> = {
  'navos-fx20': [
    { id: 'launch-film', label: ['Product launch film', '产品发布影片'], media: ['film'],
      body: ['Film and stills by PXN.', '影片及画面截帧来自 PXN 莱仕达。'] },
  ],
  visoo: [
    { id: 'background', label: ['Project background', '项目背景'], media: ['gallery-0'], split: true,
      title: ['Intelligent features should not interrupt everyday eyewear.', '智能功能不应该打断眼镜的日常佩戴。'],
      body: ['For people who wear prescription glasses, charging the camera should not mean taking their glasses off. That tension led to separating the recording module from the eyewear.', '对长期佩戴近视眼镜的人来说，相机充电不应该意味着摘下眼镜。VISOO 从这个矛盾出发，将记录模块与镜架分离。'] },
    { id: 'development', label: ['Concept development', '概念与草图'], media: ['gallery-1'],
      title: ['Let the recording module work independently.', '让记录模块独立工作。'] },
    { id: 'system', label: ['Design development', '设计深化'], media: ['gallery-2', 'gallery-3', 'gallery-4', 'gallery-5'],
      title: ['Everyday glasses, detachable cameras and a charging case.', '日常眼镜、可拆卸相机与充电收纳盒。'] },
    { id: 'experience', label: ['User experience', '使用体验'], media: ['gallery-6', 'film'],
      title: ['The module switches between wearing, handheld use and storage.', '在佩戴、手持与收纳之间切换。'] },
    { id: 'final-design', label: ['Final design', '最终方案'], media: ['gallery-7'],
      title: ['A product system, not a single object.', '最终方案呈现的是一套完整系统。'] },
  ],
  'eufy-c15': [
    { id: 'research', label: ['Style & competitive research', '风格与竞品研究'], media: ['style-research', 'visual-language', 'competitive-analysis'],
      title: ['A clearer direction within the eufy family.', '在家族化语言中建立新的产品识别。'],
      body: ['The study compared exposed technology, rugged tools and more domestic forms. The selected direction kept the low stance and legible functions, while softening the more aggressive outdoor cues.', '前期比较了外露科技、硬朗工具和更家居化的形态。最终保留低重心与明确的功能分区，同时收敛户外装备常见的攻击性。'] },
    { id: 'development', label: ['Concept development', '概念与造型探索'], media: ['design-exploration', 'modeling-constraints'] },
    { id: 'prototype', label: ['CMF & prototyping', 'CMF 与样机验证'], media: ['prototype-0'] },
    { id: 'final-design', label: ['Final design', '最终方案'], media: ['gallery-0', 'gallery-1', 'gallery-2', 'gallery-3', 'gallery-4'],
      title: ['A lower stance with a clearly defined sensing area.', '更低的姿态，更明确的感知区域。'] },
    { id: 'experience', label: ['Product in context', '庭院场景与充电'], media: ['gallery-5', 'gallery-6', 'context-film', 'mowing-paths', 'garden-context'] },
  ],
  moca: [
    { id: 'wearable', label: ['Wearable experience', '穿戴体验'], media: ['system-0-0', 'wearable-', 'attachment-0'],
      title: ['A system that moves with the wearer.', '一套能随使用者移动的动捕系统。'] },
    { id: 'sensor', label: ['System & module design', '系统与传感模块'], media: ['sensor-introduction', 'sensor-'] },
    { id: 'charging', label: ['Charging workflow', '收纳与充电流程'], media: ['system-0-1', 'charging-', 'assembly-film'],
      title: ['The case is part of deployment.', '收纳盒是系统部署的一部分。'],
      body: ['Dedicated positions make it easier to locate, recover and charge the modules and check that the kit is complete.', '每个模块都有明确的位置，便于取用、回收和充电，也能快速确认整套设备是否齐全。'] },
    { id: 'application', label: ['Motion & application', '动作与应用'], media: ['application-0', 'motion-demos'] },
    { id: 'final-design', label: ['Final design', '最终方案'], media: ['closing-0'] },
  ],
  origo: [
    { id: 'development', label: ['Form exploration', '形态与概念转译'], media: ['gallery-0', 'gallery-1', 'gallery-2'],
      title: ['A continuous arc translates Origin into form.', '用贯穿机身的弧线转译 Origin。'],
      body: ['The idea of convergence becomes a surface relationship across the lid, rather than a literal image of a black hole.', '黑洞是概念来源。汇聚的关系被转译为机身表面的弧线，而不是直接复刻黑洞造型。'] },
    { id: 'details', label: ['Performance details', '性能结构细节'], media: ['gallery-4', 'gallery-5', 'gallery-6', 'gallery-7'],
      title: ['The hinge, ports and ventilation form one architecture.', '将转轴、接口与散热组织为统一结构。'] },
    { id: 'final-design', label: ['CMF & final design', 'CMF 与最终方案'], media: ['gallery-3', 'film'] },
  ],
  qinliy: [
    { id: 'development', label: ['Product form', '产品形态'], media: ['gallery-0', 'gallery-1'], split: true },
    { id: 'details', label: ['Assembly & structure', '装配与结构'], media: ['gallery-2'] },
    { id: 'experience', label: ['Everyday use', '日常使用'], media: ['gallery-3', 'film'] },
  ],
  hyperpet: [
    { id: 'development', label: ['Product form', '产品形态'], media: ['gallery-0'] },
    { id: 'details', label: ['Controls & construction', '控制与结构'], media: ['gallery-1', 'gallery-2'] },
    { id: 'experience', label: ['At home', '家居场景'], media: ['gallery-3'] },
  ],
  'mova-fresh-20': [
    { id: 'development', label: ['Family design', '家族设计'], media: ['gallery-0'] },
    { id: 'details', label: ['Sensing & feedback', '感知与反馈'], media: ['gallery-1', 'gallery-2', 'gallery-3'] },
    { id: 'experience', label: ['Everyday use', '日常使用'], media: ['gallery-5', 'gallery-4', 'gallery-6'] },
  ],
};

export function caseStorySections(project: Project, pages: CasePage[], language: Language) {
  const l = language === 'zh' ? 1 : 0;
  const remaining = new Map(pages.filter(page => page.chapter?.kind !== 'information').map(page => [page.id, page]));
  const configured = (sections[project.id] ?? []).flatMap(section => {
    const media = section.media.flatMap(pattern => Array.from(remaining).flatMap(([id, page]) => {
      const matches = id === pattern || id.startsWith(pattern.endsWith('-') ? pattern : pattern + '-');
      if (!matches) return [];
      remaining.delete(id);
      return [page];
    }));
    return media.length ? [{ id: section.id, label: section.label[l], title: section.title?.[l], body: section.body?.[l], split: section.split, media }] : [];
  });
  if (remaining.size) configured.push({
    id: 'additional-media', label: l ? '更多图像' : 'Additional visuals',
    title: undefined, body: undefined, split: undefined, media: Array.from(remaining.values()),
  });
  return configured;
}
