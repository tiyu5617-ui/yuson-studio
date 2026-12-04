import type { ReactNode } from 'react';
import type { CasePage } from '@/lib/case-presentation';
import type { Language } from '@/lib/project-translations';
import { CaseAlbumIntro } from './case-album';
import { follow, type Navigate } from './reference-chrome';
import { CaseEditorialLayout } from './case-editorial-layout';
import './navos-image-story.css';

const renders = [
  ['studio-set-dark', 'Joystick and throttle on a black background', '黑底整机渲染，摇杆与油门推杆'],
  ['studio-stick-red', 'Joystick against a red backdrop', '红底摇杆渲染'],
  ['studio-throttle-dial', 'Throttle dial and adjacent controls', '油门旋钮与周边控制件特写'],
  ['studio-stick-in-hand', 'Hand gripping the joystick', '手持摇杆，拇指位于顶部控制区'],
] as const;

const overview = [
  ['stick-profile', 'Joystick profile', '飞行摇杆独立视角'],
  ['throttle-angle', 'Throttle three-quarter view', '油门推杆三分之四视角'],
] as const;

const details = [
  ['stick-controls', 'Thumb controls', '摇杆拇指控制区'],
  ['stick-trigger', 'Trigger and grip', '扳机与握持区'],
  ['stick-head', 'Joystick head', '摇杆顶部'],
  ['throttle-controls', 'Throttle controls', '油门推杆控制区'],
  ['base-controls', 'Base buttons', '底座按键'],
  ['throttle-end', 'Throttle end detail', '油门推杆端部'],
] as const;

const views = [
  ['set-front', 'Set from the front', '套装前视'],
  ['stick-grip', 'Grip silhouette', '握把轮廓'],
  ['base-trim', 'Base trim and controls', '底座饰条和控制区'],
  ['stick-front', 'Joystick front view', '摇杆正视'],
  ['base-profile', 'Joystick base profile', '摇杆底座侧视'],
  ['base-joint', 'Joystick base joint', '摇杆底座连接处'],
  ['stick-side', 'Joystick side detail', '摇杆侧面细节'],
  ['throttle-dark', 'Throttle studio view', '油门推杆暗底渲染'],
  ['throttle-base', 'Throttle base detail', '油门推杆底座细节'],
  ['throttle-profile', 'Throttle profile', '油门推杆侧视'],
  ['alternate-top', 'Set from above', '套装俯视'],
  ['alternate-bases', 'Base arrangement from above', '底座布局俯视'],
  ['alternate-front', 'Dark finish front view', '深色方案正面'],
  ['alternate-angle', 'Dark finish angled view', '深色方案斜视'],
] as const;

const exploration = [
  ['exploration-set', 'Early silver and purple set', '早期银紫套装'],
  ['exploration-stick', 'Early joystick form', '早期摇杆造型'],
  ['exploration-throttle', 'Early throttle form', '早期油门推杆造型'],
] as const;

const gripPrototypes = [
  ['prototype-grip-front', 'Clay grip mockup from the front', '握把泥模正视'],
  ['prototype-grip-side', 'Clay grip mockup in profile', '握把泥模侧视'],
  ['prototype-grip-in-hand', 'Grip mockup held next to its digital model', '手持握把泥模与屏幕上的数字模型'],
  ['prototype-button-layout', 'Front controls on the grip mockup', '握把泥模正面控制区'],
  ['prototype-printed-grip', '3D-printed joystick grip', '3D 打印摇杆握把'],
  ['prototype-grip-trigger', 'Close view of the trigger mockup', '扳机泥模特写'],
  ['prototype-grip-housing', 'Close view of the printed grip housing', '打印握把外壳特写'],
] as const;

const assemblyPrototypes = [
  ['prototype-throttle-controls', 'Control positions on the throttle mockup', '油门推杆原型的控制件布局'],
  ['prototype-throttle-base', 'Throttle mockup mounted on its base', '安装在底座上的油门推杆原型'],
  ['prototype-throttle-assembly', 'Inside the throttle housing', '油门推杆壳体内部'],
  ['prototype-workbench', 'Overhead view of the mockups on the workbench', '工作台原型俯拍'],
  ['prototype-set-front', 'Assembled joystick and throttle on a worktable', '工作台上的摇杆与油门推杆整机'],
  ['prototype-set-angle', 'Assembled joystick and throttle from above', '摇杆与油门推杆整机俯视'],
] as const;

