/* Pretend players for FREEZE and ENERGY (cues-2 lane, 27 Dec 2026), page side. Load after ../cues/player.js.
   makeDancer(kind) sets window.LABPOSE, so the drawn person of player.js (head, shirt, arms, legs) dances, stops and holds; the tracker points are the same person.
   Freeze kinds: good (stops .3 s after "Freeze!") · late (.75 s) · moves (keeps dancing) · arm (body still, one arm keeps waving) · twitch (still, but one arm waves from 1.5 to 2.0 s into the hold) · still (never dances)
   Energy kinds: big · soft (small slow arms) · still · late (stands 25 s, then dances big)
   The body keeps its shape when it stops (the clocks of the limbs stop), like a child who freezes in a pose. */
window.makeDancer = kind => {
  const api = __n.api, TAU = 2 * Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); let tF = -1e9, inHold = false, last = api.clock, t0 = null;
  api.on('freeze', () => { tF = api.clock; inHold = true; }); api.on('held', () => { inHold = false; });
  const ph = { a: 0, f: 0, b: 0, s: 0, arm: 0 }; let size = 0, D = window.DANCER = { kind, sp: 0, size: 0 };
  window.LABPOSE = (B, o) => {
    const t = api.clock, dt = cl(t - last, 0, .1), n = P.n; last = t; if (n === 'dance' && t0 === null) t0 = t;
    let sp = 0, sz = 1, armOnly = 0;
    if (kind === 'still') { sp = 0; sz = 0; }
    else if (kind === 'big') sp = n === 'dance' ? 1 : 0;
    else if (kind === 'soft') { sp = n === 'dance' ? .6 : 0; sz = .34; }
    else if (kind === 'lateE') sp = n === 'dance' && t0 !== null && t - t0 > 25 ? 1 : 0;
    else { const stop = kind === 'late' ? .75 : .3, d = t - tF; sp = inHold ? (kind === 'moves' ? 1 : cl(1 - (d - stop) / .15)) : n === 'dance' ? 1 : 0; if (kind === 'arm' && inHold && d > stop) armOnly = 1; if (kind === 'twitch' && inHold && d > 1.5 && d < 2.0) armOnly = 1; } D.arm = armOnly;
    size += ((sz * (sp > 0 || inHold || kind === 'soft' && n === 'dance' ? 1 : .0)) - size) * (inHold ? 0 : 1 - Math.exp(-dt * 4)); D.sp = sp; D.size = size;
    ph.a += dt * TAU * 1.15 * sp; ph.f += dt * TAU * 1.7 * sp; ph.b += dt * TAU * 2 * sp; ph.s += dt * TAU * .6 * sp; ph.arm += dt * TAU * 1.4 * armOnly;
    const bounce = .5 - .5 * Math.cos(ph.b), sway = .16 * size * Math.sin(ph.s), hip = B.leg - .10 * size * bounce, chest = hip + B.torso, sh = chest, ear = chest + B.neck, nose = ear - .06;
    const arm = (sgn, th, fo) => { const sx = sgn * .5 + sway, el = [sx + sgn * Math.sin(th) * B.armU, sh - Math.cos(th) * B.armU], wr = [el[0] + sgn * Math.sin(th + fo) * B.armL, el[1] - Math.cos(th + fo) * B.armL]; return [el, wr]; };
    const [elL, wrL] = arm(1, .12 + size * (.85 + .8 * Math.sin(ph.a)) + (armOnly ? .5 * Math.sin(ph.arm) : 0) * 1, size * (.5 + .5 * Math.sin(ph.f)) + .5 * Math.sin(ph.arm * 1.3) * armOnly);
    const [elR, wrR] = arm(-1, .12 + size * (.85 + .8 * Math.sin(ph.a + 2.2)), size * (.5 + .5 * Math.sin(ph.f + 1.3)));
    const kneeOut = .05 + .08 * size * bounce;
    const Pp = { nose: [sway, nose], earL: [.2 + sway, ear], earR: [-.2 + sway, ear], shL: [.5 + sway, sh], shR: [-.5 + sway, sh], elL, elR, wrL, wrR,
      hipL: [B.hipW + sway * .5, hip], hipR: [-B.hipW + sway * .5, hip], knL: [B.hipW + kneeOut, hip / 2], knR: [-B.hipW - kneeOut, hip / 2], anL: [B.hipW + .04, 0], anR: [-B.hipW - .04, 0],
      top: [sway, ear + B.head * .95], chest: [sway * .8, sh - .38 * (sh - hip)], chestTop: [sway, sh - .14 * (sh - hip)] };
    return { P: Pp, hip, act: sp > .5 ? 'dance' : armOnly ? 'arm' : 'still' };
  };
};
/* where every light is against the DRAWN body (as ../cues/measure.js, with the sixth part "hands"), in % of the body's height in the picture */
window.CUEM2 = (() => {
  const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head', 'hands'], BONES = { knees: ['LeftLeg', 'RightLeg'], hips: ['Hips', 'LeftUpLeg', 'RightUpLeg'], ribs: ['Spine2', 'Spine1'], shoulders: ['LeftArm', 'RightArm'], head: ['Head', 'HeadTop'], hands: ['LeftHand', 'RightHand'] };
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), r1 = x => +x.toFixed(1), pairs = p => p === 'knees' || p === 'shoulders' || p === 'hands';
  function near(p, A) { let d = 1e9; for (const a of A) d = Math.min(d, d2(p, a)); for (let i = 0; i + 1 < A.length; i++) { const a = A[i], b = A[i + 1], L = d2(a, b) ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L)); d = Math.min(d, d2(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } return d; }
  function you() {
    const e = document.getElementById('you'), R = e.getBoundingClientRect(), k = R.width / 240, T = window.PLY && PLY.truth(), out = { box: [r1(R.left), r1(R.top), r1(R.width), r1(R.height)], lights: {}, shown: +getComputedStyle(e).opacity > .5 };
    const sg = document.getElementById('c2sign'); out.sign = sg && !sg.hidden ? sg.textContent : '';
    if (!T || !PLY.toBox(T.top)) return out;
    const top = PLY.toBox(T.top), feet = PLY.toBox(T.feet), vis = p => p[0] >= 0 && p[0] <= 240 && p[1] >= 0 && p[1] <= 320, bodyH = Math.max(1, Math.min(320, feet[1]) - Math.max(0, top[1]));
    out.bodyH = r1(bodyH); out.bodyPx = r1(bodyH * k); out.cut = { head: top[1] < 0, feet: feet[1] > 320 }; out.mid = [r1(R.left + (top[0] + feet[0]) / 2 * k), r1(R.top + (Math.max(0, top[1]) + Math.min(320, feet[1])) / 2 * k)];
    const L = window.CUE && CUE.you || {};
    for (const p of PARTS) { if (!L[p] || !L[p].length) continue; const A = T[p].map(PLY.toBox);
      const dd = pairs(p) ? Math.max(...L[p].map(l => Math.min(...A.map(a => d2([l.x, l.y], a))))) : Math.max(...L[p].map(l => near([l.x, l.y], A)));
      out.lights[p] = { px: r1(dd), pct: r1(dd / bodyH * 100), n: L[p].length, on: !!L[p][0].on, col: L[p][0].col, ring: L[p][0].ring, inBox: L[p].every(l => vis([l.x, l.y])) }; }
    return out;
  }
  const v = new (__n.T.Vector3)(), scr = w => { v.copy(w).project(__n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  function bone(n) { const B = __n.B, top = (__n.CFG.fit && __n.CFG.fit.top) || .33; if (n === 'HeadTop') { const w = new (__n.T.Vector3)().setFromMatrixPosition(B.Head.matrixWorld); w.y += top * .9; return w; } return B[n] ? new (__n.T.Vector3)().setFromMatrixPosition(B[n].matrixWorld) : null; }
  function nova() {
    const out = { lights: {} }, top = scr(bone('HeadTop')), f = ['LeftFoot', 'RightFoot', 'LeftToeBase'].map(bone).filter(Boolean).map(scr), feet = f.reduce((a, b) => a[1] > b[1] ? a : b), bodyH = Math.max(1, feet[1] - top[1]); out.bodyPx = r1(bodyH);
    const L = window.CUE && CUE.nova || {};
    for (const p of PARTS) { if (!L[p] || !L[p].length) continue; const A = BONES[p].map(bone).filter(Boolean).map(scr);
      const dd = pairs(p) ? Math.max(...L[p].map(l => Math.min(...A.map(a => d2([l.x, l.y], a))))) : Math.max(...L[p].map(l => near([l.x, l.y], A)));
      out.lights[p] = { px: r1(dd), pct: r1(dd / bodyH * 100), on: !!L[p][0].on, ring: L[p][0].ring }; }
    return out;
  }
  /* before (no lights on the body): how far the game's own cue (the big word, the meter) is from the player's picture, in body heights */
  function far() { const y = you(), c = id => { const e = document.getElementById(id); if (!e || +getComputedStyle(e).opacity < .3) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const o = {}; for (const id of ['big', 'en']) { const p = c(id); if (p && y.mid) o[id] = r1(d2(p, y.mid) / y.bodyPx * 100); } return o; }
  const ring = L => { let r = null; for (const p in L) if (L[p].ring != null) r = r == null ? L[p].ring : Math.min(r, L[p].ring); return r; };
  return { you, nova, far, measure: () => ({ t: +__n.api.clock.toFixed(2), part: P.n, phase: window.CUES2 && CUES2.phase, big: document.getElementById('big').textContent, you: you(), nova: nova(), far: far() }), rings: () => ({ you: ring(you().lights), nova: ring(nova().lights) }) };
})();
