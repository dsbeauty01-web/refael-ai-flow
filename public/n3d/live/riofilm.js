/* RIO AT REST, WAITING, LISTENING, TALKING (31 Dec 2026, lane n39). Real pieces of the owner's Kling films (rio/rest.bin, made by tools/n3d/riofilm/packrest.py: about two minutes, 109 numbers a row like moves.bin), one after the other:
   weight from foot to foot, soft knees, a heel that lifts, small steps, floating arms, open hands, shoulders and head that answer late. Nothing loops: a piece comes back a minute later at the earliest; the next one is the piece that goes on best from where he stands
   and the join is the soft one of mods/rio.js (his speed goes on, a foot that has to move takes a small step).
   makeFilm(RIO, base) -> { ready, row(r, clk, mood) } mood = 'rest' | 'talk'. Debug: window.RIO.film. */
export function makeFilm(RIO, clock) {
  const NC = 109, F = RIO.film = { ready: false, i: -1, t: 0, used: [], log: [], hops: 0 }; let M = null, D = null, seed = (Date.now() % 9973) + 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  F.load = Promise.all(['.json', '.bin'].map(x => fetch(new URL('./rio/rest' + x, import.meta.url)).then(r => { if (!r.ok) throw Error('rest' + x + ' ' + r.status); return x === '.bin' ? r.arrayBuffer() : r.json(); }))).then(([m, b]) => { M = F.meta = m; D = new Int16Array(b); F.used = m.chunks.map(() => -999); F.ready = true; });
  /* one row between two pictures of the film: a smooth curve through four of them */
  const read = F.read = (c, f, o) => { const C = M.clips[c], N = C.len; f = Math.max(0, Math.min(N - 1.001, f)); const i = Math.floor(f), k = f - i, w = j => C.o + Math.max(0, Math.min(N - 1, j)) * NC, a = w(i - 1), b = w(i), e = w(i + 1), d = w(i + 2), k2 = k * k, k3 = k2 * k, A = -.5 * k3 + k2 - .5 * k, B = 1.5 * k3 - 2.5 * k2 + 1, E = -1.5 * k3 + 2 * k2 + .5 * k, G = .5 * k3 - .5 * k2;
    for (let j = 0; j < 20; j++) { const J = j * 4; let da = 0, de = 0, dd = 0; for (let x = 0; x < 4; x++) { const y = D[b + J + x]; da += D[a + J + x] * y; de += D[e + J + x] * y; dd += D[d + J + x] * y; } da = da < 0 ? -A : A; de = de < 0 ? -E : E; dd = dd < 0 ? -G : G; let l = 0; for (let x = 0; x < 4; x++) { const v = D[a + J + x] * da + D[b + J + x] * B + D[e + J + x] * de + D[d + J + x] * dd; o[J + x] = v; l += v * v; } l = 1 / Math.sqrt(l); for (let x = 0; x < 4; x++) o[J + x] *= l; }
    for (let j = 80; j < NC; j++) o[j] = (D[a + j] * A + D[b + j] * B + D[e + j] * E + D[d + j] * G) / 16000; return o; };
  function pick(mood, t) { let best = -1, bs = 1e9; M.chunks.forEach((c, i) => { const ago = t - F.used[i], h = F.i < 0 ? 0 : M.hop[F.i][i]; let s = h + rnd() * 5 + (c.kind === mood ? 0 : mood === 'talk' ? 9 : 22) - Math.min(16, ago / 14);   /* a piece that has not been seen for long comes first; he explains with his hands only when he talks */ if (ago < 62) s += 200 + (60 - ago) * 4; if (s < bs) { bs = s; best = i; } }); return best; }
  F.row = (r, t, mood = 'rest', speed = 1) => { if (!F.ready) { r.set(RIO.api.STAND); return r; } const dt = Math.max(0, Math.min(.1, t - (F.last ?? t))); F.gap = t - (F.last ?? t); F.last = t; let c = M.chunks[F.i];
    if (!c || F.gap > 1.5) { F.i = pick(mood, t); c = M.chunks[F.i]; F.f = c.a; F.used[F.i] = t; F.log.push([+t.toFixed(1), F.i, 'new']); }
    F.f += dt * M.clips[c.c].rate * speed; if (F.f >= c.b) { const n = pick(mood, t), d = M.chunks[n], on = d.c === c.c && d.a === c.b; F.log.push([+t.toFixed(1), n, on ? 'goes on' : 'hop ' + M.hop[F.i][n]]); if (F.log.length > 200) F.log.shift(); if (!on) { F.hops++; F.f = d.a; if (RIO.soft) RIO.soft(.75); } F.i = n; F.used[n] = t; c = d; }
    return read(c.c, F.f, r); };
  return F;
}
