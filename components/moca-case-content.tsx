import type { MouseEvent, ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import { mocaDesignSource, mocaNewsSource, mocaProductSource } from '@/lib/case-editorial';
import { mocaCopy } from '@/lib/moca-editorial-copy';
import { mocaChineseCopy, mocaOriginalCopy as original } from '@/lib/moca-original-copy';
import { mocaGallery } from '@/lib/project-layouts';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { MocaFieldDemos } from './moca-field-demos';
import { CaseEditorialLayout } from './case-editorial-layout';
import './moca-case-content.css';

type ProjectLink = { href: string; title: string };
type Props = {
  title: string;
  category: string;
  language: Language;
  pages: CasePage[];
  next: ProjectLink;
  previous: ProjectLink;
  go: (path: string) => void;
  renderImage: (page: CasePage, priority?: boolean) => ReactNode;
  renderVideo: (src: string, poster: string, label: string) => ReactNode;
};

export function MocaCaseContent({ title, category, language, pages, next, previous, go, renderImage, renderVideo }: Props) {
  const zh = language === 'zh';
  const copy = mocaCopy[language];
  const storyCopy = zh ? mocaChineseCopy : original;
  const byId = new Map(pages.map(page => [page.id, page]));
  const suitMounts = byId.get('system-0-0');
  const suitSource = mocaGallery.system[0].images[0];
  const customWearable = suitMounts && suitMounts.group.images[0] !== suitSource ? suitMounts : undefined;
  const assembly = byId.get('assembly-film')?.chapter;
  const attachmentPoster = byId.get('attachment-0')?.group.images[0] ?? '/projects/moca/field-sensor-attachment.webp';

  const media = (page: CasePage | undefined, caption?: string, priority = false) => {
    if (!page) return null;
    return <figure id={page.id} className="moca-media case-story-item" aria-label={caption}>
      {renderImage(page, priority)}
      {caption && ['wearable-2', 'application-0'].includes(page.id) && <figcaption className="moca-caption">{caption}</figcaption>}
    </figure>;
  };
  const image = (id: string, caption?: string) => media(byId.get(id), caption);
  const storyParagraph = (key: 'overview' | 'wearable' | 'sensor' | 'closing') =>
    <p data-moca-copy={key}>{storyCopy[key]}</p>;
  const navigate = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(href);
  };

  return <CaseEditorialLayout><div className="case-album moca-story">
    <section id="overview" className="moca-hero" aria-label={title}>
      <div className="moca-hero-frame case-hero" data-shared="moca">
        {media(byId.get('sensor-0'), undefined, true)}
      </div>
    </section>

    <div id="gallery" className="case-album-inner">
      <CaseAlbumIntro title={title}
        meta={<>{category} · {zh ? '2025 设计 / 2026 发布' : 'Designed 2025 / published 2026'}</>}
        lead={storyParagraph('overview')}>
        <nav aria-label={zh ? '案例导览' : 'Case study navigation'}>
          <a href="#story-sensor">{zh ? '传感器' : 'Sensors'}</a>
          <a href="#story-application">{zh ? '动作体验' : 'Motion'}</a>
          <a href="#sources">{zh ? '项目资料' : 'Credits'}</a>
        </nav>
      </CaseAlbumIntro>

      <section id="story-exploration" aria-label={zh ? '服装与数字人体' : 'Suit and digital body'} data-case-layout="feature">
        <div className="moca-study">
          {image('suit-three-view', zh ? '服装渲染 · 正面、背面与侧面' : 'Suit rendering · Front, back and side')}
          <div className="moca-study-support">
            {image('wearable-0', zh ? '服装方案渲染' : 'Suit concept rendering')}
            {image('wearable-1-0', zh ? '数字人体渲染' : 'Digital body rendering')}
          </div>
        </div>
        {byId.get('wearable-1-0')?.note.paragraphs?.[0] && <div className="case-album-note moca-note">
          <p>{byId.get('wearable-1-0')?.note.paragraphs?.[0]}</p>
        </div>}
      </section>

      <section id="story-wearable" className="moca-spread" aria-label={zh ? '穿戴系统' : 'Wearable system'}>
        <div className="moca-pair moca-wearable">
          {media(suitMounts && {
            ...suitMounts,
            id: customWearable ? 'suit-mounts' : suitMounts.id,
            group: { ...suitMounts.group, images: [suitSource] },
          }, zh ? '服装安装位 · 正面与背面' : 'Suit mounting points · Front and back')}
          {image('wearable-1-1', zh ? '模块与织物底座' : 'Module and garment mount')}
        </div>
        <div className="case-album-note moca-note">{storyParagraph('wearable')}</div>
      </section>

      <section id="story-sensor" className="moca-spread" aria-label={zh ? '传感器设计' : 'Sensor design'}>
        <div className="moca-module-form">{image('sensor-introduction', zh ? '传感模块造型' : 'Sensor module form')}</div>
        <div className="moca-pair moca-module-detail">
          {image('sensor-1-0', zh ? '模块与快拆底座' : 'Module and quick-release base')}
          {image('sensor-1-1', zh ? '内部结构分解' : 'Exploded construction')}
        </div>
        <div className="case-album-note moca-note">{storyParagraph('sensor')}</div>
      </section>

      <section id="story-charging" className="moca-spread" aria-label={zh ? '充电系统' : 'Charging system'} data-case-layout="feature">
        <div className="moca-storage">
          {image('charging-0-0')}
          <div className="moca-storage-pair">
            {image('system-0-1', zh ? '充电舱与底座' : 'Charging case and dock')}
            {image('charging-0-1', zh ? '收纳舱与接收设备' : 'Case and receiver')}
          </div>
        </div>
        <div className="case-album-note moca-note"><p>{copy.charging.body}</p></div>
      </section>

      <section id="story-final-design" className="moca-spread" aria-label={zh ? '从安装到动作采集' : 'From setup to capture'}>
        <div className="moca-workflow">
          {image('closing-0', zh ? '动作采集工作空间' : 'Capture workspace')}
          {assembly?.kind === 'video' && <figure id="assembly-film" className="moca-assembly">
            {renderVideo('/projects/moca/official-sensor-installation.mp4', attachmentPoster, copy.filmAria)}
            <figcaption className="moca-source-links moca-caption">
              <a href={assembly.src}>{zh ? '官方安装短片 ↗' : 'Official attachment clip ↗'}</a>
              <a href={mocaNewsSource}>{zh ? '封面实拍来源 ↗' : 'Poster photograph ↗'}</a>
            </figcaption>
          </figure>}
        </div>
        <div className="case-album-note moca-note"><p>{copy.system.body}</p></div>
      </section>

      <section id="story-application" className="moca-spread" aria-label={zh ? '动作捕捉体验' : 'Motion in practice'}>
        <div className="moca-motion-feature">
          {image('wearable-2', zh ? '运动场景 · 概念视觉' : 'Motion context · concept visualization')}
        </div>
        <div id="motion-demos" className="moca-motion-records">
          <MocaFieldDemos language={language} clipIds={['wearable-demo', 'digital-motion', 'robot-performance']}/>
        </div>
        <div className="moca-pair moca-motion-context">
          {media(customWearable && {
            ...customWearable,
            group: { ...customWearable.group, label: mocaGallery.wearable[0].label },
          }, zh ? '穿戴方案渲染' : 'Suit concept rendering')}
          {image('application-0', zh ? '舞蹈应用 · DAISCH 官方视觉' : 'Dance application · DAISCH visual')}
        </div>
        <div className="case-album-note moca-note"><p>{copy.motion.body}</p></div>
      </section>

      <footer id="sources" className="case-album-colophon moca-closing" aria-label={zh ? '项目资料' : 'Credits'}>
        <div className="case-album-note moca-note">{storyParagraph('closing')}</div>
        <dl className="moca-facts">
          <div><dt>{zh ? '项目类型' : 'Category'}</dt><dd>{storyCopy.category}</dd></div>
          <div><dt>{zh ? '设计年份' : 'Design date'}</dt><dd>{original.date}</dd></div>
          <div><dt>{zh ? '设计团队' : 'Designers'}</dt><dd lang="en">{original.designers[0]} / {original.designers[1]}</dd></div>
        </dl>
        <p className="moca-caption moca-credits-note">{copy.sourceNote}</p>
        <div className="moca-source-links moca-caption">
          <a href={mocaDesignSource}>SUOSI / Behance ↗</a>
          <a href={mocaProductSource}>DAISCH MOCA ↗</a>
          <a href={mocaNewsSource}>{zh ? '上观新闻' : 'Shangguan News'} ↗</a>
        </div>
        <nav className="moca-neighbors" aria-label={zh ? '浏览其他项目' : 'Browse projects'}>
          <a href={previous.href} onClick={navigate(previous.href)}>{zh ? '上一个项目' : 'Previous project'} · {previous.title}</a>
          <a href={next.href} onClick={navigate(next.href)} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>
            {next.title} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
