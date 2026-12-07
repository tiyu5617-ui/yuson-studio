import type { MouseEvent, ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { CaseEditorialLayout } from './case-editorial-layout';
import './hyperpet-editorial-story.css';

type Props = {
  title: string;
  year: string;
  language: Language;
  hero: CasePage;
  sourceUrl?: string;
  next: { href: string; title: string };
  go: (href: string) => void;
  renderImage: (page: CasePage, priority?: boolean) => ReactNode;
};

export function HyperpetEditorialStory({ title, year, language, hero, sourceUrl, next, go, renderImage }: Props) {
  const zh = language === 'zh';
  const category = zh ? '智能猫砂盆' : 'Smart Cat Litter Box';

  const image = (number: string, en: string, cn: string) => (
    <figure id={`hyperpet-${number}`} className="case-story-item">
      {renderImage({
        ...hero,
        id: `hyperpet-${number}`,
        group: { ...hero.group, images: [`/projects/hyperpet/hyperpet-${number}.webp`], label: [en, cn] },
        frames: [],
      })}
    </figure>
  );

  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(event.currentTarget.getAttribute('href')!);
  };

  return <CaseEditorialLayout><div className="case-album hyperpet-story">
    <section id="overview" className="hyperpet-hero" aria-labelledby="case-title">
      <div className="hyperpet-stage case-hero" data-shared="hyperpet">
        {renderImage(hero, true)}
      </div>
    </section>

    <div className="case-album-inner">
      <CaseAlbumIntro title={title} meta={`${category} · ${year}`}
        lead={<p id="hyperpet-identity-title">{zh ? 'HyperPet 是一款智能猫砂盆。前倾的上部轮廓让入口朝向前方，方便猫咪进出，也让使用者更容易观察内部。'
          : 'HyperPet is a smart cat litter box. The forward tilt brings the opening toward the cat for easier entry and exit, and gives owners a clearer view inside.'}</p>}>
        <a href="#gallery">{zh ? '项目图像' : 'Images'}</a>
        <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
      </CaseAlbumIntro>

      <section id="gallery" aria-label={zh ? '产品形态' : 'Product form'}>
        <div className="hyperpet-grid">
          {image('04', 'Three-quarter view · forward tilt', '斜侧面 · 前倾轮廓')}
          {image('07', 'Front view · entrance', '正面 · 入口轮廓')}
        </div>
      </section>

      <section id="story-details" className="hyperpet-details" aria-label={zh ? '操作细节' : 'Control details'}>
        <div className="hyperpet-grid">
          {image('02', 'Touch control area', '触摸控制区')}
          {image('03', 'Metallic pivot and housing', '金属枢轴与机身')}
        </div>
        <div id="hyperpet-details-title" className="case-album-note">
          <p>{zh ? '触摸控制区位于入口侧边。金属枢轴在深灰机身上形成清晰的视觉分界。'
            : 'The touch controls sit alongside the opening. The metallic pivot provides a clear visual break against the dark gray body.'}</p>
        </div>
      </section>

      <section id="story-structure" className="hyperpet-spread" aria-labelledby="hyperpet-structure-title" data-case-layout="feature">
        <div className="hyperpet-grid hyperpet-structure">
          {image('06', 'Separated components and internal layout', '部件分离与内部布局')}
          {image('05', 'Open configuration', '打开状态')}
          {image('08', 'Underside and base', '底部与底座')}
        </div>
        <div className="case-album-note hyperpet-note">
          <h2 id="hyperpet-structure-title">{zh ? '结构与维护' : 'Structure and maintenance'}</h2>
          <p>{zh ? '可拆卸内盆便于取出清洁。产品还配有前后红外感应、重力感应和除臭功能。'
            : 'The inner bowl can be removed for cleaning. The product also includes front and rear infrared sensing, gravity sensing and deodorization.'}</p>
        </div>
      </section>

      <section id="story-home" className="hyperpet-spread" aria-label={zh ? '居家场景' : 'In the home'}>
        <div id="hyperpet-home-title" className="hyperpet-home">{image('09', 'Home setting render', '居家场景渲染')}</div>
      </section>

      <footer id="sources" className="case-album-colophon case-album-footer-grid hyperpet-colophon"
        aria-label={zh ? '项目信息' : 'Project credits'}>
        <dl id="hyperpet-credits-title">
          <div><dt>{zh ? '我的职责' : 'My Role'}</dt><dd>{zh ? '个人分工待确认' : 'Individual contribution to be confirmed'}</dd></div>
          <div><dt>{zh ? '合作与署名' : 'Collaboration / Credits'}</dt><dd>
            SUOSI Design · Boyuan Pan, Jianshen Yuan
            <p>{zh ? '完整共同作者名单待核对' : 'Full co-owner list to be verified'}</p>
          </dd></div>
        </dl>
        <nav className="case-album-footer-links" aria-label={zh ? '浏览项目' : 'Browse projects'}>
          <a href="/" onClick={navigate}>{zh ? '返回首页' : 'Back to home'}</a>
          {sourceUrl && <a href={sourceUrl}>Behance <span aria-hidden="true">↗</span></a>}
          <a href={next.href} onClick={navigate} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>
            {next.title} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}

