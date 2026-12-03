import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowUpRight, Film, ImagePlus, NotebookText } from 'lucide-react';
import { projects } from '@/lib/projects';
import { localizedProject, type Language } from '@/lib/project-translations';
import { caseStoryboard } from '@/lib/case-storyboard';
import { casePageRatio, casePresentation } from '@/lib/case-presentation';
import { casePageKey } from '@/lib/editable-case';
import { visooFinalCreditKeys } from '@/lib/visoo-story';
import { contactCopy, contentEndpoint, identityCopy, loadSiteContent, type SiteContent } from '@/lib/site-content';
import { displaySource } from '@/lib/project-layouts';
import { aboutCopy } from './about-page';
import './site-editor.css';

const pages = [
  { id: 'home', title: '首页', href: '/' },
  { id: 'about', title: '关于', href: '/about' },
  { id: 'contact', title: '联系', href: '/contact' },
];
const imageLimit = 12 * 1024 * 1024;

async function request<T>(url: string, options: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error ?? '请求失败，请重试。');
  return result;
}

export default function SiteEditor() {
  const [saved, setSaved] = useState<SiteContent>();
  const [draft, setDraft] = useState<SiteContent>();
  const [page, setPage] = useState('home');
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('yuson-language') === 'zh' ? 'zh' : 'en');
  const [slideIndex, setSlideIndex] = useState(0);
  const galleryStrip = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const dirty = draft !== saved;

  useEffect(() => {
    document.title = '网页编辑器 — YUSON';
    document.documentElement.lang = 'zh-CN';
    loadSiteContent().then(content => {
      setSaved(content);
      setDraft(content);
    }).catch(() => setError('无法连接本地内容服务。请从本地预览地址打开编辑器。'));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ''; }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const project = projects.find(item => item.id === page);
  const localized = project && localizedProject(project, language);
  const slides = localized ? casePresentation(caseStoryboard(localized, language)) : [];
  const slide = slides[slideIndex];
  const preview = project ? `/project/${project.id}${slideIndex && slide ? `#${slide.id}` : ''}` :
    pages.find(item => item.id === page)?.href ?? '/';

  function change(kind: 'text' | 'images', key: string, value?: string) {
    setDraft(previous => {
      if (!previous) return previous;
      const entries = { ...previous[kind] };
      if (value === undefined) delete entries[key];
      else entries[key] = value;
      return { ...previous, [kind]: entries };
    });
    setStatus('');
    setError('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || !dirty || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await request<SiteContent>(contentEndpoint, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft),
      });
      setSaved(result);
      setDraft(result);
      setStatus('已保存。刷新作品集即可看到修改。');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '保存失败。');
    } finally { setBusy(false); }
  }

  async function upload(key: string, file: File) {
    if (file.size > imageLimit) { setError('图片最大支持 12 MB。'); return; }
    setBusy(true);
    setError('');
    setStatus('正在上传图片…');
    try {
      const result = await request<{ src: string }>('/api/site-image', {
        method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file,
      });
      change('images', key, result.src);
    } catch (failure) {
      setStatus('');
      setError(failure instanceof Error ? failure.message : '上传失败。');
    } finally { setBusy(false); }
  }

  function field(key: string, label: string, original = '', multiline = false) {
    const id = `${language}.${key}`;
    const value = draft?.text[id] ?? original;
    const props = { id, value, maxLength: 6000, lang: language,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        change('text', id, event.target.value === original ? undefined : event.target.value) };
    return <div key={id} className="editor-field">
      <div className="editor-field-heading">
        <label htmlFor={id}>{label}</label>
        {draft?.text[id] !== undefined && <button type="button" className="editor-reset" onClick={() => change('text', id)}>恢复原文</button>}
      </div>
      {multiline ? <textarea {...props} rows={3}/> : <input {...props} type="text"/>}
    </div>;
  }

  function image(key: string, label: string, original: string) {
    return <div key={key} className="editor-image">
      <img src={draft?.images[key] ?? displaySource(original)} alt={label} loading="lazy"/>
      <div className="editor-image-controls">
        <p>{label}</p>
        <label className="editor-upload">
          <ImagePlus aria-hidden="true" size={16}/> 替换图片
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label={`替换${label}`} onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void upload(key, file);
          }}/>
        </label>
        {draft?.images[key] && <button type="button" className="editor-reset" onClick={() => change('images', key)}>恢复原图</button>}
      </div>
    </div>;
  }

  const slideKey = slide && project ? casePageKey(project.id, slide.id) : '';

  return <main className="site-editor">
    <form onSubmit={save}>
      <header className="editor-header">
        <div>
          <p className="editor-brand">YUSON / PORTFOLIO</p>
          <h1>网页编辑器</h1>
        </div>
        <div className="editor-actions">
          <a className="editor-button" href="/editor?section=home">Home Page Editor</a>
          <a className="editor-button" href="/editor?section=archive">管理归档照片</a>
          <a className="editor-button" href={preview} target="_blank" rel="noopener">查看页面 <ArrowUpRight size={15} aria-hidden="true"/></a>
          <button className="editor-button editor-save" disabled={!draft || !dirty || busy}>保存修改</button>
        </div>
      </header>
      <div className="editor-status" aria-live="polite">
        {error ? <p role="alert">{error}</p> : <p>{status || (dirty ? '有未保存的修改' : draft ? '选择页面开始编辑。' : '正在读取网站内容…')}</p>}
      </div>
      {draft && <fieldset disabled={busy} className="editor-body">
        <div className="editor-selectors">
          <label>页面
              <select value={page} onChange={event => {
                setPage(event.target.value);
                setSlideIndex(0);
                galleryStrip.current?.scrollTo({ left: 0 });
              }}>
              <optgroup label="网站">{pages.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
              <optgroup label="项目">{projects.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
            </select>
          </label>
          <label>文字语言
            <select value={language} onChange={event => setLanguage(event.target.value as Language)}>
              <option value="zh">简体中文</option><option value="en">English</option>
            </select>
          </label>
        </div>
        {page === 'home' && <section className="editor-section">
          <h2>首页</h2>
          <a className="editor-button" href="/editor?section=home">编辑首页版式和内容</a>
        </section>}
        {page === 'about' && <section className="editor-section">
          <h2>关于</h2>
          {field('home.name', '姓名', identityCopy[language].name)}
          {field('home.role', '职业称谓', identityCopy[language].role)}
          {field('about.biography', '个人介绍', aboutCopy[language].biography, true)}
        </section>}
        {page === 'contact' && <section className="editor-section">
          <h2>联系</h2>
          {field('contact.title', '标题', contactCopy[language].title)}
          {field('contact.intro', '说明', contactCopy[language].intro, true)}
        </section>}
        {project && localized && <>
          <section className="editor-section">
            <div className="editor-gallery-heading">
              <h2>案例画廊</h2>
              <label className="editor-slide-picker">画面
                <select value={slideIndex} onChange={event => {
                  const index = Number(event.target.value);
                  setSlideIndex(index);
                  galleryStrip.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}>
                  {slides.map((item, index) => <option key={item.id} value={index}>{String(index + 1).padStart(2, '0')} · {item.note.eyebrow}</option>)}
                </select>
              </label>
            </div>
            <div className="editor-gallery-strip" ref={galleryStrip} role="group" aria-label="按画廊顺序选择画面">
              {slides.map((item, index) => {
                const key = casePageKey(project.id, item.id);
                const chapter = item.chapter;
                const ratio = casePageRatio(item);
                const images = !chapter || chapter.kind === 'gallery'
                  ? item.group.images.map((src, imageIndex) => draft.images[`${key}.image.${imageIndex}`] ?? displaySource(src))
                  : chapter.kind === 'video' && chapter.poster ? [chapter.poster] : [];
                const Placeholder = chapter?.kind === 'video' ? Film : NotebookText;
                return <button type="button" key={item.id} className="editor-gallery-card"
                  aria-pressed={slideIndex === index} onClick={() => setSlideIndex(index)}
                  style={{ '--editor-card-ratio': ratio } as CSSProperties}>
                  <span className="editor-gallery-thumb" style={{ '--editor-thumb-columns': Math.min(2, images.length) || 1 } as CSSProperties}>
                    {images.length ? images.map((src, imageIndex) => <img key={imageIndex} src={src} alt="" loading="lazy"/>) :
                      <Placeholder size={28} aria-hidden="true"/>}
                  </span>
                  <span className="editor-gallery-card-label">{String(index + 1).padStart(2, '0')} · {item.note.eyebrow}</span>
                </button>;
              })}
            </div>
            {slide && <>
              {(!slide.chapter || slide.chapter.kind === 'gallery') && <div className="editor-image-grid">
                {slide.group.images.map((src, index) => image(`${slideKey}.image.${index}`, slide.film ? '影片封面' : `画面图片 ${index + 1}`, src))}
              </div>}
              {slideIndex === 0 && <div className="editor-overview-fields">
                <h3>案例概览</h3>
                <p>第 1 张画面同时用于案例开场。以下文字显示在概览。</p>
                {field(`${slideKey}.eyebrow`, '小标题', slide.note.eyebrow)}
                {field(`${slideKey}.title`, '标题', slide.note.title)}
                {Array.from({ length: Math.max(2, slide.note.paragraphs?.length ?? 0) }, (_, index) =>
                  field(`${slideKey}.paragraph.${index}`, `说明 ${index + 1}`, slide.note.paragraphs?.[index], true))}
              </div>}
              {slide.note.sections?.map((section, index) => <div className="editor-detail" key={index}>
                {field(`${slideKey}.section.${index}.title`, '分段标题', section.title)}
                {section.body !== undefined && field(`${slideKey}.section.${index}.body`, '分段说明', section.body, true)}
                {section.items?.map((item, itemIndex) => field(`${slideKey}.section.${index}.item.${itemIndex}`, `条目 ${itemIndex + 1}`, item, true))}
              </div>)}
              {slide.chapter?.kind === 'video' && field(`${slideKey}.caption`, '视频图注', slide.chapter.label)}
              {slide.chapter?.kind === 'gallery' && field(`${slideKey}.caption`, '图片图注', slide.group.label[language === 'zh' ? 1 : 0])}
              {slide.chapter?.kind === 'demos' && <p>此画面展示项目演示影片。</p>}
            </>}
          </section>
          <section className="editor-section">
            <h2>项目信息</h2>
            {field(`project.${project.id}.title`, '项目名称', localized.title)}
            {field(`project.${project.id}.category`, '项目类别', localized.caseSubtitle ?? localized.category)}
            {field(`project.${project.id}.year`, '年份', localized.year)}
            {project.id === 'visoo' && <>
              {field(visooFinalCreditKeys.role, '我的职责（确认后填写）')}
              {field(visooFinalCreditKeys.credits, '合作与署名（确认后填写）')}
            </>}
            {image(`project.${project.id}.cover`, '首页封面', project.cardImage ?? localized.cover)}
          </section>
        </>}
        <p className="editor-footer">图片适用于两种语言。支持 JPG、PNG、WebP、GIF，每张最多 12 MB。</p>
      </fieldset>}
    </form>
  </main>;
}
