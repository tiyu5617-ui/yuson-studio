"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Camera, Grid2x2, House, Mail, UserRound } from 'lucide-react';
import { localizedProject, type Language } from '@/lib/project-translations';
import { projects, type Project } from '@/lib/projects';
import { emptySiteContent, siteContentSnapshot, siteImage, siteText, subscribeSiteContent } from '@/lib/site-content';
import { ArchiveEditor } from './archive-editor';
import { SpatialArchive } from './archive-timeline';
import { ProjectDialModel, type ProjectDialHandle } from './project-dial-model';
import { DesktopOverlayActions, follow, type Navigate } from './reference-chrome';

export function projectCover(project: Project) {
  const original = project.cardImage ?? project.cover;
  return siteImage(`project.${project.id}.cover`, original);
}

export function projectCardPosition(project: Project, cover: string) {
  return cover === (project.cardImage ?? project.cover)
    ? project.cardCoverPosition ?? project.coverPosition ?? 'center'
    : 'center';
}

export function ProjectDock({ current, language, go }: { current: string; language: Language; go: Navigate }) {
  const switcher = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLElement>(null);
  const dial = useRef<ProjectDialHandle>(null);
  const drag = useRef<{ id: number; x: number; y: number; lastX: number; lastY: number; left: number; owner: HTMLElement; active: boolean } | null>(null);
  const suppressClick = useRef(false);
  const dockId = useId();
  const [open, setOpen] = useState(false);
  const zh = language === 'zh';

  useLayoutEffect(() => {
    const el = dock.current;
    const active = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !active) return;
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < el.scrollLeft + 7 || right > el.scrollLeft + el.clientWidth - 7) {
      el.scrollLeft = (left + right - el.clientWidth) / 2;
    }
  }, [current]);

  useLayoutEffect(() => {
    const rail = dock.current;
    if (!open || !rail) return;
    const cards = Array.from(rail.querySelectorAll<HTMLAnchorElement>('a'));
    let centers: number[] = [];
    let radius = 1;
    const paint = () => {
      const center = rail.scrollLeft + radius;
      cards.forEach((card, i) => {
        const x = Math.max(-1, Math.min(1, (centers[i] - center) / radius));
        const depth = Math.exp(-0.055 * x * x);
        card.style.transform = `perspective(450px) translateY(${-1.5*x*x}px) rotateY(${-4*x}deg) scaleY(${depth})`;
      });
    };
    const measure = () => {
      radius = rail.clientWidth / 2 || 1;
      centers = cards.map(card => card.offsetLeft + card.offsetWidth / 2);
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    rail.addEventListener('scroll', paint, {passive:true});
    return () => {
      observer.disconnect();
      rail.removeEventListener('scroll', paint);
      cards.forEach(card => card.style.removeProperty('transform'));
    };
  }, [open]);

  useEffect(() => {
    const host = switcher.current;
    const rail = dock.current;
    if (!open || !host || !rail) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.contains(event.target)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.fullscreenElement || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      if (dock.current?.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
      setOpen(false);
    };
    let frame = 0;
    let target = rail.scrollLeft;
    let last = 0;
    const cancelGlide = () => { cancelAnimationFrame(frame); frame = 0; };
    const glide = (now: number) => {
      const remaining = target - rail.scrollLeft;
      const alpha = -Math.expm1(-Math.min(50, now - last) / 48);
      last = now;
      if (Math.abs(remaining) < 1.5) { rail.scrollLeft = target; frame = 0; return; }
      rail.scrollLeft += Math.sign(remaining) * Math.max(1, Math.abs(remaining) * alpha);
      frame = requestAnimationFrame(glide);
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.cancelable || drag.current?.active) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const before = rail.scrollLeft;
      if (!frame || (target - before) * delta < 0) target = before;
      target = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, target + delta * unit));
      if (target === before) return;
      event.preventDefault();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) rail.scrollLeft = target;
      else if (!frame) { last = performance.now(); frame = requestAnimationFrame(glide); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onEscape);
    host.addEventListener('pointerdown', cancelGlide);
    host.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onEscape);
      cancelGlide();
      host.removeEventListener('pointerdown', cancelGlide);
      host.removeEventListener('wheel', onWheel);
    };
  }, [open]);

  function startDrag(event: ReactPointerEvent<HTMLElement>, fromDial: boolean) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (!fromDial && event.pointerType !== 'mouse') return;
    const owner = event.currentTarget;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, left: dock.current?.scrollLeft ?? 0, owner, active: false };
    if (fromDial) owner.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    const rail = dock.current;
    if (!gesture || !rail || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.active) {
      if ((gesture.owner === toggle.current ? Math.hypot(dx, event.clientY - gesture.y) : Math.abs(dx)) < 5) return;
      gesture.active = true;
      gesture.owner.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = '';
      setOpen(true);
    }
    if (gesture.owner === toggle.current) {
      dial.current?.rotateBy(event.clientX - gesture.lastX, event.clientY - gesture.lastY);
      gesture.lastX = event.clientX;
      gesture.lastY = event.clientY;
    }
    rail.scrollLeft = gesture.left - dx;
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    // Touch browsers may omit the click when a tap immediately follows a drag.
    const touchTap = event.type === 'pointerup' && event.pointerType === 'touch' && gesture.owner === toggle.current
      && !gesture.active && Math.abs(event.clientY - gesture.y) < 10;
    suppressClick.current = gesture.active || touchTap;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    if (touchTap) setOpen(previous => !previous);
  }

  return <div ref={switcher} className="reference-project-switcher" data-open={open}
    onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
    onPointerLeave={event => {
      if (drag.current?.owner === dock.current && !drag.current.active) endDrag(event);
    }}
    onClickCapture={event => {
      if (!suppressClick.current || !event.detail) return;
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    }}
    onBlur={event => {
      if (!drag.current?.active && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
    <button ref={toggle} type="button" className="reference-project-toggle" aria-expanded={open} aria-controls={dockId}
      aria-label={zh ? (open ? '收起作品切换' : '展开作品切换') : (open ? 'Collapse project switcher' : 'Expand project switcher')}
      onPointerDown={event => startDrag(event, true)}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, 2 * (event.clientX - left) / width - 1));
        const y = Math.max(-1, Math.min(1, 2 * (event.clientY - top) / height - 1));
        dial.current?.setTilt(x, y);
      }}
      onPointerLeave={() => dial.current?.setTilt(0, 0)}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        setOpen(true);
        if (dock.current) dock.current.scrollLeft += event.key === 'ArrowLeft' ? -64 : 64;
      }}
      onClick={() => setOpen(previous => !previous)}>
      <ProjectDialModel ref={dial}/>
      <span className="reference-switch-label" aria-hidden="true">{open ? (zh ? '收起' : 'Close') : (zh ? '作品' : 'Projects')}</span>
    </button>
    <nav ref={dock} id={dockId} className="reference-project-dock" aria-label={zh ? '切换作品' : 'Switch project'} inert={!open}
      onPointerDown={event => startDrag(event, false)}
      onScroll={event => dial.current?.setPosition(event.currentTarget.scrollLeft)}>
      {projects.map(project => {
        const title = siteText(language, `project.${project.id}.title`, localizedProject(project, language).title);
        const cover = projectCover(project);
        const href = `/project/${project.id}`;
        return <a key={project.id} href={href} aria-current={project.id === current ? 'page' : undefined} title={title}
          aria-label={title} draggable={false} onClick={event => {
            if (event.detail > 0) setOpen(false);
            follow(event, href, go, event.currentTarget);
          }}>
          <span className="reference-project-thumbnail" data-dock-project={project.id}>
            <img src={cover} alt="" decoding="async" draggable={false}
              style={{ objectPosition: projectCardPosition(project, cover), objectFit: project.cardCoverFit ?? 'cover' }}/>
          </span>
        </a>;
      })}
    </nav>
  </div>;
}

