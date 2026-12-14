'use client';

import { useEffect, useId, useRef, useSyncExternalStore, type MouseEvent } from 'react';
import { QrCode, X } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import { socialProfiles } from '@/lib/site-profile';
import { playThemeBreath, stopThemeBreath } from '@/lib/home-theme-breath';
import type { Language } from '@/lib/project-translations';
import type { Navigate } from './reference-chrome';
import type { WorkMode } from './work-editorial';

const themes = ['gradient', 'white', 'black'] as const;
export type HomeTheme = (typeof themes)[number];
const themeKey = 'yuson-home-theme';
export const mobileNavigationQuery = '(max-width: 760px), (max-width: 980px) and (max-height: 480px) and (pointer: coarse)';

function readTheme(): HomeTheme {
  const root = document.documentElement;
  const current = themes.find(theme => theme === root.dataset.homeTheme);
  if (current) return current;
  const hour = new Date().getHours();
  return root.dataset.homeTheme = hour < 6 || hour >= 18 ? 'black' : hour < 12 ? 'white' : 'gradient';
}

function selectTheme(theme: HomeTheme, trigger: HTMLElement, mobile: boolean) {
  const previous = readTheme();
  const stage = trigger.closest<HTMLElement>('.reference-stage');
  if (stage && mobile && theme !== previous) playThemeBreath(stage, previous, theme);
  document.documentElement.dataset.homeTheme = theme;
  try { localStorage.setItem(themeKey, theme); }
  catch { /* The selection still applies in the current page. */ }
  window.dispatchEvent(new Event(themeKey));
}

function subscribeTheme(listener: () => void) {
  window.addEventListener(themeKey, listener);
  return () => {
    window.removeEventListener(themeKey, listener);
  };
}

export function useHomeTheme() {
  return useSyncExternalStore(subscribeTheme, readTheme, () => 'gradient' as const);
}

const links = [
  ['/', '首页', 'Home'],
  ['/cases', '作品', 'Work', 'Works'],
  ['/archive', '记录', 'Archive', 'Journal'],
  ['/about', '关于', 'About'],
] as const;

const themeLabels = {
  zh: ['渐变背景', '白色背景', '黑色背景'],
  en: ['Gradient background', 'White background', 'Black background'],
} as const;

type WorkViews = { mode: WorkMode; onMode: (mode: WorkMode) => void };

function HomePreferences({ language, theme, onLanguage, mobile, showTheme = true }: {
  language: Language; theme: HomeTheme; onLanguage: (value: Language) => void;
  mobile?: boolean; showTheme?: boolean;
}) {
  const zh = language === 'zh';
  return <div className={mobile ? 'home-mobile-preferences' : 'home-v5-preferences'}
    data-combined={mobile && showTheme || undefined}>
    {showTheme && <div className="home-v5-swatches" role="group" aria-label={zh ? '页面背景' : 'Page background'}>
      {mobile && <span className="home-mobile-theme-label">{zh ? '切换背景' : 'Theme'}</span>}
      {themes.map((choice, index) => <button key={choice} type="button" data-swatch={choice}
        aria-label={themeLabels[language][index]} title={themeLabels[language][index]}
        aria-pressed={theme === choice} onClick={event => selectTheme(choice, event.currentTarget, Boolean(mobile))}><span/></button>)}
    </div>}
    {mobile ? <button type="button" className="home-mobile-language-toggle" onClick={() => onLanguage(zh ? 'en' : 'zh')}
      aria-label={zh ? '切换至英文' : 'Switch to Chinese'}>
      {showTheme ? (zh ? 'EN' : '中文') : (zh ? '中文 / English' : 'English / 中文')}
    </button> : <div className="home-v5-language" role="group" aria-label={zh ? '语言' : 'Language'}>
      <button type="button" lang="zh-CN" aria-pressed={zh} onClick={() => onLanguage('zh')}>中文</button>
      <span aria-hidden="true">/</span>
      <button type="button" lang="en" aria-label="English" aria-pressed={!zh} onClick={() => onLanguage('en')}>EN</button>
    </div>}
  </div>;
}

export function WorkViewButtons({ language, work, afterSelect }: {
  language: Language; work: WorkViews; afterSelect?: () => void;
}) {
  const zh = language === 'zh';
  return <div className="home-v5-work-views" role="group" aria-label={zh ? '作品浏览方式' : 'Work view'}>
    {(['gallery', 'list'] as const).map((mode, index) => <button key={mode} type="button" data-work-view={mode}
      aria-pressed={work.mode === mode} onClick={() => { work.onMode(mode); afterSelect?.(); }}>
      {zh ? ['图集', '列表'][index] : ['Gallery', 'List'][index]}
    </button>)}
  </div>;
}

