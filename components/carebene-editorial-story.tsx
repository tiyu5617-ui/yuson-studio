import type { ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { carebeneCredits, carebeneRoot, carebeneSections } from '@/lib/carebene-story';
import { CaseAlbumIntro } from './case-album';
import { CaseEditorialLayout } from './case-editorial-layout';
import './carebene-editorial-story.css';

type Props = {
  title: string;
  category: string;
  language: Language;
  hero: CasePage;
  next: { href: string; title: string };
  renderImage: (page: CasePage, priority?: boolean, previewSrc?: string) => ReactNode;
};

const sketchBoards = [
  ['concepts', 'Complete concept exploration board', '概念探索原画板'],
  ['refinement', 'Complete form refinement board', '造型推敲原画板'],
] as const;

const foldSequence = [
  ['opening', 'Frame open', '车架展开'],
  ['closing', 'The two sides draw together', '两侧车架向内收拢'],
  ['closed', 'Fully folded', '完全折叠'],
] as const;

const prototypePhotos = [
  ['prototype-frame-open', 'Rollator frame in the open position', '助行车原型展开状态'],
  ['prototype-frame-folded', 'Rollator frame in the folded position', '助行车原型折叠状态'],
  ['prototype-hinge-brake', 'Folded frame with a closer view of the brake and hinge', '助行车原型的刹车与折叠关节近景'],
] as const;

const albumOrder = ['folding', 'details', 'scenarios', 'in-context', 'development', 'concept-development', 'final-refinement'];
const albumSections = albumOrder.flatMap(id => carebeneSections.filter(section => section.id === id));
const projectBrief = carebeneSections.find(section => section.id === 'gallery');
const sketches = carebeneSections.find(section => section.id === 'development')?.images ?? [];
const sketchPairs = [sketches.slice(0, 2), sketches.slice(2, 4), sketches.slice(4)];

export function CarebeneEditorialStory({ title, category, language, hero, next, renderImage }: Props) {
  const index = language === 'zh' ? 1 : 0;
  const unconfirmed = index ? '待确认' : 'To be confirmed';
  const visual = ([file, en, zh]: readonly [string, string, string]) => <figure key={file} id={`carebene-${file}`} className="case-story-item">
    {renderImage({
      ...hero,
      id: `carebene-${file}`,
      group: { ...hero.group, images: [`${carebeneRoot}${file}.webp`], label: [en, zh] },
      frames: [],
    }, false, file === 'scene-overhead' ? `${carebeneRoot}scene-overhead-wide.webp` : undefined)}
    {['fold-open', 'fold-closed', 'selected-concept', 'dimensions', 'frame-side', 'studio-folded'].includes(file) &&
      <figcaption>{index ? zh : en}</figcaption>}
  </figure>;

  return <CaseEditorialLayout><div className="case-album carebene-story">
    <section id="overview" className="carebene-hero" aria-label={title}>
      <div className="case-hero" data-shared="carebene">
        {renderImage(hero, true, `${carebeneRoot}hero-spaced.webp`)}
      </div>
    </section>
    <div className="case-album-inner">
      <CaseAlbumIntro title={title} meta={`${category} · ${carebeneCredits.briefYear}`} lead={projectBrief?.copy[index]}>
        <a href="#gallery">{index ? '项目图像' : 'Images'}</a>
        <a href="#sources">{index ? '项目详情' : 'Project details'}</a>
      </CaseAlbumIntro>
      <div id="gallery">
        {albumSections.map(section => <section key={section.id} id={section.id} aria-label={section.title[index]} className="carebene-spread">
            {section.id === 'scenarios' && <div className="carebene-fold-process" data-viewer-sequence>
              <div className="carebene-gallery carebene-fold-strip">
                {foldSequence.map(([file, en, zh]) => visual([`fold-sequence-${file}`, en, zh]))}
              </div>
              <p className="carebene-caption">{index
                ? '展开 → 两侧车架向内收拢 → 完全折叠。原项目「动图制作」渲染。'
                : 'Open → frame sides draw together → fully folded. Original project animation renders.'}</p>
            </div>}
            {section.id === 'development' ? <div className="carebene-process-spreads">
              {sketchPairs.map(pair => <div key={pair[0]?.[0]} className="carebene-sketch-pair">{pair.map(visual)}</div>)}
            </div> : <div className="carebene-gallery">
              {section.images
                .filter(([file]) => section.id !== 'final-refinement' || file === 'dimensions')
                .map(visual)}
            </div>}
            {section.copy[index] && <div className="case-album-note carebene-notes">
              <p>{section.copy[index]}</p>
              {section.id === 'folding' && projectBrief?.note && <p>{projectBrief.note[index]}</p>}
              {section.id === 'scenarios' && <p>{index
                ? '运输图组依次展示客舱收纳概念渲染、汽车后备箱实拍和客舱行李舱收纳实拍。'
                : 'The travel images show the cabin storage concept render, followed by photographs of car trunk and overhead bin storage.'}</p>}
            </div>}
            {section.id === 'development' && <details className="carebene-sketch-archive">
              <summary>{index ? '查看完整草图画板' : 'View full sketch boards'}</summary>
              <div className="carebene-sketch-boards">
                {sketchBoards.map(([file, en, zh]) => <figure key={file}>
                  <a href={`${carebeneRoot}sketch-board-${file}.jpg`}>
                    <img src={`${carebeneRoot}sketch-board-${file}-preview.webp`} alt="" loading="lazy" />
                    <span>{index ? zh : en} ↗</span>
                  </a>
                </figure>)}
              </div>
              <a className="carebene-reference-link" href={`${carebeneRoot}market-reference-board.jpg`}>
                {index ? '市售产品参考 · 原画板' : 'Market references · original board'} ↗
              </a>
            </details>}
            {section.id === 'final-refinement' && <details className="carebene-sketch-archive">
              <summary>{index ? '查看侧视与折叠补充图' : 'View side and folded product views'}</summary>
              <div className="carebene-gallery">{section.images.filter(([file]) => file !== 'dimensions').map(visual)}</div>
            </details>}
        </section>)}
        <section id="carebene-prototype" className="case-photo-spread case-photo-spread--carebene"
          aria-label={index ? '实体原型' : 'Physical prototype'}
          data-case-spread={index ? '车架从展开到折叠，以及刹车与折叠关节的实拍细节。' :
            'The frame open and folded, with a closer look at the brake and folding joint.'}>
          <div className="case-photo-row" data-case-layout="feature">{prototypePhotos.map(visual)}</div>
        </section>
      </div>
      <footer id="sources" className="case-album-colophon case-album-footer-grid" aria-label={index ? '项目详情' : 'Project details'}>
        <dl className="carebene-facts">
          <div><dt>{index ? '产品名称' : 'Product name'}</dt><dd>{carebeneCredits.productName}</dd></div>
          <div><dt>{index ? '项目类型' : 'Project Type'}</dt><dd>{index ? '工业设计 · 四轮折叠助行车' : 'Industrial design · folding four-wheel rollator'}</dd></div>
          <div><dt>{index ? '需求书年份' : 'Brief Year'}</dt><dd className="carebene-brief-year">{carebeneCredits.briefYear}</dd></div>
          <div><dt>{index ? '个人分工' : 'My Role'}</dt><dd>{carebeneCredits.role[index] || unconfirmed}</dd></div>
          <div><dt>{index ? '合作与署名' : 'Collaboration'}</dt><dd>
            {carebeneCredits.client[index]} {index ? '（需求方）' : '(brief)'}<br />
            {carebeneCredits.team[index] || (index ? '团队署名待确认' : 'Team credits to be confirmed')}
          </dd></div>
        </dl>
        <nav className="case-album-footer-links" aria-label={index ? '浏览项目' : 'Browse projects'}>
          <a href="/">{index ? '返回首页' : 'Back to home'}</a>
          <a href={next.href} aria-label={`${index ? '下一个项目' : 'Next project'}: ${next.title}`}>{next.title} <span aria-hidden="true">↗</span></a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
