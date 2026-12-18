"use client";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { projects } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { CaseStudy } from '@/components/case-study';
import { VisooEditorialPage } from '@/components/visoo-editorial-page';
import { C15EditorialPage } from '@/components/c15-editorial-story';
import { NavosArtboardPage } from '@/components/navos-artboard-page';
import { MocaEditorialPage } from '@/components/moca-editorial-page';
import { QinliyArtboardPage } from '@/components/qinliy-artboard-page';
import { AboutPage } from '@/components/about-page';
import { usePageScroll } from '@/components/use-page-scroll';
import { projectRoute } from '@/lib/reference-interactions';
import { stripBasePath, withBasePath } from '@/lib/base-path';
import { visooStoryImages } from '@/lib/visoo-story';
import { PortfolioClock, PortfolioHeader, type ClickOrigin } from './reference-chrome';
import { WorkViewButtons, useHomeTheme } from './home-v5-navigation';
import { ArchivePage, MenuCards } from './reference-gallery';
import { HomePage } from './reference-index';
import { WorkPage, type WorkMode } from './work-editorial';
import { WorkPage as LegacyWorkPage } from './work-canvas';

import type { HomeDocument } from '@/lib/home-layout';
import { typographyVariables } from '@/lib/typography';
import { TypographyGuide } from './typography-guide';
import { CaseSiteFooter } from './case-site-footer';
import './reference-portfolio.css';
import '../app/typography.css';
import './home-v5.css';
import './home-mobile.css';
import './case-theme.css';
const labels = {
    en: { index: 'Index', about: 'About', resume: 'Resume', selected: 'Selected projects', discipline: 'Industrial design', back: '← Index', overview: 'Overview', development: 'Design approach', gallery: 'Gallery', year: 'Year', category: 'Category', role: 'Contribution', process: 'Development', decisions: 'Design decisions', sources: 'Project information', film: 'Product film', prev: 'Previous project', next: 'Next project', zoom: 'View full image', close: 'Close', skip: 'Skip to content', local: 'Local project archive', intro: 'An industrial designer shaping intelligent hardware, robotics and physical experiences for everyday life.', end: 'Thoughtful objects. Useful technology. Everyday life.', sourceLink: 'Original project', footer: 'Industrial design & physical experiences' },
    zh: { index: '首页', about: '关于', resume: '简历', selected: '精选项目', discipline: '工业设计', back: '← 首页', overview: '概览', development: '设计思路', gallery: '图像', year: '年份', category: '类别', role: '设计职责', process: '设计过程', decisions: '设计判断', sources: '项目信息', film: '产品影片', prev: '上一个项目', next: '下一个项目', zoom: '放大查看', close: '关闭', skip: '跳至内容', local: '本地项目档案', intro: '一名关注智能硬件、机器人，以及日常物理体验的工业设计师。', end: '有思考的物件，有用的技术，日常的生活。', sourceLink: '原始项目', footer: '工业设计与物理体验' }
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
const locationRoute = () => {
    const path = stripBasePath(window.location.pathname);
    return /^\/contact\/?$/.test(path) ? '/about' : projectRoute(path);
};
// Keep the visible route stable until the browser captures its outgoing frame.
let committedRoute: string | undefined;
const routeSnapshot = () => committedRoute ?? (committedRoute = locationRoute());
const languageSnapshot = (): Language => localStorage.getItem('yuson-language') === 'zh' ? 'zh' : 'en';
const workModeKey = 'yuson-work-mode';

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
  { initialHome?: HomeDocument; homePreview?: { doc: HomeDocument; locale: Language; page?: 'home' | 'work' } } = {}) {
    const route = useSyncExternalStore(subscribeRoute, routeSnapshot, () => '/');
    const siteLanguage = useSyncExternalStore(subscribeLanguage, languageSnapshot, () => 'en' as Language);
    const [previewLanguage, setPreviewLanguage] = useState<Language | null>(null);
    const language = homePreview ? previewLanguage ?? homePreview.locale : siteLanguage;
    const [menu, setMenu] = useState(false);
    const [workMode, setWorkMode] = useState<WorkMode>('gallery');
    useEffect(() => {
        const root = document.documentElement;
        const pointer = () => { root.dataset.portfolioInput = 'pointer'; };
        const keyboard = (event: KeyboardEvent) => {
            if (!event.altKey && !event.ctrlKey && !event.metaKey) root.dataset.portfolioInput = 'keyboard';
        };
        root.dataset.portfolioInput = 'auto';
        window.addEventListener('pointerdown', pointer, { capture: true, passive: true });
        window.addEventListener('keydown', keyboard, true);
        return () => {
            window.removeEventListener('pointerdown', pointer, true);
            window.removeEventListener('keydown', keyboard, true);
            delete root.dataset.portfolioInput;
        };
    }, []);
    useLayoutEffect(() => {
        try {
            if (localStorage.getItem(workModeKey) === 'list') setWorkMode('list');
        } catch { /* Keep the default when storage is unavailable. */ }
    }, []);
    function changeWorkMode(mode: WorkMode) {
        setWorkMode(mode);
        try { localStorage.setItem(workModeKey, mode); }
        catch { /* The selection still applies in the current page. */ }
    }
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
    const visooPage = project?.id === 'visoo';
    const c15Page = project?.id === 'eufy-c15';
    const navosPage = project?.id === 'navos-fx20';
    const mocaPage = project?.id === 'moca';
    const qinliyPage = project?.id === 'qinliy';
    const editorialPage = visooPage || c15Page || navosPage || mocaPage || qinliyPage;
    const windowedCase = Boolean(project && !editorialPage);
    const caseOrigin = windowedCase && typeof window !== 'undefined' ? window.history.state?.caseOrigin : undefined;
    const showAbout = route === '/about' || caseOrigin === '/about';
    const showHome = !project && route !== '/archive' && route !== '/cases' && !showAbout;
    const showWork = route === '/cases' || caseOrigin === '/cases';
    const showArchive = route === '/archive';
    const sharedChrome = showHome || showWork || showArchive || showAbout || editorialPage;
    const homeTheme = useHomeTheme();
    const dialogMenu = menu && !sharedChrome;
    useEffect(() => {
        if (route !== '/' || visooHero.current) return;
        const hero = new Image();
        hero.src = visooStoryImages().hero.src;
        visooHero.current = hero;
        void hero.decode().catch(() => { visooHero.current = null; });
    }, [route]);
    usePageScroll(route === '/archive' || route === '/cases' || showAbout || menu || editorialPage ? '/' : route);
    useEffect(() => {
        document.documentElement.removeAttribute('data-visoo-boot');
        if (!sharedChrome) return;
        const stage = document.querySelector<HTMLElement>('.reference-stage');
        if (!stage) return;
        let previous = Math.max(0, window.scrollY);
        let travel = 0;
        let frame = 0;
        const sync = () => {
            frame = 0;
            const y = Math.max(0, window.scrollY);
            const delta = y - previous;
            previous = y;
            if (y < 40 || menu) {
                travel = 0;
                stage.removeAttribute('data-scroll-header-hidden');
                return;
            }
            if (!delta) return;
            travel = Math.sign(travel) === Math.sign(delta) ? travel + delta : delta;
            if (Math.abs(travel) >= 12) {
                stage.toggleAttribute('data-scroll-header-hidden', travel > 0);
                travel = 0;
            }
        };
        const scroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
        sync();
        window.addEventListener('scroll', scroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', scroll);
            cancelAnimationFrame(frame);
            stage.removeAttribute('data-scroll-header-hidden');
        };
    }, [sharedChrome, route, menu]);
    useEffect(() => {
        const replaceLegacyAboutRoute = () => {
            const legacy = /^\/(resume|contact)\/?$/.exec(stripBasePath(window.location.pathname));
            if (!legacy) return;
            const anchor = legacy[1] === 'contact' ? '#contact' : window.location.hash;
            window.history.replaceState(window.history.state, '', withBasePath(`/about${window.location.search}${anchor}`));
        };
        replaceLegacyAboutRoute();
        const anchorFrame = window.location.hash === '#contact'
            ? requestAnimationFrame(() => document.getElementById('contact')?.scrollIntoView())
            : undefined;
        window.history.scrollRestoration = 'manual';
        const pop = () => {
            replaceLegacyAboutRoute();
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
            if (anchorFrame !== undefined) cancelAnimationFrame(anchorFrame);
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
            : t[route.slice(1) as 'about' | 'resume'] ?? 'Portfolio';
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
        const opensWindow = Boolean(destination && !['visoo', 'eufy-c15', 'navos-fx20', 'moca', 'qinliy'].includes(destination.id));
        const homeOpener = source?.closest<HTMLElement>('[data-home-case-opener]')?.dataset.homeCaseOpener;
        const coverFrame = homeOpener && source?.closest('.home-stack-stage')
            ?.querySelector<HTMLElement>('.home-stack-card[data-depth="0"]');
        caseWindowSource.current = opensWindow ? (coverFrame || source)?.getBoundingClientRect() ?? null : null;
        const fromProjectPanel = destination && source?.classList.contains('case-project-nav-link');
        const keepDockFocus = !origin && source?.matches('.reference-project-dock a:focus');
        const homeStack = from === '/' ? document.querySelector<HTMLElement>('.home-stack-stage[data-active-item]') : null;
        const savedY = history === 'pop' ? window.history.state?.yusonScrollY : undefined;
        const restoreY = typeof savedY === 'number' ? savedY
            : opensWindow && (from === '/cases' || from === '/about') ? window.scrollY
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
                window.history.pushState(opensWindow ? { caseOrigin: from } : {}, '', withBasePath(path));
            }
            flushSync(() => {
                committedRoute = path;
                setMenu(false);
                window.dispatchEvent(new Event('yuson:navigate'));
            });
            window.scrollTo({ top: restoreY, behavior: 'instant' });
            if (history === 'pop' && window.location.hash) {
                document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
            }
            if (!keepDockFocus && !opensWindow && !(windowedCase && (path === '/cases' || path === '/about'))) {
                const opener = path === '/' && project ? window.history.state?.homeCaseOpener : undefined;
                const returnTarget = opener === 'cover' || opener === 'notes'
                    ? document.querySelector<HTMLElement>(`[data-home-case-opener="${opener}"]`) : null;
                (returnTarget ?? document.querySelector<HTMLElement>('main h1'))?.focus({ preventScroll: true });
            }
        };

        const doc = document as TransitionDocument;
        if (opensWindow || windowedCase || !doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    const typography = (homePreview?.doc ?? initialHome)?.typography;
    if (route.replace(/\/$/, '') === '/typography') return <TypographyGuide typography={typography}/>;
    return <div className={`portfolio reference-portfolio lang-${language}`}
      style={typographyVariables(typography, language) as CSSProperties} lang={language === 'zh' ? 'zh-CN' : 'en'}>
    <div className="reference-stage" data-home-v5-theme={sharedChrome ? homeTheme : undefined}
      data-case-theme={project ? homeTheme : undefined}
      data-visoo-editorial={editorialPage || undefined}
      data-work-editorial={showWork || undefined} data-archive-editorial={showArchive || undefined} data-about-editorial={showAbout || undefined}>
      <a className="skip-link" href="#main">{t.skip}</a>
      <PortfolioHeader route={showAbout ? '/about' : windowedCase || editorialPage ? '/cases' : route} language={language} go={go} menu={menu} onMenu={() => setMenu(true)}
        onLanguage={changeLanguage}
        home={sharedChrome ? { theme: homeTheme, onOpen: setMenu, casePage: editorialPage,
          work: showWork ? { mode: workMode, onMode: changeWorkMode } : undefined } : undefined}/>
      {showWork && <WorkPage language={language} go={go} mode={workMode}
        preview={homePreview?.page === 'work' ? homePreview.doc : undefined}/>}
      {windowedCase && !showWork && !showAbout && <LegacyWorkPage language={language} go={go}/>}
      {showHome && <HomePage language={language} go={go} initialDocument={initialHome} previewDocument={homePreview?.doc}
        entrance={route === '/' && !homePreview && typeof window !== 'undefined' && locationRoute() === '/'}
        initialStackItem={typeof window !== 'undefined' ? window.history.state?.homeStackItem : undefined}/>}
      {showAbout && <AboutPage language={language} navigate={go}/>}
      {project ? visooPage ? <VisooEditorialPage project={project} language={language} go={go}/> :
        c15Page ? <C15EditorialPage project={project} language={language} go={go}/> :
        navosPage ? <NavosArtboardPage project={project} language={language} go={go}/> :
        mocaPage ? <MocaEditorialPage project={project} language={language} go={go}/> :
        qinliyPage ? <QinliyArtboardPage language={language}/> :
        <CaseStudy key={project.id} project={project} language={language} go={go} onLanguage={changeLanguage} windowSource={caseWindowSource.current}
        onClose={() => {
          const origin = window.history.state?.caseOrigin;
          if (origin === '/' || origin === '/cases' || origin === '/about') window.history.back();
          else void go('/cases');
        }}/> :
        showArchive ? <ArchivePage language={language}/> : null}
      {editorialPage && <CaseSiteFooter language={language} go={go}/>}
      {dialogMenu && <div className="reference-menu-glass" aria-hidden="true"/>}
      {sharedChrome && showWork && <div className="home-mobile-work-preferences" inert={menu}>
        <WorkViewButtons language={language} work={{ mode: workMode, onMode: changeWorkMode }}/>
      </div>}
    </div>
    {dialogMenu && <MenuCards route={route} language={language} go={go} onClose={() => setMenu(false)}
      mobileFooter={<PortfolioClock language={language}/>}/>}
  </div>;
}
