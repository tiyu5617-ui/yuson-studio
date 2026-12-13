'use client';

import { useState, type ReactNode } from 'react';
import { projects } from '@/lib/projects';
import { layerLayout, validColor, validLength, validRatio, type AlignDirection, type Device, type Item, type Layer, type Layout, type Locale, type Section } from '@/lib/home-layout';
import { resolveTypeStyle, selectedTypeFields, spacing, typeFields, typeWeights, typographyRoles, type TypeRole, type TypeStyle, type Typography } from '@/lib/typography';

type Props = {
  layer: Layer | Item | Section; device: Device; locale: Locale; disabled: boolean;
  sections: Section[]; parent?: Section;
  railSection?: boolean;
  stackSection?: boolean;
  patch: (value: Partial<Item>) => void;
  layout: (value: Partial<Layout>) => void;
  reset: () => void;
  move: (section: string) => void;
  toggleFreeform: () => void;
  replaceImage: () => void;
  cropActive: boolean;
  toggleCrop: () => void;
  cropRatio: (ratio: string) => void;
  align: (direction: AlignDirection) => void;
  typography?: Typography;
  updateTypeStyle: (id: string, values: TypeStyle | null) => void;
  applyType: (id: string) => void;
  createType: (name: string, base: TypeRole, values: TypeStyle) => void;
  copyType: () => void;
  pasteType?: () => void;
};

const optionalLength = (value: string) => !value || validLength(value);

const alignButtons: [AlignDirection, string][] = [
  ['left', '左边'], ['center', '水平居中'], ['right', '右边'],
  ['top', '顶部'], ['middle', '垂直居中'], ['bottom', '底部'],
];

export function HomeAlignTools({ align, multiple = false }: { align: (direction: AlignDirection) => void; multiple?: boolean }) {
  return <div className="home-align-tools" role="group" aria-label={multiple ? '图层对齐' : '图框对齐'}>
    {alignButtons.map(([direction, label]) =>
      <button key={direction} type="button" className="home-editor-outline" onClick={() => align(direction)}>{label}</button>)}
  </div>;
}

