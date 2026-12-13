// node scripts/build-visoo.mjs <Rhino export directory>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MeshoptEncoder as encoder } from 'meshoptimizer/encoder';

await encoder.ready;
const ext = 'EXT_meshopt_compression';
const gltf = {
  asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0, 1, 2] }],
  nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [],
  extensionsUsed: [ext], extensionsRequired: [ext],
  buffers: [{ byteLength: 0 }, { byteLength: 0, extensions: { [ext]: { fallback: true } } }],
};
const chunks = [];
function accessor(data, type, componentType, count, stride, metadata = {}, filter = 'NONE') {
  const indices = type === 'SCALAR';
  const mode = indices ? 'TRIANGLES' : 'ATTRIBUTES';
  const compressed = encoder.encodeGltfBuffer(new Uint8Array(data.buffer), count, stride, mode);
  const [binary, fallback] = gltf.buffers;
  const bufferView = gltf.bufferViews.push({
    buffer: 1, byteOffset: fallback.byteLength, byteLength: data.byteLength,
    byteStride: indices ? undefined : stride, target: indices ? 34963 : 34962,
    extensions: { [ext]: { buffer: 0, byteOffset: binary.byteLength, byteLength: compressed.length,
      byteStride: stride, count, mode, filter } },
  }) - 1;
  const pad = (4 - compressed.length % 4) % 4;
  chunks.push(compressed, Buffer.alloc(pad));
  binary.byteLength += compressed.length + pad;
  fallback.byteLength += (data.byteLength + 3) & ~3;
  return gltf.accessors.push({ bufferView, type, componentType, count, ...metadata }) - 1;
}

const finishes = [
  'pad lens lens silver silver temple silver silver silver temple',
  'shell led shell silver optics optics optics black optics optics satin window optics print print print print print silver silver silver',
  'shell led silver optics optics optics print print print print print black optics optics satin window optics silver silver silver',
];
const origin = [-1915.073, -10, 0];
let triangles = 0;
for (const [mesh, file] of ['眼镜主题','左摄像头','右摄像头'].entries()) {
  const groups = readFileSync(join(process.argv[2], file + '.obj'), 'utf8').split('usemtl ').slice(1);
  if (groups.length !== [23,21,20][mesh]) throw Error('Unexpected Rhino material order');
  const translation = [[0,0,0],[-70,0,-6],[70,0,-6]][mesh];
  gltf.nodes.push({ name: ['Frame','Left','Right'][mesh], mesh, translation, extras: { origin, file } });
  const primitives = [];
  let base = 1;
  for (const [index, group] of groups.entries()) {
    const positions = [], normals = [], faces = [];
    for (const line of group.split(/\r?\n/)) {
      const [kind, ...values] = line.split(' ');
      if (kind === 'v') positions.push(...values.map((x,j) => +x - origin[j] - translation[j]));
      if (kind === 'vn') normals.push(...values.map(Number), 0);
      if (kind !== 'f') continue;
      const face = values.map(token => {
        const [p, , n] = token.split('/').map(Number);
        if (p !== n || p < base || p >= base + positions.length/3) throw Error(token);
        return p-base;
      });
      for (let j=2; j<face.length; j++) faces.push(face[0], face[j-1], face[j]);
    }
    const count = positions.length/3;
    if (normals.length !== count*4 || !count || count>65535) throw Error(file);
    base += count;
    triangles += faces.length/3;
    const pos = new Float32Array(positions);
    const bound = fn => [0,1,2].map(j => fn(...pos.filter((_,i) => i%3===j)));
    const attributes = {
      POSITION: accessor(pos,'VEC3',5126,count,12,{ min: bound(Math.min), max: bound(Math.max) }),
      NORMAL: accessor(encoder.encodeFilterOct(new Float32Array(normals), count, 4, 8),
        'VEC3',5120,count,4,{ normalized:true },'OCTAHEDRAL'),
    };
    const indices = accessor(new Uint16Array(faces),'SCALAR',5123,faces.length,2);
    const name = finishes[mesh].split(' ')[index] ?? 'print';
    let material = gltf.materials.findIndex(m => m.name===name);
    if (material < 0) material = gltf.materials.push({ name })-1;
    primitives.push({ attributes, indices, material });
  }
  gltf.meshes.push({ primitives });
  console.log(file, base-1, 'vertices');
}
gltf.extensionsUsed.push('KHR_mesh_quantization');
gltf.extensionsRequired.push('KHR_mesh_quantization');
const json = Buffer.from(JSON.stringify(gltf));
const length = (json.length+3)&~3;
const bin = gltf.buffers[0].byteLength;
const words = (...values) => Buffer.from(new Uint32Array(values).buffer);
writeFileSync('public/media/visoo.glb', Buffer.concat([
  words(0x46546c67,2,28+length+bin,length,0x4e4f534a),json,Buffer.alloc(length-json.length,32),
  words(bin,0x004e4942),...chunks,
]));
console.log(triangles, 'triangles', bin, 'compressed bytes');
