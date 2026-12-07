import type { ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { CaseEditorialLayout } from './case-editorial-layout';
import './origo-editorial-story.css';

const root = '/projects/origo/';
const source = 'https://www.behance.net/gallery/228306747/iGame-Origogaming-laptop';

type Localized = readonly [en: string, zh: string];
const lead: Localized = [
  'SUOSI designed the iGame Origo series for Colorful as a slim laptop for gaming and everyday use.',
  'SUOSI 为 Colorful 设计了 iGame Origo 系列，定位为兼顾游戏与日常使用的轻薄游戏本。',
];
type Image = readonly [file: string, label: Localized];
type Chapter = {
  id: string;
  label: Localized;
  title: Localized;
  copy: Localized;
  images?: readonly Image[];
};

const chapters: readonly Chapter[] = [
  {
    id: 'development',
    label: ['The Form', '整体造型'],
    title: ['A slim profile, open or closed', '从开合状态看轻薄轮廓'],
    copy: [
      'The low angle shows the base profile, while the open and closed views show how the lid and hinge meet.',
      '低角度呈现底座轮廓，开盖和闭合视角展示上盖与转轴的衔接。',
    ],
    images: [
      ['low-angle-form', ['Open laptop · low rear angle', '开盖整机 · 后侧低角度']],
      ['closed-silver', ['Closed silver laptop', '银色机身 · 闭合状态']],
    ],
  },
  {
    id: 'final-design',
    label: ['Signature Surface', '外壳识别与 CMF'],
    title: ['The Origo mark and orbital texture', 'Origo 标识与星环纹理'],
    copy: [
      'The published case pairs the iGame Origo mark with an orbital texture. The development render shows the texture with an earlier wordmark, followed by a comparison of light and dark finishes.',
      '原案例将 iGame Origo 标识与星环纹理结合。开发阶段的渲染保留了早期字标，可以看清星环在 A 面上的走向。下方组合展示深浅两种外壳视觉。',
    ],
    images: [
      ['lid-orbit', ['Development render · orbital texture and early wordmark', '开发阶段渲染 · 星环纹理与早期字标']],
      ['lid-edge-study', ['Lid texture and closed edge · development render', '上盖纹理与闭合边缘 · 开发阶段渲染']],
      ['colorful-laptop-01', ['Light and dark finishes', '深浅外壳组合']],
    ],
  },
  {
    id: 'details',
    label: ['Ventilation & Structure', '散热与结构'],
    title: ['Vents, hinge and integrated light bars', '散热开孔、转轴与一体灯条'],
    copy: [
      'The project draws on black-hole imagery for the vent design. The rear views show how the openings, hinge, ports and integrated light bars sit along the edges of the chassis.',
      '散热开孔以黑洞意象为造型线索。后侧视角展示了开孔、转轴、接口和一体灯条在机身边缘的排布。',
    ],
    images: [
      ['rear-architecture', ['Rear corner study · vents, hinge and ports', '后侧转角设计渲染 · 散热开孔、转轴与接口']],
      ['light-bar-film-still', ['Integrated light bar · product film still', '一体灯条 · 产品短片画面']],
      ['hinge-detail', ['Hinge and chassis edge', '转轴与边缘细节']],
      ['underside', ['Underside vent layout', '底壳开孔排布']],
    ],
  },
  {
    id: 'film',
    label: ['In Motion', '动态展示'],
    title: ['Origo product film', 'Origo 产品短片'],
    copy: [
      'The film shows the laptop opening and turning, with close views of the lid texture, rear vents and integrated lighting.',
      '短片通过开合与旋转展示整机，并拉近呈现外壳纹理、后侧散热开孔与灯条。',
    ],
  },
  {
    id: 'functional',
    label: ['Functional Views', '功能视角'],
    title: ['Keyboard, trackpad and side ports', '键盘、触控板与侧面接口'],
    copy: [
      'The backlit keyboard study focuses on the key area. The overhead and side views show the trackpad and port placement.',
      '背光提案特写聚焦键区，俯视与侧视图补充触控板和接口的位置。',
    ],
    images: [
      ['keyboard-backlight-study', ['Backlit key area · proposal render', '背光键区 · 提案渲染']],
      ['keyboard-deck', ['Keyboard and trackpad', '键盘与触控板']],
      ['side-profile', ['Side profile and ports', '侧面轮廓与接口']],
    ],
  },
  {
    id: 'lineup',
    label: ['Series View', '系列收尾'],
    title: ['Silver and black in one frame', '银色与黑色的整机组合'],
    copy: [
      'The original proposal render brings the silver and black chassis together, showing the lid surfaces at different opening angles.',
      '原始提案渲染将银色和黑色机身放在同一画面，呈现不同开合角度下的上盖轮廓。',
    ],
    images: [
      ['silver-black-lineup', ['Silver and black lineup · proposal render', '银黑整机组合 · 提案渲染']],
    ],
  },
];

type Props = {
  title: string;
  language: Language;
  template: CasePage;
  video?: string;
  next: { href: string; title: string };
  renderImage: (page: CasePage, priority?: boolean, previewSrc?: string) => ReactNode;
  renderVideo: (src: string, poster: string, label: string) => ReactNode;
};

export function OrigoEditorialStory({ title, language, template, video, next, renderImage, renderVideo }: Props) {
  const zh = language === 'zh';
  const index = zh ? 1 : 0;
  const category = zh ? '轻薄游戏本' : 'Slim gaming laptop';
  const media = ([file, label]: Image, priority = false) => renderImage({
    ...template,
    id: `origo-${file}`,
    chapter: undefined,
    film: undefined,
    frames: [],
    group: { layout: 'single', images: [`${root}${file}.webp`], label: [...label] },
  }, priority);
  const facts = [
    [zh ? '客户' : 'Client', 'Colorful'],
    [zh ? '设计年份' : 'Design Year', '2024'],
    [zh ? '项目类型' : 'Project Type', zh ? '游戏笔记本' : 'Gaming laptop'],
    [zh ? '个人职责' : 'My Role', zh ? '共同署名 · 具体分工待确认' : 'Credited collaborator · scope to be confirmed'],
    [zh ? '设计负责人' : 'Design Lead', 'Dyan'],
    [zh ? '团队与公开署名' : 'Collaboration / Credits', 'suosi design · Dingyu Xiao · 袁 永聪 · Ziyang Xie · Boyuan Pan · Jianshen Yuan'],
    [zh ? 'Behance 发布日期' : 'Behance Publication', zh ? '2025 年 6 月 17 日' : '17 June 2025'],
  ];

  return <CaseEditorialLayout><div className="case-album origo-story">
    <section id="overview" className="origo-hero" aria-labelledby="case-title">
      <div className="case-hero" data-shared="origo">
        {media(['hero-banner', ['Open silver iGame Origo laptop held in one hand', '手持打开的银色 iGame Origo 笔记本']], true)}
      </div>
    </section>

    <div className="case-album-inner">
      <CaseAlbumIntro title={title} meta={`${category} · 2024`} lead={lead[index]}>
        <a href="#gallery">{zh ? '项目图像' : 'Images'}</a>
        <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
      </CaseAlbumIntro>
    </div>

    <div id="gallery" className="case-album-inner">
      {chapters.map(chapter => <section key={chapter.id} id={`story-${chapter.id}`}
        className="origo-spread" aria-label={chapter.title[index]}
        data-case-layout={chapter.id === 'functional' ? 'feature' : chapter.id === 'lineup' ? 'full' : undefined}>
        {chapter.images ? <div className={`origo-grid origo-grid-${chapter.id}`}>
          {chapter.images.map(image => <figure className="case-story-item" key={image[0]} id={`origo-${image[0]}`}>
            {media(image)}
          </figure>)}
        </div> : video && renderVideo(
          video === `${root}colorful-laptop-video.mp4` ? `${root}colorful-laptop-video-h264.mp4` : video,
          `${root}film-poster.webp`,
          chapter.title[index],
        )}
        <div id={`origo-heading-${chapter.id}`} className={`case-album-note origo-note${chapter.id === 'details' ? ' origo-note-split' : ''}`}>
          {chapter.id === 'details' && <h2>{chapter.label[index]}</h2>}
          <p>{chapter.copy[index]}</p>
          {chapter.id === 'details' && <p>{zh ? '一体灯条 · 产品短片画面' : 'Integrated light bar · product film still'}</p>}
        </div>
      </section>)}
    </div>

    <footer id="sources" className="case-album-inner case-album-colophon case-album-footer-grid origo-colophon"
      aria-label={zh ? '项目资料' : 'Project credits'}>
      <dl id="origo-heading-credits">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <nav className="case-album-footer-links" aria-label={zh ? '浏览项目' : 'Browse projects'}>
        <a href="/">{zh ? '返回首页' : 'Back to home'}</a>
        <a href={source} target="_blank" rel="noreferrer">Behance <span aria-hidden="true">↗</span></a>
        <a href={next.href} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>
          {next.title} <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </footer>
  </div></CaseEditorialLayout>;
}
