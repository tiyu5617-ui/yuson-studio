"use client";

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { contactEmail, contactHref, socialProfiles, workLocation } from '@/lib/site-profile';
import { workGalleryStart } from '@/lib/work-gallery-layout';
import { follow, type Navigate } from './reference-chrome';
import './case-site-footer.css';

const cases = workGalleryStart.sections.find(section => section.id === 'work-covers')!.items
  .filter(item => item.projectId);

export function CaseSiteFooter({ language, projectId, go }: { language: Language; projectId?: string; go?: Navigate }) {
  const index = Math.max(0, cases.findIndex(item => item.projectId === projectId));
  const zh = language === 'zh';
  const qr = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'copied' | 'failed'>();
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(undefined), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  const openContact = () => qr.current?.showModal();
  return <footer id="contact" className="case-site-footer" aria-label={zh ? '网站页脚' : 'Site footer'}>
    <div className="footer-details">
      <a href={contactHref}>{contactEmail}</a>
      <a href={socialProfiles.behance ?? 'https://www.behance.net/yuanyongcong'} target="_blank" rel="noreferrer">Behance</a>
      <button type="button" aria-haspopup="dialog" onClick={openContact}>{zh ? '微信' : 'WeChat'}</button>
      <span>{workLocation[language]}</span>
    </div>
    <button className="footer-talk" type="button" aria-haspopup="dialog" onClick={openContact}>
      <span lang="en">LET'S TALK</span>
    </button>
    {[-1, 1].map(step => {
      const item = cases[(index + step + cases.length) % cases.length];
      const path = '/project/' + item.projectId;
      const previous = step < 0;
      const label = item.projectId === 'eufy-c15' ? 'eufy c15' : item.name;
      return <a key={step} className={previous ? 'footer-case footer-prev' : 'footer-case footer-next'}
        href={withBasePath(path)} rel={previous ? 'prev' : 'next'}
        onClick={go ? event => follow(event, path, go, event.currentTarget) : undefined}>
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" aria-hidden="true">
          <path d={previous ? 'M93 93 9 9M78 9H9V78' : 'M7 93 91 9M22 9H91V78'}/>
        </svg>
        <span>{label}</span>
      </a>;
    })}
    <small>© 2026 YUSON</small>
    <dialog ref={qr} className="footer-contact" aria-label={zh ? '联系方式' : 'Contact'}
      onCancel={event => event.stopPropagation()}
      onClick={event => { if (event.target === event.currentTarget) qr.current?.close(); }}>
      <form method="dialog">
        <button className="footer-close" type="submit" aria-label={zh ? '关闭' : 'Close'}><X size={20} strokeWidth={1.5}/></button>
        <img src={withBasePath('/media/yuson-wechat-qr.png')} width={176} height={176}
          loading="lazy" alt={zh ? 'YUSON 的微信二维码' : 'YUSON’s WeChat QR code'}/>
        <span>{zh ? '微信' : 'WeChat'}</span>
        <a href={contactHref}>{contactEmail}</a>
        <button type="button" onClick={copyEmail} aria-live="polite">
          {status === 'copied' ? (zh ? '已复制' : 'Copied') : status === 'failed' ?
            (zh ? '请手动复制' : 'Copy manually') : (zh ? '复制邮箱' : 'Copy email')}
        </button>
      </form>
    </dialog>
  </footer>;
}
