import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../work/site-content/', import.meta.url));
const contentFile = path.join(directory, 'content.json');
const publishedContent = new URL('../public/publication/site-content.json', import.meta.url);
const publishedMedia = fileURLToPath(new URL('../public/editor-media/', import.meta.url));
const imagePath = /^\/editor-media\/([a-f0-9]{64}\.(?:jpg|png|webp|gif))$/;

export function editorMediaFile(pathname, storage = directory) {
  const name = pathname.match(imagePath)?.[1];
  return name ? path.join(storage, 'images', name) : undefined;
}

function readContent() {
  try {
    return JSON.parse(readFileSync(contentFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return JSON.parse(readFileSync(publishedContent, 'utf8'));
  }
}

export function respond(res, status, value) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(value));
}

export async function readBody(req, limit) {
  if (Number(req.headers['content-length']) > limit) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function imageExtension(bytes) {
  const head = bytes.subarray(0, 12);
  if (head.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (head.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
  if (head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (/^GIF8[79]a$/.test(head.toString('ascii', 0, 6))) return 'gif';
}

function validEntries(record, validValue) {
  return record && typeof record === 'object' && !Array.isArray(record) &&
    Object.entries(record).every(([key, value]) =>
      /^[a-z0-9][a-z0-9.-]{0,199}$/i.test(key) && typeof value === 'string' && validValue(value)
    );
}

export async function handleSiteContent(req, res, pathname, port, storage = directory) {
  const isContent = pathname === '/api/site-content';
  const isUpload = pathname === '/api/site-image';
  if (!isContent && !isUpload) return false;

  const allowedHosts = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!allowedHosts.includes(req.headers.host)) {
    respond(res, 403, { error: '编辑器仅支持本地访问。' });
    return true;
  }

  try {
    if (isContent && req.method === 'GET') {
      respond(res, 200, readContent());
      return true;
    }
    if (req.method !== (isContent ? 'PUT' : 'POST')) {
      respond(res, 405, { error: '请求方式不支持。' });
      return true;
    }
    if (req.headers.origin !== `http://${req.headers.host}` ||
        req.headers['content-type'] !== (isContent ? 'application/json' : 'application/octet-stream')) {
      respond(res, 403, { error: '请从本站编辑器保存。' });
      return true;
    }

    const body = await readBody(req, isContent ? 1024 * 1024 : 12 * 1024 * 1024);
    if (!body) {
      respond(res, 413, { error: isContent ? '修改内容超出大小限制。' : '图片最大支持 12 MB。' });
      return true;
    }
    if (isUpload) {
      const extension = imageExtension(body);
      if (!extension) {
        respond(res, 415, { error: '请选择 JPG、PNG、WebP 或 GIF 图片。' });
        return true;
      }
      const name = `${createHash('sha256').update(body).digest('hex')}.${extension}`;
      const mediaDirectory = path.join(storage, 'images');
      mkdirSync(mediaDirectory, { recursive: true });
      await writeFile(path.join(mediaDirectory, name), body, { flag: 'wx' }).catch(error => {
        if (error.code !== 'EEXIST') throw error;
      });
      respond(res, 201, { src: `/editor-media/${name}` });
      return true;
    }

    let draft;
    try { draft = JSON.parse(body.toString('utf8')); } catch { /* Invalid JSON. */ }
    if (!draft || typeof draft.revision !== 'string' ||
        !validEntries(draft.text, value => value.length <= 6000) ||
        !validEntries(draft.images, value => {
          const file = editorMediaFile(value);
          return file && (existsSync(file) || existsSync(path.join(publishedMedia, path.basename(file))));
        })) {
      respond(res, 400, { error: '修改格式无效，请检查文字和图片。' });
      return true;
    }
    if (draft.revision !== readContent().revision) {
      respond(res, 409, { error: '另一个页面保存了新版本。请先复制当前未保存的文字，再刷新编辑器。' });
      return true;
    }
    const next = { revision: randomUUID(), text: draft.text, images: draft.images };
    mkdirSync(directory, { recursive: true });
    const temporaryFile = path.join(directory, `${next.revision}.tmp`);
    writeFileSync(temporaryFile, JSON.stringify(next, null, 2) + '\n', 'utf8');
    renameSync(temporaryFile, contentFile);
    respond(res, 200, next);
  } catch (error) {
    console.error('Local site content:', error);
    respond(res, 500, { error: '本地内容读写失败，请重试。' });
  }
  return true;
}
