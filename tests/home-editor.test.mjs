import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { createHomeHandler } from '../scripts/local-home-page.mjs';
import { alignedPositions, cropOffset, freeBox, homeRailStart, homeStackStart, homeStart, layerLayout, newSection, presets, usesHomeRail, usesHomeStack, validHome, validSource } from '../lib/home-layout.ts';

test('the original homepage, module starters, and independent device overrides are valid', () => {
  assert.equal(validHome(homeStart), true);
  assert.equal(validHome(homeRailStart), true);
  assert.equal(usesHomeRail(homeRailStart), true);
  assert.equal(validHome(homeStackStart), true);
  assert.equal(usesHomeStack(homeStackStart), true);
  assert.deepEqual(homeStackStart.sections[0].items.map(item => item.projectId), homeRailStart.sections[0].items.map(item => item.projectId));
  assert.ok(homeStackStart.sections[0].items.every(item => item.layout.ratio === '1'));
  assert.deepEqual(homeRailStart.sections[0].items.slice(2, 6).map(item => item.projectId), ['navos-fx20', 'moca', 'qinliy', 'origo']);
  assert.equal(homeStart.sections.flatMap(section => section.items).filter(item => item.type === 'image').length, 8);
  const item = homeStart.sections[2].items[0];
  assert.equal(layerLayout(item, 'desktop').span, 1);
  assert.equal(layerLayout(item, 'tablet').span, 2);
  assert.equal(layerLayout(item, 'mobile').x, layerLayout(item, 'desktop').x);
  const newPage = { ...homeStart, sections: presets.map(preset => newSection(preset)) };
  assert.equal(validHome(newPage), true);
  newPage.sections[0].items[1].id = newPage.sections[0].items[0].id;
  assert.equal(validHome(newPage), false, 'a nested layer id may not repeat');
  for (const src of ['https://example.com/image.png', '/projects/%2E%2E/photo.jpg', '/projects/a%2Fb.jpg', '/projects/%GG.png']) {
    assert.equal(validSource(src), false);
  }
});

test('freeform boxes stay within their board while each device keeps its chosen placement', () => {
  const document = structuredClone(homeStart);
  const section = document.sections[2];
  const image = section.items[0];
  section.layout = { ...section.layout, freeform: true, boardRatio: '2 / 1' };
  section.overrides = { mobile: { freeform: false } };
  Object.assign(image.layout, { freeX: 86, freeY: 91, freeWidth: 23.5, freeHeight: 37.25 });
  assert.equal(validHome(document), true);
  assert.equal(layerLayout(section, 'mobile').freeform, false);
  assert.equal(layerLayout(image, 'mobile').span, 2);
  assert.deepEqual(freeBox(image.layout, 0), { freeX: 76.5, freeY: 62.75, freeWidth: 23.5, freeHeight: 37.25 });
  image.layout.freeX = -3;
  assert.equal(validHome(document), false);
});

test('crop pans only on overflowing axes and mixed-size layers share an exact alignment line', () => {
  assert.equal(cropOffset(50, 30, 100), 20);
  assert.equal(cropOffset(50, -200, 100), 100);
  assert.equal(cropOffset(50, 30, 0), 50);
  assert.deepEqual(alignedPositions([{ start: 20, size: 20 }, { start: 40, size: 50 }], 100, 'start'), [20, 20]);
  assert.deepEqual(alignedPositions([{ start: 20, size: 20 }, { start: 40, size: 50 }], 100, 'center'), [20, 5]);
  assert.deepEqual(alignedPositions([{ start: 5, size: 20 }, { start: 40, size: 50 }], 100, 'end'), [30, 0]);
});

test('only an authenticated editor can save, publish or restore; public visitors receive only the published version', async () => {
  const storage = await mkdtemp(path.join(tmpdir(), 'yuson-home-test-'));
  try {
    const port = 5190;
    const host = '127.0.0.1:' + port;
    const password = 'local-fixture-key';
    const handler = createHomeHandler({ storage, password });
    const send = async (pathname, { method = 'GET', cookie, origin = 'http://' + host, value, binary } = {}) => {
      const body = binary ?? (value === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(value)));
      const req = Readable.from([body]);
      req.method = method;
      req.headers = { host, origin, cookie, 'content-length': body.length,
        'content-type': binary ? 'application/octet-stream' : 'application/json' };
      const headers = {};
      const res = {
        setHeader(key, value) { headers[key] = value; },
        writeHead(status, extra) { this.status = status; Object.assign(headers, extra); },
        end(body) { this.data = JSON.parse(body); },
      };
      assert.equal(await handler(req, res, pathname, port), true);
      return { status: res.status, data: res.data, headers };
    };
    const editor = '/api/home-editor';
    const saved = () => send('/api/home-page').then(result => result.data.document);
    assert.deepEqual(await saved(), homeStackStart);
    assert.equal((await send(editor)).status, 401);
    assert.equal((await send(editor + '/assets')).status, 401);
    assert.equal((await send(editor, { method: 'PUT', value: {} })).status, 401);
    assert.equal((await send(editor + '/login', { method: 'POST', value: { password: 'wrong' } })).status, 401);
    const login = await send(editor + '/login', { method: 'POST', value: { password } });
    assert.equal(login.status, 200);
    assert.match(login.headers['Set-Cookie'], /HttpOnly; SameSite=Strict/);
    const cookie = login.headers['Set-Cookie'].split(';')[0];
    const assets = await send(editor + '/assets', { cookie });
    assert.ok(assets.data.some(asset => asset.project === 'VISOO' && asset.src.includes('wearing-form')));
    const binary = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X+ZkAAAAASUVORK5CYII=', 'base64');
    assert.equal((await send(editor + '/image', { method: 'POST', binary })).status, 401);
    const upload = await send(editor + '/image', { method: 'POST', cookie, binary });
    assert.equal(upload.status, 201);
    assert.ok((await readdir(path.join(storage, 'images'))).includes(upload.data.src.split('/').at(-1)));
    const document = structuredClone(homeStart);
    document.sections[0].items[0].copy.zh = '草稿测试';
    document.sections[2].items[0].src = upload.data.src;
    Object.assign(document.sections[2].layout, { freeform: true, boardRatio: '4 / 3' });
    Object.assign(document.sections[2].items[0].layout, { freeX: 38.2, freeY: 18.5, freeWidth: 25, freeHeight: 40 });
    Object.assign(document.sections[2].items[0].layout, { cropZoom: 1.25, gridX: 'start', gridY: 'center', x: 33.1, height: 'auto' });
    const mutate = (action, revision, origin) => send(editor, { method: 'PUT', cookie, origin, value: { action, revision, document } });
    assert.equal((await mutate('save', '', 'http://different.local')).status, 403);
    const draft = await mutate('save', '');
    assert.equal(draft.status, 200);
    assert.deepEqual((await send(editor, { cookie })).data.draft, document);
    assert.deepEqual(await saved(), homeStackStart);
    assert.equal((await mutate('publish', '')).status, 409);
    const published = await mutate('publish', draft.data.revision);
    assert.equal(published.status, 200);
    assert.deepEqual(await saved(), document);
    assert.deepEqual(published.data.previous, homeStackStart);
    const restored = await mutate('restore', published.data.revision);
    assert.equal(restored.status, 200);
    assert.deepEqual(await saved(), homeStackStart);
    assert.deepEqual(restored.data.draft, document);
  } finally { await rm(storage, { recursive: true, force: true }); }
});
