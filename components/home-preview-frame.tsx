'use client';

import { useEffect, useState } from 'react';
import { homePreviewChannel, validHome, type HomeDocument, type Locale } from '@/lib/home-layout';
import PortfolioSystem from './portfolio-system';

export default function HomePreviewFrame({ page = 'home' }: { page?: 'home' | 'work' }) {
  const [preview, setPreview] = useState<{ doc: HomeDocument; locale: Locale }>();
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== window.parent || event.data?.channel !== homePreviewChannel) return;
      const { doc, locale } = event.data;
      if (validHome(doc) && (locale === 'zh' || locale === 'en')) {
        setPreview({ doc, locale });
      }
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ channel: homePreviewChannel, ready: true }, location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  return preview ? <PortfolioSystem homePreview={{ ...preview, page }}/> : null;
}
