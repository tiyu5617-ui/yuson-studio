'use client';

import { useState } from 'react';
import { loadSiteContent, saveSiteContent, uploadSiteImage, type SiteContent } from '@/lib/site-content';
import { addArchiveItem, archiveItems, blankNotes, removeArchiveItem, saveArchiveNotes, type ArchiveCategory, type ArchiveItem } from '@/lib/visual-archive';

export function ArchiveEditor({ content }: { content: SiteContent }) {
  const items = archiveItems(content);
  const [category, setCategory] = useState<ArchiveCategory>('photography');
  const [selected, setSelected] = useState('');
  const [notes, setNotes] = useState(blankNotes);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  function edit(item: ArchiveItem) {
    setSelected(item.key);
    setNotes({ author: item.author, source: item.source, description: item.description, tags: item.tags });
  }
  async function save(change: (draft: SiteContent) => Promise<SiteContent> | SiteContent, failures: string[] = []) {
    setBusy(true);
    setMessage('');
    try {
      const current = await loadSiteContent();
      const draft = await change(current);
      if (draft !== current) await saveSiteContent(draft);
      if (selected && !draft.images[selected]) setSelected('');
      setMessage([draft === current ? '档案没有变动。' : '已保存。',
        failures.length ? '未能添加：' + failures.join('、') : ''].join(' ').trim());
    } catch (error) { setMessage(error instanceof Error ? error.message : '保存失败。'); }
    finally { setBusy(false); }
  }
  return <main id="main" className="visual-archive-editor">
    <h1>视觉档案</h1>
    <fieldset disabled={busy}><label>添加到 <select value={category} onChange={e => setCategory(e.target.value as ArchiveCategory)}>
      <option value="photography">摄影</option><option value="collection">收藏</option>
    </select></label>
    <label>添加图片 <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => {
      const files = Array.from(e.target.files ?? []);
      e.target.value = '';
      const failures: string[] = [];
      if (files.length) void save(async current => {
        let draft = current;
        for (const file of files) {
          try { draft = addArchiveItem(draft, await uploadSiteImage(file), category, blankNotes); }
          catch { failures.push(file.name); }
        }
        return draft;
      }, failures);
    }}/></label></fieldset>
    {selected && <form onSubmit={e => { e.preventDefault(); void save(current => {
      if (!current.images[selected]) throw Error('这张图片已从档案中移除。');
      return saveArchiveNotes(current, selected, notes);
    }); }}>
      <fieldset disabled={busy}>
        <label>作者<input value={notes.author} onChange={e => setNotes({ ...notes, author: e.target.value })}/></label>
        <label>来源链接<input type="url" pattern="https?://.+" value={notes.source} onChange={e => setNotes({ ...notes, source: e.target.value })}/></label>
        <label>标签<input value={notes.tags} onChange={e => setNotes({ ...notes, tags: e.target.value })}/></label>
        <label>个人记录<textarea value={notes.description} onChange={e => setNotes({ ...notes, description: e.target.value })}/></label>
        <button>保存资料</button><button type="button" onClick={() => {
          if (window.confirm('从视觉档案中移除这张图片？')) void save(current => removeArchiveItem(current, selected));
        }}>移除图片</button>
      </fieldset>
    </form>}
    <p role="status">{busy ? '正在保存…' : message}</p>
    <div className="archive-editor-images">{items.map((item,i) => <button key={item.key} disabled={busy}
      aria-label={'编辑图片 ' + (i+1)} aria-pressed={item.key === selected} onClick={() => edit(item)}>
      <img src={item.preview ?? item.src} alt="" loading="lazy" decoding="async"/>
    </button>)}</div>
  </main>;
}
