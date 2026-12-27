/* Cue lab, page side: where is every light, where is the body part it belongs to, how far apart (in % of the body's height in the picture).
   You box: lights = what the game says it drew (window.CUE.you, canvas pixels) or, for old game files, the round things it really drew (YLOG.arcs).
            truth = the drawn person's own part places, sent through the camera picture's real place in the box (PLY.toBox).
   Nova: lights = window.CUE.nova (screen pixels) or the old light sprites in the scene; truth = her bones on the screen. */
window.CUEM = (() => {
  const PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head'], GREEN = '#5dff9a';
  const BONES = { knees: ['LeftLeg', 'RightLeg'], hips: ['Hips', 'LeftUpLeg', 'RightUpLeg'], ribs: ['Spine2', 'Spine1'], shoulders: ['LeftArm', 'RightArm'], head: ['Head', 'HeadTop'] };
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), r1 = x => +x.toFixed(1);
  /* distance from a point to the nearest of: the anchor points, and the straight lines between them */
  function near(p, A) { let d = 1e9; for (const a of A) d = Math.min(d, d2(p, a)); for (let i = 0; i + 1 < A.length; i++) { const a = A[i], b = A[i + 1], L = d2(a, b) ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L)); d = Math.min(d, d2(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } return d; }
  function oldYou() {                                                  // old game file: lights are groups of circles with one middle
    const g = __n.wv, st = g.st, act = st.task ? st.task.parts === 'all' ? PARTS : st.task.parts : [], lit = PARTS.filter(p => act.includes(p) || st.done[p]);
    const G = []; for (const a of (window.YLOG || { arcs: [] }).arcs) { const q = G.find(x => d2([x.x, x.y], [a.x, a.y]) < .5); if (q) q.a.push(a); else G.push({ x: a.x, y: a.y, a: [a] }); }
    const L = {}; if (G.length === lit.length) lit.forEach((p, i) => { const q = G[i]; L[p] = [{ x: q.x, y: q.y, r: q.a[1] ? q.a[1].r : q.a[0].r, ring: q.a[2] ? q.a[2].r : null, col: q.a[1] && q.a[1].fill, on: act.includes(p) }]; });
    return L;
  }
  function you() {
    const e = document.getElementById('you'), R = e.getBoundingClientRect(), k = R.width / 240, T = window.PLY && PLY.truth(), out = { box: [r1(R.left), r1(R.top), r1(R.width), r1(R.height)], lights: {}, shown: +getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility !== 'hidden' };
    out.text = ((window.YLOG || {}).text || []).map(t => t.t).join(' / '); out.sign = (document.getElementById('usign') && !document.getElementById('usign').hidden && document.getElementById('usign').textContent) || (/Step back|can.t see|I see/.test(out.text) ? out.text : '');
    if (!T || !PLY.toBox(T.top)) return out;
    const top = PLY.toBox(T.top), feet = PLY.toBox(T.feet), vis = p => p[0] >= 0 && p[0] <= 240 && p[1] >= 0 && p[1] <= 320;
    const bodyH = Math.max(1, Math.min(320, feet[1]) - Math.max(0, top[1])); out.bodyH = r1(bodyH); out.bodyPx = r1(bodyH * k); out.headTop = r1(top[1]); out.feet = r1(feet[1]); out.act = T.act;
    out.cut = { head: top[1] < 0, feet: feet[1] > 320 };
    const L = window.CUE && CUE.you ? CUE.you : oldYou();
    for (const p of PARTS) {
      const A = T[p].map(PLY.toBox); out['t_' + p] = A[0].map(r1);
      if (!L[p] || !L[p].length) continue;
      const ds = L[p].map(l => near([l.x, l.y], p === 'knees' || p === 'shoulders' ? [A[0]].concat([]) && A : A)), dd = p === 'knees' || p === 'shoulders' ? Math.max(...L[p].map(l => Math.min(...A.map(a => d2([l.x, l.y], a))))) : Math.max(...ds);
      out.lights[p] = { px: r1(dd), pct: r1(dd / bodyH * 100), r: r1(L[p][0].r * k), ring: L[p][0].ring != null ? +(+L[p][0].ring).toFixed(4) : null, n: L[p].length, on: !!L[p][0].on, col: L[p][0].col, partInBox: A.some(vis), lightInBox: L[p].every(l => vis([l.x, l.y])), at: L[p].map(l => [r1(l.x), r1(l.y)]) };
    }
    return out;
  }
  const v = new (__n.T.Vector3)(), scr = w => { v.copy(w).project(__n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  function bone(n) { const B = __n.B, top = (__n.CFG.fit && __n.CFG.fit.top) || .33; if (n === 'HeadTop') { const w = new (__n.T.Vector3)().setFromMatrixPosition(B.Head.matrixWorld); w.y += top * .9; return w; } return B[n] ? new (__n.T.Vector3)().setFromMatrixPosition(B[n].matrixWorld) : null; }
  function oldNova() {
    const M = []; __n.scene.traverse(o => { if (o.isInstancedMesh && o.count === 7 && (o.renderOrder === 6 || o.renderOrder === 7)) M.push(o); });
    const dots = M.find(o => o.renderOrder === 6), rings = M.find(o => o.renderOrder === 7), L = {}, m = new (__n.T.Matrix4)(), p = new (__n.T.Vector3)(), q = new (__n.T.Quaternion)(), s = new (__n.T.Vector3)(), right = new (__n.T.Vector3)(1, 0, 0).applyQuaternion(__n.cam.quaternion);
    if (!dots) return L; const NAME = ['knees', 'knees', 'hips', 'ribs', 'shoulders', 'shoulders', 'head'];
    NAME.forEach((n, i) => { dots.getMatrixAt(i, m); m.decompose(p, q, s); if (s.x < .001) return; const c = scr(p), e = scr(p.clone().addScaledVector(right, s.x / 2)); let ring = null; if (rings) { rings.getMatrixAt(i, m); m.decompose(p, q, s); if (s.x > .001) ring = s.x; } (L[n] = L[n] || []).push({ x: c[0], y: c[1], r: d2(c, e), ring, on: __n.wv.st.amt[n] > .5 }); });
    return L;
  }
  function nova() {
    const out = { lights: {} }, top = scr(bone('HeadTop')), f = ['LeftFoot', 'RightFoot', 'LeftToeBase'].map(bone).filter(Boolean).map(scr), feet = f.length ? f.reduce((a, b) => a[1] > b[1] ? a : b) : top;
    const bodyH = Math.max(1, feet[1] - top[1]); out.bodyPx = r1(bodyH); out.top = top.map(r1); out.feet = feet.map(r1);
    const L = window.CUE && CUE.nova ? CUE.nova : oldNova();
    for (const p of PARTS) {
      const A = BONES[p].map(bone).filter(Boolean).map(scr); out['t_' + p] = A[0].map(r1); if (!L[p] || !L[p].length) continue;
      const dd = p === 'knees' || p === 'shoulders' ? Math.max(...L[p].map(l => Math.min(...A.map(a => d2([l.x, l.y], a))))) : Math.max(...L[p].map(l => near([l.x, l.y], A)));
      out.lights[p] = { px: r1(dd), pct: r1(dd / bodyH * 100), r: r1(L[p][0].r), ring: L[p][0].ring, n: L[p].length, on: !!L[p][0].on, at: L[p].map(l => [r1(l.x), r1(l.y)]) };
    }
    return out;
  }
  function measure() {
    const g = __n.wv, y = you(), n = nova(), st = g.st, jump = {};
    for (const p of PARTS) if (y.lights[p] && n.lights[p]) { const a = y.lights[p].at[0], k = y.box[2] / 240; jump[p] = r1(d2([y.box[0] + a[0] * k, y.box[1] + a[1] * k], n.lights[p].at[0])); }
    return { t: +g.clock.toFixed(2), beat: +g.beat.toFixed(3), part: P.n, task: st.task && { parts: st.task.parts, mode: st.task.mode }, n: st.n, need: st.need, desk: !!st.desk, big: document.getElementById('big').textContent, view: [innerWidth, innerHeight], you: y, nova: n, jump };
  }
  function rings() {
    const y = you().lights, n = nova().lights, f = L => { let r = null; for (const p in L) if (L[p].ring != null) r = r == null ? L[p].ring : Math.min(r, L[p].ring); return r; };
    return { you: f(y), nova: f(n) };
  }
  function flashOn() { if (window.CUE && CUE.flash != null) return !!CUE.flash; const y = you().lights; for (const p in y) if (y[p].on && y[p].col === GREEN) return true; return false; }
  return { measure, rings, flashOn, sign: () => you().sign, you, nova };
})();
