/* Body shape dial: new proportions for the same model, done once at load (no new model file).
   shape = { head, arm, leg, shoulder, hand } , 1 = as the model came. Points, face shapes and bones move together. */
import * as T from 'three';

export async function reshape(root, S, breathe = async () => { }) {   /* [n20] in small pieces (breathe), so a talk that is open on the page before is not held up */
  const V = () => new T.Vector3(), W = n => n.getWorldPosition(V()), bones = [], old = new Map(), now = new Map(), F = {};
  root.updateMatrixWorld(true); root.traverse(o => { if (o.isBone) { bones.push(o); old.set(o, W(o)); } });
  const by = Object.fromEntries(bones.map(b => [b.name, b])), inside = (b, n) => { for (; b && b.isBone; b = b.parent) if (b.name === n) return true; return false; };
  /* how a bone's own points grow: all round (head, hands) or only along the bone (arms, legs, shoulders) */
  for (const s of ['Left', 'Right']) {
    for (const [a, b, k] of [['Arm', 'ForeArm', S.arm], ['ForeArm', 'Hand', S.arm], ['UpLeg', 'Leg', S.leg], ['Leg', 'Foot', S.leg], ['Shoulder', 'Arm', S.shoulder]])
      F[s + a] = { k: k || 1, d: old.get(by[s + b]).clone().sub(old.get(by[s + a])).normalize() };
  }
  /* optional, 27 Dec 2026 (pages without these keys are untouched): legT / armT = how thick legs and arms are (across the bone),
     hip = how wide the hips are (the thigh tops move out with them), waist = width of the lower spine */
  for (const s of ['Left', 'Right']) { for (const n of ['UpLeg', 'Leg']) F[s + n].t = S.legT || 1; for (const n of ['Arm', 'ForeArm']) F[s + n].t = S.armT || 1; }
  if (by.LeftUpLeg && S.legTop) for (const s of ['Left', 'Right']) F[s + 'UpLeg'].t = S.legTop;
  const wide = { Hips: S.hip || 1, Spine: S.waist || 1 };
  const rules = new Map(), rule = b => { let r = rules.get(b); if (!r) rules.set(b, r = rule0(b)); return r; }, rule0 = b => F[b.name] || (wide[b.name] && wide[b.name] !== 1 ? { k: 1, d: null, w: wide[b.name] } : { k: inside(b, 'Head') ? S.head || 1 : inside(b, 'LeftHand') || inside(b, 'RightHand') ? S.hand || 1 : 1, d: null });
  const grow = (r, v) => { if (r.w) { v.x *= r.w; v.z *= 1 + (r.w - 1) * .5; return v; } if (!r.d) return v.multiplyScalar(r.k); const a = v.dot(r.d); if (r.t && r.t !== 1) v.addScaledVector(r.d, -a).multiplyScalar(r.t).addScaledVector(r.d, a); return v.addScaledVector(r.d, (r.k - 1) * a); };
  const foot = old.get(by.LeftFoot), up = old.get(by.LeftUpLeg), lift = (up.y - foot.y) * ((S.leg || 1) - 1);          // longer legs: she stands taller
  for (const b of bones) { const p = b.parent.isBone ? b.parent : null; now.set(b, p ? grow(rule(p), old.get(b).clone().sub(old.get(p))).add(now.get(p)) : old.get(b).clone().add(new T.Vector3(0, lift, 0))); }
  const move = (b, v) => grow(rule(b), v.sub(old.get(b))).add(now.get(b));

  /* [n20c] every page of a visit makes the same body from the same file (2.8 s on a slow phone, each time): the finished points stay in the memory of the visit (keep.js) and the next page only copies them */
  let keep = null; try { const K = window.top.location.origin === location.origin ? window.top.__KEEP : window.__KEEP; if (K) keep = K.shape = K.shape || new Map(); } catch (e) { } let nth = 0;
  const skins = []; root.traverse(o => { if (o.isSkinnedMesh) skins.push(o); }); for (const o of skins) {
    await breathe();
    const g = o.geometry, P = g.attributes.position, J = g.attributes.skinIndex, w = g.attributes.skinWeight, n = P.count, mp0 = g.morphAttributes.position, id = JSON.stringify([S, nth++, o.name, n, mp0 ? mp0.length : 0]), kept = keep && keep.get(id); if (kept) { const own = b => new T.BufferAttribute(new Float32Array(b.slice(0)), 3); g.setAttribute('position', own(kept.p)); if (mp0) g.morphAttributes.position = kept.m.map(own); g.boundingBox = g.boundingSphere = null; continue; }
    const out = new Float32Array(n * 3), v = V(), q = V(), sum = V();
    const M = o.skeleton.bones.map((b, i) => new T.Matrix4().multiplyMatrices(b.matrixWorld, o.skeleton.boneInverses[i]).multiply(o.bindMatrix)), top = new Int32Array(n);
    for (let i = 0; i < n; i++) { if (i % 900 === 899) await breathe();
      sum.set(0, 0, 0); let t = 0, best = -1;
      for (let c = 0; c < 4; c++) { const a = w.getComponent(i, c); if (!a) continue; const j = J.getComponent(i, c); v.fromBufferAttribute(P, i).applyMatrix4(M[j]); sum.addScaledVector(move(o.skeleton.bones[j], q.copy(v)), a); t += a; if (a > best) { best = a; top[i] = j; } }
      sum.divideScalar(t || 1).toArray(out, i * 3);
    }
    const lin = M.map(m => new T.Matrix3().setFromMatrix4(m));
    const mp = g.morphAttributes.position; if (mp) { const all = []; for (const a of mp) { if (all.length % 3 === 2) await breathe(); const r = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const b = o.skeleton.bones[top[i]]; grow(rule(b), v.fromBufferAttribute(a, i).applyMatrix3(lin[top[i]])).toArray(r, i * 3); } all.push(new T.BufferAttribute(r, 3)); } g.morphAttributes.position = all; }
    g.setAttribute('position', new T.BufferAttribute(out, 3)); if (keep) keep.set(id, { p: out.buffer.slice(0), m: (mp || []).map((_, i) => g.morphAttributes.position[i].array.buffer.slice(0)) }); g.boundingBox = g.boundingSphere = null;
  }
  for (const b of bones) { b.parent.updateMatrixWorld(true); b.position.copy(b.parent.worldToLocal(now.get(b).clone())); b.updateMatrix(); }
  root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.calculateInverses(); o.bind(o.skeleton, new T.Matrix4()); } });
  return { head: S.head || 1, leg: S.leg || 1, shoulder: S.shoulder || 1, onHead: v => move(by.Head, v) };
}
