type Copy = readonly [zh: string, en: string];
type Fit = 'cover' | 'contain';
export type EditionImage = {
  src: string;
  alt: Copy;
  ratio: number;
  mobileRatio?: number;
  position?: string;
  mobilePosition?: string;
  fit?: Fit;
  background?: string;
};
type Plate = {
  id: string;
  title?: Copy;
  copy?: Copy;
  layout: 'wide' | 'pair' | 'split' | 'offset' | 'triptych';
  images: EditionImage[];
  smallPair?: boolean;
};
type Edition = {
  title: string;
  category: Copy;
  introduction: Copy;
  contribution?: Copy;
  hero: EditionImage;
  film?: { src: string; poster: string; label: Copy };
  plates: Plate[];
  credits: Copy;
  sources: { label: Copy; url: string }[];
  closing?: EditionImage;
};

const picture = (src: string, ratio: number, alt: Copy, options?: Omit<EditionImage, 'src' | 'ratio' | 'alt'>): EditionImage =>
  ({ src: '/projects/' + src, ratio, alt, ...options });
const origo = (file: string, ratio: number, alt: Copy, options?: Omit<EditionImage, 'src' | 'ratio' | 'alt'>) =>
  picture('origo/' + file + '.webp', ratio, alt, options);
const mova = (file: string, ratio: number, alt: Copy, options?: Omit<EditionImage, 'src' | 'ratio' | 'alt'>) =>
  picture('mova-display/' + file + '.webp', ratio, alt, options);
const hyperpet = (file: string, ratio: number, alt: Copy, options?: Omit<EditionImage, 'src' | 'ratio' | 'alt'>) =>
  picture('hyperpet/' + file + '.webp', ratio, alt, options);
const carebene = (file: string, ratio: number, alt: Copy, options?: Omit<EditionImage, 'src' | 'ratio' | 'alt'>) =>
  picture('carebene/' + file + '.webp', ratio, alt, options);

