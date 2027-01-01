/* PRETEND CHILDREN for the cue tests (lane n53, 1 Jan 2027). Drawn, never a real person. Used by the test page c=cues-lab (its buttons) and by tools/n3d/cues5.
   A child is a maker of body points (33 MediaPipe points { x, y, z, visibility }, x and y 0..1 of the camera picture, NOT mirrored) that looks at what the lab asks (window.CLAB) and answers like that kind of child.
   The points go through the page's real camera path (__n.fake), and the child is painted into the pretend camera picture, so his side of the screen shows what the game saw.
     const K = makeKids(API); K.play('good', { fps: 20, worker: false }); K.stop(); K.names
   Kinds: good · slow (starts late, moves slowly) · wild (throws arms and body about all the time) · shy (half size, grows after a tip) · small (a small child far away) · close (too close for 7 s, then steps back) ·
   halfout (half out of the picture for 8 s, then moves in) · confused (uses the other arm until the tip comes) · still (stands) · nobody (empty room) · dark (a dark room, then the light goes on). */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, PI = Math.PI;
export const KINDS = {
  good: { delay: .6, amp: 1 }, slow: { delay: 3, amp: 1, rate: 1.6, hz: 1.3 }, wild: { wild: 1, amp: 1 }, shy: { delay: 1.6, amp: .5, grow: 1 }, small: { delay: .7, amp: 1, sw: .062, y: .44 },
  close: { delay: .6, amp: 1, close: 7 }, halfout: { delay: .6, amp: 1, halfout: 8 }, confused: { delay: .7, amp: 1, confused: 1 }, still: { still: 1 }, nobody: { nobody: 1 }, dark: { delay: .6, amp: 1, dark: 6 } };
