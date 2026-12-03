export const carebeneRoot = '/projects/carebene/';

type CarebeneImage = [file: string, en: string, zh: string];

export const carebeneCredits = {
  productName: 'Flight Carry-on Rollator',
  briefYear: '2024',
  client: ['Kaibu Technology', '开步科技'],
  role: ['', ''],
  team: ['', ''],
} as const;

export const carebeneSections: {
  id: string;
  label: [string, string];
  title: [string, string];
  copy: [string, string];
  images: CarebeneImage[];
  displayLabel?: [string, string];
  note?: [string, string];
}[] = [
  {
    id: 'gallery',
    label: ['The Idea', '设计命题'],
    displayLabel: ['Project Overview', '项目背景与设计需求'],
    note: [
      'Client brief (7 April 2024): the primary audience was adults aged 55 and over in North America and Europe. The brief calls for walking support on uneven outdoor surfaces and seated rest, with clearance around the seat for a natural stride. It also records feedback that a bag under the seat can be hard to reach and calls for easier access to belongings.',
      '来源：《Suosi 产品设计需求书》（2024 年 4 月 7 日）。需求方将北美及欧洲 55 岁以上人群列为主要对象，提出在不平整的户外路面提供步行支撑、途中可坐下休息，并为迈步预留空间。需求书也记录了座下储物不易取拿的反馈，提出让随身物品更易取用。',
    ],
    title: ['Mobility without limits.', '让出行更自由。'],
    copy: [
      'The brief asks how a four-wheel rollator can support walking and seated rest, fold for travel and feel more like a personal mobility product. Comfort and dignity guide the design.',
      '设计从一个问题出发：四轮助行车如何兼顾行走支撑和坐下休息，又能折叠带走，并在外观上更接近日常出行用品？舒适与尊严是这份设计需求的出发点。',
    ],
    images: [],
  },
  {
    id: 'development',
    label: ['Design Development', '设计推演'],
    displayLabel: ['Design Exploration', '草图探索'],
    title: ['Frame, seating and folded form', '车架、座椅与折叠形态'],
    copy: ['', ''],
    images: [
      ['sketch-frame-variants', 'Frame and handle concept sketches', '车架与握把方案草图'],
      ['sketch-frame-colors', 'Frame proportions and color accents', '车架比例与配色推敲'],
      ['sketch-frame-linework', 'Frame alternatives in open and folded views', '不同车架方案的展开与折叠线稿'],
      ['sketch-seat-and-frame', 'Seat, backrest and frame studies', '座椅、靠背与车架方案'],
      ['sketch-folded-studies', 'Open and folded form studies', '展开与折叠形态推敲'],
      ['sketch-side-profiles', 'Side profiles and folded silhouettes', '侧面轮廓与折叠姿态'],
    ],
  },
  {
    id: 'concept-development',
    label: ['Concept Development', '选定方案与形态推演'],
    title: ['The selected direction', '最终选定方案'],
    copy: [
      'The selected concept board describes a more directional silhouette, stronger surface transitions and a small bag integrated into the backrest for easier access to personal items.',
      '选定方案原图以更有方向感的轮廓和更有力量感的曲面推敲整车造型，并将小包整合到靠背处，考虑随身物品的取拿与高度。',
    ],
    images: [
      ['selected-concept', 'Final selected concept', '最终选定方案'],
    ],
  },
  {
    id: 'folding',
    label: ['The Fold', '折叠结构'],
    displayLabel: ['Final Product', '最终产品'],
    title: ['From open frame to folded form', '从展开车架到紧凑折叠'],
    copy: [
      'Two views from the original render sequence show the change in footprint. The seat, frame and wheels sit closer together in the folded state.',
      '两张原始渲染采用同一视角，便于对照展开和折叠后的占用空间。收拢后，座面、车架与车轮靠得更近。',
    ],
    images: [
      ['fold-open', 'Open frame', '完全展开'],
      ['fold-closed', 'Folded frame', '完全折叠'],
    ],
  },
  {
    id: 'final-refinement',
    label: ['Final Refinement', '最终方案与尺寸图'],
    title: ['Proportions in both states', '展开与折叠时的整车比例'],
    copy: [
      'The original dimension drawing records the open and folded envelopes. The side view shows the triangular frame, while the studio render shows the folded silhouette.',
      '原始尺寸图记录展开与折叠状态的外廓。侧视图展示三角车架，整机渲染呈现收拢后的轮廓。',
    ],
    images: [
      ['dimensions', 'Original dimension drawing', '原始尺寸图'],
      ['frame-side', 'Side view of the triangular frame', '三角车架侧视图'],
      ['studio-folded', 'Folded silhouette · studio rendering', '折叠整机 · 棚拍式渲染'],
    ],
  },
  {
    id: 'details',
    label: ['Design Details', '设计细节'],
    title: ['Grip, seat and folding latch', '握把、座面与折叠锁扣'],
    copy: [
      'The brief prioritised grip angle and brake access during walking. It also called for a usable seat and backrest for rest, and for the latch to keep the folded frame together during storage.',
      '需求书把行走时的握持角度和刹车操作列为设计关注点，也要求座面与靠背支持途中休息，并通过锁扣让车架在收纳时保持折叠状态。',
    ],
    images: [
      ['studio-grip', 'Grip and brake lever', '握把与刹车操作杆'],
      ['seat', 'Seat and frame connection', '座面与车架连接'],
      ['rear', 'Backrest and rear frame', '靠背与车架后视'],
      ['fold-lock', 'Folding latch', '折叠锁扣'],
    ],
  },
  {
    id: 'scenarios',
    label: ['Compact for Travel', '旅行收纳'],
    displayLabel: ['Folding & Portability', '折叠与收纳运输'],
    title: ['A smaller footprint for travel', '为出行留出更多空间'],
    copy: [
      'The brief set a goal of making the folded rollator easier to store in a car and exploring overhead storage for air travel. The render shows the concept. The photographs document individual storage examples.',
      '需求书希望折叠后的助行车更容易放进汽车后备箱，并探索客舱行李架的收纳方式。主图是旅行收纳概念，实拍仅记录各自的收纳场景。',
    ],
    images: [
      ['scene-overhead', 'Overhead storage concept · rendering', '客舱行李架收纳概念 · 渲染'],
      ['photo-trunk', 'Car trunk storage · photograph', '后备箱收纳 · 实拍'],
      ['photo-overhead', 'Overhead bin storage · photograph', '客舱行李舱收纳 · 实拍'],
    ],
  },
  {
    id: 'in-context',
    label: ['Use Scenario', '日常出行'],
    displayLabel: ['User Experience', '真实使用场景'],
    title: ['Walking and taking a seat', '走一段路，坐一会儿'],
    copy: [
      'The project photographs show outdoor walking and seated rest. The indoor views show the rollator in use and its folded footprint beside everyday furniture.',
      '实拍记录了户外推行和坐下休息，也展示了助行车在室内使用以及折叠后放在家具旁的实际尺度。',
    ],
    images: [
      ['photo-outdoor', 'Walking outdoors', '户外推行'],
      ['photo-seated', 'Seated rest on a patio', '露台坐姿'],
      ['photo-home-use', 'Walking indoors', '室内推行'],
      ['photo-home-storage', 'Stored beside the dining table', '餐桌旁收纳'],
    ],
  },
];
