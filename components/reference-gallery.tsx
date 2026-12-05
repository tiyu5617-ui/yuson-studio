"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Camera, Grid2x2, House, Mail, Maximize2, UserRound } from 'lucide-react';
import { localizedProject, type Language } from '@/lib/project-translations';
import { projects, type Project } from '@/lib/projects';
import { emptySiteContent, loadSiteContent, saveSiteContent, setSiteContent, siteContentSnapshot, siteImage, siteText, subscribeSiteContent, uploadSiteImage } from '@/lib/site-content';
import { filmAlbums, filmPhotos, withFilmPhoto, withoutFilmPhoto, type FilmAlbum } from '@/lib/film-archive';
import { SpatialArchive } from './archive-timeline';
import { ProjectDialModel, type ProjectDialHandle } from './project-dial-model';
import { follow, type Navigate } from './reference-chrome';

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

const archiveAlbumCameras = {
  g1: { src: '/archive-contax-g1.png', width: 1586, height: 992, caption: null },
  tvs: { src: '/archive-contax-t2.png', width: 1774, height: 887, caption: 'Contax T2' },
} satisfies Record<FilmAlbum, { src: string; width: number; height: number; caption: string | null }>;

export function ArchivePage({ language, canManagePhotos = false }: { language: Language; canManagePhotos?: boolean }) {
  const zh = language === 'zh';
  const galleryLabel = zh ? '胶片摄影' : 'Film Photography';
  const content = useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  const albums = filmAlbums(content);
  const photos = albums.flatMap(album => album.photos);
  const [view, setView] = useState<'grid' | 'full'>('grid');
  const [openAlbums, setOpenAlbums] = useState({ g1: !canManagePhotos, tvs: !canManagePhotos });
  const [uploadAlbum, setUploadAlbum] = useState<FilmAlbum>('g1');
  const albumsId = useId();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [managing, setManaging] = useState(false);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const selected = photos.find(photo => photo.key === expanded);
  const fileInput = useRef<HTMLInputElement>(null);
  async function add(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const current = await loadSiteContent();
      let draft = current;
      const failures: string[] = [];
      for (const file of files) {
        try { draft = withFilmPhoto(draft, await uploadSiteImage(file), uploadAlbum); }
        catch { failures.push(file.name); }
      }
      if (draft !== current) await saveSiteContent(draft);
      else setSiteContent(current);
      const count = filmPhotos(draft).length - filmPhotos(current).length;
      setMessage(count ? (zh ? `已添加 ${count} 张照片。` : `Added ${count} photos.`) :
        failures.length ? '' : (zh ? '这些照片已在归档中。' : 'These photos are already in the archive.'));
      if (failures.length) setError(zh ? `无法添加 ${failures.length} 张照片。请选择不超过 12 MB 的 JPG、PNG、WebP 或 GIF。` :
        `${failures.length} photos could not be added. Choose JPG, PNG, WebP or GIF files up to 12 MB.`);
    } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!selected) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const current = await loadSiteContent();
      const draft = withoutFilmPhoto(current, selected.key);
      if (draft !== current) await saveSiteContent(draft);
      else setSiteContent(current);
      setExpanded(null);
      setConfirmRemoval(false);
      setMessage(zh ? '已从归档移除照片。' : 'Photo removed from the archive.');
    } catch (failure) { setError(failure instanceof Error ? failure.message : String(failure)); }
    finally { setBusy(false); }
  }
  if (!canManagePhotos) return <SpatialArchive content={content} language={language} camera={archiveAlbumCameras.g1.src}/>;
  return <main id="main" className="reference-archive">
    <div className="reference-archive-heading">
      <h1 tabIndex={-1}>{zh ? '归档' : 'Archive'}<sup aria-label={zh ? `${photos.length} 张照片` : `${photos.length} photos`}>({photos.length})</sup></h1>
      <p className="reference-archive-label">{galleryLabel}</p>
      {photos.length > 0 && <div className="reference-archive-views" role="group" aria-label={zh ? '照片布局' : 'Photo layout'}>
        <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>{zh ? '网格' : 'Grid'} <Grid2x2 aria-hidden="true"/></button>
        <button type="button" aria-pressed={view === 'full'} onClick={() => setView('full')}>{zh ? '大图' : 'Full'} <Maximize2 aria-hidden="true"/></button>
      </div>}
    </div>
      {canManagePhotos && <div className="reference-film-meta" data-managing={managing}>
        <div className="reference-film-actions">
          <button type="button" disabled={busy} aria-expanded={managing} onClick={() => { setManaging(!managing); setConfirmRemoval(false); }}>
            {managing ? (zh ? '完成' : 'Done') : (zh ? '管理照片' : 'Manage photos')}
          </button>
          {managing && <>
            <label className="reference-film-album-field">
              {zh ? '添加到' : 'Add to'}{' '}
              <select value={uploadAlbum} disabled={busy} onChange={event => setUploadAlbum(event.target.value === 'tvs' ? 'tvs' : 'g1')}>
                <option value="g1">contax g1</option>
                <option value="tvs">contax tvs</option>
              </select>
            </label>
            <button type="button" disabled={busy} onClick={() => fileInput.current?.click()}>{zh ? '添加照片' : 'Add photos'}</button>
            <input ref={fileInput} type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => {
              const files = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = '';
              void add(files);
            }}/>
            <button type="button" disabled={busy || !selected} onClick={() => setConfirmRemoval(true)}>{zh ? '删除选中照片' : 'Delete selected photo'}</button>
          </>}
        </div>
        {managing && !selected && <p>{zh ? '点击照片可选中。' : 'Select a photo to remove it.'}</p>}
        {confirmRemoval && <div className="reference-film-actions">
          <span>{zh ? '从归档移除选中的照片？' : 'Remove the selected photo from the archive?'}</span>
          <button type="button" disabled={busy} onClick={() => void remove()}>{zh ? '确认删除' : 'Confirm delete'}</button>
          <button type="button" disabled={busy} onClick={() => setConfirmRemoval(false)}>{zh ? '取消' : 'Cancel'}</button>
        </div>}
        {busy || message ? <p role="status">{busy ? (zh ? '正在保存…' : 'Saving…') : message}</p> : null}
        {error && <p role="alert">{error}</p>}
      </div>}
    <div className="reference-archive-albums">
      {albums.map(album => {
        const id = `${albumsId}-${album.id}`;
        const name = `contax ${album.id}`;
        const open = openAlbums[album.id];
        const { src, width, height, caption } = archiveAlbumCameras[album.id];
        return <section key={album.id} className="reference-archive-album" aria-labelledby={`${id}-title`}>
          <div className="reference-archive-album-heading">
            <h2 id={`${id}-title`}><button type="button" aria-expanded={open} aria-controls={`${id}-photos`} onClick={() => {
              setOpenAlbums(previous => ({ ...previous, [album.id]: !open }));
              if (!open) setUploadAlbum(album.id);
              if (open && album.photos.some(photo => photo.key === expanded)) {
                setExpanded(null);
                setConfirmRemoval(false);
              }
            }}>{name}</button></h2>
            <figure className="reference-archive-album-camera">
              <img src={src} width={width} height={height} alt="" decoding="async"/>
              {caption && <figcaption>{caption}</figcaption>}
            </figure>
          </div>
          <div id={`${id}-photos`} hidden={!open}>
            {open && (album.photos.length ? <ul className="reference-archive-gallery" data-view={view} aria-label={name}>
              {album.photos.map((photo, index) => {
                const number = album.firstNumber + index;
                const title = zh ? `胶片照片 ${number}` : `Film photo ${number}`;
                const selected = expanded === photo.key;
                return <li key={photo.key} className="reference-archive-item" data-expanded={selected}>
                  <button type="button" aria-pressed={selected} onClick={() => { setExpanded(selected ? null : photo.key); setConfirmRemoval(false); }}>
                    <span className="reference-archive-caption">{title}</span>
                    <span className="reference-archive-image">
                      <img src={photo.src} alt="" draggable={false} loading={index < 3 ? 'eager' : 'lazy'} decoding="async"/>
                    </span>
                  </button>
                </li>;
              })}
            </ul> : <p className="reference-film-empty">{zh ? '这组还没有照片。' : 'No photos in this album yet.'}</p>)}
          </div>
        </section>;
      })}
    </div>
  </main>;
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
    { path: '/archive', kind: 'archive', title: zh ? '摄影' : 'Archive', label: zh ? '个人记录' : 'Personal collection', description: zh ? '摄影与日常生活的观察记录。' : 'Photography and everyday observations.', image: archiveAlbumCameras.g1.src },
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
    <div className="reference-menu-glass" aria-hidden="true"/>
    <section className="reference-menu-layout reference-menu-shell" inert={Boolean(closeAction)}>
      <header className="reference-menu-header">
        <span>{zh ? '菜单' : 'Menu'}</span>
        <button type="button" className="reference-menu-close" onClick={() => dismiss()}>{zh ? '关闭' : 'Close'}</button>
      </header>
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
      <button type="button" className="reference-menu-toggle reference-menu-mobile-close" onClick={() => dismiss()}>{zh ? '关闭' : 'Close'}</button>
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
