'use client';

import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { desktopArtboards, type PixsoCaseId } from '@/lib/pixso-case-artboards';
import { CaseVideo } from './case-video';
import './pixso-case-mobile.css';

export type MobileCaseId = Exclude<PixsoCaseId, 'hyperpet'>;
type Row = { ids: string[] };
const row = (...ids: string[]): Row => ({ ids });

// The desktop reading order uses vertical position first and left-to-right for a horizontal pair.
const stories: Record<MobileCaseId, { intro: string[]; sections: { label: string; rows: Row[] }[] }> = {
  'mova-fresh-20': {
    intro: ['83:4','83:5','83:6','83:7','83:8','83:10','83:9','83:11','83:12'],
    sections: [
      { label: '产品影片与整机', rows: [row('85:17'),row('85:3'),row('85:4','85:5')] },
      { label: '使用场景与界面', rows: [row('85:10'),row('85:11'),row('85:13'),row('85:14')] },
      { label: '刷头、清洁和随身使用', rows: [row('85:18','85:19'),row('85:15'),row('85:21'),row('85:16')] },
      { label: '产品细节与包装', rows: [row('85:6','85:7'),row('85:8'),row('85:12'),row('85:20')] },
    ],
  },
  carebene: {
    intro: ['85:120','85:121','85:122','85:123','85:124','85:126','85:125','85:127','85:128'],
    sections: [
      { label: '折叠形态与功能样机', rows: [row('85:177','85:178'),row('85:169','85:170'),row('88:476')] },
      { label: '造型探索', rows: [row('88:479','88:481'),row('88:477','88:478'),row('92:1','88:482'),row('88:483')] },
      { label: '折叠演示与设计细节', rows: [row('88:489'),row('89:1'),row('88:497'),row('88:499'),row('104:82')] },
      { label: '试用与实拍', rows: [row('88:484','88:486'),row('88:494','88:496'),row('88:487')] },
      { label: '使用场景与项目回顾', rows: [row('104:5'),row('85:167'),row('85:168'),row('85:173'),row('88:488'),row('85:174')] },
    ],
  },
};

export const pixsoCaseFilms: Record<string, { file: string; label: [string, string] }> = {
  '85:17': { file: 'toothbrush-film.mp4', label: ['MOVA 产品影片', 'MOVA product film'] },
  '88:489': { file: 'rollator-film.mp4', label: ['Carebene 折叠演示', 'Carebene folding demonstration'] },
};
// This paragraph differs from the previously published desktop web copy. The mobile design follows the Pixso source.
const carebeneIntro = {
  zh: ['建立统一语言以增强智能意识','世界首款可以整车折叠并可直接放入飞机行李架的助行车，飞机出行时携带无需托运，同时也能非常轻松的折叠存放在家用小汽车的后备箱，方便使用者日常高频自驾出行使用。'],
  en: ['A shared design language for smarter mobility','The brief describes a rollator that folds as a complete unit for aircraft overhead storage and fits easily in a car trunk for everyday trips.'],
};

export function PixsoCaseMobile({ id, language }: { id: MobileCaseId; language: Language }) {
  const { layers } = desktopArtboards[id];
  const story = stories[id];
  const byId = new Map(layers.map(layer => [layer.id, layer]));
  const zh = language === 'zh';
  const render = (id: string, role?: 'title' | 'lead' | 'fact' | 'credit' | 'hero') => {
    const layer = byId.get(id);
    if (!layer) throw new Error('Missing mobile layer ' + id);
    const [, , w, h] = layer.rect;
    const ratio = { '--mobile-media-ratio': w / h } as CSSProperties;
    if (layer.kind === 'gradient') return <div className="pixso-mobile-gradient" data-mobile-layer={id} key={id} style={ratio}/>;
    if (layer.kind === 'image') {
      const film = pixsoCaseFilms[id];
      const source = id === '85:15' ? '/projects/mova-display/pixso/85-15-mobile.webp' : layer.src;
      return <figure className={'pixso-mobile-media' + (role === 'hero' ? ' pixso-mobile-hero' : '')}
        data-mobile-layer={id} key={id} style={ratio}>
        {film ? <CaseVideo src={withBasePath('/projects/pixso-editorial/' + film.file)} poster={withBasePath(layer.src)}
          zh={zh} label={film.label[zh ? 0 : 1]} suspended={false} autoPlay loop/> :
          <img src={withBasePath(source)} width={Math.round(w)} height={Math.round(h)}
            alt={layer.label[zh ? 0 : 1]} loading={role === 'hero' ? 'eager' : 'lazy'}
            fetchPriority={role === 'hero' ? 'high' : undefined} data-route-hero={role === 'hero' ? '' : undefined} decoding="async"/>}
      </figure>;
    }
    const Tag = role === 'title' ? 'h1' : 'div';
    const content = (id === '85:121' ? carebeneIntro : layer)[language];
    return <Tag className={'pixso-mobile-copy' + (role ? ' pixso-mobile-' + role : '')} data-mobile-layer={id} key={id}>
      {content.map((line, i) => line.trim() ? <span key={i}
        className={role === 'lead' && layer.styles[i]?.[1] === 'Bold' ? 'pixso-mobile-subheading' :
          role === 'fact' && layer.styles[i]?.[1] === 'Medium' ? 'pixso-mobile-fact-label' : undefined}>{line}</span>
        : !role && i > 0 && i < content.length - 1 ? <span key={i} className="pixso-mobile-break" aria-hidden="true"/> : null)}
    </Tag>;
  };
  const [title, intro, client, year, team, names, scope, roles, credit] = story.intro;
  const hero = layers.find(layer => layer.kind === 'image' && layer.hero)!;
  return <main id="main" tabIndex={-1} className="visoo-page pixso-mobile-case" lang={zh ? 'zh-CN' : 'en'} data-mobile-case={id}>
    <div data-mobile-group={zh ? '首图' : 'Opening image'}>{render(hero.id,'hero')}</div>
    <header className="pixso-mobile-intro" data-mobile-group={zh ? '项目介绍与署名' : 'Introduction and credits'}>
      {render(title,'title')}{render(intro,'lead')}
      <div className="pixso-mobile-facts">
        <div>{render(client,'fact')}</div><div>{render(year,'fact')}</div>
        <div>{render(team,'fact')}{render(names,'fact')}</div>
        <div>{render(scope,'fact')}{render(roles,'fact')}</div>
      </div>
      {render(credit,'credit')}
    </header>
    {story.sections.map(section => <section className="pixso-mobile-section" data-mobile-group={section.label} key={section.label}>
      {section.rows.map(({ids}) => <div className={'pixso-mobile-row' + (ids.length===2 ? ' pixso-mobile-pair' : '')} key={ids.join(',')}>
        {ids.map(layerId => render(layerId))}
      </div>)}
    </section>)}
  </main>;
}
