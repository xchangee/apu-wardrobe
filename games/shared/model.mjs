import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import sharp from 'sharp';

// The two games use different budgets for curls and short fibres. Sample
// complete tufts, with all their joint weights, including two-tone meshes
// that share index accessors. All original clips and joints survive.
export async function simplify(input, {curls, fibres, quality, level}) {
  const end = 20 + input.readUInt32LE(12);
  const doc = JSON.parse(input.toString('utf8', 20, end));
  assert.equal(doc.animations.length, 8);
  assert.equal(doc.skins[0].joints.length, 159);
  const views = doc.bufferViews.map(view => {
    const i = end + 8 + (view.byteOffset ?? 0);
    return input.subarray(i, i + view.byteLength);
  });
  const visited = new Set();
  for (const mesh of doc.meshes.filter(m => m.primitives.length > 1)) {
    const curly = mesh.name === 'Lambswool curls';
    for (const prim of mesh.primitives) {
      const count = doc.accessors[prim.attributes.POSITION].count;
      const original = curly ? 46891 : count / 4;
      const stride = count / original;
      const step = curly ? curls : fibres;
      const kept = Math.ceil(original / step);
      for (const id of [...Object.values(prim.attributes), prim.indices]) {
        if (visited.has(id)) continue;
        visited.add(id);
        const a = doc.accessors[id];
        const view = views[a.bufferView];
        const width = view.length / original;
        assert(!a.byteOffset && !doc.bufferViews[a.bufferView].byteStride && Number.isInteger(width));
        const out = Buffer.alloc(kept * width);
        for (let i = 0; i < kept; i++) {
          const start = i * step * width;
          view.copy(out, i * width, start, start + width);
        }
        a.count = a.count / original * kept;
        if (id === prim.indices) {
          const Type = a.componentType === 5123 ? Uint16Array : Uint32Array;
          const indices = new Type(out.buffer, out.byteOffset, a.count);
          const perTuft = a.count / kept;
          for (let i = 0; i < a.count; i++) {
            indices[i] -= Math.floor(i / perTuft) * (step - 1) * stride;
            assert(indices[i] < kept * stride);
          }
          delete a.max;
          delete a.min;
        }
        if (id === prim.attributes.POSITION) {
          assert.equal(a.componentType, 5126);
          const coords = new Float32Array(out.buffer, out.byteOffset, a.count * 3);
          a.min = [Infinity, Infinity, Infinity];
          a.max = [-Infinity, -Infinity, -Infinity];
          for (let i = 0; i < coords.length; i++) {
            a.min[i % 3] = Math.min(a.min[i % 3], coords[i]);
            a.max[i % 3] = Math.max(a.max[i % 3], coords[i]);
          }
        }
        views[a.bufferView] = out;
      }
    }
  }
  for (const image of doc.images) {
    const v = image.bufferView;
    const width = image.name.includes('Fleece') ? 1024 : 512;
    views[v] = await sharp(views[v]).resize({width, withoutEnlargement: true})
      .jpeg({quality, chromaSubsampling: '4:4:4'}).toBuffer();
    image.mimeType = 'image/jpeg';
  }
  const align = n => (n + 3) & ~3;
  let size = 0;
  for (const [i, view] of doc.bufferViews.entries()) {
    view.byteLength = views[i].length;
    view.byteOffset = size;
    size += align(view.byteLength);
  }
  doc.buffers[0].byteLength = size;
  const json = Buffer.from(JSON.stringify(doc));
  const at = 20 + align(json.length);
  const glb = Buffer.alloc(at + 8 + size);
  glb.write('glTF');
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(at - 20, 12);
  glb.write('JSON', 16);
  glb.fill(32, 20, at);
  json.copy(glb, 20);
  glb.writeUInt32LE(size, at);
  glb.write('BIN', at + 4);
  views.forEach((view, i) => view.copy(glb, at + 8 + doc.bufferViews[i].byteOffset));
  return gzipSync(glb, {level});
}
