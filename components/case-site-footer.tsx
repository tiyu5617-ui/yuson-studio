"use client";

import { useRef } from 'react';
import { Archive, AtSign, LayoutGrid, Mail, QrCode, UserRound } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { contactHref, socialProfiles, workLocation } from '@/lib/site-profile';
import { follow, type Navigate } from './reference-chrome';
import './case-site-footer.css';

export function CaseSiteFooter({ language, go }: { language: Language; go?: Navigate }) {
  const zh = language === 'zh';
  const qr = useRef<HTMLDialogElement>(null);
  const pages = [
    { path: '/cases', label: zh ? '作品' : 'Work', Icon: LayoutGrid },
    { path: '/archive', label: zh ? '归档' : 'Archive', Icon: Archive },
    { path: '/about', label: zh ? '关于' : 'About', Icon: UserRound },
  ] as const;

  return <footer className="case-site-footer" aria-label={zh ? '网站页脚' : 'Site footer'}>
    <nav className="case-site-footer-links" aria-label={zh ? '网站导航与联系' : 'Site navigation and contact'}>
      {pages.map(({ path, label, Icon }) => <a key={path} href={withBasePath(path)}
        onClick={go ? event => follow(event, path, go) : undefined}>
        <Icon aria-hidden="true"/><span>{label}</span>
      </a>)}
      {socialProfiles.behance && <a href={socialProfiles.behance} target="_blank" rel="noreferrer">
        <AtSign aria-hidden="true"/><span>Behance</span>
      </a>}
      {socialProfiles.xiaohongshu && <a href={socialProfiles.xiaohongshu} target="_blank" rel="noreferrer">
        <AtSign aria-hidden="true"/><span>{zh ? '小红书' : 'RedNote'}</span>
      </a>}
      <a href={contactHref}><Mail aria-hidden="true"/><span>{zh ? '邮箱' : 'Email'}</span></a>
      <button type="button" aria-haspopup="dialog" onClick={() => qr.current?.showModal()}>
        <QrCode aria-hidden="true"/><span>{zh ? '微信' : 'WeChat'}</span>
      </button>
    </nav>
    <p className="case-site-footer-intro">
      <span>{zh ? <>这里是永聪的个人作品集，<span className="case-site-footer-intro-break">收录工业设计项目、过程片段和视觉记录。</span></>
        : 'Yuson’s portfolio brings together industrial design projects, work in progress and visual notes.'}</span>
      <span>{zh ? '我关注形态、材料与日常使用。' : 'My work focuses on form, materials and everyday use.'}</span>
    </p>
    <a className="case-site-footer-mark" href={withBasePath('/')}
      onClick={go ? event => follow(event, '/', go) : undefined} aria-label={zh ? 'YUSON 首页' : 'YUSON home'}>
      <img src={withBasePath('/media/yuson-brand-mark.png')} alt="" width={531} height={402}/>
    </a>
    <p className="case-site-footer-meta">
      <span>{workLocation[language]}</span><span>© 2026 YUSON</span>
    </p>
    <dialog ref={qr} className="case-site-footer-qr" aria-label={zh ? '微信二维码' : 'WeChat QR code'}
      onCancel={event => event.stopPropagation()}
      onClick={event => { if (event.target === event.currentTarget) qr.current?.close(); }}>
      <form method="dialog">
        <button type="submit" aria-label={zh ? '关闭' : 'Close'}>×</button>
        <img src={withBasePath('/media/yuson-wechat-qr.png')} width={176} height={176}
          loading="lazy" alt={zh ? 'YUSON 的微信二维码' : 'YUSON’s WeChat QR code'}/>
      </form>
    </dialog>
  </footer>;
}