export function ArchivePage({ language, canManagePhotos = false }: { language: Language; canManagePhotos?: boolean }) {
  const content = useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  return canManagePhotos ? <ArchiveEditor content={content}/> : <SpatialArchive language={language} content={content}/>;
}
export function MenuCards({ route, language, go, onClose, onContact, mobileFooter }: {
  route: string; language: Language; go: Navigate; onClose: () => void; onContact: () => void;
  mobileFooter: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closeAction, setCloseAction] = useState<(() => void) | null>(null);
  const zh = language === 'zh';
  const title = zh ? '永聪个人作品集' : 'Yuson Studio.';
  const cards = [
    { path: '/cases', kind: 'work', title: zh ? '设计作品' : 'Work', label: zh ? '作品集' : 'Portfolio', description: zh ? '精选工业设计项目。' : 'Selected industrial design projects.', image: '/media/home-cutouts/visoo.webp' },
    { path: '/archive', kind: 'archive', title: zh ? '摄影' : 'Archive', label: zh ? '个人记录' : 'Personal collection', description: zh ? '摄影与日常生活的观察记录。' : 'Photography and everyday observations.', image: '/archive-contax-g1.png' },
    { path: '/about', kind: 'about', title: zh ? '关于我' : 'About', label: zh ? '个人信息' : 'Information', description: zh ? '个人背景、设计经历与方法。' : 'Background, experience and approach.', image: '/media/yuson-header-portrait.webp' },
  ];
  const mobileLinks = [
    { path: '/', label: zh ? '首页' : 'Home', icon: House },
    { path: '/cases', label: zh ? '设计作品' : 'Work', icon: Grid2x2 },
    { path: '/archive', label: zh ? '摄影档案' : 'Archive', icon: Camera },
    { path: '/about', label: zh ? '关于我' : 'About', icon: UserRound },
  ];

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.showModal();
    return () => {
      modal.close();
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!closeAction) return;
    const modal = dialog.current;
    const duration = modal ? getComputedStyle(modal).getPropertyValue('--menu-duration').trim() : '';
    const ms = (Number.parseFloat(duration) || 0) * (duration.endsWith('ms') ? 1 : 1000);
    const timeout = window.setTimeout(() => {
      // Release the top layer before the destination takes its view-transition snapshot.
      modal?.close();
      closeAction();
    }, ms);
    return () => window.clearTimeout(timeout);
  }, [closeAction]);

  function dismiss(action = onClose) {
    setCloseAction(current => current ?? action);
  }

  const navigate: Navigate = (path, source, origin) => {
    dismiss(path === route ? onClose : () => go(path, source, origin));
  };

  return <dialog id="portfolio-menu" className="reference-menu" ref={dialog} aria-label={zh ? '菜单' : 'Menu'}
    data-closing={Boolean(closeAction) || undefined}
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
    <DesktopOverlayActions language={language} menu={!closeAction} contact={false}
      onMenu={() => dismiss()} onContact={() => dismiss(onContact)}/>
    <section className="reference-menu-layout reference-menu-shell" inert={Boolean(closeAction)}>
      <header className="reference-menu-header">{zh ? '菜单' : 'Menu'}</header>
      <div className="reference-menu-content reference-menu-reveal">
        <div className="reference-menu-intro">
          <h2>{title}</h2>
          <p>{zh ? '设计作品、摄影记录与个人简介。' : 'Works, photographs and profile.'}</p>
        </div>
        <nav className="reference-menu-cards" aria-label={zh ? '网站导航' : 'Site navigation'}>
          {cards.map(card => <a key={card.path} href={card.path} className={`reference-menu-card reference-menu-card--${card.kind}`}
            aria-current={route === card.path ? 'page' : undefined}
            onClick={event => follow(event, card.path, navigate, event.currentTarget)}>
            <div className="reference-menu-card-copy">
              <span>{card.label}</span>
              <strong>{card.title}</strong>
              <p>{card.description}</p>
            </div>
            <div className="reference-menu-media">
              <img src={card.image} alt="" decoding="async" draggable={false}/>
            </div>
          </a>)}
        </nav>
      </div>
    </section>
    <div className="reference-menu-layout reference-menu-mobile" inert={Boolean(closeAction)}>
      <button type="button" className="reference-menu-toggle reference-menu-mobile-close studio-pill" onClick={() => dismiss()}>{zh ? '关闭' : 'Close'}</button>
      <nav className="reference-menu-mobile-links reference-menu-reveal" aria-label={zh ? '网站导航' : 'Site navigation'}>
        {mobileLinks.map(({ path, label, icon: Icon }) => <a key={path} href={path} aria-current={route === path ? 'page' : undefined}
          onClick={event => follow(event, path, navigate, event.currentTarget)}>
          <span>{label}</span><Icon aria-hidden="true"/>
        </a>)}
        <a href="/contact" aria-haspopup="dialog" onClick={event => follow(event, '/contact', () => dismiss(onContact))}>
          <span>{zh ? '联系' : 'Contact'}</span><Mail aria-hidden="true"/>
        </a>
      </nav>
      <footer className="reference-menu-mobile-footer">{mobileFooter}</footer>
    </div>
  </dialog>;
}
