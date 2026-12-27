/* Cue lab, page side: a pretend player you can SEE.
   makePlayer(spec) gives a fake camera picture (a drawn person: head, hair, shirt, arms, trousers, shoes) and the MediaPipe-shaped
   body points of that same person, handed to the page through __n.fake(video, landmarker). So a still shows whether a light sits on the body part.
   It also keeps the TRUE place of every body part in camera pixels (truth()), and records what the game really draws in the You box (watch()).
   spec: vw, vh camera size · sw shoulder width as a part of the camera height · cx, shY where the shoulders are (0..1) · build 'adult'|'child'
         view 'full'|'desk' (hips and legs under the picture) · lean (radians) · vis 'ok'|'dark' · act 'good'|'still'|'down'|'small'
         plan { stepId: [[counts, act], ...] } = what the player does in a step, count by count · lat camera lateness (s) · gone [[t0,t1],...] out of the picture */
window.makePlayer = spec => {
  const o = Object.assign({ vw: 480, vh: 640, sw: .105, cx: .5, shY: .34, build: 'adult', view: 'full', lean: 0, vis: 'ok', act: 'good', plan: {}, lat: .06, amp: 1, bias: .03, gone: [], seed: 5, room: 1 }, spec);
  const TAU = 2 * Math.PI, A = o.vw / o.vh; let seed = o.seed;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = () => (rnd() - .5) * .006;
  const BUILD = { adult: { torso: 1.5, leg: 2.1, head: .40, neck: .85, hipW: .30, armU: .85, armL: .8 }, child: { torso: 1.35, leg: 1.75, head: .50, neck: .82, hipW: .34, armU: .7, armL: .65 } }[o.build];
  const lift = b => Math.pow(.5 + .5 * Math.cos(TAU * b), 1.5);
  let taskRef = null, taskT = 0, fromK = 0, K = null, lastAct = 'still';
  /* what the player does now: the plan of this step first, else the usual act */
  function actNow(g) {
    const st = g.st, t = st.task; if (!t) return 'still';
    if (t !== taskRef) { taskRef = t; taskT = g.clock; }
    const id = t.mode === 'jam' ? 'dance' : t.parts === 'all' ? 'all' : t.parts.join('+'), pl = o.plan[id] || o.plan[t.mode];
    if (!pl || st.from > 1e8) return g.clock - taskT > .5 ? o.act : 'still';
    let n = Math.floor(g.beat - st.from + .5); for (const [c, a] of pl) { if (n < c) return a; n -= c; }
    return o.act;
  }
  function points() {
    /* [cues-2 lane] another game's pretend player (Freeze, Energy: tools/n3d/cues2/player2.js): window.LABPOSE gives the body points in shoulder widths, feet = 0 */
    if (window.LABPOSE) { const r = window.LABPOSE(BUILD, o); lastAct = r.act; return toPic(r.P, r.hip); }
    const g = __n.wv, st = g.st, rate = 1 / (60 / ((__n.CFG.uppulse[__n.CFG.uppulse.mode || 'kid'] || {}).tempo || 76)), b = g.beat - o.lat * (g.rate || rate);
    const act = lastAct = actNow(g), t = st.task, l = { knees: 0, hips: 0, ribs: 0, shoulders: 0, head: 0 };
    if (t && act !== 'still') {
      const v = lift(b - o.bias + (act === 'down' ? .5 : act === 'late' ? -.2 : 0)) * o.amp * (act === 'small' ? .3 : 1);
      for (const p of Object.keys(l)) if (t.parts === 'all' || t.parts.includes(p)) l[p] = v;
    }
    /* heights in shoulder widths, feet = 0 (the same simple body as the game's own robot) */
    const B = BUILD, hip = B.leg + .22 * l.knees + .10 * l.hips, chest = hip + B.torso + .09 * l.ribs, sh = chest + .13 * l.shoulders, ear = chest + B.neck, nose = ear - .06 + .07 * l.head;
    const kneeOut = .05 + .10 * (1 - l.knees) * (t && act !== 'still' && (t.parts === 'all' || t.parts.includes('knees')) ? 1 : .2);
    const P = { nose: [0, nose], earL: [.2, ear], earR: [-.2, ear], shL: [.5, sh], shR: [-.5, sh], elL: [.66, sh - B.armU], elR: [-.66, sh - B.armU], wrL: [.6, sh - B.armU - B.armL], wrR: [-.6, sh - B.armU - B.armL],
      hipL: [B.hipW, hip], hipR: [-B.hipW, hip], knL: [B.hipW + kneeOut, hip / 2], knR: [-B.hipW - kneeOut, hip / 2], anL: [B.hipW + .04, 0], anR: [-B.hipW - .04, 0], top: [0, ear + B.head * .95], chest: [0, sh - .38 * (sh - hip)], chestTop: [0, sh - .14 * (sh - hip)] };
    return toPic(P, hip);
  }
  function toPic(P, hip) {
    const B = BUILD;
    /* lean: everything above the hips turns around the hip middle */
    if (o.lean) { const c = Math.cos(o.lean), s = Math.sin(o.lean); for (const k of ['nose', 'earL', 'earR', 'shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'top', 'chest', 'chestTop'].filter(k => P[k])) { const [x, y] = P[k], dy = y - hip; P[k] = [x * c + dy * s, hip + dy * c - x * s]; } }
    /* to the camera picture (0..1): the shoulders stand at shY when nothing lifts */
    const sh0 = B.leg + B.torso, N = {}; for (const k in P) N[k] = [o.cx + P[k][0] * o.sw / A, o.shY - (P[k][1] - sh0) * o.sw];
    return N;
  }
  const IDX = { nose: 0, earL: 7, earR: 8, shL: 11, shR: 12, elL: 13, elR: 14, wrL: 15, wrR: 16, hipL: 23, hipR: 24, knL: 25, knR: 26, anL: 27, anR: 28 };
  const inPic = p => p[0] > .01 && p[0] < .99 && p[1] > .01 && p[1] < .99;
  const landmarker = {
    detectForVideo() {
      const g = __n.wv || __n.api; if (o.gone.some(([a, b]) => g.clock >= a && g.clock < b)) { K = null; return { landmarks: [] }; }
      const N = K = points(), k = Array.from({ length: 33 }, () => ({ x: N.nose[0], y: N.nose[1], z: 0, visibility: .5 }));
      for (const n in IDX) {
        const p = N[n]; let v = inPic(p) ? .95 : .1;                    // a part outside the picture: the tracker guesses a place and says it is unsure
        if (o.vis === 'dark') v = Math.min(v, n.startsWith('wr') || n.startsWith('an') ? .42 : n.startsWith('kn') ? .5 : .58) + (rnd() - .5) * .2;
        if (o.vis === 'veryDark') v = Math.min(v, .3) + (rnd() - .5) * .1;
        k[IDX[n]] = { x: p[0] + jit() * o.sw * 4, y: p[1] + jit() * o.sw * 4, z: 0, visibility: Math.max(.02, Math.min(1, v)) };
      }
      for (const [i, j] of [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [9, 0], [10, 0], [17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16], [29, 27], [31, 27], [30, 28], [32, 28]]) k[i] = { ...k[j] };
      return { landmarks: [k] };
    }
  };
  const video = document.createElement('canvas'); video.width = o.vw; video.height = o.vh;
  for (const [k, v] of [['videoWidth', o.vw], ['videoHeight', o.vh], ['readyState', 4]]) Object.defineProperty(video, k, { value: v });
  const SKIN = o.build === 'child' ? '#f2c7a2' : '#d9a273', SHIRT = o.build === 'child' ? '#19b3a6' : '#e0553f', LEGS = '#2f3f78', HAIR = o.build === 'child' ? '#6b3f1f' : '#2b1d14';
  /* the room and the drawn person, from the same points the tracker gives */
  function paint() {
    const g = video.getContext('2d'), w = o.vw, h = o.vh, dark = o.vis === 'dark' ? .45 : o.vis === 'veryDark' ? .18 : 1;
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#8d86a8'); bg.addColorStop(.72, '#a39ab5'); bg.addColorStop(.72, '#7a6a58'); bg.addColorStop(1, '#63564a');
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c2d8'; g.fillRect(w * .06, h * .08, w * .2, h * .22); g.fillStyle = '#6f688c'; g.fillRect(w * .78, h * .3, w * .16, h * .42);
    if (K) {
      const X = n => K[n][0] * w, Y = n => K[n][1] * h, s = o.sw * h; g.lineCap = g.lineJoin = 'round';
      const line = (a, b, t, c) => { g.strokeStyle = c; g.lineWidth = t * s; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); };
      for (const q of 'LR') { line('hip' + q, 'kn' + q, .40, LEGS); line('kn' + q, 'an' + q, .34, LEGS); g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(X('an' + q) + (q === 'L' ? .1 : -.1) * s, Y('an' + q) + .1 * s, .26 * s, .13 * s, 0, 0, 7); g.fill(); }
      g.fillStyle = g.strokeStyle = LEGS; g.lineWidth = .36 * s; g.beginPath(); g.moveTo(X('hipL'), Y('hipL')); g.lineTo(X('hipR'), Y('hipR')); g.stroke();
      g.fillStyle = g.strokeStyle = SHIRT; g.lineWidth = .34 * s; g.beginPath(); g.moveTo(X('shL'), Y('shL')); g.lineTo(X('shR'), Y('shR')); g.lineTo(X('hipR'), Y('hipR') - .12 * s); g.lineTo(X('hipL'), Y('hipL') - .12 * s); g.closePath(); g.fill(); g.stroke();
      for (const q of 'LR') { line('sh' + q, 'el' + q, .26, SHIRT); line('el' + q, 'wr' + q, .2, SKIN); }
      const hx = (X('earL') + X('earR')) / 2, hy = (Y('earL') + Y('earR')) / 2, R = BUILD.head * s;
      g.strokeStyle = SKIN; g.lineWidth = .22 * s; g.beginPath(); g.moveTo((X('shL') + X('shR')) / 2, (Y('shL') + Y('shR')) / 2); g.lineTo(hx, hy); g.stroke();
      g.fillStyle = SKIN; g.beginPath(); g.arc(hx, hy, R, 0, 7); g.fill();
      g.fillStyle = HAIR; g.beginPath(); g.arc(hx, hy - R * .12, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
      g.fillStyle = '#2a1b3a'; for (const d of [-1, 1]) { g.beginPath(); g.arc(X('nose') + d * R * .36, Y('nose') - R * .1, R * .09, 0, 7); g.fill(); }
      g.strokeStyle = '#8a3b3b'; g.lineWidth = R * .07; g.beginPath(); g.arc(X('nose'), Y('nose') + R * .22, R * .26, .25, Math.PI - .25); g.stroke();
    }
    if (o.view === 'desk') { g.fillStyle = '#5b4632'; g.fillRect(0, h * .93, w, h * .07); }
    if (dark < 1) { g.fillStyle = `rgba(8,6,20,${1 - dark})`; g.fillRect(0, 0, w, h); }
  }
  /* the true place of every part in camera pixels (not what the tracker says: what is drawn) */
  function truth() {
    if (!K) return null; const w = o.vw, h = o.vh, p = n => [K[n][0] * w, K[n][1] * h], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const hc = mid(p('earL'), p('earR'));
    return { knees: [p('knL'), p('knR')], hips: [p('hipL'), p('hipR'), mid(p('hipL'), p('hipR'))], ribs: [p('chest'), p('chestTop')], shoulders: [p('shL'), p('shR')], head: [hc, p('top')], hands: [p('wrL'), p('wrR')],
      top: p('top'), feet: mid(p('anL'), p('anR')), sw: o.sw * h, headR: BUILD.head * o.sw * h, act: lastAct };
  }
  /* record what the page draws into the You box: the camera picture's real place, and every round thing (a light) with its place on the canvas */
  function watch() {
    const c = document.getElementById(window.LABYC || 'yc'), g = c.getContext('2d'), L = window.YLOG = { img: null, arcs: [] };
    const pt = (x, y) => { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, Math.hypot(m.a, m.b)]; };
    const dI = g.drawImage.bind(g), ar = g.arc.bind(g), fr = g.fillRect.bind(g), el = g.ellipse.bind(g), ft = g.fillText.bind(g); L.text = [];
    g.fillText = (t, x, y, ...a) => { const [X, Y] = pt(x, y); L.text.push({ t: String(t), x: X, y: Y, font: g.font }); return ft(t, x, y, ...a); };
    g.fillRect = (...a) => { if (a[0] === 0 && a[1] === 0 && a[2] >= 240 && a[3] >= 320 && g.getTransform().a === 1) { L.arcs = []; L.img = null; L.text = []; } return fr(...a); };
    g.drawImage = (im, ...a) => { if (im === video && a.length === 8) { const m = g.getTransform(), [sx, sy, sw, sh, dx, dy, dw, dh] = a; L.img = { m: [m.a, m.b, m.c, m.d, m.e, m.f], sx, sy, sw, sh, dx, dy, dw, dh }; } return dI(im, ...a); };
    g.arc = (x, y, r, ...a) => { const [X, Y, s] = pt(x, y); L.arcs.push({ x: X, y: Y, r: r * s, fill: g.fillStyle, stroke: g.strokeStyle, al: g.globalAlpha }); return ar(x, y, r, ...a); };
    g.ellipse = (x, y, rx, ry, ...a) => { const [X, Y, s] = pt(x, y); L.arcs.push({ x: X, y: Y, r: rx * s, ry: ry * s, fill: g.fillStyle, stroke: g.strokeStyle, al: g.globalAlpha, e: 1 }); return el(x, y, rx, ry, ...a); };
  }
  /* camera pixel -> You box canvas pixel, by the picture the page really drew */
  function toBox(p) {
    const I = window.YLOG && window.YLOG.img; if (!I) return null;
    const u = I.dx + (p[0] - I.sx) / I.sw * I.dw, v = I.dy + (p[1] - I.sy) / I.sh * I.dh, m = I.m;
    return [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]];
  }
  return { landmarker, video, paint, truth, watch, toBox, spec: o, get K() { return K; } };
};
