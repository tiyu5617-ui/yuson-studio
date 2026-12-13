'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, DragEvent, FormEvent, KeyboardEvent, PointerEvent } from 'react';
import { alignedPositions, copyLayer, cropOffset, devices, freeBox, freePercent, homePreviewChannel, inDeviceOrder, layerLayout, newItem, newSection, presets, usesHomeRail, usesHomeStack,
  type AlignDirection, type Device, type ElementType, type HomeAsset, type HomeDocument, type HomeState,
  type Item, type Layer, type Layout, type Locale, type Section } from '@/lib/home-layout';
import { HomeLayout } from './home-layout';
import { HomeAlignTools, HomeInspector } from './home-editor-inspector';
import { selectedTypeFields, typeFields, typographyVariables, type TypeRole, type TypeStyle } from '@/lib/typography';
import './home-editor.css';

type EditorPage = 'home' | 'work';
const pageLabels = {
  home: { title: 'Home Page Editor', name: '首页', path: '/' },
  work: { title: 'Work Gallery Editor', name: '作品画廊', path: '/cases' },
} as const;
const dragType = 'application/x-yuson-home-layer';
const assetType = 'application/x-yuson-home-asset';
const screen = {
  desktop: { width: 1440, height: 900, label: '桌面' },
  tablet: { width: 820, height: 1180, label: '平板' },
  mobile: { width: 390, height: 844, label: '移动' },
};
const typeLabel = { image: '图片', text: '文字', space: '留白', section: '模块' };
type History = { past: HomeDocument[]; present: HomeDocument; future: HomeDocument[] };
type Located = { layer: Layer | Item | Section; section?: Section; item?: Item };

