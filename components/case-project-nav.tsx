'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { projects } from '@/lib/projects';
import { localizedProject, type Language } from '@/lib/project-translations';
import { siteText } from '@/lib/site-content';
import { follow, type Navigate } from './reference-chrome';
import './case-project-nav.css';

// Condensed from the case studies' design decisions, image captions and original project copy.
const designNotes: Record<string, Record<Language, string>> = {
  visoo: {
    zh: '磁吸相机可从眼镜镜腿取下。放回充电盒后，既能手持拍摄，也能配合支架固定机位。',
    en: 'The magnetic camera detaches from the frame. Its charging case also supports handheld and tripod recording.',
  },
  'eufy-c15': {
    zh: '低矮机身与深色底盘让整机贴近草坪。浅色上壳与前向感知区形成清晰的材质分界。',
    en: 'The low body sits close to the lawn. A pale upper shell sets off the forward sensing area above the dark chassis.',
  },
  'navos-fx20': {
    zh: '飞行摇杆和油门推杆分体布置。摇杆整合拇指键与扳机，油门和底座各有独立控制区。',
    en: 'Thumb controls and a trigger sit on the joystick. The separate throttle and base carry their own controls.',
  },
  moca: {
    zh: '十七枚传感模块采用统一的圆角方形。带有专位的收纳盒同时用于清点、携带与充电。',
    en: 'Seventeen rounded-square sensors fit into dedicated slots. The case serves as charger, inventory and transport.',
  },
  qinliy: {
    zh: '柔和的盆体轮廓让饮水机融入家具环境。水流保持可见，紧凑结构便于日常加水和清洁。',
    en: 'The soft basin keeps the water flow visible. Its compact form makes refilling and cleaning easier.',
  },
  origo: {
    zh: '连续弧线贯穿机身。转轴、接口与散热开口沿后部排成水平带。',
    en: 'An arc runs across the chassis. The hinge, ports and cooling vents form a horizontal band at the rear.',
  },
  'mova-fresh-20': {
    zh: 'Vision AI 以曲面屏呈现检测反馈。NEO 延续同一轮廓，改用灯光与实体按键。',
    en: 'Vision AI shows detection feedback on a curved screen. NEO keeps the silhouette and uses lights and physical buttons.',
  },
  hyperpet: {
    zh: '前倾开口便于猫咪进出。前后红外传感器识别使用状态，可拆卸内盆便于日常清洁。',
    en: 'Front and rear IR sensors detect use. The slanted opening eases access, and the tray lifts out.',
  },
  carebene: {
    zh: '三角车架兼顾推行和途中休息。折叠后座面、车架与车轮收拢，便于收纳和携带。',
    en: 'The triangular frame supports walking and seated rests. The seat and wheels draw closer when folded.',
  },
};

const projectPreviews: Record<string, { image: string; tint: string }> = {
  visoo: { image: 'visoo/visoo-01.webp', tint: '#8bafa5' },
  'eufy-c15': { image: 'c15/c15-11.webp', tint: '#8297a4' },
  'navos-fx20': { image: 'navos-fx20/product-still.webp', tint: '#a194ad' },
  moca: { image: 'moca/moca-01.webp', tint: '#90817a' },
  qinliy: { image: 'qinliy/qinliy-14.webp', tint: '#c19164' },
  origo: { image: 'origo/rear-three-quarter.webp', tint: '#7896b9' },
  'mova-fresh-20': { image: 'mova-display/vision-full.webp', tint: '#9483b3' },
  hyperpet: { image: 'hyperpet/hero-wide.webp', tint: '#c6a58b' },
  carebene: { image: 'carebene/hero-spaced.webp', tint: '#bf7570' },
};

export function CaseProjectNav({ current, language, go }: { current: string; language: Language; go: Navigate }) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const pointerPosition = useRef<{ x: number; y: number } | null>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<string>();
  const highlightedPreview = highlighted ? projectPreviews[highlighted] : undefined;
  const zh = language === 'zh';
  const label = zh ? '切换作品' : 'Switch projects';
  const items = projects.map(project => {
    const localized = localizedProject(project, language);
    return {
      id: project.id,
      title: siteText(language, `project.${project.id}.title`, localized.title),
      note: designNotes[project.id]?.[language] ?? localized.intro,
    };
  });

  const close = useCallback((returnFocus = false) => {
    restoreFocus.current = returnFocus;
    pointerPosition.current = null;
    setOpen(false);
    setHighlighted(undefined);
  }, []);

  useLayoutEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.fullscreenElement || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      close(Boolean(root.current?.contains(document.activeElement)));
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [close, open]);

  return <div ref={root} className="case-project-nav" data-open={open}
    style={highlightedPreview ? { '--project-preview-tint': highlightedPreview.tint } as CSSProperties : undefined}
    onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
    <button ref={trigger} type="button" className="case-project-nav-trigger"
      aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(true)}>
      {label}
    </button>
    <nav id={panelId} className="case-project-nav-panel" aria-labelledby={`${panelId}-title`} inert={!open}>
      <div className="case-project-nav-heading">
        <h2 id={`${panelId}-title`}>{zh ? '作品索引' : 'Project index'}</h2>
        <button ref={closeButton} type="button" className="case-project-nav-close" onClick={() => close(true)}>
          {zh ? '收起' : 'Close'}
        </button>
      </div>
      <div className="case-project-nav-scroll" data-native-scroll onPointerMove={event => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        const { clientX: x, clientY: y } = event;
        // A row can move beneath a stationary pointer while a note opens or closes.
        if (pointerPosition.current?.x === x && pointerPosition.current.y === y) return;
        pointerPosition.current = { x, y };
        const entry = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-project-entry]') : null;
        setHighlighted(entry?.dataset.projectEntry);
      }} onPointerLeave={() => {
        pointerPosition.current = null;
        const focused = document.activeElement?.closest<HTMLElement>('[data-project-entry]:has(a:focus-visible)');
        setHighlighted(focused?.dataset.projectEntry);
      }}>
        <ul className="case-project-nav-list" data-highlighted={Boolean(highlighted)}>
          {items.map(item => {
            const href = `/project/${item.id}`;
            const active = highlighted === item.id;
            const isCurrent = item.id === current;
            const titleId = `${panelId}-${item.id}-title`;
            const noteId = `${panelId}-${item.id}`;
            const image = projectPreviews[item.id]?.image;
            return <li key={item.id} data-project-entry={item.id}>
              <a className="case-project-nav-link" href={href} aria-current={isCurrent ? 'page' : undefined}
                aria-labelledby={titleId} aria-describedby={noteId} data-highlighted={active}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setHighlighted(item.id); }}
                onBlur={() => setHighlighted(undefined)}
                onClick={event => {
                  follow(event, href, go, event.currentTarget);
                  if (event.defaultPrevented) close(isCurrent);
                }}>
                <span className="case-project-nav-row">
                  <span className="case-project-nav-title" id={titleId}>{item.title}</span>
                  {isCurrent && <span className="case-project-nav-current" aria-hidden="true">{zh ? '当前' : 'Current'}</span>}
                </span>
                <span className="case-project-nav-detail">
                  <span className="case-project-nav-detail-clip">
                    <span className="case-project-nav-note" id={noteId}>{item.note}</span>
                    {open && image && <img className="case-project-nav-preview" src={`/projects/${image}`}
                      alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false}/>}
                  </span>
                </span>
              </a>
            </li>;
          })}
        </ul>
      </div>
    </nav>
  </div>;
}
