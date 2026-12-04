"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { carebeneCredits } from '@/lib/carebene-story';
import { localizedProject, type Language } from '@/lib/project-translations';
import { projects } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, siteText, subscribeSiteContent } from '@/lib/site-content';
import { boundsOf, cameraForBounds, centerCamera, centerOf, desktopCamera, mapProjection, screenToWorld, visibleWorld, workCameraEase, type Point, type Rect, type View } from '@/lib/work-canvas-geometry';
import { follow, type Navigate } from './reference-chrome';
import { projectCover } from './reference-gallery';
import { WorkCanvasOverlay } from './work-canvas-overlay';
import './work-canvas.css';

type Layout = { positions: Record<string, Point>; order: string[] };
type Tile = Rect & { kind: 'image' | 'detail' | 'note' };
type MapDrag = { id: number; projection: View; start: Point; center: Point; inside: boolean; moved: boolean };
type Artboard = {
  x: number; y: number; width: number;
  image: readonly [path: string, width: number, height: number];
  detail?: readonly [path: string, width: number, height: number];
  composition?: 'beside' | 'overlap' | 'paired' | 'paired-reverse';
  tone?: 'light';
};
type Gesture =
  | { kind: 'pan' | 'project'; id: number; start: Point; from: Point; project?: string; moved: boolean }
  | { kind: 'pinch'; zoom: number; distance: number; anchor: Point };

const artboards: Record<string, Artboard> = {
  visoo: { x: 0, y: 0, width: 470, image: ['visoo/visoo-hero.webp', 2800, 1572], detail: ['visoo/visoo-06.webp', 2800, 2800], composition: 'paired', tone: 'light' },
  'eufy-c15': { x: 490, y: 0, width: 480, image: ['c15/c15-landscape-hero.webp', 1280, 720] },
  'navos-fx20': { x: 990, y: 478, width: 380, image: ['navos-fx20/work-card.jpg', 1500, 839], composition: 'overlap' },
  hyperpet: { x: 0, y: 968, width: 300, image: ['hyperpet/work-card.jpg', 1200, 1500], tone: 'light' },
  qinliy: { x: 0, y: 528, width: 368, image: ['qinliy/qinliy-01.webp', 2800, 2014], tone: 'light' },
  moca: { x: 490, y: 464, width: 378, image: ['moca/work-card.jpg', 741, 1044], composition: 'overlap' },
  origo: { x: 990, y: 0, width: 420, image: ['origo/hero-silver-angle.webp', 2560, 1439], detail: ['origo/rear-architecture.webp', 2560, 1439], composition: 'paired-reverse' },
  carebene: { x: 454, y: 1140, width: 300, image: ['carebene/work-card.jpg', 1280, 1600], composition: 'beside', tone: 'light' },
  'mova-fresh-20': { x: 990, y: 917, width: 380, image: ['mova-display/work-card.jpg', 1500, 1441], composition: 'overlap', tone: 'light' },
};

const storageKey = 'yuson:work-canvas';
const layoutVersion = 4;
// Compare saved positions with the previous preset to keep manual placements.
const previousPositions: Record<number, Record<string, readonly [number, number]>> = {
  1: {
    visoo: [0, 42], 'eufy-c15': [560, 0], 'navos-fx20': [1240, 185],
    hyperpet: [22, 410], qinliy: [323, 463], moca: [855, 351],
    origo: [132, 710], carebene: [875, 695], 'mova-fresh-20': [1250, 635],
  },
  2: {
    visoo: [0, 24], 'eufy-c15': [570, 0], 'navos-fx20': [1252, 198],
    hyperpet: [-62, 1042], qinliy: [36, 582], moca: [468, 555],
    origo: [888, 346], carebene: [413, 953], 'mova-fresh-20': [1060, 992],
  },
  3: {
    visoo: [0, 0], 'eufy-c15': [490, 0], 'navos-fx20': [990, 478],
    hyperpet: [0, 968], qinliy: [0, 528], moca: [490, 464],
    origo: [990, 0], carebene: [454, 876], 'mova-fresh-20': [990, 917],
  },
};
const minZoom = .15;
const maxZoom = 2.5;
const overviewMedia = '(min-width: 1050px) and (min-height: 680px)';
const cameraDuration = 580;
const clampZoom = (zoom: number, min = minZoom) => Math.max(min, Math.min(maxZoom, zoom));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const saneCoordinate = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 1e7;
const isPoint = (point: unknown): point is Point => !!point && typeof point === 'object' && 'x' in point && 'y' in point && saneCoordinate(point.x) && saneCoordinate(point.y);

