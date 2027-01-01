/* n53 SKELETON of a shared cue add-on (not on any page of the repo; tools/n3d/cues5/skeleton/try.sh puts it into a COPY of the site as live/mods/cueslab.js).
   It shows only the plumbing that was tested: its own full-screen canvas, the wanted joint on HER (bone -> CSS pixels) and on HIM (body point -> CSS pixels), and how close he is, read from the game without changing it.
   Wave 3: API.game.S (= window.W3), API.game.EY, API.game.SH. Freeze 3: window.FZ. Other pages: his left wrist and her right hand, closeness 0. Debug: window.CUESLAB. */
export async function make(API) {
  const cv = document.createElement('canvas'); cv.id = 'c5c'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'; document.body.append(cv);
  const g = cv.getContext('2d'), v = new API.T.Vector3(), D = window.CUESLAB = { n: 0, her: null, his: null, close: 0, want: null, hz: 0 };
  const HER = [['RightHand', 'RightForeArm', 'RightArm'], ['LeftHand', 'LeftForeArm', 'LeftArm']], HIS = [[15, 13, 11], [16, 14, 12]];   /* side 1 = his right arm = right of the screen = her left arm */
  const her = bone => { const vp = window.__vp || { w: innerWidth, h: innerHeight }, b = API.B[bone]; if (!b) return null; b.getWorldPosition(v).project(API.cam); return [(v.x + 1) / 2 * vp.w, (1 - v.y) / 2 * vp.h]; };
  const his = i => { const k = API.pl.pts, vid = API.vid, G = API.game; if (G && G.SH && G.SH.his) return G.SH.his(i); if (!k || !k[i] || !vid || !API.pl.seen) return null; const y2 = API.$('yc2'), c2 = y2 && y2.style.display !== 'none' ? y2 : API.$('yc'), q = c2 && c2.getContext('2d'), c = q && q.__cam, m = q && q.__m || { x: 0, y: 0, k: 1 }; if (!c) return null;
    const r = c2.getBoundingClientRect(); return [r.left + (c.w - (k[i].x * vid.videoWidth - c.sx) / c.Wp * c.w + m.x) * m.k / c2.width * r.width, r.top + ((k[i].y * vid.videoHeight - c.sy) / c.Hp * c.h + m.y) * m.k / c2.height * r.height]; };
  /* what is wanted now: { j: 0 wrist | 1 elbow | 2 shoulder, side, mine: his turn, close: 0..1 } or null */
  const want = () => { const G = API.game, W = G && G.S && G.EY ? G.S : null; if (W && W.on && W.j != null && W.j < 3 && !W.duo) return { j: W.j, side: W.first, mine: !!W.copy, close: Math.min(1, Math.max(0, (G.EY.m && G.EY.m.a) || 0)) }; if (W) return null; return { j: 0, side: 0, mine: true, close: 0 }; };
  /* results a second of the tracker, counted by the add-on itself on the game clock (pl.pts is a new array for every result) */
  let lastK = null; const T = []; const rate = () => { const k = API.pl.pts, t = API.clock; if (k && k !== lastK) { lastK = k; T.push(t); } while (T.length && T[0] < t - 3) T.shift(); return T.length / 3; };
  const ring = (p, r, col, w) => { if (!p) return; g.strokeStyle = '#34205f'; g.lineWidth = w + 3; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  return { after() { const W = innerWidth, H = innerHeight, k = Math.min(1.5, devicePixelRatio || 1); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      D.n++; D.hz = rate(); const w = D.want = want(); if (!w) { D.her = D.his = null; return; } D.close = w.close; D.her = her(HER[w.side][w.j]); D.his = his(HIS[w.side][w.j]);
      ring(D.her, 26, '#ffffff', 3); ring(D.his, 14 + 14 * w.close, w.mine ? '#5dff9a' : '#ffffff', 3 + 3 * w.close); } };
}
