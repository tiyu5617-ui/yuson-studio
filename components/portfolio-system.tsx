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
import { useCaseReveal } from './visoo-scroll-reveal';
import { CaseEdition } from '@/components/case-edition';
import { PixsoCasePage } from '@/components/pixso-case-page';
import { OrigoArtboardPage } from '@/components/origo-artboard-page';
import { caseEditions } from '@/lib/remaining-case-editions';
import { AboutPage } from '@/components/about-page';
import { usePageScroll } from '@/components/use-page-scroll';
import { projectRoute } from '@/lib/reference-interactions';
import { stripBasePath, withBasePath } from '@/lib/base-path';
import { desktopBoard, mobileBoard } from './visoo-artboards';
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
import './final-editorial.css';
import './case-typography.css';
import './portfolio-v11.css';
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
    delete root.dataset.projectDockMotion;
}

function caseHeroSource(id: string) {
    if (window.matchMedia('(min-width: 1000px)').matches) {
        if (id === 'mova-fresh-20') return '/projects/mova-display/pixso/83-64.webp';
        if (id === 'carebene') return '/projects/carebene/pixso/88-493-hd.webp';
        if (id === 'hyperpet') return '/projects/hyperpet/pixso/104-70.webp';
    }
    if (id === 'origo') return '/projects/origo/pixso/63-1' + (window.matchMedia('(max-width: 820px)').matches ? '-mobile' : '') + '-hd.webp';
    if (Object.hasOwn(caseEditions, id)) return caseEditions[id].hero.src;
    const mobile = window.matchMedia('(max-width: 760px)').matches;
    switch (id) {
        case 'visoo': {
            const hero = (mobile ? mobileBoard : desktopBoard).layers.find(layer => layer.kind === 'image' && layer.at[1] < 0);
            return hero?.kind === 'image' ? '/projects/visoo/pixso-layout/' + hero.asset : undefined;
        }
        case 'eufy-c15': return '/projects/c15/pixso/' + (mobile ? 'hero-mobile.webp' : 'hero-side.webp');
        case 'navos-fx20': return '/projects/navos-fx20/pixso-editorial/assets/' + (mobile ? 'mobile-hero.webp' : 'desktop-hero-hd.webp');
        case 'moca': return '/projects/moca/pixso/workstation.webp';
        case 'qinliy': return '/projects/qinliy/hero-pixso.webp';
    }
}

