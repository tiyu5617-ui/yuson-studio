import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';

const require = createRequire(import.meta.url);
const sharp = require('../node_modules/.pnpm/sharp@0.34.5/node_modules/sharp');
const models = new URL('../public/models/', import.meta.url);
const source = await readFile(new URL('yuson-avatar.glb', models));
const jsonLength = source.readUInt32LE(12);
const gltf = JSON.parse(source.toString('utf8', 20, 20 + jsonLength));
const binary = source.subarray(28 + jsonLength);

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);

const decoded = gltf.accessors.map((accessor, index) => {
  const view = gltf.bufferViews[accessor.bufferView];
  const { count, byteStride, byteOffset, byteLength, mode } = view.extensions.EXT_meshopt_compression;
  const raw = new Uint8Array(view.byteLength);
  MeshoptDecoder.decodeGltfBuffer(raw, count, byteStride, binary.subarray(byteOffset, byteOffset + byteLength), mode);
  return index === 3 ? new Uint32Array(raw.buffer) : new Float32Array(raw.buffer);
});
const [positions, normals, uv, indices] = decoded;
const vertexCount = positions.length / 3;
const attributes = new Float32Array(vertexCount * 5);
for (let i = 0; i < vertexCount; i++) {
  attributes[i * 5] = normals[i * 3];
  attributes[i * 5 + 1] = normals[i * 3 + 1];
  attributes[i * 5 + 2] = normals[i * 3 + 2];
  attributes[i * 5 + 3] = uv[i * 2];
  attributes[i * 5 + 4] = uv[i * 2 + 1];
}
const [reduced] = MeshoptSimplifier.simplifyWithAttributes(
  indices, positions, 3, attributes, 5, [.08, .08, .08, .2, .2], null, 48_000 * 3, .012,
);
const [remap, count] = MeshoptSimplifier.compactMesh(reduced);
const compacted = [positions, normals, uv].map((values, index) => {
  const stride = index === 2 ? 2 : 3;
  const output = new Float32Array(count * stride);
  for (let old = 0; old < vertexCount; old++) {
    const next = remap[old];
    if (next >= count) continue;
    for (let c = 0; c < stride; c++) output[next * stride + c] = values[old * stride + c];
  }
  return output;
});

const chunks = [];
let offset = 0;
let fallbackOffset = 0;
function append(bytes) {
  const location = { byteOffset: offset, byteLength: bytes.length };
  const pad = (4 - bytes.length % 4) % 4;
  chunks.push(bytes, Buffer.alloc(pad));
  offset += bytes.length + pad;
  return location;
}

for (const [index, array] of [...compacted, reduced].entries()) {
  const accessor = gltf.accessors[index];
  accessor.count = index === 3 ? array.length : count;
  const byteStride = index === 3 ? 4 : (index === 2 ? 8 : 12);
  const mode = index === 3 ? 'INDICES' : 'ATTRIBUTES';
  const encoded = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(array.buffer), accessor.count, byteStride, mode, 0);
  const view = gltf.bufferViews[accessor.bufferView];
  view.byteOffset = fallbackOffset;
  view.byteLength = array.byteLength;
  view.extensions.EXT_meshopt_compression = { buffer: 0, ...append(Buffer.from(encoded)), byteStride, count: accessor.count, mode };
  fallbackOffset += array.byteLength;
}

for (const [index, image] of gltf.images.entries()) {
  const view = gltf.bufferViews[image.bufferView];
  const size = index === 2 ? 384 : 768;
  const texture = await sharp(binary.subarray(view.byteOffset, view.byteOffset + view.byteLength))
    .resize(size, size).webp({ quality: index === 0 ? 86 : 82, effort: 5 }).toBuffer();
  Object.assign(view, append(texture));
}
gltf.buffers[0].byteLength = offset;
gltf.buffers[1].byteLength = fallbackOffset;
const json = Buffer.from(JSON.stringify(gltf));
const jsonPadding = Buffer.alloc((4 - json.length % 4) % 4, 0x20);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + jsonPadding.length + offset, 8);
header.writeUInt32LE(json.length + jsonPadding.length, 12);
header.writeUInt32LE(0x4e4f534a, 16);
const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(offset, 0);
binHeader.writeUInt32LE(0x004e4942, 4);
const result = Buffer.concat([header, json, jsonPadding, binHeader, ...chunks]);
await writeFile(new URL('entry-avatar.glb', models), result);
console.log(`Entry avatar: ${(result.length / 1024).toFixed(0)} KiB, ${reduced.length / 3} triangles.`);
