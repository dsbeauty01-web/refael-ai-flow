/* THE MOVES OF THE ROBOT BATTLE (lane n81, 2 Jan 2027) and the judge. No picture and no body point leaves this file.
   Sides are sides of the SCREEN: he sees himself as in a mirror and stands face to face with Klik, so "the arm on the left of the screen" is the same side for Klik, for Nova, for the small pictures and for him.
   An arm = [upper arm, forearm] in degrees from hanging down, outwards: 0 = down, 90 = straight out, 180 = straight up.
   JUDGE: every arm gets a class (UP, OUT, ROBOT UP, ROBOT DOWN, REST or nothing), a move is a pair of classes; a lean is the line of the shoulders (and hips, when they are in the picture) against how he stands when he stands.
   All sizes are measured in his own shoulder width. A move counts when it is clearly seen, in the picture, and held for a moment (HOLD): an arm that flies through a place on its way is not a move. Numbers marked [CLI-FILL] are our own choice, checked with drawn children (tools/n3d/battle/table.mjs), not with real ones. */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), D = 180 / Math.PI;
const H = [14, 6];   /* hanging */
export const MOVES = {
  upL:   { l: [172, 176], r: H, name: 'ARM UP', kind: 'up', side: 'L', flip: 'upR', need: 'up', sig: 'UP,REST' },
  upR:   { l: H, r: [172, 176], name: 'ARM UP', kind: 'up', side: 'R', flip: 'upL', need: 'up', sig: 'REST,UP' },
  both:  { l: [158, 172], r: [158, 172], name: 'BOTH UP', kind: 'both', need: 'up', sig: 'UP,UP' },
  tee:   { l: [90, 90], r: [90, 90], name: 'ARMS OUT', kind: 'tee', need: 'out', sig: 'OUT,OUT' },
  rup:   { l: [88, 180], r: [88, 180], name: 'ROBOT UP', kind: 'rup', need: 'elbow', sig: 'RUP,RUP' },
  rdn:   { l: [88, 0], r: [88, 0], name: 'ROBOT DOWN', kind: 'rdn', need: 'elbow', sig: 'RDN,RDN' },
  leanL: { l: [22, 14], r: [16, 8], lean: -1, name: 'LEAN', kind: 'lean', side: 'L', flip: 'leanR', need: 'in' },
  leanR: { l: [16, 8], r: [22, 14], lean: 1, name: 'LEAN', kind: 'lean', side: 'R', flip: 'leanL', need: 'in' },
  star:  { l: [132, 150], r: [120, 20], lean: .35, name: 'YOUR POSE', kind: 'star', need: 'in' },
  mix:   { l: [170, 176], r: [90, 90], name: 'SECRET MOVE', kind: 'mix', need: 'out', sig: 'UP,OUT' },          /* second visit */
  mix2:  { l: [88, 180], r: [88, 0], name: 'SECRET MOVE', kind: 'mix', need: 'elbow', sig: 'RUP,RDN' } };       /* third visit */
export const EIGHT = ['upL', 'upR', 'both', 'tee', 'rup', 'rdn', 'leanL', 'leanR'];
const SIG = {}; for (const k in MOVES) if (MOVES[k].sig) { SIG[MOVES[k].sig] = k; if (MOVES[k].kind === 'mix') SIG[MOVES[k].sig.split(',').reverse().join(',')] = k; }

/* ---------- the small picture of a move: a robot drawn with the same numbers ---------- */
export function icon(id, arms) {
  const M = MOVES[id], A = [['l', -1], ['r', 1]], p = (x, y, a, n) => [x + Math.sin(a / D) * n, y + Math.cos(a / D) * n], ln = (M.lean || 0) * 17, L = [];
  const star = id === 'star' && !arms; if (arms) M_ = arms; else M_ = M;
  for (const [k, s] of A) { const q = M_[k], a = [50 + s * 13, 45], e = p(a[0], a[1], s * q[0], 15.5), h = p(e[0], e[1], s * q[1], 15.5); L.push(`<path d="M${a} L${e} L${h}"/><circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="5.6" stroke="none" fill="currentColor"/>`); }
  if (star) return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12l11.5 24.5 26.5 3.3-19.6 18.3 5.2 26.5L50 71.4 26.4 84.6l5.2-26.5L12 39.8l26.5-3.3z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/></svg>`;
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(${ln.toFixed(1)} 50 84)"><rect x="38.5" y="17" width="23" height="18" rx="6" fill="currentColor" stroke="none"/><rect x="38" y="40" width="24" height="27" rx="7" fill="currentColor" stroke="none"/>${L.map(x => x.replace(/(\d+\.\d)\d+/g, '$1')).join('')}</g><path d="M${(44 + ln * .3).toFixed(1)} 70V88M${(56 + ln * .3).toFixed(1)} 70V88"/></svg>`; }
let M_ = null;

