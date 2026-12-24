'use client';

import { CarebeneFlow } from "./carebene-flow";
import { useSyncExternalStore, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { desktopArtboards, type PixsoCaseId } from '@/lib/pixso-case-artboards';
import { CaseVideo } from './case-video';
import { BoardOpening, PixsoCaseMobile, pixsoCaseFilms as films, pixsoCaseStories } from './pixso-case-mobile';
import './pixso-case-page.css';

const desktopQuery = '(min-width: 1000px)';
const desktopSnapshot = () => matchMedia(desktopQuery).matches;
const serverSnapshot = () => false;
function subscribeDesktop(update: () => void) {
  const media = matchMedia(desktopQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export function PixsoCasePage({ id, language }: { id: PixsoCaseId; language: Language }) {
  const desktop = useSyncExternalStore(subscribeDesktop, desktopSnapshot, serverSnapshot);
  const board = desktopArtboards[id];
  const intro = pixsoCaseStories[id].intro;
  if (!desktop) {
    return <PixsoCaseMobile id={id} language={language}/>;
  }
  if (id==="carebene") return <CarebeneFlow language={language}/>;
  const zh = language === 'zh';
  const hero=board.layers.find(l=>l.kind==='image'&&l.hero);
  if(hero?.kind!=='image')return null;
  const offset=id==='hyperpet'?1105:1158;
  return <main id="main" tabIndex={-1} className="visoo-page pixso-case-page" lang={zh ? 'zh-CN' : 'en'} data-board={board.id}>
    <BoardOpening language={language} id={id} hero={<img data-route-hero src={withBasePath(hero.src)} alt={hero.label[zh?0:1]} width={hero.rect[2]} height={hero.rect[3]}/>}/>
    <div className="pixso-case-board" style={{ '--board-height': board.height-offset } as CSSProperties}>
      {board.layers.map(layer => {
        if (intro.includes(layer.id)||hero===layer) return null;
        const [left, y, width, height] = layer.rect;
        const top=y-offset;
        const style = { left, top, width, height };
        if (layer.kind === 'gradient') return <div className="pixso-case-layer pixso-case-gradient" key={layer.id} style={style}/>;
        const film = films[layer.id];
        if (layer.kind === 'image' && film) return <section className="pixso-case-layer pixso-case-film" key={layer.id} data-pixso={layer.id} style={style}>
          <CaseVideo src={withBasePath('/projects/pixso-editorial/' + film.file)} poster={withBasePath(layer.src)}
            zh={zh} label={film.label[zh ? 0 : 1]} suspended={false} autoPlay loop/>
        </section>;
        if (layer.kind === 'image') return <img className="pixso-case-layer pixso-case-image" key={layer.id} data-pixso={layer.id}
          style={style} src={withBasePath(layer.src)} width={Math.round(width)} height={Math.round(height)}
          alt={zh ? layer.label[0] : layer.label[1]} data-route-hero={layer.hero ? '' : undefined}
          loading={layer.hero ? 'eager' : 'lazy'} fetchPriority={layer.hero ? 'high' : undefined} decoding="async"/>;
        const Tag = layer.heading ? 'h1' : 'div';
        const lines = zh ? layer.zh : layer.en;
        return <Tag className="pixso-case-layer pixso-case-copy" style={{ left, top, width: language === 'en' ? layer.enWidth ?? width : width, lineHeight: layer.lineHeight + 'px' }}
          data-pixso={layer.id} key={layer.id}>
          {lines.map((line, i) => {
            const index = intro.indexOf(layer.id);
            const weight = layer.styles[i]?.[1];
            const role = layer.heading ? 'title'
              : index === 1 ? weight === 'Bold' ? 'background' : 'body'
              : index === 8 ? 'caption'
              : weight === 'Bold' || weight === 'Medium' ? 'section'
              : layer.id === '104:5' ? 'caption' : layer.id === '88:488' ? 'conclusion' : 'body';
            return <span className="pixso-case-line" key={i} data-case-type={line.trim() ? role : undefined}>{line || '\u00a0'}</span>;
          })}
        </Tag>;
      })}
    </div>
  </main>;
}