/* a standing child. x in shoulder widths (+ = the camera's right = his LEFT side), y in shoulder widths up from the shoulders */
export function stand(o = {}) {
  const { sw = .13, cx = .5, y = .34, L = 0, R = 0, wL = 0, wR = 0, dy = 0, lean = 0, A = 4 / 3, spread = 0 } = o, at = (x, yy, v = .95) => ({ x: cx + (x + lean * yy * .3) * sw, y: y - (yy - dy) * sw * A, z: 0, visibility: v }), k = Array.from({ length: 33 }, () => at(0, 0));
  const arm = (g, up, wob) => { const a = -1.35 + up * 2.5, e = [g * (.5 + Math.cos(a) * .62), Math.sin(a) * .62], b = a + .15 + wob, w = [e[0] + g * Math.cos(b) * .58, e[1] + Math.sin(b) * .58], f = [w[0] + g * Math.cos(b + wob * .6) * .2, w[1] + Math.sin(b + wob * .6) * .2]; return [e, w, f]; };
  k[0] = at(0, .78); for (let i = 1; i < 11; i++) k[i] = at(i % 2 ? .1 : -.1, .84); k[7] = at(.2, .8); k[8] = at(-.2, .8); k[9] = at(.07, .7); k[10] = at(-.07, .7); k[11] = at(.5, 0); k[12] = at(-.5, 0);
  const [eL, wl, fL] = arm(1, L, wL), [eR, wr, fR] = arm(-1, R, wR); k[13] = at(...eL); k[15] = at(...wl); k[14] = at(...eR); k[16] = at(...wr); for (const i of [17, 19, 21]) k[i] = at(...fL); for (const i of [18, 20, 22]) k[i] = at(...fR);
  const kn = dy * .55, sp = spread; k[23] = at(.3, -1.6); k[24] = at(-.3, -1.6); k[25] = at(.34 + sp * .3 + kn * .5, -2.6 + kn); k[26] = at(-.34 - sp * .3 - kn * .5, -2.6 + kn); const fy = -3.55 + dy; k[27] = at(.34 + sp * .6, fy); k[28] = at(-.34 - sp * .6, fy); for (const [a, b] of [[29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[b] };
  for (const q of k) if (q.x < 0 || q.x > 1 || q.y < 0 || q.y > 1) q.visibility = .12;                              /* out of the picture = the tracker is not sure */
  return k;
}
const BONES = [[23, 25, 0], [25, 27, 0], [24, 26, 0], [26, 28, 0], [11, 13, 1], [13, 15, 2], [12, 14, 1], [14, 16, 2]];
export function paint(g, w, h, k, o = {}) {
  const wall = g.createLinearGradient(0, 0, 0, h * .72); wall.addColorStop(0, '#dcd2ea'); wall.addColorStop(1, '#c9bcd9'); g.fillStyle = wall; g.fillRect(0, 0, w, h * .72); g.fillStyle = '#b08a60'; g.fillRect(0, h * .72, w, h * .28);
  g.fillStyle = '#ffffff88'; g.fillRect(w * .07, h * .1, w * .18, h * .2); g.fillStyle = '#9db6d6'; g.fillRect(w * .085, h * .115, w * .15, h * .17); g.fillStyle = '#8a6a9c'; g.fillRect(w * .78, h * .5, w * .16, h * .22);
  if (k) { const X = i => k[i].x * w, Y = i => k[i].y * h, s = Math.max(8, Math.hypot(X(11) - X(12), Y(11) - Y(12))); g.lineCap = g.lineJoin = 'round';
    for (const [a, b, c] of BONES.slice(0, 4)) { g.strokeStyle = '#3d4466'; g.lineWidth = s * .3; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); } for (const i of [27, 28]) { g.fillStyle = '#f4f0f6'; g.beginPath(); g.ellipse(X(i), Y(i) + s * .06, s * .2, s * .11, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ef8a3c'; g.beginPath(); g.moveTo(X(11) + s * .08, Y(11) - s * .1); g.lineTo(X(12) - s * .08, Y(12) - s * .1); g.lineTo(X(24) - s * .1, Y(24) + s * .12); g.lineTo(X(23) + s * .1, Y(23) + s * .12); g.closePath(); g.fill(); g.strokeStyle = '#ef8a3c'; g.lineWidth = s * .2; g.stroke();
    for (const [a, b, c] of BONES.slice(4)) { g.strokeStyle = c === 1 ? '#ef8a3c' : '#f0c3a0'; g.lineWidth = s * (c === 1 ? .27 : .2); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); } for (const i of [19, 20]) { g.fillStyle = '#f0c3a0'; g.beginPath(); g.arc(X(i), Y(i), s * .13, 0, 7); g.fill(); }
    const hx = X(0), hy = Y(0) - s * .02, r = s * .4; g.fillStyle = '#f0c3a0'; g.fillRect(hx - s * .1, hy + r * .7, s * .2, s * .3); g.fillStyle = '#4a2c1a'; g.beginPath(); g.arc(hx, hy - r * .12, r * 1.08, 0, 7); g.fill(); g.fillStyle = '#f0c3a0'; g.beginPath(); g.arc(hx, hy + r * .06, r * .92, 0, 7); g.fill();
    g.fillStyle = '#2b1a30'; for (const d of [-1, 1]) { g.beginPath(); g.arc(hx + d * r * .36, hy, r * .1, 0, 7); g.fill(); } g.strokeStyle = '#a0453c'; g.lineWidth = Math.max(1.5, r * .09); g.beginPath(); g.arc(hx, hy + r * .3, r * .36, .15 * PI, .85 * PI); g.stroke(); }
  if (o.light != null && o.light < 1) { g.fillStyle = `rgba(0,0,0,${1 - o.light})`; g.fillRect(0, 0, w, h); }
}
export function makeKids(API) {
  const K = { names: Object.keys(KINDS), name: '', n: 0, T: [], video: null, truth: [] }; let S = null;
  const now = () => API.clock;
  /* what this child does at the time t: his answer to the lab's task */
  function body(t) { const o = S.o, L = window.CLAB || {}, task = L.task, ts = task ? t - L.t0 : 0, d = S, dt = cl(t - d.t, 0, .3); d.t = t; const age = t - d.t0;
    if (o.nobody) return { k: null }; let light = 1; if (o.dark) { light = age < o.dark ? .1 : mix(.1, 1, cl((age - o.dark) / .6)); if (age < o.dark) return { k: null, light }; }
    let tl = 0, tr = 0, wob = 0, dy = 0, lean = 0, spread = 0, cx = .5, sw = o.sw || .13, y = o.y || .34; const amp = (o.amp || 0) * (o.grow && L.tips > 0 ? 1.7 : 1), on = task && ts > (o.delay || 0) && !o.still, side = o.confused && !(L.tip === 'other' && t - L.tipT > .8 || d.fixed) ? 1 - (L.side || 0) : L.side || 0; if (o.confused && L.tip === 'other' && t - L.tipT > .8) d.fixed = true;
    const hz = o.hz || 2.3, f = 2 * PI * hz;
    if (o.wild) { tl = .55 + .45 * Math.sin(t * 7.1); tr = .55 + .45 * Math.sin(t * 5.3 + 1); cx += .07 * Math.sin(t * 2.3); dy = .18 * Math.max(0, Math.sin(t * 6.1)); lean = .4 * Math.sin(t * 3.1); wob = .5 * Math.sin(t * 11); }
    else if (on && task === 'raise') { const u = amp; if (side) tr = u; else tl = u; }
    else if (on && task === 'wave') { const u = mix(.42, .66, cl(amp)); if (side) tr = u; else tl = u; wob = .62 * amp * Math.sin((ts - (o.delay || 0)) * f); }
    else if (on && task === 'dance') { const q = ts * f; tl = .4 + .38 * amp * Math.sin(q); tr = .4 + .38 * amp * Math.sin(q + 2); dy = .12 * amp * (1 - Math.cos(q * 2)) / 2; cx += .035 * amp * Math.sin(q * .5); lean = .25 * amp * Math.sin(q * .5); }
    else if (task === 'hold' && !o.still) { if (ts < (o.delay || 0) * .45) { const q = (t - d.t0) * f; tl = .4 + .38 * amp * Math.sin(q); tr = .4 + .38 * amp * Math.sin(q + 2); } else { tl = tr = .46; spread = 1; } }
    else if (on && task === 'bounce') { dy = .3 * amp * (1 - Math.cos((ts - (o.delay || 0)) * 2 * PI * (o.hz ? 1 : 1.6))) / 2; tl = tr = .08; }
    if (o.close && age < o.close + 1.5) { const e = cl((age - o.close) / 1.5); sw = mix(.46, sw, e); y = mix(.74, y, e); } if (o.halfout && age < o.halfout + 1.5) cx = mix(.93, cx, cl((age - o.halfout) / 1.5));
    /* arms and body follow with the child's own speed; a freeze is sharp */
    const r = 1 - Math.exp(-dt * (task === 'hold' ? 14 : o.rate || 9)); for (const [n, v] of [['L', tl], ['R', tr], ['dy', dy], ['lean', lean], ['cx', cx], ['sw', sw], ['y', y], ['spread', spread]]) d[n] = d[n] == null ? v : o.wild || n === 'dy' ? v : mix(d[n], v, r);
    const k = stand({ sw: d.sw, cx: d.cx, y: d.y, L: d.L, R: d.R, wL: side ? 0 : wob, wR: side ? wob : 0, dy: d.dy, lean: d.lean, spread: d.spread });
    for (const q of k) { q.x += (Math.random() - .5) * .004; q.y += (Math.random() - .5) * .004; }                    /* the tracker's own shake */
    return { k, light, side }; }
  K.play = (name, o = {}) => { const kind = KINDS[name]; if (!kind) return false; const { fps = 20, worker = false, vw = 480, vh = 360 } = o, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = vw; cv.height = vh; for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(cv, k, { value: v });
    S = { o: { ...kind, ...o.over }, t0: now(), t: now() }; K.name = name; K.fps = fps; K.n = 0; K.T = []; K.video = cv; let last = null, lastT = -9, fresh = null, light = 1;
    const due = () => { const t = now(); if (t - lastT < 1 / K.fps - 1e-4) return false; lastT = t - lastT > 2 / K.fps ? t : lastT + 1 / K.fps; const b = body(t); last = b.k; light = b.light ?? 1; paint(g, vw, vh, last, { light }); K.n++; K.T.push(t); if (K.T.length > 300) K.T.shift(); K.last = last; return true; };
    const lm = worker ? { worker: true, delegate: 'CPU', ms: 1000 / fps * .8, trip: 1000 / fps / (API.CFG.trk ? 1.1 : 1.6) * .97, n: 0, max: 0, err: '', bg: true, ask() { if (due()) { fresh = { landmarks: last ? [last] : [] }; lm.n++; } return true; }, take() { const r = fresh; fresh = null; return r; }, close() { }, stop: async () => { }, warm: async () => { }, cool() { } } : { detectForVideo() { due(); return { landmarks: last ? [last] : [] }; } };
    paint(g, vw, vh, null, {}); window.__n.fake(cv, lm); K.lm = lm; if (window.QA) window.QA.person = { paint() { }, fps, video: cv, spec: { how: name }, seen: 0, calls: 0 }; return true; };
  K.hz = (sec = 3) => K.T.filter(x => x > now() - sec).length / sec; K.stop = () => { S = null; K.name = ''; };
  return K;
}