export function NavosImageStory({ title, category, lead, language, template, hero, film, previous, next, go, renderImage }: {
  title: string;
  category: string;
  lead?: string;
  language: Language;
  template: CasePage;
  hero: ReactNode;
  film: ReactNode;
  previous: { href: string; title: string };
  next: { href: string; title: string };
  go: Navigate;
  renderImage: (page: CasePage, priority?: boolean) => ReactNode;
}) {
  const zh = language === 'zh';
  const visual = ([file, en, cn]: readonly [string, string, string], monochrome = false, priority = false) => (
    <figure key={file} id={'navos-' + file} className="case-story-item">
      {renderImage({
        ...template,
        id: 'navos-' + file,
        group: {
          ...template.group,
          images: ['/projects/navos-fx20/' + file + '.webp'],
          label: [en, cn],
          monochrome: monochrome || template.group.monochrome,
        },
        frames: [],
      }, priority)}
    </figure>
  );

  return <CaseEditorialLayout><div className="navos-image-story case-album">
    <section id="overview" className="navos-album-hero" aria-label={title}>
      <div className="case-hero" data-shared="navos-fx20">{visual(renders[0], false, true)}</div>
    </section>

    <div className="case-album-inner">
      <CaseAlbumIntro title={title} meta={category} lead={lead}>
        <a href="#gallery">{zh ? '项目图像' : 'Images'}</a>
        <a href="#sources">{zh ? '项目详情' : 'Project details'}</a>
      </CaseAlbumIntro>
      <section id="gallery" aria-label={zh ? '飞行摇杆与油门推杆' : 'Joystick and throttle'}>
        <div className="navos-album-grid navos-album-renders">{renders.slice(1).map(photo => visual(photo))}</div>
        <div id="navos-set-title" className="navos-album-grid">{overview.map(photo => visual(photo))}</div>
        {hero}
      </section>

      <section id="navos-detail-title" className="navos-album-spread" aria-label={zh ? '握持与控制布局' : 'Grip and control layout'}>
        <div data-viewer-group>
          <div className="navos-album-grid navos-album-controls">{details.slice(0, 3).map(photo => visual(photo))}</div>
          <p className="case-album-caption">{zh ? '摇杆的拇指控制区、扳机与顶部。' : 'Thumb controls, trigger and joystick head.'}</p>
        </div>
        <div data-viewer-group>
          <div className="navos-album-grid navos-album-controls">{details.slice(3).map(photo => visual(photo))}</div>
          <p className="case-album-caption">{zh ? '油门推杆与底座的控制细节。' : 'Controls on the throttle and base.'}</p>
        </div>
      </section>

      {film && <div className="navos-album-spread navos-album-film">{film}</div>}

      <div className="navos-album-spread">
        <details id="product-views" className="navos-image-archive">
          <summary>{zh ? '展开更多产品视角' : 'More product views'}</summary>
          <div className="navos-album-grid">{views.map(photo => visual(photo))}</div>
        </details>
        <details id="form-exploration" className="navos-image-archive">
          <summary>{zh ? '查看早期银紫色方案' : 'Early silver and purple exploration'}</summary>
          <div className="navos-album-grid navos-album-overview">{exploration.map(photo => visual(photo))}</div>
        </details>
      </div>

      <section id="navos-prototypes" className="case-photo-spread case-photo-spread--navos"
        aria-label={zh ? '原型与实物' : 'Prototypes and hardware'}
        data-case-spread={zh ? '摇杆与油门推杆的握把泥模、3D 打印原型、工作台记录与整机实拍。' :
          'Clay grip studies, 3D-printed mockups, workbench views and photos of the assembled joystick and throttle.'}>
        <div className="case-photo-row">{gripPrototypes.map(photo => visual(photo, true))}</div>
        <div className="case-photo-row">{assemblyPrototypes.map(photo => visual(photo, true))}</div>
      </section>

      <footer id="sources" className="case-album-colophon case-album-footer-grid" aria-label={zh ? '项目详情' : 'Project details'}>
        <dl><div><dt>{zh ? '项目类型' : 'Project type'}</dt><dd>{category}</dd></div></dl>
        <nav className="case-album-footer-links" aria-label={zh ? '浏览其他项目' : 'Browse projects'}>
          <a href={previous.href} onClick={event => follow(event, previous.href, go)} aria-label={`${zh ? '上一个项目' : 'Previous project'}: ${previous.title}`}>{previous.title} ↖</a>
          <a href="/" onClick={event => follow(event, '/', go)}>{zh ? '返回首页' : 'Back to home'}</a>
          <a href={next.href} onClick={event => follow(event, next.href, go)} aria-label={`${zh ? '下一个项目' : 'Next project'}: ${next.title}`}>{next.title} ↗</a>
        </nav>
      </footer>
    </div>
  </div></CaseEditorialLayout>;
}
