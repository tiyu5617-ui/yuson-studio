import { useContext, type ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import { c15BehanceSource, c15OriginalCopy } from '@/lib/c15-original-copy';
import type { Language } from '@/lib/project-translations';
import type { Project } from '@/lib/projects';
import { CaseEditorialContext } from './case-editorial-layout';
import { CaseViewer } from './case-viewer';
import { follow, type Navigate } from './reference-chrome';
import './c15-editorial-story.css';

type ProjectLink = { href: string; title: string };
type Props = {
  project: Project;
  language: Language;
  go: Navigate;
  previous: ProjectLink;
  next: ProjectLink;
  onExpand: (button: HTMLButtonElement, src: string, alt: string, animate: boolean) => void;
  renderVideo: (src: string, poster: string, label: string) => ReactNode;
};
type Localized = readonly [zh: string, en: string];
type Plate = readonly [name: string, width: number, height: number, alt: Localized];

const root = '/projects/c15/';
const studio = '/projects/c15-display/';
const iterations: { title: Localized; copy: Localized; views: Plate[] }[] = [
  {
    title: ['第一次建模', 'First model'],
    copy: ['初版预留空间与曲面处理使形态偏离草图。', 'Clearances and rounded surfaces shifted the form away from the sketch.'],
    views: [
      ['editorial/model-01.webp', 2091, 1609, ['第一次建模透视图', 'First model perspective']],
      ['editorial/model-01-side.webp', 1100, 490, ['第一次建模侧视图', 'First model side view']],
      ['editorial/model-01-top.webp', 700, 1100, ['第一次建模俯视图', 'First model plan view']],
    ],
  },
  {
    title: ['第二次建模', 'Second model'],
    copy: ['重建主要曲面，使空间线条更接近选定方案。', 'Major surfaces were rebuilt to reflect the chosen sketch.'],
    views: [
      ['editorial/model-02.webp', 1797, 1305, ['第二次建模透视图', 'Second model perspective']],
      ['editorial/model-02-side.webp', 1100, 515, ['第二次建模侧视图', 'Second model side view']],
      ['editorial/model-02-top.webp', 1100, 1086, ['第二次建模俯视图', 'Second model plan view']],
    ],
  },
  {
    title: ['第三次建模', 'Third model'],
    copy: ['协调结构后，主要外观及结构问题基本收敛。', 'The third iteration resolved the main form and structural issues.'],
    views: [
      ['editorial/model-03.webp', 3043, 2160, ['第三次建模透视图', 'Third model perspective']],
      ['editorial/model-03-side.webp', 197, 139, ['第三次建模侧视图', 'Third model side view']],
      ['editorial/model-03-top.webp', 124, 159, ['第三次建模俯视图', 'Third model plan view']],
    ],
  },
];

export function C15EditorialStory({ project, language, go, previous, next, onExpand, renderVideo }: Props) {
  const viewer = useContext(CaseEditorialContext);
  if (!viewer) return null;
  const zh = language === 'zh';
  const t = (cn: string, en: string) => zh ? cn : en;
  function plate([name, width, height, labels]: Plate, className?: string, caption?: string, priority = false) {
    const studioImage = name.startsWith('eufy-11-');
    const url = withBasePath((studioImage ? studio : root) + name);
    const original = studioImage ? withBasePath('/projects/' + name.replace('.webp', '.png')) : url;
    const alt = t(...labels);
    return <figure key={name} className={className}>
      <button type="button" aria-label={t('查看原图 · ', 'View original · ') + alt}
        onClick={event => onExpand(event.currentTarget, original, alt, event.detail !== 0)}>
        <img src={url} width={width} height={height} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>;
  }
  function heading(title: Localized, index: string | null, ...paragraphs: Localized[]) {
    return <header className="c15-heading">
      {index && <span className="c15-index" lang="en">{index}</span>}
      <h2>{t(...title)}</h2>
      {paragraphs.map(copy => <p key={copy[1]}>{t(...copy)}</p>)}
    </header>;
  }

  return <CaseViewer {...viewer} thumbnails={[]}>
    <div className="c15-book" lang={zh ? 'zh-CN' : 'en'}>
      <section id="overview" data-case-reading-stop className="c15-cover" aria-label="eufy C15">
        {plate(['editorial/cover-station-c15.webp', 3720, 2330, ['C15 与充电基站的深色场景渲染', 'C15 and its charging station']], 'c15-cover-photo', undefined, true)}
        <header className="c15-cover-title"><strong lang="en">eufy C15</strong><span lang="en">Robotic Lawn Mower / Industrial Design</span></header>
      </section>

      <section id="story-introduction" data-case-reading-stop className="c15-introduction">
        {heading(['项目概述', 'Project introduction'], null,
          ['eufy C15 是一款采用纯视觉感知技术的智能割草机器人，定位于更具价格竞争力的产品系列。此次设计基于全新的底盘架构，在既定的工程条件与紧凑的开发周期下，寻求产品差异化、智能化特征与品牌家族语言之间的平衡。',
            'A vision-based robotic lawn mower in a more accessible product series. Built on a new chassis, the design balances differentiation, intelligent features and the eufy family language within established engineering constraints and a compressed schedule.'])}
      </section>

      <section id="story-ecosystem" data-case-reading-stop>
        {heading(['从新的结构出发。', 'A new architecture. A new stance.'], '02 / Design constraints',
          ['视觉模组的视野范围、内部堆叠及防水结构，共同限定了产品的造型空间。全新的底盘与下移的视觉模组，为 C15 更低趴的产品姿态创造了条件。',
            'The visual module’s field of view, component layout and waterproof enclosure define the design space. A new chassis and lower visual module make a lower-profile stance possible.'])}
        {plate(['c15-09.webp', 1080, 513, ['三向视场关系', 'Field of view shown in three exterior views']], 'c15-fov', t('视觉感知范围', 'Field of view'))}
      </section>

      <section id="story-research" data-case-reading-stop className="c15-continuation">
        {heading(['设计研究', 'Design research'], '03 / Design research',
          ['主流智能割草机器人的造型语言与交通工具有着较强的关联。结合客户前期的风格调研，整体以可靠性与功能感为基础，智能化特征更多集中于视觉模组。',
            'Contemporary robotic lawn mowers share visual characteristics with vehicles. The client’s prior style research informed a reliable, functional character, with intelligent expression concentrated around the visual module.'])}
        {plate(['c15-research-01.webp', 2625, 1467, ['竞品定位与风格定位矩阵', 'Category and visual positioning maps']], 'c15-research-matrix', t('品类定位与风格定位', 'Category positioning / Visual positioning'))}
      </section>

      <section id="story-direction" data-case-reading-stop className="c15-continuation">
        {heading(['设计方向', 'Design direction'], '04 / Design direction',
          ['在分析 eufy 既有产品的过程中，我发现 E18 的整体形态与高速列车具有一定的相似性。以此为切入点，进一步研究交通工具的整体轮廓、曲面关系及功能模组的形态处理。',
            'The E18 silhouette recalls high-speed trains. This association led to a study of vehicle proportions, surface relationships and functional module integration.'],
          ['在延续家族设计语言的基础上，重新组织视觉模组与前部车身的关系。', 'Reorganizing the visual module and front body while retaining the family language.'])}
        <div className="c15-photo-row c15-direction-boards">
          {plate(['c15-research-02.webp', 2652, 1296, ['视觉模组设计研究', 'Visual module design study']])}
          {plate(['c15-research-03.png', 2433, 1461, ['交通工具造型意向', 'Vehicle styling references']])}
        </div>
        <p className="c15-caption">{t('视觉模组 · 造型语言研究', 'Visual module / Form language')}</p>
      </section>

      <section id="story-development" data-case-reading-stop>
        {heading(['在克制与辨识度之间寻找形态。', 'Finding a distinctive, restrained form.'], '05 / Design exploration',
          ['围绕差异化、智能化与家族化展开造型探索，最终选择更低趴、亲和的产品姿态。',
            'Exploration focused on differentiation, intelligent expression and family identity, leading to a lower and more approachable stance.'],
          ['通过凸起的视觉模组与内凹的前部区域，突出核心功能，同时打破原先的大斜面。',
            'The raised visual module and recessed front create a clear functional focus and interrupt the former continuous slope.'])}
        {plate(['c15-sketch-exploration-dark.webp', 2800, 1431, ['前期发散草图', 'Early exploration sketches']], 'c15-sketch-sheet', t('前期形态探索', 'Early form exploration'))}
        <div className="c15-photo-row c15-selected">
          {plate(['editorial/selected-sketch-light.webp', 502, 287, ['选定方案浅色草图', 'Selected sketch in a light finish']])}
          {plate(['editorial/selected-sketch-dark.webp', 1059, 843, ['选定方案深色草图', 'Selected sketch in a dark finish']])}
        </div>
        <p className="c15-caption">{t('选定设计方向', 'Selected design direction')}</p>
      </section>

      <section id="story-models" data-case-reading-stop className="c15-continuation">
        {heading(['形态深化', 'Form development'], '06 / Form development',
          ['三次主要建模调整逐步解决草图向三维曲面转化的问题，并与结构团队协调曲面、装配关系与拆件。',
            'Three major modeling iterations resolved the transition from sketch to three-dimensional surfaces, coordinating form, assembly and part separation with structural engineers.'])}
        <div className="c15-photo-row c15-model-strip">
          {iterations.map(({ title, copy, views }, index) => <div key={title[1]}>
            <div className="c15-iteration-views">{views.map(view => plate(view))}</div>
            <p className="c15-iteration-label">0{index + 1} / {t(...title)}</p>
            <p className="c15-iteration-copy">{t(...copy)}</p>
          </div>)}
        </div>
      </section>

      <section id="story-prototype" data-case-reading-stop className="c15-continuation">
        {heading(['实体手板', 'Prototype'], '07 / Prototype',
          ['从数字模型进入实体手板阶段，观察产品在真实尺度下的整体体量、曲面关系与细节。',
            'The physical prototype brings the digital form into real scale.'])}
        <div className="c15-photo-row c15-prototype-photos">
          {plate(['prototype-overview.webp', 2400, 1800, ['手板整体', 'Full-scale prototype']])}
          {plate(['prototype-front.webp', 1800, 2400, ['手板正面', 'Prototype viewed from the front']])}
          {plate(['prototype-controls.webp', 1800, 2400, ['手板操作区', 'Prototype controls']])}
        </div>
      </section>

      <section id="story-final-design" data-case-reading-stop>
        {heading(['更低趴的姿态，更明确的功能特征。', 'A lower stance. A clearer functional focus.'], '08 / Final design',
          ['低趴的主体、连续的外壳曲面与独立的视觉模组构成 C15 的整体形态。',
            'A low-profile body, continuous shell surfaces and a distinct visual module define the C15 form.'])}
        <div className="c15-photo-row c15-final-photos">
          {plate(['c15-hero-side-profile.webp', 2400, 1462, ['C15 侧面与轮组', 'C15 side profile and wheels']])}
          {plate(['eufy-11-06.webp', 1760, 2200, ['C15 整机俯视', 'C15 from above']])}
        </div>
        {project.video && <figure className="c15-film">
          {renderVideo(withBasePath(project.video), withBasePath(studio+'eufy-11-13.webp'), t('C15 设计短片', 'C15 design film'))}
        </figure>}
      </section>

      <section id="story-details" data-case-reading-stop>
        {heading(['让核心功能成为视觉焦点。', 'Intelligence, made visible.'], '09 / Design details',
          ['将智能化表达集中于视觉模组，主体曲面保持克制，让功能特征成为形态的重点。',
            'Intelligent expression is concentrated around the visual module, while the body surfaces remain restrained.'])}
        <div className="c15-detail-photos">
          <div className="c15-photo-row c15-detail-row">
            {plate(['eufy-11-05.webp', 2200, 1650, ['视觉模组光学窗口', 'Optical windows of the vision module']])}
            {plate(['eufy-11-01.webp', 1650, 2200, ['正面的视觉模组', 'Front view of the vision module']])}
          </div>
          <div className="c15-photo-row c15-detail-row">
            {plate(['eufy-11-07.webp', 1760, 2200, ['前部格栅与曲面凹槽', 'Front grille and sculpted recess']])}
            {plate(['eufy-11-02.webp', 1650, 2200, ['顶部操作区', 'Top controls and upper shell']])}
          </div>
        </div>
      </section>

      <section id="story-station" data-case-reading-stop>
        {heading(['从主机到完整的产品组合。', 'One coherent product system.'], '10 / Charging station',
          ['在原有基站方案的基础上进行适当调整，与 C15 主机形成完整的产品组合。',
            'The existing station design was refined to accompany C15 as a coherent product system.'])}
        <div className="c15-photo-row c15-station-pair">
          {plate(['eufy-11-03.webp', 1650, 2200, ['基站顶盖与停靠平台', 'Station canopy and docking platform']])}
          {plate(['eufy-11-04.webp', 1650, 2200, ['基站俯视', 'Station plan view']])}
        </div>
        <div className="c15-photo-row c15-docking-scenes">
          {plate(['eufy-11-10.webp', 1650, 2200, ['割草机与基站的俯视构图', 'Mower and station from above']])}
          {plate(['eufy-11-12.webp', 1650, 2200, ['C15 驶入充电基站', 'C15 entering the charging station']])}
        </div>
      </section>

      <section id="story-experience" data-case-reading-stop>
        {heading(['回到真实的使用环境。', 'In its working environment.'], '11 / Product in context',
          ['从草图、三维建模到实体手板，C15 的设计在紧凑的项目周期中逐步推进。',
            'From sketch and 3D modeling to physical prototypes, C15 progressed within a compressed development schedule.'])}
        <figure className="c15-field-film">
          {renderVideo(withBasePath(root+'official-use.mp4'), withBasePath(root+'official-garden-context.webp'), t('eufy 官方庭院演示', 'Official eufy garden demonstration'))}
          <figcaption>{t('庭院使用影像 / eufy', 'Garden footage / eufy')}</figcaption>
        </figure>
        <div className="c15-photo-row c15-field-stills">
          {plate(['official-mowing-paths.webp', 1664, 560, ['草坪上的割草轨迹', 'Mowing paths on the lawn']])}
          {plate(['official-garden-context.webp', 2400, 808, ['花园使用场景', 'C15 in a residential garden']])}
        </div>
      </section>

      <footer id="sources" className="c15-credits">
        <div><h3>{t('设计团队','Design team')}</h3><p>{c15OriginalCopy.designers.join(' / ')}</p></div>
        <div><h3>{t('设计职责','Contribution')}</h3><p>{project.role}</p></div>
        <nav aria-label={t('项目来源','Project sources')}><a href={c15BehanceSource} target="_blank" rel="noreferrer">Behance</a>
          {project.links?.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{zh ? link.labelZh ?? '项目发布文章' : link.label}</a>)}
        </nav>
        <nav aria-label={t('项目导航','Project navigation')}>
          {[previous, {href:'/',title:t('返回首页','Back to home')}, next].map(link =>
            <a key={link.href} href={link.href} onClick={event => follow(event,link.href,go)}>{link.title}</a>)}
        </nav>
      </footer>
    </div>
  </CaseViewer>;
}
