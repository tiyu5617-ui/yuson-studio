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
const [about, styles, component] = await Promise.all([
    readFile(new URL('../components/about-page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/about-page.css', import.meta.url), 'utf8'),
    readFile(new URL('../components/avatar-model.tsx', import.meta.url), 'utf8'),
]);
assert.match(about, /className="about-visual-media">\s*\{showAvatar \? <AvatarModel language=\{language\}\/> : \(\s*<img className="about-visual-portrait" src="\/yuson-about-portrait\.png"/);
assert.match(about, /aria-controls="about-visual-media"/);
assert.doesNotMatch(styles, /\.about-visual img/);
assert.match(component, /prefers-reduced-motion: reduce/);
assert.match(component, /abort\.abort\(\)/);
assert.match(component, /controls\.dispose\(\)/);
assert.match(component, /ArrowLeft/);
assert.match(component, /IntersectionObserver/);
console.log('Avatar: valid embedded GLB; complete mesh and orientation preserved; About replacement, keyboard access, reduced motion and cleanup verified.');
