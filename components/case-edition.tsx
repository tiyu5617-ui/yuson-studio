"use client";

import type { CSSProperties } from 'react';
import { withBasePath } from '@/lib/base-path';
import { caseEditions, type EditionImage } from '@/lib/remaining-case-editions';
import type { Language } from '@/lib/project-translations';
import { CaseVideo } from './case-video';
import './case-edition.css';

function PlateImage({ image, language, priority, full }: {
  image: EditionImage; language: Language; priority?: boolean; full?: boolean;
}) {
  const { src, alt, ratio, mobileRatio, position, mobilePosition, fit, background } = image;
  const style = {
    '--edition-ratio': ratio,
    '--edition-ratio-mobile': mobileRatio ?? ratio,
    '--edition-position': position ?? '50% 50%',
    '--edition-position-mobile': mobilePosition ?? position ?? '50% 50%',
    '--edition-fit': fit ?? 'cover',
    '--edition-media-background': background,
  } as CSSProperties;
  const label = alt[language === 'zh' ? 0 : 1];
  return <figure className={`case-edition-image${full ? ' case-edition-bleed' : ''}`} style={style} data-edition-name={label}>
    <img src={withBasePath(src)} alt={label} width={Math.round(1000 * ratio)} height={1000}
      data-route-hero={priority ? '' : undefined} loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined} decoding="async"/>
  </figure>;
}

export function CaseEdition({ id, language, mobileFilm }: {
  id: string; language: Language; mobileFilm?: { src: string; poster: string; label: [string, string] };
}) {
  const story = caseEditions[id];
  const cn = language === 'zh';
  const loc = (text: readonly [string, string]) => text[cn ? 0 : 1];
  return <main id="main" className="visoo-page case-edition" data-edition={id} lang={cn ? 'zh-CN' : 'en'} tabIndex={-1}>
    <div data-edition-group={cn ? '首图' : 'Opening image'}>
      <PlateImage image={story.hero} language={language} priority full/>
    </div>
    <header className="case-edition-overview case-edition-inner" data-edition-group={cn ? '项目介绍' : 'Project overview'}>
      <div className="case-edition-identity">
        <h1>{story.title}</h1>
        <p>{loc(story.category)}</p>
      </div>
      <div className="case-edition-lead">
        <p>{loc(story.introduction)}</p>
        {story.contribution && <p className="case-edition-role">{loc(story.contribution)}</p>}
      </div>
    </header>

    {mobileFilm && <section className="case-edition-inner case-edition-film" aria-label={loc(mobileFilm.label)}>
      <CaseVideo src={withBasePath(mobileFilm.src)} poster={withBasePath(mobileFilm.poster)}
        zh={cn} label={loc(mobileFilm.label)} suspended={false} autoPlay loop/>
    </section>}
    {story.film && <section className="case-edition-inner case-edition-film" data-edition-group={loc(story.film.label)}
      aria-label={loc(story.film.label)}>
      <CaseVideo src={withBasePath(story.film.src)} poster={withBasePath(story.film.poster)}
        zh={cn} label={loc(story.film.label)} suspended={false} preload="metadata"/>
    </section>}

    {story.plates.map(plate => <section className="case-edition-inner case-edition-plate" key={plate.id}
      id={plate.id} data-edition-group={plate.title ? loc(plate.title) : plate.images.map(image => loc(image.alt)).join(' / ')}
      data-layout={plate.layout} data-small-pair={plate.smallPair || undefined} aria-labelledby={plate.title ? plate.id + '-title' : undefined}>
      <div className="case-edition-images">
        {plate.images.map(image => <PlateImage key={image.src} image={image} language={language}/>)}
      </div>
      {(plate.title || plate.copy) && <div className="case-edition-note">
        {plate.title && <h2 id={plate.id + '-title'}>{loc(plate.title)}</h2>}
        {plate.copy && <p>{loc(plate.copy)}</p>}
      </div>}
    </section>)}

    <section className="case-edition-inner case-edition-sources" aria-label={cn ? '项目署名与来源' : 'Credits and sources'}
      data-edition-group={cn ? '项目署名与来源' : 'Credits and sources'}>
      <p>{loc(story.credits)}</p>
      <ul>
        {story.sources.map(source => <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer">{loc(source.label)} <span aria-hidden="true">↗</span></a>
        </li>)}
      </ul>
    </section>
    {story.closing && <div data-edition-group={cn ? '收尾画面' : 'Closing image'}>
      <PlateImage image={story.closing} language={language} full/>
    </div>}
  </main>;
}
