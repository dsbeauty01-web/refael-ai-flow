/* CUE KIT (27 Dec 2026): one light language for every movement game. Rules in plain words: tools/n3d/CUES.md.
   The SAME gold band sits on the SAME body part on Nova (3D, on her bones) and on the player (2D, on the camera picture in the You box):
     knees = a band on each knee · hips = a belt · ribs = a chest hoop · shoulders = a band on each shoulder · head = a crown.
   WHEN  = one ring closes on the band and lands exactly on the click (osu-style approach circle), then pops.
   COUNTED = the band jumps green, a ring bursts out with rays and a tick mark, bigger for a better lift. ALMOST = a soft dashed ripple, nothing else.
   A part the camera cannot see gets no light at all (the game shows the kind sign).
   A game hands over a state S every picture:
     { t clock, b beat (whole number = the click), parts [asked now], rings [parts that get the closing ring], done {part: true}, cue bool (ring shown),
       hit {t, part, grade, amp} | null, near {t, part} | null, dim 0..1 (she only watches), rise {part: 0..1 the player's own live rise}, unseen {part: true} }
   Sources: game-cues-lights + game-vfx-juice skills (gold = the only action colour, scale by body, hit-stop, easing, never on the face),
   osu! hit circle (the approach ring), Just Dance (graded word above the dancer, a glow announces the move), CMU ETC rhythm lessons (look-ahead, confirm every input in two senses). */
import * as T from 'three';

export const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'];
export const GOLD = '#ffd23f', GREEN = '#5dff9a', INK = '#34205f', SOFT = '#fff3d6';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const LEAD = .86, POP = .14;                                     // the ring closes for .86 of a count, lands on the click, pops for .14 of a count
export const pulse = b => Math.pow(.5 + .5 * Math.cos(TAU * b), 1.5);   // 0..1, its top exactly on every whole count
/* 1 = far, 0 = landed (on the click). -1 = not shown (the pop after the click is popK) */
export const closing = b => { const f = b - Math.floor(b); return f < POP ? -1 : (1 - f) / LEAD; };
export const popK = b => { const f = b - Math.floor(b); return f < POP ? f / POP : -1; };   // 0..1 just after the click
const easeOut = k => 1 - Math.pow(1 - k, 3), expo = k => k >= 1 ? 1 : 1 - Math.pow(2, -9 * k);
const HIT = .5, NEAR = .42;                                             // seconds a "counted" and an "almost" answer live (vfx skill: 250-450 ms hits, labels 700)
const GRADE = { perfect: 1, good: .72, ok: .5 };

