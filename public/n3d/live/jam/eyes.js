/* THE EYES OF THE JAM (lane n75): one reading of the child for all acts. Camera points as they come; without a camera the finger moves a small figure of light and the SAME judges look at it, so the finger plays the whole evening.
   GROOVE   knees = the hips (or the shoulders) go up and down; chest = the chest against the hips; shoulders = the shoulders against the ears. In his own shoulder widths, against his own shake: a child who stands still lights nothing. moving = the energy of the freeze judge.
   FREEZE   live/freeze-judge.js as it is (the rules of his Freeze game).
   WAVE     live/wave3see.js as it is (the eyes of his Wave game): order of hand and elbow, size and length of his wave; and, kinder, any arm that really moves.
   Nothing leaves the device. No picture is kept: three times 13 body points for the card. */
import { TUNE, body, makeJudge, Hold } from '../freeze-judge.js';
import { makeEyes } from '../wave3see.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ez = (a, b, r, d) => a + (b - a) * (1 - Math.exp(-r * d));
export const SK = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
export function makeSee(API) {
  const { pl } = API, TJ = { ...TUNE, stopGraceS: 1.1 }, J = makeJudge(TJ), W = { step: 'jam', near: false, paused: 0, copy: 1, c: 0 }, EY = makeEyes(API, W, {});
  const S = window.SEE = { pts: null, A: 4 / 3, u: .2, seen: false, ever: false, gone: 99, there: 0, amt: { knees: 0, chest: 0, shoulders: 0, arm: [0, 0] }, energy: 0, moving: 0, why: 'nobody', J, EY, W, TJ, hold: null, src: '', n: 0, danced: 0, touchT: -99, finger: null, gway: 0, g0: null };
  let last = null, lastT = -9, H = [], Q = { knees: 0, chest: 0, shoulders: 0 }, qT = 0, film = [], f = { x: 0, y: 0, vx: 0 }, prevF = null, eT = -9;
  const FLOOR = { knees: .115, chest: .060, shoulders: .070 }, inn = p => p && p.visibility > .5 && p.x > .005 && p.x < .995 && p.y > .005 && p.y < .995;
  const cam = () => pl.src === 'cam';
  /* ---- the finger: a figure that stands in the middle. Up and down = it bounces, to the side = its arm waves, still = it stands still ---- */
  const bump = u => Array.from({ length: 8 }, (_, k) => { const d = Math.abs(k - u) / 1.7; return d < 1 ? Math.cos(d * Math.PI / 2) ** 2 : 0; });
  function figure() { const t = API.clock, sw = .115, A = 4 / 3, lv = bump(3.5 + f.x * 4.6), out = S.wantArms ? 1 : cl(.14 + .6 * Math.abs(f.x) + .55 * cl(f.y + .25), 0, 1), b = EY.body2d(lv, [out, out], S.wantArms ? 1.15 : 1), y = f.y * .55, k = Array.from({ length: 33 }, () => ({ x: .5, y: .5, z: 0, visibility: .95 })), at = (i, x, q) => { k[i] = { x: 1 - (.5 + x * sw / A), y: .30 - q * sw, z: 0, visibility: .95 }; }; void t;
    at(0, 0, .75 + y); at(7, -.22, .78 + y); at(8, .22, .78 + y); b.forEach((P, s) => [[11, 13, 15, 19], [12, 14, 16, 20]][s].forEach((i, n) => at(i, P[n][0], P[n][1] + y))); const d = Math.max(0, -y); for (const [i, x, q] of [[23, -.33, -1.55 + y], [24, .33, -1.55 + y], [25, -.37 - d * .35, -2.6 + y * .45], [26, .37 + d * .35, -2.6 + y * .45], [27, -.36, -3.6], [28, .36, -3.6]]) at(i, x, q); return k; }
  const TD = () => { S.touchT = API.clock; }; addEventListener('pointerdown', TD); addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') TD(); });
  const range = (k, sec, till = 0) => { const t1 = API.clock - till, t0 = t1 - sec; let lo = 9, hi = -9, n = 0; for (let i = H.length - 1; i >= 0 && H[i].t >= t0; i--) if (H[i].t <= t1 && H[i][k] === H[i][k]) { lo = Math.min(lo, H[i][k]); hi = Math.max(hi, H[i][k]); n++; } return n > 2 ? hi - lo : 0; };
  function feed(k, A, t) { const dt = cl(t - lastT, .01, .4); lastT = t; S.A = A; S.n++; const p = i => [(1 - k[i].x) * A, k[i].y], a = p(11), b = p(12), sh = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sw = Math.max(.02, Math.hypot(a[0] - b[0], a[1] - b[1])), hipOk = inn(k[23]) || inn(k[24]), hp = hipOk ? [(p(23)[0] + p(24)[0]) / 2, (p(23)[1] + p(24)[1]) / 2] : null, u0 = Math.max(sw, hp ? (hp[1] - sh[1]) * .60 : 0); S.u = S.n < 3 || t - eT > 1 ? u0 : mix(S.u, u0, 1 - Math.exp(-dt * 2)); const u = S.u, ear = (p(7)[1] + p(8)[1]) / 2;
    S.sh = sh; S.hp = hp; eT = t; const o = H[H.length - 1], sm = (v, q) => o && q === q && t - o.t < .3 ? mix(q, v, 1 - Math.exp(-dt * 26)) : v;
    /* x is kept too: who walks to the side is not bouncing */ H.push({ t, knees: sm(-(hp ? hp[1] : sh[1]) / u, o && o.knees), chest: hp ? sm((hp[1] - sh[1]) / u, o && o.chest) : sm(-sh[1] / u * .5, o && o.chest), shoulders: sm((ear - sh[1]) / u * -1, o && o.shoulders), x: sh[0] / u, w: sw / u }); while (H[0].t < t - 9) H.shift();
    if (t - qT > .35) { qT = t; for (const n in FLOOR) { const r = []; for (let c = .6; c < 7; c += .35) if (H[0].t < t - c - .5) r.push(range(n, .5, c)); r.sort((x, y) => x - y); Q[n] = r.length < 4 ? 0 : Math.min(FLOOR[n] * .7, r[Math.floor(r.length * .15)]); } }
    const walk = cl(1.25 - range('x', .6) / .9, 0, 1), size = range('w', .5) > .35 ? .4 : 1; for (const n in FLOOR) { const v = range(n, .5) / Math.max(FLOOR[n], 2.0 * Q[n]); S.amt[n] = v * walk * size; }
    const B = body(k, A, TJ); J.update(B, t); S.body = B; S.energy = J.st.energy; if (S.hold) S.hold.frame(t, J.present(B) ? B : null); EY.cam(k, sw, A); for (const s of [0, 1]) S.amt.arm[s] = EY.seen(s) ? EY.act(3, s) : 0;
    const bar = J.st.thr.move * .85; if (S.energy > bar) { S.moving += dt; S.danced += dt; } else S.moving = Math.max(0, S.moving - dt * 1.5); film.push([t, k]); while (film[0][0] < t - 3.2) film.shift(); }
  S.tick = dt => { const t = API.clock; S.src = pl.src; W.c = t; let k = null, A = S.A;
    if (cam()) { k = pl.seen && pl.pts && pl.pts[11] ? pl.pts : null; if (API.vid && (API.vid.videoWidth || API.vid.width)) A = (API.vid.videoWidth || API.vid.width) / (API.vid.videoHeight || API.vid.height); if (k === last && k) { /* no new picture */ } else if (k) { last = k; S.pts = k; feed(k, A, t); } if (!k) { S.pts = null; if (S.hold && t - lastT > .15) { S.hold.frame(t, null); } } }
    else { const g = API.finger, here = g && t - S.touchT < 6; if (g) { /* the way of the finger itself, so a slow phone counts it too */ if (here && S.g0) S.gway += Math.hypot(g[0] - S.g0[0], g[1] - S.g0[1]); S.gway *= Math.exp(-dt * 1.6); S.g0 = [g[0], g[1]]; f.x = ez(f.x, here ? cl(g[0] * 1.15, -1, 1) : 0, 16, dt); f.y = ez(f.y, here ? cl(g[1] * 1.3 + .2, -1, 1) : 0, 16, dt); } S.figure = figure(); if (t - lastT > .045) { S.pts = S.figure; if (here || S.ever) feed(S.figure, 4 / 3, t); } A = 4 / 3; k = here ? S.figure : null; S.finger = !!here; }
    const was = S.seen; S.seen = !!k; if (k) { S.gone = 0; S.there += dt; S.ever = true; } else { S.gone += dt; if (S.gone > .8) { S.there = 0; for (const n in FLOOR) S.amt[n] = 0; S.amt.arm = [0, 0]; S.moving = 0; S.energy = 0; if (S.gone > 1.5) H.length = 0; } } void was; if (t - lastT > .5) { for (const n in FLOOR) S.amt[n] = 0; S.amt.arm = [0, 0]; }
    S.why = place(); };
  /* does she see enough of him? '' = yes. The word is what the child can do */
  function place() { if (!cam()) return S.finger || S.ever ? '' : 'finger'; if (!S.seen) return 'nobody'; const k = pl.pts; if (!inn(k[11]) || !inn(k[12]) || Math.abs(k[11].x - k[12].x) * S.A > .42 * Math.min(1, S.A) || k[0].visibility > .5 && k[0].y < .02) return 'close'; if (!inn(k[23]) && !inn(k[24])) return 'half'; return ''; }
  S.knees = () => { const k = S.pts; return !!k && inn(k[25]) && inn(k[26]); };
  /* he joins in: the asked part, or simply himself */
  S.join = part => S.amt[part] > 1 ? part : S.moving > .3 || !cam() && S.gway > .30 ? 'body' : '';
  S.startHold = dur => { S.hold = new Hold(J, API.clock, dur, TJ); return S.hold; };
  /* his pose in the calmest moment of the last seconds: 13 points, already turned to the mirror side */
  const pick = k => SK.map(i => [+((1 - k[i].x) * S.A).toFixed(4), +k[i].y.toFixed(4), k[i].visibility > .4 ? 1 : 0]);
  S.pose = () => S.pts ? pick(S.pts) : null;
  S.stillest = sec => { const t0 = API.clock - sec, L = film.filter(x => x[0] >= t0); if (L.length < 3) return null; let b = null, m = 1e9; for (let i = 1; i < L.length - 1; i++) { let e = 0; for (const j of SK) e += Math.hypot(L[i + 1][1][j].x - L[i - 1][1][j].x, L[i + 1][1][j].y - L[i - 1][1][j].y); e /= Math.max(.02, L[i + 1][0] - L[i - 1][0]); if (e < m) { m = e; b = L[i][1]; } } return { p: pick(b), m: +m.toFixed(3) }; };
  /* how far an arm, a knee or the head went beside his own chest in the last seconds, in shoulder widths (the rule of his Freeze game for small dancers: .5 = he danced; standing and swaying .45 at most) */
  S.limb = sec => { const t0 = API.clock - sec, L = film.filter(x => x[0] >= t0); if (L.length < 6) return 0; let best = 0; for (const j of [0, 13, 14, 15, 16, 25, 26]) { const q = L.filter(x => x[1][j].visibility > .5).map(x => [((x[1][11].x + x[1][12].x) / 2 - x[1][j].x) * S.A, x[1][j].y - (x[1][11].y + x[1][12].y) / 2]); if (q.length < L.length * .6) continue; for (const c of [0, 1]) { const v = q.map(x => x[c]).sort((a, b) => a - b), n = v.length; best = Math.max(best, v[Math.floor((n - 1) * .93)] - v[Math.floor((n - 1) * .07)]); } } return best / S.u; };
  S.reset = () => { H.length = 0; film.length = 0; J.reset(); EY.reset(true); S.danced = S.moving = 0; S.hold = null; last = null; };
  return S;
}