async function request<T>(page: EditorPage, path = '', options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/${page}-editor${path}`, { cache: 'no-store', ...options });
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('请使用支持版式编辑的本地预览服务。');
  const value = await response.json() as T & { error?: string };
  if (!response.ok) throw Object.assign(Error(value.error ?? '操作失败，请重试。'), { status: response.status });
  return value;
}
const json = (method: string, value: unknown): RequestInit =>
  ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });

function locate(doc: HomeDocument, id: string): Located | undefined {
  if (id === doc.page.id) return { layer: doc.page };
  for (const section of doc.sections) {
    if (section.id === id) return { layer: section, section };
    const item = section.items.find(entry => entry.id === id);
    if (item) return { layer: item, item, section };
  }
}

function updateLayout(layer: Layer, device: Device, value: Partial<Layout>) {
  const next = { ...(device === 'desktop' ? layer.layout : layer.overrides?.[device]), ...value };
  for (const key of Object.keys(next) as (keyof Layout)[]) if (next[key] === undefined) delete next[key];
  if (device === 'desktop') layer.layout = next;
  else layer.overrides = { ...layer.overrides, [device]: next };
}

function insert<T extends Layer>(items: T[], added: T, before?: string) {
  const index = items.findIndex(item => item.id === before);
  items.splice(index < 0 ? items.length : index, 0, added);
}

function reorder<T extends Layer>(layers: T[], id: string, device: Device, before?: string) {
  if (id === before) return layers;
  const ordered = inDeviceOrder(layers, device);
  const target = ordered.find(layer => layer.id === id);
  if (!target) return layers;
  const result = ordered.filter(layer => layer.id !== id);
  insert(result, target, before);
  result.forEach((layer, index) => updateLayout(layer, device, { order: index + 1 }));
  return device === 'desktop' ? result : layers;
}

export default function HomeEditor({ page = 'home' }: { page?: EditorPage }) {
  const [initial, setInitial] = useState<HomeState | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => {
    let current = true;
    request<HomeState>(page).then(result => { if (current) setInitial(result); })
      .catch(error => { if (current && error.status !== 401) setError(error.message); })
      .finally(() => { if (current) setChecking(false); });
    return () => { current = false; };
  }, [page]);
  async function login(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError('');
    try { setInitial(await request<HomeState>(page, '/login', json('POST', { password }))); }
    catch (error) { setError((error as Error).message); }
    finally { setPassword(''); setChecking(false); }
  }
  if (initial) return <Workspace initial={initial} page={page}/>;
  return <main className="home-editor-login">
    <a href="/editor">← 返回网页编辑器</a>
    <h1>{pageLabels[page].title}</h1>
    <form onSubmit={login}>
      <label>本机管理员密钥<input required type="password" autoComplete="current-password"
        value={password} onChange={event => setPassword(event.target.value)}/></label>
      <button type="submit" disabled={checking}>进入编辑器</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <p>本机密钥位于项目的 <code>work/site-content/home-editor.key</code>。</p>
  </main>;
}

function Workspace({ initial, page }: { initial: HomeState; page: EditorPage }) {
  const labelsForPage = pageLabels[page];
  const [state, setState] = useState(initial);
  const [history, setHistory] = useState<History>({ past: [], present: initial.draft, future: [] });
  const current = useRef(history);
  const latestState = useRef(initial);
  const [selected, setSelected] = useState(initial.draft.page.id);
  const [supplemental, setSupplemental] = useState<string[]>([]);
  const [cropId, setCropId] = useState('');
  const [device, setDevice] = useState<Device>('desktop');
  const [locale, setLocale] = useState<Locale>('zh');
  const [copiedType, setCopiedType] = useState<Partial<Layout> | null>(null);
  const [guides, setGuides] = useState(true);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const lastFailed = useRef<HomeDocument | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [sidebar, setSidebar] = useState<'layers' | 'assets'>('layers');
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  const [assets, setAssets] = useState<HomeAsset[]>([]);
  const [search, setSearch] = useState('');
  const [project, setProject] = useState('');
  const [limit, setLimit] = useState(48);
  const [mediaPreview, setMediaPreview] = useState<HomeAsset | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<string | null>(null);
  const [available, setAvailable] = useState(screen.desktop.width);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const doc = history.present;
  const active = locate(doc, selected) ?? { layer: doc.page };
  const selectedId = active.layer.id;
  const multi = active.section && active.item ? supplemental.filter(id =>
    active.section?.items.some(item => item.id === id && !item.locked && !item.hidden)) : [];
  const boardIsFree = Boolean(active.section && layerLayout(active.section, device).freeform);
  const stackSection = active.section?.presentation === 'stack';
  const coverSection = stackSection || active.section?.presentation === 'rail';
  const locked = Boolean(active.layer.locked || (active.item && active.section?.locked));
  const scale = Math.min(1, Math.max(0.15, (available - 32) / screen[device].width));
  const labels = useMemo(() => Array.from(new Set(assets.map(asset => asset.project))).sort(), [assets]);
  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return assets.filter(asset => (!project || project === asset.project) &&
      (!keyword || (asset.name + ' ' + asset.project + ' ' + asset.src).toLowerCase().includes(keyword)));
  }, [assets, project, search]);
  const draftText = JSON.stringify(doc);
  const dirty = draftText !== JSON.stringify(state.draft);
  const unpublished = draftText !== JSON.stringify(state.published);
  const dragLayer = useRef('');
  const dragAsset = useRef('');

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let current = true;
    request<HomeAsset[]>(page, '/assets').then(result => { if (current) setAssets(result); })
      .catch(error => { if (current) setError(error.message); });
    return () => { current = false; };
  }, [page]);
  useEffect(() => {
    if (!preview) return;
    function send() {
      frame.current?.contentWindow?.postMessage({ channel: homePreviewChannel, doc, locale }, location.origin);
    }
    function ready(event: MessageEvent) {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow &&
        event.data?.channel === homePreviewChannel && event.data.ready === true) send();
    }
    window.addEventListener('message', ready);
    send();
    return () => window.removeEventListener('message', ready);
  }, [doc, preview, locale]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    const timer = !busy && lastFailed.current !== doc ? setTimeout(() => void persist('save'), 1100) : undefined;
    return () => { clearTimeout(timer); window.removeEventListener('beforeunload', warn); };
  }, [doc, dirty, busy]);

  function setDocument(next: History) {
    current.current = next;
    setHistory(next);
  }
  function commit(edit: (next: HomeDocument) => void) {
    const before = current.current;
    const next = structuredClone(before.present);
    edit(next);
    if (JSON.stringify(next) === JSON.stringify(before.present)) return;
    setDocument({ past: [...before.past.slice(-79), before.present], present: next, future: [] });
  }
  function undo() {
    const before = current.current;
    const previous = before.past.at(-1);
    if (previous) setDocument({ past: before.past.slice(0, -1), present: previous, future: [before.present, ...before.future] });
  }
  function redo() {
    const before = current.current;
    const next = before.future[0];
    if (next) setDocument({ past: [...before.past, before.present], present: next, future: before.future.slice(1) });
  }
  function select(id: string, scroll = false, additive = false) {
    const target = locate(current.current.present, id);
    if (additive && active.item && !locked && !active.item.hidden && target?.item && !target.item.locked &&
      !target.item.hidden && target.section?.id === active.section?.id) {
      if (id !== selectedId) setSupplemental(previous => previous.includes(id) ? previous.filter(layer => layer !== id) : [...previous, id]);
      setCropId('');
      return;
    }
    setSupplemental([]);
    if (id !== selectedId) setCropId('');
    setSelected(id);
    if (scroll) canvas.current?.querySelector<HTMLElement>(`[data-home-id="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function editLayer(id: string, edit: (layer: Layer | Item | Section) => void, allowLocked = false) {
    commit(next => {
      const target = locate(next, id);
      if (!target || (target.item && target.section?.locked) || (!allowLocked && target.layer.locked)) return;
      edit(target.layer);
    });
  }
  function patch(id: string, value: Partial<Item>) { editLayer(id, layer => Object.assign(layer, value)); }
  function layout(id: string, value: Partial<Layout>) { editLayer(id, layer => updateLayout(layer, device, value)); }
  function updateTypeStyle(id: string, values: TypeStyle | null) {
    commit(next => {
      const typography = next.typography ??= {};
      if (typography.custom?.[id]) {
        if (values) typography.custom[id].values[locale] = values;
        else delete typography.custom[id].values[locale];
      } else {
        const role = id as TypeRole;
        const entries = (typography.roles ??= {});
        const language = entries[role] ??= {};
        if (values) language[locale] = values;
        else delete language[locale];
      }
    });
  }
  function applyType(id: string) {
    layout(selectedId, { ...Object.fromEntries(typeFields.map(field => [field, undefined])), typeStyle: id });
  }
  function createType(name: string, base: TypeRole, values: TypeStyle) {
    if (Object.keys(doc.typography?.custom ?? {}).length >= 80) {
      setError('文字样式已达到 80 个。');
      return;
    }
    const id = 'custom-' + crypto.randomUUID();
    commit(next => {
      const styles = (next.typography ??= {}).custom ??= {};
      styles[id] = { name, base, values: { [locale]: values } };
      const layer = locate(next, selectedId)?.item;
      if (layer) updateLayout(layer, device, { ...Object.fromEntries(typeFields.map(field => [field, undefined])), typeStyle: id });
    });
  }
  function reset() { editLayer(selectedId, layer => { if (device !== 'desktop') delete layer.overrides?.[device]; }); }
  function toggleFreeform(id: string) {
    const board = canvas.current?.querySelector<HTMLElement>(`[data-home-id="${id}"]`);
    const frame = board?.getBoundingClientRect();
    if (!board || !frame?.width || !frame.height) return;
    editLayer(id, layer => {
      if (!('type' in layer) || layer.type !== 'section') return;
      const section = layer as Section;
      const settings = layerLayout(section, device);
      if (settings.freeform) {
        updateLayout(section, device, { freeform: false });
        return;
      }
      if (device === 'desktop') {
        for (const mode of ['tablet', 'mobile'] as const) {
          if (section.overrides?.[mode]?.freeform === undefined) updateLayout(section, mode, { freeform: false });
        }
      }
      if (settings.boardRatio && (device === 'desktop' || section.overrides?.[device]?.boardRatio)) {
        updateLayout(section, device, { freeform: true });
        return;
      }
      updateLayout(section, device, { freeform: true, boardRatio: (frame.width / frame.height).toFixed(5) });
      for (const item of section.items) {
        const rect = board.querySelector(`[data-home-id="${item.id}"]`)?.getBoundingClientRect();
        if (!rect) continue;
        updateLayout(item, device, {
          freeX: freePercent((rect.left - frame.left) / frame.width * 100),
          freeY: freePercent((rect.top - frame.top) / frame.height * 100),
          freeWidth: Math.max(.1, freePercent(rect.width / frame.width * 100)),
          freeHeight: Math.max(.1, freePercent(rect.height / frame.height * 100)),
        });
      }
    });
  }

  function alignLayers(direction: AlignDirection) {
    const horizontal = direction === 'left' || direction === 'center' || direction === 'right';
    const edge = direction === 'left' || direction === 'top' ? 'start' :
      direction === 'right' || direction === 'bottom' ? 'end' : 'center';
    if (!active.item || locked) return;
    if (!boardIsFree) {
      if (!multi.length) layout(selectedId, horizontal ? { gridX: edge } : { gridY: edge });
      return;
    }
    const board = canvas.current?.querySelector<HTMLElement>(`[data-home-id="${active.section?.id}"]`);
    const frame = board?.getBoundingClientRect();
    if (!board || !frame?.width || !frame.height) return;
    const targets = [selectedId, ...multi].flatMap(id => {
      const rect = board.querySelector(`[data-home-id="${id}"]`)?.getBoundingClientRect();
      return rect ? [{ id, start: horizontal ? rect.left - frame.left : rect.top - frame.top, size: horizontal ? rect.width : rect.height }] : [];
    });
    if (!targets.length) return;
    const positions = alignedPositions(targets, horizontal ? frame.width : frame.height, edge);
    commit(next => targets.forEach(({ id }, index) => {
      const target = locate(next, id);
      if (target?.item && !target.item.locked && !target.section?.locked) {
        updateLayout(target.item, device, horizontal ? { freeX: positions[index] } : { freeY: positions[index] });
      }
    }));
  }

  function toggleCrop() {
    if (active.item?.type !== 'image' || !active.item.src || locked) return;
    if (cropId === selectedId) { setCropId(''); return; }
    if (layerLayout(active.item, device).fit !== 'cover') layout(selectedId, { fit: 'cover' });
    setCropId(selectedId);
    requestAnimationFrame(() => {
      const target = canvas.current?.querySelector<HTMLElement>(`[data-home-id="${selectedId}"]`);
      target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  function setCropRatio(ratio: string) {
    if (!boardIsFree) { layout(selectedId, { ratio, height: 'auto', fit: 'cover' }); return; }
    const itemFrame = canvas.current?.querySelector(`[data-home-id="${selectedId}"]`);
    const board = itemFrame?.closest('.home-canvas-section')?.getBoundingClientRect();
    if (!itemFrame || !board?.width || !board.height) return;
    const [w, h] = ratio.split('/').map(Number);
    const width = Math.min(itemFrame.getBoundingClientRect().width, board.height * w / h);
    layout(selectedId, { fit: 'cover', freeWidth: Math.max(.1, freePercent(width / board.width * 100)),
      freeHeight: Math.max(.1, freePercent(width * h / w / board.height * 100)) });
  }

  function composeImages() {
    if (!active.section || active.item || active.section.locked) return;
    const sectionId = active.section.id;
    commit(next => {
      const section = next.sections.find(section => section.id === sectionId);
      if (!section || section.items.some(item => item.type !== 'image' || item.locked)) return;
      const images = inDeviceOrder(section.items, 'desktop').filter(item => item.src && !item.hidden);
      const pattern = [[1, 1, 2], [2, 1, 1], [1, 1, 1, 1]];
      const slots = images.flatMap((_, index) => pattern[index % pattern.length]).slice(0, images.length);
      for (const item of section.items) if (!item.src) item.hidden = true;
      for (const mode of devices) {
        const small = mode === 'mobile';
        const gap = small ? '7px' : 'clamp(8px, 1.05vw, 16px)';
        updateLayout(section, mode, { freeform: false, gap, rowGap: gap });
        let column = 1;
        let row = 1;
        images.forEach((item, index) => {
          const span = slots[index] * (small ? 2 : 1);
          if (column + span > 5) { column = 1; row++; }
          updateLayout(item, mode, {
            order: index + 1, column, row, span, gridX: 'start', gridY: 'start',
            width: '100%', height: small ? (span === 4 ? 'clamp(155px, 56vw, 300px)' : 'clamp(145px, 60vw, 320px)') :
              'clamp(145px, 28vw, 475px)', fit: 'cover',
            top: '0', bottom: '0', left: '0', right: '0',
          });
          column += span;
        });
      }
    });
  }
  function addSection(name: string) {
    const section = newSection(name);
    commit(next => next.sections.push(section));
    setFolded(previous => new Set([...previous].filter(id => id !== section.id)));
    select(section.id);
    requestAnimationFrame(() => select(section.id, true));
  }
  function addItem(type: ElementType, src = '', sectionId = active.section?.id, before?: string, placement?: Partial<Layout>) {
    const item = newItem(type, src, type === 'text' ? 2 : 1);
    if (placement) updateLayout(item, device, placement);
    const acceptsItem = (section: Section) => !section.locked && (section.presentation !== 'stack' || type === 'image');
    const target = doc.sections.find(section => section.id === sectionId && acceptsItem(section)) ??
      doc.sections.findLast(acceptsItem);
    commit(next => {
      if (target) {
        const section = next.sections.find(section => section.id === target.id)!;
        section.items.push(item);
        if (before) section.items = reorder(section.items, item.id, device, before);
      } else {
        const section = newSection('自定义空白模块');
        section.items = [item];
        next.sections.push(section);
      }
    });
    select(item.id);
    requestAnimationFrame(() => select(item.id, true));
  }
  function remove(id: string) {
    commit(next => {
      const target = locate(next, id);
      if (!target?.section || target.layer.locked || target.section.locked) return;
      if (target.item) target.section.items = target.section.items.filter(item => item.id !== id);
      else next.sections = next.sections.filter(section => section.id !== id);
      if (id === selectedId) select(target.item ? target.section.id : next.page.id);
    });
  }
  function duplicate(id: string) {
    const target = locate(doc, id);
    if (!target?.section || target.layer.locked || target.section.locked) return;
    const copy = copyLayer(target.item ?? target.section);
    commit(next => {
      const section = next.sections.find(section => section.id === target.section?.id)!;
      function afterOriginal<T extends Item | Section>(group: T[], added: T) {
        for (const mode of devices) {
          const order = inDeviceOrder(group, mode);
          order.splice(order.findIndex(layer => layer.id === id) + 1, 0, added);
          order.forEach((layer, index) => updateLayout(layer, mode, { order: index + 1 }));
        }
        group.splice(group.findIndex(layer => layer.id === id) + 1, 0, added);
      }
      if (copy.type === 'section') afterOriginal(next.sections, copy);
      else afterOriginal(section.items, copy);
    });
    select(copy.id);
    requestAnimationFrame(() => select(copy.id, true));
  }
  function moveLayer(id: string, sectionId: string, before?: string, placement?: Partial<Layout>) {
    commit(next => {
      const target = locate(next, id);
      const section = next.sections.find(entry => entry.id === sectionId);
      if (!target?.section || !section || target.layer.locked || target.section.locked) return;
      if (!target.item) next.sections = reorder(next.sections, id, device, sectionId === id ? before : sectionId);
      else if (!section.locked) {
        if (section.presentation === 'stack' && target.item.type !== 'image') return;
        if (target.section !== section) {
          target.section.items = target.section.items.filter(item => item.id !== id);
          section.items.push(target.item);
          for (const mode of devices) updateLayout(target.item, mode, { order: undefined });
        }
        if (placement) updateLayout(target.item, device, placement);
        if (id !== before) section.items = reorder(section.items, id, device, before);
      }
    });
  }
  function moveStep(id: string, direction: number) {
    const target = locate(doc, id);
    if (!target?.section) return;
    const layers = inDeviceOrder<Layer>(target.item ? target.section.items : doc.sections, device);
    const index = layers.findIndex(layer => layer.id === id);
    if (index + direction < 0 || index + direction >= layers.length) return;
    const before = layers[direction < 0 ? index - 1 : index + 2]?.id;
    moveLayer(id, target.section.id, before);
    requestAnimationFrame(() => select(id, true));
  }
  function drag(event: DragEvent, id: string) {
    const target = locate(doc, id);
    if (!target?.section || target.layer.locked || target.section.locked) { event.preventDefault(); return; }
    event.stopPropagation();
    dragLayer.current = id;
    dragAsset.current = '';
    event.dataTransfer.setData(dragType, id);
    event.dataTransfer.effectAllowed = 'move';
  }
  function drop(event: DragEvent, sectionId: string, before?: string, fromLayerPanel = false) {
    event.preventDefault();
    event.stopPropagation();
    const section = doc.sections.find(entry => entry.id === sectionId);
    const id = event.dataTransfer.getData(dragType) || dragLayer.current;
    const src = event.dataTransfer.getData(assetType) || dragAsset.current;
    dragLayer.current = '';
    dragAsset.current = '';
    if (!section) return;
    const dragged = id && locate(doc, id);
    if (dragged && !dragged.item) {
      const target = fromLayerPanel ? event.currentTarget : event.currentTarget.closest('.home-canvas-section') ?? event.currentTarget;
      const rect = target.getBoundingClientRect();
      if (event.clientY > rect.top + rect.height / 2) {
        const order = inDeviceOrder(doc.sections, device);
        const index = order.findIndex(entry => entry.id === sectionId);
        moveLayer(id, id, order[index + 1]?.id);
      } else moveLayer(id, sectionId);
      select(id);
      return;
    }
    if (section.locked) return;
    let placement: Partial<Layout> | undefined;
    const freeform = layerLayout(section, device).freeform;
    if (freeform && !fromLayerPanel) {
      const board = event.currentTarget.closest('.home-canvas-section');
      const frame = board?.getBoundingClientRect();
      if (frame?.width && frame.height) {
        placement = {
          freeX: freePercent((event.clientX - frame.left) / frame.width * 100),
          freeY: freePercent((event.clientY - frame.top) / frame.height * 100),
        };
      }
    } else if (!fromLayerPanel && !before) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width) placement = { column: Math.max(1, Math.min(4, Math.floor((event.clientX - rect.left) / (rect.width / 4)) + 1)), row: 0 };
    }
    if (id) { moveLayer(id, sectionId, before, placement); select(id); }
    if (src && assets.some(asset => asset.src === src)) {
      const targetItem = before && section.items.find(item => item.id === before);
      if (targetItem && targetItem.type === 'image' && !targetItem.src && !targetItem.locked) { patch(targetItem.id, { src }); select(targetItem.id); }
      else addItem('image', src, sectionId, before, placement);
    }
  }
  function toggleFold(id: string) {
    setFolded(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function dragImage(event: DragEvent, src: string) {
    dragAsset.current = src;
    dragLayer.current = '';
    event.dataTransfer.setData(assetType, src);
    event.dataTransfer.effectAllowed = 'copy';
  }
  function placeAsset(asset: HomeAsset, replace: boolean) {
    const id = replaceTarget ?? (active.item?.type === 'image' ? selectedId : null);
    const target = id && locate(doc, id);
    if (replace && target && !target.layer.locked && !target.section?.locked) {
      patch(target.layer.id, { src: asset.src });
      setReplaceTarget(null);
    } else if (!replace) addItem('image', asset.src);
    setMediaPreview(null);
  }
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    for (const file of Array.from(files)) {
      try {
        const { src } = await request<{ src: string }>(page, '/image', { method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' }, body: file });
        const asset = { src, name: file.name, project: '独立上传' };
        setAssets(previous => [asset, ...previous.filter(item => item.src !== src)]);
        setMediaPreview(asset);
        setProject('独立上传');
        setLimit(48);
        if (files.length === 1 && replaceTarget) {
          patch(replaceTarget, { src });
          setReplaceTarget(null);
        }
      } catch (error) { setError((error as Error).message); }
    }
  }
  async function persist(action: 'save' | 'publish' | 'restore') {
    if (pending.current) return;
    const snapshot = current.current.present;
    if (action === 'save' && JSON.stringify(snapshot) === JSON.stringify(latestState.current.draft)) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await request<HomeState>(page, '', json('PUT', { action, revision: latestState.current.revision, document: snapshot }));
      lastFailed.current = null;
      latestState.current = result;
      setState(result);
      setStatus(action === 'publish' ? labelsForPage.name + '已发布' : action === 'restore' ? '已恢复上一次发布，当前草稿仍保留' :
        JSON.stringify(result.draft) === JSON.stringify(result.published) ? '草稿已保存' : '草稿已保存 · 待发布');
    } catch (error) {
      lastFailed.current = snapshot;
      setError((error as Error).message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  function keyboard(event: KeyboardEvent) {
    if (event.key === 'Escape' && cropId) { event.preventDefault(); setCropId(''); return; }
    const field = (event.target as HTMLElement).closest('input, textarea, select, [contenteditable]');
    if (!(event.ctrlKey || event.metaKey)) return;
    if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (field instanceof HTMLElement) field.blur();
      void persist('save');
    }
    if (!field && event.key.toLowerCase() === 'z') { event.preventDefault(); if (event.shiftKey) redo(); else undo(); }
    if (!field && event.key.toLowerCase() === 'y') { event.preventDefault(); redo(); }
  }
  function resize(event: PointerEvent<HTMLButtonElement>, id: string, axis: 'width' | 'height') {
    event.stopPropagation();
    event.preventDefault();
    if (event.button !== 0) return;
    const button = event.currentTarget;
    const element = button.closest<HTMLElement>('.home-canvas-item')!;
    const section = element.closest<HTMLElement>('.home-canvas-section')!;
    const item = locate(doc, id)?.item;
    if (!item) return;
    const values = layerLayout(item, device);
    if (axis === 'height' && values.fit === 'natural') return;
    const old = axis === 'width' ? element.style.gridColumn : element.style.height;
    const base = axis === 'width' ? values.span ?? 1 : element.getBoundingClientRect().height / scale;
    const start = axis === 'width' ? event.clientX : event.clientY;
    const colWidth = section.getBoundingClientRect().width / 4;
    const rowLabel = element.querySelector<HTMLElement>('.home-layer-size');
    const oldLabel = rowLabel?.textContent;
    let next = base;
    function move(pointer: globalThis.PointerEvent) {
      const distance = (axis === 'width' ? pointer.clientX : pointer.clientY) - start;
      if (axis === 'width') {
        next = Math.min(5 - (values.column || 1), Math.max(1, base + Math.round(distance / colWidth)));
        element.style.gridColumn = values.column ? `${values.column} / span ${next}` : `span ${next}`;
      } else {
        next = Math.max(8, Math.round((base + distance / scale) / 4) * 4);
        element.style.height = next + 'px';
      }
      if (rowLabel) rowLabel.textContent = axis === 'width' ? `${next} / 4` : `${next}px`;
    }
    function finish(pointer: globalThis.PointerEvent) {
      button.removeEventListener('pointermove', move);
      button.removeEventListener('pointerup', finish);
      button.removeEventListener('pointercancel', finish);
      button.removeEventListener('lostpointercapture', finish);
      if (axis === 'width') element.style.gridColumn = old;
      else element.style.height = old;
      if (rowLabel) rowLabel.textContent = oldLabel ?? '';
      if (pointer.type === 'pointerup' && next !== base) layout(id, axis === 'width' ? { span: next } : { height: next + 'px' });
    }
    button.setPointerCapture(event.pointerId);
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerup', finish);
    button.addEventListener('pointercancel', finish);
    button.addEventListener('lostpointercapture', finish);
  }

  function freeDrag(event: PointerEvent<HTMLElement>, id: string, axis?: 'width' | 'height') {
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    if (axis) event.preventDefault();
    const handle = event.currentTarget;
    const element = handle.closest<HTMLElement>('[data-free-item]');
    const board = element?.closest<HTMLElement>('.home-canvas-section');
    const target = locate(current.current.present, id);
    if (!element || !board || !target?.item || target.item.locked || target.section?.locked) return;
    const frame = board.getBoundingClientRect();
    if (!frame.width || !frame.height) return;
    const rect = element.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    const box = {
      freeX: (rect.left - frame.left) / frame.width * 100,
      freeY: (rect.top - frame.top) / frame.height * 100,
      freeWidth: rect.width / frame.width * 100,
      freeHeight: rect.height / frame.height * 100,
    };
    const old = { transform: element.style.transform, width: element.style.width, height: element.style.height };
    const pointerId = event.pointerId;
    const paintScale = frame.width / board.offsetWidth;
    let result: Partial<Layout> | undefined;
    function move(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId !== pointerId) return;
      const dx = pointer.clientX - start.x;
      const dy = pointer.clientY - start.y;
      if (!result && Math.hypot(dx, dy) < 3) return;
      if (!result) handle.setPointerCapture(pointerId);
      element!.dataset.moving = '';
      if (axis === 'width') {
        const freeWidth = Math.min(100 - box.freeX, Math.max(4, freePercent(box.freeWidth + dx / frame.width * 100)));
        element!.style.width = freeWidth + '%';
        result = { freeWidth: freePercent(freeWidth) };
      } else if (axis === 'height') {
        const freeHeight = Math.min(100 - box.freeY, Math.max(3, freePercent(box.freeHeight + dy / frame.height * 100)));
        element!.style.height = freeHeight + '%';
        result = { freeHeight: freePercent(freeHeight) };
      } else {
        const freeX = freePercent(Math.min(Math.max(0, 100 - box.freeWidth), box.freeX + dx / frame.width * 100));
        const freeY = freePercent(Math.min(Math.max(0, 100 - box.freeHeight), box.freeY + dy / frame.height * 100));
        const tx = (freeX - box.freeX) / 100 * frame.width / paintScale;
        const ty = (freeY - box.freeY) / 100 * frame.height / paintScale;
        element!.style.transform = `translate(${tx}px, ${ty}px)`;
        result = { freeX, freeY };
      }
    }
    function finish(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId !== pointerId || (pointer.type === 'lostpointercapture' && pointer.target !== handle)) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      handle.removeEventListener('lostpointercapture', finish);
      delete element!.dataset.moving;
      Object.assign(element!.style, old);
      if (result && pointer.type === 'pointerup') layout(id, result);
    }
    select(id);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    handle.addEventListener('lostpointercapture', finish);
  }

  function nudge(event: KeyboardEvent, id: string) {
    const { key } = event;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return;
    const target = locate(current.current.present, id);
    if (!target?.item || !target.section) return;
    event.preventDefault();
    if (cropId === id) {
      const current = layerLayout(target.item, device);
      const delta = event.shiftKey ? 10 : 2;
      layout(id, { x: freePercent((current.x ?? 50) + (key === 'ArrowLeft' ? delta : key === 'ArrowRight' ? -delta : 0)),
        y: freePercent((current.y ?? 50) + (key === 'ArrowUp' ? delta : key === 'ArrowDown' ? -delta : 0)) });
      return;
    }
    const index = inDeviceOrder(target.section.items, device).findIndex(item => item.id === id);
    const box = freeBox(layerLayout(target.item, device), index);
    const amount = event.shiftKey ? 5 : .5;
    const freeX = freePercent(Math.min(100 - box.freeWidth, box.freeX + (key === 'ArrowRight' ? amount : key === 'ArrowLeft' ? -amount : 0)));
    const freeY = freePercent(Math.min(100 - box.freeHeight, box.freeY + (key === 'ArrowDown' ? amount : key === 'ArrowUp' ? -amount : 0)));
    layout(id, { freeX, freeY });
  }

  function cropDrag(event: PointerEvent<HTMLElement>, id: string) {
    if (event.button !== 0 || !event.isPrimary) return;
    const handle = event.currentTarget;
    const image = handle.querySelector('img');
    const frame = handle.querySelector('.home-image-frame')?.getBoundingClientRect();
    const item = locate(current.current.present, id)?.item;
    if (!item || !image?.naturalWidth || !frame?.width || !frame.height) return;
    event.stopPropagation();
    const view = layerLayout(item, device);
    const scale = Math.max(frame.width / image.naturalWidth, frame.height / image.naturalHeight) * (view.cropZoom ?? 1);
    const start = { x: event.clientX, y: event.clientY };
    const pointerId = event.pointerId;
    const original = { objectPosition: image.style.objectPosition, transformOrigin: image.style.transformOrigin };
    let result: { x: number; y: number } | undefined;
    function move(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId !== pointerId) return;
      const x = cropOffset(view.x ?? 50, pointer.clientX - start.x, image!.naturalWidth * scale - frame!.width);
      const y = cropOffset(view.y ?? 50, pointer.clientY - start.y, image!.naturalHeight * scale - frame!.height);
      image!.style.objectPosition = image!.style.transformOrigin = `${x}% ${y}%`;
      result = { x, y };
    }
    function finish(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId !== pointerId || (pointer.type === 'lostpointercapture' && pointer.target !== handle)) return;
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', finish);
      handle.removeEventListener('pointercancel', finish);
      handle.removeEventListener('lostpointercapture', finish);
      Object.assign(image!.style, original);
      if (pointer.type === 'pointerup' && result) layout(id, result);
    }
    handle.setPointerCapture(pointerId);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
    handle.addEventListener('lostpointercapture', finish);
  }

  function layerRow(layer: Item | Section, section: Section) {
    const parentLocked = layer.id !== section.id && Boolean(section.locked);
    const readOnly = layer.locked || parentLocked;
    return <div className="home-editor-layer" data-active={selectedId === layer.id || multi.includes(layer.id)} data-muted={layer.hidden}
      draggable={!readOnly} onDragStart={event => drag(event, layer.id)}
      onDragOver={event => event.preventDefault()} onDrop={event => drop(event, section.id, layer.type === 'section' ? undefined : layer.id, true)}>
      {layer.type === 'section' && <button type="button" className="home-editor-layer-icon" onClick={() => toggleFold(layer.id)}
        aria-expanded={!folded.has(layer.id)} aria-label={folded.has(layer.id) ? '展开模块' : '折叠模块'}>{folded.has(layer.id) ? '▸' : '▾'}</button>}
      <button type="button" className="home-editor-layer-name" aria-pressed={selectedId === layer.id || multi.includes(layer.id)}
        onClick={event => select(layer.id, true, event.shiftKey)}>
        <span>{typeLabel[layer.type]}</span><span title={layer.name}>{layer.name || typeLabel[layer.type]}</span>
      </button>
      <button type="button" className="home-editor-layer-icon" aria-label={layer.hidden ? '显示图层' : '隐藏图层'}
        title={layer.hidden ? '显示图层' : '隐藏图层'} disabled={readOnly} onClick={() => patch(layer.id, { hidden: !layer.hidden })}>{layer.hidden ? '○' : '●'}</button>
      <button type="button" className="home-editor-layer-icon" aria-label={layer.locked ? '解锁图层' : '锁定图层'}
        title={layer.locked ? '解锁图层' : '锁定图层'} disabled={parentLocked}
        onClick={() => editLayer(layer.id, entry => { entry.locked = !entry.locked; }, true)}>{layer.locked ? '锁' : '·'}</button>
    </div>;
  }

  return <main className="home-editor" style={typographyVariables(doc.typography, 'zh') as CSSProperties}
    onKeyDown={keyboard} onDragEnd={() => { dragLayer.current = ''; dragAsset.current = ''; }}>
    <header className="home-editor-toolbar">
      <div className="home-editor-brand"><a href="/editor" aria-label="返回网页编辑器">←</a><h1>{labelsForPage.title}</h1></div>
      <div className="home-editor-toolset" aria-label="撤销重做">
        <button type="button" aria-label="撤销" disabled={!history.past.length} onClick={undo}>↶</button>
        <button type="button" aria-label="重做" disabled={!history.future.length} onClick={redo}>↷</button>
      </div>
      <div className="home-editor-toolset" aria-label="设备和语言">
        {devices.map(mode => <button type="button" aria-pressed={device === mode} key={mode}
          onClick={() => { setDevice(mode); setCropId(''); }}>{screen[mode].label}</button>)}
        <button type="button" onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}>{locale === 'zh' ? '中文' : 'EN'}</button>
      </div>
      <div className="home-editor-toolset home-editor-publish" aria-label="预览和发布">
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? '退出预览' : '预览草稿'}</button>
        <button type="button" disabled={!dirty || busy} onClick={() => void persist('save')}>保存草稿</button>
        <button type="button" disabled={!unpublished || busy} onClick={() => void persist('publish')}>发布</button>
        <button type="button" disabled={busy || !state.previous} onClick={() => void persist('restore')}>恢复上次发布</button>
        <a href={labelsForPage.path} target="_blank" rel="noreferrer">{labelsForPage.name} ↗</a>
        <a href="/typography/" target="_blank" rel="noreferrer">排版规范 ↗</a>
      </div>
    </header>
    <div className="home-editor-status" role="status">{error ? <strong>{error}</strong> :
      <span>{busy ? '正在保存…' : dirty ? '有修改，等待自动保存' :
        status || (unpublished ? '草稿已保存 · 待发布' : '当前布局与发布版本一致')}</span>}
      <span>{screen[device].width} × {screen[device].height} · {Math.round(scale * 100)}%</span>
    </div>
    <div className={`home-editor-workspace${preview ? ' home-editor-previewing' : ''}`}>
      {!preview && <aside className="home-editor-pane home-editor-left">
        <div className="home-editor-pane-title"><h2>页面</h2>
          <button type="button" aria-pressed={guides} onClick={() => setGuides(!guides)}>网格</button></div>
        <div className="home-editor-toolset" aria-label="添加元素">
          {(['image', 'text', 'space'] as const).map(type => <button type="button" key={type} onClick={() => { addItem(type); if (type === 'image') setSidebar('assets'); }}>＋{typeLabel[type]}</button>)}
        </div>
        <label className="home-editor-preset">添加模块<select value="" onChange={event => { if (event.target.value) addSection(event.target.value); }}>
          <option value="">选择排版预设…</option>{presets.map(preset => <option key={preset}>{preset}</option>)}
        </select></label>
        <div className="home-editor-tabbar">
          <button type="button" aria-pressed={sidebar === 'layers'} onClick={() => setSidebar('layers')}>图层</button>
          <button type="button" aria-pressed={sidebar === 'assets'} onClick={() => setSidebar('assets')}>素材库</button>
        </div>
        {sidebar === 'layers' ? <>
          <button type="button" className="home-editor-page-layer" data-active={selectedId === doc.page.id} onClick={() => select(doc.page.id, true)}>{labelsForPage.name}布局</button>
          <ul className="home-editor-tree">
            {inDeviceOrder(doc.sections, device).map(section => <li key={section.id}>
              {layerRow(section, section)}
              {!folded.has(section.id) && <ul>{inDeviceOrder(section.items, device).map(item =>
                <li key={item.id}>{layerRow(item, section)}</li>)}</ul>}
            </li>)}
          </ul>
        </> : <>
          <div className="home-editor-asset-filters">
            <label>所属项目<select value={project} onChange={event => { setProject(event.target.value); setLimit(48); }}>
              <option value="">全部项目</option>{labels.map(label => <option key={label}>{label}</option>)}</select></label>
            <label>搜索素材<input type="search" value={search} placeholder="项目或文件名" onChange={event => { setSearch(event.target.value); setLimit(48); }}/></label>
            <label className="home-editor-upload">上传独立图片<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={event => { void upload(event.target.files); event.target.value = ''; }}/></label>
          </div>
          {replaceTarget && <p className="home-editor-asset-note">选择一张素材用于替换。<button type="button" onClick={() => setReplaceTarget(null)}>取消</button></p>}
          <div className="home-editor-assets">
            {filtered.slice(0, limit).map(asset => <button type="button" key={asset.src} title={asset.name} aria-label={asset.project + ' · ' + asset.name}
              draggable onDragStart={event => dragImage(event, asset.src)} onClick={() => setMediaPreview(asset)}>
              <img src={asset.src} alt="" draggable={false} loading="lazy"/><span>{asset.name}</span>
            </button>)}
          </div>
          {filtered.length === 0 && <p className="home-editor-asset-note">没有匹配的素材。</p>}
          {limit < filtered.length && <button className="home-editor-outline" type="button" onClick={() => setLimit(limit + 48)}>继续加载 · {Math.min(limit, filtered.length)} / {filtered.length}</button>}
        </>}
      </aside>}
      <div ref={viewport} className="home-editor-viewport" aria-label={labelsForPage.name + '画布'}>
        {preview ? <iframe ref={frame} className="home-editor-frame" title={labelsForPage.name + '草稿预览'}
          src={`${labelsForPage.path}?preview=${page}-editor`} style={{ width: screen[device].width, height: screen[device].height, zoom: scale }}/> :
        <div ref={canvas} className={`home-editor-paper portfolio reference-portfolio${page === 'work' ? ' work-editorial-canvas' : ''}`}
          data-rail-home={usesHomeRail(doc) || undefined} data-stack-home={usesHomeStack(doc) || undefined}
          style={{ width: screen[device].width, zoom: scale, minHeight: screen[device].height,
            '--stack-viewport': `${screen[device].height}px` } as CSSProperties}>
          <HomeLayout doc={doc} device={device} locale={locale} deviceHeight={screen[device].height}
            controls={{
              selected: selectedId, supplemental: multi, cropId: cropId === selectedId ? cropId : '',
              guides, select, drag, drop, resize, freeDrag, cropDrag, nudge,
              write: (id, text) => {
                const item = locate(current.current.present, id)?.item;
                if (item) patch(id, { copy: { zh: '', en: '', ...item.copy, [locale]: text.slice(0, 8000) } });
              },
            }}/>
        </div>}
        {!preview && <div className="home-editor-canvas-tail" onDragOver={event => event.preventDefault()}
          onDrop={event => {
            const section = doc.sections.at(-1);
            if (section) drop(event, section.id);
            else {
              const src = event.dataTransfer.getData(assetType);
              if (assets.some(asset => asset.src === src)) addItem('image', src);
            }
          }}>
          <button type="button" onClick={() => addSection('自定义空白模块')}>＋ 添加空白模块</button>
        </div>}
      </div>
      {!preview && <aside className="home-editor-pane home-editor-right">
        {multi.length ? <>
          <div className="home-editor-pane-title"><h2>{multi.length + 1} 项已选中</h2></div>
          {coverSection ? <p className="home-editor-source">{stackSection ? '封面沿画布中线叠放。' : '横向作品卡片沿画布底边对齐。'}</p> :
            boardIsFree ? <HomeAlignTools align={alignLayers} multiple/> :
            <button className="home-editor-outline" type="button" onClick={() => toggleFreeform(active.section!.id)}>启用自由排版以对齐图层</button>}
          {!coverSection && <p className="home-editor-source">对齐以第一个选中的图层为基准。</p>}
        </> : <HomeInspector layer={active.layer} device={device} locale={locale} disabled={locked} railSection={coverSection} stackSection={stackSection}
          parent={active.item ? active.section : undefined} sections={doc.sections}
          typography={doc.typography} updateTypeStyle={updateTypeStyle} applyType={applyType} createType={createType}
          copyType={() => {
            const style = layerLayout(active.layer, device);
            setCopiedType({ ...selectedTypeFields(style), typeStyle: style.typeStyle ?? (active.item?.heading === 'h1' ? 'display' : active.item?.heading === 'h2' ? 'section' : 'body'), align: style.align });
          }} pasteType={copiedType ? () => layout(selectedId, {
            ...Object.fromEntries(typeFields.map(field => [field, undefined])), ...copiedType,
          }) : undefined}
          patch={value => patch(selectedId, value)} layout={value => layout(selectedId, value)}
          reset={reset} move={section => moveLayer(selectedId, section)}
          toggleFreeform={() => toggleFreeform(active.section?.id ?? selectedId)}
          cropActive={cropId === selectedId} toggleCrop={toggleCrop} cropRatio={setCropRatio} align={alignLayers}
          replaceImage={() => { setSidebar('assets'); setReplaceTarget(selectedId); }}/>}
        {!active.item && active.section && !locked && !coverSection && active.section.items.every(item => item.type === 'image' && !item.locked) &&
          active.section.items.filter(item => item.type === 'image' && item.src && !item.hidden).length >= 2 &&
          <button className="home-editor-outline" type="button" onClick={composeImages}>等高宽窄混排</button>}
        {active.section && !multi.length && <div className="home-editor-layer-actions" aria-label="图层操作">
          <button type="button" disabled={locked} onClick={() => moveStep(selectedId, -1)}>上移</button>
          <button type="button" disabled={locked} onClick={() => moveStep(selectedId, 1)}>下移</button>
          <button type="button" disabled={locked} onClick={() => duplicate(selectedId)}>复制</button>
          <button type="button" disabled={locked} onClick={() => remove(selectedId)}>删除</button>
        </div>}
      </aside>}
    </div>
    {mediaPreview && <AssetPreview asset={mediaPreview} canReplace={Boolean(replaceTarget || (active.item?.type === 'image' && !locked))}
      close={() => setMediaPreview(null)} place={replace => placeAsset(mediaPreview, replace)}/>}
  </main>;
}

function AssetPreview({ asset, canReplace, close, place }: { asset: HomeAsset; canReplace: boolean;
  close: () => void; place: (replace: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog className="home-editor-media-dialog" ref={dialog} aria-label="素材预览"
    onCancel={event => { event.preventDefault(); close(); }}>
    <img src={asset.src} alt={asset.name}/>
    <p>{asset.project} · {asset.name}</p>
    <div className="home-editor-toolset">
      <button type="button" onClick={close}>关闭</button>
      {canReplace && <button type="button" onClick={() => place(true)}>替换选中图片</button>}
      <button type="button" onClick={() => place(false)}>添加到画布</button>
    </div>
  </dialog>;
}