/* ---------------- Nova: bands on her bones ---------------- */
const SPOT = [
  { p: 'knees', bone: 'LeftLeg', to: 'LeftFoot', r: .125, along: .02 }, { p: 'knees', bone: 'RightLeg', to: 'RightFoot', r: .125, along: .02 },
  { p: 'hips', bone: 'Hips', to: 'Spine', r: .30, along: -.02, flip: true }, { p: 'ribs', bone: 'Spine1', to: 'Spine2', r: .285, along: .55, flip: true },
  { p: 'shoulders', bone: 'LeftArm', to: 'LeftForeArm', r: .115, along: .12 }, { p: 'shoulders', bone: 'RightArm', to: 'RightForeArm', r: .115, along: .12 },
  { p: 'head', bone: 'Head', to: null, r: .21, top: .80, flip: true }
];
export function makeNovaCues(X, o = {}) {
  const { B, scene, cam } = X, N = SPOT.length, headTop = o.top ?? (X.CFG.fit ? X.CFG.fit.top : .33), tune = Object.assign({ light: 1, glow: 1, r: 1 }, o);
  for (const s of SPOT) if (!B[s.bone] || s.to && !B[s.to]) return null;   // another skeleton: the game keeps its old lights (no silent half state)
  const band = new T.InstancedMesh(new T.TorusGeometry(1, .15, 7, 30), new T.MeshBasicMaterial({ toneMapped: false }), N);
  /* glow and rings are drawn by one small shader with its own colour and see-through value for every piece. Not "additive" light:
     her room is bright, added light does not show on it. A ring is a gold line with a dark edge, so it reads on any wall and on her clothes. */
  const mat = depthTest => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest, toneMapped: false,
    vertexShader: 'attribute vec4 aC; attribute vec2 aW; varying vec2 vU; varying vec4 vC; varying vec2 vW;\nvoid main(){ vU = uv * 2. - 1.; vC = aC; vW = aW;\n#include <begin_vertex>\n#include <project_vertex>\n}',
    fragmentShader: `varying vec2 vU; varying vec4 vC; varying vec2 vW;
void main(){ float d = length(vU), a; vec3 c = vC.rgb; if (d > 1.) discard;
  if (vW.x < 0.) a = pow(1. - d, 1.6) * vC.a;
  else { float r = 1. - vW.x - vW.y, x = abs(d - r), core = 1. - smoothstep(vW.x * .55, vW.x, x), ink = 1. - smoothstep(vW.x + vW.y * .4, vW.x + vW.y, x); c = mix(vec3(.204, .125, .373), vC.rgb, core); a = max(core, ink * .8) * vC.a; }
  if (a < .004) discard; gl_FragColor = vec4(c, a); }` });
  const quads = (n, depthTest) => { const g = new T.PlaneGeometry(1, 1), aC = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), aW = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('aC', aC); g.setAttribute('aW', aW); const m = new T.InstancedMesh(g, mat(depthTest), n); m.aC = aC; m.aW = aW; return m; };
  const glow = quads(N, true), ring = quads(N * 2, false);                // the glow sits behind the part: her body hides its middle, so it reads as light around the part
  const put = (m, i, pos, size, r, g, b, al, w0, w1) => { m.setMatrixAt(i, m4.compose(pos, cq, s3.setScalar(al > .004 ? size : 0))); m.aC.setXYZW(i, r, g, b, al); m.aW.setXY(i, w0, w1); };
  band.renderOrder = 5; glow.renderOrder = 4; ring.renderOrder = 7;
  for (const m of [band, glow, ring]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; scene.add(m); }
  /* two small real lamps: the part itself turns gold on her body (dark on a slow phone: engine level 2) */
  const lamps = tune.light ? [0, 1].map(() => { const l = new T.PointLight(0xffc247, 0, .7, 2); scene.add(l); return l; }) : [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), cq = new T.Quaternion(), col = new T.Color(), c = new T.Vector3(), d = new T.Vector3(), s3 = new T.Vector3(), toCam = new T.Vector3(), Z = new T.Vector3(0, 0, 1), v = new T.Vector3(), right = new T.Vector3();
  const P = SPOT.map(() => new T.Vector3()), R = new Float32Array(N), cG = new T.Color(GOLD), cV = new T.Color(GREEN), cW = new T.Color('#ffffff'), GD = [1, .80, .22], GR = [.36, 1, .60];
  const amt = Object.fromEntries(PARTS.map(p => [p, 0])); let lastT = 0;
  const scr = w => { v.copy(w).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  function update(S) {
    const dt = cl(S.t - lastT, 0, .1); lastT = S.t; cam.getWorldQuaternion(cq); right.set(1, 0, 0).applyQuaternion(cq);
    const U = c.setFromMatrixPosition(B.Head.matrixWorld).distanceTo(d.setFromMatrixPosition(B.Hips.matrixWorld)) * tune.r;   // her own ruler: hips to head
    const L = pulse(S.b), cK = S.cue ? closing(S.b) : -1, pK = S.cue ? popK(S.b) : -1, hitAge = S.hit ? S.t - S.hit.t : 9, hitK = hitAge < HIT ? hitAge / HIT : -1, gr = S.hit ? GRADE[S.hit.grade] || .5 : 0;
    const nearAge = S.near ? S.t - S.near.t : 9, dim = 1 - .45 * (S.dim || 0), out = window.CUE ? (window.CUE.nova = {}) : null; let li = 0;
    c.setFromMatrixPosition(B.Hips.matrixWorld); const px = 1 / Math.max(20, Math.abs(scr(v.copy(c).add(right))[0] - scr(c)[0])) * cl(innerHeight / 700, 1, 1.8);   // one screen pixel (scaled a little with the screen) in her world
    for (const p of PARTS) amt[p] += ((S.parts.includes(p) ? 1 : 0) - amt[p]) * (1 - Math.exp(-dt * 9));
    SPOT.forEach((s, i) => {
      const b = B[s.bone], a = amt[s.p], done = S.done[s.p] && !S.hide && !S.parts.length, hitOn = hitK >= 0 && (S.hit.part === s.p || S.hit.part === 'all' && a > .5);
      c.setFromMatrixPosition(b.matrixWorld);
      if (s.to) { d.setFromMatrixPosition(B[s.to].matrixWorld).sub(c); const len = d.length(); d.normalize(); c.addScaledVector(d, len * s.along); } else { d.set(0, 1, 0).transformDirection(b.matrixWorld); c.addScaledVector(d, headTop * s.top); }
      if (s.flip && d.y < 0) d.negate();
      toCam.copy(cam.position).sub(c).normalize(); P[i].copy(c); R[i] = s.r * U;
      const show = a > .03 || done || hitOn, wob = nearAge < NEAR && S.near.part === s.p ? Math.sin(nearAge * 38) * .1 * (1 - nearAge / NEAR) : 0;
      /* the band: tilted a little to the camera so a belt shows as an oval, squashed and stretched on a counted lift, white-hot for a moment on the click */
      const sq = hitOn ? 1 + .34 * gr * Math.sin(Math.min(1, hitK * 2.2) * Math.PI) * (1 - hitK) : 1, beat = 1 + .10 * L * a, r = show ? R[i] * (a > .03 || hitOn ? beat * sq * (1 + wob) : .92) : 0;
      d.addScaledVector(toCam, .34).normalize(); q.setFromUnitVectors(Z, d); band.setMatrixAt(i, m4.compose(c, q, s3.setScalar(r)));
      if (hitOn) col.copy(cV).lerp(cW, .55 * (1 - hitK)); else if (a > .03) col.copy(cG).multiplyScalar(.88 + .12 * L).lerp(cW, pK >= 0 && pK < .45 && S.rings.includes(s.p) ? .7 : 0); else col.copy(cV).multiplyScalar(.55);
      band.setColorAt(i, col);
      /* the glow sits behind the part */
      const gk = hitOn ? cl(.75 * (1 - hitK) * gr + .2) : a * (.30 + .34 * L) * dim, gc = hitOn ? GR : GD;
      put(glow, i, v.copy(c).addScaledVector(toCam, -R[i] * 1.15), show && (a > .03 || hitOn) ? R[i] * (5 + 1.5 * L) * tune.glow : 0, gc[0], gc[1], gc[2], gk, -1, 0);
      if (lamps.length && X.level < 2 && a > .5 && li < 2 && (S.parts.length < 3 || s.p === 'hips' || s.p === 'ribs')) { const l = lamps[li++]; l.position.copy(c).addScaledVector(toCam, R[i] + .16); l.intensity = (hitOn ? 1.2 : .2 + .8 * L) * a * dim * .06 * tune.light; }
      if (out && show) (out[s.p] = out[s.p] || []).push({ x: scr(c)[0], y: scr(c)[1], r: Math.hypot(scr(v.copy(c).addScaledVector(right, r))[0] - scr(c)[0], 0), on: a > .5, ring: null, i });
    });
    for (; li < lamps.length; li++) lamps[li].intensity = 0;
    /* one ring for every band: it closes on the band and lands on the click; after a counted lift it bursts out green */
    SPOT.forEach((sp, i) => {
      const p = sp.p, a = amt[p], land = R[i] * 1.32, on = S.cue && a > .5 && S.rings.includes(p), ink = 1.3 * px;
      const line = (k, rho, hw, col, al) => { const o = rho + hw + ink; put(ring, k, P[i], o * 2, col[0], col[1], col[2], al, hw / o, ink / o); };
      if (on && cK >= 0) line(i, land * (1 + (sp.flip ? 1.0 : 1.6) * cK), (1.9 + 1.5 * (1 - cK)) * px, GD, (1 - .4 * cK) * dim);
      else if (on && pK >= 0) line(i, land * (1 + .25 * easeOut(pK)), (3 * (1 - pK) + 1) * px, [1, 1, 1], (1 - pK) * dim);
      else put(ring, i, P[i], 0, 0, 0, 0, 0, 0, 0);
      const hitOn = hitK >= 0 && (S.hit.part === p || S.hit.part === 'all' && on);
      if (hitOn) line(N + i, land * (1 + .9 * gr * expo(hitK)), (2.6 * (1 - hitK) + .8) * px, GR, (1 - hitK) * (1 - hitK)); else put(ring, N + i, P[i], 0, 0, 0, 0, 0, 0, 0);
      if (out && out[p]) { const o = out[p].find(x => x.i === i); if (o) o.ring = on && cK >= 0 ? cK : on && pK >= 0 ? 0 : null; }
    });
    band.instanceMatrix.needsUpdate = band.instanceColor.needsUpdate = true; for (const m of [glow, ring]) { m.instanceMatrix.needsUpdate = m.aC.needsUpdate = m.aW.needsUpdate = true; }
  }
  /* where a part is in her world (for sparks) */
  const where = p => { const ids = SPOT.map((s, i) => s.p === p ? i : -1).filter(i => i >= 0), w = new T.Vector3(); for (const i of ids) w.add(P[i]); return w.multiplyScalar(1 / (ids.length || 1)); };
  return { update, where, band, glow, ring, lamps };
}

