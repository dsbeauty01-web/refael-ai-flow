// MetaPerson "Humanoid model with facial rig" GLB (172 MB) -> phone-size GLB for live/engine.js
// node fit.mjs in.glb out.glb [bodyTris faceTris scale]   (NODE_PATH-free: run from a folder with @gltf-transform/* and meshoptimizer)
// LOOK='{"head":1.2,"eye":1.25}' node fit.mjs ...  = the improved look (nova3.glb): bigger head and eyes like the approved picture, and the
// colour picture repainted by paint.mjs (brown eyes with sparkle, violet hoodie, peach skin, hot pink hair). Without LOOK the file is as before.
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, meshopt, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier as MS } from 'meshoptimizer';
import sharp from 'sharp';
import { paint } from './paint.mjs';
const LOOK = process.env.LOOK ? JSON.parse(process.env.LOOK) : null;
const [IN, OUT, BT = '34000', FT = '22000', SC = '.70'] = process.argv.slice(2), S = +SC;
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
// how much each point swings: pink hair on the head, nothing under the cap, most at the tips; smoothed so nothing tears
const SW = new Float32Array(n), skinJ = R.listSkins()[0].listJoints().map(j => j.getName()); { const img = sharp(Buffer.from(pr.getMaterial().getBaseColorTexture().getImage())).removeAlpha().raw(), { data, info } = await img.toBuffer({ resolveWithObject: true });
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], x = P[i * 3], z = P[i * 3 + 2]; if (y < 1.44 || y > 1.78) continue; const u = Math.min(info.width - 1, Math.max(0, U[i * 2] * info.width | 0)), v = Math.min(info.height - 1, Math.max(0, U[i * 2 + 1] * info.height | 0)), o = (v * info.width + u) * 3, r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255, mx = Math.max(r, g, b), sat = (mx - Math.min(r, g, b)) / (mx || 1); if (r !== mx || sat < .38 || b < g || (b - g) / (r - g + 1e-6) > .75 || (moved[i] && Math.abs(x) < .10)) continue; const k = Math.min(1, Math.max(0, (1.74 - y) / .22)); SW[i] = k * k * (3 - 2 * k); }
  const wk = new Map(), id = new Int32Array(n); for (let i = 0; i < n; i++) { const k = key(i); if (!wk.has(k)) wk.set(k, wk.size); id[i] = wk.get(k); } let a = new Float32Array(wk.size); for (let i = 0; i < n; i++) a[id[i]] = Math.max(a[id[i]], SW[i]);
  for (let q = 0; q < 8; q++) { const s = new Float32Array(a.length), c = new Float32Array(a.length); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const p0 = id[I[t + e]], p1 = id[I[t + (e + 1) % 3]]; s[p0] += a[p1]; s[p1] += a[p0]; c[p0]++; c[p1]++; } for (let i = 0; i < a.length; i++) if (c[i]) a[i] = (a[i] + s[i] / c[i]) / 2; } let h = 0; const hb = skinJ.indexOf('Head'), hw = new Float32Array(a.length); for (let i = 0; i < n; i++) { let v = 0; for (let c = 0; c < 4; c++) if (J[i * 4 + c] === hb) v += W[i * 4 + c]; hw[id[i]] = v; } /* the hood hangs on the back bones: it stays */
  for (let i = 0; i < n; i++) { const v = Math.min(1, Math.max(0, (hw[id[i]] - .45) / .45)); SW[i] = a[id[i]] * v; if (SW[i] > .02) h++; } console.log('hair points', h); }