export const caseEditions: Record<string, Edition> = {
  origo: {
    title: 'iGame M16 Origo',
    category: ['七彩虹 · 性能笔记本', 'Colorful · Performance laptop'],
    introduction: [
      '七彩虹与所思一起探索一台能在游戏、创作和日常工作之间切换的性能笔记本。合上时，星环纹理是上盖最容易辨认的细节。打开后，转轴、散热和接口集中到机身后缘，正面的操作区域因此更安静。',
      'Colorful and SUOSI explored a performance laptop for gaming, creative work and everyday use. An orbital pattern gives the closed lid its identity. The hinge, vents and ports gather along the rear edge, leaving the working surface visually quiet.',
    ],
    contribution: ['袁永聪 · 项目共同发布者', 'Yuan Yongcong · Project co-publisher'],
    hero: origo('hero-banner', 2.8, ['手持打开的银色 Origo 笔记本', 'The silver Origo held open'],
      { position: '70% 52%', mobilePosition: '69% 50%', mobileRatio: 1.1 }),
    film: { src: '/projects/origo/colorful-laptop-video-h264.mp4', poster: '/projects/origo/film-poster.webp', label: ['Origo 产品影片', 'Origo product film'] },
    plates: [
      { id: 'lid-orbit', title: ['合上以后也能辨认', 'An identity with the lid closed'],
        copy: ['弧线让上盖有了连续的方向感。早期方案里仍可见不同的字标，星环和金属表面的关系已经成形。',
          'The arc gives the lid a continuous direction. An earlier wordmark is still visible in the development render, where the relationship between the orbit and the metal surface is already clear.'],
        layout: 'split', images: [origo('lid-orbit', 1.49, ['早期上盖的弧线与字标', 'Orbital lid pattern and early wordmark'])] },
      { id: 'early-study', layout: 'wide', images: [
        origo('early-orbit-study', 3.73, ['早期二维提案中的上盖、显示面与键盘', 'Early two-dimensional lid, display and keyboard study'], { fit: 'contain', background: '#fff' }),
      ] },
      { id: 'rear', title: ['把复杂的细节留在后缘', 'Putting the technical detail at the rear'],
        copy: ['把视角放低，可以看清转轴、开孔、接口和灯光怎样并排组织。黑洞意象落在细部和灯光里，整机轮廓仍然简洁。',
          'A low view shows how the hinge, ventilation, ports and lighting sit alongside one another. The black-hole reference appears in the details while the overall silhouette stays simple.'],
        layout: 'offset', images: [
          origo('rear-architecture', 1.78, ['后部转轴与散热孔', 'Rear hinge and ventilation'], { position: '53% 68%' }),
          origo('light-bar-film-still', 1.78, ['产品影片里的后缘灯条', 'Rear light bar in a frame from the product film']),
        ] },
      { id: 'form', layout: 'pair', images: [
        origo('hinge-detail', .85, ['转轴及侧边倒角特写', 'Hinge and chamfer detail'], { position: '60% 52%' }),
        origo('keyboard-backlight-study', 1.45, ['键盘灯光方案', 'Keyboard backlighting study'], { position: '58% 52%' }),
      ] },
    ],
    credits: ['设计团队 · SUOSI Design。项目稿标注 2024 年，七彩虹于 2025 年发布产品。',
      'Design team · SUOSI Design. The project is dated 2024 and Colorful announced the product in 2025.'],
    sources: [
      { label: ['所思项目发布', 'SUOSI project'], url: 'https://www.behance.net/gallery/228306747/iGame-Origogaming-laptop' },
      { label: ['七彩虹产品发布', 'Colorful launch'], url: 'https://www.colorful.cn/home/new?id=0096c0cf-9662-4ca0-9292-d551b7298d96' },
    ],
    closing: origo('silver-black-lineup', 1.9, ['并置的早期外观与表面提案', 'Early enclosure and finish proposals together'],
      { position: '50% 58%', mobilePosition: '57% 58%', mobileRatio: 1.34 }),
  },
  'mova-fresh-20': {
    title: 'MOVA Fresh 20',
    category: ['电动牙刷系列 · NEO 与 Vision AI', 'Electric toothbrush series · NEO and Vision AI'],
    introduction: [
      '我在所思参与的是 Fresh 20 NEO。它和 Vision AI 沿用相近的握柄轮廓，变化集中在正面的操作区。Vision AI 使用曲面显示，NEO 则把这里留给实体按键和分区灯光。',
      'At SUOSI, I was part of the Fresh 20 NEO design team. The two brushes share a handle silhouette, but the front panels work differently. Vision AI uses a curved display. NEO places physical buttons and segmented lights in the same area.',
    ],
    contribution: ['袁永聪 · Fresh 20 NEO 设计团队', 'Yuan Yongcong · Fresh 20 NEO design team'],
    hero: mova('neo-handle-angle', 2.3, ['Fresh 20 NEO 握柄与实体按钮', 'Fresh 20 NEO handles and physical buttons'],
      { position: '55% 51%', mobileRatio: 1.25, mobilePosition: '54% 52%' }),
    plates: [
      { id: 'feedback', title: ['从握柄上读到刷牙覆盖', 'Reading coverage on the handle'],
        copy: ['NEO 的四段灯光对应口腔的四个区域。刷牙时，覆盖情况直接显示在握柄上。面板与机身采用三材料注塑整合。',
          'The NEO uses four light segments to show coverage across four areas of the mouth. The feedback sits directly on the handle. Three-material injection molding integrates the panel with the body.'],
        layout: 'wide', images: [mova('neo-full', 1.778, ['四把 NEO 展示不同亮灯状态', 'Four NEO handles showing successive light states'], { fit: 'contain', background: '#eaf1f5' })] },
      { id: 'controls', layout: 'pair', images: [
        mova('neo-construction', 1.66, ['刷头、正面按键与柄底细节', 'Brush head, front controls and base details']),
        picture('mova-05-neo-handheld.png', 1.25, ['手持 NEO 的比例', 'How the NEO sits in the hand'], { fit: 'contain', background: '#f1f1f1' }),
      ], smallPair: true },
      { id: 'vision', title: ['同一系列，另一种反馈方式', 'Another way to show feedback'],
        copy: ['Vision AI 是系列里的另一条设计线。它用独立检测器查看牙菌斑，牙刷的曲面屏则显示刷牙过程中的反馈。两件设备承担不同的用途。',
          'Vision AI is the other design in the series. A separate detector handles the plaque check, while the curved display on the brush gives feedback during brushing.'],
        layout: 'split', images: [mova('vision-plaque-detector', 1.78, ['Vision AI 牙刷和独立检测器', 'Vision AI brush and separate detector'], { fit: 'contain', background: '#d4cbbc' })] },
      { id: 'routine', layout: 'offset', images: [
        mova('head-change', 1.45, ['日常更换刷头', 'Replacing a brush head']),
        mova('brush-head-study', .84, ['原始刷头配色渲染', 'Original brush-head color render'], { position: '50% 56%' }),
      ] },
    ],
    credits: ['NEO · Zaza（设计管理）、Chen Chuchu（MOVA）、袁永聪与 Xiao Jiaxin（SUOSI）。Vision AI 作为系列背景呈现，SUOSI 署名为潘柏元与袁健燊。',
      'NEO · Zaza (design manager), Chen Chuchu (MOVA), Yuan Yongcong and Xiao Jiaxin (SUOSI). Vision AI is shown as series context, with Pan Boyuan and Yuan Jianshen credited by SUOSI.'],
    sources: [
      { label: ['NEO 项目署名', 'NEO project credits'], url: 'https://www.behance.net/gallery/233382627/MOVA-Fresh-20-NEO-Electric-Toothbrush' },
      { label: ['Vision AI 项目署名', 'Vision AI project credits'], url: 'https://www.behance.net/gallery/232499573/MOVA-Fresh-20-Vision-AI-Electric-Toothbrush' },
      { label: ['MOVA NEO 产品资料', 'MOVA NEO product information'], url: 'https://au.mova.tech/products/fresh-20-neo' },
    ],
    closing: picture('mova-09-travel-kit.png', 2.22, ['牙刷与旅行盒放在行李中', 'Toothbrush and travel case packed for a trip'],
      { position: '51% 51%', mobilePosition: '58% 56%', mobileRatio: 1.4 }),
  },
  hyperpet: {
    title: 'HyperPet',
    category: ['智能猫砂盆', 'Smart litter box'],
    introduction: [
      '猫砂盆放进家里后，要照顾猫进出和人日常清理这两件事。HyperPet 的上部轮廓向前倾，入口随之朝前。触控区移到侧边，内盆可以独立取出。',
      'Once a litter box is part of the home, it has to work for both the cat and the person caring for it. HyperPet leans forward at the top to bring the entrance into view. The controls sit to one side and the inner bowl lifts out.',
    ],
    hero: hyperpet('hero-wide', 2.45, ['HyperPet 在浅灰影棚中的正面渲染', 'Front studio render of HyperPet'],
      { position: '50% 53%', mobilePosition: '50% 53%', mobileRatio: 1.2 }),
    plates: [
      { id: 'opening', title: ['把入口带到视线里', 'Bringing the opening into view'],
        copy: ['斜向前的入口让清理前的观察更直接，也构成整机最清晰的侧面特征。侧边触控区把操作留在入口之外。',
          'The forward angle makes the inside easier to see before cleaning and defines the side profile. The touch controls sit beside the entrance.'],
        layout: 'offset', images: [
          hyperpet('hyperpet-04', .83, ['能看到前倾入口的整机斜视', 'Three-quarter view of the forward opening'], { position: '52% 55%' }),
          hyperpet('hyperpet-02', .9, ['侧边触控区与入口边缘', 'Side touch controls beside the opening'], { position: '44% 43%' }),
        ] },
      { id: 'maintenance', title: ['内盆可以单独取出', 'Lifting out the inner bowl'],
        copy: ['打开上盖后，内盆从机身中独立取出。两张渲染展示同一个清洁过程中的开启和拆取状态。',
          'The inner bowl lifts out once the cover is open. The two renders show the open and separated states of the same cleaning step.'],
        layout: 'pair', images: [
          hyperpet('hyperpet-05', .84, ['猫砂盆打开上盖', 'Litter box with its cover open']),
          hyperpet('hyperpet-06', .84, ['内盆和下方部件拆出', 'Inner bowl and lower components removed']),
        ], smallPair: true },
    ],
    credits: ['项目发布与团队 · SUOSI Design。', 'Project publication and team · SUOSI Design.'],
    sources: [
      { label: ['所思设计项目页', 'SUOSI project'], url: 'https://www.zcool.com.cn/work/ZNzIxNjY0OTY=.html' },
      { label: ['Behance 项目发布', 'Behance project'], url: 'https://www.behance.net/gallery/228766415/HyperPet-Cat-Litter-Box' },
    ],
    closing: hyperpet('hyperpet-09', 1.5, ['室内场景中的 HyperPet 渲染', 'HyperPet rendered in a home interior'],
      { position: '51% 67%', mobilePosition: '50% 60%', mobileRatio: .98 }),
  },
  carebene: {
    title: 'Carebene Air Rover',
    category: ['折叠助行车 · 开步科技', 'Folding rollator · Kaibu Technology'],
    introduction: [
      '助行车在路上要支撑行走，也要让人随时坐下来休息。到了车边或家门口，同一个车架又要收拢。2024 年的设计需求把这几种状态放进了同一辆车的使用过程。',
      'A rollator has to support a walk and offer somewhere to sit. At the car or back at home, the same frame has to fold away. The 2024 design brief brought those moments together.',
    ],
    hero: carebene('hero', 2.22, ['红色 Carebene 助行车展开状态', 'Red Carebene rollator in its open state'],
      { position: '50% 53%', mobilePosition: '51% 52%', mobileRatio: 1.22 }),
    plates: [
      { id: 'exploration', title: ['先推敲车架与座面', 'Starting with the frame and seat'],
        copy: ['草图把车架放在展开和折叠两种状态下对比。到了选定方案，小件储物被移到靠背，取用时不必伸到座面下方。',
          'The sketches compare the frame open and folded. In the selected concept, a small bag moves to the backrest so personal items can be reached without going under the seat.'],
        layout: 'split', images: [carebene('selected-concept', 1.78, ['包含车架与靠背储物的原始选定方案图', 'Original selected concept showing the frame and backrest storage'], { fit: 'contain', background: '#f2f2f2' })] },
      { id: 'sketches', layout: 'pair', images: [
        carebene('sketch-frame-variants', 1.7, ['车架和握把方案草图', 'Frame and grip concept sketches'], { fit: 'contain', background: '#fff' }),
        carebene('sketch-folded-studies', 1.7, ['折叠外形推演草图', 'Folded silhouette studies'], { fit: 'contain', background: '#fff' }),
      ] },
      { id: 'folding', title: ['展开、收拢、锁住', 'Open, fold and hold'],
        copy: ['同一视角的三张渲染记录车架怎样收拢，座面、支架和车轮逐步靠近。折叠锁扣负责让收起来的车架保持在这个状态。',
          'Three renders from the same angle show the seat, frame and wheels coming together. The latch holds the frame in its folded position.'],
        layout: 'triptych', smallPair: true, images: [
          carebene('fold-sequence-opening', 1.14, ['助行车处于展开状态', 'Rollator fully open'], { fit: 'contain', background: '#f3f3f3' }),
          carebene('fold-sequence-closing', 1.14, ['助行车车架开始收拢', 'Frame partway through folding'], { fit: 'contain', background: '#f3f3f3' }),
          carebene('fold-sequence-closed', 1.14, ['助行车折叠后的状态', 'Rollator fully folded'], { fit: 'contain', background: '#f3f3f3' }),
        ] },
      { id: 'prototypes', title: ['把渲染里的比例放回实际使用', 'Checking the proportions in use'],
        copy: ['原型照片留下了车架、轮组和连接处的实际尺度。使用照片补上渲染很难交代的关系，例如坐下时座面的高度以及折叠后在后备箱里占多少地方。',
          'Prototype photographs record the physical scale of the frame, wheels and joints. Use photographs add context that renders can miss, such as the seat at resting height and the folded frame in a car trunk.'],
        layout: 'triptych', images: [
          carebene('prototype-frame-open', .84, ['车架样机展开实拍', 'Open frame prototype photograph']),
          carebene('photo-seated', .84, ['露台上坐下休息的实拍', 'Photograph of seated rest on a patio']),
          carebene('photo-trunk', .84, ['车辆后备箱内的收纳照片', 'Photograph of the rollator stored in a car trunk']),
        ] },
    ],
    credits: ['设计项目 · SUOSI Design。需求方 · 开步科技。项目资料包括 2024 年需求书、设计推演和样机照片。',
      'Design project · SUOSI Design. Brief from Kaibu Technology. The archive includes the 2024 brief, design studies and prototype photographs.'],
    sources: [
      { label: ['Carebene 产品介绍', 'Carebene product information'], url: 'https://carebene.com/products/air-rover-1-step-fold-ultra-compact-rollator' },
      { label: ['Core77 项目报道', 'Core77 project coverage'], url: 'https://www.core77.com/posts/139170/A-Folding-Rollator-That-Actually-Looks-Designed' },
    ],
    closing: carebene('scene-home', 2.25, ['家中靠近座椅的助行车场景渲染', 'Rollator beside seating in an interior concept render'],
      { position: '55% 58%', mobilePosition: '52% 55%', mobileRatio: 1.42 }),
  },
};
