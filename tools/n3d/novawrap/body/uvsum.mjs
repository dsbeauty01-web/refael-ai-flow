// NOVA-WRAP body (run B): a short sum over what the baked pictures depend on (UVs and triangle lists of Jacket and Trousers, names of the pictures). node uvsum.mjs IN.glb -> one JSON line
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'; import crypto from 'crypto';
await MeshoptDecoder.ready; const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(process.argv[2]), R = doc.getRoot(), o = {};
for (const n of ['Jacket', 'Trousers']) { const m = R.listMeshes().find(m => m.getName() === n); if (!m) continue; const p = m.listPrimitives()[0], uv = p.getAttribute('TEXCOORD_0'), h = crypto.createHash('sha256'), e = []; for (let i = 0; i < uv.getCount(); i++) { uv.getElement(i, e); h.update(e.map(x => x.toFixed(4)).join(',')); } h.update(Buffer.from(new Uint32Array(p.getIndices().getArray()).buffer)); o[n] = uv.getCount() + ':' + h.digest('hex').slice(0, 16); }
for (const t of ['A_color2', 'B_color2']) o['pic_' + t] = R.listTextures().some(x => x.getName() === t);
console.log(JSON.stringify(o));
