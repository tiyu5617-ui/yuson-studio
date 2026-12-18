import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { CaseVideo } from './case-video';
import './qinliy-artboard-page.css';

// Editorial text and placement from Pixso “饮水机”, node 70:1.
const copy = {
  "70:5": {
    "zh": [
      "重新思考宠物的日常饮水",
      "作为秦力（Qinliy）进入宠物智能硬件领域的首款产品，我们希望从宠物与主人日常使用饮水机的体验出发，重新审视现有产品在水质维护、水流噪音以及供电方式上的不足，并通过结构与功能上的调整，探索一种更加直观、便捷的宠物饮水体验"
    ],
    "en": [
      "Rethinking how pets drink",
      "Qinliy’s first smart pet product started with a daily routine. We revisited how fountains keep water clean, how much noise they make and how they are powered to make them easier to live with."
    ]
  },
  "70:31": {
    "zh": [
      "让滤芯状态清晰可见",
      "滤芯是宠物饮水机中需要定期更换的部件，也是品牌与用户产生长期联系的一部分。但在以往的产品中，滤芯往往被隐藏在机身内部，用户很容易忽略它的使用状态。",
      "我们尝试通过重新设计水流路径，让滤芯直接呈现在用户的视线中。相比于单纯依靠时间提醒，我更希望用户能够通过观察滤芯的状态，自然地意识到清洁与更换的必要性。这对宠物、用户和品牌来说，都是一件好事。"
    ],
    "en": [
      "Making the filter visible",
      "A pet fountain’s filter needs regular replacement. In many fountains it sits inside the housing, where it’s easy to forget.",
      "We redesigned the water path to bring the filter into view. Owners can see when it needs cleaning or replacing without relying on a timer."
    ]
  },
  "70:79": {
    "zh": [
      "让滤芯更容易接触",
      "既然滤芯已经变得可见，我们也希望它的清洁与更换能够更加简单。通过将滤芯布置在饮水机顶部，并采用翻盖式设计，用户无需拆卸其他部件，打开盖子即可完成日常维护。"
    ],
    "en": [
      "Making the filter easier to reach",
      "We moved the filter to the top of the fountain. A hinged lid lets owners clean or replace it without taking anything else apart."
    ]
  },
  "70:32": {
    "zh": [
      "让更换滤芯成为一个简单的日常动作。",
      "无需拆卸其他部件，只需翻开透明盖，即可直接取出滤芯进行清洁或更换"
    ],
    "en": [
      "Making filter changes part of the routine",
      "Lift the clear lid to remove the filter for cleaning or replacement."
    ]
  },
  "70:77": {
    "zh": [
      "除了通过阶梯式水流路径降低运行时的噪音，我们也考虑了产品的包装与运输。通过合理规划各个部件的尺寸与拆分方式，使拆卸后的部件都能够收纳在水箱内部，充分利用产品自身的空间，减少不必要的包装体积与运输成本"
    ],
    "en": [
      "The stepped water path helps quiet the flow. We also sized the parts so they could nest inside the tank for shipping, cutting down on packaging volume and transport costs."
    ]
  },
  "70:76": {
    "zh": [
      "可拆卸的电池模块支持独立充电，顶部按键可在定时与感应出水模式之间自由切换。"
    ],
    "en": [
      "The battery module can be charged separately. The top button switches between timed and motion-activated dispensing."
    ]
  },
  "70:51": {
    "zh": [
      "考虑到欧美市场对不锈钢宠物用品的偏好，以及日常清洁的需求，我们在既定的材质基础上，尽量保持造型的简洁与克制，让产品能够自然地融入不同的家居环境"
    ],
    "en": [
      "Stainless steel suits everyday cleaning and is familiar to pet owners in Europe and North America. We kept the form simple so the fountain could feel at home in different interiors."
    ]
  },
  "45:46": {
    "zh": [
      "从设计师到使用者",
      "在设计这款饮水机的时候，我还没有养猫。有意思的是，项目落地后没多久，家里就迎来了一个新成员——绵绵。",
      "虽然这并不是一个特别复杂的项目，却是我亲自参与设计的产品中，实际使用时间最长的一个。随着与绵绵相处的时间越来越长，我对这类产品也有了更深的理解，逐渐注意到一些当时站在设计师角度未曾体会到的问题。如果现在重新设计这款饮水机，我想自己可能会有一些不一样的想法。",
      "这段经历也让我意识到，真正成为一类产品的使用者，和仅仅站在设计师的角度去理解用户，还是有很大区别的。越是深入地体验一种生活方式，就越有机会发现那些容易被忽略的细节。",
      "也希望自己以后能一直保持对不同事物的好奇心，有兴趣也有精力去尝试更多的爱好和生活体验。或许在未来的某个设计项目中，这些看似无关的经历，会带给我一些意想不到的启发。"
    ],
    "en": [
      "From designer to user",
      "I didn’t have a cat when I designed this fountain. Soon after it went into production, Mianmian joined our household.",
      "It was a straightforward project, yet it became the product I’d helped design and used for the longest. Living with Mianmian revealed things I’d missed during design. I would approach some of those details differently today.",
      "Designing for people and living with a product are different experiences. The longer I used the fountain, the more of its small details I noticed.",
      "I hope to keep trying new things and making time for different interests. Experiences that seem unrelated today might prompt an idea in a future project."
    ]
  }
} as const;

