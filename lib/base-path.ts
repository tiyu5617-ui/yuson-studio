declare const __PORTFOLIO_BASE_PATH__: string;
declare const __PORTFOLIO_PAGES__: boolean;

const base = typeof __PORTFOLIO_BASE_PATH__ === 'string' ? __PORTFOLIO_BASE_PATH__ : '';
export const isPagesBuild = typeof __PORTFOLIO_PAGES__ === 'boolean' && __PORTFOLIO_PAGES__;

export function withBasePath(path: string): string;
export function withBasePath(path: string | undefined): string | undefined;
export function withBasePath(path: string | undefined) {
  if (!base || !path?.startsWith('/') || path.startsWith('//') ||
      path === base || path.startsWith(base + '/')) return path;
  return base + path;
}

export function stripBasePath(path: string) {
  if (base && (path === base || path.startsWith(base + '/'))) return path.slice(base.length) || '/';
  return path;
}
