/* Games bench, page side: a pretend player in front of the camera, for Wave, Freeze and Energy.
   It gives MediaPipe-shaped body points to the page through __n.fake, so they pass the page's REAL camera path
   (mirror, shoulder ruler, visibility gates, each game's own judging).
   The points are real: MediaPipe on real dance films (lm_bake.py), seen as a phone at 2.3 m / 3 m ("mid", "far")
   or as a laptop with the player sitting close ("desk" = head and chest only, "desk2" = leaning back, down to the waist).
   A "model" wave player is the real standing film (real shake and sway) with arms built by wave.js's own geometry plus real arm shake.
   Everything is seeded: the same player gives the same run. */
window.makePlayer = (o, DATA) => {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
  let seed = o.seed || 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const FILL = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 9: 0, 10: 0, 17: 15, 21: 15, 18: 16, 22: 16, 29: 27, 31: 27, 30: 28, 32: 28 };
  function film(name) {
    const d = DATA[name]; if (!d) throw new Error('no film ' + name); const F = d.f.slice(); for (let i = 0; i < F.length; i++) if (!F[i]) F[i] = F[i - 1] || F.find(Boolean);
    const N = F.length, ix = {}; d.pts.forEach((j, i) => ix[j] = i * 3); const tri = (i, a = 0, b = N - 1) => { const n = b - a, m = 2 * n; i = ((i % m) + m) % m; return a + (i < n ? i : m - i); };
    /* body points at second t; the film runs forward then backward, without a jump (inside [a, b] seconds when given) */
    const get = (t, a, b) => { const f = t * d.fps, A = a != null ? Math.round(a * d.fps) : 0, B = b != null ? Math.round(b * d.fps) : N - 1, i0 = tri(Math.floor(f), A, B), i1 = tri(Math.floor(f) + 1, A, B), k = f - Math.floor(f), P = new Array(33);
      for (const j of d.pts) { const q = ix[j]; P[j] = { x: (F[i0][q] * (1 - k) + F[i1][q] * k) / 1e4, y: (F[i0][q + 1] * (1 - k) + F[i1][q + 1] * k) / 1e4, z: 0, visibility: Math.min(F[i0][q + 2], F[i1][q + 2]) / 100 }; }
      for (const j in FILL) P[j] = { ...P[FILL[j]] }; return P; };
    return { d, N, get, A: d.w / d.h, len: (N - 1) / d.fps };
  }
  const V = o.view || 'mid', F = n => film(n + '-' + V), base = F(o.base || 'sway'), BW = o.baseWin || [], A = base.A, vw = base.d.w, vh = base.d.h;
  const mixP = (P, Q, k) => P.map((p, j) => ({ x: p.x + (Q[j].x - p.x) * k, y: p.y + (Q[j].y - p.y) * k, z: 0, visibility: k < .5 ? p.visibility : Q[j].visibility }));
  const G = () => __n.wv, part = () => window.P.n, clock = () => __n.now;
  let pts;

  /* ---------- FREEZE: dances, and at "Freeze!" stops (or not) ---------- */
  if (o.game === 'freeze') {
    const dance = F(o.dance || 'hype'), hold = o.hold ? F(o.hold) : null, HW = o.holdWin || { star: [1.6, 3.4], bear: [1.5, 3.7], frog: [1.35, 3.05] }[o.hold] || [0, 9] /* [n8 freeze, 28 Dec] star and frog: the seconds where the dancer really stands in the shape. The old windows ran .1 to .3 s into her leaving it; the new game judges every hold to its end (2.5 and 5 s), so that movement was (rightly) seen */; let h0 = -1;
    const calmF = hold || F('bear'), CW = hold ? HW : [1.5, 3.7];   /* [n8 freeze] "Stand still for a moment": a player who holds in the freezes also stands still here; a player who never stops dances through it */
    pts = t => { if (o.kind === 'gone' && (part() === 'hold' || part() === 'dance')) return null;
      if (part() === 'calib' && (o.kind == null || o.kind === 'wiggle' || o.calm)) return calmF.get(t, ...CW);
      const D = dance.get(t); if (part() !== 'hold') { h0 = -1; return D; } if (h0 < 0) h0 = t; const u = t - h0;
      if (o.kind === 'moving') return D; if (o.kind === 'wiggle') { const S = hold.get(u, ...HW), w = Math.sin(u * 5) * (o.amp || .25) * Math.abs(S[11].x - S[12].x); for (const j of [13, 15, 17, 19, 21]) S[j].y += w * (j === 13 ? .5 : 1); return S; }
      const k = ss((u - (o.react ?? .3)) / .25); return k <= 0 ? D : mixP(D, hold.get(u, ...HW), k); };
  }
  /* ---------- ENERGY: dances, stands, starts late, or is not there ---------- */
  if (o.game === 'energy') {
    const dance = F(o.dance || 'hype'), amp = o.amp ?? 1;
    pts = t => { if (o.kind === 'gone') return null; const S = base.get(t); if (o.kind === 'stand') return S; if (o.kind === 'late' && t < (o.after || 25)) return S; if (o.kind === 'leaves' && t > (o.after || 20)) return null;
      const D = dance.get(t * (o.speed || 1)); return amp === 1 ? D : mixP(S, D, amp); };
  }
  /* ---------- WAVE ---------- */
  if (o.game === 'wave') {
    const src = o.film ? F(o.film) : null, bent = !!o.bent, NZ = o.shake || (bent && o.bent !== 'auto' ? 'bear' : 'sway'), noiseF = F(NZ), NW = NZ === 'bear' ? [1.5, 3.7] : null, RES = {}; /* real arm shake: what is left of the standing film's arm points after a slow average.
       A player at a desk with BENT arms (bent: true): the shake of the real film where the arms are held up, bent, inside the picture (the bear shape, seconds 1.5 to 3.7), in the same view */
    { const fps = noiseF.d.fps, i0 = NW ? Math.round(NW[0] * fps) : 0, n = NW ? Math.round((NW[1] - NW[0]) * fps) : noiseF.N; for (const j of [13, 14, 15, 16, 19, 20]) { const xs = [], ys = []; for (let i = 0; i < n; i++) { const p = noiseF.get((i0 + i) / fps)[j]; xs.push(p.x); ys.push(p.y); } const avg = (a, i) => { let s = 0, c = 0; for (let q = Math.max(0, i - 6); q <= Math.min(n - 1, i + 6); q++) { s += a[q]; c++; } return s / c; }; RES[j] = xs.map((x, i) => [x - avg(xs, i), ys[i] - avg(ys, i)]); } }
    const shake = (j, t) => { const r = RES[j], n = r.length, f = t * noiseF.d.fps, m = 2 * (n - 1), i = ((Math.floor(f) % m) + m) % m, q = i < n ? i : m - i; return r[q]; };
    const turn = (P, c, a, from) => { const C = P[c].slice(), co = Math.cos(a), si = Math.sin(a); for (let i = from; i < 4; i++) { const x = P[i][0] - C[0], y = P[i][1] - C[1]; P[i] = [C[0] + x * co - y * si, C[1] + x * si + y * co]; } };
    /* "then": the player gets up from the desk at second "at" and stands back, seen by the SAME laptop camera: the phone points (a tall picture) set into the wide picture, same height */
    const far = o.then ? film('sway-' + o.then) : null, kx = far ? far.A / A : 1, wideP = P => P.map(p => ({ ...p, x: .5 + (p.x - .5) * kx }));
    let tapped = false, tapT = 0;
    const tap = () => { const g = G(); if (!g) return; const wb = document.getElementById('wb'), ui = document.getElementById('ui');
      if (o.tapPick !== false && wb && !wb.hidden && part() === 'pick' && window.P.t > (o.pickAfter || 3) && !tapped) { tapped = true; wb.children[o.side === 0 ? 0 : 1].click(); } if (part() !== 'pick') tapped = false;
      if (o.next && ui && !ui.hidden && clock() - tapT > o.next) { tapT = clock(); ui.children[1].click(); } };
    pts = t => { tap(); const up = far && t > o.at, g = G(), B = (up ? wideP(far.get(t)) : base.get(t, ...BW)).map(p => o.shift ? { ...p, x: p.x + o.shift } /* stands at the edge of the picture */ : p); if (o.kind === 'gone' && t > 12) return null;
      if (src) { const S = o.win ? src.get(t, ...o.win) : src.get(t * (o.speed || 1)); return S; }                                      // a film as it is: standing, dancing, a real arm wave
      if (o.kind === 'stand') return B;                                                                   // arms down
      /* model: her arms come from wave.js's own picture of a person (body2d), in shoulder widths, on the real standing body */
      const [lv, out] = g.robot(), still = o.kind === 'armout', amp = o.amp ?? .8, flail = o.kind === 'flail', b = ((o.bent === 'auto' ? g.desk : bent) && !up ? g.body2dDesk : g.body2d)(still || flail ? new Array(8).fill(0) : lv, o.kind === 'armout' ? (o.side === 0 ? [1, 0] : [0, 1]) : flail ? [1, 1] : out, amp);
      /* flailing: bent arms, the forearms swing like a big hello and the elbows pump, each at its own speed. Movement, but no joint alone and no wave. */
      if (flail) b.forEach((Pp, s) => { turn(Pp, 0, .38 * Math.sin(t * 5.3 + s * 2.1) + .2 * Math.sin(t * 2.2 + s), 1); turn(Pp, 1, .75 * Math.sin(t * 8.1 + s * 1.3) + .3 * Math.sin(t * 3.4), 2); });
      if (g.scriptB && !still && !flail && !bent && o.old !== true) g.scriptB(b, lv, amp);   /* [n17] the page teaches the script's moves: the player copies those */
      const c = [(B[11].x + B[12].x) / 2, (B[11].y + B[12].y) / 2], sw = Math.hypot((B[11].x - B[12].x) * A, B[11].y - B[12].y), nz = o.noise ?? 1;
      [[1, [12, 14, 16, 20]], [0, [11, 13, 15, 19]]].forEach(([s, I]) => b[s].forEach((q, i) => { if (i > 3) return; const j = I[i], n = i ? shake(j, t).map(v => up ? v * .4 : v) /* standing back the person is smaller in the picture, and so is the shake */ : [0, 0]; let x = 1 - (.5 + q[0] * sw / A) + (c[0] - .5) + n[0] * nz, y = c[1] - q[1] * sw + n[1] * nz, v = B[j].visibility > .5 ? B[j].visibility : .9;
        if (i && (x < 0 || x > 1 || y < 0 || y > 1)) { /* out of the picture: the tracker guesses, shakier and less sure (measured on the real desk films) */ x += (rnd() - .5) * .03; y += (rnd() - .5) * .03; v = .25 + .5 * rnd(); }
        if (i) B[j] = { x, y, z: 0, visibility: v }; else B[j] = { ...B[j], y: B[j].y - q[1] * sw }; }));   // the shoulder itself only lifts for (const j in FILL) if (FILL[j]) B[j] = { ...B[FILL[j]] };
      return B; };
  }
  /* ---------- the camera and the tracker ---------- */
  const c = document.createElement('canvas'); c.width = vw; c.height = vh; const g2 = c.getContext('2d'); g2.fillStyle = '#556'; g2.fillRect(0, 0, vw, vh);
  for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
  let last = null, lastT = -9; const fps = o.fps || 18;
  /* [n8 freeze] o.jit: a shaky camera. Every point of every picture is moved by a random bit (o.jit = the usual size, as a part of the shoulder width) */
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, shakeAll = P => { const w = Math.hypot((P[11].x - P[12].x) * A, P[11].y - P[12].y) * o.jit; return P.map(p => ({ ...p, x: p.x + gauss() * w / A, y: p.y + gauss() * w })); };
  const landmarker = { detectForVideo(v, now) { const t = clock(); if (t - lastT >= 1 / fps - 1e-4) { lastT = t; last = pts(t - (o.lat ?? .08)); if (last && o.jit) last = shakeAll(last); if (last && o.drop && rnd() < o.drop) last = null; } return { landmarks: last ? [last] : [] }; } };
  /* draw the points into the pretend camera picture, so a still shows what the game saw */
  const paint = () => { const L = last, X = i => L[i].x * vw, Y = i => L[i].y * vh, wide = vw > vh; g2.globalAlpha = 1; g2.fillStyle = '#5a6a7b'; g2.fillRect(0, 0, vw, vh); g2.fillStyle = '#52616f'; g2.fillRect(vw * .06, vh * .08, vw * .2, vh * .3); g2.fillRect(vw * .74, vh * .14, vw * .18, vh * .22); if (!L) return;
    const sw = Math.hypot(X(11) - X(12), Y(11) - Y(12)), cx = (X(11) + X(12)) / 2, cy = (Y(11) + Y(12)) / 2, seen = (a, b) => Math.min(L[a].visibility, L[b].visibility) > .45, line = (a, b, w, col) => { g2.globalAlpha = seen(a, b) ? 1 : .28; g2.strokeStyle = col; g2.lineWidth = w; g2.beginPath(); g2.moveTo(X(a), Y(a)); g2.lineTo(X(b), Y(b)); g2.stroke(); g2.globalAlpha = 1; }; g2.lineCap = g2.lineJoin = 'round';
    if (!wide) { for (const [a, b] of [[23, 25], [25, 27], [24, 26], [26, 28]]) line(a, b, sw * .3, '#3b3f58'); g2.fillStyle = '#7d63c9'; g2.beginPath(); g2.moveTo(X(11) + sw * .08, Y(11) - sw * .1); g2.lineTo(X(12) - sw * .08, Y(12) - sw * .1); g2.lineTo(X(24) - sw * .1, Y(24)); g2.lineTo(X(23) + sw * .1, Y(23)); g2.fill(); }
    else { /* sitting at a desk: the chest goes out of the picture at the bottom */ g2.fillStyle = '#7d63c9'; g2.beginPath(); g2.roundRect(cx - sw * .6, cy - sw * .13, sw * 1.2, vh, sw * .28); g2.fill(); }
    g2.fillStyle = '#f3c9a5'; g2.fillRect(cx - sw * .13, cy - sw * .5, sw * .26, sw * .45); const hx = X(0), hy = Y(0) - sw * .05, hr = sw * .43; g2.beginPath(); g2.arc(hx, hy, hr, 0, 7); g2.fill(); g2.fillStyle = '#4a2f1f'; g2.beginPath(); g2.arc(hx, hy - hr * .12, hr * 1.04, Math.PI * 1.02, Math.PI * 1.98); g2.fill(); g2.fillStyle = '#34205f'; for (const e of [-.36, .36]) { g2.beginPath(); g2.arc(hx + e * hr, hy + hr * .08, hr * .075, 0, 7); g2.fill(); } g2.strokeStyle = '#34205f'; g2.lineWidth = Math.max(2, hr * .06); g2.beginPath(); g2.arc(hx, hy + hr * .32, hr * .3, .15 * Math.PI, .85 * Math.PI); g2.stroke();
    for (const [sh, el, wr, tp] of [[11, 13, 15, 19], [12, 14, 16, 20]]) { line(sh, el, sw * .3, '#8d74d6'); line(el, wr, sw * .2, '#f3c9a5'); line(wr, tp, sw * .2, '#f3c9a5'); g2.globalAlpha = seen(wr, tp) ? 1 : .28; g2.fillStyle = '#f3c9a5'; g2.beginPath(); g2.arc(X(tp), Y(tp), sw * .13, 0, 7); g2.fill(); g2.globalAlpha = 1; }
    if (wide) { g2.fillStyle = '#8a6a4a'; g2.fillRect(0, vh * .955, vw, vh * .045); } };
  return { video: c, landmarker, paint, info: { view: V, w: vw, h: vh } };
};
