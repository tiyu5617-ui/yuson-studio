import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const bytes = await readFile(new URL('../public/models/yuson-avatar.glb', import.meta.url));
assert.equal(bytes.readUInt32LE(0), 0x46546c67);
assert.equal(bytes.readUInt32LE(4), 2);
assert.equal(bytes.readUInt32LE(8), bytes.length);
const jsonLength = bytes.readUInt32LE(12);
const document = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString());
const binaryLength = bytes.readUInt32LE(20 + jsonLength);
const binary = bytes.subarray(28 + jsonLength);
await MeshoptDecoder.ready;
assert.equal(document.buffers[0].byteLength, binaryLength);
assert.equal(document.scenes.length, 1);
assert.equal(document.meshes.length, 1);
assert.equal(document.meshes[0].primitives.length, 1);
assert.equal(document.accessors[0].count, 890189);
assert.equal(document.accessors[3].count / 3, 1499976);
assert.ok(document.nodes[0].rotation[0] > 0.707 && document.nodes[0].rotation[0] < 0.708);
for (const view of document.bufferViews) {
    assert.equal(view.byteOffset % 4, 0);
    assert.ok(view.byteOffset + view.byteLength <= document.buffers[view.buffer].byteLength);
    const compressed = view.extensions?.EXT_meshopt_compression;
    if (compressed) {
        assert.ok(compressed.byteOffset + compressed.byteLength <= binaryLength);
        const target = new Uint8Array(view.byteLength);
        MeshoptDecoder.decodeGltfBuffer(target, compressed.count, compressed.byteStride, binary.subarray(compressed.byteOffset, compressed.byteOffset + compressed.byteLength), compressed.mode);
    }
}
for (const image of document.images) {
    assert.equal(image.mimeType, 'image/webp');
    assert.equal(image.uri, undefined);
}
const entry = await readFile(new URL('../public/models/entry-avatar.glb', import.meta.url));
assert.equal(entry.readUInt32LE(0), 0x46546c67);
assert.equal(entry.readUInt32LE(4), 2);
assert.equal(entry.readUInt32LE(8), entry.length);
assert.ok(entry.length < bytes.length / 12);
const entryJsonLength = entry.readUInt32LE(12);
const entryModel = JSON.parse(entry.subarray(20, 20 + entryJsonLength).toString());
assert.deepEqual(entryModel.nodes, document.nodes);
assert.deepEqual(entryModel.materials, document.materials);
assert.ok(entryModel.accessors[3].count / 3 <= 50_000);
const entryBinary = entry.subarray(28 + entryJsonLength);
for (const view of entryModel.bufferViews) {
    const compression = view.extensions?.EXT_meshopt_compression;
    if (!compression) continue;
    const { count, byteStride, byteOffset, byteLength, mode } = compression;
    assert.ok(byteOffset + byteLength <= entryBinary.length);
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(view.byteLength), count, byteStride,
        entryBinary.subarray(byteOffset, byteOffset + byteLength), mode);
}

const [about, menu, shell, renderer] = await Promise.all([
    readFile(new URL('../components/about-page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/reference-gallery.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/site-entry.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../lib/site-entry-avatar.ts', import.meta.url), 'utf8'),
]);
assert.doesNotMatch(about, /AvatarModel|about-avatar\.webp/);
assert.doesNotMatch(menu, /AvatarModel/);
assert.match(shell, /models\/entry-avatar\.glb/);
assert.match(renderer, /cancelAnimationFrame\(frame\)/);
assert.match(renderer, /renderer\?\.dispose\(\)/);
console.log('Avatar: original GLB and lightweight entry mesh verified. The model is used by the launch screen.');
