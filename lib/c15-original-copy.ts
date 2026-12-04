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
