import { useEffect, useState, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import { resolveTypeStyle, spacing, typographyRoles, typographyVariables, type TypeLocale, type Typography } from '@/lib/typography';
import './typography-guide.css';

const samples = {
  zh: ['物件与日常生活', '从构思走向实物', '设计探索', '产品造型与细节', '我们用草图与样件检验比例、握持与操作。', '三次模型迭代，观察不同视角的体量关系。', '局部细节 · 材质与表面', '精选作品', '02 / 造型探索', '查看项目'],
  en: ['Objects and everyday life', 'From concept to product', 'Design exploration', 'Product form and details', 'Sketches and prototypes helped us study proportion, grip and interaction.', 'Three model iterations revealed the form from different viewpoints.', 'Detail view · Materials and finish', 'Selected work', '02 / Form exploration', 'View project'],
} as const;

const measures = [
  ['标题与正文', 'Heading to body', '--space-heading'],
  ['文字与图片', 'Text to image', '--space-text-media'],
  ['图组内部', 'Image group', '--space-photo'],
  ['章节之间', 'Section rhythm', '--space-section'],
  ['页面边距', 'Page inset', '--space-page'],
  ['编辑器控件', 'Editor control gap', '--space-control'],
] as const;

export function TypographyGuide({ typography }: { typography?: Typography }) {
  const [locale, setLocale] = useState<TypeLocale>('zh');
  const [dark, setDark] = useState(false);
  const [leading, setLeading] = useState(1.65);
  const [tracking, setTracking] = useState(0);
  const [weight, setWeight] = useState(300);
  const [fontLoaded, setFontLoaded] = useState<boolean | null>(null);
  const zh = locale === 'zh';
  useEffect(() => {
    let active = true;
    const faces = [...document.fonts].filter(face => face.family.replaceAll('"', '') === 'OPPO Sans 4.0');
    void Promise.allSettled(faces.map(face => face.load())).then(results => {
      if (active) setFontLoaded(results.some(result => result.status === 'fulfilled'));
    });
    return () => { active = false; };
  }, []);
  return <main className="typography-guide" lang={zh ? 'zh-CN' : 'en'} data-tone={dark ? 'dark' : 'light'}
    style={typographyVariables(typography, locale) as CSSProperties}>
    <div className="type-guide-inner">
      <header className="type-guide-masthead">
        <a href={withBasePath('/')}>← {zh ? '首页' : 'Home'}</a>
        <div className="type-guide-controls">
          {(['zh', 'en'] as const).map(lang => <button key={lang} type="button" aria-pressed={locale === lang}
            onClick={() => setLocale(lang)}>{lang === 'zh' ? '中文' : 'English'}</button>)}
          <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>{zh ? '深色背景' : 'Dark background'}</button>
        </div>
      </header>
      <section>
        <h1 data-type-role="display">Typography &amp; Spacing Style Guide</h1>
        <p data-type-role="body">{zh ? 'YUSON STUDIO 的网站、案例与编辑器共用这套排版规范。' : 'The portfolio, case studies and editor share this system.'}</p>
        <p role="status" data-type-role="small">{fontLoaded === null ? 'OPPO Sans 4.0 · Loading' :
          fontLoaded ? 'OPPO Sans 4.0 · Version 1.700 · ' + (zh ? '已加载' : 'Loaded') :
            zh ? '当前浏览器未能加载 OPPO Sans 4.0。' : 'OPPO Sans 4.0 could not load in this browser.'}</p>
      </section>
      <section>
        <h2 data-type-role="section">{zh ? '可变字重' : 'Variable weight'}</h2>
        <div className="type-guide-weights">
          {[100, 200, 300, 400, 500, 600, 700].map(value => <div key={value}>
            <small data-type-role="label">{value}</small><p style={{ fontWeight: value }}>Aa 字 08</p>
          </div>)}
        </div>
        <label>{zh ? '连续可变字重' : 'Continuous weight'} · {weight}
          <input aria-label={zh ? '连续可变字重' : 'Continuous weight'} type="range" min={100} max={700} value={weight}
            onChange={event => setWeight(Number(event.target.value))}/>
        </label>
        <p className="type-guide-mixed" style={{ fontWeight: weight }}>Innovation in China 中国智造，慧及全球 0123456789</p>
      </section>
      <section>
        <h2 data-type-role="section">{zh ? '十种文字样式' : 'Ten text roles'}</h2>
        <dl className="type-guide-roles">
          {typographyRoles.map(([id, name, en], index) => {
            const config = resolveTypeStyle(typography, id, locale);
            return <div key={id}>
              <dt data-type-role="label">{zh ? name : en}</dt>
              <dd><div data-type-role={id}>{samples[locale][index]}</div>
                <span data-type-role="caption">{config.size} · {config.weight} · {config.leading} · {config.tracking}</span></dd>
            </div>;
          })}
        </dl>
      </section>
      <section>
        <h2 data-type-role="section">{zh ? '阅读尺度' : 'Reading measure'}</h2>
        <div className="type-guide-controls">
          <label>{zh ? '行高' : 'Line height'} · {leading}
            <input type="range" min={1.15} max={2.15} step={.05} value={leading} onChange={event => setLeading(+event.target.value)}/></label>
          <label>{zh ? '字距' : 'Tracking'} · {tracking} px
            <input type="range" min={-1} max={2} step={.1} value={tracking} onChange={event => setTracking(+event.target.value)}/></label>
        </div>
        <article className="type-guide-prose">
          <h3 data-type-role="subtitle">{zh ? '从细节理解整体' : 'Reading the form through details'}</h3>
          <p data-type-role="body" style={{ lineHeight: leading, letterSpacing: `${tracking}px` }}>
            {zh ? '把说明控制在舒适的行长内。中英文混排时，在拉丁词组与中文之间留一个普通空格。正文使用自然字距，标题用适度的字重建立层级。' :
              'Use a comfortable reading measure and natural font spacing. Give each heading enough room to introduce the description and let the images carry the visual emphasis.'}</p>
          <p data-type-role="body" style={{ lineHeight: leading, letterSpacing: `${tracking}px` }}>
            {zh ? '尺寸写作 24 mm，重量写作 120 g。型号、品牌名与 CMF、3D 等缩写保留原有写法。' :
              'Write measurements as 24 mm or 120 g. Preserve product names and acronyms such as eufy C15, CMF and 3D.'}</p>
        </article>
      </section>
      <section>
        <h2 data-type-role="section">{zh ? '空间层级' : 'Spacing scale'}</h2>
        <div className="type-guide-spacing">{spacing.map(value => <div key={value}>
          <span data-type-role="label">{value} px</span><i style={{ inlineSize: value }}/>
        </div>)}</div>
        <dl className="type-guide-measures">{measures.map(([cn, en, token]) => <div key={token}>
          <dt data-type-role="label">{zh ? cn : en}</dt><dd aria-hidden="true"><i style={{ inlineSize: `var(${token})` }}/></dd>
        </div>)}</dl>
        <div className="type-guide-image-example">
          <div><h3 data-type-role="subtitle">{zh ? '图文对齐' : 'Text and image alignment'}</h3>
            <p data-type-role="body">{zh ? '标题、说明与图片使用同一条左边线。' : 'Headings, body copy and images share one left edge.'}</p></div>
          <figure><img src={withBasePath('/projects/c15/c15-hero-side-profile.webp')} loading="lazy" width={2400} height={1462} alt="eufy C15"/>
            <figcaption data-type-role="caption">eufy C15 · {zh ? '产品侧面' : 'Side profile'}</figcaption></figure>
        </div>
      </section>
      <section className="type-guide-sources">
        <h2 data-type-role="section">{zh ? '取值依据' : 'Sources and design decisions'}</h2>
        <h3 data-type-role="subtitle">{zh ? '官方字体说明' : 'Official typeface information'}</h3>
        <p data-type-role="body">{zh ? 'ColorOS 说明了阅读与展示字形的融合、较宽松的字面间距，以及数字排版特性。本站实测原始字体文件包含 100–700 可变字重。文件内置的命名字重为 Light 300、Regular 400、Medium 500、SemiBold 600 和 Bold 700。' :
          'ColorOS describes the combination of reading and display forms, more open character spacing and numeral features. The supplied font has a continuous 100–700 weight axis, with named instances at Light 300, Regular 400, Medium 500, SemiBold 600 and Bold 700.'} <a href="https://www.coloros.com/article/A00000074/">ColorOS</a></p>
        <h3 data-type-role="subtitle">{zh ? '品牌规范与官网观察' : 'Brand reference and website observations'}</h3>
        <p data-type-role="body">{zh ? '品牌手册的公开副本对中西文相邻时的留白有示例。OPPO 官网以更重的标题区分层级，英文短栏标题常用标题式大小写，例如 New Products，正文保留句式大小写，产品名沿用品牌写法。' :
          'A public copy of the brand manual illustrates spacing between Latin and Chinese text. OPPO’s site uses heavier headings, title case for short headings such as New Products, and the original casing of product names.'} <a href="https://tool.lu/ru_RU/deck/O7/detail">{zh ? '品牌手册' : 'Brand manual'}</a> · <a href="https://www.oppo.com/en/">OPPO</a></p>
        <h3 data-type-role="subtitle">{zh ? 'YUSON 的网页取值' : 'YUSON’s web values'}</h3>
        <p data-type-role="body">{zh ? '本站的十种文字样式、行长、字重分配、色彩和 4–96 px 间距是作品集的设计取值。中文正文行高适度放宽，英文维持清晰的行长。' :
          'The ten roles, reading measure, weight choices, colors and 4–96 px spacing scale are portfolio decisions. Chinese body copy gets slightly more leading while English keeps a comfortable measure.'}</p>
      </section>
    </div>
  </main>;
}
