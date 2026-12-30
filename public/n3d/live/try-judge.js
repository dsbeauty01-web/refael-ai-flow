/* IS HE TRYING? (30 Dec 2026, lane n22). One small judge for every game. Pure code: body points in, an answer out. No page, no sound, no network, no picture is kept.
   For a child of 6 to 10 the first question is not "was it right" but "is he trying". Every new camera picture gives one answer:
     1 GONE   nobody in the picture (or not enough of him)      4 TRYING  the asked part moves, any size, any quality
     2 STILL  he is there and quiet                             5 CLOSE   it moves nearly as far as the game asks
     3 OTHER  he moves, but something else                      6 CLEAN   the game counted it, or it is as big as she shows it
   with `conf` 0..1 and `sure` (false = "not sure": then nobody says or shows anything that needs a yes).

   HOW IT SEES. Everything is measured on HIS body: the ruler is his own shoulder width (a slow middle value), each part is read against the body next to it (the wrist against the elbow, the shoulder against
   the head and the other shoulder ...), so walking and swaying cancel out and a small child far away is judged like a big one near. A part "moves" when it is out of the middle of where it was during the
   last second by more than HIS OWN shake. That shake is learnt all the time from his quiet moments (no calibration step). The floors below are only the smallest shake a camera gives; they were measured on
   the real tracked films in tools/n3d/games/lm (standing, swaying, one arm held out), see tools/n3d/cues/README.md.
   GENEROUS: any size, any speed, up or down, the first half of a try is a try. STRICT about three things only: the asked part itself must move; a body that walks away, or a jump of the tracker, is no try.

   makeTryJudge(opt) -> J
     J.feed(points | null, aspect, t)   one camera picture (MediaPipe points, 0..1), t in seconds. Gives J.now.
     J.ask({ id, part, side, need })    what is asked now. part: wrist elbow shoulder arm arms | knees hips ribs shoulders head | body | hold.  side: 0 left / 1 right of the mirrored picture (arm parts)
     J.stop()                            nothing is asked
     J.counted() / J.near()              the game's own judge counted a move / nearly
     J.now  { state, name, conf, sure, part, k (how far, in his own noise), size (how far, 1 = as she shows it), joints: [point numbers], why }
     J.on = fn(kind, data)               'spark' the first sign of a move (at once), 'try' begins, 'end' of a try { part, state, conf, size, dur, delay }, 'state' changes                                          */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hyp = Math.hypot, med = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, pct = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(b.length * p))] : 0; };
export const STATE = ['', 'gone', 'still', 'other', 'trying', 'close', 'clean'];
/* arm of a side on the mirrored picture: 1 = right of the screen = his right arm (MediaPipe 12 14 16 20), 0 = left */
const ARM = [[11, 13, 15, 19, 7], [12, 14, 16, 20, 8]];
/* the numbers read for one part. f = the smallest shake worth believing (shoulder widths), full = as far as Nova shows it. fn gives a number, or NaN when a point is not seen */
const wristCh = s => { const [S, E, W, T] = ARM[s]; return [
  { n: 'bend', f: .034, full: .13, j: [W], fn: b => b.ok(E) && b.ok(W) && b.v[T] > .35 ? .36 * wrap(b.an(W, T, s) - b.an(E, W, s)) : NaN },
  { n: 'hand', f: .062, full: .26, j: [W], fn: b => b.ok(E) && b.ok(W) ? (b.v[T] > .35 ? (b.y(W) + b.y(T)) / 2 : b.y(W)) - b.y(E) : NaN },
  { n: 'fore', f: .062, full: .26, j: [W], fn: b => b.ok(E) && b.ok(W) ? .66 * Math.sin(b.an(E, W, s) - b.an(S, E, s)) : NaN }]; };
const elbowCh = s => { const [S, E, W] = ARM[s]; return [
  { n: 'lift', f: .060, full: .30, j: [E], fn: b => b.ok(S) && b.ok(E) ? b.y(E) - b.y(S) : NaN },
  { n: 'out', f: .070, full: .32, j: [E], fn: b => b.ok(S) && b.ok(E) ? b.x(E) - b.x(S) : NaN }]; };
