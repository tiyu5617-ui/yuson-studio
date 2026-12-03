"use client";

import { useEffect, useState, useSyncExternalStore } from 'react';
import { type Language } from '@/lib/project-translations';
import { follow, type Navigate } from './reference-chrome';
import { HomeLayout } from './home-layout';
import { homeStackStart, loadPublishedHome, usesHomeRail, usesHomeStack, type Device, type HomeDocument } from '@/lib/home-layout';
import './reference-index.css';

export { WorkPage } from './work-canvas';

const subscribeViewport = (listener: () => void) => {
  const queries = [matchMedia('(max-width: 900px)'), matchMedia('(max-width: 540px)')];
  queries.forEach(query => query.addEventListener('change', listener));
  return () => queries.forEach(query => query.removeEventListener('change', listener));
};
const currentDevice = (): Device => matchMedia('(max-width: 540px)').matches ? 'mobile' :
  matchMedia('(max-width: 900px)').matches ? 'tablet' : 'desktop';

export function HomePage({ language, go, initialDocument, previewDocument }:
  { language: Language; go: Navigate; initialDocument?: HomeDocument; previewDocument?: HomeDocument }) {
  const [document, setDocument] = useState(initialDocument ?? homeStackStart);
  const device = useSyncExternalStore(subscribeViewport, currentDevice, () => 'desktop' as const);
  useEffect(() => {
    if (previewDocument) return;
    const request = new AbortController();
    loadPublishedHome(request.signal)
      .then(value => { if (value) setDocument(value); })
      .catch(() => { /* Static deployments keep the bundled homepage. */ });
    return () => request.abort();
  }, [previewDocument]);

  const layout = previewDocument ?? document;
  const rail = usesHomeRail(layout);
  const stack = usesHomeStack(layout);
  return <main id="main" className="reference-home reference-index" data-rail-home={rail || undefined} data-stack-home={stack || undefined}>
    {(stack || rail) && <h1 className="home-rail-description" tabIndex={-1}>YUSON · {language === 'zh' ? '工业设计师' : 'Industrial Designer'}</h1>}
    <HomeLayout doc={layout} device={device} locale={language}
      workClick={(event, route = '/cases') => follow(event, route, go,
        event.currentTarget.querySelector<HTMLElement>('.home-image-frame') ??
        event.currentTarget.closest('.home-stack-card')?.querySelector<HTMLElement>('.home-image-frame') ??
        (route.startsWith('/project/') ? event.currentTarget.closest('.home-stack-stage')?.querySelector<HTMLElement>('.home-stack-card[data-depth="0"] .home-image-frame') : undefined))}/>
  </main>;
}
