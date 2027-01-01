// NOVA-WRAP body (run B): what the baked pictures depend on, in a form that survives packing again (packing reorders points and rounds UVs): for Jacket and Trousers the count of triangles, the UV area and where the UV points lie on a 16 x 16 grid; and the names of the pictures. node uvsum.mjs IN.glb -> one JSON line
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'; 
await MeshoptDecoder.ready; const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(process.argv[2]), R = doc.getRoot(), o = {};
for (const n of ['Jacket', 'Trousers']) { const m = R.listMeshes().find(m => m.getName() === n); if (!m) continue; const p = m.listPrimitives()[0], uv = p.getAttribute('TEXCOORD_0'), idx = p.getIndices().getArray(), G = 16, h = new Array(G * G).fill(0), e = [], f = []; let area = 0;
  for (let i = 0; i < uv.getCount(); i++) { uv.getElement(i, e); h[Math.min(G - 1, Math.max(0, Math.floor(e[1] * G))) * G + Math.min(G - 1, Math.max(0, Math.floor(e[0] * G)))]++; }
  for (let i = 0; i < idx.length; i += 3) { uv.getElement(idx[i], e); const a = [...e]; uv.getElement(idx[i + 1], e); const b = [...e]; uv.getElement(idx[i + 2], f); area += Math.abs((b[0] - a[0]) * (f[1] - a[1]) - (f[0] - a[0]) * (b[1] - a[1])) / 2; }
  o[n] = { points: uv.getCount(), triangles: idx.length / 3, area: +area.toFixed(4), hist: h }; }
for (const t of ['A_color2', 'B_color2']) o['pic_' + t] = R.listTextures().some(x => x.getName() === t);
console.log(JSON.stringify(o));