function readyCaseHero() {
    const hero = [...document.querySelectorAll<HTMLImageElement>(
        'main img[data-route-hero], main img[fetchpriority="high"]',
    )].find(image => {
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    });
    if (!hero || hero.complete || typeof hero.decode !== 'function') return;
    let deadline = 0;
    return Promise.race([
        hero.decode().catch(() => {}),
        new Promise<void>(resolve => { deadline = window.setTimeout(resolve, 100); }),
    ]).finally(() => window.clearTimeout(deadline));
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
    const warmedHero = useRef<string | null>(null);
    const heroIntent = useRef(0);
    const caseWindowSource = useRef<DOMRect | null>(null);
    const navigationRef = useRef<((path: string, source?: HTMLElement | null, origin?: ClickOrigin, history?: 'pop') => void) | null>(null);
    const t = labels[language], project = projects.find(item => route === `/project/${item.id}`);
    const visooPage = project?.id === 'visoo';
    const c15Page = project?.id === 'eufy-c15';
    const navosPage = project?.id === 'navos-fx20';
    const mocaPage = project?.id === 'moca';
    const qinliyPage = project?.id === 'qinliy';
    const editionPage = Boolean(project && Object.hasOwn(caseEditions, project.id));
    const editorialPage = visooPage || c15Page || navosPage || mocaPage || qinliyPage || editionPage;
    useCaseReveal(editorialPage ? project?.id : undefined, language);
    const windowedCase = Boolean(project && !editorialPage);
    const caseOrigin = windowedCase && typeof window !== 'undefined' ? window.history.state?.caseOrigin : undefined;
    const showAbout = route === '/about' || caseOrigin === '/about';
    const showHome = !project && route !== '/archive' && route !== '/cases' && !showAbout;
    const showWork = route === '/cases' || caseOrigin === '/cases';
    const showArchive = route === '/archive';
    const sharedChrome = showHome || showWork || showArchive || showAbout || editorialPage;
    const homeTheme = useHomeTheme();
    const dialogMenu = menu && !sharedChrome;
    useEffect(() => () => window.clearTimeout(heroIntent.current), [route]);

    function warmCaseLink(target: EventTarget | null, delay: number) {
        if (!(target instanceof Element)) return;
        const link = target.closest<HTMLAnchorElement>('a[href]');
        if (!link || link.origin !== window.location.origin) return;
        const id = /^\/project\/([\w-]+)$/.exec(projectRoute(stripBasePath(link.pathname)))?.[1];
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
        if (!id || connection?.saveData) return;
        const src = withBasePath(caseHeroSource(id));
        if (!src || warmedHero.current === src) return;
        window.clearTimeout(heroIntent.current);
        heroIntent.current = window.setTimeout(() => {
            if (!link.isConnected || (delay > 0 && !link.matches(':hover'))) return;
            warmedHero.current = src;
            const image = new Image();
            image.fetchPriority = 'low';
            image.onerror = () => { if (warmedHero.current === src) warmedHero.current = null; };
            image.src = src;
        }, delay);
    }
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
        const opensWindow = Boolean(destination && !Object.hasOwn(caseEditions, destination.id)
            && !['visoo', 'eufy-c15', 'navos-fx20', 'moca', 'qinliy'].includes(destination.id));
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
            : history === 'pop' || path === '/' || (path === '/cases' && from.startsWith('/project/')) ? positions.current.get(path) ?? 0 : 0;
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
                const target = returnTarget ?? document.querySelector<HTMLElement>('main h1');
                if (target && !returnTarget && !target.hasAttribute('tabindex')) target.tabIndex = -1;
                target?.focus({ preventScroll: true });
            }
        };

        const doc = document as TransitionDocument;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (opensWindow || windowedCase || !doc.startViewTransition || reduced.matches) {
            commit();
            pendingPath.current = null;
            return;
        }
        root.dataset.routeMotion = fromProjectPanel ? 'project-panel-enter'
            : destination || project ? 'case-fade'
            : path === '/' ? 'editorial-return' : 'editorial-enter';
        if (!fromProjectPanel && project && destination) root.dataset.projectDockMotion = 'keep';

        const tx = doc.startViewTransition(() => {
            commit();
            if (currentEpoch === epoch.current && destination) return readyCaseHero();
        });
        transition.current = tx;
        void tx.ready.catch(() => {});
        const onResize = () => tx.skipTransition();
        const onPreference = () => { if (reduced.matches) tx.skipTransition(); };
        window.addEventListener('resize', onResize, { once: true });
        reduced.addEventListener('change', onPreference);
        try { await tx.finished; }
        catch { /* A newer navigation can cancel the running transition. */ }
        finally {
            window.removeEventListener('resize', onResize);
            reduced.removeEventListener('change', onPreference);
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
      onPointerOver={event => { if (event.pointerType === 'mouse') warmCaseLink(event.target, 90); }}
      onFocus={event => { if (event.target.matches(':focus-visible')) warmCaseLink(event.target, 0); }}
      data-case-theme={project ? homeTheme : undefined}
      data-visoo-editorial={editorialPage || undefined}
      data-work-editorial={showWork || undefined} data-archive-editorial={showArchive || undefined} data-about-editorial={showAbout || undefined}>
      <a className="skip-link" href="#main">{t.skip}</a>
      <PortfolioHeader route={showAbout ? '/about' : windowedCase || editorialPage ? '/cases' : route} language={language} go={go} menu={menu} onMenu={() => setMenu(true)}
        onLanguage={changeLanguage}
        home={sharedChrome ? { theme: homeTheme, onOpen: setMenu, casePage: editorialPage,
          work: showWork ? { mode: workMode, onMode: changeWorkMode } : undefined } : undefined}/>
      {sharedChrome && showWork && <div className="gallery-switch" inert={menu}>
        <WorkViewButtons language={language} work={{ mode: workMode, onMode: changeWorkMode }}/>
      </div>}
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
        project.id === 'origo' ? <OrigoArtboardPage language={language}/> :
        project.id === 'mova-fresh-20' || project.id === 'carebene' || project.id === 'hyperpet'
          ? <PixsoCasePage id={project.id} language={language}/> :
        editionPage ? <CaseEdition id={project.id} language={language}/> :
        <CaseStudy key={project.id} project={project} language={language} go={go} onLanguage={changeLanguage} windowSource={caseWindowSource.current}
        onClose={() => {
          const origin = window.history.state?.caseOrigin;
          if (origin === '/' || origin === '/cases' || origin === '/about') window.history.back();
          else void go('/cases');
        }}/> :
        showArchive ? <ArchivePage language={language}/> : null}

      {dialogMenu && <div className="reference-menu-glass" aria-hidden="true"/>}
      {sharedChrome && !showHome && <CaseSiteFooter projectId={project?.id} language={language} go={go}/>}
    </div>
    {dialogMenu && <MenuCards route={route} language={language} go={go} onClose={() => setMenu(false)}
      mobileFooter={<PortfolioClock language={language}/>}/>}
  </div>;
}
