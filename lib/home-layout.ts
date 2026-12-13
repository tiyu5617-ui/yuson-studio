import initial from './home-start.json' with { type: 'json' };
import railStart from './home-rail-start.json' with { type: 'json' };
import { isPagesBuild, stripBasePath, withBasePath } from './base-path.ts';
import { typeFields, typographyRoles, type Typography } from './typography.ts';

export type Device = 'desktop' | 'tablet' | 'mobile';
export type Locale = 'zh' | 'en';
export type Copy = Record<Locale, string>;
export type ElementType = 'image' | 'text' | 'space';
export type Layout = {
  column?: number; span?: number; row?: number; order?: number;
  freeform?: boolean; boardRatio?: string;
  freeX?: number; freeY?: number; freeWidth?: number; freeHeight?: number;
  width?: string; height?: string; ratio?: string;
  top?: string; right?: string; bottom?: string; left?: string;
  fit?: 'cover' | 'contain' | 'natural'; x?: number; y?: number;
  cropZoom?: number; gridX?: 'start' | 'center' | 'end'; gridY?: 'start' | 'center' | 'end';
  font?: string; size?: string; weight?: number; leading?: number;
  tracking?: string; paragraphGap?: string; typeStyle?: string; color?: string; align?: 'left' | 'center' | 'right';
  gap?: string; rowGap?: string; flow?: 'start' | 'center' | 'baseline';
};
export type Layer = {
  id: string; name: string; hidden?: boolean; locked?: boolean;
  layout: Layout; overrides?: Partial<Record<Exclude<Device, 'desktop'>, Layout>>;
};
export type Item = Layer & {
  type: ElementType; copy?: Copy; src?: string; heading?: 'h1' | 'h2'; workLink?: boolean; projectId?: string;
};
export type Section = Layer & { type: 'section'; items: Item[]; presentation?: 'rail' | 'stack' };
export type HomeDocument = { version: 1; page: Layer; sections: Section[]; typography?: Typography };
export type HomeState = { revision: string; draft: HomeDocument; published: HomeDocument; previous: HomeDocument | null };
export type HomeAsset = { src: string; project: string; name: string };

export const homeStart = initial as HomeDocument;
export const homeRailStart = railStart as HomeDocument;
export function asHomeStack(document: HomeDocument): HomeDocument {
  return {
    ...document,
    sections: document.sections.map(section => section.presentation !== 'rail' ? section : {
      ...section,
      name: '作品封面叠放',
      presentation: 'stack',
      layout: {},
      items: section.items.map(item => item.type !== 'image' ? item : {
        ...item,
        src: item.src === stripBasePath('/projects/c15/c15-02.webp')
          ? stripBasePath('/projects/c15/c15-landscape-hero.webp') : item.src,
        layout: { ...item.layout, ratio: '1', cropZoom: 1 },
      }),
    }),
  };
}
export const homeStackStart = asHomeStack(homeRailStart);
export const usesHomeRail = (document: HomeDocument) =>
  document.sections.some(section => !section.hidden && section.presentation === 'rail');
export const usesHomeStack = (document: HomeDocument) =>
  document.sections.some(section => !section.hidden && section.presentation === 'stack');
export const homePreviewChannel = 'yuson:home-preview';
export const devices: Device[] = ['desktop', 'tablet', 'mobile'];
export const fonts = ['Geist', 'Inter', 'Arial', 'Noto Sans SC', 'Georgia', 'Courier New'];
export function layerLayout(layer: Layer, device: Device): Layout {
  if (device === 'desktop') return layer.layout;
  const override = layer.overrides?.[device];
  const layout = { ...layer.layout };
  if (override?.typeStyle) for (const field of typeFields) delete layout[field];
  return { ...layout, ...override };
}
export const inDeviceOrder = <T extends Layer>(layers: T[], device: Device): T[] =>
  layers.map((layer, index) => ({ layer, index }))
    .sort((a, b) => (layerLayout(a.layer, device).order ?? a.index + 1) -
      (layerLayout(b.layer, device).order ?? b.index + 1) || a.index - b.index)
    .map(({ layer }) => layer);

export function newItem(type: ElementType, src = '', span = 1): Item {
  const id = crypto.randomUUID();
  if (type === 'image') return { id, type, name: src ? decodeURIComponent(src.split('/').at(-1)!) : '图片',
    src, copy: { zh: '', en: '' }, layout: { span, ratio: '1', fit: 'cover', x: 50, y: 50 },
    overrides: { tablet: { span: Math.max(span, 2) }, mobile: { span: Math.max(span, 2) } } };
  if (type === 'text') return { id, type, name: '文字', copy: { zh: '新建文字', en: 'New text' }, layout: { span },
    overrides: { mobile: { span: 4 } } };
  return { id, type, name: '留白', layout: { span, height: '48px' } };
}

export const presets = [
  '四列等宽网格', '四列错落网格', '双列大图', '大小图混排', '全宽横图',
  '左图右文', '左文右图', '独立文字区域', '自定义空白模块',
] as const;

