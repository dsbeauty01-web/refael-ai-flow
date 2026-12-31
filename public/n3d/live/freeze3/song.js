/* THE OWNER'S OWN SONG in Freeze (31 Dec 2026, lane n38). song.mp3 is his file animal-freeze-song.mp3 as it is: no remix, no other speed, no other pitch. Only the unused end is left out and the bitrate is 160k.
   Measured on the file (tools/n3d/freeze3/song4.mjs --measure): 128.00 beats a minute from the first to the last bar, a beat every .46875 s, the first one at .156 s, the "one" of every bar at beat 2, 6, 10 ... of the file.
   (The old game counted 129.2: half a beat too early after 20 s, so most of its stops missed the beat. Here every stop stands on the "one" of the bar nearest to his old stop.)
   This file cuts the stops into the music once, sample by sample, before anything plays: so the music can never drift from the plan, and NEXT or AGAIN only jump to another beat.
   At a stop, as in the old game [music-engine.js]: 4 beats before it the music goes down to .62 and five ticks climb; at the stop the music is gone in 3 ms, the ice cracks and the bare beat (kick and wood) goes on; then the music slams back on the beat, exactly where the song would be.
   The lesson before the game is made of two pieces of the same song (plan.json "parts"), laid behind the game. Pure code: the page and the test tool use the same function. */
const P2 = Math.PI * 2, LV = { dip: .62, beat: .92, tick: .9, crack: .6 }, TICKS = [[-4, 1400], [-3, 1570], [-2, 1760], [-1, 1980], [-.5, 2220]];
const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
const tick = (hz, sr) => { const r = rng(1), a = new Float32Array(Math.round(.07 * sr)); for (let i = 0; i < a.length; i++) { const t = i / sr; a[i] = .75 * (Math.sin(P2 * hz * t) * Math.exp(-55 * t) + .5 * Math.sin(P2 * hz * 2.01 * t) * Math.exp(-80 * t) + r() * Math.exp(-900 * t) * .35); } return a; };
const kick = sr => { const a = new Float32Array(Math.round(.2 * sr)); let ph = 0; for (let i = 0; i < a.length; i++) { const t = i / sr; ph += P2 * (110 * Math.exp(-18 * t) + 45) / sr; a[i] = .9 * Math.sin(ph) * Math.exp(-16 * t) * Math.min(1, (a.length - i) / 400); } return a; };
const wood = sr => { const a = new Float32Array(Math.round(.05 * sr)); for (let i = 0; i < a.length; i++) { const t = i / sr; a[i] = .5 * Math.sin(P2 * 1500 * t) * Math.exp(-90 * t); } return a; };
const crack = sr => { const r = rng(7), a = new Float32Array(Math.round(.16 * sr)); let ph = 0, lp = 0; for (let i = 0; i < a.length; i++) { const t = i / sr, n = r(); ph += P2 * (900 + 1700 * Math.exp(-40 * t)) / sr; lp += .35 * (n - lp); a[i] = (.9 * (n - lp) * Math.exp(-50 * t) + .35 * Math.sin(ph) * Math.exp(-45 * t)) * Math.min(1, (a.length - i) / 400); } return a; };
/* all stops of the file, in beats: { cut, end, warn } */
export const stops = p => [{ cut: p.show.cut, end: p.show.quiet, warn: true }, { cut: p.tryy.cut, end: p.tryy.end, warn: true }, ...p.rounds.map((r, i) => ({ cut: r.cut, end: r.end, warn: i !== 5 }))];
/* src: the channels of the file as the browser unpacked them; make(length) gives the empty channels. Gives { off: s the file was moved, n: length } */
export function lay(src, sr, p, make) {
  const B = 60 / p.bpm * sr, n = Math.round(p.len * B), at = b => Math.round(b * B), c0 = src[0]; let i0 = 0; while (i0 < sr * 2 && Math.abs(c0[i0]) < .02) i0++;   /* every browser unpacks an mp3 with a little silence of its own length: the first sound is looked for */
  const sh = Math.round(p.first_s * sr) - i0, out = make(n);
  out.forEach((o, c) => { const s = src[Math.min(c, src.length - 1)], put = (to, from, len) => { const a = Math.max(0, from), d = to + (a - from), m = Math.min(len - (a - from), s.length - a, n - d); if (m > 0) o.set(s.subarray(a, a + m), d); };
    put(0, -sh, at(p.out + 4)); fade(o, at(p.out), at(p.out + 4), 1, 0);
    for (const q of p.parts) { put(at(q.at), at(q.from) - sh, at(q.n)); fade(o, at(q.at), at(q.at) + .004 * sr, 0, 1); fade(o, at(q.at + q.n) - .4 * sr, at(q.at + q.n), 1, 0); }
    const K = kick(sr), W = wood(sr), I = crack(sr), add = (a, i, g) => { for (let k = 0, m = Math.min(a.length, n - i); k < m; k++) o[i + k] += a[k] * g; }, e = Math.round(.003 * sr);
    for (const q of stops(p)) { const a = at(q.cut), b = at(q.end); if (q.warn) { const d = at(q.cut - 4), f = Math.round(.02 * sr); for (let i = d - f; i < a; i++) o[i] *= i < d ? 1 - (1 - LV.dip) * (i - d + f) / f : LV.dip; }
      fade(o, a - e, a, 1, 0); o.fill(0, a, b - e); fade(o, b - e, b, 0, 1);
      if (q.warn) for (const [t, hz] of TICKS) add(tick(hz, sr), at(q.cut + t), LV.tick); add(I, a, LV.crack); for (let k = 0; k < q.end - q.cut; k++) { add(K, at(q.cut + k), LV.beat); add(W, at(q.cut + k + .5), LV.beat); } } });
  return { off: sh / sr, n, out };
}
function fade(o, a, b, u, v) { a = Math.round(a); b = Math.min(o.length, Math.round(b)); for (let i = Math.max(0, a); i < b; i++) o[i] *= u + (v - u) * (i - a) / (b - a); }