function MobileSocials({ language }: { language: Language }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zh = language === 'zh';
  const xiaohongshu = <svg viewBox="0 0 40 24" aria-hidden="true"><rect width="40" height="24" rx="8" fill="currentColor"/>
    <text x="20" y="16" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mobile-menu-logo-cutout)">小红书</text></svg>;
  const behance = <svg viewBox="0 0 36 30" fill="currentColor" aria-hidden="true">
    <path d="M2 5h10c4 0 7 2 7 5.4 0 2-1 3.6-3.1 4.5 2.8.8 4.2 2.6 4.2 5 0 4-3.1 6.1-7.7 6.1H2zm4.7 4v4.4h4.9c2 0 3-.8 3-2.3 0-1.4-1-2.1-3-2.1zm0 8.3V22h5.7c2.2 0 3.2-.8 3.2-2.4s-1-2.3-3.2-2.3zM23 7h10v2.2H23zM28 11c5.2 0 8 3.8 7.5 9H24.6c.3 2.2 1.6 3.5 3.7 3.5 1.7 0 2.8-.8 3.4-2.1h3.6c-1 3.3-3.5 5-7 5-4.9 0-7.9-3.1-7.9-7.7 0-4.3 3.1-7.7 7.6-7.7zm-3.3 6h7c-.4-1.9-1.6-3-3.5-3s-3.2 1.1-3.5 3z"/>
  </svg>;
  return <div className="home-mobile-socials">
    {socialProfiles.xiaohongshu ? <a href={socialProfiles.xiaohongshu} target="_blank" rel="noreferrer" aria-label="小红书">{xiaohongshu}</a> :
      <button type="button" disabled aria-label={zh ? '小红书链接待配置' : 'Xiaohongshu link not configured'}>{xiaohongshu}</button>}
    <button type="button" aria-label={zh ? '微信二维码' : 'WeChat QR code'} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><QrCode aria-hidden="true"/></button>
    {socialProfiles.behance ? <a href={socialProfiles.behance} target="_blank" rel="noreferrer" aria-label="Behance">{behance}</a> :
      <button type="button" disabled aria-label={zh ? 'Behance 链接待配置' : 'Behance link not configured'}>{behance}</button>}
    <dialog ref={dialog} className="home-mobile-wechat" aria-label={zh ? '微信二维码' : 'WeChat QR code'}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <button type="button" aria-label={zh ? '关闭二维码' : 'Close QR code'} onClick={() => dialog.current?.close()}><X aria-hidden="true"/></button>
        <img src={withBasePath('/media/yuson-wechat-qr.png')} width={176} height={176} loading="lazy" alt={zh ? '微信二维码' : 'WeChat QR code'}/>
      </div>
    </dialog>
  </div>;
}

export function HomeV5Navigation({ route, language, theme, open, onOpen, onLanguage, go, work, casePage }: {
  route: string;
  language: Language; theme: HomeTheme; open: boolean; onOpen: (value: boolean) => void;
  onLanguage: (language: Language) => void; go: Navigate;
  work?: WorkViews; casePage?: boolean;
}) {
  const panelId = useId();
  const navigation = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const zh = language === 'zh';

  useEffect(() => {
    const stage = navigation.current?.closest<HTMLElement>('.reference-stage');
    return () => { if (stage) stopThemeBreath(stage); };
  }, [route]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) onOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      onOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    const keepFocusInMenu = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !matchMedia(mobileNavigationQuery).matches || document.querySelector('dialog[open]')) return;
      const items = [...(navigation.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])]
        .filter(element => element.getClientRects().length);
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (index !== -1 && (event.shiftKey ? index > 0 : index < items.length - 1)) return;
      event.preventDefault();
      (event.shiftKey ? items.at(-1) : items[0])?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    document.addEventListener('keydown', keepFocusInMenu);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('keydown', keepFocusInMenu);
    };
  }, [open, onOpen]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onOpen(false);
    go(path, event.currentTarget, event.detail ? { x: event.clientX, y: event.clientY } : undefined);
  }

  return <nav ref={navigation} className="home-v5-navigation" data-open={open || undefined}
    aria-label={zh ? '网站导航' : 'Site navigation'}>
    <div className="home-v5-capsule">
      <button ref={toggle} type="button" className="home-v5-menu-toggle" aria-controls={panelId}
        aria-label={open ? (zh ? '关闭菜单' : 'Close menu') : (zh ? '打开菜单' : 'Open menu')}
        aria-expanded={open} onClick={() => onOpen(!open)}>
        <span className="home-v5-menu-icon" aria-hidden="true"/>
        <span className="home-v5-menu-label">{open ? 'Close' : 'Menu'}</span>
        <span className="home-mobile-menu-label reference-visually-hidden">
          {open ? (zh ? '关闭菜单' : 'Close menu') : (zh ? '打开菜单' : 'Open menu')}
        </span>
      </button>
      {!casePage && <HomePreferences language={language} theme={theme} onLanguage={onLanguage}/>}
    </div>
    <div className="home-v5-menu" id={panelId} inert={!open}
      onClick={event => { if (event.target === event.currentTarget) { onOpen(false); toggle.current?.focus(); } }}>
      <div className="home-v5-menu-inner">
        {links.map(([path, chinese, english, mobileEnglish]) => <a key={path} href={withBasePath(path)} aria-current={route === path ? 'page' : undefined}
          onClick={event => navigate(event, path)}>{zh ? chinese : mobileEnglish ? <>
            <span className="home-desktop-route-label">{english}</span><span className="home-mobile-route-label">{mobileEnglish}</span>
          </> : english}</a>)}
        {work && <WorkViewButtons language={language} work={work} afterSelect={() => {
          onOpen(false);
          toggle.current?.focus({ preventScroll: true });
        }}/>}
      </div>
      <HomePreferences language={language} theme={theme} onLanguage={onLanguage} mobile showTheme={!casePage}/>
      <MobileSocials language={language}/>
    </div>
  </nav>;
}
