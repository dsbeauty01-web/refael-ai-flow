/* n53 (1 Jan 2027). PAGE SIDE. Feed YOUR OWN body points into any play.html page through the page's real camera path (__n.fake), at a chosen rate,
   and paint the same points as a drawn child into the pretend camera picture (so his pane shows him). Load after window.ready, after tools/n3d/qa/doll.js (optional: without it a plain stick child is drawn).
     C5.start({ seq: t => 33 points | null, fps: 5, worker: true, vw: 640, vh: 480 })
       seq     called with the game clock (__n.now, seconds). Points are MediaPipe Pose landmarks: { x, y, z, visibility }, x and y 0..1 of the camera picture, NOT mirrored
               (his left wrist = 15, right wrist = 16; the page mirrors). null = nobody in the picture.
       fps     new results a second. Between two results the page gets nothing new (like a slow tracker).
       worker  true = the tracker looks like the page's own background tracker (lm.worker): the engine asks with ask() and reads take(), API.camPic answers { d, ms, trip, n, max }.
               false = the old direct way (detectForVideo), API.camPic is null.
     C5.stand(t, o) a standing child: o = { sw: shoulder width as part of the picture width (.12), cx: .5, y: shoulder height (.32), L: 0..1 left arm up, R: 0..1 right arm up, out: 0..1 arms to the side }
     C5.px(i)  CSS pixel [x, y] of his point i where the page has drawn it (You canvas of the cue kit, or Wave 3's own picture), or null
     C5.n results handed over, C5.asks how often the engine asked, C5.hz() measured results a second on the game clock */