function defaultLayout(): Layout {
  return {
    positions: Object.fromEntries(projects.map(({ id }) => [id, { x: artboards[id]?.x ?? 0, y: artboards[id]?.y ?? 0 }])),
    order: projects.map(({ id }) => id),
  };
}

function readLayout(): { layout: Layout; view?: { center: Point; zoom: number }; cameraPreset?: 'default' | 'custom' } {
  const layout = defaultLayout();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (saved?.version !== layoutVersion && !Object.hasOwn(previousPositions, saved?.version)) return { layout };
    const storedOrder: unknown[] = Array.isArray(saved.order) ? saved.order : [];
    const order = [...new Set(storedOrder.filter((id): id is string => typeof id === 'string' && Object.hasOwn(layout.positions, id)))];
    layout.order = [...order, ...layout.order.filter(id => !order.includes(id))];
    let moved = false;
    for (const id of layout.order) {
      const position: unknown = saved.positions?.[id];
      if (!isPoint(position)) continue;
      const previous = previousPositions[saved.version]?.[id];
      if (previous && position.x === previous[0] && position.y === previous[1]) continue;
      layout.positions[id] = position;
      moved = true;
    }
    return {
      layout,
      cameraPreset: saved.cameraPreset,
      view: (saved.version === layoutVersion || moved) && isPoint(saved.center) && Number.isFinite(saved.zoom) && saved.zoom > 0
        ? { center: saved.center, zoom: Math.min(maxZoom, saved.zoom) }
        : undefined,
    };
  } catch {
    return { layout };
  }
}

function workEntries(language: Language) {
  return projects.map(project => {
    const p = localizedProject(project, language);
    const board = artboards[p.id];
    const originalCover = project.cardImage ?? project.cover;
    const activeCover = projectCover(project);
    const curated = board && activeCover === originalCover;
    const sourcedYear = p.id === 'carebene' ? carebeneCredits.briefYear : p.id === 'navos-fx20' ? '2026' : '';
    return {
      id: p.id,
      board,
      curated,
      title: siteText(language, `project.${p.id}.title`, p.title),
      category: siteText(language, `project.${p.id}.category`, p.category),
      intro: siteText(language, `project.${p.id}.intro`, p.intro),
      year: siteText(language, `project.${p.id}.year`, p.year || sourcedYear),
      yearNote: sourcedYear ? p.id === 'carebene'
        ? language === 'zh' ? '设计需求书年份' : 'Design brief year'
        : language === 'zh' ? 'PXN 在 FlightSimExpo 2026 公开亮相' : 'PXN unveiling at FlightSimExpo 2026' : undefined,
      cover: curated ? `/projects/${board.image[0]}` : activeCover,
    };
  });
}

