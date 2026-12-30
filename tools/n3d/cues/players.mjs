/* Pretend children for the try judge: REAL tracked films of a standing person (real shake, real sway; games/lm) with a known move laid on top, so the truth of every tenth of a second is known.
   child(spec) -> { A, at(t) -> { k: points or null, truth: { lift 0..1, try: number or -1, kind } }, tries: [[t0, t1], ...], sees }.  All sizes in shoulder widths. Seeded: the same spec gives the same child. */
import { film } from './noise.mjs';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const ARM = [[11, 13, 15, 19], [12, 14, 16, 20]], FILL = { 17: 15, 21: 15, 18: 16, 22: 16, 29: 27, 31: 27, 30: 28, 32: 28 };
/* as far as she shows it */ export const FULL = { knees: .22, hips: .10, ribs: .09, shoulders: .13, head: .07, shoulder: .14 };
export function child(o) {
  o = { part: 'wrist', side: 1, view: 'mid', base: 'bear', win: [1.5, 3.7], amp: 1, dur: 1.0, every: 1.9, from: 5, first: .8, turn: 11, watch: 4, turns: 3, noise: 1, seed: 7, ...o }; let sd = o.seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const g = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
  const F = film(`${o.base}-${o.view}`), W = o.win || [], NF = film(`${o.shake || o.base}-${o.view}`), A = F.A, asks = [], tries = [];
  for (let n = 0; n < o.turns; n++) { const t0 = 3 + n * (o.watch + o.turn) + o.watch; asks.push([t0, t0 + o.turn]); if (o.kind) continue; if (o.beat) { for (let t = Math.ceil((t0 + o.first) / o.beat) * o.beat; t + o.beat < t0 + o.turn - .3; t += o.beat) tries.push([t, t + o.beat * .98]); continue; } for (let t = t0 + (o.late || o.first); t + o.dur < t0 + o.turn - .3; t += o.every * (.9 + .2 * rnd())) tries.push([t, t + o.dur * (.85 + .3 * rnd())]); }
  const lift = t => { for (let i = 0; i < tries.length; i++) { const [a, b] = tries[i]; if (t >= a && t < b) { const u = (t - a) / (b - a); return [Math.pow(Math.sin(Math.PI * u), 1.2) * o.amp, i]; } } return [0, -1]; };
  /* the arm's own shake: what is left of the film's arm after a slow average */
  const shake = (j, t) => { const p = q => NF.get(q, ...(W.length ? W : [])), a = p(t)[j]; let x = 0, y = 0; for (let i = -4; i <= 4; i++) { const b = p(t + i * .06)[j]; x += b.x / 9; y += b.y / 9; } return [a.x - x, a.y - y]; };
  return { A, o, asks, tries, at(t) {
    const [l, i] = lift(t), asked = asks.find(q => t >= q[0] && t < q[1]); let k = F.get(t * (o.speed || 1), ...W); const sw = Math.hypot((k[11].x - k[12].x) * A, k[11].y - k[12].y), up = (js, d) => { for (const j of js) k[j] = { ...k[j], y: k[j].y - d * sw }; }, side = (js, d) => { for (const j of js) k[j] = { ...k[j], x: k[j].x - d * sw / A }; };
    if (o.gone && o.gone.some(q => t >= q[0] && t < q[1])) return { k: null, truth: { lift: 0, i: -1, gone: true, asked: !!asked } };
    const armOf = (s, angs) => { const J = ARM[s], g1 = s ? 1 : -1, L = [.72, .66, .36]; let x = (1 - k[J[0]].x) * A, y = -k[J[0]].y; angs.forEach((a, q) => { x += g1 * Math.cos(a) * L[q] * sw; y += Math.sin(a) * L[q] * sw; const n = shake(J[q + 1], t); k[J[q + 1]] = { x: 1 - x / A + n[0] * o.noise, y: -y + n[1] * o.noise, z: 0, visibility: .92 }; }); };
    const wavey = /^(wrist|elbow|shoulder|arm|arms)$/.test(o.part), v = o.wrong ? 0 : l, w = o.wrong ? l : 0, rest = [-.15 - .1 * o.droop | 0 || -.12, -.16, -.30];
    if (wavey) { const s = o.side, us = o.part === 'arms' ? [0, 1] : [s]; for (const q of us) { let a = o.hang ? [-1.35, -1.4, -1.45] : rest.slice(); if (o.part === 'wrist') a[2] += 1.32 * v; else if (o.part === 'elbow') a = [-.44 + .82 * v, -1.30 - .16 * v, -1.50]; else if (/^arm/.test(o.part)) { const u = v > 0 ? (t - tries[i][0]) / (tries[i][1] - tries[i][0]) : 0, bump = c => o.amp * Math.max(0, Math.cos(cl((u - c) * 2.2, -1, 1) * Math.PI / 2)) ** 2 * (v > 0 ? 1 : 0); a[2] += .7 * bump(.2); a[1] += .45 * bump(.35); a[0] += .40 * bump(.55); } armOf(q, a); } if (o.part === 'shoulder') { up([ARM[s][0]], FULL.shoulder * v); }
      if (o.wrong) armOf(1 - s, [-.2 + .5 * w, .2 + 1.0 * w, .4 + .6 * w]); }
    else if (v) { const d = v * (FULL[o.part] || .2); if (o.part === 'knees' || o.part === 'all') { up([0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24], -d); up([25, 26], -d * .5); } else if (o.part === 'hips') up([0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24], d); else if (o.part === 'ribs') up([0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20], d); else if (o.part === 'shoulders') up([11, 12, 13, 14, 15, 16, 19, 20], d); else if (o.part === 'head') up([0], d); }
    if (o.wrong && !wavey) armOf(1, [.3 + .5 * w, .9 + .8 * w, 1.1]);
    if (o.scratch && asked) { const s = o.side ?? 1, J = ARM[s], q = Math.sin(t * 11) * .05; for (let n = 1; n < 4; n++) { const T = [k[0].x - (s ? .18 : -.18) * sw / A + q * sw, k[0].y - .1 * sw + q * sw], r = [0, .5, 1, 1.12][n]; k[J[n]] = { x: k[J[0]].x + (T[0] - k[J[0]].x) * r - (n === 1 ? (s ? .35 : -.35) * sw / A : 0), y: k[J[0]].y + (T[1] - k[J[0]].y) * r + (n === 1 ? .1 * sw : 0), z: 0, visibility: .9 }; } }
    if (o.walk && asked) { const u = ((t - asked[0]) % 7), x = (u < 3.5 ? u / 3.5 : 2 - u / 3.5) * o.walk - o.walk / 2, st = Math.sin(t * 7); side(Object.keys(k).map(Number), x); up([25, 27, 29, 31], .12 * Math.max(0, st)); up([26, 28, 30, 32], .12 * Math.max(0, -st)); up([0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24], .03 * Math.abs(st)); side([13, 15, 19], .12 * st); side([14, 16, 20], .12 * st); }
    if (o.loose) for (const j of [11, 12, 13, 14, 23, 24, 25, 26]) k[j] = { ...k[j], x: k[j].x + g() * o.loose * sw / A, y: k[j].y + g() * o.loose * sw, visibility: k[j].visibility - .25 * rnd() };
    if (o.jit) k = k.map(p => ({ ...p, x: p.x + g() * o.jit * sw / A, y: p.y + g() * o.jit * sw }));
    if (o.zoom) k = k.map(p => ({ ...p, x: .5 + (p.x - .5) * o.zoom, y: .5 + (p.y - .5) * o.zoom }));
    if (o.sit) for (const j of [23, 24, 25, 26, 27, 28, 29, 30, 31, 32]) k[j] = { ...k[j], visibility: .1 };
    for (const j in FILL) if (o.part !== 'wrist') k[j] = { ...k[FILL[j]] };
    if (o.two && Math.floor(t / 2.7) % 3 === 2) k = k.map(p => ({ ...p, x: p.x * .8 + .32, y: .3 + p.y * .7 }));   /* the tracker takes the other person now and then */
    if (o.drop && rnd() < o.drop) k = null; return { k, truth: { lift: l, i: o.wrong ? -1 : i, asked: !!asked, wrong: o.wrong && l > .1 } }; } };
}
