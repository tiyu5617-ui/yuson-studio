"use client";

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { contactEmail, contactHref, socialProfiles, workLocation } from '@/lib/site-profile';
import { follow, type Navigate } from './reference-chrome';
import './case-site-footer.css';

export function CaseSiteFooter({ language, go }: { language: Language; go?: Navigate }) {
  const zh = language === 'zh';
  const qr = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'copied' | 'failed'>();
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(undefined), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);
  const pages = [
    { path: '/', label: zh ? '首页' : 'Home' },
    { path: '/cases', label: zh ? '作品' : 'Work' },
    { path: '/archive', label: zh ? '归档' : 'Archive' },
    { path: '/about', label: zh ? '关于' : 'About' },
  ];
  const [user, domain] = contactEmail.split('@');
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return <footer id="contact" className="case-site-footer" aria-label={zh ? '网站页脚' : 'Site footer'}>
    <a className="case-site-footer-email" href={contactHref} aria-label={contactEmail}>
      <span>{user}</span><span>@{domain}</span>
    </a>
    <div className="case-site-footer-links">
      <nav aria-label={zh ? '网站导航' : 'Site navigation'}>
        {pages.map(({ path, label }) => <a key={path} href={withBasePath(path)}
          onClick={go ? event => follow(event, path, go) : undefined}>{label}</a>)}
      </nav>
      <div>
        <a href={socialProfiles.behance ?? 'https://www.behance.net/yuanyongcong'} target="_blank" rel="noreferrer">
          Behance<ArrowUpRight aria-hidden="true"/>
        </a>
        {socialProfiles.xiaohongshu && <a href={socialProfiles.xiaohongshu} target="_blank" rel="noreferrer">
          {zh ? '小红书' : 'RedNote'}<ArrowUpRight aria-hidden="true"/>
        </a>}
        <button type="button" aria-haspopup="dialog" onClick={() => qr.current?.showModal()}>
          {zh ? '微信' : 'WeChat'}
        </button>
      </div>
      <div>
        <a href={contactHref}>{zh ? '发送邮件' : 'Email me'}<ArrowUpRight aria-hidden="true"/></a>
        <button type="button" onClick={copyEmail} aria-live="polite">
          {status === 'copied' ? (zh ? '已复制' : 'Copied') : status === 'failed' ?
            (zh ? '请手动复制' : 'Copy manually') : (zh ? '复制邮箱' : 'Copy email')}
        </button>
      </div>
    </div>
    <div className="case-site-footer-meta">
      <span>{workLocation[language]}</span><span>© 2026 YUSON</span>
    </div>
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
