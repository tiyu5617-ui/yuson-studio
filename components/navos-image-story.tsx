import { useContext } from 'react';
import { withBasePath } from '@/lib/base-path';
import { CaseEditorialContext } from './case-editorial-layout';
import { CaseViewer } from './case-viewer';
import { CaseVideo } from './case-video';
import { follow, type Navigate } from './reference-chrome';
import './navos-image-story.css';

const directory = '/projects/navos-fx20/';
type ImageRecord = readonly [string, number, number, string, string];
const plates = {
  cover: ['studio-set-dark.webp', 2560, 1432, 'FORCE / Joystick & throttle', 'FORCE / 摇杆与油门'],
  position: ['editorial/positioning.png', 3840, 2160, 'Competitive landscape / Design language', '竞品定位 / 设计语言'],
  sketchExploration: ['editorial/sketch-exploration.webp', 1200, 675, 'Concept sketches / Design directions', '概念草图 / 多方向对照'],
  conceptRefinement: ['editorial/concept-refinement.webp', 1200, 675, 'Cockpit references / Refined concept sketches', '驾驶舱意向 / 重点方案草图'],
  shells: ['editorial/shells.webp', 1271, 720, 'Throttle / Volume studies', '油门 / 体块探索'],
  studies: ['editorial/stick-studies.webp', 1275, 502, 'Joystick / Form studies', '摇杆 / 轮廓探索'],
  clay: ['editorial/clay.webp', 2956, 803, 'Design development / Process archive', '造型深化 / 油泥与打印样件记录'],
  grip: ['studio-stick-in-hand.webp', 2560, 1432, 'Joystick / Grip interaction', '摇杆 / 握持方式'],
  hands: ['editorial/two-hands.webp', 1675, 939, 'Grip position / Illustration', '双手握持 / 操作示意'],
  steps: ['editorial/steps.webp', 1683, 935, 'Throttle controls / Illustration', '油门控制 / 操作示意'],
  red: ['studio-stick-red.webp', 2560, 1432, 'Flight controls under red studio lighting', '红光下的飞行控制器'],
  dial: ['studio-throttle-dial.webp', 2560, 1432, 'Throttle / Dial & surface detail', '油门 / 旋钮与表面纹理'],
  stickHead: ['editorial/detail-stick-head.webp', 2400, 1800, 'Joystick / Control head', '摇杆 / 顶部控制区'],
  stickBase: ['editorial/detail-stick-base.webp', 2400, 1800, 'Joystick / Palm rest & base', '摇杆 / 手托与底座'],
  throttleSide: ['editorial/detail-throttle-side.webp', 2400, 1800, 'Throttle / Side controls', '油门 / 侧面控制区'],
  throttleButtons: ['editorial/detail-throttle-buttons.webp', 2400, 1800, 'Throttle / Switches & dial', '油门 / 拨键与旋钮'],
  single: ['editorial/joystick-overview.webp', 2560, 1432, 'FORCE / Flight stick', 'FORCE / 飞行摇杆'],
  simulatorDesktop: ['editorial/simulator-desktop.webp', 3200, 1799, 'Desktop simulator / Scene render', '桌面飞行模拟 / 场景渲染'],
  simulatorInUse: ['editorial/simulator-in-use.webp', 3200, 1800, 'Stick and throttle / In-use illustration', '摇杆与油门 / 双手操作场景示意'],
} satisfies Record<string, ImageRecord>;

type Neighbor = { href: string; title: string };
type Props = {
  video?: string;
  suspended: boolean;
  onExpand: (button: HTMLButtonElement, src: string, alt: string, animate: boolean) => void;
  previous: Neighbor;
  next: Neighbor;
  go: Navigate;
};

