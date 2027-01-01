/* Page side of the COOL tests (lane n54, 1 Jan 2027): pretend children for the three small games, through the page's REAL camera path (__n.fake), drawn into the pretend camera picture.
   QA.coolKid({ game: 'boom' | 'robot' | 'mirror', kind: 'good' | 'wild' | 'shy' | 'small' | 'still' | 'nobody' | 'finger', fps })
   good = plays as asked · wild = both arms fly and the body bounces all the time, no rule followed · shy = small slow moves, late · small = a small child far from the camera (shoulders 5 % of the picture height), plays as asked
   still = stands and sways a little · nobody = an empty room · finger = no camera, a finger on the screen plays.
   The children read only what a child can see or hear: the game's phase, the lit part, her shape, the moment of the 4 (the ring shows it). */
(() => {
  const clock = () => __n.now, mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const REST = [.15, -1.5], SPOT = { up: [.1, 1.5], out: [1.5, 0], down: [.15, -1.5], corner: [.85, .85] }, SHY = { up: [.25, 1.15], out: [1.15, -.1], down: [.15, -1.5], corner: [.72, .6] };
  QA.coolKid = o => {
    const kind = o.kind, game = o.game, small = kind === 'small', shy = kind === 'shy', wild = kind === 'wild', vw = 640, vh = 480, A = vw / vh, sw = small ? .05 : .12, y0 = small ? .5 : .42, nz = small ? .0022 : .003;
    let seed = 11, lastT = -9, last = null; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - .5);
    if (kind === 'finger') { let f = [0, -.6], tgt = [0, -.6], mode = ''; const t0 = QA.tick;
      QA.tick = dt => { const t = clock(), B = window.COOLBOOM, R = window.COOLROBOT, M = window.COOLMIRROR; tgt = [0, -.6];
        if (game === 'boom' && B && B.phase) { const u = t % 1.5; tgt = u < .75 ? [.7, .5] : [-.6, -.3]; if (B.phase === 'drum' && B.click) { const d = t - B.click; tgt = d > -.12 && d < .7 ? [.7, .5] : [-.6, -.3]; } const k = Math.min(1, dt * 40); f = [mix(f[0], tgt[0], k), mix(f[1], tgt[1], k)]; }
        else if (game === 'robot' && R && R.part) { const s = R.part === 'A' ? .5 : -.5; if (t % 1.8 < 1) f = [s + .3 * Math.sin(t * 9), .2 * Math.cos(t * 9)]; }   /* wiggles on that side, then holds still */
        else if (game === 'robot' && R && R.phase === 'dance') { const u = t % 1.6; tgt = u < .8 ? [.6, .5] : [.3, -.3]; const k = Math.min(1, dt * 40); f = [mix(f[0], tgt[0], k), mix(f[1], tgt[1], k)]; }
        else if (game === 'mirror' && M) { if (M.phase === 'lead') f = [.6 * Math.sin(t * 3), .5 * Math.cos(t * 2.2)]; else if (M.want) { tgt = { up: [0, .8], out: [.8, 0], down: [0, -.8], corner: [.8, .8] }[M.want[0]]; const k = Math.min(1, dt * 6); f = [mix(f[0], tgt[0], k), mix(f[1], tgt[1], k)]; } }
        dispatchEvent(new PointerEvent('pointermove', { clientX: (f[0] + 1) / 2 * innerWidth, clientY: (1 - f[1]) / 2 * innerHeight })); return t0(dt); };
      return; }
    const video = document.createElement('canvas'); video.width = vw; video.height = vh; for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(video, k, { value: v });
    const H = [REST.slice(), REST.slice()], T = [REST.slice(), REST.slice()], W = [[1, 0], [1, 0]]; let wAt = 0, headX = 0, pt = clock(), hitS = null, wantAt = 0, wantK = '';
    const to = (i, tg, sp, dt) => { const dx = tg[0] - H[i][0], dy = tg[1] - H[i][1], d = Math.hypot(dx, dy), m = sp * dt; if (d <= m) { H[i][0] = tg[0]; H[i][1] = tg[1]; } else { H[i][0] += dx / d * m; H[i][1] += dy / d * m; } };
    function move(t, dt) {
      let sx = Math.sin(t * .7) * .03, sy = 0; headX = 0; const B = window.COOLBOOM, R = window.COOLROBOT, M = window.COOLMIRROR;
      if (kind === 'active' && B && B.freezeCall && t - B.freezeCall > .6 && t - B.freezeCall < 2.4) return [Math.sin(2.3 * B.freezeCall) * .35, 0];   /* the very active child: flails like the wild one, but freezes when she calls it */
      if (wild || kind === 'active') { if (t - wAt > .17) { wAt = t; W[0] = [rnd() * 3, rnd() * 3]; W[1] = [rnd() * 3, rnd() * 3]; } to(0, W[0], 9, dt); to(1, W[1], 9, dt); sx = Math.sin(t * 2.3) * .35; sy = Math.abs(Math.sin(t * 8)) * .16; headX = Math.sin(t * 5) * .2; return [sx, sy]; }
      if (game === 'lab') { const u = t % 10; to(0, u > 6 && u < 8 ? SPOT.up : (t % 1.8) < .8 ? [1.5, .1] : REST, u > 6 && u < 8 ? 7 : (t % 1.8) < .8 ? 14 : 2.6, dt); to(1, u > 6 && u < 8 ? SPOT.up : REST, 7, dt); const j = (t % 5) - 2; sy = j > 0 && j < .4 ? Math.sin(j / .4 * Math.PI) * .6 : 0; return [sx, sy]; }   /* the lab child: hits, both hands high now and then, a jump every 5 s */
      if (kind === 'still') { to(0, REST, 2, dt); to(1, REST, 2, dt); return [sx, sy]; }
      if (game === 'boom') { const ph = B ? B.phase : '', goal = shy ? [.95, -.85] : [1.5, .1], sp = shy ? 2.05 : 14, back = shy ? 1.2 : 2.6; let hit = false;
        if (ph === 'try' || ph === 'free') hit = (t % (shy ? 2.6 : 1.8)) < (shy ? 1.2 : .8); else if (ph === 'photo') hit = (t % 4) < 2.6;   /* hit and hold it */
        else if (ph === 'drum' && B.click) { const d = t - B.click + (shy ? -.12 : 0); hit = d > -(Math.hypot(goal[0] - REST[0], goal[1] - REST[1]) / sp) && d < .7; }
        to(0, hit ? goal : REST, hit ? sp : back, dt); to(1, REST, 2, dt); return [sx, sy]; }
      if (game === 'robot' && R && R.phase === 'dance') { const u = t % 2.2, h = Math.floor(t / 2.2) % 2, goal = u < 1.1 ? (shy ? [.95, -.5] : [1.3, .3]) : [.9, -.6]; to(h, goal, shy ? 4 : 12, dt); to(1 - h, [.9, -.6], 2, dt); return [sx, sy]; }
      if (game === 'robot') { const p = R ? R.part : '', a = shy ? .3 : .6, u = t % 1.9, go = u < .9, up = [.9 + a * .6, .1 + a], lo = [.9, -.3]; to(0, p === 'A' ? (go ? up : H[0]) : (p ? REST : H[0]), shy ? 2.5 : 5, dt); to(1, p === 'B' ? (go ? up : H[1]) : (p ? REST : H[1]), shy ? 2.5 : 5, dt); if (p === 'A' && !go && u > 1.6) to(0, lo, 5, dt); if (p === 'B' && !go && u > 1.6) to(1, lo, 5, dt); headX = p === 'H' ? (shy ? .18 : .3) * (u < .5 ? u / .5 : u < .9 ? 1 : u < 1.4 ? 1 - (u - .9) / .5 : 0) : 0; return [sx, sy]; }   /* moves the lit part, then holds it still */
      if (game === 'mirror') { const S_ = shy ? SHY : SPOT; if (M && M.phase === 'lead') { to(0, [1.1, Math.sin(t * 3) * (shy ? .4 : 1)], 6, dt); to(1, [1.1, -Math.sin(t * 3) * (shy ? .4 : 1)], 6, dt); return [sx, sy]; }
        const w = M && (M.want || (kind === 'faller' ? M.fake : null)), k = w ? w.join() : '';   /* the faller goes into her fake too */ if (k !== wantK) { wantK = k; wantAt = t + (shy ? 1.5 : kind === 'faller' ? .35 : .7); } const go = w && t >= wantAt; to(0, go ? S_[w[0]] : H[0], shy ? 3 : 7, dt); to(1, go ? S_[w[1]] : H[1], shy ? 3 : 7, dt); return [sx, sy]; }
      return [sx, sy];
    }
    const inner = () => { const t = clock(), dt = cl(t - pt, 0, .2); pt = t; const [sx, sy] = move(t, dt), at = (x, y, v = .93) => ({ x: .5 + (x + sx) * sw / A + rnd() * nz, y: y0 - (y + sy) * sw + rnd() * nz, z: 0, visibility: v }), k = Array.from({ length: 33 }, () => at(0, 0));
      const S12 = [-.5, 0], S11 = [.5, 0], w16 = [S12[0] - H[0][0], H[0][1]], w15 = [S11[0] + H[1][0], H[1][1]];   /* as a real camera sees a child who faces it: his right shoulder (12) is on the left of the raw picture */
      k[0] = at(headX, 1.05); k[7] = at(headX + .2, 1.0); k[8] = at(headX - .2, 1.0); k[11] = at(...S11); k[12] = at(...S12); k[14] = at((S12[0] + w16[0]) / 2 - .12, w16[1] / 2 - .22); k[13] = at((S11[0] + w15[0]) / 2 + .12, w15[1] / 2 - .22); k[16] = at(...w16); k[15] = at(...w15);
      const lv = small ? .9 : .9; k[23] = at(-.3, -1.6, lv); k[24] = at(.3, -1.6, lv); k[25] = at(-.3, -2.6, lv); k[26] = at(.3, -2.6, lv); k[27] = at(-.3, -3.6, lv); k[28] = at(.3, -3.6, lv);
      for (const [a, b] of [[17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16], [29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[b] }; return k; };
    const g = video.getContext('2d'), BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
    const paint = () => { const k = last, w = vw, h = vh, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7fb6d9'); sky.addColorStop(.72, '#a9d3e8'); sky.addColorStop(.721, '#b98d5e'); sky.addColorStop(1, '#8a6642'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff55'; g.fillRect(w * .08, h * .1, w * .2, h * .22); if (!k) return;
      const X = i => k[i].x * w, Y = i => k[i].y * h, s = Math.max(8, Math.hypot(X(11) - X(12), Y(11) - Y(12))); g.lineCap = g.lineJoin = 'round';
      for (const [a, b] of BONES) { const leg = a >= 23 && b >= 23 && !(a === 23 && b === 24); g.strokeStyle = leg ? '#2c4a8a' : a === 11 && b === 12 || b >= 23 ? '#2f9e6b' : '#f3c9a5'; g.lineWidth = s * (leg ? .34 : a === 11 && b === 12 ? .42 : b >= 23 ? .5 : .26); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); }
      g.fillStyle = '#2f9e6b'; g.beginPath(); g.moveTo(X(11), Y(11)); g.lineTo(X(12), Y(12)); g.lineTo(X(24), Y(24)); g.lineTo(X(23), Y(23)); g.fill(); const r = s * .42, hx = X(0), hy = Y(0); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(hx, hy - r * .25, r * 1.08, 0, 7); g.fill(); g.fillStyle = '#f3c9a5'; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc(hx - r * .35, hy - r * .1, r * .09, 0, 7); g.arc(hx + r * .35, hy - r * .1, r * .09, 0, 7); g.fill(); };
    const Pn = QA.person = { fps: o.fps || 18, video, seen: 0, calls: 0, paint };
    __n.fake(video, { detectForVideo() { Pn.calls++; const t = clock(); if (t - lastT >= 1 / Pn.fps - 1e-4) { lastT = t; last = kind === 'nobody' || QA.away ? null : inner(); if (QA.filming) paint(); } if (last) Pn.seen++; return { landmarks: last ? [last] : [] }; } });
    paint();
  };
})();
