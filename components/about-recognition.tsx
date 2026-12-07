"use client";

import { useEffect, useId, useRef, useState } from 'react';
import { c15BehanceSource } from '@/lib/c15-original-copy';
import type { Language } from '@/lib/project-translations';
import { behanceMarks, RecognitionBadge, type RecognitionMark } from './recognition-badge';

type Localized = Record<Language, string>;
type Recognition = {
  id: string;
  name: Localized;
  label: Localized;
  marks: readonly RecognitionMark[];
  projects: readonly { name: string; credit: Localized; source: string }[];
};

const recognitions: readonly Recognition[] = [
  {
    id: 'if',
    name: { en: 'iF Design Award', zh: 'iF 设计奖' },
    label: { en: 'iF Design Award', zh: 'iF 设计奖' },
    // The iF brand mark identifies the program. A winner mark belongs to a verified entry.
    marks: [{ src: '/media/if-design-mark.png', width: 275, height: 275 }],
    projects: [],
  },
  {
    id: 'awe',
    name: { en: 'AWE Award', zh: '艾普兰奖' },
    label: { en: 'AWE Award', zh: '艾普兰奖' },
    marks: [{ src: '/media/awe-award-mark.png', width: 229, height: 229 }],
    projects: [{
      name: 'MOVA Fresh 20 Vision',
      credit: { en: '2026 AWE Innovation Award · Product award', zh: '2026 艾普兰创新奖 · 产品获奖' },
      source: 'https://www.awe.com.cn/upload/files/2026/3/2317129319.pdf#page=7',
    }],
  },
  {
    id: 'behance',
    name: { en: 'Behance Product Design', zh: 'Behance 产品设计精选' },
    label: { en: 'Product Design', zh: '产品设计精选' },
    marks: behanceMarks,
    projects: [
      {
        name: 'VISOO',
        credit: { en: '2024 · Industrial Design feature', zh: '2024 · 工业设计精选' },
        source: 'https://www.behance.net/gallery/205512111/VISOO',
      },
      {
        name: 'Qinliy Cat Water Fountain',
        credit: { en: '2024 · Industrial Design feature', zh: '2024 · 工业设计精选' },
        source: 'https://www.behance.net/gallery/210865109/Qinliy-Cat-Water-Fountain',
      },
      {
        name: 'eufy C15',
        credit: { en: '2026 · Industrial Design feature', zh: '2026 · 工业设计精选' },
        source: c15BehanceSource,
      },
    ],
  },
];

export function RecognitionCarousel({ language, placement = 'about' }: { language: Language; placement?: 'about' | 'home' | 'header' }) {
  const [selected, setSelected] = useState(2);
  const widget = useRef<HTMLElement>(null);
  const details = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const zh = language === 'zh';
  const recognition = recognitions[selected];

  useEffect(() => {
    if (placement === 'about') return;
    const mobile = window.matchMedia('(max-width: 760px)');
    const closeWhenHidden = () => { if (mobile.matches !== (placement === 'home')) details.current?.close(); };
    mobile.addEventListener('change', closeWhenHidden);
    return () => mobile.removeEventListener('change', closeWhenHidden);
  }, [placement]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const element = widget.current;
      if (!element || details.current?.open || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const active = placement === 'about' ? element.closest('.about-overlay[open]:not([data-closing])') :
        element.getClientRects().length > 0 && !document.querySelector('dialog[open]');
      const hovered = placement === 'about' || window.matchMedia('(hover: hover)').matches;
      if (active && !element.matches(':focus-within') && !(hovered && element.matches(':hover'))) {
        setSelected(index => (index + 1) % recognitions.length);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [placement, selected]);

  const placementClass = {about: '', home: ' home-stack-recognition', header: ' reference-header-honors'}[placement];
  return <aside className={`about-recognition${placementClass}`} ref={widget}
    aria-label={zh ? '设计荣誉' : 'Design recognition'}>
    <RecognitionBadge marks={recognition.marks} count={recognition.projects.length || undefined} label={recognition.label[language]}
      details={<button className="about-recognition-trigger" type="button" aria-haspopup="dialog"
        aria-label={`${zh ? '查看详情' : 'Details'} · ${recognition.name[language]}`} onClick={() => details.current?.showModal()}>
        {zh ? '详情' : 'Details'}
      </button>}/>
    <div className="about-recognition-dots" role="group" aria-label={zh ? '切换荣誉' : 'Choose a recognition'}>
      {recognitions.map(({ id, name }, index) => <button key={id} type="button" aria-label={name[language]}
        aria-pressed={index === selected} onClick={() => setSelected(index)}/>)}
    </div>
    <dialog className="about-recognition-details" ref={details} aria-labelledby={titleId}
      onCancel={event => event.stopPropagation()}>
      <header>
        <h2 id={titleId}>{recognition.name[language]}</h2>
        <form method="dialog"><button type="submit">{zh ? '关闭' : 'Close'}</button></form>
      </header>
      {recognition.projects.length ? <ul>
        {recognition.projects.map(({ name, credit, source }) => <li key={source}>
          <a href={source} target="_blank" rel="noreferrer">{name}</a>
          <p>{credit[language]}</p>
        </li>)}
      </ul> : <>
        <p>{zh ? '获奖项目、年份与数量待官方记录核实。' : 'The awarded project, year and count are awaiting verification.'}</p>
        <a href="https://ifdesign.com/en/winner-ranking" target="_blank" rel="noreferrer">{zh ? 'iF 官方获奖档案' : 'Official iF winners directory'}</a>
      </>}
    </dialog>
  </aside>;
}
