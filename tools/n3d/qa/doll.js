/* The DUMMY for the detection (n9 robots, 28 Dec 2026). A drawn pretend child that the page's REAL body tracker (MediaPipe Pose, the page's own model) can find.
   The robot knows where every joint of the dummy truly is, paints the dummy into a pretend camera picture, and the real tracker looks at that picture.
   So: the tracker, the camera path and every game's judging run for real, and the true pose is known (hit / miss can be counted).
   DOLL.paint(g, w, h, k, o)   k = 33 points like MediaPipe gives them {x, y, visibility} in parts of the picture (x as the camera sees it, not mirrored), or null = empty room
   o = { light: 1 (0.15 = bad light), noise: 0, room: 'day' | 'messy' } */
(() => {
  const D = window.DOLL = {};
  const SKIN = '#f0c3a0', HAIR = '#5a3420', SHIRT = '#7a4fc4', SHIRT2 = '#6540ad', PANTS = '#3a3d46', SHOE = '#f4f0f6';
  function room(g, w, h, o) {
    const wall = g.createLinearGradient(0, 0, 0, h * .7); wall.addColorStop(0, '#d9cfe6'); wall.addColorStop(1, '#c9bcd9'); g.fillStyle = wall; g.fillRect(0, 0, w, h * .7);
    const fl = g.createLinearGradient(0, h * .7, 0, h); fl.addColorStop(0, '#b98d5e'); fl.addColorStop(1, '#96704a'); g.fillStyle = fl; g.fillRect(0, h * .7, w, h * .3);
    g.fillStyle = '#ffffff66'; g.fillRect(w * .06, h * .08, w * .2, h * .2); g.fillStyle = '#8fa9c9'; g.fillRect(w * .075, h * .09, w * .17, h * .18);
    if (o.room === 'messy') { g.fillStyle = '#7b5a3a'; g.fillRect(w * .7, h * .42, w * .3, h * .3); g.fillStyle = '#c94f4f'; g.fillRect(w * .74, h * .36, w * .1, h * .07); g.fillStyle = '#4f8fc9'; g.beginPath(); g.arc(w * .2, h * .86, w * .06, 0, 7); g.fill(); g.fillStyle = '#e0b040'; g.fillRect(w * .82, h * .78, w * .12, h * .05); }
  }
  const limb = (g, pts, width, col) => { g.strokeStyle = col; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); };
  D.paint = (g, w, h, k, o = {}) => {
    g.save(); g.filter = 'none'; room(g, w, h, o);
    if (k) { const P = i => [k[i].x * w, k[i].y * h], sw = Math.max(6, Math.hypot(P(11)[0] - P(12)[0], P(11)[1] - P(12)[1])), mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const sh = mid(P(11), P(12)), hp = mid(P(23), P(24)), nose = P(0), head = sw * .46;
      /* legs, shoes */
      for (const [a, b, c] of [[23, 25, 27], [24, 26, 28]]) { limb(g, [mid(P(a), hp, .15), P(b), P(c)], sw * .36, PANTS); const an = P(c), dir = P(c)[0] < hp[0] ? -1 : 1; g.fillStyle = SHOE; g.beginPath(); g.ellipse(an[0] + dir * sw * .1, an[1] + sw * .1, sw * .26, sw * .13, 0, 0, 7); g.fill(); }
      /* torso */
      g.fillStyle = SHIRT; g.beginPath(); const a = P(11), b = P(12), c = P(24), d = P(23), ex = (p, q, t) => [p[0] + (p[0] - q[0]) * t, p[1] + (p[1] - q[1]) * t], A = ex(a, b, .12), B = ex(b, a, .12), C = ex(c, d, .2), Dd = ex(d, c, .2);
      g.moveTo(A[0], A[1] - sw * .1); g.lineTo(B[0], B[1] - sw * .1); g.lineTo(C[0], C[1] + sw * .08); g.lineTo(Dd[0], Dd[1] + sw * .08); g.closePath(); g.fill(); g.lineJoin = 'round'; g.lineWidth = sw * .2; g.strokeStyle = SHIRT; g.stroke();
      /* neck */
      limb(g, [sh, mid(sh, nose, .7)], sw * .2, SKIN);
      /* arms: sleeve to the middle of the forearm, bare wrist, and a real hand (n14, 29 Dec 2026: it was a short stub with a ball on it, .33 of a shoulder width long, in a sleeve of the same width.
         Now palm, four fingers and a thumb, .44 long like a child's hand). It points where the finger point is, so a wrist that bends shows. */
      for (const [s, e, wr] of [[11, 13, 15], [12, 14, 16]]) { const W = P(wr), E = P(e), fi = wr === 15 ? 19 : 20, F = k[fi] && k[fi].visibility > .3 && (Math.abs(k[fi].x - k[wr].x) + Math.abs(k[fi].y - k[wr].y)) > 1e-4 ? P(fi) : null, T = F || [W[0] + (W[0] - E[0]), W[1] + (W[1] - E[1])], l = Math.hypot(T[0] - W[0], T[1] - W[1]) || 1, ux = (T[0] - W[0]) / l, uy = (T[1] - W[1]) / l, at = (a, b) => [W[0] + (ux * a - uy * b) * sw, W[1] + (uy * a + ux * b) * sw];
        limb(g, [mid(E, W, .3), W], sw * .17, SKIN); limb(g, [P(s), E, mid(E, W, .45)], sw * .27, SHIRT2);
        const up = ux * ((wr === 15 ? 1 : -1)) >= 0 ? -1 : 1, th = (wr === 15 ? 1 : -1) * (Math.abs(ux) > Math.abs(uy) ? up * -1 : 1);   /* the thumb: up when the arm is out, to the body when it hangs */
        g.fillStyle = SKIN; g.beginPath(); g.moveTo(...at(-.02, -.08)); g.lineTo(...at(.10, -.115)); g.lineTo(...at(.23, -.11)); g.lineTo(...at(.23, .11)); g.lineTo(...at(.10, .115)); g.lineTo(...at(-.02, .08)); g.closePath(); g.fill();
        for (const [b, L] of [[-.085, .38], [-.03, .43], [.03, .42], [.085, .36]]) limb(g, [at(.18, b), at(L, b * 1.15)], sw * .058, SKIN);
        limb(g, [at(.05, .07 * th), at(.17, .19 * th)], sw * .065, SKIN); g.strokeStyle = '#d9a37f'; g.lineWidth = Math.max(.6, sw * .012); for (const b of [-.06, 0, .06]) { g.beginPath(); g.moveTo(...at(.24, b)); g.lineTo(...at(.38, b * 1.15)); g.stroke(); } }
      /* head: hair behind, face, ears, eyes, brows, nose, mouth */
      const hx = nose[0], hy = nose[1] - head * .12, tilt = Math.atan2(P(7)[1] - P(8)[1], P(7)[0] - P(8)[0]) || 0;
      g.save(); g.translate(hx, hy); g.rotate(Math.abs(tilt) < 1 ? tilt : 0);
      g.fillStyle = HAIR; g.beginPath(); g.ellipse(0, -head * .18, head * 1.02, head * 1.12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-head * .8, head * .35, head * .3, head * .75, 0, 0, 7); g.ellipse(head * .8, head * .35, head * .3, head * .75, 0, 0, 7); g.fill();
      g.fillStyle = SKIN; g.beginPath(); g.ellipse(0, 0, head * .82, head, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-head * .84, head * .05, head * .12, head * .2, 0, 0, 7); g.ellipse(head * .84, head * .05, head * .12, head * .2, 0, 0, 7); g.fill();
      g.fillStyle = HAIR; g.beginPath(); g.ellipse(0, -head * .72, head * .86, head * .42, 0, Math.PI, 0); g.fill();
      for (const sx of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx * head * .34, -head * .12, head * .17, head * .12, 0, 0, 7); g.fill(); g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(sx * head * .34, -head * .12, head * .085, 0, 7); g.fill(); g.strokeStyle = HAIR; g.lineWidth = Math.max(1, head * .06); g.beginPath(); g.moveTo(sx * head * .16, -head * .34); g.lineTo(sx * head * .52, -head * .36); g.stroke(); }
      g.strokeStyle = '#c99672'; g.lineWidth = Math.max(1, head * .06); g.beginPath(); g.moveTo(0, -head * .02); g.lineTo(-head * .07, head * .2); g.lineTo(head * .05, head * .22); g.stroke();
      g.strokeStyle = '#a8423f'; g.lineWidth = Math.max(1.2, head * .09); g.beginPath(); g.arc(0, head * .32, head * .3, .12 * Math.PI, .88 * Math.PI); g.stroke(); g.restore();
    }
    const L = o.light === undefined ? 1 : o.light; if (L < 1) { g.fillStyle = `rgba(4,4,14,${1 - L})`; g.fillRect(0, 0, w, h); }
    if (o.noise) { const im = g.getImageData(0, 0, w, h), d = im.data, n = o.noise * 255; for (let i = 0; i < d.length; i += 4) { const r = (Math.random() - .5) * n; d[i] += r; d[i + 1] += r; d[i + 2] += r; } g.putImageData(im, 0, 0); }
    if (o.label) { g.fillStyle = '#0009'; g.fillRect(0, 0, w, 18); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(o.label, 5, 13); }
    g.restore();
  };
})();