const shoulderCh = s => { const [S, , , , A] = ARM[s], O = ARM[1 - s][0]; return [
  { n: 'ear', f: .036, full: .13, j: [S], fn: b => b.ok(S) && b.ok(A) ? b.y(S) - b.y(A) : NaN },
  { n: 'over', f: .044, full: .13, j: [S], fn: b => b.ok(S) && b.ok(O) ? (2 * b.y(S) - b.y(O) - b.head) / 2 : NaN }]; };
const mid = (b, i, j) => b.ok(i) && b.ok(j) ? (b.y(i) + b.y(j)) / 2 : NaN, midx = (b, i, j) => b.ok(i) && b.ok(j) ? (b.x(i) + b.x(j)) / 2 : NaN;
const foot = b => { const y = Math.max(b.ok(27) ? b.y(27) : -99, b.ok(28) ? b.y(28) : -99); return y > -90 ? Math.min(b.ok(27) ? b.y(27) : 99, b.ok(28) ? b.y(28) : 99) : 0; };
export const CH = {
  wrist: wristCh, elbow: elbowCh, shoulder: shoulderCh,
  arm: s => [...wristCh(s), ...elbowCh(s), ...shoulderCh(s)], arms: () => [...CH.arm(0), ...CH.arm(1)],
  knees: () => [{ n: 'hip up', f: .045, full: .20, j: [25, 26], fn: b => mid(b, 23, 24) - foot(b) }, { n: 'body up', f: .045, full: .20, j: [25, 26], fn: b => mid(b, 11, 12) - foot(b) }, { n: 'knee', f: .055, full: .16, j: [25, 26], fn: b => mid(b, 25, 26) - foot(b) }],
  hips: () => [{ n: 'hip up', f: .040, full: .14, j: [23, 24], fn: b => mid(b, 23, 24) - foot(b) }, { n: 'hip side', hi: 6, f: .070, full: .18, j: [23, 24], fn: b => midx(b, 23, 24) - (b.ok(27) && b.ok(28) ? midx(b, 27, 28) : midx(b, 11, 12)) }, { n: 'body up', f: .045, full: .16, j: [23, 24], fn: b => mid(b, 11, 12) - foot(b) }],
  ribs: () => [{ n: 'chest', f: .032, full: .10, j: [11, 12], fn: b => mid(b, 11, 12) - (b.ok(23) && b.ok(24) ? mid(b, 23, 24) : b.slow.sh) }, { n: 'body up', f: .042, full: .14, j: [11, 12], fn: b => mid(b, 11, 12) }],
  shoulders: () => [{ n: 'ears', f: .028, full: .12, j: [11, 12], fn: b => mid(b, 11, 12) - b.head }, { n: 'up', f: .040, full: .13, j: [11, 12], fn: b => mid(b, 11, 12) - (b.ok(23) && b.ok(24) ? mid(b, 23, 24) : b.slow.sh) }],
  head: () => [{ n: 'nose', f: .034, full: .10, j: [0], fn: b => b.ok(0) ? b.y(0) - mid(b, 11, 12) : NaN }, { n: 'chin', f: .030, full: .08, j: [0], fn: b => b.ok(0) && b.ok(7) && b.ok(8) ? b.y(0) - mid(b, 7, 8) : NaN }]
};
CH.all = () => [...CH.knees(), ...CH.ribs()];
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const ALLJ = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

/* every number has one name, whoever asks for it: 'wrist1 bend' */
const ids = (part, side, L) => { if (part.includes('+')) return part.split('+').flatMap(p => ids(p, null, CH[p]()));   /* two parts at once: either of them is a try */ if (part === 'arm') return ['wrist', 'elbow', 'shoulder'].flatMap(p => ids(p, side == null ? 1 : side, CH[p](side == null ? 1 : side))); if (part === 'arms') return [0, 1].flatMap(q => ids('arm', q)); if (part === 'all') return ['knees', 'ribs'].flatMap(p => ids(p, null, CH[p]())); const s = /^(wrist|elbow|shoulder)$/.test(part) ? part + (side == null ? 1 : side) : part; return L.map(c => ({ ...c, id: s + ' ' + c.n, arm: /^(wrist|elbow)/.test(s) ? +s.slice(-1) : null })); };
const ALLC = [...ids('arms'), ...['knees', 'hips', 'ribs', 'shoulders', 'head'].flatMap(p => ids(p, null, CH[p]()))].map((c, i) => ({ ...c, i }));