if (LOOK) { /* kid proportions, as in the approved picture: her head is 1/5 of her height there, the maker gave 1/6 and small eye openings.
     Eyes: everything near an eye (ball, lids, lashes, brow) grows around the eye; head: every point grows around the head bone by its head weight. Face shapes grow with their points. */
  const sc = new Float32Array(n).fill(1), sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, hb = skinJ.indexOf('Head'), hp = R.listSkins()[0].listJoints()[hb].getWorldTranslation();
  if (LOOK.eye) for (const ex of [.0498, -.0497]) { const c = [ex, 1.6909 + (LOOK.eyeY || 0), .085], r0 = .032, r1 = LOOK.eyeR || .072; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]); if (d >= r1) continue; const k = 1 + (LOOK.eye - 1) * sm((r1 - d) / (r1 - r0)); for (let q = 0; q < 3; q++) P[i * 3 + q] = c[q] + (P[i * 3 + q] - c[q]) * k; sc[i] *= k; } }
  if (LOOK.head) for (let i = 0; i < n; i++) { let w = 0; for (let c = 0; c < 4; c++) if (J[i * 4 + c] === hb) w += W[i * 4 + c]; if (!w) continue; const k = 1 + (LOOK.head - 1) * w; for (let q = 0; q < 3; q++) P[i * 3 + q] = hp[q] + (P[i * 3 + q] - hp[q]) * k; sc[i] *= k; }
  for (const k in M) { const m = M[k]; for (let i = 0; i < n; i++) if (sc[i] !== 1) { m[i * 3] *= sc[i]; m[i * 3 + 1] *= sc[i]; m[i * 3 + 2] *= sc[i]; } }
  const t = pr.getMaterial().getBaseColorTexture(); t.setImage(new Uint8Array(await paint(Buffer.from(t.getImage()), LOOK.paint || {}))).setMimeType('image/png'); console.log('look', JSON.stringify(LOOK)); }
const buf = R.listBuffers()[0], mat = pr.getMaterial(); mesh.removePrimitive(pr); const node = R.listNodes().find(o => o.getMesh() === mesh), skin = node.getSkin();
const make = (nm, idx, morph) => { const map = new Map(), v = []; const ix = Uint32Array.from(idx, i => { let k = map.get(i); if (k === undefined) { k = v.length; map.set(i, k); v.push(i); } return k; }); const pick = (a, c, T = Float32Array, s = 1) => { const o = new T(v.length * c); v.forEach((i, k) => { for (let q = 0; q < c; q++) o[k * c + q] = a[i * c + q] * s; }); return o; }, ac = (a, t) => doc.createAccessor().setArray(a).setType(t).setBuffer(buf);
  const p = doc.createPrimitive().setMaterial(mat).setIndices(ac(ix, 'SCALAR')).setAttribute('POSITION', ac(pick(P, 3, Float32Array, S), 'VEC3')).setAttribute('NORMAL', ac(pick(Nn, 3), 'VEC3')).setAttribute('TEXCOORD_0', ac(pick(U, 2), 'VEC2')).setAttribute('_SWAY', ac(pick(SW, 1), 'SCALAR')).setAttribute('JOINTS_0', ac(pick(J, 4, Uint8Array), 'VEC4')).setAttribute('WEIGHTS_0', ac(pick(W, 4), 'VEC4'));
  const ms = doc.createMesh(nm).addPrimitive(p); if (morph) { const ks = Object.keys(M); for (const k of ks) p.addTarget(doc.createPrimitiveTarget(k).setAttribute('POSITION', ac(pick(M[k], 3, Float32Array, S), 'VEC3'))); ms.setExtras({ targetNames: ks }); ms.setWeights(ks.map(() => 0)); } console.log(nm, v.length, 'points'); return ms; };
node.setMesh(make('head', face, true)).setName('head'); const n2 = doc.createNode('body').setMesh(make('body', body, false)).setSkin(skin); (R.listNodes().find(o => o.listChildren().includes(node)) || { addChild: c => R.listScenes()[0].addChild(c) }).addChild(n2);
// smaller body: bones and their bind pictures shrink with the points
for (const j of skin.listJoints()) j.setTranslation(j.getTranslation().map(x => x * S)); { const a = skin.getInverseBindMatrices(), m = Float32Array.from(a.getArray()); for (let i = 0; i < m.length; i += 16) { m[i + 12] *= S; m[i + 13] *= S; m[i + 14] *= S; } a.setArray(m); }
await doc.transform(prune({ keepExtras: true }), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /baseColor/, resize: [2048, 2048], quality: 86 }), textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normal|metallic/, resize: [1024, 1024], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 14 }));
await io.write(OUT, doc);
