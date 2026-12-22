'use client';

import { useSyncExternalStore, type CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { desktopArtboards, type PixsoCaseId, type TextRun } from '@/lib/pixso-case-artboards';
import { CaseEdition } from './case-edition';
import { CaseVideo } from './case-video';
import './pixso-case-page.css';

const desktopQuery = '(min-width: 1000px)';
const desktopSnapshot = () => matchMedia(desktopQuery).matches;
const serverSnapshot = () => false;
function subscribeDesktop(update: () => void) {
  const media = matchMedia(desktopQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

const weights: Record<string, number> = { Regular: 400, Medium: 500, Bold: 700, Heavy: 900 };
const films: Record<string, { file: string; label: [string, string] }> = {
  '85:17': { file: 'toothbrush-film.mp4', label: ['MOVA 产品影片', 'MOVA product film'] },
  '88:489': { file: 'rollator-film.mp4', label: ['Carebene 折叠演示', 'Carebene folding demonstration'] },
};
function textStyle(run: TextRun | undefined) {
  if (!run) return undefined;
  return {
    fontSize: run[0],
    fontWeight: weights[run[1]] ?? 400,
    color: run[2],
  };
}

export function PixsoCasePage({ id, language }: { id: PixsoCaseId; language: Language }) {
  const desktop = useSyncExternalStore(subscribeDesktop, desktopSnapshot, serverSnapshot);
  const board = desktopArtboards[id];
  if (!desktop) {
    const media = board.layers.find(layer => layer.kind === 'image' && films[layer.id]);
    const film = media ? films[media.id] : undefined;
    return <CaseEdition id={id} language={language} mobileFilm={film && media?.kind === 'image'
      ? { src: '/projects/pixso-editorial/' + film.file, poster: media.src, label: film.label }
      : undefined}/>;
  }
  const zh = language === 'zh';
  return <main id="main" tabIndex={-1} className="visoo-page pixso-case-page" lang={zh ? 'zh-CN' : 'en'} data-board={board.id}>
    <div className="pixso-case-board" style={{ '--board-height': board.height } as CSSProperties}>
      {board.layers.map(layer => {
        const [left, top, width, height] = layer.rect;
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
          {lines.map((line, i) => <span className="pixso-case-line" key={i} style={textStyle(layer.styles[i] ?? layer.styles.at(-1))}>{line || '\u00a0'}</span>)}
        </Tag>;
      })}
    </div>
  </main>;
}