export function WorkPage({ language, go }: { language: Language; go: Navigate }) {
  const zh = language === 'zh';
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const entries = workEntries(language);
  const [mode, setMode] = useState<'canvas' | 'list'>('canvas');
  const [selected, setSelected] = useState<string | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const indexPanel = useRef<HTMLElement>(null);
  const updatesPanel = useRef<HTMLElement>(null);
  const indexToggle = useRef<HTMLButtonElement>(null);
  const minimap = useRef<HTMLCanvasElement>(null);
  const modeButton = useRef<HTMLButtonElement>(null);
  const zoomOutput = useRef<HTMLOutputElement>(null);
  const zoomIn = useRef<HTMLButtonElement>(null);
  const zoomOut = useRef<HTMLButtonElement>(null);
  const zoomFloor = useRef(minZoom);
  const nodes = useRef(new Map<string, HTMLElement>());
  const tiles = useRef(new Map<string, Tile[]>());
  const layout = useRef(defaultLayout());
  const view = useRef<View>({ x: 0, y: 0, zoom: 1 });
  const defaultCamera = useRef(true);
  const cameraMotion = useRef<{ from: View; to: View; start: number } | null>(null);
  const mapView = useRef<View | null>(null);
  const mapDrag = useRef<MapDrag | null>(null);
  const size = useRef({ width: 0, height: 0 });
  const frame = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingNode = useRef<string | undefined>(undefined);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const space = useRef(false);
  const suppressClick = useRef(false);

  function placeNode(id: string) {
    const node = nodes.current.get(id);
    const point = layout.current.positions[id];
    if (node && point) node.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
  }

  function arrange() {
    layout.current.order.forEach((id, index) => {
      const node = nodes.current.get(id);
      if (node) node.style.zIndex = String(index + 1);
      placeNode(id);
    });
  }

  function paintZoom() {
    const zoom = view.current.zoom;
    const percentage = Math.round(zoom * 100);
    if (zoomOutput.current) zoomOutput.current.textContent = percentage > 0 ? `${percentage}%` : '<1%';
    if (zoomIn.current) zoomIn.current.disabled = zoom >= maxZoom;
    if (zoomOut.current) zoomOut.current.disabled = zoom <= zoomFloor.current;
  }

  function measureTiles() {
    tiles.current = new Map([...nodes.current].map(([id, node]) => [id,
      [...node.querySelectorAll<HTMLElement>(':scope > .work-artboard-image, :scope > .work-artboard-detail, :scope > .work-artboard-note')].map(tile => ({
        x: tile.offsetLeft, y: tile.offsetTop, width: tile.offsetWidth, height: tile.offsetHeight,
        kind: tile.matches('.work-artboard-note') ? 'note' : tile.matches('.work-artboard-detail') ? 'detail' : 'image',
      })),
    ]));
  }

  function projectTiles(id: string) {
    const position = layout.current.positions[id];
    return (tiles.current.get(id) ?? []).map(tile => ({ ...tile, x: position.x + tile.x, y: position.y + tile.y }));
  }

  function paintOverview() {
    const canvas = minimap.current;
    const overview = canvas?.parentElement;
    const index = indexPanel.current;
    const viewport = surface.current;
    if (!canvas || !overview || !index || !viewport || viewport.hidden || !size.current.width) return;
    const { x, y, zoom } = view.current;
    const groups = layout.current.order.map(id => ({ id, parts: projectTiles(id) }));
    const surfaceRect = viewport.getBoundingClientRect();
    const updates = updatesPanel.current;
    for (const panel of [index, updates, overview]) {
      if (!panel) continue;
      const panelRect = panel.getBoundingClientRect();
      const inset = 6;
      let overlapLeft = Infinity, overlapRight = -Infinity;
      if (panelRect.width > 0) {
        for (const { parts } of groups) for (const part of parts) {
          const left = surfaceRect.left + x + part.x * zoom;
          const top = surfaceRect.top + y + part.y * zoom;
          const right = left + part.width * zoom;
          const bottom = top + part.height * zoom;
          if (left >= panelRect.right + inset || right <= panelRect.left - inset ||
            top >= panelRect.bottom + inset || bottom <= panelRect.top - inset) continue;
          overlapLeft = Math.min(overlapLeft, Math.max(-inset, left - panelRect.left));
          overlapRight = Math.max(overlapRight, Math.min(panelRect.width + inset, right - panelRect.left));
        }
      }
      const overlapped = overlapLeft < overlapRight;
      panel.toggleAttribute('data-overlap', overlapped);
      if (panel === updates && overlapped) {
        panel.style.setProperty('--work-update-scrim-left', `${Math.floor(overlapLeft - 12)}px`);
        panel.style.setProperty('--work-update-scrim-width', `${Math.ceil(overlapRight - overlapLeft + 24)}px`);
      }
    }

    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const pixelRatio = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(width * pixelRatio), pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const visible = visibleWorld(view.current, size.current);
    const bounds = boundsOf([visible, ...groups.flatMap(group => group.parts)]);
    const projection = mapDrag.current?.moved ? mapDrag.current.projection : mapProjection(bounds, { width, height });
    mapView.current = projection;
    const project = (rect: Rect): [number, number, number, number] => [
      projection.x + rect.x * projection.zoom, projection.y + rect.y * projection.zoom,
      rect.width * projection.zoom, rect.height * projection.zoom,
    ];
    for (const { id, parts } of groups) {
      const active = nodes.current.get(id)?.hasAttribute('data-selected');
      for (const part of parts) {
        const opacity = active ? (part.kind === 'note' ? .65 : .85) : part.kind === 'note' ? .25 : .35;
        context.fillStyle = `rgba(220, 232, 232, ${opacity})`;
        context.fillRect(...project(part));
      }
    }
    context.lineWidth = 1;
    context.strokeStyle = 'rgba(241, 243, 242, .7)';
    context.strokeRect(...project(visible));
  }

  function paint() {
    const { x, y, zoom } = view.current;
    if (plane.current) plane.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
    if (pendingNode.current) placeNode(pendingNode.current);
    pendingNode.current = undefined;
    paintZoom();
    paintOverview();
    if (surface.current) surface.current.dataset.ready = '';
  }

  function schedulePaint(id?: string) {
    if (id) pendingNode.current = id;
    if (frame.current) return;
    frame.current = requestAnimationFrame(time => {
      frame.current = 0;
      const motion = cameraMotion.current;
      if (motion) {
        const progress = Math.max(0, Math.min(1, (time - motion.start) / cameraDuration));
        const eased = workCameraEase(progress);
        const lerp = (from: number, to: number) => from + (to - from) * eased;
        view.current = progress === 1 ? motion.to : {
          x: lerp(motion.from.x, motion.to.x), y: lerp(motion.from.y, motion.to.y), zoom: lerp(motion.from.zoom, motion.to.zoom),
        };
        if (progress === 1) {
          cameraMotion.current = null;
          save();
        } else schedulePaint();
      }
      paint();
    });
  }

  function stopCamera() {
    if (!cameraMotion.current) return;
    cameraMotion.current = null;
    saveAfterInput();
  }

  function animateCamera(to: View) {
    defaultCamera.current = false;
    clearTimeout(saveTimer.current);
    zoomFloor.current = Math.min(minZoom, view.current.zoom, to.zoom);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cameraMotion.current = null;
      view.current = to;
      paint();
      save();
      return;
    }
    cameraMotion.current = { from: { ...view.current }, to, start: performance.now() };
    schedulePaint();
  }

  function save() {
    clearTimeout(saveTimer.current);
    if (!size.current.width) return;
    const { x, y, zoom } = view.current;
    const { width, height } = size.current;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        version: layoutVersion,
        ...layout.current,
        cameraPreset: defaultCamera.current ? 'default' : 'custom',
        center: { x: (width / 2 - x) / zoom, y: (height / 2 - y) / zoom },
        zoom,
      }));
    } catch { /* The canvas is still usable without storage. */ }
  }

  function saveAfterInput() {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(save, 180);
  }

  function browsingRegion(): Rect {
    const { width, height } = size.current;
    const inset = width > 700 ? 38 : 20;
    const toolSpace = width > 700 ? 73 : 80;
    const index = indexPanel.current;
    const leftEnd = index && surface.current && window.matchMedia(overviewMedia).matches
      ? index.getBoundingClientRect().left - surface.current.getBoundingClientRect().left
      : width;
    return { x: inset, y: inset, width: Math.max(32, leftEnd - inset * 2), height: Math.max(32, height - inset - toolSpace) };
  }

  function frameDefault() {
    const { width, height } = size.current;
    const project = layout.current.positions.visoo;
    const artworkWidth = artboards.visoo.width;
    defaultCamera.current = true;
    zoomFloor.current = minZoom;
    if (width < 720) {
      const zoom = Math.min(.72, (width - 44) / artworkWidth);
      view.current = {
        zoom,
        x: width / 2 - (project.x + artworkWidth / 2) * zoom,
        y: Math.max(20, height * .075) - project.y * zoom,
      };
    } else {
      const rightEdge = artboards.origo.x + artboards.origo.width;
      view.current = desktopCamera(size.current, rightEdge, window.matchMedia(overviewMedia).matches);
    }
  }

  useLayoutEffect(() => {
    const saved = readLayout();
    layout.current = saved.layout;
    arrange();
    const element = surface.current;
    if (!element) return;
    const measure = () => {
      const previous = size.current;
      const next = { width: element.clientWidth, height: element.clientHeight };
      if (!next.width || !next.height) return;
      size.current = next;
      const legacy = desktopCamera(next, artboards.origo.x + artboards.origo.width, false);
      const legacyCenter = screenToWorld(centerOf({ x: 0, y: 0, ...next }), legacy);
      const legacyDefault = !saved.cameraPreset && next.width >= 720 && saved.view &&
        Math.abs(saved.view.zoom - legacy.zoom) < .001 && distance(saved.view.center, legacyCenter) < .5;
      if (previous.width && defaultCamera.current) {
        frameDefault();
      } else if (previous.width) {
        stopCamera();
        view.current.x += (next.width - previous.width) / 2;
        view.current.y += (next.height - previous.height) / 2;
      } else if (saved.view && saved.cameraPreset !== 'default' && !legacyDefault) {
        const { center, zoom } = saved.view;
        defaultCamera.current = false;
        zoomFloor.current = Math.min(minZoom, zoom);
        view.current = centerCamera(center, centerOf({ x: 0, y: 0, ...next }), zoom);
      } else {
        frameDefault();
      }
      measureTiles();
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const overviewObserver = new ResizeObserver(() => {
      if (element.hidden) return;
      measureTiles();
      schedulePaint();
    });
    nodes.current.forEach(node => {
      for (const tile of node.children) overviewObserver.observe(tile);
    });
    if (minimap.current) overviewObserver.observe(minimap.current);
    if (updatesPanel.current) overviewObserver.observe(updatesPanel.current);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduceMotion = () => {
      if (preference.matches && cameraMotion.current) animateCamera(cameraMotion.current.to);
    };
    preference.addEventListener('change', reduceMotion);
    window.addEventListener('pagehide', save);
    return () => {
      save();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      observer.disconnect();
      overviewObserver.disconnect();
      preference.removeEventListener('change', reduceMotion);
      window.removeEventListener('pagehide', save);
    };
  }, []);

  useLayoutEffect(() => {
    if (mode !== 'canvas') return;
    measureTiles();
    paint();
  }, [mode, selected, indexOpen]);

  function changeZoom(zoom: number, anchor: Point) {
    stopCamera();
    defaultCamera.current = false;
    const previous = view.current;
    const next = clampZoom(zoom, zoomFloor.current);
    const ratio = next / previous.zoom;
    view.current = { zoom: next, x: anchor.x - (anchor.x - previous.x) * ratio, y: anchor.y - (anchor.y - previous.y) * ratio };
    schedulePaint();
  }

  function localPoint(event: { clientX: number; clientY: number }) {
    const rect = surface.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    let device: 'wheel' | 'trackpad' | undefined;
    let lastInput = 0;
    const onWheel = (event: WheelEvent) => {
      if (element.hidden || gesture.current) return;
      event.preventDefault();
      const time = performance.now();
      if (time - lastInput > 150) device = undefined;
      lastInput = time;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.current.height : 1;
      const dx = event.deltaX * unit;
      const dy = event.deltaY * unit;
      if (!event.ctrlKey) {
        if (dx || Math.abs(dy) < 38 && event.deltaMode === 0) device = 'trackpad';
        device ??= 'wheel';
      }
      if (event.ctrlKey || device === 'wheel') {
        changeZoom(view.current.zoom * Math.exp(-dy * (event.ctrlKey ? .009 : .0024)), localPoint(event));
      } else {
        stopCamera();
        defaultCamera.current = false;
        view.current.x -= dx;
        view.current.y -= dy;
        schedulePaint();
      }
      saveAfterInput();
    };
    const clearSpace = () => {
      space.current = false;
      delete element.dataset.space;
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.code !== 'Space' || element.hidden || document.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest('a, button, input, select, textarea, [contenteditable]')) return;
      event.preventDefault();
      space.current = true;
      element.dataset.space = '';
    };
    const onKeyUp = (event: globalThis.KeyboardEvent) => { if (event.code === 'Space') clearSpace(); };
    element.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearSpace);
    return () => {
      element.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearSpace);
    };
  }, []);

  function selectProject(id: string) {
    const order = layout.current.order;
    const previous = order.indexOf(id);
    order.splice(previous, 1);
    order.push(id);
    order.forEach((entry, index) => {
      const node = nodes.current.get(entry);
      if (node) node.style.zIndex = String(index + 1);
    });
    setSelected(id);
  }

  function beginPinch() {
    const [first, second] = pointers.current.values();
    const center = midpoint(first, second);
    const { x, y, zoom } = view.current;
    gesture.current = { kind: 'pinch', zoom, distance: Math.max(1, distance(first, second)), anchor: { x: (center.x - x) / zoom, y: (center.y - y) / zoom } };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointers.current.size >= 2 || mapDrag.current) return;
    if (!pointers.current.size) suppressClick.current = false;
    const target = event.target as Element;
    const touch = event.pointerType === 'touch';
    if (!touch && target.closest('a, button:not(.work-artboard-image)') && !space.current && !pointers.current.size) return;
    stopCamera();
    const point = localPoint(event);
    pointers.current.set(event.pointerId, point);
    event.currentTarget.dataset.pointerFocus = '';
    event.currentTarget.focus({ preventScroll: true });
    if (pointers.current.size === 2) {
      for (const id of pointers.current.keys()) event.currentTarget.setPointerCapture(id);
      beginPinch();
      suppressClick.current = true;
      event.currentTarget.dataset.drag = 'pan';
      return;
    }

    const project = touch || space.current ? undefined : target.closest<HTMLElement>('[data-work-project]')?.dataset.workProject;
    gesture.current = { kind: project ? 'project' : 'pan', id: event.pointerId, start: point, from: { ...(project ? layout.current.positions[project] : view.current) }, project, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || !pointers.current.has(event.pointerId)) return;
    const point = localPoint(event);
    pointers.current.set(event.pointerId, point);
    if (active.kind === 'pinch') {
      const [first, second] = pointers.current.values();
      const center = midpoint(first, second);
      const zoom = clampZoom(active.zoom * distance(first, second) / active.distance, zoomFloor.current);
      defaultCamera.current = false;
      view.current = { zoom, x: center.x - active.anchor.x * zoom, y: center.y - active.anchor.y * zoom };
      schedulePaint();
      return;
    }
    if (!active.moved) {
      if (distance(point, active.start) < (event.pointerType === 'touch' ? 8 : 4)) return;
      active.moved = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.drag = active.kind;
      if (active.project) selectProject(active.project);
    }
    const delta = { x: point.x - active.start.x, y: point.y - active.start.y };
    if (active.project) {
      const zoom = view.current.zoom;
      layout.current.positions[active.project] = { x: active.from.x + delta.x / zoom, y: active.from.y + delta.y / zoom };
      schedulePaint(active.project);
    } else {
      defaultCamera.current = false;
      view.current.x = active.from.x + delta.x;
      view.current.y = active.from.y + delta.y;
      schedulePaint();
    }
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    if (!pointers.current.delete(event.pointerId)) return;
    const active = gesture.current;
    if (pointers.current.size) {
      const [id, point] = pointers.current.entries().next().value!;
      gesture.current = { kind: 'pan', id, start: point, from: { ...view.current }, moved: true };
      return;
    }
    gesture.current = null;
    delete event.currentTarget.dataset.drag;
    if (!active || cancelled && !suppressClick.current) return;
    if (suppressClick.current) save();
  }

  function activateProject(id: string) {
    selectProject(id);
    saveAfterInput();
  }

  function zoomBy(factor: number) {
    changeZoom(view.current.zoom * factor, { x: size.current.width / 2, y: (size.current.height - 64) / 2 });
    saveAfterInput();
  }

  function fit() {
    measureTiles();
    const allTiles = layout.current.order.flatMap(id => projectTiles(id));
    if (allTiles.length) animateCamera(cameraForBounds(boundsOf(allTiles), browsingRegion(), maxZoom));
  }

  function reset() {
    stopCamera();
    layout.current = defaultLayout();
    setSelected(null);
    arrange();
    frameDefault();
    paint();
    save();
  }

  function locateProject(id: string) {
    if (gesture.current || mapDrag.current) return;
    measureTiles();
    const parts = projectTiles(id);
    if (!parts.length) return;
    selectProject(id);
    if (!window.matchMedia(overviewMedia).matches) {
      setIndexOpen(false);
      indexToggle.current?.focus({ preventScroll: true });
    }
    const preferredZoom = Math.max(view.current.zoom, size.current.width >= 720
      ? desktopCamera(size.current, 0, false).zoom : .72);
    animateCamera(cameraForBounds(boundsOf(parts), browsingRegion(), preferredZoom));
  }

  function mapPoint(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function viewAt(world: Point) {
    return centerCamera(world, centerOf({ x: 0, y: 0, ...size.current }), view.current.zoom);
  }

  function onMapDown(event: PointerEvent<HTMLCanvasElement>) {
    const projection = mapView.current;
    if (event.button !== 0 || !projection || mapDrag.current || gesture.current) return;
    stopCamera();
    const start = mapPoint(event);
    const point = screenToWorld(start, projection);
    const visible = visibleWorld(view.current, size.current);
    const inside = point.x >= visible.x && point.x <= visible.x + visible.width &&
      point.y >= visible.y && point.y <= visible.y + visible.height;
    mapDrag.current = { id: event.pointerId, projection, start, center: centerOf(visible), inside, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onMapMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = mapDrag.current;
    if (drag?.id !== event.pointerId || !drag.inside) return;
    const point = mapPoint(event);
    if (!drag.moved && distance(point, drag.start) < 3) return;
    drag.moved = true;
    event.currentTarget.dataset.drag = '';
    defaultCamera.current = false;
    view.current = viewAt({
      x: drag.center.x + (point.x - drag.start.x) / drag.projection.zoom,
      y: drag.center.y + (point.y - drag.start.y) / drag.projection.zoom,
    });
    schedulePaint();
  }

  function onMapEnd(event: PointerEvent<HTMLCanvasElement>, cancelled = false) {
    const drag = mapDrag.current;
    if (drag?.id !== event.pointerId) return;
    mapDrag.current = null;
    delete event.currentTarget.dataset.drag;
    if (drag.moved) {
      schedulePaint();
      save();
    } else if (!cancelled && distance(mapPoint(event), drag.start) < 4) {
      animateCamera(viewAt(screenToWorld(mapPoint(event), drag.projection)));
    }
  }

  function onMapKey(event: KeyboardEvent<HTMLCanvasElement>) {
    const visible = visibleWorld(view.current, size.current);
    const center = centerOf(visible);
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -visible.width / 5, y: 0 }, ArrowRight: { x: visible.width / 5, y: 0 },
      ArrowUp: { x: 0, y: -visible.height / 5 }, ArrowDown: { x: 0, y: visible.height / 5 },
    };
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    animateCamera(viewAt({ x: center.x + delta.x, y: center.y + delta.y }));
  }

  function onCanvasKey(event: KeyboardEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.pointerFocus;
    if (event.key === 'Escape') {
      setSelected(null);
      return;
    }
    const delta: Record<string, Point> = {
      ArrowLeft: { x: 64, y: 0 }, ArrowRight: { x: -64, y: 0 },
      ArrowUp: { x: 0, y: 64 }, ArrowDown: { x: 0, y: -64 },
    };
    const step = delta[event.key];
    if (event.shiftKey && step && event.target instanceof HTMLElement) {
      const id = event.target.closest<HTMLElement>('[data-work-project]')?.dataset.workProject;
      if (id && event.target.matches('.work-artboard-image')) {
        event.preventDefault();
        stopCamera();
        const point = layout.current.positions[id];
        layout.current.positions[id] = { x: point.x - step.x / 4, y: point.y - step.y / 4 };
        selectProject(id);
        schedulePaint(id);
        saveAfterInput();
        return;
      }
    }
    if (event.target !== event.currentTarget) return;
    if (step) {
      event.preventDefault();
      stopCamera();
      defaultCamera.current = false;
      view.current.x += step.x;
      view.current.y += step.y;
      schedulePaint();
      saveAfterInput();
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(1.18);
    } else if (event.key === '-') {
      event.preventDefault();
      zoomBy(1 / 1.18);
    } else if (event.key.toLowerCase() === 'f') {
      event.preventDefault();
      fit();
    }
  }

  function revealFocused(element: HTMLElement) {
    if (!element.matches(':focus-visible') || !surface.current) return;
    const region = surface.current.getBoundingClientRect();
    const item = element.getBoundingClientRect();
    const margin = 22;
    const adjust = (start: number, end: number, min: number, max: number) =>
      start < min || end > max
        ? (end - start > max - min ? (min + max - start - end) / 2 : end > max ? max - end : min - start)
        : 0;
    const dx = adjust(item.left, item.right, region.left + margin, region.right - margin);
    const dy = adjust(item.top, item.bottom, region.top + margin, region.bottom - 72);
    if (!dx && !dy) return;
    stopCamera();
    defaultCamera.current = false;
    view.current.x += dx;
    view.current.y += dy;
    paint();
    saveAfterInput();
  }

  function openProject(id: string, source: HTMLElement | null, origin?: Point) {
    save();
    go(`/project/${id}`, source, origin);
  }

  function toggleMode() {
    stopCamera();
    setIndexOpen(false);
    setMode(mode === 'canvas' ? 'list' : 'canvas');
    requestAnimationFrame(() => modeButton.current?.focus({ preventScroll: true }));
  }

  return <main id="main" className="reference-work" data-view={mode}>
    <div className="work-canvas-heading">
      <h1 tabIndex={-1}>{zh ? '作品' : 'Work'}</h1>
      {mode === 'canvas' && <p id="work-canvas-help">
        <span className="work-canvas-help-pointer">{zh ? '拖动浏览 · 滚轮缩放 · 双击打开' : 'Drag to explore · Scroll to zoom · Double-click to open'}</span>
        <span className="work-canvas-help-touch">{zh ? '拖动浏览 · 双指缩放 · 点按打开' : 'Drag to explore · Pinch to zoom · Tap to open'}</span>
        <span className="work-canvas-sr">{zh ? '方向键平移画布，聚焦图片后按 Shift 加方向键移动作品。' : 'Use arrow keys to pan. Focus an image and use Shift with the arrow keys to move its project.'}</span>
      </p>}
    </div>
    <div className="work-canvas-surface" ref={surface} hidden={mode !== 'canvas'}
      role="region" aria-label={zh ? '无限作品画布' : 'Infinite project canvas'} aria-describedby="work-canvas-help" tabIndex={0}
      onKeyDown={onCanvasKey} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onBlur={event => { if (event.target === event.currentTarget) delete event.currentTarget.dataset.pointerFocus; }}
      onPointerUp={onPointerEnd} onPointerCancel={event => onPointerEnd(event, true)}
      onLostPointerCapture={event => { if (event.target === event.currentTarget) onPointerEnd(event, true); }}
      onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) onPointerEnd(event, true); }}
      onClickCapture={event => { if (event.detail && suppressClick.current) { event.preventDefault(); event.stopPropagation(); } }}
      onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      <div className="work-canvas-plane" ref={plane}>
        {entries.map(({ id, title, year, yearNote, intro, category, board, cover, curated }) => {
          const path = `/project/${id}`;
          return <article key={id} className="work-artboard" data-work-project={id}
            data-composition={board?.composition} data-tone={board?.tone} data-selected={selected === id || undefined}
            style={{ '--artwork-width': `${board?.width ?? 300}px` } as CSSProperties}
            ref={element => { if (element) nodes.current.set(id, element); else nodes.current.delete(id); }}>
            <button type="button" className="work-artboard-image" aria-label={title} aria-pressed={selected === id}
              onFocus={event => revealFocused(event.currentTarget)}
              onClick={event => {
                if (event.nativeEvent instanceof globalThis.PointerEvent && event.nativeEvent.pointerType === 'touch') {
                  openProject(id, event.currentTarget, { x: event.clientX, y: event.clientY });
                } else activateProject(id);
              }}
              onDoubleClick={event => {
                if (!suppressClick.current) openProject(id, event.currentTarget, { x: event.clientX, y: event.clientY });
              }}>
              <img src={cover} alt="" draggable={false} decoding="async" width={curated ? board.image[1] : undefined} height={curated ? board.image[2] : undefined}/>
            </button>
            {board?.detail && <img className="work-artboard-detail" src={`/projects/${board.detail[0]}`}
              onClick={() => activateProject(id)}
              onDoubleClick={event => {
                if (!suppressClick.current) openProject(id, event.currentTarget, { x: event.clientX, y: event.clientY });
              }}
              alt={zh ? `${title} 产品细节` : `${title} product detail`} width={board.detail[1]} height={board.detail[2]} draggable={false} decoding="async"/>}
            <div className="work-artboard-note" onClick={event => { if (!(event.target as Element).closest('a')) activateProject(id); }}>
              <h2>{title}</h2>
              <p className="work-artboard-meta">{year && <><span title={yearNote}>{year}</span> · </>}{category}</p>
              <p>{intro}</p>
              <a href={path} onFocus={event => revealFocused(event.currentTarget)}
                onClick={event => { save(); follow(event, path, go, nodes.current.get(id)?.querySelector<HTMLElement>('.work-artboard-image')); }}>
                {zh ? '查看项目' : 'View project'}<span className="work-canvas-sr"> · {title}</span>
              </a>
            </div>
          </article>;
        })}
      </div>
    </div>
    <WorkCanvasOverlay zh={zh} entries={entries} selected={selected} open={indexOpen} go={go}
      onToggle={() => setIndexOpen(open => !open)} onLocate={locateProject}
      onShowMap={() => {
        minimap.current?.focus({ preventScroll: true });
        minimap.current?.scrollIntoView({ block: 'nearest' });
      }}
      indexRef={indexPanel} updatesRef={updatesPanel} mapRef={minimap} toggleRef={indexToggle}
      onMapDown={onMapDown} onMapMove={onMapMove} onMapEnd={onMapEnd}
      onMapCancel={event => onMapEnd(event, true)} onMapKey={onMapKey}/>
    {mode === 'list' && <ul className="work-canvas-list">
      {entries.map(({ id, title, year, category, cover }) => {
        const path = `/project/${id}`;
        return <li key={id}><a href={path} onClick={event => follow(event, path, go, event.currentTarget.querySelector('img'))}>
          <img src={cover} alt="" loading="lazy" decoding="async"/>
          <span><strong>{title}</strong><small>{[year, category].filter(Boolean).join(' · ')}</small></span>
        </a></li>;
      })}
    </ul>}
    <div className="work-canvas-toolbar" role="group" aria-label={zh ? '画布工具' : 'Canvas tools'}>
      {mode === 'canvas' && <>
        <button ref={zoomOut} type="button" className="work-canvas-zoom" aria-label={zh ? '缩小' : 'Zoom out'} onClick={() => zoomBy(1 / 1.18)}>−</button>
        <output ref={zoomOutput} aria-label={zh ? '画布缩放比例' : 'Canvas zoom'} aria-live="off">100%</output>
        <button ref={zoomIn} type="button" className="work-canvas-zoom" aria-label={zh ? '放大' : 'Zoom in'} onClick={() => zoomBy(1.18)}>+</button>
        <button type="button" onClick={fit}>{zh ? '适应画布' : 'Fit canvas'}</button>
        <button type="button" onClick={reset}>{zh ? '重置布局' : 'Reset'}</button>
      </>}
      <button ref={modeButton} type="button" onClick={toggleMode}>{mode === 'canvas' ? zh ? '列表' : 'List' : zh ? '画布' : 'Canvas'}</button>
    </div>
  </main>;
}
