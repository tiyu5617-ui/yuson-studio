import type { Language } from './project-translations';

// Case narrative from YUSON Future Lab, mapped to the portfolio's stable project IDs.
type Copy = { opening: string; outcome?: string };
const copy: Record<string, Record<Language, Copy>> = {
  visoo: {
    en: { opening: 'A modular everyday recording system that separates the camera module from smart glasses, so recording, charging and handheld use can work independently.', outcome: 'The camera attaches magnetically to the glasses for hands-free recording, or fits into a charging case for handheld shooting.' },
    zh: { opening: '一个模块化日常记录系统，将摄像模组从智能眼镜中独立出来，让眼镜继续被佩戴，让记录、补能与手持拍摄可以独立完成。', outcome: '记录模组可以磁吸安装在眼镜上，也可以取下手持拍摄，并通过充电盒收纳与补能。' },
  },
  'eufy-c15': {
    en: { opening: 'A boundary-wire-free smart lawn mower for small residential lawns. Vision FSD maps the lawn and avoids obstacles, while quiet operation suits the home environment.', outcome: 'Soft integrated surfaces and rounded protective edges give outdoor technology a more approachable form.' },
    zh: { opening: '一款无需边界线的智能割草机器人，面向小型家庭草坪。视觉导航用于建图和避障，低噪声运行为庭院保留安静。', outcome: '连贯的柔和曲面与圆润的防护边缘，让户外设备更容易融入日常庭院。' },
  },
  node: {
    en: { opening: 'A modular AI interface studied through ergonomic mockups, interaction tests and a manufacturable hardware architecture.' },
    zh: { opening: '一个模块化 AI 硬件界面探索，通过人机模型、交互测试与可制造结构研究智能硬件的实体入口。' },
  },
  moca: {
    en: { opening: 'A portable full-body motion capture system built around wearable sensor modules, automatic body-point recognition and a unified charging workflow.', outcome: 'Seventeen sensors and the receiver return to a single charging case. Consistent geometry, tactile texture and restrained status lighting help clarify setup, charging and transport.' },
    zh: { opening: '一套围绕可穿戴传感模块、自动点位识别与统一充电流程构建的便携式全身动作捕捉系统。', outcome: '十七枚传感器和接收器归入同一个充电箱，统一的造型、触感纹理和状态灯让部署、充电与携带流程更清楚。' },
  },
  qinliy: {
    en: { opening: 'A cat water fountain study that refines the everyday drinking object through softer domestic geometry, visible water flow and easier cleaning.', outcome: 'A calm basin, softened edges and a readable flow structure balance pet interaction with daily refilling and cleaning.' },
    zh: { opening: '一个宠物饮水机设计研究，通过更柔和的家居几何、清晰的水流关系与更易清洁的结构，重新整理日常饮水物件。', outcome: '简洁的水盆、柔和的边缘与清楚的水流路径，兼顾宠物饮水和日常加水、清洁。' },
  },
  origo: {
    en: { opening: 'A performance laptop proposal that brings the hinge, port layout, rear ventilation and light accents into one calm technical language.', outcome: 'Layered metal surfaces, continuous vents and a precise blue light accent express performance with restraint.' },
    zh: { opening: '一款高性能笔记本提案，将转轴、接口、后部散热和低调灯效组织成一致的设计语言。', outcome: '层叠金属表面、连续散热格栅与精细的蓝色灯光，以克制的方式传达性能感。' },
  },
};
export function futureLabCaseCopy(id: string, language: Language): Copy | undefined {
  return copy[id]?.[language];
}