/* Test bench, page side: a pretend child in front of the phone camera.
   It makes MediaPipe-shaped body points for every camera picture and hands them to the page through __n.fake,
   so they pass the page's real camera path (mirror, shoulder ruler, visibility gates, the game's own judging).
   Two kinds of player:
   film  = the points MediaPipe really found in a dance film (bench_lm.py), time-stretched so her bounce meets the game's count
   model = a real tracked standing film (real tracker shake and sway) plus a simple child body that lifts one part at a time
   Everything is seeded: the same player gives the same run. */
window.makeBench = (spec, DATA) => {
  const TAU = 2 * Math.PI, A = .75, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  let seed = spec.seed || 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / .7071; };
  const o = Object.assign({
    src: 'model', film: 'sway', view: 'mid', parts: 'asked', tempo: 1, phase: 0, bias: .03, sd: .07, amp: 1, vary: .22, skip: .06, leak: .25,
    react: 1.2, lat: .10, drop: 0, jit: 0, vis: null, intro: 'still', shape: 1.2, pickAfter: 1.6, patience: 30, picks: ['ribs', 'shoulders']
  }, spec);

  /* ---- a film's points: 33 points a picture, x y visibility ---- */
  function film(name) {
    const d = DATA[name], n = d.pts.length, F = d.f.map(f => f ? f : null);
    for (let i = 0; i < F.length; i++) if (!F[i]) F[i] = F[i - 1] || F.find(Boolean);
    const at = (i, j, c) => F[i][d.pts.indexOf(j) * 3 + c] / (c === 2 ? 100 : 1e4);
    const N = F.length, tri = i => { const m = 2 * (N - 1); i = ((i % m) + m) % m; return i < N ? i : m - i; };
    /* body points at picture number f (may be between two pictures); the film runs forward, then backward, without a jump */
    const get = f => {
      const a = tri(Math.floor(f)), b = tri(Math.floor(f) + 1), k = f - Math.floor(f), P = new Array(33);
      for (const j of d.pts) P[j] = { x: at(a, j, 0) * (1 - k) + at(b, j, 0) * k, y: at(a, j, 1) * (1 - k) + at(b, j, 1) * k, z: 0, visibility: Math.min(at(a, j, 2), at(b, j, 2)) };
      for (let j = 0; j < 33; j++) if (!P[j]) P[j] = { ...P[j < 11 ? 0 : j < 23 ? (j % 2 ? 15 : 16) : 0] };
      return P;
    };
    const hip = Array.from({ length: N }, (_, i) => -(at(i, 23, 1) + at(i, 24, 1)) / 2);
    const sw = Array.from({ length: N }, (_, i) => Math.hypot((at(i, 11, 0) - at(i, 12, 0)) * A, at(i, 11, 1) - at(i, 12, 1))).sort((a, b) => a - b)[N >> 1];
    /* the tops of her bounce: highest hip within a fifth of a second each side, and clearly above the dips around it */
    const r = Math.round(.2 * d.fps), sm = hip.map((_, i) => (hip[Math.max(0, i - 1)] + hip[i] * 2 + hip[Math.min(N - 1, i + 1)]) / 4), tops = [];
    for (let i = r; i < N - r; i++) {
      let top = true, lo = 1e9; for (let j = i - r; j <= i + r; j++) { if (sm[j] > sm[i]) top = false; lo = Math.min(lo, sm[j]); }
      if (top && sm[i] - lo > .04 * sw && (!tops.length || i - tops[tops.length - 1] > r)) tops.push(i);
    }
    return { d, N, get, sw, tops, fps: d.fps };
  }
  const car = film(o.film + '-' + o.view), stand = o.src === 'film' ? film('sway-' + o.view) : car;
  const info = { tops: car.tops.length, sw: +car.sw.toFixed(4), frames: car.N };

  /* ---- the count as the child feels it: late or early a little, different on every count ---- */
  const offs = {}, amps = {};
  const per = n => {
    if (offs[n] === undefined) { offs[n] = o.bias + o.sd * gauss(); amps[n] = rnd() < o.skip ? 0 : cl(1 + o.vary * gauss(), .35, 1.8); }
    return [offs[n], amps[n]];
  };
  let lastB = 0, lastT = 0, rate = 1.27, jumpT = -9, taskT = -9, lastTask = null, pickT = -9, pressed = 0, stuck = 0;
  const lift = b => Math.pow(.5 + .5 * Math.cos(TAU * b), o.shape);
  /* how big each part moves for a child of normal effort, in shoulder widths */
  const SIZE = { knees: .16, hips: .08, ribs: .06, shoulders: .12, head: .06 };
  const WRONG = { knees: 'shoulders', hips: 'shoulders', ribs: 'head', shoulders: 'head', head: 'shoulders' };

  function points(now) {
    const g = __n.wv, st = g.st, t = g.clock - o.lat, b = g.beat - o.lat * rate;
    if (g.clock > lastT + 1e-6) { const r = (g.beat - lastB) / (g.clock - lastT); if (r > .5 && r < 4) rate = r; else jumpT = g.clock; lastB = g.beat; lastT = g.clock; }
    if (st.task !== lastTask) { lastTask = st.task; taskT = g.clock; }
    const task = st.task, calib = st.calib, active = task ? g.clock - Math.max(taskT, jumpT) > o.react : calib && o.intro === 'dance';
    const env = active ? cl((g.clock - Math.max(taskT, jumpT) - o.react) / .8) : 0;
    /* where the child is inside the count */
    const bp = b * (o.tempo === 'own' ? 1 : o.tempo) + o.phase, n = Math.round(bp), [off, am] = per(n), [off2] = per(n + (bp > n ? 1 : -1));
    const k = Math.abs(bp - n) * 2, p = bp - (off * (1 - k * .5) + off2 * k * .5) * rate;
    let P;
    if (o.src === 'film') {
      if (!active && o.intro !== 'dance') P = stand.get(t * stand.fps);
      else if (o.tempo === 'own') P = car.get(t * car.fps);
      else {                                                            // her tops are put on the child's counts
        const T = car.tops, m = 2 * (T.length - 1), tri = i => { i = ((i % m) + m) % m; return i < T.length ? i : m - i; };
        const i = Math.floor(p), fr = p - i; P = car.get(T[tri(i)] + (T[tri(i + 1)] - T[tri(i)]) * fr);
        if (env < 1) { const S = stand.get(t * stand.fps); for (let j = 0; j < 33; j++) { P[j].x = S[j].x + (P[j].x - S[j].x) * env; P[j].y = S[j].y + (P[j].y - S[j].y) * env; } }
      }
    } else {
      P = car.get(t * car.fps);
      const sw = car.sw, L = lift(p) * am * env * o.amp, up = (ids, v) => { for (const j of ids) P[j].y -= v * sw; };
      const HEAD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ARMS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22], SH = [11, 12], HIPS = [23, 24], KN = [25, 26], FEET = [27, 28, 29, 30, 31, 32];
      const asked = task ? task.parts === 'all' ? ['knees', 'hips', 'ribs', 'shoulders', 'head'] : task.parts : ['knees'];
      const l = { knees: 0, hips: 0, ribs: 0, shoulders: 0, head: 0 };
      if (o.parts === 'asked') { for (const q of asked) l[q] = L; l.knees = Math.max(l.knees, L * o.leak); }
      else if (o.parts === 'knees') l.knees = L;
      else if (o.parts === 'wrong') l[WRONG[asked[0]]] = L;
      const a = q => l[q] * SIZE[q];
      up(KN, a('knees') * .5); up([...HIPS, ...SH, ...HEAD, ...ARMS], a('knees') + a('hips')); up([...SH, ...HEAD, ...ARMS], a('ribs'));
      up([...SH, ...ARMS], a('shoulders')); up([0, 1, 2, 3, 4, 5, 6, 9, 10], a('head')); up([7, 8], -.3 * a('head'));
      if (o.parts === 'arms') {                                         // fists pump up over the head; the shoulders go a little with them
        up([15, 16, 17, 18, 19, 20, 21, 22], 2.0 * L); up([13, 14], 1.0 * L); up(SH, .10 * L);
        const c = (P[11].x + P[12].x) / 2; for (const j of SH) P[j].x = c + (P[j].x - c) * (1 - .06 * L);
      }
      if (o.parts === 'walk') {                                         // marching on the spot: a foot lands on every count
        const s = Math.sin(TAU * p / 2), u = Math.pow(Math.abs(s), 1.3) * am * env * o.amp, side = s > 0 ? [27, 29, 31, 25] : [28, 30, 32, 26];
        up(side.slice(0, 3), .55 * u); up([side[3]], .45 * u); up([...HIPS, ...SH, ...HEAD, ...ARMS], .035 * u);
        for (const j of [...HIPS, ...SH, ...HEAD, ...ARMS]) P[j].x += .05 * sw * s * env;
      }
    }
    return P;
  }

  /* ---- the camera and the tracker: late, shaky, sometimes blind ---- */
  let prev = null, dropN = 0, calls = 0, blank = 0; const slow = Array.from({ length: 33 }, () => [0, 0]);
  const landmarker = {
    detectForVideo() {
      calls++;
      if (dropN > 0 || o.drop && rnd() < o.drop) {                      // lost pictures come in little runs: nobody found, or the old picture again
        dropN = dropN > 0 ? dropN - 1 : Math.floor(rnd() * 3); blank++;
        return rnd() < .5 || !prev ? { landmarks: [] } : { landmarks: [prev] };
      }
      const P = points();
      if (o.jit) for (let j = 0; j < 33; j++) {                         // extra shake: part quick, part slow, bigger for hands and feet
        const e = (j >= 13 && j <= 22 || j >= 27 ? 1.6 : 1) * o.jit * car.sw, s = slow[j];
        s[0] += (gauss() * e - s[0]) * .25; s[1] += (gauss() * e - s[1]) * .25;
        P[j].x += (gauss() * e * .7 + s[0]) / A; P[j].y += gauss() * e * .7 + s[1];
      }
      if (o.vis === 'low') for (let j = 0; j < 33; j++) {               // dim room: the tracker is unsure of everything, most of all hands and feet
        const base = j >= 13 && j <= 22 || j >= 27 ? .42 : j >= 25 ? .5 : .58;
        P[j].visibility = cl(Math.min(P[j].visibility, base + .13 * gauss()), .05, 1);
      }
      if (o.zoom) { const cx = (P[23].x + P[24].x) / 2, cy = (P[23].y + P[24].y) / 2; for (const q of P) { q.x = .5 + (o.dx || 0) + (q.x - cx) * o.zoom; q.y = cy + (q.y - cy) * o.zoom; } }
      return { landmarks: [prev = P] };
    }
  };
  const video = document.createElement('canvas'); video.width = 480; video.height = 640;
  { const g = video.getContext('2d'); g.fillStyle = '#6b5a86'; g.fillRect(0, 0, 480, 640); g.fillStyle = '#b08a6a'; g.fillRect(0, 470, 480, 170); }
  for (const [k, v] of [['videoWidth', 480], ['videoHeight', 640], ['readyState', 4]]) Object.defineProperty(video, k, { value: v });
  /* for stills: the child drawn into the pretend camera picture */
  function paint() {
    const g = video.getContext('2d'), k = prev; g.fillStyle = '#6b5a86'; g.fillRect(0, 0, 480, 640); g.fillStyle = '#b08a6a'; g.fillRect(0, 470, 480, 170); if (!k) return;
    const X = i => k[i].x * 480, Y = i => k[i].y * 640, sw = Math.hypot(X(11) - X(12), Y(11) - Y(12)); g.lineCap = 'round';
    const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w * sw; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); };
    for (const [a, b] of [[23, 25], [25, 27], [24, 26], [26, 28]]) line(a, b, .34, '#3b4a7a');
    g.fillStyle = '#e0637c'; g.beginPath(); g.moveTo(X(11), Y(11)); g.lineTo(X(12), Y(12)); g.lineTo(X(24), Y(24)); g.lineTo(X(23), Y(23)); g.closePath(); g.fill(); g.strokeStyle = '#e0637c'; g.lineWidth = .3 * sw; g.lineJoin = 'round'; g.stroke();
    for (const [a, b] of [[11, 13], [13, 15], [12, 14], [14, 16]]) line(a, b, .24, '#f0c09a');
    g.fillStyle = '#f0c09a'; g.beginPath(); g.arc((X(7) + X(8)) / 2, (Y(7) + Y(8)) / 2 - .05 * sw, .42 * sw, 0, 7); g.fill();
    g.fillStyle = '#5a3a22'; g.beginPath(); g.arc((X(7) + X(8)) / 2, (Y(7) + Y(8)) / 2 - .14 * sw, .44 * sw, Math.PI, TAU); g.fill();
  }

  /* ---- the child's finger: picks two parts; a grown-up taps NEXT when a step has taken too long ---- */
  function tick() {
    const g = __n.wv, pick = document.getElementById('upick'), ui = document.getElementById('uui');
    if (pick && !pick.hidden) {
      if (pickT < 0) pickT = g.clock;
      if (g.clock - pickT > o.pickAfter && g.st.picks.length < 2) for (const b of pick.querySelectorAll('button')) if (o.picks.includes(b.textContent.toLowerCase()) && b.className !== 'on') b.click();
    } else pickT = -9;
    if (lastTask && lastTask === g.st.task && g.clock - taskT > o.patience && ui && !ui.hidden && g.clock - pressed > 3) { pressed = g.clock; stuck++; ui.querySelector('button.n').click(); }
  }
  return { landmarker, video, tick, paint, info, get stuck() { return stuck; }, get calls() { return calls; }, get blank() { return blank; } };
};
