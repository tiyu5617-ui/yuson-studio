import type { MouseEvent, ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { CaseEditorialLayout } from './case-editorial-layout';
import './mova-editorial-story.css';

type Props = {
  title: string;
  language: Language;
  pages: CasePage[];
  next: { href: string; title: string };
  sources: readonly { url: string }[];
  go: (path: string) => void;
  renderImage: (page: CasePage, priority?: boolean) => ReactNode;
};

const credits = [
  { model: 'Vision AI', date: '2025/02', team: ['潘柏源、袁剑深', 'Pan Baiyuan, Yuan Jianshen'] },
  { model: 'NEO', date: '2024/12', team: ['袁永聪、肖嘉欣', 'Yuan Yongcong, Xiao Jiaxin'] },
] as const;

export function MovaEditorialStory({ title, language, pages, next, sources, go, renderImage }: Props) {
  const zh = language === 'zh';
  const pageById = new Map(pages.map(page => [page.id, page]));
  const localized = (cn: string, en: string) => zh ? cn : en;
  const headChangeCaption = localized('日常维护 · 更换刷头', 'Daily care · Changing the brush head');
  const image = (id: string, caption?: string, { priority = false, archiveFile = '' } = {}) => {
    const page = pageById.get(archiveFile ? 'hero' : id);
    if (!page) return null;
    const media: CasePage = archiveFile || caption ? {
      ...page,
      group: {
        ...page.group,
        images: archiveFile ? [`/projects/mova-display/${archiveFile}.webp`] : page.group.images,
        label: caption ? [caption, caption] : page.group.label,
      },
      frames: archiveFile ? [] : page.frames,
    } : page;
    return <figure id={id} aria-label={caption} className="case-story-item mova-visual">
      {renderImage(media, priority)}
      {caption && ['gallery-0-0', 'gallery-0-1', 'mova-vision-plaque-detector'].includes(id) &&
        <figcaption className="case-album-caption">{caption}</figcaption>}
    </figure>;
  };
  const archive = (file: string, caption: string) => image(`mova-${file}`, caption, { archiveFile: file });
  const navigate = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(href);
  };

  return <CaseEditorialLayout><div className="case-album mova-story">
    <section id="overview" className="mova-hero" aria-label={title}>
      <div className="mova-hero-products case-hero" data-shared="mova-fresh-20">
        {image('gallery-0-0', 'Vision AI', { priority: true })}
        {image('gallery-0-1', 'NEO', { priority: true })}
      </div>
    </section>

    <div id="gallery" className="case-album-inner">
      <CaseAlbumIntro title={title} meta={localized('电动牙刷系列 · 2024–2025', 'Electric toothbrush series · 2024–2025')}
        lead={<p>{localized('两款产品延续同一握柄轮廓，正面的长圆形区域各自承载不同的反馈方式。',
          'Both brushes share a handle silhouette. Their elongated front panels house different feedback controls.')}</p>}>
        <a href="#story-vision">Vision AI</a>
        <a href="#story-neo">NEO</a>
        <a href="#sources">{localized('项目资料', 'Credits')}</a>
      </CaseAlbumIntro>

      <section id="story-shared-form" aria-label={localized('系列轮廓与操作区', 'Shared silhouette and controls')}>
        {image('hero', localized('握柄轮廓与正面设计', 'Handle silhouette and front-panel design'))}
        <div className="mova-pair mova-media-row mova-handle-details">
          {archive('vision-panel-angle', localized('Vision AI · 曲面屏与操作区', 'Vision AI · Curved display and controls'))}
          {archive('neo-handle-angle', localized('NEO · 圆角握柄与实体按键', 'NEO · Rounded handle and physical buttons'))}
        </div>
      </section>

      <section id="story-vision" className="mova-spread" aria-labelledby="mova-vision-title">
        {archive('vision-full', localized('Vision AI · 白色与黑色整机', 'Vision AI · Complete brushes in white and black'))}
        <div className="case-album-note mova-model-note">
          <h2 id="mova-vision-title">Fresh 20 Vision AI</h2>
          <p>{localized('3D 曲面屏嵌入正面，界面针对曲面带来的视觉效果做了调整。原项目记录了用 AI 识别牙菌斑，将刷牙与口腔检查串联起来的设计。',
            'A 3D curved screen sits in the front panel. Its interface was adjusted for the optical effect of the curved surface. The original case describes AI plaque recognition linking brushing with oral checks.')}</p>
        </div>
        <div className="mova-pair mova-media-row mova-vision-details">
          {archive('vision-ui', localized('Vision AI · 屏幕界面展示', 'Vision AI · Screen interface study'))}
          {image('gallery-1', localized('Vision AI · 口腔清洁示意', 'Vision AI · Oral-care illustration'))}
        </div>
        <div className="mova-detector mova-media-row">
          {image('gallery-3-1', localized('Vision AI · 手持牙刷与手机界面', 'Vision AI · Handheld brush and phone interface'))}
          <div className="mova-detector-aside">
            {archive('vision-plaque-detector', localized('左：牙菌斑检测器 · 右：Vision AI 电动牙刷', 'Left: plaque detector · Right: Vision AI toothbrush'))}
            <div className="case-album-note">
              <p>{localized('检测器与牙刷是两件独立设备，分别用于口腔检查和日常清洁。', 'The detector and toothbrush are separate devices for oral checks and daily cleaning.')}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="story-neo" className="mova-spread" aria-labelledby="mova-neo-title">
        {archive('neo-full', localized('NEO · 白色款整机序列', 'NEO · Complete white models'))}
        <div className="case-album-note mova-model-note">
          <h2 id="mova-neo-title">Fresh 20 NEO</h2>
          <p>{localized('NEO 延续系列轮廓，正面改用实体按键与灯光反馈。四段指示灯分别对应口腔左上、右上、左下和右下。机身采用三材料注塑一体成型。',
            'NEO carries over the series silhouette and pairs physical buttons with light feedback. Four segments correspond to the upper left, upper right, lower left and lower right of the mouth. The body is formed using three-material injection molding.')}</p>
        </div>
        <div className="mova-pair mova-media-row mova-neo-details">
          {image('gallery-2', localized('NEO · 浅粉与浅蓝的实体按键和灯光区域', 'NEO · Physical controls and light zones in pink and blue'))}
          {archive('neo-construction', localized('NEO · 刷头、控制面与底部细节', 'NEO · Brush head, controls and base'))}
        </div>
      </section>

      <section id="story-experience" className="mova-spread" aria-label={localized('握持与刷牙', 'In the hand and in use')}>
        <div className="mova-experience">
          {image('gallery-3-0', localized('NEO · 手持比例', 'NEO · Scale in the hand'))}
          <div className="mova-experience-companion">
            {image('gallery-5-0', localized('日常刷牙场景', 'Everyday brushing'))}
            {archive('head-change', headChangeCaption)}
          </div>
        </div>
        <p className="case-album-caption mova-experience-caption">{headChangeCaption}</p>
      </section>

      <section id="story-packaging" className="mova-spread" aria-label={localized('包装与随行配件', 'Packaging and travel accessories')}>
        <div className="mova-packaging">
          {image('gallery-4-0', localized('Vision AI · 包装与配件', 'Vision AI · Packaging and accessories'))}
          {image('gallery-6', localized('出行场景与便携配件', 'Travel context and portable accessories'))}
        </div>
      </section>

      <footer id="sources" className="case-album-colophon mova-closing" aria-label={localized('项目资料', 'Credits')}>
        <div className="mova-pair mova-credits">
          {credits.map(({ model, date, team }, index) => (
            <section key={model} aria-labelledby={`mova-credit-${index}`}>
              <h3 id={`mova-credit-${index}`}>{model} · {date}</h3>
              <dl className="mova-facts">
                <div><dt>{localized('设计管理', 'Design management')}</dt><dd>Zaza · ID/CMF/UI</dd></div>
                <div><dt>{localized('设计团队', 'Design team')}</dt>
                  <dd>MOVA DESIGN · {localized('陈楚楚', 'Chen Chuchu')}<br/>SUOSI DESIGN · {team[zh ? 0 : 1]}</dd></div>
                <div><dt>{localized('个人职责', 'My role')}</dt>
                  <dd>{index === 0
                    ? localized('原项目未列个人署名', 'No individual credit in the original case')
                    : localized('袁永聪 · SUOSI DESIGN 设计团队成员', 'Yuan Yongcong · SUOSI DESIGN team member')}</dd></div>
              </dl>
              {sources[index] && <a className="mova-source" href={sources[index].url}>
                {localized('Behance 原项目 ↗', 'Original Behance case ↗')}
              </a>}
            </section>
          ))}
        </div>
        <nav className="case-album-footer-links" aria-label={localized('浏览其他项目', 'Browse projects')}>
          <a href="/" onClick={navigate('/')}>{localized('返回首页', 'Back to home')}</a>
          <a href={next.href} onClick={navigate(next.href)} aria-label={`${localized('下一个项目', 'Next project')}: ${next.title}`}>
            {next.title} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
