export function projectRoute(path: string) {
  const normalized = path.replace(/\/$/, '') || '/';
  if (normalized === '/resume') return '/about';
  const route = normalized.replace(/^\/cases\//, '/project/');
  if (route === '/project/node') return '/project/navos-fx20';
  return route;
}
