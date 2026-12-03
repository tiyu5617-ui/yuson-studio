export type WorkUpdateCategory = 'launch' | 'exhibition' | 'award' | 'press' | 'design-feature' | 'development';

export type WorkProjectUpdate = {
  id: string;
  projectId: string;
  category: WorkUpdateCategory;
  titleZh: string;
  titleEn: string;
  source: string;
  publishedAt: string;
  image: `/projects/${string}`;
  url?: `https://${string}`;
};

// Dates describe the linked publication. Use a project link only for an update published on this site.
export const workProjectUpdates: readonly WorkProjectUpdate[] = [
  {
    id: 'qinliy-behance-industrial-design',
    projectId: 'qinliy',
    category: 'design-feature',
    titleZh: 'Qinliy 猫咪饮水机入选 Behance 工业设计精选',
    titleEn: 'Behance features the Qinliy Cat Water Fountain',
    source: 'Behance',
    publishedAt: '2024-10-24',
    image: '/projects/qinliy/qinliy-04.webp',
    url: 'https://www.behance.net/gallery/210865109/Qinliy-Cat-Water-Fountain',
  },
  {
    id: 'qinliy-yanko-design-coverage',
    projectId: 'qinliy',
    category: 'press',
    titleZh: 'Yanko Design 报道 Qinliy 猫咪饮水机',
    titleEn: 'Yanko Design covers the Qinliy Cat Water Fountain',
    source: 'Yanko Design',
    publishedAt: '2024-12-12',
    image: '/projects/qinliy/qinliy-01.webp',
    url: 'https://www.yankodesign.com/2024/12/12/this-quiet-smart-eco-friendly-cat-fountain-will-keep-your-pet-hydrated-and-happy-at-all-times/',
  },
  {
    id: 'igame-origo-original-launch',
    projectId: 'origo',
    category: 'launch',
    titleZh: '七彩虹发布 iGame Origo M15／M16 系列',
    titleEn: 'COLORFUL launches the iGame Origo M15 and M16',
    source: 'COLORFUL',
    publishedAt: '2025-05-21',
    image: '/projects/origo/hero-silver-angle.webp',
    url: 'https://www.colorful.cn/home/new?id=0096c0cf-9662-4ca0-9292-d551b7298d96',
  },
  {
    id: 'visoo-52audio-coverage',
    projectId: 'visoo',
    category: 'press',
    titleZh: '我爱音频网报道 VISOO 模块化空间视频眼镜',
    titleEn: '52audio covers VISOO’s modular camera glasses',
    source: '52audio',
    publishedAt: '2025-07-22',
    image: '/projects/visoo/visoo-hero.webp',
    url: 'https://www.52audio.com/archives/246799.html',
  },
  {
    id: 'mova-fresh-20-ifa-2025',
    projectId: 'mova-fresh-20',
    category: 'press',
    titleZh: 'MOVA Fresh 20 Vision 亮相 IFA 2025',
    titleEn: 'MOVA showcases Fresh 20 Vision at IFA 2025',
    source: 'Demirören News Agency',
    publishedAt: '2025-09-08',
    image: '/projects/mova-display/vision-panel-angle.webp',
    url: 'https://www.dha.com.tr/kurumsal/mova-ifa-2025te-urunlerini-sergiliyor-2715280',
  },
  {
    id: 'carebene-core77-coverage',
    projectId: 'carebene',
    category: 'press',
    titleZh: 'Core77 报道 Carebene Air Rover 折叠助行车',
    titleEn: 'Core77 covers the Carebene Air Rover folding rollator',
    source: 'Core77',
    publishedAt: '2025-11-07',
    image: '/projects/carebene/hero.webp',
    url: 'https://www.core77.com/posts/139170',
  },
  {
    id: 'mova-fresh-20-awe-award-2026',
    projectId: 'mova-fresh-20',
    category: 'award',
    titleZh: 'MOVA Fresh 20 Vision 获艾普兰创新奖',
    titleEn: 'MOVA Fresh 20 Vision wins an AWE Innovation Award',
    source: 'AWE',
    publishedAt: '2026-03-24',
    image: '/projects/mova-display/vision-full.webp',
    url: 'https://www.awe.com.cn/upload/files/2026/3/2317129319.pdf#page=7',
  },
  {
    id: 'eufy-c15-norway-launch',
    projectId: 'eufy-c15',
    category: 'launch',
    titleZh: 'eufy C15 机器人割草机在挪威发布',
    titleEn: 'eufy launches the C15 robotic mower in Norway',
    source: 'Anker Innovations',
    publishedAt: '2026-05-20',
    image: '/projects/c15/c15-landscape-hero.webp',
    url: 'https://kommunikasjon.ntb.no/pressemelding/18910767/eufy-lanserer-nye-robotgressklipperen-c15-automatisk-kartlegging-uten-kabler-for-sma-og-mellomstore-plener?lang=no&publisherId=17849449',
  },
  {
    id: 'pxn-navos-flightsimexpo-2026',
    projectId: 'navos-fx20',
    category: 'exhibition',
    titleZh: 'PXN NAVOS 飞行模拟系列亮相 FlightSimExpo 2026',
    titleEn: 'PXN debuts the NAVOS series at FlightSimExpo 2026',
    source: 'PXN',
    publishedAt: '2026-06-11',
    image: '/projects/navos-fx20/studio-set-dark.webp',
    url: 'https://us.e-pxn.com/blogs/news/pxn-unveils-all-new-navos-flight-series-at-flightsimexpo-2026',
  },
  {
    id: 'daisch-moca-release',
    projectId: 'moca',
    category: 'launch',
    titleZh: 'DAISCH MOCA 全身动捕系统正式发售',
    titleEn: 'DAISCH MOCA full-body motion capture launches',
    source: 'DAISCH MOCA',
    publishedAt: '2026-09-08',
    image: '/projects/moca/moca-01.webp',
    url: 'https://moca.daisch.com/2026/09/08/daisch-moca-full-body-motion-capture-system-official-release/',
  },
];

export function getWorkProjectUpdates(projectIds: readonly string[]) {
  const ids = new Set(projectIds);
  return workProjectUpdates.filter(update => ids.has(update.projectId))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
