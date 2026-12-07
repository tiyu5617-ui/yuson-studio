"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { projects } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { CaseStudy } from '@/components/case-study';
import { AboutPage } from '@/components/about-page';
import { usePageScroll } from '@/components/use-page-scroll';
import { projectRoute } from '@/lib/reference-interactions';
import { stripBasePath, withBasePath } from '@/lib/base-path';
import { visooStoryImages } from '@/lib/visoo-story';
import { revealSiteEntry } from '@/lib/site-entry';
import { ContactPanel, PortfolioClock, PortfolioHeader, type ClickOrigin } from './reference-chrome';
import { ArchivePage, MenuCards } from './reference-gallery';
import { HomePage, WorkPage } from './reference-index';

import type { HomeDocument } from '@/lib/home-layout';
import './reference-portfolio.css';
const labels = {
    en: { index: 'Index', about: 'About', resume: 'Resume', contact: 'Contact', selected: 'Selected projects', discipline: 'Industrial design', back: '← Index', overview: 'Overview', development: 'Design approach', gallery: 'Gallery', year: 'Year', category: 'Category', role: 'Contribution', process: 'Development', decisions: 'Design decisions', sources: 'Project information', film: 'Product film', prev: 'Previous project', next: 'Next project', zoom: 'View full image', close: 'Close', skip: 'Skip to content', local: 'Local project archive', intro: 'An industrial designer shaping intelligent hardware, robotics and physical experiences for everyday life.', end: 'Thoughtful objects. Useful technology. Everyday life.', sourceLink: 'Original project', footer: 'Industrial design & physical experiences' },
    zh: { index: '首页', about: '关于', resume: '简历', contact: '联系', selected: '精选项目', discipline: '工业设计', back: '← 首页', overview: '概览', development: '设计思路', gallery: '图像', year: '年份', category: '类别', role: '设计职责', process: '设计过程', decisions: '设计判断', sources: '项目信息', film: '产品影片', prev: '上一个项目', next: '下一个项目', zoom: '放大查看', close: '关闭', skip: '跳至内容', local: '本地项目档案', intro: '一名关注智能硬件、机器人，以及日常物理体验的工业设计师。', end: '有思考的物件，有用的技术，日常的生活。', sourceLink: '原始项目', footer: '工业设计与物理体验' }
} as const;
type ViewTransition = {
    ready: Promise<void>;
    finished: Promise<void>;
    skipTransition: () => void;
};
type TransitionDocument = Document & {
    startViewTransition?: (update: () => void | Promise<void>) => ViewTransition;
};
function subscribeRoute(update: () => void) { window.addEventListener('yuson:navigate', update); return () => { window.removeEventListener('yuson:navigate', update); }; }
function subscribeLanguage(update: () => void) { window.addEventListener('storage', update); window.addEventListener('yuson:language', update); return () => { window.removeEventListener('storage', update); window.removeEventListener('yuson:language', update); }; }
const locationRoute = () => projectRoute(stripBasePath(window.location.pathname));
// Keep the visible route stable until the browser captures its outgoing frame.
let committedRoute: string | undefined;
const routeSnapshot = () => committedRoute ?? (committedRoute = locationRoute());
const languageSnapshot = (): Language => localStorage.getItem('yuson-language') === 'zh' ? 'zh' : 'en';

function clearEditorialState(root: HTMLElement) {
    delete root.dataset.routeMotion;
    delete root.dataset.editorialPlaying;
    delete root.dataset.projectDockMotion;
    root.style.removeProperty('--editorial-from');
    root.style.removeProperty('--editorial-to');
}

