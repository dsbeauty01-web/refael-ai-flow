/* Page side of the QA tests: a DRAWN pretend person in front of a pretend camera. 27 Dec 2026.
   The body points go through the page's real camera path (__n.fake: mirror, shoulder ruler, visibility gates, each game's own judging),
   and the person is painted into the pretend camera picture, so the You box and every still show what the game saw.
   QA.setPerson({ game: 'up' | 'wave' | 'freeze' | 'energy' | 'any', how: 'good' | 'bad' | 'still' | 'gone', view: 'mid' | 'far' | 'desk2' | 'desk', fps, ... }, films)
   - up / any: a made-up body. good = follows the game's own beat (wv.robotY) or just stands and sways; bad = bounces all the time, off the beat;
     still = stands; view desk = sitting close (hips and legs out of the picture, not sure).
   - wave / freeze / energy: the real tracked films of tools/n3d/games (bench_page.js makePlayer). how picks the player (see HOW below).
   QA.away = true  -> the person walks out (no body found), false -> comes back.   QA.person.fps = pictures a second of the camera. */
(() => {
  const HOW = {
    wave: { good: { amp: .8 }, bad: { film: 'hype' }, still: { kind: 'stand' }, gone: { kind: 'stand' } },
    freeze: { good: { hold: 'star' }, bad: { kind: 'moving', dance: 'hype' }, still: { hold: 'bear', dance: 'sway' }, gone: { kind: 'moving' } },
    energy: { good: { dance: 'hype' }, bad: { dance: 'walk' }, still: { kind: 'stand' }, gone: { kind: 'stand' } } };
  const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  function paint(g, w, h, k, label) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7fb6d9'); sky.addColorStop(.72, '#a9d3e8'); sky.addColorStop(.721, '#b98d5e'); sky.addColorStop(1, '#8a6642'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff55'; g.fillRect(w * .08, h * .1, w * .2, h * .22);                      /* a window, so "nobody" is an empty room, not a black box */
    if (k) { const X = i => k[i].x * w, Y = i => k[i].y * h, sw = Math.max(8, Math.hypot(X(11) - X(12), Y(11) - Y(12))), on = (a, b) => Math.min(k[a].visibility, k[b].visibility) > .45;
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [a, b] of BONES) { const leg = a >= 23 && b >= 23 && !(a === 23 && b === 24); g.globalAlpha = on(a, b) ? 1 : .18; g.strokeStyle = leg ? '#2c4a8a' : a === 11 && b === 12 || b >= 23 ? '#e8503a' : '#f3c9a5'; g.lineWidth = sw * (leg ? .34 : a === 11 && b === 12 ? .42 : b >= 23 ? .5 : .26); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); }
      g.globalAlpha = 1; if (on(11, 23)) { g.fillStyle = '#e8503a'; g.beginPath(); g.moveTo(X(11), Y(11)); g.lineTo(X(12), Y(12)); g.lineTo(X(24), Y(24)); g.lineTo(X(23), Y(23)); g.fill(); }
      const r = sw * .42, hx = X(0), hy = Y(0); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(hx, hy - r * .25, r * 1.08, 0, 7); g.fill(); g.fillStyle = '#f3c9a5'; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc(hx - r * .35, hy - r * .1, r * .09, 0, 7); g.arc(hx + r * .35, hy - r * .1, r * .09, 0, 7); g.fill(); g.strokeStyle = '#a33'; g.lineWidth = Math.max(1.5, r * .08); g.beginPath(); g.arc(hx, hy + r * .25, r * .35, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
    if (label) { g.fillStyle = '#0008'; g.fillRect(0, 0, w, 20); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(label, 6, 15); }
  }
  QA.setPerson = (spec, films) => {
    const o = { how: 'good', view: 'mid', fps: 18, game: 'any', ...spec }, clock = () => __n.now; let video, inner, vw = 640, vh = 480, last = null, lastT = -9, seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - .5);
    if (o.game === 'wave' || o.game === 'freeze' || o.game === 'energy') {
      const B = makePlayer({ ...HOW[o.game][o.how], ...(o.spec || {}), game: o.game, view: o.view, fps: 1000 }, films); video = B.video; vw = B.info.w; vh = B.info.h; inner = now => { const r = B.landmarker.detectForVideo(video, now); return r.landmarks[0] || null; };
    } else {
      const desk = o.view === 'desk' || o.view === 'desk2', far = !desk, sw = far ? .085 : .30, A = vw / vh, y0 = far ? .30 : .62;
      video = document.createElement('canvas'); video.width = vw; video.height = vh; for (const [k, v] of [['videoWidth', vw], ['videoHeight', vh], ['readyState', 4]]) Object.defineProperty(video, k, { value: v });
      const at = (x, y, v = .93) => ({ x: .5 + x * sw / A + rnd() * .004, y: y0 - y * sw + rnd() * .004, z: 0, visibility: v });
      const REST = { nose: 1.05, ear: 1.0, sh: 0, hip: -1.6, knee: -2.6, ank: -3.6 };
      inner = () => { const t = clock(), wv = __n.wv; let y = REST;
        if (wv && wv.robotY && o.how === 'good') y = wv.robotY();
        else if (o.how === 'bad') { const b = Math.max(0, Math.sin(t * 9.3)) * .22; y = { nose: REST.nose + b, ear: REST.ear + b, sh: b, hip: REST.hip + b * .6, knee: REST.knee + b * .2, ank: REST.ank }; }   /* bounces fast, all the time, off the beat */
        const k = Array.from({ length: 33 }, () => at(0, 0)), lv = far ? .9 : .12, arm = o.how === 'good' && !wv ? Math.sin(t * 5) * .5 : 0;
        k[0] = at(0, y.nose); k[7] = at(-.2, y.ear); k[8] = at(.2, y.ear); k[11] = at(-.5, y.sh); k[12] = at(.5, y.sh);
        k[13] = at(-.6 - Math.abs(arm) * .3, y.sh - .7 + Math.abs(arm) * .6); k[14] = at(.6 + Math.abs(arm) * .3, y.sh - .7 + Math.abs(arm) * .6); k[15] = at(-.55 - arm * .4, y.sh - 1.3 + Math.abs(arm) * 1.8, far ? .9 : (arm ? .9 : .2)); k[16] = at(.55 + arm * .4, y.sh - 1.3 + Math.abs(arm) * 1.8, far ? .9 : (arm ? .9 : .2));
        k[23] = at(-.3, y.hip, lv); k[24] = at(.3, y.hip, lv); k[25] = at(-.3, y.knee, lv); k[26] = at(.3, y.knee, lv); k[27] = at(-.3, y.ank, lv); k[28] = at(.3, y.ank, lv);
        for (const [a, b] of [[17, 15], [19, 15], [21, 15], [18, 16], [20, 16], [22, 16], [29, 27], [31, 27], [30, 28], [32, 28]]) k[a] = { ...k[b] }; return k; };
    }
    const g = video.getContext('2d'), Pn = QA.person = { fps: o.fps, spec: o, video, seen: 0, calls: 0,
      paint() { paint(g, vw, vh, QA.away || o.how === 'gone' ? null : last, o.label); } };
    __n.fake(video, { detectForVideo(v, now) { Pn.calls++; const t = clock(); if (t - lastT >= 1 / Pn.fps - 1e-4) { lastT = t; last = QA.away || o.how === 'gone' ? null : inner(now); } if (last) Pn.seen++; return { landmarks: last ? [last] : [] }; } });
    Pn.paint();
  };
})();
