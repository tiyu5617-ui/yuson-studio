"use client";
import { useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { withBasePath } from '@/lib/base-path';
import { identityCopy, siteText } from '@/lib/site-content';
import type { Language } from '@/lib/project-translations';
import { RecognitionCarousel } from './about-recognition';
import { HomeV5Navigation, type HomeTheme } from './home-v5-navigation';
import type { WorkMode } from './work-editorial';

export type ClickOrigin = { x: number; y: number };
export type Navigate = (path: string, source?: HTMLElement | null, origin?: ClickOrigin) => void;
export function follow(event: MouseEvent<HTMLAnchorElement>, path: string, go: Navigate, source?: HTMLElement | null) {
  if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
  event.preventDefault();
  go(path, source, event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined);
}

const localMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

export function PortfolioClock({ language }: { language: Language }) {
  const [local, setLocal] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setLocal(localMinutes());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const time = local === null ? '' : `${String(Math.floor(local / 60)).padStart(2, '0')}:${String(local % 60).padStart(2, '0')}`;
  return <div className="reference-time-label">
    <span>{language === 'zh' ? '本地时间' : 'Local Time'}</span>
    <time dateTime={time || undefined}>{time || '––:––'}</time>
  </div>;
}

export function PortfolioLanguage({ language, onLanguage }: { language: Language; onLanguage: (language: Language) => void }) {
  const zh = language === 'zh';
  return <div className="reference-language" role="group" aria-label={zh ? '语言' : 'Language'}>
    <button type="button" lang="zh-CN" aria-label="中文" aria-pressed={zh} onClick={() => onLanguage('zh')}>中文</button>
    <button type="button" lang="en" aria-label="English" aria-pressed={!zh} onClick={() => onLanguage('en')}>EN</button>
  </div>;
}

type ActionProps = {
  language: Language;
  menu: boolean;
  onMenu: () => void;
};

function PortfolioActions({ language, menu, onMenu, placement }: ActionProps & {
  placement?: Pick<CSSProperties, 'left' | 'top' | 'color'>;
}) {
  const zh = language === 'zh';
  return <nav className={placement ? 'reference-header-nav reference-overlay-nav' : 'reference-header-nav'}
    aria-label={zh ? '网站导航' : 'Site navigation'} style={placement}>
    <button type="button" className="reference-menu-toggle studio-pill" aria-haspopup="dialog" aria-expanded={menu}
      aria-controls="portfolio-menu" onClick={onMenu}>{placement && menu ? (zh ? '关闭' : 'Close') : (zh ? '菜单' : 'Menu')}</button>
  </nav>;
}

export function DesktopOverlayActions(props: ActionProps) {
  const [placement, setPlacement] = useState<Pick<CSSProperties, 'left' | 'top' | 'color'>>();
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>('.reference-stage > .reference-header > .reference-header-nav');
    if (!header) return;
    const align = () => {
      const { left, top } = header.getBoundingClientRect();
      setPlacement({ left, top, color: getComputedStyle(header).color });
    };
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, []);

  return placement && <PortfolioActions {...props} placement={placement}/>;
}

export function PortfolioHeader({ route, language, go, menu, onMenu, onLanguage, home }: {
  route: string; language: Language; go: Navigate; menu: boolean; onMenu: () => void;
  onLanguage: (language: Language) => void;
  home?: { theme: HomeTheme; onOpen: (open: boolean) => void; casePage?: boolean;
    work?: { mode: WorkMode; onMode: (mode: WorkMode) => void } };
}) {
  const zh = language === 'zh';
  const identity = identityCopy[language];
  return <header className={home ? 'reference-header home-v5-header' : 'reference-header'}>
    {!home && <a className="reference-identity" href="/" onClick={event => follow(event, '/', go)}>
      <img className="reference-identity-avatar" src="/media/yuson-header-portrait.webp" width="32" height="32" alt=""/>
      <span>{siteText(language, 'home.name', identity.name)}</span>
      <span className="reference-identity-role">{siteText(language, 'home.role', identity.role)}</span>
    </a>}
    <a className={home ? 'home-v5-mark' : 'reference-mark'} href={withBasePath('/')}
      onClick={event => follow(event, '/', go)} aria-label={zh ? '首页' : 'Home'} aria-current={route === '/' ? 'page' : undefined}>
      <img src={withBasePath('/media/yuson-brand-mark.png')} width="531" height="402" alt=""/>
    </a>
    {home ? <HomeV5Navigation key={home.casePage?"case":"site"} casePage={home.casePage} route={route} language={language} theme={home.theme} open={menu}
      onOpen={home.onOpen} onLanguage={onLanguage} go={go} work={home.work}/> :
      <PortfolioActions language={language} menu={menu} onMenu={onMenu}/>}
    <div className="reference-header-tools">
      <PortfolioClock language={language}/>
      <PortfolioLanguage language={language} onLanguage={onLanguage}/>
    </div>
    {home && !home.work && !home.casePage && route !== '/archive' && route !== '/about' && <RecognitionCarousel language={language} placement="home"/>}
  </header>;
}
