"use client";

import { useRef } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { contactHref, socialProfiles } from '@/lib/site-profile';
import { follow, type Navigate } from './reference-chrome';
import './case-site-footer.css';

export function CaseSiteFooter({ language, go }: { language: Language; go?: Navigate }) {
  const zh = language === 'zh';
  const qr = useRef<HTMLDialogElement>(null);

  return <footer className="case-site-footer" aria-label={zh ? '网站页脚' : 'Site footer'}>
    <nav aria-label={zh ? '社交与联系' : 'Social and contact'}>
      {socialProfiles.behance && <a href={socialProfiles.behance} target="_blank" rel="noreferrer">Behance</a>}
      {socialProfiles.xiaohongshu && <a href={socialProfiles.xiaohongshu} target="_blank" rel="noreferrer">
        {zh ? '小红书' : 'RedNote'}
      </a>}
      <a href={contactHref}>{zh ? '邮箱' : 'Email'}</a>
      <button type="button" aria-haspopup="dialog" onClick={() => qr.current?.showModal()}>{zh ? '微信' : 'WeChat'}</button>
    </nav>
    <p>© 2026 YUSON</p>
    <a className="case-site-footer-mark" href={withBasePath('/')}
      onClick={go ? event => follow(event, '/', go) : undefined} aria-label={zh ? 'YUSON 首页' : 'YUSON home'}>
      <img src={withBasePath('/media/yuson-wordmark.png')} alt="" width={96} height={56}/>
    </a>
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