function editorialPaper() {
    const stage = document.querySelector('.reference-stage');
    if (!stage) return getComputedStyle(document.body).backgroundColor;
    const headerBottom = stage.querySelector('.reference-header')?.getBoundingClientRect().bottom ?? 0;
    const y = Math.max(0, Math.min(innerHeight - 1, headerBottom + 72));
    for (const element of document.elementsFromPoint(2, y)) {
        if (!stage.contains(element) || element.closest('.reference-header')) continue;
        const color = getComputedStyle(element).backgroundColor;
        if (color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') return color;
    }
    return getComputedStyle(stage).backgroundColor;
}

export default function PortfolioSystem({ initialHome, homePreview }:
  { initialHome?: HomeDocument; homePreview?: { doc: HomeDocument; locale: Language } } = {}) {
    const route = useSyncExternalStore(subscribeRoute, routeSnapshot, () => '/');
    const siteLanguage = useSyncExternalStore(subscribeLanguage, languageSnapshot, () => 'en' as Language);
    const [previewLanguage, setPreviewLanguage] = useState<Language | null>(null);
    const language = homePreview ? previewLanguage ?? homePreview.locale : siteLanguage;
    const [menu, setMenu] = useState(false);
    const [menuMusicHost, setMenuMusicHost] = useState<HTMLDivElement | null>(null);
    const [contact, setContact] = useState(route === '/contact');
    useEffect(() => {
        if (!homePreview) return;
        setPreviewLanguage(null);
    }, [homePreview]);
    const epoch = useRef(0);
    const transition = useRef<ViewTransition | null>(null);
    const pendingPath = useRef<string | null>(null);
    const positions = useRef(new Map<string, number>());
    const visooHero = useRef<HTMLImageElement | null>(null);
    const caseWindowSource = useRef<DOMRect | null>(null);
    const navigationRef = useRef<((path: string, source?: HTMLElement | null, origin?: ClickOrigin, history?: 'pop') => void) | null>(null);
    const t = labels[language], project = projects.find(item => route === `/project/${item.id}`);
    const windowedCase = Boolean(project);
    const aboutOpen = route === '/about';
    const visooFromHome = project?.id === 'visoo' && typeof window !== 'undefined' && window.history.state?.caseOrigin === '/';
    const homeBackdrop = visooFromHome || aboutOpen;
    const showHome = homeBackdrop || (!project && route !== '/archive' && route !== '/cases');
    useEffect(revealSiteEntry, []);
    useEffect(() => {
        if (route !== '/' || visooHero.current) return;
        const hero = new Image();
        hero.src = visooStoryImages().hero.src;
        visooHero.current = hero;
        void hero.decode().catch(() => { visooHero.current = null; });
    }, [route]);
    usePageScroll(route === '/archive' || aboutOpen || menu || contact ? '/' : route);
    useEffect(() => {
        const replaceLegacyResume = () => {
            if (/^\/resume\/?$/.test(stripBasePath(window.location.pathname))) {
                window.history.replaceState(window.history.state, '', withBasePath(`/about${window.location.search}${window.location.hash}`));
            }
        };
        replaceLegacyResume();
        window.history.scrollRestoration = 'manual';
        const pop = () => {
            replaceLegacyResume();
            const path = locationRoute();
            if (path !== routeSnapshot()) {
                navigationRef.current?.(path, null, undefined, 'pop');
                return;
            }
            epoch.current++;
            transition.current?.skipTransition();
            transition.current = null;
            pendingPath.current = null;
            clearEditorialState(document.documentElement);
            requestAnimationFrame(() => {
                const anchor = window.location.hash.slice(1);
                if (anchor) document.getElementById(anchor)?.scrollIntoView({block:'start'});
                else window.scrollTo(0,typeof window.history.state?.yusonScrollY === 'number' ? window.history.state.yusonScrollY : positions.current.get(path)||0);
            });
        };
        window.addEventListener('popstate',pop);
        return () => {
            epoch.current++;
            transition.current?.skipTransition();
            clearEditorialState(document.documentElement);
            window.removeEventListener('popstate', pop);
            window.history.scrollRestoration = 'auto';
        };
    },[]);
    useEffect(() => {
        document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
        const title = route === '/' ? 'Industrial Design Portfolio'
            : route === '/cases' ? (language === 'zh' ? '作品' : 'Work')
            : t[route.slice(1) as 'about' | 'resume' | 'contact'] ?? 'Portfolio';
        document.title = `${project?.title ?? title} — YUSON`;
    }, [language, route, project, t]);
    async function go(path: string, source?: HTMLElement | null, origin?: ClickOrigin, history?: 'pop') {
        path = projectRoute(stripBasePath(path));
        const from = routeSnapshot();
        if (path === from) {
            if (pendingPath.current && pendingPath.current !== path) {
                epoch.current++;
                pendingPath.current = null;
                transition.current?.skipTransition();
                transition.current = null;
                clearEditorialState(document.documentElement);
            }
            setMenu(false);
            setContact(path === '/contact');
            return;
        }
        if (!history && pendingPath.current === path) return;

        const currentEpoch = ++epoch.current;
        transition.current?.skipTransition();
        transition.current = null;
        pendingPath.current = path;
        const root = document.documentElement;
        clearEditorialState(root);

        const destination = projects.find(item => path === `/project/${item.id}`);
        const opensWindow = Boolean(destination) || path === '/about';
        const homeOpener = source?.closest<HTMLElement>('[data-home-case-opener]')?.dataset.homeCaseOpener;
        const coverFrame = homeOpener && source?.closest('.home-stack-stage')
            ?.querySelector<HTMLElement>('.home-stack-card[data-depth="0"]');
        caseWindowSource.current = destination ? (coverFrame || source)?.getBoundingClientRect() ?? null : null;
        const fromProjectPanel = destination && source?.classList.contains('case-project-nav-link');
        const keepDockFocus = !origin && source?.matches('.reference-project-dock a:focus');
        const homeStack = from === '/' ? document.querySelector<HTMLElement>('.home-stack-stage[data-active-item]') : null;
        const savedY = history === 'pop' ? window.history.state?.yusonScrollY : undefined;
        const restoreY = typeof savedY === 'number' ? savedY
            : path === '/about' ? (from === '/' ? window.scrollY : positions.current.get('/') ?? 0)
            : history === 'pop' || path === '/' ? positions.current.get(path) ?? 0 : 0;
        positions.current.set(from, window.scrollY);
        const commit = () => {
            if (currentEpoch !== epoch.current) return;
            if (history !== 'pop') {
                window.history.replaceState({
                    ...window.history.state,
                    yusonScrollY: window.scrollY,
                    ...(homeStack && { homeStackItem: homeStack.dataset.activeItem, homeCaseOpener: homeOpener }),
                }, '');
                window.history.pushState(destination ? { caseOrigin: from } : path === '/about'
                    ? { aboutOrigin: from, yusonScrollY: restoreY, homeStackItem: homeStack?.dataset.activeItem }
                    : {}, '', withBasePath(path));
            }
            flushSync(() => {
                committedRoute = path;
                setMenu(false);
                setContact(false);
                window.dispatchEvent(new Event('yuson:navigate'));
            });
            window.scrollTo({ top: restoreY, behavior: 'instant' });
            if (history === 'pop' && window.location.hash) {
                document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
            }
            if (!keepDockFocus && !opensWindow && !(windowedCase && path === '/cases')) {
                const opener = path === '/' && windowedCase ? window.history.state?.homeCaseOpener : undefined;
                const returnTarget = opener === 'cover' || opener === 'notes'
                    ? document.querySelector<HTMLElement>(`[data-home-case-opener="${opener}"]`) : null;
                const restoredAboutFocus = aboutOpen && path === '/' &&
                    document.activeElement?.closest('.reference-stage > :is(.reference-home, .reference-header)');
                if (!restoredAboutFocus) {
                    (returnTarget ?? document.querySelector<HTMLElement>('main h1'))?.focus({ preventScroll: true });
                }
            }
        };

        const doc = document as TransitionDocument;
        if (opensWindow || windowedCase || aboutOpen || !doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            commit();
            pendingPath.current = null;
            return;
        }
        root.style.setProperty('--editorial-from', editorialPaper());
        root.style.setProperty('--editorial-to', root.style.getPropertyValue('--editorial-from'));
        root.dataset.routeMotion = destination || project ? 'case-fade' : fromProjectPanel ? 'project-panel-enter' : path === '/' ? 'editorial-return' : 'editorial-enter';
        if (!fromProjectPanel && project && destination) root.dataset.projectDockMotion = 'keep';

        const tx = doc.startViewTransition(() => {
            commit();
            if (currentEpoch !== epoch.current) return;
            root.style.setProperty('--editorial-to', editorialPaper());
            if (!destination || root.dataset.routeMotion === 'case-fade') return;
            const prepared = destination.id === 'visoo' && visooHero.current?.complete && visooHero.current.naturalWidth;
            const images = [...document.querySelectorAll<HTMLImageElement>('main .case-hero img')];
            if (prepared || images.every(image => image.complete && image.naturalWidth)) return;
            if (!fromProjectPanel) {
                tx.skipTransition();
                return;
            }
            // Give the next case's hero time to decode before the new frame is captured.
            let deadline = 0;
            return Promise.race([
                Promise.allSettled(images.map(image => image.decode())),
                new Promise<void>(resolve => { deadline = window.setTimeout(resolve, 220); }),
            ]).then(() => undefined).finally(() => window.clearTimeout(deadline));
        });
        transition.current = tx;
        let playFrame = 0;
        // Do not spend the opening frames while the browser is still painting its snapshots.
        void tx.ready.then(() => {
            if (currentEpoch !== epoch.current) return;
            playFrame = requestAnimationFrame(() => {
                playFrame = requestAnimationFrame(() => {
                    if (currentEpoch === epoch.current) root.dataset.editorialPlaying = '';
                });
            });
        }, () => {});
        const onResize = () => tx.skipTransition();
        window.addEventListener('resize', onResize, { once: true });
        try { await tx.finished; }
        catch { /* A newer navigation can cancel the running transition. */ }
        finally {
            cancelAnimationFrame(playFrame);
            window.removeEventListener('resize', onResize);
            if (currentEpoch === epoch.current) {
                clearEditorialState(root);
                transition.current = null;
                pendingPath.current = null;
            }
        }
    }
    useEffect(() => { navigationRef.current = go; });
    function changeLanguage(next: Language) {
        if (next === language) return;
        if (homePreview) { setPreviewLanguage(next); return; }
        localStorage.setItem('yuson-language', next);
        window.dispatchEvent(new Event('yuson:language'));
    }
    function closeContact() { setContact(false); if (route === '/contact') void go('/'); }
    useEffect(() => { if (route === '/contact') setContact(true); }, [route]);
    return <div className={`portfolio reference-portfolio lang-${language}${project && !windowedCase ? ' is-case' : ''}`}>
    <div className="reference-stage">
      <a className="skip-link" href="#main">{t.skip}</a>
      <PortfolioHeader route={homeBackdrop ? '/' : windowedCase ? '/cases' : route} language={language} go={go} menu={menu} contact={contact} onMenu={() => setMenu(true)}
        onContact={() => setContact(true)} onLanguage={changeLanguage} menuMusicHost={menu ? menuMusicHost : null}/>
      {(route === '/cases' || (windowedCase && !visooFromHome)) &&
        <WorkPage language={language} go={go}/>}
      {showHome && <HomePage language={language} go={go} initialDocument={initialHome} previewDocument={homePreview?.doc}
        initialStackItem={typeof window === 'undefined' ? undefined : window.history.state?.homeStackItem}/>}
      {project ? <CaseStudy key={project.id} project={project} language={language} go={go} onLanguage={changeLanguage} windowSource={caseWindowSource.current}
        onClose={() => {
          const origin = window.history.state?.caseOrigin;
          if (origin === '/' || origin === '/cases' || origin === '/about') window.history.back();
          else void go('/cases');
        }}/> :
        route === '/archive' ? <ArchivePage language={language}/> : null}
      {menu && <div className="reference-menu-glass" aria-hidden="true"/>}
    </div>
    {aboutOpen && <AboutPage language={language} navigate={go} onLanguage={changeLanguage}
      onClose={() => {
        if (window.history.state?.aboutOrigin) window.history.back();
        else void go('/');
      }}/>}
    {menu && <MenuCards route={route} language={language} go={go} onClose={() => setMenu(false)}
      onContact={() => { setMenu(false); setContact(true); }}
      mobileFooter={<><PortfolioClock language={language}/><div ref={setMenuMusicHost}/></>}/>}
    {contact && <ContactPanel language={language} onClose={closeContact}
      onMenu={() => { setContact(false); setMenu(true); }}/>}
  </div>;
}
