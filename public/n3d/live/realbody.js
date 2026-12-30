/* The body of the new Nova: one pose in, bones out. Used by mods/real.js and by the film tools (tools/n3d/realbody).
   A pose = { q: 20 joint turns in the world, from the T-pose (x y z w), r: hips, f: [left, right] ankle, t: [left, right] toe bend, c: 10 finger curls, s: 2 finger spreads }.
   The legs are always worked out from hips and ankles, so a standing foot stays where it is whatever the rest does. */
export const JN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'], NJ = 20;
export const FN = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
export function makeBody(T, root, tpose) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), qt = () => new T.Quaternion(), B = {}, RQ = {}, RP = {}, WQ = {}, armq = qt(), a = qt(), b = qt(), v1 = V(), v2 = V(), v3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), X = V(1, 0, 0), Z = V(0, 0, 1);
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), rq0 = root.getWorldQuaternion(qt()).invert();
  root.traverse(o => { if (o.isBone) { B[o.name] = o; RQ[o.name] = tpose ? tpose.q[o.name].clone() : rq0.clone().multiply(o.getWorldQuaternion(qt())); RP[o.name] = tpose ? tpose.p[o.name].clone() : o.getWorldPosition(V()).applyMatrix4(inv); WQ[o.name] = qt(); } });
  const hp = B.Hips.parent; armq.copy(rq0).multiply(hp.getWorldQuaternion(qt())); const hm = hp.matrixWorld.clone().premultiply(inv).invert();
  const len = (p, q) => RP[p].distanceTo(RP[q]), L = { u: len('LeftUpLeg', 'LeftLeg'), l: len('LeftLeg', 'LeftFoot') }, HO = ['LeftUpLeg', 'RightUpLeg'].map(n => RP[n].clone().sub(RP.Hips));
  const FING = [0, 1].map(s => FN.map(f => [1, 2, 3].map(n => { const nm = (s ? 'Right' : 'Left') + 'Hand' + f + n, o = B[nm], i = RQ[nm].clone().invert(), d = s ? -1 : 1; return { b: o, q: o.quaternion.clone(), ax: (f === 'Thumb' ? (n === 1 ? V(.95, -.25 * d, -.15 * d) : V(.35, -.55 * d, -.75 * d)).normalize() : V(0, 0, -d)).applyQuaternion(i), sp: V(0, -1, 0).applyQuaternion(i), k: f === 'Thumb' ? [.75, .75, .95][n - 1] : [1.25, 1.55, 1.0][n - 1] }; })));
  const TQ = ['Left', 'Right'].map(S => ({ b: B[S + 'ToeBase'], q: B[S + 'ToeBase'].quaternion.clone(), ax: X.clone().applyQuaternion(RQ[S + 'ToeBase'].clone().invert()) }));
  const put = (n, w, pq) => { WQ[n].copy(w).multiply(RQ[n]); B[n].quaternion.copy(a.copy(pq).invert()).multiply(WQ[n]); };
  const seg = (n, dir, pole, pq) => { v1.copy(dir).negate(); v3.copy(pole).addScaledVector(v1, -pole.dot(v1)).normalize(); v2.crossVectors(v1, v3); b.setFromRotationMatrix(m1.makeBasis(v2, v1, v3)); put(n, b, pq); };
  const PARN = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', LeftShoulder: 'Spine2', LeftArm: 'LeftShoulder', LeftForeArm: 'LeftArm', LeftHand: 'LeftForeArm', RightShoulder: 'Spine2', RightArm: 'RightShoulder', RightForeArm: 'RightArm', RightHand: 'RightForeArm' }, w = qt(), h = qt(), J = [V(), V()], K = V(), D = V(), P = V(), E = V(), HP = V();
  function apply(p) {
    const g = (i, o) => o.set(p.q[i * 4], p.q[i * 4 + 1], p.q[i * 4 + 2], p.q[i * 4 + 3]); g(0, h); HP.copy(p.r); const R = (L.u + L.l) * .9992;
    for (const s of [0, 1]) { J[s].copy(HO[s]).applyQuaternion(h); const dx = p.f[s].x - HP.x - J[s].x, dz = p.f[s].z - HP.z - J[s].z, mx = p.f[s].y + Math.sqrt(Math.max(.01, R * R - dx * dx - dz * dz)) - J[s].y; if (HP.y > mx) HP.y = mx; }
    B.Hips.position.copy(HP).applyMatrix4(hm); put('Hips', h, armq); for (let i = 1; i < 14; i++) { const n = JN[i]; g(i, w); put(n, w, WQ[PARN[n]]); }
    for (const s of [0, 1]) { const S = s ? 'Right' : 'Left', o = K.copy(HP).add(J[s]); D.copy(p.f[s]).sub(o); const d = Math.min(D.length(), R); D.normalize(); g(14 + s * 3, w); P.set(0, 0, 1).applyQuaternion(w); P.addScaledVector(D, -P.dot(D)); if (P.lengthSq() < 1e-4) { g(16 + s * 3, w); P.set(0, 0, 1).applyQuaternion(w); P.addScaledVector(D, -P.dot(D)); } P.normalize();
      const ca = Math.min(1, Math.max(-1, (L.u * L.u + d * d - L.l * L.l) / (2 * L.u * d))), sa = Math.sqrt(1 - ca * ca); E.copy(D).multiplyScalar(ca).addScaledVector(P, sa); seg(S + 'UpLeg', E, P, WQ.Hips); const shin = v2.copy(D).multiplyScalar(d).addScaledVector(E, -L.u).normalize().clone(); seg(S + 'Leg', shin, P, WQ[S + 'UpLeg']); g(16 + s * 3, w); put(S + 'Foot', w, WQ[S + 'Leg']);
      TQ[s].b.quaternion.copy(TQ[s].q).multiply(a.setFromAxisAngle(TQ[s].ax, -p.t[s]));
      for (let f = 0; f < 5; f++) { const c = p.c[s * 5 + f]; for (let n = 0; n < 3; n++) { const k = FING[s][f][n]; k.b.quaternion.copy(k.q).multiply(a.setFromAxisAngle(k.ax, k.k * c)); if (!n && f) k.b.quaternion.multiply(a.setFromAxisAngle(k.sp, p.s[s] * (f - 2.4) * -.11 * (s ? -1 : 1))); } } }
  }
  const pose = () => { const o = { q: new Float32Array(80), r: RP.Hips.clone(), f: [RP.LeftFoot.clone(), RP.RightFoot.clone()], t: [0, 0], c: new Float32Array(10).fill(.2), s: new Float32Array(2) }; for (let i = 0; i < 20; i++) o.q[i * 4 + 3] = 1; return o; };
  return { B, RQ, RP, WQ, L, apply, pose, HP };
}