/* ---------------- the player: the same bands on the camera picture (2D, You box pixels) ---------------- */
const sprite = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, `rgba(${rgb},.95)`); r.addColorStop(.3, `rgba(${rgb},.5)`); r.addColorStop(.65, `rgba(${rgb},.13)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; };
let GLOW = null;
/* where the bands go, from the body points (box pixels). K = { nose, earL, earR, shL, shR, hipL, hipR, knL, knR } (null = not seen). Returns { part: { at: [[x, y, rx, ry], ...], c: [x, y], land, ang } } */
export function bodyBands(K, min = 9, maxY = 1e9) {
  const out = {}, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (!K.shL || !K.shR) return out;
  const sw = Math.max(8, dist(K.shL, K.shR)), sh = mid(K.shL, K.shR), ang = Math.atan2(K.shR[1] - K.shL[1], K.shR[0] - K.shL[0]), flip = Math.cos(ang) < 0 ? Math.PI : 0, A = ang + flip;
  const hip = K.hipL && K.hipR ? mid(K.hipL, K.hipR) : null;
  let up = hip ? [sh[0] - hip[0], sh[1] - hip[1]] : [Math.sin(A), -Math.cos(A)]; { const l = Math.hypot(up[0], up[1]) || 1; up = [up[0] / l, up[1] / l]; }
  /* sized by the body, but never tiny (a far child) and never huge (a close-up at a desk) */
  const pair = (a, b, k, flat) => { const r = cl(k * sw, min, min * 2.4); return { at: [[a[0], a[1], r, r * flat], [b[0], b[1], r, r * flat]], c: mid(a, b), land: r * 1.32, ang: A }; };
  const one = (c, rx, flat, a = A) => { rx = cl(rx, min * 1.6, min * 5.4); return { at: [[c[0], c[1], rx, rx * flat]], c, land: rx * 1.22, ang: a }; };
  if (K.knL && K.knR) out.knees = pair(K.knL, K.knR, .25, .62);
  if (hip) out.hips = one(hip, dist(K.hipL, K.hipR) / 2 + .24 * sw, .30, Math.atan2(K.hipR[1] - K.hipL[1], K.hipR[0] - K.hipL[0]) + flip);
  { const rx = cl(.60 * sw, min * 1.6, min * 5.4), c = hip ? [sh[0] + (hip[0] - sh[0]) * .36, sh[1] + (hip[1] - sh[1]) * .36] : [sh[0] - up[0] * .5 * sw, sh[1] - up[1] * .5 * sw];
    const lim = maxY - rx * .30 - 7; if (c[1] > lim) { const k = (lim - sh[1]) / ((c[1] - sh[1]) || 1); c[0] = sh[0] + (c[0] - sh[0]) * k; c[1] = lim; }   // the chest hoop stays inside the camera picture (a close-up shows only the upper chest)
    if (c[1] > sh[1] + .12 * sw) out.ribs = one(c, .60 * sw, .30); }
  out.shoulders = pair(K.shL, K.shR, .21, .62);
  if (K.nose) {                                                        // the crown: on top of the head, never on the face
    const ear = K.earL && K.earR ? mid(K.earL, K.earR) : [K.nose[0], K.nose[1] - .04 * sw], ed = K.earL && K.earR ? dist(K.earL, K.earR) : 0, hu = Math.max(.95 * ed, .40 * sw);
    const hup = [ear[0] - sh[0], ear[1] - sh[1]], l = Math.hypot(hup[0], hup[1]) || 1, top = [ear[0] + hup[0] / l * hu * .86, ear[1] + hup[1] / l * hu * .86];
    out.head = one(top, .30 * sw, .32, Math.atan2(hup[0], -hup[1]));
  }
  return out;
}
export function drawYouCues(g, K, S, o = {}) {
  if (!GLOW) GLOW = { [GOLD]: sprite('255,205,70'), [GREEN]: sprite('93,255,154'), [SOFT]: sprite('255,243,214') };
  const Bd = bodyBands(K, o.min || 9, o.maxY ?? 1e9), L = pulse(S.b), cK = S.cue ? closing(S.b) : -1, pK = S.cue ? popK(S.b) : -1, out = window.CUE ? (window.CUE.you = {}) : null;
  const hitAge = S.hit ? S.t - S.hit.t : 9, hitK = hitAge < HIT ? hitAge / HIT : -1, gr = S.hit ? GRADE[S.hit.grade] || .5 : 0, nearAge = S.near ? S.t - S.near.t : 9, nearK = nearAge < NEAR ? nearAge / NEAR : -1;
  if (window.CUE) window.CUE.flash = hitK >= 0 && hitK < .9;
  g.save(); g.lineCap = 'round';
  const arc = (rx, ry, a0, a1, w, c, al) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a0, a1); g.stroke(); };
  for (const p of PARTS) {
    const bd = Bd[p], on = S.parts.includes(p), done = S.done[p] && !S.parts.length, hitOn = hitK >= 0 && (S.hit.part === p || S.hit.part === 'all' && on); if (!bd || S.unseen && S.unseen[p] || !(on || done || hitOn)) continue;
    const rise = on ? cl(S.rise && S.rise[p] || 0) : 0, colr = hitOn ? GREEN : on ? GOLD : GREEN;
    const sq = hitOn ? 1 + .34 * gr * Math.sin(Math.min(1, hitK * 2.2) * Math.PI) * (1 - hitK) : 1, wob = nearK >= 0 && S.near.part === p ? Math.sin(nearAge * 38) * 2.2 * (1 - nearK) : 0, k = (on ? 1 + .08 * L + .10 * rise : .9) * sq;
    for (const [x, y, rx0, ry0] of bd.at) {
      const rx = rx0 * k, ry = ry0 * k, w = Math.max(2.6, rx * (bd.at.length > 1 ? .34 : .17)) * (on || hitOn ? 1 : .7);
      g.save(); g.translate(x + wob, y); g.rotate(bd.ang);
      if (on || hitOn) { const R = rx * 1.9 + 7 + 5 * rise, a = hitOn ? cl(.5 + .5 * (1 - hitK) * gr) : .22 + .30 * L + .22 * rise; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(GLOW[colr], -R, -R * .82, 2 * R, 1.64 * R); g.globalCompositeOperation = 'source-over'; }
      const hot = on && pK >= 0 && pK < .45 && S.rings.includes(p) && !hitOn;      // the click: white-hot for a moment
      arc(rx, ry, Math.PI, TAU, w * .55 + 2, INK, on || hitOn ? .55 : .35); arc(rx, ry, Math.PI, TAU, w * .55, colr, on || hitOn ? .7 : .45);                 // the far side, thin
      arc(rx, ry, 0, Math.PI, w + 3, INK, on || hitOn ? 1 : .6); arc(rx, ry, 0, Math.PI, w, hot ? '#ffffff' : colr, on || hitOn ? 1 : .7);                     // the near side, bold, with a dark edge
      if (on || hitOn) arc(rx, ry, .5, 1.25, Math.max(1, w * .3), '#ffffff', .8);
      g.restore();
      if (out) (out[p] = out[p] || []).push({ x, y, r: rx, ring: null, on, col: colr });
    }
    /* WHEN: a ring closes on every band and lands on the click, then pops. COUNTED: a green ring bursts out with rays, bigger for a better lift, and a tick mark */
    bd.at.forEach(([cx, cy], bi) => {
      if (on && S.cue && S.rings.includes(p)) {
        if (cK >= 0) { const r = bd.land + Math.min(1.6 * bd.land, 44) * cK, w = 2.2 + 2 * (1 - cK); g.globalAlpha = .85; g.strokeStyle = INK; g.lineWidth = w + 2.2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.globalAlpha = 1 - .4 * cK; g.strokeStyle = GOLD; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); if (out && out[p]) out[p][bi].ring = cK; }
        else if (pK >= 0) { g.globalAlpha = 1 - pK; g.strokeStyle = '#ffffff'; g.lineWidth = 5 * (1 - pK) + 1.5; g.beginPath(); g.arc(cx, cy, bd.land + Math.min(bd.land * .25, 9) * easeOut(pK), 0, 7); g.stroke(); if (out && out[p]) out[p][bi].ring = 0; }
      }
      if (hitOn && (S.rings.includes(p) || !S.cue)) {
        const e = expo(hitK), r = bd.land + Math.min(bd.land, 22) * gr * e, n = Math.round(5 + 7 * gr), al = (1 - hitK) * (1 - hitK);
        g.globalAlpha = al; g.strokeStyle = INK; g.lineWidth = 6 * (1 - hitK) + 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.strokeStyle = GREEN; g.lineWidth = 4 * (1 - hitK) + 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, r0 = r + 4, r1 = r + 9 + 6 * gr; g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); } g.stroke();
      }
    });
    if (hitOn && (!S.cue || p === S.rings[S.rings.length - 1])) {       // the tick mark: "it counted" without colour (one, even when two parts are asked)
      const last = bd.at.reduce((a, b) => b[0] > a[0] ? b : a), tk = cl(hitK * 5), tx = last[0] + bd.land + 22, ty = last[1] - 3, sz = (7 + 4 * gr) * (1 + .3 * (1 - tk)); g.globalAlpha = cl((1 - hitK) * 2.2); g.lineJoin = 'round';
      for (const [c, w] of [[INK, 7.5], ['#ffffff', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(tx - sz * .6, ty); g.lineTo(tx - sz * .1, ty + sz * .5); g.lineTo(tx + sz * .8, ty - sz * .6); g.stroke(); }
    }
    const [cx, cy] = bd.c;
    /* ALMOST: a soft dashed ripple, no colour change, nothing negative */
    if (nearK >= 0 && S.near.part === p && !hitOn) { g.globalAlpha = (1 - nearK) * .9; g.setLineDash([5, 6]); g.strokeStyle = SOFT; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, bd.land + 3 + Math.min(bd.land * .5, 16) * easeOut(nearK), 0, 7); g.stroke(); g.setLineDash([]); }
  }
  g.restore(); g.globalAlpha = 1;
  return Bd;
}
