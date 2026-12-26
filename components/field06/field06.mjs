// Only mount on the actual mobile home route. Gate the entire layout and all artwork requests.
export const FIELD_06_ENABLED = true;
export function shouldShowField06({mobile, home, enabled=FIELD_06_ENABLED, search=''}) {
  return !!(mobile && home && enabled && new URLSearchParams(search).get('hero')!=='legacy');
}
