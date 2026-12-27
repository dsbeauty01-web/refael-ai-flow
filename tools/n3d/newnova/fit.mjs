// MetaPerson "Humanoid model with facial rig" GLB (172 MB) -> phone-size GLB for live/engine.js
// node fit.mjs in.glb out.glb [bodyTris faceTris scale]   (NODE_PATH-free: run from a folder with @gltf-transform/* and meshoptimizer)
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, meshopt, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier as MS } from 'meshoptimizer';
import sharp from 'sharp';
const [IN, OUT, BT = '34000', FT = '22000', SC = '.62'] = process.argv.slice(2), S = +SC;
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MS.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(IN), R = doc.getRoot(), mesh = R.listMeshes()[0], pr = mesh.listPrimitives()[0], names = mesh.getExtras().targetNames;
const P = Float32Array.from(pr.getAttribute('POSITION').getArray()), Nn = pr.getAttribute('NORMAL').getArray(), U = pr.getAttribute('TEXCOORD_0').getArray(), J = pr.getAttribute('JOINTS_0').getArray(), W0 = pr.getAttribute('WEIGHTS_0'), n = P.length / 3;
const W = new Float32Array(n * 4); for (let i = 0, e = []; i < n; i++) { W0.getElement(i, e); W.set(e, i * 4); }
const REN = { PP: 'viseme_PP', FF: 'viseme_FF', TH: 'viseme_TH', DD: 'viseme_DD', kk: 'viseme_kk', CH: 'viseme_CH', SS: 'viseme_SS', nn: 'viseme_nn', RR: 'viseme_RR', aa: 'viseme_aa', E: 'viseme_E', ih: 'viseme_I', oh: 'viseme_O', ou: 'viseme_U' };
const M = {}; pr.listTargets().forEach((t, i) => { const a = t.getAttribute('POSITION'), o = new Float32Array(n * 3); for (let k = 0, e = []; k < n; k++) { a.getElement(k, e); o.set(e, k * 3); } M[REN[names[i]] || names[i]] = o; });
const mixm = o => { const r = new Float32Array(n * 3); for (const k in o) { const m = M[k]; if (!m) throw k; for (let i = 0; i < r.length; i++) r[i] += m[i] * o[k]; } return r; };
M.smileSoft = mixm({ mouthSmileLeft: .9, mouthSmileRight: .9, mouthDimpleLeft: .3, mouthDimpleRight: .3, cheekSquintLeft: .25, cheekSquintRight: .25 }); M.mouthOpen = mixm({ jawOpen: .42, mouthUpperUpLeft: .45, mouthUpperUpRight: .45 });
// she came out a bit stern: a soft smile and lifted inner brows become her resting face
const rest = mixm({ smileSoft: .5, browInnerUp: .32, eyeWideLeft: .35, eyeWideRight: .35 }); for (let i = 0; i < rest.length; i++) P[i] += rest[i];
const moved = new Uint8Array(n); for (const k in M) for (let i = 0; i < n; i++) if (Math.abs(M[k][i * 3]) + Math.abs(M[k][i * 3 + 1]) + Math.abs(M[k][i * 3 + 2]) > 2e-5) moved[i] = 1;
let I = Uint32Array.from(pr.getIndices().getArray()); const F = [], Bd = []; for (let t = 0; t < I.length; t += 3) (moved[I[t]] || moved[I[t + 1]] || moved[I[t + 2]] ? F : Bd).push(I[t], I[t + 1], I[t + 2]);
// the ring where face and body meet stays exactly as it is, so there is no crack
const inF = new Uint8Array(n), lock = new Uint8Array(n); F.forEach(i => inF[i] = 1); Bd.forEach(i => { if (inF[i]) lock[i] = 1; });
const key = i => P[i * 3].toFixed(5) + P[i * 3 + 1].toFixed(5) + P[i * 3 + 2].toFixed(5), lk = new Set(); for (let i = 0; i < n; i++) if (lock[i]) lk.add(key(i)); for (let i = 0; i < n; i++) if (lk.has(key(i))) lock[i] = 1;
const simp = (idx, tris, keys, wn) => { const st = 5 + keys.length * 3, A = new Float32Array(n * st), w = [wn, wn, wn, .5, .5, ...keys.flatMap(() => [30, 30, 30])]; for (let i = 0; i < n; i++) { const o = i * st; A[o] = Nn[i * 3]; A[o + 1] = Nn[i * 3 + 1]; A[o + 2] = Nn[i * 3 + 2]; A[o + 3] = U[i * 2]; A[o + 4] = U[i * 2 + 1]; keys.forEach((k, q) => { for (let c = 0; c < 3; c++) A[o + 5 + q * 3 + c] = M[k][i * 3 + c]; }); }
  const [r, e] = MS.simplifyWithAttributes(Uint32Array.from(idx), P, 3, A, st, w, lock, tris * 3, .05, []); console.log(idx.length / 3, '->', r.length / 3, 'error', e); return r; };