export function newSection(name = '自定义空白模块'): Section {
  const image = (span = 1, ratio = '1') => {
    const item = newItem('image', '', span);
    return { ...item, layout: { ...item.layout, ratio } };
  };
  const text = (span = 2) => newItem('text', '', span);
  const space = (span = 4) => newItem('space', '', span);
  const patterns: Record<string, () => Item[]> = {
    [presets[0]]: () => [image(), image(), image(), image()],
    [presets[1]]: () => [image(1, '3 / 4'), image(), image(1, '4 / 5'), image(1, '4 / 3')],
    [presets[2]]: () => [image(2, '4 / 3'), image(2, '4 / 3')],
    [presets[3]]: () => [image(3, '4 / 3'), image(1, '3 / 4')],
    [presets[4]]: () => [image(4, '16 / 9')],
    [presets[5]]: () => [image(2, '4 / 3'), text()],
    [presets[6]]: () => [text(), image(2, '4 / 3')],
    [presets[7]]: () => [text(4)],
  };
  return { id: crypto.randomUUID(), type: 'section', name, layout: {}, items: patterns[name]?.() ?? [space()] };
}

export function copyLayer<T extends Item | Section>(layer: T): T {
  const copy = structuredClone(layer);
  copy.id = crypto.randomUUID();
  copy.name += ' 副本';
  if (copy.type === 'section') copy.items = copy.items.map(item => ({ ...item, id: crypto.randomUUID() }));
  return copy;
}

const length = /^(?:0|-?(?:\d+\.?\d*|\.\d+)(?:px|%|em|rem|vw|svh|ch|cqw|vh)|(?:clamp|min|max|calc)\([0-9.,%+*/() \-a-z]+\))$/;
export const validLength = (value: string) => value.length <= 80 && length.test(value);
export const validRatio = (value: string) => /^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?$/.test(value) &&
  value.split('/').every(part => Number(part) > 0 && Number(part) <= 10000);
