"use client";

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { contactEmail, contactHref, workLocation } from '@/lib/site-profile';
import { contactCopy, identityCopy, siteText } from '@/lib/site-content';
import type { Language } from '@/lib/project-translations';
import { HeaderMusic } from './header-music';
import { HomeStackGuide } from './home-stack-editorial';
import { behanceMarks, RecognitionBadge } from './recognition-badge';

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

export function PortfolioHeader({ route, language, go, menu, contact, onMenu, onContact, onLanguage, menuMusicHost }: {
  route: string; language: Language; go: Navigate; menu: boolean; contact: boolean; onMenu: () => void; onContact: () => void;
  onLanguage: (language: Language) => void; menuMusicHost?: HTMLElement | null;
}) {
  const zh = language === 'zh';
  const identity = identityCopy[language];
  const home = route === '/';
  return <header className={home ? 'reference-header reference-header--home' : 'reference-header'}>
    <a className="reference-identity" href="/" onClick={event => follow(event, '/', go)}>
      {home && <img className="reference-identity-avatar" src="/media/yuson-header-portrait.webp" width="32" height="32" alt=""/>}
      <span>{siteText(language, 'home.name', identity.name)}</span>
      {!home && <span>{siteText(language, 'home.role', identity.role)}</span>}
    </a>
    <a className="reference-mark" href="/" onClick={event => follow(event, '/', go)} aria-label={zh ? '首页' : 'Home'} aria-current={route === '/' ? 'page' : undefined}>
      <img src="/media/yuson-wordmark.png" width="408" height="144" alt=""/>
    </a>
    <nav className="reference-header-nav" aria-label={zh ? '网站导航' : 'Site navigation'}>
      {home && <div className="reference-home-language"><PortfolioLanguage language={language} onLanguage={onLanguage}/></div>}
      <button type="button" className="reference-menu-toggle" aria-haspopup="dialog" aria-expanded={menu} aria-controls="portfolio-menu" onClick={onMenu}>{zh ? '菜单' : 'Menu'}</button>
      <button type="button" aria-expanded={contact} aria-controls="portfolio-contact" onClick={onContact}>{zh ? '联系' : 'Contact'}</button>
    </nav>
    <div className="reference-header-tools">
      <div className="reference-header-readout">
        <PortfolioClock language={language}/>
        <PortfolioLanguage language={language} onLanguage={onLanguage}/>
      </div>
      <HeaderMusic language={language} menuHost={menuMusicHost}/>
      {home && <RecognitionBadge marks={behanceMarks} count={3} label={zh ? '产品设计精选' : 'Product Design'}
        description={zh ? 'Behance 产品设计精选，3 项' : 'Behance Product Design, 3 features'}/>}
    </div>
    {route === '/' && <HomeStackGuide locale={language}/>}
  </header>;
}

export function ContactPanel({ language, onClose }: { language: Language; onClose: () => void }) {
  const zh = language === 'zh';
  const copy = contactCopy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState<'ready' | 'copied' | 'failed'>('ready');
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      modal.close();
      document.body.style.overflow = before;
      previous?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (!closing) return;
    const modal = dialog.current;
    const duration = modal ? getComputedStyle(modal).getPropertyValue('--contact-duration').trim() : '';
    const durationInMs = (Number.parseFloat(duration) || 0) * (duration.endsWith('ms') ? 1 : 1000);
    const timer = window.setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : durationInMs);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  return <dialog id="portfolio-contact" className="reference-contact" ref={dialog} data-closing={closing || undefined} aria-labelledby="reference-contact-title"
    onCancel={event => { event.preventDefault(); setClosing(true); }} onClick={event => { if (event.target === event.currentTarget) setClosing(true); }}>
    <section className="reference-contact-panel">
      <div className="reference-contact-nav">
        <span id="reference-contact-title">{zh ? '联系' : 'Contact'}</span>
        <button type="button" className="reference-contact-close" onClick={() => setClosing(true)}>{zh ? '关闭' : 'Close'}</button>
      </div>
      <div className="reference-contact-body">
        <div className="reference-contact-details">
          <div className="reference-contact-identity">
            <img src="/media/yuson-header-portrait.webp" width={52} height={52} alt=""/>
            <div>
              <p className="reference-contact-name">{zh ? '永聪' : 'Yuson.'}</p>
              <p className="reference-contact-role">{identityCopy[language].role}</p>
            </div>
          </div>
          <p className="reference-contact-intro">{siteText(language, 'contact.intro', copy.intro)}</p>
          <div className="reference-contact-email">
            <span>{zh ? '电子邮箱' : 'Email'}</span>
            <a href={contactHref}>{contactEmail}</a>
            <button type="button" onClick={async () => {
              try { await navigator.clipboard.writeText(contactEmail); setCopyStatus('copied'); }
              catch { setCopyStatus('failed'); }
            }}>
              <span aria-live="polite">{{
                ready: zh ? '复制邮箱' : 'Copy email',
                copied: zh ? '已复制' : 'Copied',
                failed: zh ? '复制失败，点击重试' : 'Copy failed. Retry',
              }[copyStatus]}</span>
            </button>
          </div>
          <p className="reference-contact-location">{workLocation[language]}</p>
        </div>
        <figure className="reference-contact-wechat">
          <span>{zh ? '微信' : 'WeChat'}</span>
          <div className="reference-contact-qr">
            <img src="/yuson-wechat.jpg" width={888} height={1131} alt={zh ? '永聪的微信二维码' : 'YUSON’s WeChat QR code'}/>
          </div>
          <figcaption>{zh ? '扫码添加' : 'Scan to connect'}</figcaption>
        </figure>
      </div>
    </section>
  </dialog>;
}
