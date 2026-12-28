/* Pretend player for the WAVE (wave lane, 28 Dec 2026), page side. Load after ../cues/player.js.
   makeWaver({ kind, amp }) sets window.LABPOSE: the drawn person of player.js (head, shirt, arms, legs) does the wave with arms from the game's own body picture (body2d, at a desk body2dDesk),
   and fixTips() gives the tracker the fingertips too (the wrist is judged against them).
   kinds: beat (follows her while she shows, then lifts exactly on the closing ring) · robot (the game's own robot: its own tempo) · small (like beat, but too small to count) · still (arms out, no lift) */
window.makeWaver = o => {
  const g = __n.wv, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), D = window.WAVER = { kind: o.kind || 'beat', amp: o.amp || .8, from: null, last: null };
  const LV = [1, 2, 3, 4, 5, 6], bump = u => Array.from({ length: 8 }, (_, k) => { const d = Math.abs(k - u) / 1.7; return d < 1 ? Math.cos(d * PI / 2) ** 2 : 0; });
  window.LABPOSE = (B, spec) => {
    let [lv, out] = g.robot(); const K = g.st.task, n = P.n, C = g.cue, Z = new Array(8).fill(0);
    if (D.kind === 'still') lv = Z;
    else if (D.kind !== 'robot' && C && K && (n === 'watch' || n === 'turn')) {        // on the ring
      const b = C.gb(); lv = Z.slice();
      if (K.kind === 'joint') { const d = Math.abs(b - C.ck.up); lv[LV[K.i]] = d < .9 ? .5 + .5 * Math.cos(d / .9 * PI) : 0; }
      else if (K.key) { if (D.from == null && C.ck.dots === 3) D.from = C.ck.up; if (D.from != null) { const back = K.key === 'f-' || K.key === 'r1', u = 1 + b - D.from; if (u > (K.key[0] === 'r' ? 5 : 8.6)) D.from = null; lv = bump(back ? 7 - u : u); if (K.key[0] === 'r') lv = lv.map((v, i) => (back ? i > 3 : i < 4) ? v : 0); } else { const u = b - C.ck.up + 1, back = K.key === 'f-' || K.key === 'r1'; lv = u > -2 ? bump(back ? 7 - u : u) : Z; if (K.key[0] === 'r') lv = lv.map((v, i) => (back ? i > 3 : i < 4) ? v : 0); } }
    } else D.from = null;
    if (n !== 'watch' && n !== 'turn') D.from = null;
    const amp = D.kind === 'small' ? (o.amp || .2) : D.amp, desk = g.desk, A2 = (desk ? g.body2dDesk : g.body2d)(lv, out, amp); D.lv = lv;
    const hip = B.leg, chest = hip + B.torso, sh = chest, ear = chest + B.neck, nose = ear - .06, P3 = { nose: [0, nose], earL: [.2, ear], earR: [-.2, ear], hipL: [B.hipW, hip], hipR: [-B.hipW, hip], knL: [B.hipW + .05, hip / 2], knR: [-B.hipW - .05, hip / 2], anL: [B.hipW + .04, 0], anR: [-B.hipW - .04, 0], top: [0, ear + B.head * .95], chest: [0, sh - .38 * (sh - hip)], chestTop: [0, sh - .14 * (sh - hip)] };
    [['L', 0], ['R', 1]].forEach(([q, s]) => { const a = A2[s]; ['sh', 'el', 'wr', 'tip'].forEach((n2, i) => { P3[n2 + q] = [-a[i][0], sh + a[i][1]]; }); });
    return { P: P3, hip, act: D.kind };
  };
};
window.fixTips = M => { const f = M.landmarker.detectForVideo, inP = p => p[0] > .01 && p[0] < .99 && p[1] > .01 && p[1] < .99; M.landmarker.detectForVideo = (...a) => { const r = f(...a), k = r.landmarks[0]; if (k && M.K.tipL) { k[19] = { x: M.K.tipL[0], y: M.K.tipL[1], z: 0, visibility: inP(M.K.tipL) ? .9 : .1 }; k[20] = { x: M.K.tipR[0], y: M.K.tipR[1], z: 0, visibility: inP(M.K.tipR) ? .9 : .1 }; } return r; };
  const p0 = M.paint; M.paint = () => { p0(); if (!M.K || !M.K.tipL) return; const g = M.video.getContext('2d'), w = M.spec.vw, h = M.spec.vh, s = M.spec.sw * h; g.lineCap = 'round'; g.strokeStyle = M.spec.build === 'child' ? '#f2c7a2' : '#d9a273'; g.lineWidth = .22 * s; for (const q of 'LR') { g.beginPath(); g.moveTo(M.K['wr' + q][0] * w, M.K['wr' + q][1] * h); g.lineTo(M.K['tip' + q][0] * w, M.K['tip' + q][1] * h); g.stroke(); } }; };
