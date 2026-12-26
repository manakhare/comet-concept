// Usage: node scripts/optimize-model.mjs <in.glb> <out.glb> [textureSize] [maxTriangles]
// Detailed (product view): 2048 60000   Lite (showroom rack): 512 15000
// Shrinks Higgsfield GLBs for the web: weld/dedup, meshopt geometry, WebP textures.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, meshopt, textureCompress, center } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [, , input, output, sizeArg, trisArg] = process.argv;
const size = Number(sizeArg || 1024);
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const doc = await io.read(input);
const triangles = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives())
  .reduce((n, p) => n + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0);
const ratio = trisArg ? Math.min(1, Number(trisArg) / triangles) : 1;
// Generators often guess glossy or metallic leather. Shoes are suede, canvas and rubber:
// no metal, and never shinier than soft leather (green = roughness, blue = metalness).
const MIN_ROUGHNESS = 0.6;
for (const material of doc.getRoot().listMaterials()) {
  const texture = material.getMetallicRoughnessTexture();
  if (!texture) continue;
  const { data, info } = await sharp(texture.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += info.channels) {
    data[i + 1] = Math.max(data[i + 1], MIN_ROUGHNESS * 255);
    data[i + 2] = 0;
  }
  const png = await sharp(data, { raw: info }).png().toBuffer();
  texture.setImage(png).setMimeType('image/png');
}

const primitives = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
// Old normals would leave a reduced mesh looking crumpled, so drop them and rebuild below.
if (ratio < 1) for (const p of primitives) p.setAttribute('NORMAL', null);

/** Smooth normals, shared across texture seams so no hard lines appear. */
const rebuildNormals = () => {
  if (ratio === 1) return;
  for (const p of primitives) {
    const pos = p.getAttribute('POSITION').getArray();
    const idx = p.getIndices().getArray();
    const sums = new Map();
    const key = (i) => `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`;
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
      const u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]);
      const v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (let k = 0; k < 3; k++) {
        const id = key(idx[t + k]);
        const sum = sums.get(id) ?? [0, 0, 0];
        n.forEach((x, j) => (sum[j] += x));
        sums.set(id, sum);
      }
    }
    const normals = new Float32Array(pos.length);
    for (let i = 0; i < pos.length / 3; i++) {
      const n = sums.get(key(i)) ?? [0, 1, 0];
      normals.set(n.map((x) => x / (Math.hypot(...n) || 1)), i * 3);
    }
    p.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals).setBuffer(doc.getRoot().listBuffers()[0]));
  }
};

await doc.transform(
  dedup(),
  weld(),
  ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.01 }), rebuildNormals] : []),
  center({ pivot: 'center' }),
  // Fabric weave lives in the colour AND normal maps, so both stay full size.
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 90, slots: /^(baseColor|normal)/ }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size / 2, size / 2], quality: 80, slots: /^(?!baseColor|normal)/ }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
await io.write(output, doc);
console.log('wrote', output);
