'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { withBasePath } from '@/lib/base-path';
import { inDeviceOrder, loadPublishedHome, type HomeDocument } from '@/lib/home-layout';
import { projects } from '@/lib/projects';
import type { Language } from '@/lib/project-translations';
import { emptySiteContent, siteContentSnapshot, subscribeSiteContent } from '@/lib/site-content';
import { updateWorkCoverPhotos, workGalleryStart } from '@/lib/work-gallery-layout';
import { workProjectListing } from '@/lib/work-project-listing';
import { HomeLayout } from './home-layout';
import { follow, type Navigate } from './reference-chrome';
import { useLayoutDevice } from './reference-index';
import { WorkExplorations } from './work-explorations';
import './work-editorial.css';

export type WorkMode = 'gallery' | 'list';

const unreleasedProjects = [
  { id: 'tennis-robot', title: { zh: '网球机器人', en: 'Tennis Robot' } },
  { id: 'lawn-mower', title: { zh: '割草机', en: 'Lawn Mower' } },
] as const;

export function WorkPage({ language, go, mode, preview }: {
  language: Language; go: Navigate; mode: WorkMode; preview?: HomeDocument;
}) {
  const [published, setPublished] = useState(workGalleryStart);
  const device = useLayoutDevice();
  useSyncExternalStore(subscribeSiteContent, siteContentSnapshot, () => emptySiteContent);
  useEffect(() => {
    if (preview) return;
    const request = new AbortController();
    loadPublishedHome(request.signal, 'work').then(value => { if (value) setPublished(updateWorkCoverPhotos(value)); }).catch(() => {});
    return () => request.abort();
  }, [preview]);
  const doc = preview ?? published;
  const listings = new Map(projects.map(project => [project.id, workProjectListing(project, language)]));
  const intro = { ...doc, sections: doc.sections.filter(section => section.id !== 'work-covers') };
  const entries = mode === 'list' ? [...new Map(inDeviceOrder(doc.sections, device)
    .filter(section => !section.hidden)
    .flatMap(section => inDeviceOrder(section.items, device))
    .flatMap(item => {
      const entry = item.projectId && listings.get(item.projectId);
      return entry && item.type === 'image' && !item.hidden && item.src ? [[entry.id, entry] as const] : [];
    })).values()] : [];
  return <main id="main" className="work-editorial" data-work-mode={mode}>
    <HomeLayout doc={mode === 'gallery' ? doc : intro} device={device} locale={language} workProjects={listings}
      workGalleryEnd={mode === 'gallery' && <>{unreleasedProjects.map(({ id, title }) => (
        <article key={id} className="home-canvas-item home-canvas-image work-unreleased" aria-labelledby={`work-unreleased-${id}`}>
          <div className="home-image-frame">
            <img src={withBasePath(`/projects/work-gallery/${id}-preview.webp`)} alt=""
              width={1500} height={841} loading="lazy" decoding="async"/>
            <span>{language === 'zh' ? '未上市' : 'Unreleased'}</span>
          </div>
          <div className="work-cover-caption">
            <span className="work-cover-title" id={`work-unreleased-${id}`}>{title[language]}</span>
            <span className="work-cover-detail">{language === 'zh' ? '不公开' : 'Undisclosed'}</span>
          </div>
        </article>
      ))}<WorkExplorations language={language}/></>}
      workClick={(event, route = '/cases') => follow(event, route, go,
        event.currentTarget.querySelector<HTMLElement>('.home-image-frame') ?? event.currentTarget)}/>
    {mode === 'list' && <ul className="work-editorial-list" aria-label={language === 'zh' ? '设计作品' : 'Design projects'}>
      {entries.map(entry => {
        const path = `/project/${entry.id}`;
        return <li key={entry.id}><a href={withBasePath(path)} onClick={event => follow(event, path, go, event.currentTarget)}>
          <span>{entry.title}</span><span>{entry.category}</span><span>{entry.year}</span>
        </a></li>;
      })}
    </ul>}
  </main>;
}
