"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { type Language } from '@/lib/project-translations';
import { follow, type Navigate } from './reference-chrome';
import { HomeLayout } from './home-layout';
import { HomeMobileEditorial, useMobileHome } from './home-mobile-editorial';
import { Field06Hero } from './field06/Field06Hero';
import { shouldShowField06 } from './field06/field06.mjs';
import { inDeviceOrder, homeStackStart, loadPublishedHome, usesHomeRail, usesHomeStack, type Device, type HomeDocument } from '@/lib/home-layout';
import './reference-index.css';

const subscribeViewport = (listener: () => void) => {
  const queries = [matchMedia('(max-width: 900px)'), matchMedia('(max-width: 540px)')];
  queries.forEach(query => query.addEventListener('change', listener));
  return () => queries.forEach(query => query.removeEventListener('change', listener));
};
const currentDevice = (): Device => matchMedia('(max-width: 540px)').matches ? 'mobile' :
  matchMedia('(max-width: 900px)').matches ? 'tablet' : 'desktop';

export function useLayoutDevice() {
  return useSyncExternalStore(subscribeViewport, currentDevice, () => 'desktop' as const);
}

export function HomePage({ language, go, initialDocument, previewDocument, initialStackItem, entrance }:
  { language: Language; go: Navigate; initialDocument?: HomeDocument; previewDocument?: HomeDocument; initialStackItem?: string; entrance?: boolean }) {
  const [document, setDocument] = useState(initialDocument ?? homeStackStart);
  const device = useLayoutDevice();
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
  const mobile = useMobileHome();
  const [failed, setFailed] = useState(false);
  const field06 = !failed && shouldShowField06({
    home: !!entrance && stack && !previewDocument, mobile,
    search: typeof window === 'undefined' ? '' : window.location.search,
  });
  const reel = field06 && inDeviceOrder(layout.sections, device).find(s => !s.hidden && s.presentation === 'stack');
  useLayoutEffect(() => {
    if (!stack || previewDocument) return;
    const root = window.document.documentElement;
    root.setAttribute('data-home-stack', '');
    return () => { root.removeAttribute('data-home-stack'); };
  }, [stack, previewDocument]);
  return <main id="main" className="reference-home reference-index" data-rail-home={rail || undefined} data-stack-home={stack || undefined}>
    {(stack || rail) && <h1 className="home-rail-description" tabIndex={-1}>YUSON · {language === 'zh' ? '工业设计师' : 'Industrial Designer'}</h1>}
    {reel ? <Field06Hero items={reel.items} device={device} language={language} onFailure={() => setFailed(true)}/> :
    <HomeLayout doc={layout} device={device} locale={language} initialStackItem={initialStackItem} entrance={entrance}
      workClick={(event, route = '/cases') => follow(event, route, go,
        event.currentTarget.dataset.homeCaseOpener ? event.currentTarget :
          event.currentTarget.querySelector<HTMLElement>('.home-image-frame') ?? event.currentTarget)}/>}
    {stack && <HomeMobileEditorial language={language} go={go}/>}
  </main>;
}
