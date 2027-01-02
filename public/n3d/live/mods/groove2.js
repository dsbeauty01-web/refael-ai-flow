/* GROOVE2 (lane n79, 2 Jan 2027): a copy of groove.js (lane n70) under its own names, with a new dance file. Test page c=o-groove2 only; o-groove and groove.js stay as they are.
   New in the data (tools/n3d/groove2): every drop as deep as in the film, chest and shoulder line read from the film's picture, the chest stays while the hips swing, hanging arms answer late, hands close to the body, the change to the hand sign picture by picture.
   One key: "mods": [the page's own ..., "groove2"] and "groove2": {}. Address ?groove2=0 = the page as before. No key = nothing happens.
   1. THE DANCE (parts "jam" and "the dance"): the whole film, 18 bounces in five phrases, then the same mirrored. One bounce = one count: the dance song (100 a minute) is counted in twos, as he
      dances it: the knees stop at the bottom between the counts, she SNAPS UP on the count and stays up. Film speed; only the quiet moment at the top is stretched or cut by a few hundredths so every "up" lands on the count.
   2. THE LESSON: the page's own moves, lights and judge stay. Only the curve of the lift (held up, sharp drop, short stop, snap up, read from the film) and her loose hanging arms and her stance come from the film;
      "all of it" is the film's first, calm phrase.
   Face, eyes and mouth are not touched. Data: live/groove2/nova.bin + .json (tools/n3d/groove2). A row = the engine's own pose, 69 numbers, and 10 finger curls. Cost: two rows mixed a picture, no draw calls. Debug: window.GROOVE. */