(() => { const C = window.C5 = { n: 0, asks: 0, T: [] };
  const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  const plain = (g, w, h, k) => { g.fillStyle = '#cfc4e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#a07c54'; g.fillRect(0, h * .72, w, h * .28); if (!k) return; const X = i => k[i].x * w, Y = i => k[i].y * h, sw = Math.max(8, Math.hypot(X(11) - X(12), Y(11) - Y(12))); g.lineCap = 'round';
    for (const [a, b] of BONES) { g.strokeStyle = a >= 23 ? '#2c4a8a' : '#7a4fc4'; g.lineWidth = sw * .3; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); } g.fillStyle = '#f0c3a0'; g.beginPath(); g.arc(X(0), Y(0), sw * .42, 0, 7); g.fill(); };
  C.stand = (t, o = {}) => { const { sw = .12, cx = .5, y = .32, L = 0, R = 0, out = 0, A = 4 / 3, v = .95 } = o, at = (x, yy, vis = v) => ({ x: cx + x * sw, y: y - yy * sw * A, z: 0, visibility: vis }), k = Array.from({ length: 33 }, () => at(0, 0));
    /* x in shoulder widths (+ = the camera's right = his LEFT side), y in shoulder widths up from the shoulders */
    const arm = (g, up) => { const a = -1.35 + up * 2.5 + out * .9, e = [g * (.5 + Math.cos(a) * .62), Math.sin(a) * .62], w = [e[0] + g * Math.cos(a) * .58, e[1] + Math.sin(a) * .58]; return [e, w]; };
    k[0] = at(0, .78); for (let i = 1; i < 11; i++) k[i] = at((i % 2 ? .1 : -.1), .82); k[7] = at(.2, .8); k[8] = at(-.2, .8); k[11] = at(.5, 0); k[12] = at(-.5, 0);
    const [eL, wL] = arm(1, L), [eR, wR] = arm(-1, R); k[13] = at(...eL); k[15] = at(...wL); k[14] = at(...eR); k[16] = at(...wR);
    for (const i of [17, 19, 21]) k[i] = at(wL[0] + (wL[0] - eL[0]) * .25, wL[1] + (wL[1] - eL[1]) * .25); for (const i of [18, 20, 22]) k[i] = at(wR[0] + (wR[0] - eR[0]) * .25, wR[1] + (wR[1] - eR[1]) * .25);
    k[23] = at(.3, -1.6); k[24] = at(-.3, -1.6); k[25] = at(.32, -2.6); k[26] = at(-.32, -2.6); k[27] = at(.33, -3.55); k[28] = at(-.33, -3.55); for (const [a, b] of [[29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[b] }; return k; };
  C.start = (o = {}) => { const { fps = 20, worker = false, vw = 640, vh = 480, ms = null } = o, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = vw; cv.height = vh;
    for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(cv, k, { value: v });
    let last = null, lastT = -9, fresh = null; C.o = o; C.video = cv; C.fps = fps;
    const paint = k => { if (window.DOLL && DOLL.paint) DOLL.paint(g, vw, vh, k, o.doll || {}); else plain(g, vw, vh, k); };
    /* one new result when the time of one tracker picture has gone by on the GAME clock; else the old one again (direct way) or nothing (worker way) */
    const due = () => { const t = __n.now; if (t - lastT < 1 / C.fps - 1e-4) return false; lastT = t - lastT > 2 / C.fps ? t : lastT + 1 / C.fps; /* keeps the mean rate although the engine asks on its own grid */ last = C.seq ? C.seq(t) : null; paint(last); C.n++; C.T.push(t); if (C.T.length > 200) C.T.shift(); return true; };
    C.seq = o.seq || (t => C.stand(t)); C.paint = () => paint(last);
    const lm = worker ? { worker: true, delegate: 'CPU', ms: ms ?? 1000 / fps * .8, trip: o.trip ?? 1000 / fps / (__n.CFG.trk ? 1.1 : 1.6) * .97 /* the engine asks every max(55 ms, trip x 1.6), or trip x 1.1 with the page key trk on the processor (engine.js look()). So a real tracker with this round trip gives about `fps` results a second */, n: 0, max: 0, err: '', bg: true,
        ask() { C.asks++; if (due()) { fresh = { landmarks: last ? [last] : [] }; lm.n++; } return true; }, take() { const r = fresh; fresh = null; return r; }, close() { }, stop: async () => { }, warm: async () => { }, cool() { } }
      : { detectForVideo() { C.asks++; due(); return { landmarks: last ? [last] : [] }; } };
    C.lm = lm; __n.fake(cv, lm); if (window.QA) QA.person = { paint: C.paint, fps, video: cv, spec: { how: 'own' }, seen: 0, calls: 0 }; paint(null); };
  C.hz = (sec = 3) => { const t = __n.now; return C.T.filter(x => x > t - sec).length / sec; };
  /* his point i -> CSS pixels. 1) cue kit pages (Freeze, Up Groove, Energy, old Wave): the visible You canvas (#yc2, else #yc) carries g.__cam (cuekit camPaint) and g.__m (split.js fit). 2) Wave 3 draws its own picture with its own crop (no g.__cam): API.game.SH.his(i) gives the CSS pixels, also when he stands beside her in PLAY */
  C.px = i => { const n = __n, k = n.pl.pts, v = n.api.vid, G = n.api.game; if (G && G.SH && G.SH.his) return G.SH.his(i); /* Wave 3: its own sums, in his half or beside her (PLAY) */ if (!k || !k[i] || !v) return null; const y2 = document.getElementById('yc2'), cv = y2 && y2.style.display !== 'none' ? y2 : document.getElementById('yc'); const g = cv && cv.getContext('2d'), c = g && g.__cam, m = g && g.__m || { x: 0, y: 0, k: 1 };
    if (!c) return null; const r = cv.getBoundingClientRect(), vw = v.videoWidth, vh = v.videoHeight, x = c.w - (k[i].x * vw - c.sx) / c.Wp * c.w, y = (k[i].y * vh - c.sy) / c.Hp * c.h; return [r.left + (x + m.x) * m.k / cv.width * r.width, r.top + (y + m.y) * m.k / cv.height * r.height]; };
  /* a dot on the page at his point i (a proof that the place is right). Returns the place */
  C.dot = (i, col = '#ff2d2d') => { const p = C.px(i); let e = document.getElementById('c5dot' + i); if (!e) { e = document.createElement('div'); e.id = 'c5dot' + i; e.style.cssText = `position:fixed;z-index:99;width:14px;height:14px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid #fff;background:${col};pointer-events:none`; document.body.append(e); } e.hidden = !p; if (p) { e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; } return p; };
})();
