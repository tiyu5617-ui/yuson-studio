import type { Language } from './project-translations';
import { isPagesBuild, withBasePath } from './base-path';

export type SiteContent = {
  revision: string;
  text: Record<string, string>;
  images: Record<string, string>;
};

export const emptySiteContent: SiteContent = { revision: '', text: {}, images: {} };
export const contentEndpoint = '/api/site-content';
let content = emptySiteContent;
const listeners = new Set<() => void>();

export async function loadSiteContent(signal?: AbortSignal): Promise<SiteContent> {
  const response = await fetch(isPagesBuild ? withBasePath('/publication/site-content.json') : contentEndpoint, { cache: 'no-store', signal });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('本地内容服务未启动。');
  }
  const data: SiteContent = await response.json();
  if (isPagesBuild) {
    data.images = Object.fromEntries(Object.entries(data.images).map(([key, path]) => [key, withBasePath(path)]));
  }
  return data;
}

export function setSiteContent(next: SiteContent) {
  content = next;
  listeners.forEach(listener => listener());
}

export const siteContentSnapshot = () => content;
export function subscribeSiteContent(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export async function saveSiteContent(next: SiteContent) {
  const response = await fetch(contentEndpoint, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? '保存失败，请重试。');
  setSiteContent(result);
}

export async function uploadSiteImage(file: File): Promise<string> {
  const response = await fetch('/api/site-image', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? '上传失败，请重试。');
  return result.src;
}

export function siteText(language: Language, key: string, original: string) {
  return content.text[`${language}.${key}`] ?? original;
}

export function siteImage(key: string, original: string) {
  return content.images[key] ?? original;
}

export const identityCopy = {
  en: { name: 'YUSON', role: 'Industrial Designer', intro: 'I’m an industrial designer working in Shenzhen. This site brings together some of my design projects, excerpts from my process, and visual records of things that interest me.' },
  zh: { name: '永聪', role: '工业设计师', intro: '工业设计师，目前在深圳工作。这里收录了我的一些设计作品、过程片段，以及个人感兴趣的视觉记录。' },
};

export const contactCopy = {
  en: { title: 'Let’s make useful things.', intro: 'Open to collaborations and design inquiries.' },
  zh: { title: '一起做有用的东西。', intro: '欢迎交流产品设计与项目合作。' },
};