const NC = 79, NP = 69;
export async function make(API) {
  const { T, CFG, Q, part } = API; if (!CFG.groove2 || Q.get('groove2') === '0') return {};
  const O = Object.assign({ data: 'groove2/nova', dance: 1, lesson: 1, half: 1, deep: 1.5, frame: [0, 749, 818, 560] /* the dance: her knees and feet stand free above the sign */ }, CFG.groove2 === true ? null : CFG.groove2);
  const red = t => { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(t); };
  let M, BIN; try { const u = f => new URL('../' + O.data + f, import.meta.url).href, ok = r => { if (!r.ok) throw Error(r.status); return r; }; [M, BIN] = await Promise.all([fetch(u('.json')).then(ok).then(r => r.json()), fetch(u('.bin')).then(ok).then(r => r.arrayBuffer()).then(b => new Int16Array(b))]); } catch (e) { red('Her groove did not load (' + e.message + ').'); return {}; }
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), R0 = new Float32Array(NC), R1 = new Float32Array(NC), R2 = new Float32Array(NC), gq = (p, j, q) => q.set(p[j * 4 + 1], p[j * 4 + 2], p[j * 4 + 3], p[j * 4]), pq = (p, j, q) => { p[j * 4] = q.w; p[j * 4 + 1] = q.x; p[j * 4 + 2] = q.y; p[j * 4 + 3] = q.z; };
  /* ---------- the film ---------- */
  function read(t, o) { const f = cl(t * M.rate, 0, M.n - 1.001), i = Math.floor(f), k = f - i, a = i * NC, b = a + NC; for (let c = 0; c < NC; c++) o[c] = (BIN[a + c] * (1 - k) + BIN[b + c] * k) / 16000; for (let j = 0; j < 14; j++) { const w = j * 4, l = Math.hypot(o[w], o[w + 1], o[w + 2], o[w + 3]) || 1; for (let c = 0; c < 4; c++) o[w + c] /= l; } return o; }
  const SRC = [0, 1, 2, 3, 4, 5, 9, 10, 11, 6, 7, 8, 13, 12], TM = new Float32Array(NC);
  function mirror(o) { TM.set(o); for (let j = 0; j < 14; j++) { const s = SRC[j] * 4, d = j * 4; o[d] = TM[s]; o[d + 1] = TM[s + 1]; o[d + 2] = -TM[s + 2]; o[d + 3] = -TM[s + 3]; } o[56] = -TM[56]; for (const [d, s] of [[59, 62], [62, 59]]) { o[d] = -TM[s]; o[d + 1] = TM[s + 1]; o[d + 2] = TM[s + 2]; } o[65] = TM[66]; o[66] = TM[65]; o[67] = TM[68]; o[68] = TM[67]; for (let i = 0; i < 5; i++) { o[69 + i] = TM[74 + i]; o[74 + i] = TM[69 + i]; } return o; }
  /* k = 0 a .. 1 b. Feet step: one after the other, lifted, never dragged */
  function melt(o, a, b, k, step = true) { const e = ss(k); for (let j = 0; j < 14; j++) { gq(a, j, q1); gq(b, j, q2); pq(o, j, q1.slerp(q2, j > 11 && step ? ss(k * 2 - (j - 12)) : e)); } for (let c = 56; c < 59; c++) o[c] = mix(a[c], b[c], e);
    for (const i of [0, 1]) { const f = 59 + i * 3, h = step ? ss(k * 2 - i) : e, d = Math.hypot(a[f] - b[f], a[f + 2] - b[f + 2]); for (let c = 0; c < 3; c++) o[f + c] = mix(a[f + c], b[f + c], h); if (step) o[f + 1] += Math.sin(Math.PI * h) * Math.min(.045, d * .6); } for (let c = 65; c < NC; c++) o[c] = mix(a[c], b[c], e); return o; }
  /* ---------- counts to film time: top[i] = she is up on count i; the way down and up runs at film speed, the hold takes the rest ---------- */
  const TOP = M.top, FALL = M.fall, NB = TOP.length - 1, CT = 1.2;
  function filmAt(i, u, ct) { const mv = TOP[i + 1] - FALL[i], hold = Math.max(.1, ct - mv), s = u * ct; return s < hold ? TOP[i] + (FALL[i] - TOP[i]) * s / hold : FALL[i] + (s - hold) * mv / Math.max(mv, ct - hold) * (ct - hold < mv ? mv / (ct - hold) : 1); }
  const JOIN = O.join || .42;                                             // seconds for the change from the end of the film to its (mirrored) start
  function danceRow(c, ct, o) { c = Math.max(0, c); const L = Math.floor(c / NB), x = c - L * NB, i = Math.min(NB - 1, Math.floor(x)), u = x - i; S.ft = filmAt(i, u, ct); read(S.ft, o); if (L % 2) mirror(o);
    const s = x * ct; if (L > 0 && s < JOIN) { read(Math.min(TOP[NB] + s, M.end || 1e9), R2); if (!(L % 2)) mirror(R2); melt(o, R2, o.slice(), s / JOIN); } return o; }
  /* ---------- the lesson's curve: where in a bounce are we? ---------- */
  const A = M.teach, hy = new Float32Array(M.n); { for (let i = 0; i < M.n; i++) hy[i] = BIN[i * NC + 57]; } const at = t => { const f = cl(t * M.rate, 0, M.n - 1.001), i = Math.floor(f); return hy[i] + (hy[i + 1] - hy[i]) * (f - i); }, hT = at(A.top), hB = at(A.bottom), WB = O.warp || [.34, .25, .11, .30];   // parts of a count: up, down, stop, up again
  const bounceT = s => { s -= Math.floor(s); let a = 0; const P = [[A.top, A.fall], [A.fall, A.bottom], [A.bottom, A.rise], [A.rise, A.next]]; for (let i = 0; i < 4; i++) { if (s < a + WB[i] || i === 3) return mix(P[i][0], P[i][1], cl((s - a) / WB[i])); a += WB[i]; } };
  const high = s => cl((at(bounceT(s)) - hB) / (hT - hB), -.08, 1.08);
  const soft = b => Math.pow(.5 + .5 * Math.cos(2 * Math.PI * b), 1.5);    // the page's own curve (uppulse.js lift)
  /* the page gives a soft curve of its own (sizes, starts and ends in it): its place in the swing is read back and the film's shape is put there */
  function shape(f) { const g = x => { const v = f(x); let lo = v, hi = v; for (let i = -12; i <= 12; i++) { const w = f(x + i / 12); if (w < lo) lo = w; if (w > hi) hi = w; } if (hi - lo < .02) return v; const u = cl((v - lo) / (hi - lo)), d = f(x + .01) - f(x - .01); const h = Math.acos(cl(2 * Math.pow(u, 1 / 1.5) - 1, -1, 1)) / (2 * Math.PI); if (Math.abs(d) < 1e-5 && (u < .01 || u > .99)) return v; const s = d > 0 ? 1 - h : h; S.s = s; return lo + (hi - lo) * high(s); }; g.g = 1; return g; }
  const S = window.GROOVE = { O, M, on: true, t: 0, ft: 0, k: 0, l: 0, c: 0, s: 0, mode: '', read, danceRow, high, film(v) { S.mode = v ? 'film' : ''; } };
  /* ---------- the song of the dance is counted in twos ---------- */
  if (O.half && O.dance) { const us = API.useSong; API.useSong = s => us(s && (s.id === 'u-jam' || s === CFG.song2) ? { ...s, bps: s.bps / 2 } : s); }
  const game = () => API.game, st = () => API.game && API.game.st; let c0 = 0, was = false, ownEnv = null;
  const B = API.B, TOE = ['LeftToeBase', 'RightToeBase'].map(n => B[n] && { b: B[n], q: B[n].quaternion.clone() });
  const prev = API.poseHook; API.poseHook = (p, dt) => { if (prev) prev(p, dt); hook(p, dt); };
  const put = (p, r) => { for (let i = 0; i < NP; i++) p[i] = r[i]; };
  /* every finger by itself (he points, he opens one hand): the engine closes all fingers of a hand by one number. Its two ends are read once while the page is still loading */
  const FC = new Float32Array(10), FB = []; let probe = 0; for (const s of ['Left', 'Right']) for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) FB.push([1, 2, 3].map(n => B[s + 'Hand' + f + n]).filter(Boolean).map(b => ({ b, a: null, z: null })));
  function hook(p, dt) {
    if (probe < 2) { p[65] = p[66] = probe; return; }
    if (S.mode === 'film') { read(S.t, R0); put(p, R0); FC.set(R0.subarray(69)); S.k = 1; zero(1); return; }
    const s = st(); if (!s) return; const jam = O.dance && !!s.jam && !!API.song();
    if (jam && !was) { c0 = Math.round(API.beat()); if (c0 < 0) c0 = 0; } was = jam;
    S.k = ez(S.k, jam ? 1 : 0, jam ? 9 : 7, dt); if (S.k < .002) S.k = 0;
    if (jam) { S.c = API.beat() - c0; danceRow(S.c, CT, R1); }
    /* the lesson */
    let m = 0; for (const n in s.amt) if (n !== 'hand') m = Math.max(m, s.amt[n]); const all = Math.min(s.amt.knees, s.amt.hips, s.amt.ribs, s.amt.shoulders, s.amt.head); S.l = O.lesson * ss(m * 1.6) * (1 - S.k);
    if (S.l > .002) { read(bounceT(S.s), R0); const k = S.l, a = s.amt.hand ? 1 - s.amt.hand : 1;
      for (let j = 6; j < 12; j++) { gq(p, j, q1); gq(R0, j, q2); pq(p, j, q1.slerp(q2, k * a)); } p[65] = mix(p[65], R0[65], k * a); p[66] = mix(p[66], R0[66], k * a);
      const cx = (R0[59] + R0[62]) / 2; for (const f of [59, 62]) { p[f] = mix(p[f], R0[f] - cx, k); p[f + 1] = mix(p[f + 1], 0, k); p[f + 2] = mix(p[f + 2], R0[f + 2] - (R0[61] + R0[64]) / 2, k); } for (const j of [12, 13]) { gq(p, j, q1); gq(R0, j, q2); pq(p, j, q1.slerp(q2, k)); }
      if (all > .01) { R0[57] = mix(hT / 16000, R0[57], O.deep); const w = ss(all * 1.2) * (1 - S.k); for (let j = 0; j < 12; j++) { gq(p, j, q1); gq(R0, j, q2); pq(p, j, q1.slerp(q2, w)); } p[56] = mix(p[56], R0[56] - cx, w); p[57] = mix(p[57], R0[57], w); p[58] = mix(p[58], R0[58], w); p[67] = mix(p[67], R0[67], w); p[68] = mix(p[68], R0[68], w); S.all = w; } else S.all = 0; } else S.all = 0;
    if (S.k > 0) { FC.set(R1.subarray(69)); if (S.k > .998) put(p, R1); else { R2.set(p); melt(R2, p.slice(), R1, S.k, false); put(p, R2); } }
    zero(Math.max(S.k, S.all)); shoulders();
  }
  /* her collar bones are short (5 cm): the page's big shrug turned them so far that the shoulders went in and the body thin. Here they turn less and the shoulders go straight up for the rest */
  const CLV = ['LeftShoulder', 'RightShoulder'].map(n => ({ b: B[n], p: B[n].position.clone() })), up3 = new T.Vector3(), MAXS = .55;
  function shoulders() { const g = game(); for (const i of [0, 1]) { const c = CLV[i], v = g && g.shrug ? g.shrug[i] : 0; if (S.l < .01 && !c.on) continue; const k = S.l, over = Math.max(0, v - MAXS) * k; if (g && g.shrug) g.shrug[i] = v - over; c.on = S.l >= .01; c.b.position.copy(c.p); if (over > 0) { up3.set(0, 1, 0).applyQuaternion(c.b.parent.getWorldQuaternion(q1).invert()); c.b.position.addScaledVector(up3, Math.min(.024, over * .022) / (c.sc = c.sc || c.b.parent.getWorldScale(new T.Vector3()).y)); } } }
  /* the page's own shrug and chin lift are added by the engine: not on top of the film */
  function zero(w) { const g = game(); S.w = w; if (g && g.shrug && w > .01) { g.shrug[0] *= 1 - w; g.shrug[1] *= 1 - w; } }
  { const e = document.createElement('style'); e.textContent = '@media (max-aspect-ratio:1/1){body.gdance.gdance #uturn#uturn#uturn{width:max-content!important;left:auto!important;right:10px!important;top:10px!important;bottom:auto!important;transform:none!important}}'; document.head.append(e); }   /* on an upright phone the sign DANCE! lay on her knees: it stands in the corner while she dances */
  return {
    before() { const s = st(); if (!s) return; document.body.classList.toggle('gdance', !!(s.jam && O.dance)); if (s.jam && O.dance) { API.closer = 0; if (O.frame && API.HALF && API.HALF.on && CFG.shotsSplit) { CFG.shotsSplit.groove = O.frame; API.shot = 'groove'; } return; } /* she stands on her feet here: no gliding nearer while she dances */ if (!O.lesson || s.jam) return;
      if (!s.env) { if (ownEnv && s.env === null) { } s.env = ownEnv = { t0: 0, beat: shape(soft), own: 1 }; } else if (s.env.beat && !s.env.beat.g) s.env.beat = shape(s.env.beat); },
    after() { if (probe < 2) { for (const f of FB) for (const x of f) x[probe ? 'z' : 'a'] = x.b.quaternion.clone(); probe++; return; }
      if (S.k > .01) for (let i = 0; i < 10; i++) for (const x of FB[i]) { q1.copy(x.a).slerp(x.z, FC[i]); x.b.quaternion.slerp(q1, S.k); }
      if (S.k > .5 || S.l > .5) for (const t of TOE) if (t) t.b.quaternion.copy(t.q); }
  };
}