export function makeTryJudge(opt = {}) {
  const O = Object.assign({
    vis: .5, visHand: .45, edge: .01,
    back: .95, gap: .14,        /* the middle of where the part was: the seconds from `back` to `gap` ago */
    go: 1.0, stay: .55,         /* a try begins over 1 x his noise line, and is over under .55 of it */
    noise: 1.5, pq: .7, low: .62, lowBody: .85 /* knees, hips, chest, shoulders, head: the page's own tracker on a child who holds still wanders more there than on an arm (tools/n3d/cues/README.md) */, high: 2.7, pix: .0018 /* the tracker is never surer than about one point of a 640 picture: far away that is more of a small body */,   /* his noise line = 1.5 x what this part does in his quiet seconds (learnt while she shows, and between tries), at least .62 and at most 2.3 of the floor of the camera */
    more: 1.22,                 /* ask for a whole arm or two arms = many numbers, so one of them shakes higher by chance */
    hush: .12,                  /* s under the line = the try is over */
    walk: .85, walkS: .9,       /* shoulder widths his whole body went to one side in walkS seconds = he walks */
    jump: .75, size: 1.4,       /* the tracker jumped to another place or another person */
    lost: .45, warm: .35,       /* s without points = start again; s after a start in which nothing is a try */
    beat: .245, far: 1.4,       /* the lines for 'he dances': see feed() */
    beatOn: 1.4, beatMin: .0065,/* on the beat: so many times louder than beside it; the smallest swing worth hearing (shoulder widths) */
    quiet: 1.2                  /* s quiet = STILL */
  }, opt);
  const J = { on: null, asked: null, now: { state: 1, name: 'gone', conf: .5, sure: false, part: '', k: 0, size: 0, joints: [], why: '' }, tries: [], cur: null, O, zero: {} };
  let H = [], ruler = [], sw = 0, tL = -9, t0 = -9, chans = [], N = {}, body = { sp: 0, beat: 0, h: [] }, pre = 0, below = 0, stillT = 0, dirty = -9, hold = null, pk = 0, lastEnd = -9, slowSh = null;
  const fire = (k, d) => { if (J.on) J.on(k, d); };
  function chanOf(a) { if (a.part.includes('+')) return ids(a.part); const f = CH[a.part]; return f ? ids(a.part, a.side, f(a.side == null ? 1 : a.side)) : []; }
  J.ask = a => { const same = J.asked && J.asked.id === a.id && J.asked.part === a.part && J.asked.side === a.side; if (same) return; J.pN = J.pV = 0; if (J.cur) finish(tL); J.asked = { ...a, t: tL }; chans = a.part === 'body' || a.part === 'hold' ? [] : chanOf(a); pre = 0; stillT = 0; hold = a.part === 'hold' ? { t: tL, was: body.dance || 0, b: body.danceB || 0, d: 0 } : null; };
  J.stop = () => { if (J.cur) finish(tL); J.asked = null; chans = []; hold = null; };
  J.reset = () => { H = []; ruler = []; sw = 0; tL = t0 = -9; N = {}; body = { sp: 0, beat: 0, h: [] }; J.cur = null; J.asked = null; J.tries = []; slowSh = null; };
  function restart(t, why) { H = []; for (const i in N) N[i].till = -9; body.h = []; t0 = t; pre = 0; dirty = t; J.why = why; if (J.cur) { J.cur.cut = why; finish(t); } }
  const set = (state, conf, sure, o = {}) => { const was = J.now.state; J.now = { state, name: STATE[state], conf: +cl(conf).toFixed(2), sure: !!sure, part: J.asked ? J.asked.part : '', side: J.asked ? J.asked.side : null, k: 0, size: 0, joints: [], why: '', ...o }; if (was !== state) fire('state', J.now); return J.now; };
  function finish(t) { const c = J.cur; if (!c) return; J.cur = null; lastEnd = t; for (const q of chans) if (N[q.id]) N[q.id].till = c.still || t - c.t > 2.5 ? -9 : t + .8; const r = { id: c.id, part: c.part, side: c.side, t: +c.t.toFixed(2), dur: +(t - c.t).toFixed(2), state: c.state, name: STATE[c.state], conf: +c.conf.toFixed(2), size: +c.size.toFixed(2), k: +c.k.toFixed(1), delay: c.delay, joints: c.joints, pulse: !!c.pulse, n: J.tries.length + 1, cut: c.cut || '' }; J.tries.push(r); if (J.tries.length > 400) J.tries.shift(); fire('end', r); }
  J.counted = grade => { if (!J.asked) return; const c = J.cur; if (c) { c.state = 6; c.conf = Math.max(c.conf, .95); } else { const l = J.tries[J.tries.length - 1]; if (l && tL - l.t - l.dur < 1.5) { l.state = 6; l.name = 'clean'; } } J.cleanT = tL; };
  J.near = () => { const c = J.cur; if (c && c.state < 5) c.state = 5; J.nearT = tL; };

  J.feed = (k, A, t) => {
    if (t <= tL) return J.now; const dt = Math.min(.5, t - tL), gap = t - tL; tL = t;
    if (!k || !(k[11] && k[12]) || Math.min(k[11].visibility ?? 1, k[12].visibility ?? 1) < .4) { if (!J.goneT) J.goneT = t; if (t - J.goneT > O.lost) { if (H.length) restart(t, 'gone'); t0 = t; stillT = 0; return set(1, cl((t - J.goneT) / 1.2, .4), t - J.goneT > .8, { why: 'nobody' }); } return set(J.now.state, .3, false, { why: 'dropped' }); }
    J.goneT = 0; const px = i => (1 - k[i].x) * A, py = i => -k[i].y, s0 = hyp(px(11) - px(12), py(11) - py(12)), hipOk = (k[23].visibility ?? 1) > .5 && (k[24].visibility ?? 1) > .5 && k[23].y < 1 && k[24].y < 1, tor = hipOk ? hyp((px(11) + px(12) - px(23) - px(24)) / 2, (py(11) + py(12) - py(23) - py(24)) / 2) : 0, s1 = Math.max(.02, s0, tor * .55 /* he turned sideways: his back is still as long */);
    const cx = (px(11) + px(12)) / 2, cy = (py(11) + py(12)) / 2;
    /* the tracker jumped (another person, or it lost him and found him elsewhere) */
    if (sw && H.length) { const L = H[H.length - 1], j = hyp(cx - L.cx, cy - L.cy) / sw, r = Math.max(s1 / sw, sw / s1); if (gap > O.lost || j > O.jump * Math.max(1, gap / .09) || r > O.size) { const why = gap > O.lost ? 'gap' : 'jump'; restart(t, why); ruler = []; } }
    ruler.push(s1); if (ruler.length > 45) ruler.shift(); sw = med(ruler);
    const v = k.map(p => { const x = p.x, y = p.y; return x < O.edge || x > 1 - O.edge || y < O.edge || y > 1 - O.edge ? Math.min(p.visibility ?? 1, .2) : p.visibility ?? 1; });
    const b = { v, ok: i => v[i] > (i > 14 && i < 23 ? O.visHand : O.vis), x: i => (px(i) - cx) / sw, y: i => py(i) / sw, an: (p, q, s) => Math.atan2(py(q) - py(p), (px(q) - px(p)) * (s ? 1 : -1)), slow: {} };
    b.head = b.ok(7) && b.ok(8) ? (b.y(7) + b.y(8)) / 2 : b.y(0); { const sh = (b.y(11) + b.y(12)) / 2; slowSh = slowSh == null || H.length < 3 ? sh : slowSh + (sh - slowSh) * (1 - Math.exp(-dt / 3)); b.slow.sh = slowSh; }
    const h = { t, cx, cy, c: {} }; H.push(h); while (H[0].t < t - 14) H.shift(); if (H.length === 1) t0 = t;
    /* ---- his whole body: how fast, and does he walk? ---- */
    const P = {}; for (const j of ALLJ) if (b.ok(j)) P[j] = [px(j) / sw, py(j) / sw]; h.P = P; body.h.push({ t, P }); while (body.h[0].t < t - 1.6) body.h.shift();
    const a1 = body.h.filter(q => q.t > t - O.back && q.t < t - .1), W = H.filter(q => q.t > t - O.walkS), way = W.length > 2 ? Math.abs(cx - W[0].cx) / sw : 0, walks = way > O.walk; if (walks) body.walkT = t;
    { /* movement of the whole body: how far his two busiest points and his middle point are from where they were .25 s ago (fast), so slow swaying is little and a small bounce is much */
      const q = body.h.filter(q => q.t <= t - .2 && q.t > t - .42), o = q[q.length - 1]; let d = []; if (o) { const g = t - o.t; for (const j in P) if (o.P[j]) d.push(hyp(P[j][0] - o.P[j][0], P[j][1] - o.P[j][1]) / g); } d.sort((x, y) => y - x); const s = d.length > 3 ? (d[0] + d[1] + d[2] + d[d.length >> 1]) / 4 : 0; body.sp += (s - body.sp) * (1 - Math.exp(-dt / .12)); body.raw = s;
      /* is it DANCING? The bend in the path (a second difference over .4 s): swaying on the spot is slow and gives .13 to .21, a small dance (30%) .35, a real one 1.1, a person holding still .06 (measured on the films, tools/n3d/cues/README.md) */
      const near_ = u => { let i = body.h.length - 1; while (i > 0 && body.h[i].t > t - u + .02) i--; return body.h[i]; }, p1 = near_(.2), p2 = near_(.4); d = []; if (t - p2.t < .62 && p1.t - p2.t > .1) for (const j in P) if (p1.P[j] && p2.P[j]) d.push(hyp(P[j][0] - 2 * p1.P[j][0] + p2.P[j][0], P[j][1] - 2 * p1.P[j][1] + p2.P[j][1])); d.sort((x, y) => y - x); const bt = d.length > 3 ? (d[0] + d[1] + d[2] + d[d.length >> 1]) / 4 : 0; body.beat = (body.beat || 0) + (bt - (body.beat || 0)) * (1 - Math.exp(-dt / .11)); }
    const a = J.asked, many = a && /^(arm|arms|all)$|\+/.test(a.part) ? O.more : 1;
    /* every number of every part, all the time: where it is now against the middle of the last second. In his quiet seconds this is his own shake */
    const hang = [0, 1].map(s => { const [S, E, W] = ARM[s]; return b.ok(S) && b.ok(E) && b.an(S, b.ok(W) ? W : E, s) < -1.0; });
    let best = null, seen = 0, mv = 0; const mine = new Set(chans.map(c => c.id)), quietNow = !J.cur && !walks && !pre; for (const c of ALLC) { const x = c.fn(b); h.c[c.i] = x; if (!isFinite(x)) continue; const R = []; for (let i = H.length - 2; i >= 0 && H[i].t >= t - O.back; i--) if (H[i].t <= t - O.gap && isFinite(H[i].c[c.i])) R.push(H[i].c[c.i]); const my = mine.has(c.id); if (my) seen++; if (R.length < 3) continue; R.sort((p, q) => p - q);
      const pv = H[H.length - 2].c[c.i], now = isFinite(pv) ? x * .62 + pv * .38 : x, z = N[c.id] || (N[c.id] = { q: [], line: c.f * 1.1, m1: 0, mt: t, bad: false, rest: 0, till: -9 }), m = z.till > t ? z.rest : R[R.length >> 1], e = Math.abs(now - m); /* while a try runs, and a moment after it, `rest` = where the part was before it */
      z.m1 = Math.max(z.m1, e); if (my && !quietNow || walks) z.bad = true; if (t - z.mt > .8) { if (!z.bad) { z.q.push(z.m1); if (z.q.length > 26) z.q.shift(); if (z.q.length > 3) z.line = cl(pct(z.q, O.pq) * O.noise, Math.max(c.f * (c.arm == null ? O.lowBody : O.low), O.pix / sw), c.f * (c.hi || O.high)); } z.m1 = 0; z.mt = t; z.bad = false; }
      z.m = m; if (!my) continue; const line = z.line * many * (c.arm != null && hang[c.arm] ? 1.6 /* an arm that hangs swings a little with the body: that is no move of the arm yet */ : 1), kk = e / line; let fast = 1; if (kk > O.go && kk < 2.2) { let q = H.length - 2; while (q > 0 && H[q].t > t - .22) q--; const o = H[q].c[c.i]; fast = isFinite(o) ? Math.abs(now - o) / line : 1; } if (J.cur) { let q = H.length - 2; while (q > 0 && H[q].t > t - .3) q--; const o = H[q].c[c.i]; if (isFinite(o)) mv = Math.max(mv, Math.abs(now - o) / line); } const k2 = !J.cur && fast < .4 ? Math.min(kk, .99) /* a slow drift (he shifts his weight) is no beginning of a move */ : kk; if (!best || k2 > best.k) best = { k: k2, size: e / c.full, c, e }; }
    if (!a) return set(body.sp > .75 ? 3 : 2, .5, false, { move: body.sp });
    if (a.part === 'body') return whole(t, dt, b, walks, way); if (a.part === 'hold') return holding(t, dt);
    /* ON THE BEAT (ask.period = seconds of one count). A lift of 8 mm drowns in the shake, but it comes back on every count and shake does not: every number is listened to over the last four counts at exactly
       that tempo, and just beside it. Clearly louder on the beat = he is moving with it. It needs about three counts, so it is the second look, never the first sign */
    let pulse = 0; if (a.period && t - t0 > a.period * 3.2 && t - a.t > a.period * 2.6) { if (t - (J.pT || -9) > .16) { J.pT = t; const span = Math.min(4, Math.floor((t - Math.max(t0, a.t - a.period)) / a.period)) * a.period, Q = H.filter(q => q.t > t - span); let top = 0; if (Q.length > 14) for (const c of ALLC) { if (!mine.has(c.id)) continue; const u = Q.map(q => q.c[c.i]); if (u.some(x => !isFinite(x))) continue; const n = u.length, m = u.reduce((p, q) => p + q, 0) / n, tm = Q.reduce((p, q) => p + q.t, 0) / n; let sx = 0, xx = 0; Q.forEach((q, i) => { sx += (q.t - tm) * (u[i] - m); xx += (q.t - tm) ** 2; }); const sl = sx / xx, y = u.map((v, i) => v - m - sl * (Q[i].t - tm)); const loud = P_ => { let p = 0, q = 0; Q.forEach((z, i) => { const w = 2 * Math.PI * z.t / P_; p += y[i] * Math.cos(w); q += y[i] * Math.sin(w); }); return hyp(p, q) * 2 / n; }; const A0 = loud(a.period), B0 = [.55, .72, 1.45, 1.9].map(r => loud(a.period * r)), side_ = Math.max(O.beatMin, .55 * Math.max(...B0) + .45 * med(B0), hyp(...y) / Math.sqrt(n) * .62); top = Math.max(top, A0 / side_); } J.pV = top; J.pN = top > O.beatOn ? (J.pN || 0) + 1 : 0; } if (J.pN > 4) pulse = 1; } else { J.pN = 0; J.pV = 0; }
    const enough = seen > 0 && t - t0 > O.warm; if (!enough) return set(seen ? J.now.state === 1 ? 2 : J.now.state : 1, .3, false, { why: seen ? 'warming' : 'part not seen' });
    /* something else: he walks, or his hand is at his face (scratching), or another part does all the moving */
    let other = ''; if (walks || t - (body.walkT ?? -9) < 1.5 && !J.cur && (best ? best.k : 0) < 2.6 /* walking about bounces everything a little */) other = 'walks'; else if (/wrist|elbow|arm|shoulder$/.test(a.part)) for (const q of a.side == null ? [0, 1] : [a.side]) { const [, , W_, T_] = ARM[q]; if (b.ok(W_) && Math.min(hyp(b.x(W_) - b.x(0), b.y(W_) - b.y(0)), b.v[T_] > .4 ? hyp(b.x(T_) - b.x(0), b.y(T_) - b.y(0)) : 9) < .5) other = 'hand at face'; }
    const k0 = Math.max(best ? best.k : 0, pulse && best && !other ? 1.1 : 0), busy = body.sp > .75;
    if (J.cur) { const c = J.cur; if (other && t - c.t < .5) { J.cur = null; return set(3, .6, false, { why: other }); } if (pulse) c.pulse = true; if (k0 > c.k) { c.k = k0; c.joints = best.c.j; } c.size = Math.max(c.size, best ? best.size : 0); c.conf = Math.max(c.conf, cl(.45 + (k0 - 1) * .3 + (t - c.t) * .5)); if (c.state < 5 && c.size > .62 && !c.soft) c.state = 5;
      below = k0 < Math.max(O.stay, pk * .28) || other ? below + dt : 0; pk = Math.max(pk, k0); c.idle = mv < Math.max(.4, pk * .16) && !pulse ? (c.idle || 0) + dt : 0; if (below > O.hush || t - c.t > 2.6 || c.idle > .4 && t - c.t > .5) { c.still = c.idle > .4; finish(t); return set(2, .4, false, { k: k0 }); } return set(c.state, c.conf, c.conf > .5, { k: k0, size: best ? best.size : 0, joints: c.joints, why: best ? best.c.n : '' }); }
    if (other) { pre = 0; stillT = 0; return set(3, .75, true, { why: other, k: k0 }); }
    if (k0 > O.go) { if (!pre) { pre = t; fire('spark', { part: a.part, side: a.side, k: k0, joints: best.c.j, t }); } if (t - pre >= .045 || k0 > 1.9) { J.cur = { id: a.id, part: a.part, side: a.side, t: pre, state: 4, conf: cl(.5 + (k0 - 1) * .3), k: k0, size: best.size, joints: best.c.j, delay: +(t - pre).toFixed(3) }; pre = 0; below = 0; pk = k0; stillT = 0; for (const c of chans) if (N[c.id]) { N[c.id].rest = N[c.id].m; N[c.id].till = t + 3; } fire('try', { ...J.cur, n: J.tries.length + 1 }); return set(4, J.cur.conf, true, { k: k0, size: best.size, joints: best.c.j, why: best.c.n }); }
      return set(4, .4, false, { k: k0, size: best.size, joints: best.c.j, why: 'first sign' }); }
    pre = 0; if (busy) { stillT = 0; return set(3, cl((body.sp - .5) * .9, .4, .9), body.sp > (k0 < .7 ? .8 : .95), { why: 'other part', k: k0 }); }
    stillT += dt; return set(2, cl(stillT / O.quiet, .3, .95), stillT > O.quiet && k0 < .8, { k: k0, why: k0 > .8 ? 'nearly' : '' }); };

  /* any movement of the whole body (Energy, the dance, the music part) */
  function whole(t, dt, b, walks, way) { body.dt = (body.dt || dt) + (dt - (body.dt || dt)) * .1; const k = Math.max(body.beat / (O.beat * (body.dt > .085 ? 1.18 : 1) /* few pictures a second shake more */), body.sp / O.far), size = Math.max(body.beat / 1.0, body.sp / 3.2);
    if (t - t0 < O.warm) return set(J.now.state === 1 ? 2 : J.now.state, .3, false, { why: 'warming' }); body.dance = (body.dance || 0) + (body.sp - (body.dance || 0)) * (1 - Math.exp(-dt / 1.2)); body.danceB = (body.danceB || 0) + (body.beat - (body.danceB || 0)) * (1 - Math.exp(-dt / 1.2));
    const big = k > .8 ? busyPoint() : []; if (way > 1.4 || t - (body.walkT ?? -9) < 1.3 && k < 1.7 /* walking about bounces a little too: only clearly more than that is dancing */) { if (J.cur) finish(t); return set(3, .7, true, { why: 'walks', k }); }
    if (J.cur) { const c = J.cur; c.k = Math.max(c.k, k); c.size = Math.max(c.size, size); c.conf = Math.max(c.conf, cl(.45 + (k - 1) * .35 + (t - c.t) * .4)); if (c.state < 5 && c.size > .62) c.state = 5; below = k < .8 ? below + dt : 0; if (below > .4 || t - c.t > 2) finish(t); else return set(c.state, c.conf, c.conf > .5, { k, size, joints: big, why: 'body' }); return set(2, .4, false, { k }); }
    if (k > 1) { if (!pre) { pre = t; fire('spark', { part: 'body', k, joints: big, t }); } if (t - pre >= .1 || k > 1.6) { J.cur = { id: J.asked.id, part: 'body', t: pre, state: 4, conf: cl(.5 + (k - 1) * .4), k, size, joints: big, delay: +(t - pre).toFixed(3) }; pre = 0; below = 0; stillT = 0; fire('try', { ...J.cur, n: J.tries.length + 1 }); return set(4, J.cur.conf, true, { k, size, joints: big, why: 'body' }); } return set(4, .4, false, { k, joints: big, why: 'first sign' }); }
    pre = 0; stillT += dt; return set(2, cl(stillT / O.quiet, .3, .95), stillT > O.quiet && k < .92, { k }); }
  const busyPoint = () => { const n = H[H.length - 1].P, o = (H[H.length - 5] || H[0]).P, L = Object.keys(n).filter(j => o[j]).map(j => [hyp(n[j][0] - o[j][0], n[j][1] - o[j][1]), +j]).sort((x, y) => y[0] - x[0]); return L.slice(0, 2).map(x => x[1]); };
  /* a freeze: trying = he danced, and now he slows down. Somebody who stood still all the time does nothing new: STILL, not a try */
  function holding(t, dt) { const g = hold, u = t - g.t; g.d = Math.max(g.d, body.sp * (u < .35 ? 1 : 0)); const was = Math.max(g.was, g.d), k = was / Math.max(.05, body.sp); if (g.b < O.beat * .95) return set(2, .6, u > .8, { why: 'did not dance before' });
    const calm = body.sp < Math.max(.42, was * .45); if (calm) { if (!J.cur && !g.done) { J.cur = { id: J.asked.id, part: 'hold', t: g.t, state: 4, conf: .6, k, size: cl(1 - body.sp / was), joints: [11, 12], delay: +u.toFixed(2) }; g.done = true; fire('try', { ...J.cur, n: J.tries.length + 1 }); } if (J.cur) { J.cur.conf = cl(J.cur.conf + dt * .3); J.cur.size = Math.max(J.cur.size, cl(1 - body.sp / was)); if (u > 1.2 && body.sp < .35 && J.cur.state < 5) J.cur.state = 5; } return set(J.cur ? J.cur.state : 4, J.cur ? J.cur.conf : .5, true, { k, joints: [11, 12], why: 'stopped' }); }
    if (J.cur) return set(4, .55, true, { k, joints: [11, 12], why: 'wobbles' }); return set(3, u > .9 ? .8 : .4, u > .9, { why: 'dances on' }); }
  /* [n27 iso] THE BEAT EAR for a very small lift: he is asked to lift on the clicks, so his numbers are listened to at exactly that tempo over the seconds [t - span, t]: how big is the swing on the beat (shoulder widths), and how loud is the rest
     (the tempos beside it and what is left over). Gives { a, r }: a = the swing, r = a against the rest; the best number of the part. No verdict here: isokit.js compares it with the seconds in which he only watched. */
  J.beatEar = (part, side, period, span, end = tL) => { const L = chanOf({ part, side }), Q = H.filter(q => q.t > end - span && q.t <= end); let best = { a: 0, r: 0, n: Q.length, ph: 0 }; if (Q.length < 10 || Q[Q.length - 1].t - Q[0].t < span * .8) return best; for (const c of L) { const cc = ALLC.find(x => x.id === c.id); if (!cc || cc.hi) continue; const u = Q.map(q => q.c[cc.i]); if (u.some(x => !isFinite(x))) continue; const n = u.length, m = u.reduce((p, q) => p + q, 0) / n, tm = Q.reduce((p, q) => p + q.t, 0) / n; let sx = 0, xx = 0; Q.forEach((q, i) => { sx += (q.t - tm) * (u[i] - m); xx += (q.t - tm) ** 2; }); const sl = sx / xx, y = u.map((v, i) => v - m - sl * (Q[i].t - tm)), f = P_ => { let p = 0, q = 0; Q.forEach((z, i) => { const w = 2 * Math.PI * z.t / P_; p += y[i] * Math.cos(w); q += y[i] * Math.sin(w); }); return [p * 2 / n, q * 2 / n]; }; const [p, q] = f(period), a = hyp(p, q); let left = 0; Q.forEach((z, i) => { const w = 2 * Math.PI * z.t / period; left += (y[i] - p * Math.cos(w) - q * Math.sin(w)) ** 2; }); const rest = Math.sqrt(left / n) * 1.414 + 1e-5, r = a / rest; if (a * Math.min(2, r) > best.a * Math.min(2, best.r)) best = { a, r, n, ph: Math.atan2(q, p), id: c.id, full: cc.full }; } return best; };
  J.moving = () => body.sp; J.rulerNow = () => sw; J.noise = () => Object.fromEntries(Object.entries(N).map(([a, z]) => [a, +z.line.toFixed(3)])); return J;
}
