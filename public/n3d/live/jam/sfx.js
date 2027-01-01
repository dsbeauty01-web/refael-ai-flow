/* THE SMALL SOUNDS OF THE JAM, made from numbers (lane n75). All in G, so a lantern, a joint or a star is always a note of the song. sfx(name, rate) -> Float32Array. The page and the film tool use the same function. */
const TAU = Math.PI * 2, S = Math.sin, E = Math.exp, PENT = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91, 93, 95], hz = n => 440 * Math.pow(2, (n - 69) / 12);
export const NAMES = ['lan0', 'lan1', 'lan2', 'lan3', 'lan4', 'lan5', 'lan6', 'lan7', 'lan8', 'dim', 'slide', 'pop', 'crack', 'shatter', 'gather', 'orb', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'jump', 'catch', 'ladder', 'land', 'hit', 'star0', 'star1', 'star2', 'card', 'tap'];
export function sfx(n, SR = 24000) {
  let s = 777; const nz = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1, mk = (d, f) => { const N = Math.floor(d * SR), a = new Float32Array(N); for (let i = 0; i < N; i++) { const t = i / SR; a[i] = f(t) * Math.min(1, (d - t) * 60); } return a; }, i = +(/\d+$/.exec(n) || [0])[0];
  const kal = (f, t, k = 4) => (S(TAU * f * t) * E(-t * k) + .25 * S(TAU * f * 2 * t) * E(-t * k * 1.6) + .14 * S(TAU * f * 5.4 * t) * E(-t * 24)) * Math.min(1, t * 400);
  if (/^lan/.test(n)) { let y = 0; return mk(1.3, t => { y += (nz() - y) * .12; return kal(hz(PENT[i]), t, 3.4) * .34 + y * E(-t * 9) * .30 * Math.min(1, t * 30); }); }   /* a lamp takes fire: a note and a soft breath */
  if (n === 'dim') return mk(.3, t => S(TAU * (hz(67) * E(-t * .5)) * t) * E(-t * 13) * .30);
  if (n === 'slide') { let y = 0, z = 0; return mk(.9, t => { const k = .10 + .28 * S(Math.PI * Math.min(1, t / .8)); y += (nz() - y) * k; z += (y - z) * .05; return (y - z) * S(Math.PI * Math.min(1, t / .85)) ** 1.5 * .8; }); }
  if (n === 'pop') return mk(.16, t => S(TAU * (420 + 900 * t * 6) * t) * E(-t * 26) * .5);
  if (n === 'crack') { let lp = 0; return mk(.34, t => { const x = nz(); lp += .35 * (x - lp); let v = 0; for (const [o, g] of [[0, 1], [.07, .6], [.12, .8], [.21, .5]]) if (t > o) v += (x - lp) * E(-(t - o) * 60) * g; return v * .55 + S(TAU * 2600 * t) * E(-t * 30) * .12; }); }
  if (n === 'shatter') { let lp = 0; return mk(1.6, t => { const x = nz(); lp += .4 * (x - lp); let v = (x - lp) * E(-t * 16) * .42; for (let k = 0; k < 14; k++) { const o = k * .045 + .01 * (k % 3); if (t > o) v += kal(hz(PENT[(k * 5) % 13] + 12), t - o, 7) * .085; } return v; }); }   /* ice that becomes light: glass first, then warm bells */
  if (n === 'gather') return mk(1.7, t => { let v = 0; for (let k = 0; k < 12; k++) { const o = k * .125; if (t > o) v += kal(hz(PENT[k]), t - o, 6) * .13; } return v; });
  if (n === 'orb') return mk(1.2, t => (kal(hz(79), t, 3) + kal(hz(83), Math.max(0, t - .05), 3) + kal(hz(86), Math.max(0, t - .10), 3)) * .20);
  if (/^n\d/.test(n)) return mk(.7, t => kal(hz([67, 71, 74, 79, 83, 86, 91, 95][i]), t, 6) * .36);
  if (n === 'jump') { let y = 0; return mk(.5, t => { y += (nz() - y) * (.08 + .5 * t); return y * S(Math.PI * Math.min(1, t / .45)) * .42 + S(TAU * (500 + 900 * t) * t) * E(-t * 7) * .10; }); }
  if (n === 'catch') return mk(.9, t => (kal(hz(74), t, 5) + kal(hz(79), t, 5) * .8 + S(TAU * (70 * t + 5 * (1 - E(-t * 30)))) * E(-t * 12)) * .32);
  if (n === 'ladder') { let y = 0; return mk(.8, t => { y += (nz() - y) * .3; let v = 0; for (let k = 0; k < 6; k++) { const o = k * .085; if (t > o) v += (S(TAU * (310 + 40 * (k % 3)) * (t - o)) * E(-(t - o) * 42) + y * E(-(t - o) * 60)) * .36; } return v; }); }   /* wooden rungs fall into place */
  if (n === 'land') return mk(.3, t => (S(TAU * (80 * t + 6 * (1 - E(-t * 30)))) * E(-t * 14) + nz() * E(-t * 70) * .3) * .7);
  if (n === 'hit') return mk(1.1, t => { let v = S(TAU * (55 * t + 9 * (1 - E(-t * 24)))) * E(-t * 7) * .85 + nz() * E(-t * 34) * .30; for (const f of [67, 74, 79, 83]) v += kal(hz(f), t, 4) * .12; return v; });
  if (/^star/.test(n)) return mk(1, t => (kal(hz([79, 83, 86][i]), t, 4) + kal(hz([91, 95, 98][i]), t, 6) * .4) * .36);
  if (n === 'card') { let y = 0; return mk(.4, t => { y += (nz() - y) * .2; return y * S(Math.PI * Math.min(1, t / .3)) * .35 + kal(hz(74), t, 9) * .2; }); }
  return mk(.08, t => S(TAU * 900 * t) * E(-t * 55) * .4);
}
