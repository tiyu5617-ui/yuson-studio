import { stripBasePath } from './base-path';

export type GalleryGroup = {
    layout: 'single' | 'pair' | 'triple' | 'portrait' | 'asymmetric';
    images: string[];
    label: [
        string,
        string
    ];
    title?: [
        string,
        string
    ];
    description?: [string, string];
    eyebrow?: [string, string];
    cardRatio?: number;
    white?: boolean;
    monochrome?: boolean;
    portrait?: { src: string; label: [string, string] };
};
const v = (...names: string[]) => names.map(name => `/projects/visoo/${name}`);
const c = (...numbers: number[]) => numbers.map(n => `/projects/eufy-11-${String(n).padStart(2, '0')}.png`);
const m = (...names: string[]) => names.map(name => `/projects/moca/moca-${name}`);
export const mocaSuitRender = '/projects/moca/moca-suit-three-view.webp';
export const mocaGallery: Record<'system' | 'sensor' | 'charging' | 'chargingDetail' | 'wearable' | 'attachment' | 'applications' | 'closing', GalleryGroup[]> = {
    system: [
        { layout: 'asymmetric', images: m('10.webp', '05.webp'), label: ['14 suit mounts; head and foot equipment complete the 17-node system', '服装 14 个安装位，头部与足部设备补齐 17 节点系统'] }
    ],
    sensor: [
        { layout: 'single', images: m('02.webp'), label: ['A family of sensor modules', '传感模块的家族形态'] },
        { layout: 'pair', images: m('12.webp', '08.webp'), label: ['Detachable module / exploded construction', '可拆模块与内部结构分解'] }
    ],
    charging: [
        { layout: 'asymmetric', images: m('03.webp', '04.webp'), label: ['Charging and storage system', '充电与收纳系统'] },
    ],
    chargingDetail: [],
    wearable: [
        { layout: 'single', images: m('06.webp'), label: ['Wearing concept / product rendering', '人物穿戴方案渲染'] },
        { layout: 'asymmetric', images: m('07.jpg', '11.jpg'), label: ['Digital body rendering / attachment to the suit', '数字人体渲染与织物固定关系'] },
        { layout: 'single', images: m('wearable-motion-concept.webp'), label: ['Motion context / concept visualization', '运动场景 · 概念视觉'] }
    ],
    attachment: [{ layout: 'single', images: ['/projects/moca/field-sensor-attachment.webp'], label: ['Sensor attachment / photograph from Shangguan News', '传感器安装实拍 / 上观新闻'] }],
    applications: [{ layout: 'single', images: ['/projects/moca/application-dance.webp'], label: ['Dance application / DAISCH MOCA official visual', '舞蹈应用 / DAISCH MOCA 官方视觉'] }],
    closing: [{ layout: 'single', images: m('09.jpg'), label: ['The complete system in a capture workspace', '动作采集工作空间中的完整系统'] }]
};
const q = (...numbers: number[]) => numbers.map(n => `/projects/qinliy/qinliy-${String(n).padStart(2, '0')}.webp`);
const h = (...numbers: number[]) => numbers.map(n => `/projects/hyperpet/hyperpet-${String(n).padStart(2, '0')}.webp`);
export const c15ProcessGallery: GalleryGroup[] = [
    {
        layout: 'pair',
        images: ['/projects/c15/prototype-overview.webp', '/projects/c15/prototype-form.webp', '/projects/c15/prototype-front.webp', '/projects/c15/prototype-controls.webp'],
        eyebrow: ['Design process', '设计过程'],
        title: ['Physical prototype', '实物样机'],
        label: ['Prototype / form / front view / controls', '样机整体 / 形态 / 正面 / 控制细节'],
        monochrome: true,
    },
];
export const galleryPlans: Record<string, GalleryGroup[]> = {
    origo: [
        { layout: 'single', images: ['/projects/origo/open-overhead.webp'], label: ['Open laptop / overhead', '开盖俯视'] },
        { layout: 'single', images: ['/projects/origo/rear-three-quarter.webp'], label: ['Open laptop / rear three-quarter view', '开盖后侧视角'], cardRatio: 4 / 3 },
        { layout: 'single', images: ['/projects/origo/closed-silver.webp'], label: ['Silver lid', '银色上盖'], cardRatio: 4 / 3 },
        { layout: 'single', images: ['/projects/origo/dual-finishes.webp'], label: ['Silver and black finishes', '银色与黑色版本'], cardRatio: 4 / 3 },
        { layout: 'single', images: ['/projects/origo/keyboard-deck.webp'], label: ['Keyboard and trackpad', '键盘与触控板'], cardRatio: 4 / 3 },
        { layout: 'single', images: ['/projects/origo/side-profile.webp'], label: ['Side profile and ports', '侧面轮廓与接口'], cardRatio: 16 / 9 },
        { layout: 'single', images: ['/projects/origo/underside.webp'], label: ['Underside and vents', '底壳与散热开孔'] },
        { layout: 'single', images: ['/projects/origo/hinge-detail.webp'], label: ['Hinge and rear vents', '转轴与后侧散热开孔'], cardRatio: 1 },
    ],
    hyperpet: [
        { layout: 'pair', images: h(4, 7), label: ['Three-quarter / front view', '三分之四视图 / 正面'], title: ['Product form', '产品形态'] },
        { layout: 'pair', images: h(3, 2), label: ['Controls / metallic pivot', '控制区 / 金属转轴'], title: ['Controls and details', '控制与细节'] },
        { layout: 'pair', images: h(5, 6), label: ['Rotation / exploded construction', '转动状态 / 结构分解'], title: ['From movement to construction', '运动与结构'] },
        { layout: 'pair', images: h(8, 9), label: ['Underside and base / at home', '底部结构 / 家居场景'], title: ['A place in the home', '家居中的产品'] }
    ],
    visoo: [
        { layout: 'pair', images: v('visoo-category-references.webp', 'visoo-form-references.webp'), eyebrow: ['Category Insights', '品类观察'], label: ['Category and form references / third-party products', '品类与形态参考 · 第三方产品'], title: ['Recording moves with the body.', '让记录随身体移动。'], description: ['As cameras become smaller, recording moves from dedicated equipment into everyday life. VISOO focuses on the change in viewpoint: a body-worn camera can follow what the wearer sees, while remaining available for independent use.', '随着相机与电子元件缩小，记录逐渐进入日常生活。VISOO 关注拍摄设备与人的关系：眼镜自然贴近佩戴者的观察视角，而记录模块也应能独立使用。'], white: true },
        { layout: 'single', images: v('visoo-sketch-exploration.webp'), eyebrow: ['Sketch Exploration', '草图探索'], label: ['Original VISOO sketches / wearing positions, connections and form', 'VISOO 原始草图 · 佩戴位置、连接与形态'], title: ['A camera beyond the frame.', '让相机独立于镜架。'], description: ['Sketches explored the camera’s wearing position, connection to the frame and overall form. Developing it as a detachable module opened up a flexible relationship between first-person wear, handheld recording and stored use.', '草图围绕佩戴位置、连接方式与产品形态展开。让相机成为可拆卸的独立模块，使第一视角佩戴、手持记录和收纳之间形成更灵活的关系。'], white: true },
        { layout: 'pair', images: v('visoo-01.webp', 'visoo-03.webp'), label: ['Everyday eyewear', '日常佩戴'], title: ['Everyday eyewear. Independent recording.', '日常眼镜，独立记录。'] },
        { layout: 'pair', images: v('visoo-04.webp', 'visoo-05.webp'), label: ['Attached / detached', '连接 / 拆卸'], title: ['A system in three parts.', '由三部分组成的系统。'] },
        { layout: 'pair', images: v('visoo-06.webp', 'visoo-07.webp'), label: ['Magnetic connection / independent modules', '磁吸连接 / 独立模块'], title: ['Designed at the connection.', '连接处的设计。'] },
        { layout: 'asymmetric', images: v('visoo-08.webp', 'visoo-09.webp'), label: ['Charging & storage', '充电与收纳'], title: ['Recharge. Keep your glasses on.', '充电，不必摘下眼镜。'] },
        { layout: 'triple', images: v('usage-wear.webp', 'usage-handheld.webp', 'usage-tripod.png'), label: ['First-person / handheld / tripod', '第一视角 / 手持 / 支架'], title: ['More than one point of view.', '不止一种记录方式。'] },
        { layout: 'single', images: v('visoo-02.webp'), label: ['Complete product', '完整产品'] }
    ],
    'eufy-c15': [
        { layout: 'pair', images: c(14, 9), label: ['Complete product / three-quarter views', '完整产品 / 三分之四视图'], title: ['A lower, more stable stance.', '更低、更稳定的姿态。'] },
        { layout: 'pair', images: c(6, 13), label: ['Top view / body proportions', '顶视 / 机身比例'] },
        { layout: 'single', images: c(5), label: ['Front sensing area', '前部感知区域'], title: ['Making intelligence legible.', '让感知功能清晰可见。'] },
        { layout: 'pair', images: c(1, 8), label: ['Front sensing details', '前部感知细节'] },
        { layout: 'pair', images: c(7, 2), label: ['Grille / control details', '格栅 / 控制区细节'] },
        { layout: 'pair', images: c(3, 4), label: ['Charging station', '充电站'], title: ['The return to charge.', '归位与充电。'] },
        { layout: 'triple', images: c(10, 11, 12), label: ['Charging scenarios / side profile', '充电情境 / 侧向轮廓'] }
    ],
    moca: Object.values(mocaGallery).flat(),
    qinliy: [
        { layout: 'single', images: q(2), label: ['At home', '家居场景'], title: ['Water, care and daily maintenance.', '饮水、照护与日常维护。'] },
        { layout: 'single', images: q(3), label: ['Product form', '产品形态'] },
        { layout: 'pair', images: q(4, 5), label: ['Assembly & structure', '装配与结构'] },
        { layout: 'triple', images: q(6, 7, 8), label: ['Everyday use & care', '日常使用与照护'] }
    ],
    'mova-fresh-20': [
        { layout: 'pair', images: ['/projects/mova-vision-module.jpg', '/projects/mova-01-neo-toothbrush.png'], label: ['Vision AI / NEO', 'Vision AI / NEO'], title: ['Two expressions of one family.', '同一家族的两种表达。'], white: true },
        { layout: 'single', images: ['/projects/mova-02-vision-ai-function.png'], label: ['Vision AI · sensing & feedback', 'Vision AI · 感知与反馈'] },
        { layout: 'single', images: ['/projects/mova-03-vision-ai-detail.png'], label: ['Vision AI · interface detail', 'Vision AI · 界面细节'] },
        { layout: 'asymmetric', images: ['/projects/mova-05-neo-handheld.png', '/projects/mova-vision-detail.jpg'], label: ['NEO · product & grip / Vision AI · connected feedback', 'NEO · 产品与握持 / Vision AI · 连接式反馈'], title: ['Feedback takes a physical form.', '让反馈拥有物理形态。'], white: true },
        { layout: 'pair', images: ['/projects/mova-04-vision-ai-packaging.png', '/projects/mova-06-neo-packaging.png'], label: ['Vision AI / NEO · packaging', 'Vision AI / NEO · 包装'] },
        { layout: 'pair', images: ['/projects/mova-07-usage.png', '/projects/mova-08-portrait.png'], label: ['Daily use', '日常使用'] },
        { layout: 'single', images: ['/projects/mova-09-travel-kit.png'], label: ['Travel kit', '出行套装'] }
    ]
};
export function displaySource(src: string) {
    const match = /^\/projects\/(eufy-11-\d+|mova-\d+-[^/]+)\.png$/.exec(stripBasePath(src));
    if (match) {
        const folder = match[1].startsWith('mova-') ? 'mova-display' : 'c15-display';
        return src.slice(0, -match[1].length - 4) + folder + '/' + match[1] + '.webp';
    }
    return src;
}
