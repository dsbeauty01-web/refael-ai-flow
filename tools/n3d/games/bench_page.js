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
  const V = o.view || 'mid', F = n => film(n + '-' + V), base = F(o.base || 'sway'), A = base.A, vw = base.d.w, vh = base.d.h;
  const mixP = (P, Q, k) => P.map((p, j) => ({ x: p.x + (Q[j].x - p.x) * k, y: p.y + (Q[j].y - p.y) * k, z: 0, visibility: k < .5 ? p.visibility : Q[j].visibility }));
  const G = () => __n.wv, part = () => window.P.n, clock = () => __n.now;
  let pts;

  /* ---------- FREEZE: dances, and at "Freeze!" stops (or not) ---------- */
  if (o.game === 'freeze') {
    const dance = F(o.dance || 'hype'), hold = o.hold ? F(o.hold) : null, HW = { star: [1.5, 3.7], bear: [1.5, 3.7], frog: [1.25, 3.15] }[o.hold] || [0, 9]; let h0 = -1;
    pts = t => { if (o.kind === 'gone' && (part() === 'hold' || part() === 'dance')) return null;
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
    const src = o.film ? F(o.film) : null, noiseF = F('sway'), RES = {}; /* real arm shake: what is left of the standing film's arm points after a slow average */
    { const n = noiseF.N, fps = noiseF.d.fps; for (const j of [13, 14, 15, 16, 19, 20]) { const xs = [], ys = []; for (let i = 0; i < n; i++) { const p = noiseF.get(i / fps)[j]; xs.push(p.x); ys.push(p.y); } const avg = (a, i) => { let s = 0, c = 0; for (let q = Math.max(0, i - 6); q <= Math.min(n - 1, i + 6); q++) { s += a[q]; c++; } return s / c; }; RES[j] = xs.map((x, i) => [x - avg(xs, i), ys[i] - avg(ys, i)]); } }
    const shake = (j, t) => { const r = RES[j], n = r.length, f = t * noiseF.d.fps, m = 2 * (n - 1), i = ((Math.floor(f) % m) + m) % m, q = i < n ? i : m - i; return r[q]; };
    let tapped = false, tapT = 0;
    const tap = () => { const g = G(); if (!g) return; const wb = document.getElementById('wb'), ui = document.getElementById('ui');
      if (o.tapPick !== false && wb && !wb.hidden && part() === 'pick' && window.P.t > (o.pickAfter || 3) && !tapped) { tapped = true; wb.children[o.side === 0 ? 0 : 1].click(); } if (part() !== 'pick') tapped = false;
      if (o.next && ui && !ui.hidden && clock() - tapT > o.next) { tapT = clock(); ui.children[1].click(); } };
    pts = t => { tap(); const g = G(), B = base.get(t); if (o.kind === 'gone' && t > 12) return null;
      if (src) { const S = src.get(t * (o.speed || 1)); return S; }                                      // a film as it is: standing, dancing, a real arm wave
      if (o.kind === 'stand') return B;                                                                   // arms down
      /* model: her arms come from wave.js's own picture of a person (body2d), in shoulder widths, on the real standing body */
      const [lv, out] = g.robot(), still = o.kind === 'armout', amp = o.amp ?? .8, b = g.body2d(still ? new Array(8).fill(0) : lv, o.kind === 'armout' ? (o.side === 0 ? [1, 0] : [0, 1]) : out, amp);
      const c = [(B[11].x + B[12].x) / 2, (B[11].y + B[12].y) / 2], sw = Math.hypot((B[11].x - B[12].x) * A, B[11].y - B[12].y), nz = o.noise ?? 1;
      [[1, [12, 14, 16, 20]], [0, [11, 13, 15, 19]]].forEach(([s, I]) => b[s].forEach((q, i) => { if (i > 3) return; const j = I[i], n = i ? shake(j, t) : [0, 0]; let x = 1 - (.5 + q[0] * sw / A) + (c[0] - .5) + n[0] * nz, y = c[1] - q[1] * sw + n[1] * nz, v = B[j].visibility > .5 ? B[j].visibility : .9;
        if (i && (x < 0 || x > 1 || y < 0 || y > 1)) { /* out of the picture: the tracker guesses, shakier and less sure (measured on the real desk films) */ x += (rnd() - .5) * .03; y += (rnd() - .5) * .03; v = .25 + .5 * rnd(); }
        if (i) B[j] = { x, y, z: 0, visibility: v }; else B[j] = { ...B[j], y: B[j].y - q[1] * sw }; }));   // the shoulder itself only lifts for (const j in FILL) if (FILL[j]) B[j] = { ...B[FILL[j]] };
      return B; };
  }
  /* ---------- the camera and the tracker ---------- */
  const c = document.createElement('canvas'); c.width = vw; c.height = vh; const g2 = c.getContext('2d'); g2.fillStyle = '#556'; g2.fillRect(0, 0, vw, vh);
  for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(c, k, { value: v });
  let last = null, lastT = -9; const fps = o.fps || 18;
  const landmarker = { detectForVideo(v, now) { const t = clock(); if (t - lastT >= 1 / fps - 1e-4) { lastT = t; last = pts(t - (o.lat ?? .08)); if (last && o.drop && rnd() < o.drop) last = null; } return { landmarks: last ? [last] : [] }; } };
  /* draw the points into the pretend camera picture, so a still shows what the game saw */
  const paint = () => { g2.fillStyle = '#556'; g2.fillRect(0, 0, vw, vh); if (!last) return; g2.strokeStyle = '#dde'; g2.lineWidth = Math.max(3, vw / 60); g2.lineCap = 'round'; for (const [a, b] of [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]]) { g2.globalAlpha = Math.min(last[a].visibility, last[b].visibility) > .45 ? 1 : .25; g2.beginPath(); g2.moveTo(last[a].x * vw, last[a].y * vh); g2.lineTo(last[b].x * vw, last[b].y * vh); g2.stroke(); } g2.globalAlpha = 1; g2.fillStyle = '#f3c9a5'; g2.beginPath(); g2.arc(last[0].x * vw, last[0].y * vh, Math.abs(last[11].x - last[12].x) * vw * .38, 0, 7); g2.fill(); };
  return { video: c, landmarker, paint, info: { view: V, w: vw, h: vh } };
};
