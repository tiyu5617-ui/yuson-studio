export const c15BehanceSource = 'https://www.behance.net/gallery/252381955/eufy-c15lawn-mower';

// Behance text module 1, with sentence boundaries retained for placement across the case.
export const c15OriginalCopy = {
  title: 'eufy c15\u00a0lawn mower',
  overview: 'This is the all-new eufy C15 smart lawn mower, tailored for entry-level users and small-yard lawn scenarios. It inherits the brand’s consistent family design language of approachability and quietness, centered on the concept of an “intelligent and caring garden companion.”',
  navigation: 'Equipped with the exclusive Vision FSD full-vision navigation system, it enables accurate mapping and intelligent obstacle avoidance without boundary wires, gently detecting and avoiding people, pets and obstacles, while protecting the tranquility of the home environment with low-noise operation.',
  form: 'The design incorporates more protective elements, adopting soft integrated curves and rounded corners to soften the cold feel of tech machinery, ensuring stable outdoor movement while reducing visual intrusiveness in home settings.',
  use: 'Combined with IPX6 weather-resistant protection, it adapts naturally to various family garden scenarios in an approachable, safe and hassle-free way, perfectly meeting entry-level users’ practical and aesthetic needs.',
  category: 'Smart Cleaning',
  year: '2025',
  designers: ['Yuan Jianshen / Pan Boyuan', 'Yuan Yongcong / Xie ziyang'],
  // English from Behance text module 11. Chinese from the local modeling-constraints board.
  fieldOfView: 'In a compact body layout, the camera field of view imposes strong constraints on the overall design. It is necessary to preserve the original body styling while ensuring the camera field of view is free from occlusion and interference, and reserving sufficient space for internal structural layout.',
  fieldOfViewZh: '紧凑机身下，摄像头视场对整机造型约束极强。需在维持机身造型的前提下，保证摄像头视场不受遮挡干扰，同时为内部结构堆叠预留充足空间。',
  // English labels embedded in Behance image module 4.
  referenceLabels: ['Protective Visual Language', 'Intelligent FOV', 'Family Styling'],
} as const;

export const c15TranslatedCopy = {
  overview: 'eufy C15 是一款面向入门用户和小型庭院的智能割草机。它延续品牌亲和、安静的家族设计语言，以「智能、体贴的庭院伙伴」为设计概念。',
  navigation: 'Vision FSD 全视觉导航支持无边界线建图和避障，可识别并避让行人、宠物及障碍物。低噪声运行减少对庭院日常活动的干扰。',
  form: '一体化曲面和圆角包覆削弱了机械设备的冰冷感。防护元素兼顾户外移动的稳定性，并减轻产品在居家环境中的视觉侵扰。',
  use: 'IPX6 防水保护使整机适应多种家庭庭院场景。易于上手的操作和亲和的外观回应了入门用户的使用和审美需求。',
  fieldOfView: c15OriginalCopy.fieldOfViewZh,
  referenceLabels: ['防护造型语言', '智能感知视场', '家族造型'],
} as const;

/**
 * Copy for the Pixso art-directed C15 case study (desktop 6:6 / mobile 25:96).
 * The artboards contain leftover VISOO text and an outdated year/name set;
 * this copy keeps the C15-specific facts from c15OriginalCopy.
 */
export const c15EditorialCopy = {
  zh: {
    lead: '在约束中，找到更低、更亲和的姿态。',
    overview: 'eufy C15 是一款采用纯视觉感知技术的智能割草机器人，定位于更具价格竞争力的产品系列。此次设计基于全新的底盘架构，在既定的工程条件与紧凑的开发周期下，寻求产品差异化、智能化特征与品牌家族语言之间的平衡。',
    labels: { client: '客户', year: '年份', designers: '设计师', contribution: '贡献' },
    client: '概念设计',
    designers: ['袁健燊', '潘柏元', '袁永聪', '谢梓洋'],
    contribution: ['概念开发', '工业设计', '用户体验', '制造量产'],
    colophon: '于所思完成的设计。',
    explorationTitle: '草图探索',
    explorationCaption: '围绕差异化、智能化与家族化展开造型探索，最终选择更低趴、亲和的产品姿态。通过凸起的视觉模组与内凹的前部区域，突出核心功能，同时打破原先的大斜面。',
    structureCaption: '纯视觉模组的视野范围、内部堆叠及防水结构，共同限定了产品的造型空间。全新的底盘与下移的视觉模组，为 C15 更低趴的产品姿态创造了条件。',
    detailCaption: '通过前部面板的分割和机身曲面的变化，我让视觉模组微微凸出，形成类似机器人头部的特征。相比之前的方案，我希望 C15 更有力量感，同时保留 eufy 原有的亲和感。',
    automaticCharging: '自动充电',
    fieldTitle: '从设计到现实',
    fieldBody: '从早期的形态探索到最终量产，C15 逐渐走出设计画面，进入真实的户外环境。',
    reflection: [
      'C15 对我来说是一次很特别的设计经历。在大约一个半月的时间里，我们需要完成从草图、方案确定到工厂交付的整个过程。紧凑的开发周期也意味着，有些设计细节并没有足够的时间去反复推敲。',
      '回过头来看，这次项目让我重新认识了时间分配的重要性。尤其是在三维建模阶段，如何更高效地验证想法，以及如何在有限的时间内做出合理的取舍，都是我需要继续提升的地方。',
      '虽然过程中留下了一些遗憾，但也正是这次经历，让我对这类项目的设计流程有了更清晰的认识。我想，这些收获对之后的设计工作同样重要。',
    ],
  },
  en: {
    lead: 'A lower, more approachable stance.',
    overview: 'A vision-based robotic lawn mower in a more accessible product series. Built on a new chassis, the design balances differentiation, intelligent features and the eufy family language within established engineering constraints and a compressed schedule.',
    labels: { client: 'Client', year: 'Year', designers: 'Designers', contribution: 'Contribution' },
    client: 'Concept design',
    designers: ['Yuan Jianshen', 'Pan Boyuan', 'Yuan Yongcong', 'Xie Ziyang'],
    contribution: ['Concept development', 'Industrial design', 'User experience', 'Manufacturing'],
    colophon: 'Designed at SUOSI.',
    explorationTitle: 'Sketch exploration',
    explorationCaption: 'Exploration across differentiation, intelligence and family identity led to a lower, more approachable stance. A raised vision module and a recessed front give the core function a clear focus while breaking away from the former continuous slope.',
    structureCaption: 'The field of view, internal stack and waterproof enclosure of the pure-vision module together define the product’s formal space. A new chassis and a lower vision module make C15’s lower-profile stance possible.',
    detailCaption: 'By dividing the front panel and reshaping the body surfaces, I gave the vision module a slight projection that recalls a robot’s head. Compared with earlier proposals, I wanted C15 to feel more confident while retaining eufy’s approachable character.',
    automaticCharging: 'Automatic charging',
    fieldTitle: 'From design to reality',
    fieldBody: 'From early form exploration to final production, C15 moves beyond the design canvas and into real outdoor environments.',
    reflection: [
      'C15 was a particularly memorable design experience for me. In roughly six weeks, we had to move from sketches and concept definition all the way to factory handoff. The compressed schedule also meant that some design details did not have enough time to be reconsidered.',
      'Looking back, this project changed how I understand the allocation of time. In 3D modelling in particular, validating ideas more efficiently and making reasonable trade-offs within a limited schedule are things I still want to improve.',
      'Although some regrets remain about the process, this experience also gave me a clearer understanding of the design workflow for this kind of project. I believe these lessons will be just as valuable in my future design work.',
    ],
  },
} as const;
