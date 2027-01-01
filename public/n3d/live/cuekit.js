/* CUE KIT (27 Dec 2026): one light language for every movement game. Rules in plain words: tools/n3d/CUES.md.
   The SAME gold band sits on the SAME body part on Nova (3D, on her bones) and on the player (2D, on the camera picture in the You box):
     knees = a band on each knee · hips = a belt · ribs = a chest hoop · shoulders = a band on each shoulder · head = a crown.
   WHEN  = one ring closes on the band and lands exactly on the click (osu-style approach circle), then pops.
   COUNTED = the band jumps green, a ring bursts out with rays and a tick mark, bigger for a better lift. ALMOST = a soft dashed ripple, nothing else.
   A part the camera cannot see gets no light at all (the game shows the kind sign).
   A game hands over a state S every picture:
     { t clock, b beat (whole number = the click), parts [asked now], rings [parts that get the closing ring], done {part: true}, cue bool (ring shown),
       hit {t, part, grade, amp} | null, near {t, part} | null, dim 0..1 (she only watches), rise {part: 0..1 the player's own live rise}, unseen {part: true} }
   [cues-2 lane, 27 Dec late] for Freeze and Energy (live/mods/cues.js), all optional, Up Groove does not use them:
     makeNovaCues(X, { hands: true }) + drawYouCues(.., { parts: PARTS6 }) = a sixth part 'hands' (a band on each wrist) · S.calm {part: true} = a thin soft band:
     "this part is still, good" · S.rise also grows her bands · S.aura 0..1 = a gold glow around the whole body (the player's energy) · youFrame() = the You box
     picture that follows the player (the same sums as Up Groove's own You box).
   [wave lane, 28 Dec] for the Wave (live/wave.js), all optional, no other game uses them: makeNovaCues(X, { spots, parts }) = the game's own list of places (one band per joint of one arm),
     spot.reach = how far out the ring starts (band radii), spot.tilt = how much the band leans to the camera (a band around a stretched arm is a thin line without it), { rate } = how fast a band comes and goes, { calm } = no beating (reduced motion) ·
     drawYouCues(.., { bands }) = bands worked out by the game (same shape as bodyBands gives back; band.reach as above), { maxX } = the tick mark stays left of it, { calm }.
   Sources: game-cues-lights + game-vfx-juice skills (gold = the only action colour, scale by body, hit-stop, easing, never on the face),
   osu! hit circle (the approach ring), Just Dance (graded word above the dancer, a glow announces the move), CMU ETC rhythm lessons (look-ahead, confirm every input in two senses). */
import * as T from 'three';

export const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'], PARTS6 = [...PARTS, 'hands'];
export const GOLD = '#ffd23f', GREEN = '#5dff9a', INK = '#34205f', SOFT = '#fff3d6', CALM = '#e6f5ff';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const LEAD = .86, POP = .14;                                     // the ring closes for .86 of a count, lands on the click, pops for .14 of a count
export const pulse = b => Math.pow(.5 + .5 * Math.cos(TAU * b), 1.5);   // 0..1, its top exactly on every whole count
/* 1 = far, 0 = landed (on the click). -1 = not shown (the pop after the click is popK) */
export const closing = b => { const f = b - Math.floor(b); return f < POP ? -1 : (1 - f) / LEAD; };
export const popK = b => { const f = b - Math.floor(b); return f < POP ? f / POP : -1; };   // 0..1 just after the click
const easeOut = k => 1 - Math.pow(1 - k, 3), expo = k => k >= 1 ? 1 : 1 - Math.pow(2, -9 * k);
const HIT = .5, NEAR = .42, HALO = .42, PARTS5 = PARTS;                                             // seconds a "counted" and an "almost" answer live (vfx skill: 250-450 ms hits, labels 700)
const GRADE = { perfect: 1, good: .72, ok: .5 };