/* every light against the DRAWN body, in % of the body's height in the picture. Points 0..5, left to right on the screen. */
window.CUEM3 = (() => {
  const J = ['wrL', 'elL', 'shL', 'shR', 'elR', 'wrR'], BN = ['RightHand', 'RightForeArm', 'RightArm', 'LeftArm', 'LeftForeArm', 'LeftHand'], NAME = ['wrist', 'elbow', 'shoulder', 'shoulder', 'elbow', 'wrist'], d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), r1 = x => +x.toFixed(1);
  const v = new (__n.T.Vector3)(), scr = w => { v.copy(w).project(__n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, bone = b => new (__n.T.Vector3)().setFromMatrixPosition(b.matrixWorld);
  function you() {
    const R = document.getElementById('you').getBoundingClientRect(), k = R.width / 240, u = 400 / 240, out = { box: [r1(R.left), r1(R.top), r1(R.width), r1(R.height)], lights: {} }; if (!window.PLY || !PLY.K || !window.YLOG || !YLOG.img) return out;
    const at = n => PLY.toBox([PLY.K[n][0] * PLY.spec.vw, PLY.K[n][1] * PLY.spec.vh]).map(x => x / u), top = at('top'), feet = at('anL'), full = feet[1] - top[1], H = Math.min(192, feet[1]) - Math.max(0, top[1]); out.bodyPx = r1(H * k); out.fullPx = r1(full * k); out.top = r1(top[1]); out.face = [...at('nose'), PLY.truth().headR / PLY.spec.vw * 1]; out.sw = r1(d2(at('shL'), at('shR')) * k);
    for (const p in (CUE.you || {})) { const i = +p.slice(1), l = CUE.you[p][0], t = at(J[i]); out.lights[p + ' ' + NAME[i]] = { pct: r1(d2([l.x, l.y], t) / H * 100), ring: l.ring, on: l.on, col: l.col, inBox: l.x > 0 && l.x < 240 && l.y > 0 && l.y < 192 }; } return out; }
  function nova() { const B = __n.B, H = scr(bone(B.LeftFoot))[1] - scr(bone(B.Head))[1], out = {}, Y = __n.you; for (const p in (CUE.nova || {})) { const i = +p.slice(1), l = CUE.nova[p][0]; let t; if (p[0] === 'a') t = scr(i === 0 ? Y.hand(1, bone(B.Head)) : i === 5 ? Y.hand(0, bone(B.Head)) : bone(Y.B[['', 'foreR', 'armR', 'armL', 'foreL'][i]])); else t = scr(bone(B[BN[i]])); out[p + ' ' + NAME[i]] = { pct: r1(d2([l.x, l.y], t) / H * 100), ring: l.ring, on: l.on }; } return out; }
  const ring = L => { let r = null; for (const p in L) if (L[p].ring != null) r = r == null ? L[p].ring : Math.min(r, L[p].ring); return r; };
  return { you, nova, rings: () => ({ you: ring(you().lights), nova: ring(nova()) }), measure: () => ({ t: +__n.now.toFixed(2), part: P.n, task: __n.wv.st.task, desk: __n.wv.desk, dots: __n.wv.cue && __n.wv.cue.ck.dots, you: you(), nova: nova() }) };
})();
