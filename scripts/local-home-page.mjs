import { createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { homeStackStart, updateHomeState, validHome } from '../lib/home-layout.ts';
import { workGalleryStart } from '../lib/work-gallery-layout.ts';
import { handleSiteContent, readBody, respond } from './local-site-content.mjs';

const directory = fileURLToPath(new URL('../work/site-content/', import.meta.url));
const projectsDirectory = fileURLToPath(new URL('../public/projects/', import.meta.url));
const cookieName = 'yuson_home_session';
const projectNames = {
  'c15': 'eufy C15', 'c15-display': 'eufy C15', visoo: 'VISOO', carebene: 'Carebene',
  hyperpet: 'HyperPet', moca: 'DAISCH MOCA', 'mova-display': 'MOVA Fresh 20',
  'navos-fx20': 'NAVOS FX20', origo: 'iGame Origo', qinliy: 'Qinliy',
};

function readJson(file, fallback) {
  try { return JSON.parse(readFileSync(file, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return fallback;
  }
}

function equalSecret(actual, expected) {
  if (typeof actual !== 'string') return false;
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function imageFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  });
  const results = await Promise.all(entries.map(async entry => {
    if (entry.isDirectory()) return (await imageFiles(path.join(directory, entry.name)))
      .map(child => [entry.name, ...child]);
    return entry.isFile() && /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(entry.name) ? [[entry.name]] : [];
  }));
  return results.flat();
}

export function createHomeHandler({ storage = process.env.YUSON_HOME_EDITOR_STORAGE || directory,
  projects = projectsDirectory, password = process.env.YUSON_HOME_EDITOR_PASSWORD, page = 'home' } = {}) {
  const stateFile = path.join(storage, page + '-page.json');
  const editorPath = '/api/' + page + '-editor';
  const publicPath = '/api/' + page + '-page';
  const keyFile = path.join(storage, 'home-editor.key');
  let failedLogin = { count: 0, until: 0 };
  let assets;
  function secret() {
    if (password) return password;
    try { return readFileSync(keyFile, 'utf8').trim(); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    mkdirSync(storage, { recursive: true });
    try { writeFileSync(keyFile, randomBytes(18).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 }); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    return readFileSync(keyFile, 'utf8').trim();
  }
  function signature(token, host) {
    return createHmac('sha256', secret()).update(host + ':' + token).digest('base64url');
  }
  function state() {
    const saved = readJson(stateFile, null);
    if (saved) return saved;
    const starter = structuredClone(page === 'work' ? workGalleryStart : homeStackStart);
    return { revision: '', draft: starter, published: starter, previous: null };
  }
  return async function handleHomePage(req, res, pathname, port) {
    const editor = pathname === editorPath || pathname.startsWith(editorPath + '/');
    if (!editor && pathname !== publicPath) return false;
    try {
      if (!editor) {
        if (req.method === 'GET') respond(res, 200, { document: state().published });
        else respond(res, 405, { error: '请求方式不支持。' });
        return true;
      }
      if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host) ||
        (req.method !== 'GET' && req.headers.origin !== `http://${req.headers.host}`)) {
        respond(res, 403, { error: '请从本机的版式编辑器访问。' });
        return true;
      }
      if (pathname.endsWith('/login') && req.method === 'POST') {
        const expected = secret();
        if (failedLogin.until > Date.now()) {
          respond(res, 429, { error: '尝试次数过多，请稍后再试。' });
          return true;
        }
        const body = await readBody(req, 4096);
        const payload = body && JSON.parse(body.toString('utf8'));
        if (!equalSecret(payload?.password, expected)) {
          failedLogin.count++;
          if (failedLogin.count >= 5) failedLogin = { count: 0, until: Date.now() + 30_000 };
          respond(res, 401, { error: '管理员密钥不正确。' });
          return true;
        }
        failedLogin = { count: 0, until: 0 };
        const ttl = 8 * 60 * 60;
        const token = `${Date.now() + ttl * 1000}.${randomBytes(12).toString('hex')}`;
        res.setHeader('Set-Cookie', `${cookieName}=${token}.${signature(token, req.headers.host)}; HttpOnly; SameSite=Strict; Path=${editorPath}; Max-Age=${ttl}`);
        respond(res, 200, state());
        return true;
      }
      if (pathname === editorPath && req.method === 'GET') secret();
      const cookie = req.headers.cookie?.split(/;\s*/).find(value => value.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
      const [expires, id, mac] = cookie?.split('.') ?? [];
      if (!expires || Number(expires) < Date.now() || !/^\d+$/.test(expires) || !/^[a-f0-9]{24}$/.test(id ?? '') ||
        !equalSecret(mac, signature(expires + '.' + id, req.headers.host))) {
        respond(res, 401, { error: '请先验证本机管理员密钥。' });
        return true;
      }
      if (pathname.endsWith('/assets') && req.method === 'GET') {
        assets ??= (await imageFiles(projects)).map(parts => {
          const name = parts.at(-1);
          const project = parts.length > 1 ? projectNames[parts[0]] ?? parts[0] :
            (/^eufy/i.test(name) ? 'eufy C15' : /^mova/i.test(name) ? 'MOVA Fresh 20' : /^hyperpet/i.test(name) ? 'HyperPet' : '其他案例素材');
          return { src: '/projects/' + parts.map(encodeURIComponent).join('/'), name, project };
        });
        const uploads = (await imageFiles(path.join(storage, 'images')))
          .filter(parts => parts.length === 1 && /^[a-f0-9]{64}\.(jpg|png|webp|gif)$/.test(parts[0]))
          .map(([name]) => ({ src: '/editor-media/' + name, name, project: '独立上传' }));
        respond(res, 200, [...assets, ...uploads]);
        return true;
      }
      if (pathname.endsWith('/image') && req.method === 'POST') return handleSiteContent(req, res, '/api/site-image', port, storage);
      if (pathname === editorPath && req.method === 'GET') {
        respond(res, 200, state());
        return true;
      }
      if (pathname === editorPath && req.method === 'PUT') {
        const body = await readBody(req, 5 * 1024 * 1024);
        if (!body) { respond(res, 413, { error: '页面数据超出大小限制。' }); return true; }
        const payload = JSON.parse(body.toString('utf8'));
        const existing = state();
        if (existing.revision !== payload?.revision) {
          respond(res, 409, { error: '另一个编辑器已保存。当前修改仍保留在画布，请避免覆盖另一个窗口。' });
        } else if (!['save', 'publish', 'restore'].includes(payload.action) ||
          (payload.action === 'restore' ? !existing.previous : !validHome(payload.document))) {
          respond(res, 400, { error: '页面数据无效，或没有可恢复的版本。' });
        } else {
          const next = updateHomeState(existing, payload.action, payload.document, randomUUID());
          mkdirSync(storage, { recursive: true });
          const temporary = path.join(storage, next.revision + '.tmp');
          writeFileSync(temporary, JSON.stringify(next, null, 2) + '\n', 'utf8');
          renameSync(temporary, stateFile);
          respond(res, 200, next);
        }
        return true;
      }
      respond(res, 405, { error: '请求方式不支持。' });
    } catch (error) {
      if (!(error instanceof SyntaxError)) console.error('Local home page:', error);
      respond(res, error instanceof SyntaxError ? 400 : 500, { error: '页面数据读写失败，请重试。' });
    }
    return true;
  };
}
