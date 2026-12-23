import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { CaseVideo } from './case-video';
import './qinliy-artboard-page.css';

// Editorial text and placement from Pixso “饮水机”, node 70:1.
const copy = {
  "70:5": { zh: ["重新思考宠物的日常饮水","我们从三个日常问题开始：怎么判断滤芯该换了，水流能不能更安静，以及充电时能不能只取下电池。"], en: ["Rethinking how pets drink","We started with three everyday questions: how to see when the filter needs changing, how to quiet the water flow, and whether the battery could be charged separately."] },
  "70:31": { zh: ["让滤芯状态清晰可见","滤芯藏在机身里时，容易忘记检查。我们重新安排了水流路径，让滤芯露在视线里，方便主人观察它的使用状态。"], en: ["Making the filter visible","A filter tucked away inside the housing is easy to forget. We changed the water path so owners can see the filter and check its condition."] },
  "70:79": { zh: ["让滤芯更容易接触","滤芯被放在饮水机顶部，盖子掀开后就能直接取出，清洁时无需拆开机身。"], en: ["Making the filter easier to reach","We put the filter at the top. Opening the lid exposes the filter so it can be removed without taking the fountain apart."] },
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
      "不锈钢便于日常清洁。我们沿用这一材质，并把机身的外轮廓做得简单一些。"
    ],
    "en": [
      "Stainless steel is easy to clean. We kept the material and simplified the outer silhouette."
    ]
  },
  "45:46": { zh: ["从设计师到使用者","设计这款饮水机时，我还没有养猫。项目落地后不久，绵绵来到了家里。","这是我参与设计的产品里，自己连续用得最久的一件。和绵绵一起生活后，我才注意到一些当时做设计没体会到的细节。现在重做，我会带着这些日常经验重新看一遍。"], en: ["From designer to user","I didn’t have a cat when I designed the fountain. Mianmian came to live with us soon after the project wrapped.","It’s the product I helped design that I’ve used for the longest. Living with Mianmian brought small details to my attention that I’d missed during design. I would bring those everyday observations into a redesign."] }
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
    ['70:6', 330, t('客户', 'Client'), [t('亲哩科技', 'Qinli Technology')]],
    ['70:7', 555, t('年份', 'Year'), ['2023–2024']],
    ['70:10', 780, t('设计师', 'Designers'), zh ? ['潘柏元', '袁永聪', '兀雨桐'] : ['Pan Boyuan', 'Yuan Yongcong', 'Wu Yutong']],
    ['70:11', 1005, t('贡献', 'Contribution'), zh ? ['概念开发', '工业设计', '用户体验', '制造量产'] : ['Concept development', 'Industrial design', 'User experience', 'Production']],
  ] as const;

  return <main className="qinliy-page" id="main" lang={zh ? 'zh-CN' : 'en'}>
    <div className="qinliy-board">
      <div className="qinliy-canvas">
        <header className="qinliy-group qinliy-intro">
          <div className="qinliy-place qinliy-hero-background" style={place(0, 0, 1440)}/>
          {picture('70:42', 'hero-pixso', 160, 0, 1100, 676, t('饮水机俯视图', 'Fountain viewed from above'), 'qinliy-hero')}
          <h1 className="qinliy-place qinliy-title" style={place(330, 734, 300)} data-pixso="70:4">Qinliy</h1>
          {text('70:5', 710, 734, 420, true, 'qinliy-lead')}
          <dl className="qinliy-facts">
            {facts.map(([id, x, label, lines]) => <div key={id} className="qinliy-place qinliy-fact" style={place(x, 930, 201)} data-pixso={id}>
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