const face = simp(F, +FT, ['jawOpen', 'smileSoft', 'eyeBlinkLeft', 'eyeBlinkRight', 'viseme_O', 'browInnerUp'], .5), body = simp(Bd, +BT, [], .4);
const buf = R.listBuffers()[0], mat = pr.getMaterial(); mesh.removePrimitive(pr); const node = R.listNodes().find(o => o.getMesh() === mesh), skin = node.getSkin();
const make = (nm, idx, morph) => { const map = new Map(), v = []; const ix = Uint32Array.from(idx, i => { let k = map.get(i); if (k === undefined) { k = v.length; map.set(i, k); v.push(i); } return k; }); const pick = (a, c, T = Float32Array, s = 1) => { const o = new T(v.length * c); v.forEach((i, k) => { for (let q = 0; q < c; q++) o[k * c + q] = a[i * c + q] * s; }); return o; }, ac = (a, t) => doc.createAccessor().setArray(a).setType(t).setBuffer(buf);
  const p = doc.createPrimitive().setMaterial(mat).setIndices(ac(ix, 'SCALAR')).setAttribute('POSITION', ac(pick(P, 3, Float32Array, S), 'VEC3')).setAttribute('NORMAL', ac(pick(Nn, 3), 'VEC3')).setAttribute('TEXCOORD_0', ac(pick(U, 2), 'VEC2')).setAttribute('JOINTS_0', ac(pick(J, 4, Uint8Array), 'VEC4')).setAttribute('WEIGHTS_0', ac(pick(W, 4), 'VEC4'));
  const ms = doc.createMesh(nm).addPrimitive(p); if (morph) { const ks = Object.keys(M); for (const k of ks) p.addTarget(doc.createPrimitiveTarget(k).setAttribute('POSITION', ac(pick(M[k], 3, Float32Array, S), 'VEC3'))); ms.setExtras({ targetNames: ks }); ms.setWeights(ks.map(() => 0)); } console.log(nm, v.length, 'points'); return ms; };
node.setMesh(make('head', face, true)).setName('head'); const n2 = doc.createNode('body').setMesh(make('body', body, false)).setSkin(skin); (R.listNodes().find(o => o.listChildren().includes(node)) || { addChild: c => R.listScenes()[0].addChild(c) }).addChild(n2);
// smaller body: bones and their bind pictures shrink with the points
for (const j of skin.listJoints()) j.setTranslation(j.getTranslation().map(x => x * S)); { const a = skin.getInverseBindMatrices(), m = Float32Array.from(a.getArray()); for (let i = 0; i < m.length; i += 16) { m[i + 12] *= S; m[i + 13] *= S; m[i + 14] *= S; } a.setArray(m); }
await doc.transform(prune({ keepExtras: true }), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /baseColor/, resize: [2048, 2048], quality: 86 }), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normal|metallic/, resize: [1024, 1024], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 14 }));
await io.write(OUT, doc);