/* ---------------- Nova: bands on her bones ---------------- */
const SPOT = [
  { p: 'knees', bone: 'LeftLeg', to: 'LeftFoot', r: .125, along: .02 }, { p: 'knees', bone: 'RightLeg', to: 'RightFoot', r: .125, along: .02 },
  { p: 'hips', bone: 'Hips', to: 'Spine', r: .30, along: -.02, flip: true }, { p: 'ribs', bone: 'Spine1', to: 'Spine2', r: .285, along: .55, flip: true },
  { p: 'shoulders', bone: 'LeftArm', to: 'LeftForeArm', r: .115, along: .12 }, { p: 'shoulders', bone: 'RightArm', to: 'RightForeArm', r: .115, along: .12 },
  { p: 'head', bone: 'Head', to: null, r: .21, top: .80, flip: true }
];
const HANDS = [{ p: 'hands', bone: 'LeftForeArm', to: 'LeftHand', r: .095, along: .93 }, { p: 'hands', bone: 'RightForeArm', to: 'RightHand', r: .095, along: .93 }];
export function makeNovaCues(X, o = {}) {
  const SPOT_ = SPOT, PARTS_ = PARTS; { /* shadow the two lists inside: with { hands: true } they hold the sixth part */ }
  return makeNova(X, o, o.spots || (o.hands ? SPOT_.concat(HANDS) : SPOT_), o.parts || (o.hands ? PARTS6 : PARTS_));
}
function makeNova(X, o, SPOT, PARTS) {
  const { B, scene, cam } = X, N = SPOT.length, AUR = N, headTop = o.top ?? (X.CFG.fit ? X.CFG.fit.top : .33), tune = Object.assign({ light: 1, glow: 1, r: 1 }, o);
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
  const glow = quads(N + 1, true), ring = quads(N * 2, false);                // the glow sits behind the part: her body hides its middle, so it reads as light around the part
  const put = (m, i, pos, size, r, g, b, al, w0, w1, flat = 1) => { const z = al > .004 ? size : 0; m.setMatrixAt(i, m4.compose(pos, cq, s3.set(z, z * flat, z))); m.aC.setXYZW(i, r, g, b, al); m.aW.setXY(i, w0, w1); };
  band.renderOrder = 5; glow.renderOrder = 4; ring.renderOrder = 7;
  for (const m of [band, glow, ring]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; scene.add(m); }
  /* two small real lamps: the part itself turns gold on her body (dark on a slow phone: engine level 2) */
  const lamps = tune.light ? [0, 1].map(() => { const l = new T.PointLight(0xffc247, 0, .7, 2); scene.add(l); return l; }) : [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), cq = new T.Quaternion(), col = new T.Color(), c = new T.Vector3(), d = new T.Vector3(), s3 = new T.Vector3(), toCam = new T.Vector3(), Z = new T.Vector3(0, 0, 1), v = new T.Vector3(), right = new T.Vector3();
  const P = SPOT.map(() => new T.Vector3()), R = new Float32Array(N), cG = new T.Color(GOLD), cV = new T.Color(GREEN), cW = new T.Color('#ffffff'), cS = new T.Color(CALM), GD = [1, .80, .22], GR = [.36, 1, .60];
  const amt = Object.fromEntries(PARTS.map(p => [p, 0])); let lastT = 0;
  const scr = w => { v.copy(w).project(cam); const vp = window.__vp; return [(v.x + 1) / 2 * (vp ? vp.w : innerWidth), (1 - v.y) / 2 * (vp ? vp.h : innerHeight)]; };
  function update(S) {
    const dt = cl(S.t - lastT, 0, .1); lastT = S.t; cam.getWorldQuaternion(cq); right.set(1, 0, 0).applyQuaternion(cq);
    const U = c.setFromMatrixPosition(B.Head.matrixWorld).distanceTo(d.setFromMatrixPosition(B.Hips.matrixWorld)) * tune.r;   // her own ruler: hips to head
    const L = tune.calm ? .5 : pulse(S.b), cK = S.cue ? closing(S.b) : -1, pK = S.cue ? popK(S.b) : -1, hitAge = S.hit ? S.t - S.hit.t : 9, hitK = hitAge < HIT ? hitAge / HIT : -1, gr = S.hit ? GRADE[S.hit.grade] || .5 : 0;
    const nearAge = S.near ? S.t - S.near.t : 9, dim = 1 - .45 * (S.dim || 0), out = window.CUE ? (window.CUE.nova = {}) : null; let li = 0;
    c.setFromMatrixPosition(B.Hips.matrixWorld); const px = 1 / Math.max(20, Math.abs(scr(v.copy(c).add(right))[0] - scr(c)[0])) * cl(innerHeight / 700, 1, 1.8);   // one screen pixel (scaled a little with the screen) in her world
    for (const p of PARTS) amt[p] += ((S.parts.includes(p) ? 1 : 0) - amt[p]) * (1 - Math.exp(-dt * (tune.rate || 9)));
    SPOT.forEach((s, i) => {
      const b = B[s.bone], a = amt[s.p], done = S.done[s.p] && !S.hide && !S.parts.length, hitOn = hitK >= 0 && (S.hit.part === s.p || S.hit.part === 'all' && a > .5);
      c.setFromMatrixPosition(b.matrixWorld);
      if (s.to) { d.setFromMatrixPosition(B[s.to].matrixWorld).sub(c); const len = d.length(); d.normalize(); c.addScaledVector(d, len * s.along); } else { d.set(0, 1, 0).transformDirection(b.matrixWorld); c.addScaledVector(d, headTop * s.top); }
      if (s.flip && d.y < 0) d.negate();
      toCam.copy(cam.position).sub(c).normalize(); P[i].copy(c); R[i] = s.r * U * (s.flip && s.to && X.CFG.fit && X.CFG.fit.ring || 1) /* [n34] a belt goes round New Nova's wide jacket, not through it */;
      const calm = !!(S.calm && S.calm[s.p]) && a <= .03 && !hitOn, rise = S.rise && a > .03 ? cl(S.rise[s.p] || 0) : 0, show = a > .03 || done || hitOn || calm, wob = !tune.calm && nearAge < NEAR && S.near.part === s.p ? Math.sin(nearAge * 38) * .1 * (1 - nearAge / NEAR) : 0;
      /* the band: tilted a little to the camera so a belt shows as an oval, squashed and stretched on a counted lift, white-hot for a moment on the click */
      const sq = hitOn ? 1 + .34 * gr * Math.sin(Math.min(1, hitK * 2.2) * Math.PI) * (1 - hitK) : 1, beat = 1 + .10 * L * a + .16 * rise, r = show ? R[i] * (a > .03 || hitOn ? beat * sq * (1 + wob) : calm ? .74 : .92) : 0;
      d.addScaledVector(toCam, s.tilt || .34).normalize(); q.setFromUnitVectors(Z, d); band.setMatrixAt(i, m4.compose(c, q, s3.setScalar(r)));
      if (hitOn) col.copy(cV).lerp(cW, .55 * (1 - hitK)); else if (a > .03) col.copy(cG).multiplyScalar(.88 + .12 * L).lerp(cW, pK >= 0 && pK < .45 && S.rings.includes(s.p) ? .7 : 0); else if (calm) col.copy(cS); else col.copy(cV).multiplyScalar(.55);
      band.setColorAt(i, col);
      /* the glow sits behind the part */
      const gk = hitOn ? cl(.75 * (1 - hitK) * gr + .2) : a * (.30 + .34 * L + .3 * rise) * dim, gc = hitOn ? GR : GD;
      put(glow, i, v.copy(c).addScaledVector(toCam, -R[i] * 1.15), show && (a > .03 || hitOn) ? R[i] * (5 + 1.5 * L) * tune.glow : 0, gc[0], gc[1], gc[2], gk * (X.CFG.fit && X.CFG.fit.tint || 1), -1, 0);
      if (lamps.length && X.level < 2 && a > .5 && li < 2 && (S.parts.length < 3 || s.p === 'hips' || s.p === 'ribs')) { const l = lamps[li++]; l.position.copy(c).addScaledVector(toCam, R[i] + .16); l.intensity = (hitOn ? 1.2 : .2 + .8 * L) * a * dim * .06 * tune.light; }
      if (out && show) (out[s.p] = out[s.p] || []).push({ x: scr(c)[0], y: scr(c)[1], r: Math.hypot(scr(v.copy(c).addScaledVector(right, r))[0] - scr(c)[0], 0), on: a > .5, ring: null, i });
    });
    for (; li < lamps.length; li++) lamps[li].intensity = 0;
    { const au = cl(S.aura || 0); if (au > .01 && B.Spine1) { c.setFromMatrixPosition(B.Spine1.matrixWorld); toCam.copy(cam.position).sub(c).normalize(); put(glow, AUR, v.copy(c).addScaledVector(toCam, -U * .5), U * (2.6 + 2.2 * au) * (1 + .05 * L), GD[0], GD[1], GD[2], .22 + .5 * au, -1, 0); } else put(glow, AUR, P[0], 0, 0, 0, 0, 0, -1, 0); }   // the energy glow: behind her, around the whole body
    /* one ring for every band: it closes on the band and lands on the click; after a counted lift it bursts out green */
    SPOT.forEach((sp, i) => {
      const p = sp.p, a = amt[p], land = R[i] * 1.32, on = S.cue && a > .5 && S.rings.includes(p), ink = 1.3 * px;
      const halo = sp.p === 'head' ? HALO : 1;                            // [cues-2 lane] the head's ring is a flat halo around the crown: a full circle covered her face on a wide screen
      const line = (k, rho, hw, col, al) => { if (halo < 1) hw *= 1.5; const o = rho + hw + ink; put(ring, k, P[i], o * 2, col[0], col[1], col[2], al, hw / o, ink / o, halo); };
      if (on && cK >= 0) line(i, land * (1 + (sp.reach || (sp.flip ? 1.0 : 1.6)) * cK), (1.9 + 1.5 * (1 - cK)) * px, GD, (1 - .4 * cK) * dim);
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
  { const h = [K.wrL, K.wrR].filter(Boolean); if (h.length) { const r = cl(.17 * sw, min * .9, min * 2); out.hands = { at: h.map(p => [p[0], p[1], r, r * .62]), c: h.length > 1 ? mid(h[0], h[1]) : h[0], land: r * 1.32, ang: 0 }; } }   // [cues-2 lane] a band on each wrist that is in the picture
  if (K.nose) {                                                        // the crown: on top of the head, never on the face
    const ear = K.earL && K.earR ? mid(K.earL, K.earR) : [K.nose[0], K.nose[1] - .04 * sw], ed = K.earL && K.earR ? dist(K.earL, K.earR) : 0, hu = Math.max(.95 * ed, .40 * sw);
    const hup = [ear[0] - sh[0], ear[1] - sh[1]], l = Math.hypot(hup[0], hup[1]) || 1, top = [ear[0] + hup[0] / l * hu * .86, ear[1] + hup[1] / l * hu * .86];
    out.head = one(top, .30 * sw, .32, Math.atan2(hup[0], -hup[1]));
  }
  return out;
}
export function drawYouCues(g, K, S, o = {}) {
  if (!GLOW) GLOW = { [GOLD]: sprite('255,205,70'), [GREEN]: sprite('93,255,154'), [SOFT]: sprite('255,243,214') };
  const PARTS = o.parts || PARTS5, Bd = o.bands || bodyBands(K, o.min || 9, o.maxY ?? 1e9), L = o.calm ? .5 : pulse(S.b), cK = S.cue ? closing(S.b) : -1, pK = S.cue ? popK(S.b) : -1, out = window.CUE ? (window.CUE.you = {}) : null;
  const hitAge = S.hit ? S.t - S.hit.t : 9, hitK = hitAge < HIT ? hitAge / HIT : -1, gr = S.hit ? GRADE[S.hit.grade] || .5 : 0, nearAge = S.near ? S.t - S.near.t : 9, nearK = nearAge < NEAR ? nearAge / NEAR : -1;
  if (window.CUE) window.CUE.flash = hitK >= 0 && hitK < .9;
  g.save(); g.lineCap = 'round';
  /* [n67 playfix, o- pages only] no ring and no light on his face: a hole in the shape of it (the crown over his head stays) */
  if (window.PF && K.nose && K.shL && K.shR) { const q = Math.hypot(K.shL[0] - K.shR[0], K.shL[1] - K.shR[1]); g.beginPath(); g.rect(-999, -999, 2999, 2999); g.ellipse(K.nose[0], K.nose[1] + .02 * q, .33 * q, .40 * q, 0, 0, 7); g.clip('evenodd'); }
  if (S.aura > .01 && K.shL && K.shR) { const a = cl(S.aura), sw = Math.hypot(K.shL[0] - K.shR[0], K.shL[1] - K.shR[1]), hip = K.hipL && K.hipR ? (K.hipL[1] + K.hipR[1]) / 2 : (K.shL[1] + K.shR[1]) / 2 + 1.4 * sw, cx = (K.shL[0] + K.shR[0]) / 2, cy = ((K.shL[1] + K.shR[1]) / 2 + hip) / 2, R = sw * (1.5 + 1.3 * a) * (1 + .04 * L); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .14 + .16 * a; /* [n23] his own face stays to be seen in the light */ g.drawImage(GLOW[GOLD], cx - R, cy - R * 1.35, 2 * R, 2.7 * R); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   // the energy glow around the whole body
  const arc = (rx, ry, a0, a1, w, c, al) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a0, a1); g.stroke(); };
  for (const p of PARTS) {
    const bd = Bd[p], on = S.parts.includes(p), done = S.done[p] && !S.parts.length, hitOn = hitK >= 0 && (S.hit.part === p || S.hit.part === 'all' && on), calm = !!(S.calm && S.calm[p]) && !on && !hitOn; if (!bd || S.unseen && S.unseen[p] || !(on || done || hitOn || calm)) continue;
    const rise = on ? cl(S.rise && S.rise[p] || 0) : 0, colr = hitOn ? GREEN : on ? GOLD : calm ? CALM : GREEN;
    const sq = hitOn ? 1 + .34 * gr * Math.sin(Math.min(1, hitK * 2.2) * Math.PI) * (1 - hitK) : 1, wob = !o.calm && nearK >= 0 && S.near.part === p ? Math.sin(nearAge * 38) * 2.2 * (1 - nearK) : 0, k = (on ? 1 + .08 * L + .10 * rise : calm ? .8 : .9) * sq;
    for (const [x, y, rx0, ry0] of bd.at) {
      const rx = rx0 * k, ry = ry0 * k, w = Math.max(2.6, rx * (bd.at.length > 1 ? .34 : .17)) * (on || hitOn ? 1 : calm ? .5 : .7);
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
    const circ = (cx, cy, r) => { g.beginPath(); if (p === 'head') g.ellipse(cx, cy, r, r * HALO, bd.ang, 0, 7); else g.arc(cx, cy, r, 0, 7); }, fy = p === 'head' ? HALO : 1;   // [cues-2 lane] head: a flat halo, never a circle over the face
    bd.at.forEach(([cx, cy], bi) => {
      if (on && S.cue && S.rings.includes(p)) {
        if (cK >= 0) { const r = bd.land + Math.min((bd.reach || 1.6) * bd.land, 44) * cK, w = 2.2 + 2 * (1 - cK); g.globalAlpha = .85; g.strokeStyle = INK; g.lineWidth = w + 2.2; circ(cx, cy, r); g.stroke(); g.globalAlpha = 1 - .4 * cK; g.strokeStyle = GOLD; g.lineWidth = w; circ(cx, cy, r); g.stroke(); if (out && out[p]) out[p][bi].ring = cK; }
        else if (pK >= 0) { g.globalAlpha = 1 - pK; g.strokeStyle = '#ffffff'; g.lineWidth = 5 * (1 - pK) + 1.5; circ(cx, cy, bd.land + Math.min(bd.land * .25, 9) * easeOut(pK)); g.stroke(); if (out && out[p]) out[p][bi].ring = 0; }
      }
      if (hitOn && (S.rings.includes(p) || !S.cue)) {
        const e = expo(hitK), r = bd.land + Math.min(bd.land, 22) * gr * e, n = Math.round(5 + 7 * gr), al = (1 - hitK) * (1 - hitK);
        g.globalAlpha = al; g.strokeStyle = INK; g.lineWidth = 6 * (1 - hitK) + 2; circ(cx, cy, r); g.stroke(); g.strokeStyle = GREEN; g.lineWidth = 4 * (1 - hitK) + 1; circ(cx, cy, r); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, r0 = r + 4, r1 = r + 9 + 6 * gr; g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * fy); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * fy); } g.stroke();
      }
    });
    if (hitOn && (!S.cue || p === S.rings[S.rings.length - 1])) {       // the tick mark: "it counted" without colour (one, even when two parts are asked)
      const last = bd.at.reduce((a, b) => b[0] > a[0] ? b : a), tk = cl(hitK * 5), tx = Math.min(last[0] + bd.land + 22, o.maxX || 1e9), ty = last[1] - 3, sz = (7 + 4 * gr) * (1 + .3 * (1 - tk)); g.globalAlpha = cl((1 - hitK) * 2.2); g.lineJoin = 'round';
      for (const [c, w] of [[INK, 7.5], ['#ffffff', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(tx - sz * .6, ty); g.lineTo(tx - sz * .1, ty + sz * .5); g.lineTo(tx + sz * .8, ty - sz * .6); g.stroke(); }
    }
    const [cx, cy] = bd.c;
    /* ALMOST: a soft dashed ripple, no colour change, nothing negative */
    if (nearK >= 0 && S.near.part === p && !hitOn) { g.globalAlpha = (1 - nearK) * .9; g.setLineDash([5, 6]); g.strokeStyle = SOFT; g.lineWidth = 3; for (const [qx, qy] of p === 'hands' ? bd.at : [[cx, cy]]) { circ(qx, qy, bd.land + 3 + Math.min(bd.land * .5, 16) * easeOut(nearK)); g.stroke(); } g.setLineDash([]); }   // hands are far apart: the ripple goes on each hand, not between them
  }
  g.restore(); g.globalAlpha = 1;
  return Bd;
}

/* ---------------- the You box picture that follows the player (for games without their own: Freeze, Energy) ----------------
   The same sums as Up Groove's You box (uppulse.js drawYou2): any camera shape, the body fills the 240 x 320 box under a band for the word (23%).
   F = { x, y, h, t, on } kept by the caller; k = the tracker's 33 points or null; ok(i) = point i is surely seen and inside the picture.
   Draws the mirrored camera picture and returns { K (box pixels: nose, earL/R, shL/R, wrL/R, hipL/R, knL/R; null = not seen), maxY, sx, sy, Wp, Hp } */
const KN = { nose: 0, earL: 7, earR: 8, shL: 11, shR: 12, wrL: 15, wrR: 16, hipL: 23, hipR: 24, knL: 25, knR: 26 }, HEADBAND = .23;
/* the camera picture into a box of w x h units, mirrored: the piece of the camera that starts at sx, sy and is Wp x Hp big.
   Half screen (g.__m, split.js): the picture goes on past the box to the edges; where the camera has nothing more, a soft blurred copy fills the rest. */
let softC = null;
export function camPaint(g, vid, sx, sy, Wp, Hp, w, h) {
  g.__cam = { sx, sy, Wp, Hp, w, h };   /* where the camera picture lies in the box: the layout test reads the player's body from it */
  const m = g.__m, mx = m ? m.x : 0, my = m ? m.y : 0, vw = vid.videoWidth, vh = vid.videoHeight, ax = mx * Wp / w, ay = my * Hp / h, ix0 = Math.max(0, sx - ax), iy0 = Math.max(0, sy - ay), ix1 = Math.min(vw, sx + Wp + ax), iy1 = Math.min(vh, sy + Hp + ay);
  if (m && (ix0 > sx - ax + 1 || iy0 > sy - ay + 1 || ix1 < sx + Wp + ax - 1 || iy1 < sy + Hp + ay - 1)) { if (!softC) { softC = document.createElement('canvas'); softC.width = 16; softC.height = 14; } const s = softC.getContext('2d'); s.drawImage(vid, 0, 0, 16, 14); g.save(); g.translate(w, 0); g.scale(-1, 1); g.imageSmoothingEnabled = true; g.drawImage(softC, 1, 1, 14, 12, -mx, -my, w + 2 * mx, h + 2 * my); g.fillStyle = '#23154688'; g.fillRect(-mx, -my, w + 2 * mx, h + 2 * my); g.restore(); }
  if (ix1 > ix0 && iy1 > iy0) { g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(vid, ix0, iy0, ix1 - ix0, iy1 - iy0, (ix0 - sx) / Wp * w, (iy0 - sy) / Hp * h, (ix1 - ix0) / Wp * w, (iy1 - iy0) / Hp * h); g.restore(); }
}
/* the dark band behind the word: over the whole width */
export const band_ = (g, w, hh) => { const m = g.__m; if (m) g.fillRect(-m.x, -m.y, w + 2 * m.x, hh + m.y); else g.fillRect(0, 0, w, hh); };
/* [n38, 31 Dec 2026] page key cues.fill (Freeze): HIS CAMERA PICTURE ALWAYS FILLS HIS SIDE. The piece of the camera picture that is shown has the shape of his half and never leaves the camera picture, so there is no empty blur;
   far away it comes nearer (at most 1.8 times), and his whole head is always inside: when he does not fit from head to feet, the feet go first, never the head */
function fillFrame(g, vid, k, ok, F, KS, dt, w, h, vw, vh) {
  const m = g.__m || { x: 0, y: 0 }, uw = w + 2 * m.x, uh = h + 2 * m.y, a = uw / uh, full = Math.min(vh, vw / a), see = k && ok(11) && ok(12); let th = full, tx = vw / 2, ty = full < vh ? vh * .42 : vh / 2, head = null;
  if (see) { const x = i => k[i].x * vw, y = i => k[i].y * vh, sw = Math.max(vw * .04, Math.hypot(x(11) - x(12), y(11) - y(12))), nose = (k[0].visibility ?? 1) > .3 && k[0].y > -.1; let y1 = y(11) + 2.2 * sw;
    const hx = nose ? x(0) : (x(11) + x(12)) / 2, top = nose ? y(0) - .75 * sw : (y(11) + y(12)) / 2 - 1.55 * sw, chin = nose ? y(0) + .45 * sw : (y(11) + y(12)) / 2 - .3 * sw; for (const i of [23, 24, 25, 26, 27, 28]) if (ok(i)) y1 = Math.max(y1, y(i) + (i > 26 ? .35 : .2) * sw);
    head = { l: hx - .55 * sw, r: hx + .55 * sw, t: top, b: chin }; th = Math.min(full, Math.max(full / 1.8, (y1 - top) / .76, 5.2 * sw / a)); tx = (x(11) + x(12)) / 2; ty = top - .19 * th + th / 2; }
  else if (F.on) { th = full; tx = F.x; ty = F.y; }
  if (!F.on || F.vw !== vw || F.vh !== vh) { F.x = tx; F.y = ty; F.h = th; F.on = true; F.vw = vw; F.vh = vh; } else { const q = 1 - Math.exp(-dt * 2.2); F.x += (tx - F.x) * q; F.y += (ty - F.y) * q; F.h += (th - F.h) * (1 - Math.exp(-dt * 1.2)); }
  let H = Math.min(full, F.h), W, x0, y0; if (head) H = Math.min(full, Math.max(H, head.b - Math.max(0, head.t) + 2, (Math.min(vw, head.r) - Math.max(0, head.l)) / a)); W = H * a; x0 = F.x - W / 2; y0 = F.y - H / 2;
  if (head) { const pd = .03 * H; x0 = Math.min(Math.max(x0, head.r - W), head.l); y0 = Math.min(Math.max(y0, head.b - H), head.t - pd); }   /* the head decides, at once, also when he jumps */
  x0 = cl(x0, 0, vw - W); y0 = cl(y0, 0, vh - H); F.crop = [x0, y0, W, H]; const Hp = H * h / uh, Wp = W * w / uw, sx = x0 + m.x * W / uw, sy = y0 + m.y * H / uh; camPaint(g, vid, sx, sy, Wp, Hp, w, h); let K = null;
  if (k) { K = {}; for (const n in KN) { const i = KN[n]; if (!ok(i)) { K[n] = KS[n] = null; continue; } const x = w - (k[i].x * vw - sx) / Wp * w, y = (k[i].y * vh - sy) / Hp * h, o = KS[n]; K[n] = KS[n] = o ? [o[0] + (x - o[0]) * .65, o[1] + (y - o[1]) * .65] : [x, y]; } }
  return { K, maxY: Math.min(h, (vh - sy) / Hp * h), sx, sy, Wp, Hp };
}
export function youFrame(g, vid, k, ok, F, KS, clock) {
  const w = 240, h = 320, vw = vid.videoWidth, vh = vid.videoHeight, dt = cl(clock - F.t, 0, .2); F.t = clock; if (F.fill) return fillFrame(g, vid, k, ok, F, KS, dt, w, h, vw, vh);
  let tx = .5, ty = .5, th = Math.min(1, vw / .75 / vh), K = null;
  if (k && ok(11) && ok(12)) {
    const swp = Math.hypot((k[11].x - k[12].x) * vw, (k[11].y - k[12].y) * vh); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, feet = false;
    for (const i of [0, 7, 8, 11, 12, 23, 24, 25, 26, 27, 28]) if (ok(i)) { const x = k[i].x * vw, y = k[i].y * vh; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (i >= 27) feet = true; }
    y0 -= (ok(0) ? .66 : 1.3) * swp; y1 = feet ? y1 + .3 * swp : Math.min(vh, y1 + 1.2 * swp); x0 -= .42 * swp; x1 += .42 * swp;
    const H = Math.max((y1 - y0) / (1 - HEADBAND - .02), (x1 - x0) / .75, vh * .3), Wn = H * .75 / vw;
    th = H / vh; tx = Wn >= 1 ? .5 : cl((x0 + x1) / 2 / vw, Wn / 2, 1 - Wn / 2); ty = Math.min((y0 - HEADBAND * H + H / 2) / vh, 1 - th / 2);
  }
  if (!F.on) { F.x = tx; F.y = ty; F.h = th; F.on = true; } else { const a = 1 - Math.exp(-dt * 1.4); F.x += (tx - F.x) * a; F.y += (ty - F.y) * a; F.h += (th - F.h) * a * .7; }
  const Hp = F.h * vh, Wp = Hp * .75, sx = F.x * vw - Wp / 2, sy = F.y * vh - Hp / 2; camPaint(g, vid, sx, sy, Wp, Hp, w, h);
  if (k) { K = {}; for (const n in KN) { const i = KN[n]; if (!ok(i)) { K[n] = KS[n] = null; continue; } const x = w - (k[i].x * vw - sx) / Wp * w, y = (k[i].y * vh - sy) / Hp * h, o = KS[n]; K[n] = KS[n] = o ? [o[0] + (x - o[0]) * .65, o[1] + (y - o[1]) * .65] : [x, y]; } }
  return { K, maxY: Math.min(h, (vh - sy) / Hp * h), sx, sy, Wp, Hp };
}