const projectMedia = '/projects/qinliy/';
const place = (x: number, y: number, w: number) => ({ '--x': x, '--y': y, '--w': w } as CSSProperties);

export function QinliyArtboardPage({ language }: { language: Language }) {
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  const picture = (id: string, file: string, x: number, y: number, w: number, h: number, alt: string, name = '') =>
    <figure className={`qinliy-place qinliy-picture ${name}`} style={{ ...place(x, y, w), aspectRatio: w / h }} data-pixso={id}>
      <img src={withBasePath(projectMedia + file + '.webp')} alt={alt} width={w} height={h} decoding="async"
        loading={name === 'qinliy-hero' ? 'eager' : 'lazy'} fetchPriority={name === 'qinliy-hero' ? 'high' : undefined}/>
    </figure>;

  const text = (id: keyof typeof copy, x: number, y: number, w: number, title = false, name = '') => {
    const [first, ...rest] = copy[id][language];
    return <div className={`qinliy-place qinliy-copy ${name}`} style={place(x, y, w)} data-pixso={id}>
      {title ? <h2>{first}</h2> : <p>{first}</p>}
      {rest.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>;
  };

  const facts = [
    ['70:6', 330, t('客户', 'Client'), [t('概念设计', 'Concept design')]],
    ['70:7', 579, t('年份', 'Year'), ['2023–2024']],
    ['70:10', 798, t('设计师', 'Designers'), zh ? ['潘柏元', '袁永聪', '兀雨桐'] : ['Pan Boyuan', 'Yuan Yongcong', 'Wu Yutong']],
    ['70:11', 1047, t('贡献', 'Contribution'), zh ? ['概念开发', '工业设计', '用户体验', '制造量产'] : ['Concept development', 'Industrial design', 'User experience', 'Production']],
  ] as const;

  return <main className="qinliy-page" id="main" lang={zh ? 'zh-CN' : 'en'}>
    <div className="qinliy-board">
      <div className="qinliy-canvas">
        <header className="qinliy-group qinliy-intro">
          <div className="qinliy-place qinliy-hero-background" style={place(0, 0, 1440)}/>
          {picture('70:42', 'hero-pixso', 160, 0, 1100, 676, t('饮水机俯视图', 'Fountain viewed from above'), 'qinliy-hero')}
          <h1 className="qinliy-place qinliy-title" style={place(330, 734, 300)} data-pixso="70:4">Qinliy</h1>
          {text('70:5', 710, 737, 381, true, 'qinliy-lead')}
          <dl className="qinliy-facts">
            {facts.map(([id, x, label, lines]) => <div key={id} className="qinliy-place qinliy-fact" style={place(x, 962, 200)} data-pixso={id}>
              <dt>{label}</dt><dd>{lines.map(line => <span key={line}>{line}</span>)}</dd>
            </div>)}
          </dl>
          <p className="qinliy-place qinliy-studio" style={place(600, 1078, 240)} data-pixso="70:12">
            {t('于所思完成的设计。', 'Designed at SUOSI.')}
          </p>
          <figure className="qinliy-place qinliy-feature-film" style={place(34, 1118, 1374)} data-pixso="70:24">
            <CaseVideo src={withBasePath(projectMedia + 'qinliy-video.mp4')}
              poster={withBasePath(projectMedia + 'film-poster.webp')} label={t('Qinliy 饮水机产品影片', 'Qinliy fountain product film')}
              zh={zh} suspended={false} preload="metadata"/>
          </figure>
        </header>

        <section className="qinliy-group" aria-label={t('滤芯', 'Filtration')}>
          {picture('70:45', 'qinliy-03', 36, 2080, 684, 492, t('滤芯可见的饮水机正面', 'The fountain with its filter in view'))}
          {text('70:31', 741, 2343, 413, true)}
          {picture('70:54', 'qinliy-05', 741, 2635, 658, 676, t('透明盖翻起后的饮水机', 'Fountain with the clear lid hinged open'))}
          {text('70:79', 34, 3196, 556, true)}
        </section>

        <section className="qinliy-group" aria-label={t('结构与维护', 'Assembly and maintenance')}>
          <div className="qinliy-pair qinliy-assembly">
            {picture('70:58', 'qinliy-17', 34, 3650, 595, 647, t('机身结构透视', 'Fountain cutaway'))}
            {picture('70:57', 'qinliy-18', 645, 3650, 630, 647, t('拆解后的水箱与部件', 'Exploded view of the tank and components'))}
          </div>
          {text('70:77', 36, 4327, 593)}
          <div className="qinliy-pair qinliy-maintenance">
            {picture('70:46', 'qinliy-09', 34, 4780, 676, 935, t('双手打开透明盖', 'Opening the clear lid with both hands'))}
            {picture('70:47', 'qinliy-08', 721, 4780, 675, 935, t('打开盖后可直接接触滤芯', 'The filter is within reach with the lid open'))}
          </div>
          {text('70:32', 942, 4699, 454, true, 'qinliy-filter-note')}
        </section>

        <section className="qinliy-group" aria-label={t('电池与使用场景', 'Battery and daily use')}>
          <div className="qinliy-pair qinliy-battery">
            {picture('70:66', 'qinliy-04', 464, 6157, 556, 371, t('从饮水机取出电池模块', 'Lifting the battery module from the fountain'))}
            {picture('70:67', 'qinliy-07', 1025, 6157, 371, 556, t('饮水机顶部按键特写', 'Close-up of the fountain’s top controls'))}
          </div>
          {text('70:76', 34, 6646, 413)}
          <div className="qinliy-pair qinliy-home-pair">
            {picture('70:48', 'qinliy-14', 33, 7014, 536, 353, t('猫咪在家中饮水', 'A cat drinking at home'))}
            {picture('70:50', 'qinliy-12', 585, 7012, 630, 355, t('将饮水机放到台面上', 'Placing the fountain on a counter'))}
          </div>
          {picture('70:49', 'qinliy-13', 33, 7384, 717, 403, t('在猫咪身边摆放饮水机', 'Setting the fountain beside a cat'))}
          {text('70:51', 983, 7718, 413)}
        </section>

        <section className="qinliy-group" aria-label={t('设计回顾', 'Reflection')}>
          <div className="qinliy-pair qinliy-mianmian">
            {picture('70:71', 'mianmian-fountain', 32, 8086, 294, 393, t('绵绵在饮水机边', 'Mianmian beside the fountain'))}
            {picture('70:72', 'mianmian-portrait', 335, 8086, 294, 393, t('绵绵的照片', 'Portrait of Mianmian'))}
          </div>
          {picture('70:73', 'mianmian-at-home', 28, 8491, 379, 673, t('绵绵与饮水机', 'Mianmian and the fountain'), 'qinliy-home-film')}
          {text('45:46', 721, 8771, 678, true, 'qinliy-reflection')}
        </section>
        {picture('70:75', 'qinliy-02', -21, 9364, 1463, 600, t('客厅里的猫咪与 Qinliy 饮水机', 'Cats and the Qinliy fountain in a living room'), 'qinliy-closing')}
      </div>
    </div>
  </main>;
}
