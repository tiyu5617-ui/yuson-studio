import type { MouseEvent, ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { CaseEditorialLayout } from './case-editorial-layout';
import './qinliy-editorial-story.css';

type ProjectLink = { href: string; title: string };
type Props = {
  title: string;
  year: string;
  language: Language;
  pages: CasePage[];
  next: ProjectLink;
  sourceUrl?: string;
  go: (path: string) => void;
  renderImage: (page: CasePage, priority?: boolean) => ReactNode;
  renderVideo: (src: string, poster: string, label: string) => ReactNode;
};

const assetRoot = '/projects/qinliy/';

export function QinliyEditorialStory({ title, year, language, pages, next, sourceUrl, go, renderImage, renderVideo }: Props) {
  const zh = language === 'zh';
  const category = zh ? '猫咪饮水机' : 'Cat Water Fountain';
  const byId = new Map(pages.map(page => [page.id, page]));
  const film = byId.get('film')?.chapter;
  const template = byId.get('hero');

  const visual = (page: CasePage | undefined, caption?: string, priority = false) => page && (
    <figure id={page.id} className="case-story-item qinliy-visual" aria-label={caption}>
      {renderImage(page, priority)}
    </figure>
  );
  const image = (id: string, caption?: string) => visual(byId.get(id), caption);
  const still = (name: string, en: string, cn: string) => template && visual({
    ...template,
    id: name,
    group: { ...template.group, images: [assetRoot + name + '.webp'], label: [en, cn] },
    frames: [],
  }, zh ? cn : en);

  const navigate = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(href);
  };

  return <CaseEditorialLayout><div className="case-album qinliy-story">
    <section id="overview" className="qinliy-hero" aria-label={title}>
      <div className="qinliy-hero-stage">
        <div className="qinliy-hero-photo case-hero" data-shared="qinliy">
          {visual(byId.get('gallery-2-1'), undefined, true)}
        </div>
      </div>
    </section>

    <div className="case-album-inner">
      <CaseAlbumIntro title={title} meta={`${category} · ${year}`}
        lead={zh ? 'SUOSI 为 Qinliy 设计了品牌首款猫咪饮水机。圆角不锈钢盆融入居家环境，透明上盖让日常检查与维护更直观。'
          : 'SUOSI designed Qinliy’s first cat fountain. A rounded steel basin sits naturally in a home setting, and a transparent lid makes the filter easier to check and maintain.'}>
        <a href="#gallery">{zh ? '项目图像' : 'Images'}</a>
        <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
      </CaseAlbumIntro>
      <section id="gallery" aria-labelledby="case-title">
        <div className="qinliy-plates qinliy-room">
          {image('gallery-0', zh ? '居家场景' : 'At home')}
        </div>
        <div className="qinliy-plates qinliy-product-spread">
          {image('gallery-1', zh ? '产品全貌' : 'Complete fountain')}
          {still('qinliy-11', 'Clear lid and basin edge', '透明盖与水盆的衔接')}
        </div>
      </section>

      <section id="story-water" className="qinliy-spread" aria-label={zh ? '水流与过滤' : 'Water and filtration'}>
        <div data-case-layout="feature">
          <div className="qinliy-plates qinliy-water-plates qinliy-feature-first">
            {still('water-path-film-still', 'Stepped water path · Product film', '阶梯式水路剖视 · 产品影片画面')}
            {image('hero', zh ? '从上方查看透明盖内侧' : 'Looking through the transparent lid')}
            {still('filter-rinse-film-still', 'Rinsing the filter · Product film', '冲洗滤芯 · 产品影片画面')}
          </div>
          <div className="case-album-note qinliy-notes">
            <p>{zh ? '透过上盖可以查看滤芯状态。打开上盖，即可取出滤芯清洗或更换。水沿阶梯式路径流下，设计目的在于降低流水声。'
              : 'The clear lid makes the filter visible and opens for cleaning or replacement. The stepped water path is designed to reduce the sound of running water.'}</p>
            <p>{zh ? '透明盖与滤芯维护。水路剖视和冲洗画面来自产品影片。' : 'Clear lid and filter maintenance. The cutaway and rinsing views are from the product film.'}</p>
          </div>
        </div>
      </section>

      <section id="story-experience" className="qinliy-spread" aria-label={zh ? '换电与打开上盖' : 'Swapping the battery and opening the lid'}>
        <div data-case-layout="feature">
          <div className="qinliy-plates qinliy-operation-plates qinliy-feature-first">
            {image('gallery-2-0', zh ? '取出快拆电池控制模块' : 'Removing the quick-release battery controller')}
            {image('gallery-3-2', zh ? '打开透明上盖' : 'Opening the transparent lid')}
            {still('qinliy-09', 'Lifting the lid with both hands', '双手提起上盖')}
          </div>
          <div className="case-album-note qinliy-notes">
            <p>{zh ? '电池控制模块可直接取出。需要充电时，可以换上另一块已充满电的电池模块。'
              : 'The control module lifts out so a depleted battery can be swapped for a charged one.'}</p>
          </div>
        </div>
      </section>

      <section id="story-assembly" className="qinliy-spread" aria-label={zh ? '上盖、控制器与内部装配' : 'Lid, controller and internal assembly'}>
        <div className="qinliy-plates qinliy-control-plates">
          {image('gallery-3-0', zh ? '操作顶部组件' : 'Handling the top component')}
          {image('gallery-3-1', zh ? '控制界面与机身的连接位置' : 'The control surface in place on the fountain')}
        </div>
        <div data-viewer-group>
          <div className="qinliy-plates qinliy-material-plate">
            {still('qinliy-10', 'Outlet and control panel', '出水口与控制面板')}
            {still('steel-water-film-still', 'Steel basin, outlet and clear cover · Product film', '钢盆、出水口与透明盖 · 产品影片画面')}
          </div>
          <p className="case-album-caption">{zh ? '钢盆及出水口特写来自产品影片。' : 'The basin and outlet close-up is from the product film.'}</p>
        </div>
        <div data-viewer-group>
          <div className="qinliy-plates qinliy-structure-pair">
            {still('qinliy-17', 'Internal cutaway', '内部结构透视')}
            {still('qinliy-18', 'Exploded assembly', '部件分解与装配关系')}
          </div>
          <div className="case-album-note qinliy-notes">
            <p>{zh ? '内部结构透视与装配分解。' : 'Internal cutaway and exploded assembly.'}</p>
          </div>
        </div>
      </section>

      <section id="story-home" className="qinliy-spread" aria-label={zh ? '家中的饮水与照护' : 'Drinking and care at home'}>
        <div className="qinliy-plates qinliy-home-lead">
          {still('qinliy-14', 'A cat drinking from the basin', '猫咪俯身饮水')}
        </div>
        <div className="qinliy-plates qinliy-home-plates">
          {still('qinliy-12', 'Placing the fountain on a counter', '将饮水机放上台面')}
          {still('qinliy-13', 'Setting the fountain beside the cat', '在猫咪身旁摆放饮水机')}
        </div>
        <div className="qinliy-plates qinliy-home-plates qinliy-home-closing">
          {still('qinliy-15', 'Swapping the controller at floor level', '在地面更换控制模块')}
          {still('qinliy-16', 'The fountain in a multi-cat home', '多猫家庭中的饮水机')}
        </div>
      </section>

      {film?.kind === 'video' && <section id="story-film" className="qinliy-spread qinliy-film" aria-label={zh ? '产品影片' : 'Product film'}>
        <figure id="film" className="case-story-item">
          {renderVideo(film.src, assetRoot + 'film-poster.webp', film.label)}
          <figcaption className="qinliy-caption">{zh ? '原片记录了猫咪饮水、滤芯冲洗和模块更换。'
            : 'The original film shows cats drinking, the filter being rinsed and the battery module being swapped.'}</figcaption>
        </figure>
      </section>}

      <footer id="sources" className="case-album-colophon case-album-footer-grid" aria-label={zh ? '项目详情' : 'Project details'}>
        <div>
          <dl>
            <div><dt>{zh ? '我的职责' : 'My Role'}</dt><dd>{zh ? '个人分工待确认' : 'Individual contribution to be confirmed'}</dd></div>
            <div><dt>{zh ? '合作与署名' : 'Collaboration / Credits'}</dt>
              <dd>SUOSI Design · {zh ? '潘柏源、袁剑深、袁永聪' : 'Boyuan Pan, Jianshen Yuan, Yongcong Yuan'}</dd></div>
          </dl>
          <details className="qinliy-source-copy">
            <summary>{zh ? '阅读 Behance 项目原文' : 'Read the original project text'}</summary>
            <div lang="en">
              <p>Qinliy Cat Water Fountain</p>
              <a href="https://www.amazon.com/dp/B0DGLJQJYY">🔗https://www.amazon.com/dp/B0DGLJQJYY</a>
              <p>For Qinliy, Suosi Design designed the brand's first product, a smart pet water fountain.</p>
              <p>In previous pet water fountains, users could not visualize the real-time status of the filter cartridge, which is the core module to keep the water clean, and thus could not effectively guarantee the cleanliness of the water. By redesigning the water flow, we innovated to visualize the filter cartridge, and users can clean or replace the cartridge by opening the transparent cover, making the operation extremely convenient.</p>
              <p>The noise of water flow in pet water dispenser used to bother cats and owners for a long time, but we realized that the noise can be effectively reduced under any water level through the design of step water flow route. The quick-disconnect design of the battery box controller allows users to quickly replace another fully charged battery box when the electromagnetic box runs out of power, which is seamless and greatly improves the user experience.</p>
              <p>Project /  Cat Water Fountain<br/>Category / Pet Products<br/>Date / 2023</p>
            </div>
          </details>
        </div>
        <nav className="case-album-footer-links" aria-label={zh ? '浏览其他项目' : 'Browse projects'}>
          <a href="/" onClick={navigate('/')}>{zh ? '返回首页' : 'Back to home'}</a>
          {sourceUrl && <a href={sourceUrl} aria-label={zh ? 'Behance 共同发布者' : 'Behance co-owners'}>Behance <span aria-hidden="true">↗</span></a>}
          <a href={next.href} onClick={navigate(next.href)} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>
            {next.title} <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
