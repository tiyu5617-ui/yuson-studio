// Creates a web copy only. The supplied GLB and its mesh are never overwritten.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const require = createRequire(import.meta.url);
const sharp = require('../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp');
const source = process.argv[2];
if (!source) throw new Error('Pass the path to the original GLB.');
const bytes = await readFile(source);
if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2) throw new Error('Expected GLB 2.0.');
const jsonLength = bytes.readUInt32LE(12);
const document = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString());
const binary = bytes.subarray(28 + jsonLength);
const chunks = [];
let offset = 0;
const append = chunk => {
  const start = offset;
  chunks.push(chunk);
  offset += chunk.length;
  const padding = (4 - offset % 4) % 4;
  if (padding) { chunks.push(Buffer.alloc(padding)); offset += padding; }
  return { byteOffset: start, byteLength: chunk.length };
};
const imageViews = new Map(document.images.map(image => [image.bufferView, image]));
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
let fallbackLength = 0;
const output = new URL('../public/models/', import.meta.url);
await mkdir(output, { recursive: true });
for (const [index, view] of document.bufferViews.entries()) {
  let chunk = binary.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  const image = imageViews.get(index);
  const accessor = document.accessors.find(accessor => accessor.bufferView === index);
  if (!image && accessor) {
    const components = { VEC2: 2, VEC3: 3, SCALAR: 1 }[accessor.type];
    const stride = view.byteStride ?? components * 4;
    assert.equal(chunk.length, accessor.count * stride);
    // Byte-exact compression, not decimation or lossy quantization.
    const mode = accessor.type === 'SCALAR' ? 'INDICES' : 'ATTRIBUTES';
    const compressed = MeshoptEncoder.encodeGltfBuffer(chunk, accessor.count, stride, mode, 0);
    const roundTrip = new Uint8Array(chunk.length);
    MeshoptDecoder.decodeGltfBuffer(roundTrip, accessor.count, stride, compressed, mode);
    assert.ok(Buffer.from(roundTrip).equals(chunk), `Mesh buffer ${index} must remain byte-exact.`);
    const location = append(Buffer.from(compressed));
    view.buffer = 1;
    view.byteOffset = fallbackLength;
    fallbackLength += chunk.length;
    view.extensions = { ...view.extensions, EXT_meshopt_compression: { buffer: 0, ...location, byteStride: stride, count: accessor.count, mode } };
    console.log(`Mesh buffer ${index}: ${chunk.length} -> ${compressed.length} bytes, byte-exact.`);
    continue;
  }
  if (image) {
    const metadata = await sharp(chunk).metadata();
    // Lossless WebP at 2K preserves the normal/roughness channels; no mesh simplification.
    chunk = await sharp(chunk).resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp({ lossless: true, effort: 5 }).toBuffer();
    image.mimeType = 'image/webp';
    console.log(`${image.name}: ${metadata.width}x${metadata.height}, ${view.byteLength} -> ${chunk.length} bytes`);
  }
  Object.assign(view, append(chunk));
}
// WebP is fully embedded, so no external texture URLs or third-party requests.
document.extensionsUsed = [...new Set([...(document.extensionsUsed ?? []), 'EXT_texture_webp', 'EXT_meshopt_compression'])];
document.extensionsRequired = [...new Set([...(document.extensionsRequired ?? []), 'EXT_texture_webp', 'EXT_meshopt_compression'])];
for (const texture of document.textures) {
  texture.extensions = { ...texture.extensions, EXT_texture_webp: { source: texture.source } };
  delete texture.source;
}
document.buffers[0].byteLength = offset;
document.buffers[1] = { byteLength: fallbackLength, extensions: { EXT_meshopt_compression: { fallback: true } } };
const json = Buffer.from(JSON.stringify(document));
const jsonPadding = Buffer.alloc((4 - json.length % 4) % 4, 0x20);
const body = Buffer.concat(chunks);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + jsonPadding.length + body.length, 8);
header.writeUInt32LE(json.length + jsonPadding.length, 12); header.writeUInt32LE(0x4e4f534a, 16);
const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(body.length, 0); binHeader.writeUInt32LE(0x004e4942, 4);
const result = Buffer.concat([header, json, jsonPadding, binHeader, body]);
await writeFile(new URL('yuson-avatar.glb', output), result);
console.log(`Web avatar: ${(bytes.length / 1048576).toFixed(1)} -> ${(result.length / 1048576).toFixed(1)} MiB. All ${document.accessors[0].count} vertices preserved.`);