/* ---------- the judge ---------- */
const HOLD = .24, CALM = 1.15;          /* [CLI-FILL] s a pose stands; how fast a hand may still be, shoulder widths a second */
export function makeJudge() {
  const J = { id: '', since: 0, held: '', cls: ['', ''], lean: 0, speed: 9, here: false, u: 0, fits: { up: true, out: true, elbow: true, in: true }, n: 0, last: -9, arm: [null, null], log: [], size: 0, base: 0, baseX: null }, pv = {}; let fired = '', cand = '', candT = 0, candN = 0, lostT = -9, still = 0;
  J.reset = () => { J.id = J.held = cand = fired = ''; J.size = 0; };
  const ang = (dx, dy) => { let a = Math.atan2(dx, -dy) * D; if (a < -90) a += 360; return a; };   /* dy up positive; -90..270 */
  /* k = 33 points of the tracker, A = width / height of the camera picture, t = seconds. Gives the move that just became clear ('' = none) */
  J.feed = (k, A, t) => {
    const gap = t - J.last; J.n++; if (!k || !k[11] || !k[12] || k[11].visibility < .5 || k[12].visibility < .5) { if (t - J.last > .5) { J.here = false; J.id = ''; J.held = ''; cand = fired = ''; J.speed = 9; } return ''; } J.last = t; J.here = true; const dt = cl(gap, .02, .3);
    const P = i => { const p = k[i]; return [(1 - p.x) * A, -p.y, p.visibility > .5 && p.x > .004 && p.x < .996 && p.y > .004 && p.y < .996]; }, S = [P(11), P(12)], N = P(0), mx = (S[0][0] + S[1][0]) / 2, my = (S[0][1] + S[1][1]) / 2, sw = Math.hypot(S[0][0] - S[1][0], S[0][1] - S[1][1]), nd = Math.hypot(N[0] - mx, N[1] - my), u0 = Math.max(sw, Math.min(nd * 1.15, sw * 1.8)); J.u = J.u ? J.u + (u0 - J.u) * (1 - Math.exp(-dt / .5)) : u0; const u = J.u;
    /* smooth: an arm point follows in about a tenth of a second */
    const sm = (n, x, y) => { const q = pv[n]; if (!q || gap > .5) { pv[n] = [x, y, 0]; return pv[n]; } const a = 1 - Math.exp(-dt / .07), nx = q[0] + (x - q[0]) * a, ny = q[1] + (y - q[1]) * a, v = Math.hypot(nx - q[0], ny - q[1]) / dt; q[2] += (v - q[2]) * (1 - Math.exp(-dt / .09)); q[0] = nx; q[1] = ny; return q; };
    let sp = 0; const C = ['', ''], raw = [null, null];
    for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1, a = S[s], e = P(s ? 14 : 13), h = P(s ? 16 : 15), E = sm('e' + s, (e[0] - a[0]) / u, (e[1] - a[1]) / u), W = sm('h' + s, (h[0] - a[0]) / u, (h[1] - a[1]) / u), ua = ang(sg * E[0], E[1]), fa = ang(sg * (W[0] - E[0]), W[1] - E[1]), bend = Math.abs(fa - ua), lu = Math.hypot(E[0], E[1]), lf = Math.hypot(W[0] - E[0], W[1] - E[1]); raw[s] = { ua, fa, e: e[2], h: h[2], lu, lf, wy: W[1], wx: sg * W[0] }; J.arm[s] = raw[s];
      if (e[2]) sp = Math.max(sp, E[2] * 1.2); if (h[2]) sp = Math.max(sp, W[2]);
      /* the hand left the picture at the top, the elbow is clearly above the shoulder: the arm is up, whatever the hand does */
      if (e[2] && !h[2] && k[s ? 16 : 15].y < .03 && ua > 125) { C[s] = 'UP'; continue; }
      if (!e[2]) { C[s] = !h[2] && ((s ? S[s][0] > mx : S[s][0] < mx)) && k[s ? 14 : 13].y > k[s ? 12 : 11].y + .02 ? 'REST' : ''; continue; }        /* elbow out of the picture at the bottom: it hangs */
      if (!h[2]) { C[s] = ua < 48 ? 'REST' : ''; continue; }
      const str = bend < 42;
      if (ua >= 112 && str && fa > 112 && fa < 236 && W[1] > .55 || ua >= 122 && fa > 124 && fa < 246 && W[1] > .6) C[s] = 'UP';
      else if (ua >= 60 && ua < 112 && str && fa > 56 && fa < 122 && sg * W[0] > .86) C[s] = 'OUT';
      else if (ua >= 46 && ua <= 118 && fa >= 138 && fa <= 226 && bend >= 46 && lf > .28) C[s] = 'RUP';
      else if (ua >= 56 && ua <= 122 && fa >= -36 && fa <= 36 && bend >= 46 && lf > .28) C[s] = 'RDN';
      else if (ua < 48 && (fa < 62 || W[1] < -.35)) C[s] = 'REST'; }
    J.cls = C; J.speed = sp;
    /* the line of the shoulders, and of the back when the hips are in the picture. + = to the right of the screen */
    const ts = Math.atan2(S[0][1] - S[1][1], S[1][0] - S[0][0]) * D, L1 = P(23), L2 = P(24), hips = L1[2] && L2[2] && k[23].visibility > .55 && k[24].visibility > .55, hx = (L1[0] + L2[0]) / 2, hy = (L1[1] + L2[1]) / 2, tt = hips ? Math.atan2(mx - hx, my - hy) * D : 0, now = hips ? tt * .6 + ts * .4 : ts; J.hips = hips;
    const armsDown = C[0] === 'REST' && C[1] === 'REST'; if (J.baseX === null) { J.base = cl(now, -7, 7); J.baseX = mx; } const dv = now - J.base; if (armsDown && Math.abs(dv) < 5.5) { const a = 1 - Math.exp(-dt / 2.5); J.base += dv * a; J.baseX += (mx - J.baseX) * a; } const mv = (mx - J.baseX) / u, ln = sm('ln', dv / 20, 0); J.lean = ln[0] * 20; const thr = hips ? 11 : 9.5, side = Math.sign(J.lean), leans = Math.abs(J.lean) > thr && side * ts > 2.5 + J.base * side * .5 && (hips || mv * side > .10); sp = Math.max(sp, ln[2] * 1.4); J.speed = sp;
    /* what stands there now */
    const low = s => C[s] === 'REST' || C[s] === '' && raw[s].ua < 62 && raw[s].wy < .1 || C[s] === '' && !raw[s].e; let id = SIG[C[0] + ',' + C[1]] || ''; if (id && MOVES[id].kind === 'up' && 0) id = ''; if (!id) { if (C[0] === 'UP' && low(1)) id = 'upL'; else if (C[1] === 'UP' && low(0)) id = 'upR'; else if (leans && low(0) && low(1)) id = side < 0 ? 'leanL' : 'leanR'; }
    /* any pose of his own: something of him is clearly away from standing */ const away = Math.max(...raw.map(r => r.e && r.h ? cl((r.ua - 48) / 30, 0, 1.5) + cl((r.wy + .55) / .6, 0, 1) * .8 : r.e ? cl((r.ua - 60) / 30, 0, 1.2) : 0), Math.abs(J.lean) / thr); J.size = away; if (!id && away > 1) id = 'free';
    if (id !== J.id) { if (id === cand) candN++; else { cand = id; candT = t; candN = 1; } if (candN >= 2 && (t - candT > .05 || gap > .12)) { J.id = id; J.since = candT; if (fired && id !== fired) { J.held = ''; fired = ''; } } } else { cand = id; }
    still = sp < CALM ? still + dt : 0; if (J.id && J.id !== fired && t - J.since >= (J.id === 'free' ? .42 : HOLD) && still >= (J.id === 'free' ? .34 : .17)) { fired = J.held = J.id; J.heldAt = t; return J.id; }
    return ''; };
  /* which moves fit into his picture where he stands now */
  J.room = (k, A) => { if (!k || !J.here) return J.fits; const u = J.u / A, l = 1 - k[11].x, r = 1 - k[12].x, side = Math.min(l, 1 - r) / u; J.side = side; J.fits = { in: true, up: true, elbow: side > .98, out: side > 1.5 }; return J.fits; };
  return J;
}
/* does what was seen count for what was asked? */
export const same = (ask, saw) => ask === 'star' ? !!saw : ask === saw;