export function NavosImageStory({ video, suspended, onExpand, previous, next, go }: Props) {
  const details = useContext(CaseEditorialContext);
  if (!details) return null;
  const t = (en: string, cn: string) => details.zh ? cn : en;

  function intro(title: string, en: string, cn: string) {
    return <header className="force-intro">
      <h2 className="force-title" lang="en">{title}</h2>
      <p>{t(en, cn)}</p>
    </header>;
  }

  function image(key: keyof typeof plates, { className, caption = true }: { className?: string; caption?: boolean } = {}) {
    const [file, width, height, en, cn] = plates[key];
    const src = withBasePath(directory + file);
    const alt = t(en, cn);
    return <figure className={className}>
      <button className="project-case-image" type="button" aria-label={t('View image', '查看原图') + ' · ' + alt}
        onClick={event => onExpand(event.currentTarget, src, alt, event.detail !== 0)}>
        <img src={src} alt={alt} width={width} height={height} loading={key === 'cover' ? 'eager' : 'lazy'} draggable={false}/>
      </button>
      {caption && <figcaption lang="en">{en}</figcaption>}
    </figure>;
  }

  return <CaseViewer {...details} thumbnails={[]}><div className="navos-dark">
    <section className="force-section" data-case-reading-stop>
      {intro('FORCE / Flight control system',
        'A flight stick and throttle for desktop simulation, drawing on aircraft controls, mechanical facets and a shared design language.',
        'FORCE 飞行模拟摇杆与油门控制器。以航空操控为灵感，将精密的操作界面、机械切面与统一的产品语言融入桌面飞行体验。')}
      {image('cover')}
    </section>
    <section className="force-section" data-case-reading-stop>
      {intro('01 / Design positioning',
        'Flight simulation gear and references from other product categories help define a balance between precision, motion and function.',
        '从飞行模拟外设与跨品类产品中梳理造型方向，探索精密、动感与功能之间的平衡。')}
      {image('position')}
    </section>
    <section id="sketch-exploration" className="force-section" data-case-reading-stop>
      {intro('02 / Sketch exploration',
        'Early directions compare the grip silhouette, base volume and colour across the stick and throttle.',
        '早期草图对照了不同方向的握把轮廓、底座体量与配色。')}
      {image('sketchExploration')}
    </section>
    <section id="concept-refinement" className="force-section" data-case-reading-stop>
      {intro('03 / Concept refinement',
        'Drawing on spacecraft cockpit references, this direction explored how material and colour transitions could define the controls and base.',
        '这一方向参考太空舱驾驶室，用材质与色彩的交接推敲控制区与底座的形态。')}
      {image('conceptRefinement')}
    </section>
    <section className="force-section" data-case-reading-stop>
      {intro('04 / Form development',
        'Throttle volumes and joystick profiles show how the form evolved through studies and physical mock-ups.',
        '通过油门体块与摇杆轮廓的方案对照，展示形态探索和实际打样过程。')}
      <div className="force-pair">{image('shells')}{image('studies')}</div>
      {image('clay', { className: 'force-process' })}
    </section>
    <section className="force-section" data-case-reading-stop>
      {intro('05 / Ergonomics',
        'The grip, palm rest and controls are shaped around how each hand holds and operates its device.',
        '握持姿态、手托与操作界面的关系，是双手协同控制的设计重点。')}
      {image('grip')}
      <div className="force-pair">{image('hands')}{image('steps')}</div>
    </section>
    <section className="force-section force-bleed" aria-label={t('Studio view', '产品全幅渲染')} data-case-reading-stop>
      {image('red', { caption: false })}
    </section>
    <section className="force-section" data-case-reading-stop>
      {intro('06 / Product details',
        'Dark shells, fine surface textures and accents of orange light give the two devices a shared identity.',
        '黑灰色外壳、细密纹理与局部橙色灯光，共同构成清晰的产品识别。')}
      {image('dial')}
      <div className="force-pair force-details-pair">{image('stickHead')}{image('stickBase')}</div>
      <div className="force-pair force-details-pair">{image('throttleSide')}{image('throttleButtons')}</div>
    </section>
    <section className="force-section" data-case-reading-stop>
      {intro('07 / Product overview',
        'Shared facets, finishes and detailing tie the joystick and throttle together as one flight control system.',
        '摇杆与油门采用统一的切面、色彩与细节语言，形成完整的飞行控制系统。')}
      {image('single')}
    </section>
    <section id="immersive-experience" className="force-section force-bleed force-last" data-case-reading-stop>
      {intro('08 / Immersive experience',
        'The flight controls in a desktop simulator setup.',
        '从单品展示回到桌面飞行模拟，呈现摇杆与油门的摆放与双手操作。')}
      {image('simulatorDesktop')}
      {image('simulatorInUse')}
      {video && <figure>
        <CaseVideo src={withBasePath(video)} poster={withBasePath(directory + 'editorial/desk.webp')}
          label={t('NAVOS FX20 project film', 'NAVOS FX20 产品短片')} zh={details.zh} suspended={suspended} preload="metadata"/>
        <figcaption>{t('Desk scenario / Product film still', '桌面飞行模拟 / 产品短片画面')}</figcaption>
      </figure>}
    </section>
    <footer className="force-footer"><nav aria-label={t('Browse projects', '浏览其他项目')}>
      <a href={withBasePath(previous.href)} onClick={event => follow(event, previous.href, go)}>↖ {previous.title}</a>
      <a href={withBasePath(next.href)} onClick={event => follow(event, next.href, go)}>{next.title} ↗</a>
    </nav></footer>
  </div></CaseViewer>;
}