export function HomeInspector({ layer, device, locale, disabled, patch, layout, reset, sections, parent, move, railSection, stackSection,
  replaceImage, toggleFreeform, cropActive, toggleCrop, cropRatio, align, typography, updateTypeStyle, applyType, createType, copyType, pasteType }: Props) {
  const [styleName, setStyleName] = useState('');
  const value = layerLayout(layer, device);
  const type = 'type' in layer ? layer.type : 'page';
  const item = type === 'image' || type === 'text' || type === 'space' ? layer as Item : null;
  const defaultRole = item?.heading === 'h1' ? 'display' : item?.heading === 'h2' ? 'section' : 'body';
  const currentStyle = value.typeStyle ?? defaultRole;
  const custom = typography?.custom ?? {};
  const role = typographyRoles.find(([id]) => id === currentStyle)?.[0] ?? custom[currentStyle]?.base ?? defaultRole;
  const styleOptions = [...typographyRoles.map(([id, name, en]) => [id, `${name} / ${en}`] as const),
    ...Object.entries(custom).map(([id, style]) => [id, style.name] as const)];
  const freeform = Boolean(type === 'section' ? value.freeform : parent && layerLayout(parent, device).freeform);
  const fields = (children: ReactNode) => <div className="home-editor-fields">{children}</div>;
  function stringField(label: string, key: keyof Layout, placeholder = '继承', validate = optionalLength) {
    return <label key={key}>{label}<input key={`${layer.id}-${device}-${key}-${value[key] ?? ''}`}
      type="text" defaultValue={String(value[key] ?? '')} placeholder={placeholder}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
      onBlur={event => {
        const candidate = event.currentTarget.value.trim();
        const next = /^-?\d+(?:\.\d+)?$/.test(candidate) && validate === optionalLength && candidate !== '0' ? candidate + 'px' : candidate;
        if (validate(next)) layout({ [key]: next || undefined });
        else event.currentTarget.value = String(value[key] ?? '');
      }}/></label>;
  }
  function numberField(label: string, key: keyof Layout, min: number, max: number, step = 1, placeholder = '自动') {
    return <label key={key}>{label}<input key={`${layer.id}-${device}-${key}-${value[key] ?? ''}`} type="number" min={min} max={max}
      step={step} defaultValue={String(value[key] ?? '')} placeholder={placeholder}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
      onBlur={event => {
        const input = event.currentTarget;
        if (input.validity.valid) layout({ [key]: input.value === '' ? undefined : Number(input.value) });
        else input.value = String(value[key] ?? '');
      }}/></label>;
  }
  function selectField(label: string, key: keyof Layout, options: readonly [string, string][], placeholder = '继承') {
    return <label key={key}>{label}<select value={String(value[key] ?? '')}
      onChange={event => layout({ [key]: event.target.value || undefined })}>
      <option value="">{placeholder}</option>
      {options.map(([option, title]) => <option key={option} value={option}>{title}</option>)}
    </select></label>;
  }
  function spacingField(label: string, key: 'gap' | 'rowGap' | 'height' | 'paragraphGap', fallback: number) {
    const parsed = /^\d+(?:\.\d+)?px$/.test(String(value[key])) ? parseFloat(String(value[key])) : fallback;
    return <div className="home-spacing-field">
      {stringField(label, key, `${fallback}px`)}
      <input type="range" aria-label={`拖动${label}`} min={0} max={160} value={Math.min(parsed, 160)}
        onChange={event => layout({ [key]: `${event.target.value}px` })}/>
      <select aria-label={`${label}预设`} value={spacing.includes(parsed as typeof spacing[number]) ? parsed : ''}
        onChange={event => { if (event.target.value) layout({ [key]: `${event.target.value}px` }); }}>
        <option value="">间距预设</option>{spacing.map(gap => <option key={gap} value={gap}>{gap} px</option>)}
      </select>
    </div>;
  }
  return <>
    <div className="home-editor-pane-title"><h2>属性</h2><span>{device === 'desktop' ? '基础样式' : '设备覆盖'}</span></div>
    {device !== 'desktop' && layer.overrides?.[device] &&
      <button className="home-editor-subtle" type="button" disabled={disabled} onClick={reset}>恢复本设备继承</button>}
    <fieldset disabled={disabled} className="home-inspector" key={layer.id}>
      {disabled && <p>此图层已锁定。</p>}
      <label>图层名称<input maxLength={240} value={layer.name} onChange={event => patch({ name: event.target.value })}/></label>
      {!railSection && (type === 'section' || item) && <div className="home-freeform-settings">
        <button className="home-editor-outline" type="button" onClick={toggleFreeform}>
          {freeform ? '切回四列网格' : '启用自由排版'}
        </button>
        <p>{freeform ? '可直接拖动图层，用边缘控制点缩放。也可用方向键微调。' : '自由排版按设备启用。切换时以当前画面作为起点。'}</p>
      </div>}
      {item && <>
        {railSection ? numberField('设备顺序', 'order', 1, 1000) : freeform ? fields(<>
          {numberField('横向位置 %', 'freeX', 0, 100, .01)}
          {numberField('纵向位置 %', 'freeY', 0, 100, .01)}
          {numberField('宽度 %', 'freeWidth', .1, 100, .01)}
          {type !== 'text' && value.fit !== 'natural' && numberField('高度 %', 'freeHeight', .1, 100, .01)}
        </>) : fields(<>{numberField('起始列', 'column', 0, 4)}{numberField('跨列', 'span', 1, 4, 1, '1')}
          {numberField('起始行', 'row', 0, 1000)}{numberField('设备顺序', 'order', 1, 1000)}</>)}
        {parent && sections.length > 1 && <label>所属模块<select value={parent.id} onChange={event => move(event.target.value)}>
          {sections.map(section => <option key={section.id} value={section.id}
            disabled={section.locked || (section.presentation === 'stack' && type !== 'image')}>{section.name}</option>)}
        </select></label>}
        {!railSection && type !== 'space' && <>
          <h3>图框对齐</h3>
          <HomeAlignTools align={align}/>
          <p className="home-editor-source">按住 Shift 选中同一模块内的图片和文字，可将它们对齐。</p>
        </>}
      </>}
      {type === 'section' && fields(<>{stackSection ? stringField('封面宽度', 'width') : railSection ? stringField('卡片间距', 'gap', '8px') : freeform ? stringField('画板宽高比', 'boardRatio', '如 4 / 3', v => !v || validRatio(v)) :
        <>{spacingField('列间距', 'gap', 12)}{spacingField('行间距', 'rowGap', 16)}
          {selectField('同排对齐', 'flow', [['start', '顶部'], ['center', '居中'], ['baseline', '文字基线']])}</>}
        {numberField('设备顺序', 'order', 1, 1000)}
      </>)}
      {type === 'page' && <>
        {fields(<>{spacingField('全局列间距', 'gap', 12)}{spacingField('全局行间距', 'rowGap', 16)}{spacingField('模块间距', 'height', 48)}</>)}
        <TypeLibrary key={locale} locale={locale} typography={typography} options={styleOptions} update={updateTypeStyle}/>
      </>}
      {!stackSection && (!freeform || !item) && <><h3>{type === 'page' ? '页面边距' : '尺寸与间距'}</h3>
      {fields(<>
        {type !== 'page' && (!railSection || item) && stringField(railSection ? '卡片宽度' : '最大宽度', 'width', '自动')}
        {type !== 'page' && type !== 'text' && stringField(type === 'section' ? '最小高度' : '高度', 'height', '自动')}
        {type === 'image' && stringField('宽高比', 'ratio', '如 4 / 3', value => !value || validRatio(value))}
        {(!railSection || !item) && <>{!railSection && stringField('上', 'top', '0')}{stringField('右', 'right', '0')}
          {stringField('下', 'bottom', '0')}{stringField('左', 'left', '0')}</>}
      </>)}</>}
      {type === 'image' && item && <>
        <h3>图片</h3>
        {railSection && <label>链接到项目<select value={item.projectId ?? ''} onChange={event => patch({ projectId: event.target.value || undefined })}>
          <option value="">无项目链接</option>
          {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
        </select></label>}
        <button type="button" className="home-editor-outline home-crop-toggle" disabled={!item.src}
          aria-pressed={cropActive} onClick={toggleCrop}>{cropActive ? '完成裁切' : '裁切图片'}</button>
        {cropActive && <>
          <p className="home-editor-source">拖动图框内的图片来取景。裁切会记录在当前设备的布局里。</p>
          {!stackSection && <div className="home-align-tools" aria-label="裁切比例">
            {['1 / 1', '4 / 3', '3 / 4', '16 / 9'].map(ratio =>
              <button type="button" key={ratio} className="home-editor-outline" onClick={() => cropRatio(ratio)}>{ratio.replace(' / ', ':')}</button>)}
          </div>}
          <div className="home-align-tools" aria-label="裁切缩放">
            <button type="button" className="home-editor-outline" aria-label="缩小裁切" disabled={(value.cropZoom ?? 1) <= 1}
              onClick={() => layout({ cropZoom: Math.max(1, (value.cropZoom ?? 1) - .25) })}>−</button>
            <button type="button" className="home-editor-outline" aria-label="放大裁切" disabled={(value.cropZoom ?? 1) >= 4}
              onClick={() => layout({ cropZoom: Math.min(4, (value.cropZoom ?? 1) + .25) })}>＋</button>
            <button type="button" className="home-editor-outline" onClick={() => layout({ x: 50, y: 50, cropZoom: 1 })}>复位</button>
          </div>
          {numberField('裁切缩放', 'cropZoom', 1, 4, .01, '1')}
        </>}
        <button type="button" className="home-editor-outline" onClick={replaceImage}>{item.src ? '从素材库替换图片' : '从素材库选取图片'}</button>
        {item.src && <p className="home-editor-source" title={item.src}>{decodeURIComponent(item.src.split('/').at(-1)!)}</p>}
        {selectField('填充方式', 'fit', [['cover', 'Cover · 铺满裁切'], ['contain', 'Contain · 完整展示'], ['natural', '原始比例']])}
        {fields(<>{numberField('横向焦点 %', 'x', 0, 100, .01)}{numberField('纵向焦点 %', 'y', 0, 100, .01)}</>)}
        <label>{railSection ? '封面标题' : '图片替代文字'} · {locale === 'zh' ? '中文' : 'English'}<input value={item.copy?.[locale] ?? ''}
          onChange={event => patch({ copy: { zh: '', en: '', ...item.copy, [locale]: event.target.value } })}/></label>
      </>}
      {type === 'text' && item && <>
        <h3>文字</h3>
        <label>简体中文<textarea maxLength={8000} rows={4} value={item.copy?.zh ?? ''}
          onChange={event => patch({ copy: { en: '', ...item.copy, zh: event.target.value } })}/></label>
        <label>English<textarea maxLength={8000} rows={4} value={item.copy?.en ?? ''}
          onChange={event => patch({ copy: { zh: '', ...item.copy, en: event.target.value } })}/></label>
        <label>字体<select aria-label="字体" defaultValue="OPPO Sans 4.0"><option>OPPO Sans 4.0</option></select></label>
        <label>文字样式<select aria-label="文字样式" value={currentStyle} onChange={event => applyType(event.target.value)}>
          {styleOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
        {fields(<>{stringField('字号', 'size')}{numberField('字重', 'weight', 100, 700)}
          {numberField('行高', 'leading', .5, 5, .01)}
          {stringField('字间距', 'tracking')}
          {spacingField('段落间距', 'paragraphGap', 12)}
          {stringField('颜色', 'color', '继承或 #222222', color => !color || validColor(color))}
          {selectField('文字对齐', 'align', [['left', '左对齐'], ['center', '居中'], ['right', '右对齐']])}</>)}
        <p className="home-editor-source">文本框按宽度自动换行，高度随文字增长。</p>
        <div className="home-editor-toolset">
          <button type="button" onClick={copyType}>复制文字样式</button>
          <button type="button" disabled={!pasteType} onClick={pasteType}>粘贴文字样式</button>
          <button type="button" onClick={() => applyType(defaultRole)}>恢复默认文字样式</button>
        </div>
        <div className="home-type-library">
          <label>新样式名称<input value={styleName} maxLength={80} onChange={event => setStyleName(event.target.value)}/></label>
          <button type="button" className="home-editor-outline" disabled={!styleName.trim()} onClick={() => {
            const inherited = currentStyle === role ? {} : custom[currentStyle]?.values[locale];
            createType(styleName.trim(), role, { ...inherited, ...selectedTypeFields(value) });
            setStyleName('');
          }}>保存为新样式</button>
        </div>
        <TypeLibrary key={`${locale}-${currentStyle}`} initial={currentStyle} locale={locale} typography={typography} options={styleOptions} update={updateTypeStyle}/>
      </>}
    </fieldset>
  </>;
}

const typeLabels: Record<typeof typeFields[number], string> = {
  size: '字号', weight: '字重', leading: '行高', tracking: '字间距', paragraphGap: '段落间距', color: '文字颜色',
};

function TypeLibrary({ initial = 'body', locale, typography, options, update }:
  { initial?: string; locale: Locale; typography?: Typography; options: readonly (readonly [string, string])[];
    update: (id: string, values: TypeStyle | null) => void }) {
  const [id, setId] = useState(initial);
  const effective = resolveTypeStyle(typography, id, locale);
  const custom = typography?.custom?.[id];
  const current = custom?.values[locale] ?? typography?.roles?.[id as TypeRole]?.[locale] ?? {};
  function edit(key: typeof typeFields[number], value: string, input: HTMLInputElement | HTMLSelectElement) {
    if (value === String(current[key] ?? '')) return;
    const next = { ...current };
    if (!value) delete next[key];
    else if (key === 'weight' || key === 'leading') {
      const number = Number(value);
      if (!Number.isFinite(number) || (key === 'weight' ? number < 100 || number > 700 : number < .5 || number > 5)) {
        input.value = String(current[key] ?? '');
        return;
      }
      next[key] = number;
    } else {
      const formatted = key !== 'color' && /^-?\d+(?:\.\d+)?$/.test(value) && value !== '0' ? value + 'px' : value;
      if (!(key === 'color' ? validColor(formatted) : validLength(formatted))) {
        input.value = String(current[key] ?? '');
        return;
      }
      next[key] = formatted;
    }
    update(id, next);
  }
  return <details className="home-type-library">
    <summary>编辑共享文字样式 · {locale === 'zh' ? '中文' : 'English'}</summary>
    <label>共享文字样式<select value={id} onChange={event => setId(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select></label>
    <div className="home-editor-fields">
      {typeFields.map(key => <label key={key}>{typeLabels[key]}
        {key === 'weight' ? <select value={current.weight ?? ''} onChange={event => edit(key, event.target.value, event.currentTarget)}>
          <option value="">继承 {effective.weight}</option>{typeWeights.map(weight => <option key={weight}>{weight}</option>)}
        </select> : <input key={id + '-' + key + '-' + (current[key] ?? '')} defaultValue={current[key] ?? ''} placeholder={String(effective[key])}
          onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
          onBlur={event => edit(key, event.currentTarget.value.trim(), event.currentTarget)}/>}
      </label>)}
    </div>
    <button className="home-editor-outline" type="button" onClick={() => update(id, null)}>恢复当前语言默认值</button>
  </details>;
}