export const validColor = (value: string) => /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const range = (min: number, max: number, integer = false) => (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max && (!integer || Number.isInteger(value));
const string = (max: number) => (value: unknown): value is string => typeof value === 'string' && value.length <= max;
const lengthValue = (value: unknown) => typeof value === 'string' && validLength(value);
const oneOf = (options: string[]) => (value: unknown) => typeof value === 'string' && options.includes(value);
const typeStyleId = (value: unknown) => typeof value === 'string' && /^[a-z][a-z0-9-]{0,79}$/.test(value);
const layoutValidators: Record<keyof Layout, (value: unknown) => boolean> = {
  column: range(0, 4, true), span: range(1, 4, true), row: range(0, 1000, true), order: range(1, 1000, true),
  freeform: v => typeof v === 'boolean',
  boardRatio: v => typeof v === 'string' && validRatio(v),
  freeX: range(0, 100), freeY: range(0, 100), freeWidth: range(.1, 100), freeHeight: range(.1, 100),
  width: lengthValue, height: v => v === 'auto' || lengthValue(v), top: lengthValue, right: lengthValue, bottom: lengthValue, left: lengthValue,
  gap: lengthValue, rowGap: lengthValue, tracking: lengthValue, size: lengthValue,
  paragraphGap: lengthValue, typeStyle: typeStyleId,
  ratio: v => typeof v === 'string' && validRatio(v), color: v => typeof v === 'string' && validColor(v),
  font: oneOf([...fonts, 'OPPO Sans 4.0']), weight: range(100, 900, true), leading: range(.5, 5), x: range(0, 100), y: range(0, 100),
  cropZoom: range(1, 4), gridX: oneOf(['start', 'center', 'end']), gridY: oneOf(['start', 'center', 'end']),
  fit: oneOf(['cover', 'contain', 'natural']), align: oneOf(['left', 'center', 'right']),
  flow: oneOf(['start', 'center', 'baseline']),
};

export const freePercent = (value: number) => Math.round(Math.max(0, Math.min(100, value)) * 100) / 100;

export type AlignDirection = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

export function alignedPositions(boxes: { start: number; size: number }[], extent: number, align: 'start' | 'center' | 'end') {
  const fraction = align === 'center' ? .5 : align === 'end' ? 1 : 0;
  const largest = Math.min(extent, Math.max(...boxes.map(box => box.size)));
  const anchor = boxes.length === 1 ? extent * fraction : boxes[0].start + boxes[0].size * fraction;
  const line = Math.max(largest * fraction, Math.min(extent - largest * (1 - fraction), anchor));
  return boxes.map(box => freePercent((line - box.size * fraction) / extent * 100));
}

export function cropOffset(start: number, movement: number, overflow: number) {
  return overflow > .01 ? freePercent(start - movement / overflow * 100) : start;
}

export function freeBox(layout: Layout, order: number) {
  const width = layout.freeWidth ?? 24;
  const height = layout.freeHeight ?? 26;
  return {
    freeX: Math.min(layout.freeX ?? (order % 4) * 25, 100 - width),
    freeY: Math.min(layout.freeY ?? (Math.floor(order / 4) * 30) % 74, 100 - height),
    freeWidth: width,
    freeHeight: height,
  };
}
const validLayout = (value: unknown): value is Layout => record(value) &&
  Object.entries(value).every(([key, field]) => Object.hasOwn(layoutValidators, key) &&
    layoutValidators[key as keyof Layout](field));
const validCopy = (value: unknown) => record(value) && string(8000)(value.zh) && string(8000)(value.en);
const isRole = (value: unknown) => typographyRoles.some(([role]) => role === value);
const validTypeTranslation = (value: unknown) => record(value) && Object.entries(value).every(([locale, style]) =>
  (locale === 'zh' || locale === 'en') && record(style) && Object.entries(style).every(([field, fieldValue]) =>
    typeFields.some(key => key === field) && (field === 'weight' ? range(100, 700, true)(fieldValue) :
      layoutValidators[field as keyof Layout](fieldValue))));
const validTypography = (value: unknown) => record(value) &&
  (value.roles === undefined || (record(value.roles) && Object.entries(value.roles).every(([role, settings]) =>
    isRole(role) && validTypeTranslation(settings)))) &&
  (value.custom === undefined || (record(value.custom) && Object.keys(value.custom).length <= 80 &&
    Object.entries(value.custom).every(([id, style]) => id.startsWith('custom-') && typeStyleId(id) && record(style) &&
      string(80)(style.name) && isRole(style.base) && validTypeTranslation(style.values))));
export const validSource = (src: string) => src === '' ||
  /^\/editor-media\/[a-f0-9]{64}\.(jpg|png|webp|gif)$/.test(src) ||
  (/^\/projects\/(?:[^/?#\\]+\/)*[^/?#\\]+\.(avif|gif|jpe?g|png|svg|webp)$/i.test(src) &&
    src.slice(10).split('/').every(part => {
      try {
        const decoded = decodeURIComponent(part);
        return decoded !== '.' && decoded !== '..' && !/[\\/\u0000-\u001f]/.test(decoded);
      } catch { return false; }
    }));

export function validHome(value: unknown): value is HomeDocument {
  const ids = new Set<string>();
  function validLayer(layer: unknown): layer is Layer & Record<string, unknown> {
    if (!record(layer) || typeof layer.id !== 'string' || !/^[\w-]{1,80}$/.test(layer.id) || ids.has(layer.id) ||
      !string(240)(layer.name) || !validLayout(layer.layout) ||
      (layer.hidden !== undefined && typeof layer.hidden !== 'boolean') ||
      (layer.locked !== undefined && typeof layer.locked !== 'boolean') ||
      (layer.overrides !== undefined && (!record(layer.overrides) || !Object.entries(layer.overrides)
        .every(([key, entry]) => ['tablet', 'mobile'].includes(key) && validLayout(entry))))) return false;
    ids.add(layer.id);
    return true;
  }
  return record(value) && value.version === 1 && validLayer(value.page) &&
    (value.typography === undefined || validTypography(value.typography)) &&
    Array.isArray(value.sections) && value.sections.length <= 150 && value.sections.every(section =>
      validLayer(section) && section.type === 'section' &&
      (section.presentation === undefined || section.presentation === 'rail' || section.presentation === 'stack') &&
      Array.isArray(section.items) &&
      section.items.length <= 300 && section.items.every(item =>
        validLayer(item) && ['image', 'text', 'space'].includes(String(item.type)) &&
        (section.presentation !== 'stack' || item.type === 'image') &&
        (item.type !== 'image' || (string(2000)(item.src) && validSource(item.src))) &&
        (item.copy === undefined ? item.type !== 'text' : validCopy(item.copy)) &&
        (item.heading === undefined || ['h1', 'h2'].includes(String(item.heading))) &&
        (item.workLink === undefined || typeof item.workLink === 'boolean') &&
        (item.projectId === undefined || (typeof item.projectId === 'string' && /^[a-z0-9-]{1,80}$/.test(item.projectId)))));
}

export function updateHomeState(state: HomeState, action: 'save' | 'publish' | 'restore', document: HomeDocument | null, revision: string): HomeState {
  if (action === 'restore') {
    if (!state.previous) return state;
    return { revision, draft: state.draft, published: state.previous, previous: state.published };
  }
  if (!document) return state;
  if (action === 'save') return { ...state, revision, draft: document };
  if (JSON.stringify(state.published) === JSON.stringify(document)) return { ...state, revision, draft: document };
  return { revision, draft: document, published: document, previous: state.published };
}

export async function loadPublishedHome(signal?: AbortSignal, page: 'home' | 'work' = 'home'): Promise<HomeDocument | undefined> {
  const response = await fetch(isPagesBuild ? withBasePath(`/publication/${page}-page.json`) : `/api/${page}-page`, { cache: 'no-store', signal });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
  const payload = await response.json();
  if (record(payload) && validHome(payload.document)) return payload.document;
}
