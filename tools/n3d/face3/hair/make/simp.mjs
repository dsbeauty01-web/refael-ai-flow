// node simp.mjs POS.f32 IDX.u32 TARGET_TRIANGLES OUT.u32 [ATTR.f32 NATTR WEIGHT] [prune] : reduce with meshoptimizer; points stay where they are (no new points), seams of doubled points are kept
import { MeshoptSimplifier as S } from 'meshoptimizer'; import fs from 'fs';
const [P, I, N, O, A, NA, AW, PR] = process.argv.slice(2); await S.ready; const rd = (f, C) => { const b = fs.readFileSync(f); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const pos = rd(P, Float32Array); let idx = rd(I, Uint32Array), r;
if (PR && +PR > 0) { idx = S.simplifyPrune(idx, pos, 3, +PR); }
if (A && A !== '-') r = S.simplifyWithAttributes(idx, pos, 3, rd(A, Float32Array), +NA, Array(+NA).fill(+AW), null, N * 3, 1, []); else r = S.simplify(idx, pos, 3, N * 3, 1, []);
fs.writeFileSync(O, Buffer.from(r[0].buffer, r[0].byteOffset, r[0].byteLength)); console.log('simp', idx.length / 3, '->', r[0].length / 3, 'err', r[1].toFixed(5));
