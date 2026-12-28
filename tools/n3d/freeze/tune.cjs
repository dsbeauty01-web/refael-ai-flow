// Offline measure of the freeze judge (public/n3d/live/freeze-judge.js) on this repo's tracked films (tools/n3d/games/lm, MediaPipe points of real dance films).
//   node tools/n3d/freeze/tune.cjs [fps=18]      prints, per film and view, the judge's energy (shoulder widths a second): median, 90%, highest
// "hold" rows = the seconds of the film where the dancer holds the shape (the same windows the pretend players use).
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '../games/lm'), FPS = +(process.argv[2] || 18);
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '../../../public/n3d/live/freeze-judge.js'), 'utf8'), J = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  const HW = { star: [1.5, 3.7], bear: [1.5, 3.7], frog: [1.25, 3.15], flamingo: [1.5, 3.7] }, rows = [];
  const pct = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : NaN;
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort()) {
    const d = JSON.parse(fs.readFileSync(path.join(DIR, f))), name = f.slice(0, -5), [film, view] = name.split('-'), F = d.f.slice(); for (let i = 0; i < F.length; i++) if (!F[i]) F[i] = F[i - 1] || F.find(Boolean);
    const N = F.length, ix = {}; d.pts.forEach((j, i) => ix[j] = i * 3); const tri = (i, a, b) => { const n = b - a, m = 2 * n; i = ((i % m) + m) % m; return a + (i < n ? i : m - i); };
    const get = (t, a = 0, b = N - 1) => { const x = t * d.fps, i0 = tri(Math.floor(x), a, b), i1 = tri(Math.floor(x) + 1, a, b), k = x - Math.floor(x), P = new Array(33).fill(null).map(() => ({ x: 0, y: 0, visibility: 0 })); for (const j of d.pts) { const q = ix[j]; P[j] = { x: (F[i0][q] * (1 - k) + F[i1][q] * k) / 1e4, y: (F[i0][q + 1] * (1 - k) + F[i1][q + 1] * k) / 1e4, visibility: Math.min(F[i0][q + 2], F[i1][q + 2]) / 100 }; } P[2] = P[5] = P[0]; return P; };
    const run = (a, b, secs) => { const jd = J.makeJudge(), E = []; let used = 0; for (let t = 0; t < secs; t += 1 / FPS) { if (jd.update(J.body(get(t, a, b), d.w / d.h), t) && t > .6) { E.push(jd.st.energy); used = Math.max(used, jd.st.n); } } return { p50: pct(E, .5), p90: pct(E, .9), max: pct(E, 1), n: used }; };
    const all = run(0, N - 1, 12); rows.push([film, view, 'whole film', all]);
    if (HW[film]) rows.push([film, view, 'hold', run(Math.round(HW[film][0] * d.fps), Math.round(HW[film][1] * d.fps), 10)]);
  }
  console.log(`fps ${FPS}   energy in shoulder widths a second`); console.log('film      view   what        median   90%   highest  points');
  for (const [f, v, w, r] of rows.sort((a, b) => (a[2] + a[0] + a[1]).localeCompare(b[2] + b[0] + b[1]))) console.log(f.padEnd(9), v.padEnd(6), w.padEnd(11), r.p50.toFixed(2).padStart(6), r.p90.toFixed(2).padStart(6), r.max.toFixed(2).padStart(7), String(r.n).padStart(5));
})();
