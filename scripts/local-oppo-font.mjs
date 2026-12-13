import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';

const original = new URL('../private-design/fonts/oppo-sans-4.0.ttf', import.meta.url);
const fontPath = '/local-fonts/oppo-sans-4.0.ttf';

export async function serveLocalTypeface(req, res, pathname) {
  if (pathname !== fontPath) return false;
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) ||
      !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return true;
  }
  const font = await stat(original).catch(() => null);
  if (!font?.isFile()) {
    res.writeHead(404).end();
    return true;
  }
  res.writeHead(200, {
    'Content-Type': 'font/ttf',
    'Content-Length': font.size,
    'Cache-Control': 'private, max-age=86400',
  });
  if (req.method === 'HEAD') res.end();
  else createReadStream(original).on('error', () => res.destroy()).pipe(res);
  return true;
}
