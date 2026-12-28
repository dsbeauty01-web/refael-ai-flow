/* Page side of the QA tests: a clock, a runner that does not draw, a record of everything she says and of every event,
   and a look at what sits on top of what on the screen. Loaded by lib.cjs after the page is ready. Handle: window.QA. */
(() => { if (window.QA) return; const n = __n, api = n.api, R0 = n.renderer.render.bind(n.renderer); let last = '', nextLook = 0;
  const Q = window.QA = { t: 0, ev: [], say: [], big: [], mouth: [], parts: [], happen: [], away: false, cuts: [], R0, cov: {}, lookEvery: 1,
    mark(k, x) { Q.happen.push([+Q.t.toFixed(2), k, x || '']); },
    tick(dt) { step(dt); Q.t += dt; const k = P.n + (P.i || ''); if (k !== last) { Q.parts.push([+Q.t.toFixed(1), k]); Q.mark('part', k); last = k; }
      if (Q.lookEvery && Q.t >= nextLook) { nextLook = Q.t + Q.lookEvery; for (const c of Q.covers(Q.boxes(true))) if (!Q.cov[c]) Q.cov[c] = [+Q.t.toFixed(1), P.n]; } },
    run(sec, dt = 1 / 30) { n.renderer.render = () => { }; const end = Q.t + sec - 1e-6; let stop = false; while (Q.t < end && !stop) { Q.tick(dt); if (Q.stop && Q.stop()) stop = true; } n.renderer.render = R0; return stop; },
    until(f, max = 400, dt = 1 / 30) { Q.stop = typeof f === 'string' ? new Function('return ' + f) : f; const hit = Q.run(max, dt); Q.stop = null; return hit; },
    draw() { n.renderer.render = R0; if (Q.person && Q.person.paint) Q.person.paint(); step(1e-5); },
    banners() { return [...document.querySelectorAll('[role=alert]')].filter(e => !e.hidden && e.textContent.trim() && getComputedStyle(e).display !== 'none').map(e => e.textContent.trim().slice(0, 160)); },
    /* two lines at once: a line that starts before the line before it has ended (game lines and chat answers together). Gives [text, seconds of overlap] */
    overlaps(min = .3) { /* [fix lane] a line the engine faded out (event saycut: a button was pressed, or FREEZE! cannot wait) ends at the fade, not at its full length */ const cutOf = s => { const c = Q.cuts.find(c => c[1] === s[1] && c[0] >= s[0] - .01 && c[0] < s[0] + s[2]); return c ? c[0] - s[0] + .15 : s[2]; }; const a = [...Q.say.map(s => [s[0], cutOf(s), s[1]]), ...Q.mouth.filter(m => !Q.say.some(s => Math.abs(s[0] - m[0]) < .05)).map(m => { const cut = ((window.CHAT && CHAT.cut) || []).find(c => c >= m[0] && c < m[0] + m[1]); return [m[0], cut != null ? cut - m[0] + .15 : m[1], 'chat answer']; })].sort((x, y) => x[0] - y[0]), out = [];
      for (let i = 1; i < a.length; i++) { const p = a[i - 1], c = a[i], o = p[0] + p[1] - c[0]; if (o > min) out.push(`"${c[2]}" starts at ${c[0].toFixed(1)} s, ${o.toFixed(1)} s before "${p[2]}" has ended`); } return out; },
    /* the longest time with no new words, sound, big text, count or step (seconds), and where */
    quiet(from = 0, to = 1e9) { const h = Q.happen.filter(x => x[0] >= from && x[0] <= to); let worst = [0, 0, '']; for (let i = 1; i < h.length; i++) { const g = h[i][0] - h[i - 1][0]; if (g > worst[0]) worst = [+g.toFixed(1), h[i - 1][0], (h[i - 1][1] + ' ' + h[i - 1][2]).trim() + ' -> ' + (h[i][1] + ' ' + h[i][2]).trim()]; } return worst; },
    quiets(min = 8) { const h = Q.happen, out = []; for (let i = 1; i < h.length; i++) { const g = h[i][0] - h[i - 1][0]; if (g > min) out.push([+g.toFixed(1), h[i - 1][0], (h[i - 1][1] + ' ' + h[i - 1][2]).trim() + ' -> ' + (h[i][1] + ' ' + h[i][2]).trim()]); } return out; },
    count(k) { return Q.ev.filter(e => e[1] === k).length; },
    /* rectangles of everything on the screen that must not sit on top of each other, and her face (from her head bone) */
    boxes(noDraw) { const r = e => { if (!e || e.hidden) return null; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return null; const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 ? [q.left, q.top, q.right, q.bottom].map(Math.round) : null; };
      const T = n.T, o = {}, head = n.B.Head;
      if (head) { if (noDraw) { n.scene.updateMatrixWorld(); n.cam.updateMatrixWorld(); n.cam.matrixWorldInverse.copy(n.cam.matrixWorld).invert(); } const hb = head.getWorldPosition(new T.Vector3()), top = hb.clone(); top.y += .2; const pr = v => { v.project(n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = pr(hb.clone()), t = pr(top), rad = Math.abs(a[1] - t[1]) * .9; if (hb.z !== undefined && isFinite(a[0]) && rad > 4) o.face = [a[0] - rad, a[1] - rad * 1.3, a[0] + rad, a[1] + rad * .6].map(Math.round); }
      for (const id of ['say', 'big', 'you', 'cst', 'cmic', 'lmic', 'lnote', 'lsay', 'copen', 'cbox', 'dhome', 'dchip', 'dgames', 'dname', 'dred', 'cred', 'uct', 'wct', 'en', 'ent', 'enr', 'wb', 'nb-boot']) { const e = document.getElementById(id); if (e && (id !== 'big' && id !== 'say' || e.textContent.trim())) o[id] = r(e); if (id === 'big' && o.big) { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); o.big = q.width > 2 ? [q.left, q.top + q.height * .12, q.right, q.bottom - q.height * .12].map(Math.round) : null; } }
      [...document.querySelectorAll('#uui button,#ui button,#go button')].forEach(e => { const q = r(e.parentNode.hidden ? null : e); if (q) o['button ' + e.textContent.trim().slice(0, 14)] = q; });
      for (const k in o) if (!o[k]) delete o[k]; o._win = [innerWidth, innerHeight]; return o; },
    covers(bx) { const hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 4 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 4, out = [], K = Object.keys(bx).filter(k => k[0] !== '_');
      for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) if (hit(bx[K[i]], bx[K[j]])) out.push(K[i] + ' over ' + K[j]);
      const [W, H] = bx._win; for (const k of K) { const q = bx[k]; if (k !== 'face' && k !== 'big' && (q[0] < -2 || q[1] < -2 || q[2] > W + 2 || q[3] > H + 2)) out.push(k + ' off the screen'); } return out; } };
  for (const k of ['lift', 'miss', 'streak', 'step', 'stepdone', 'win', 'freeze', 'held', 'level', 'help', 'moveon', 'start', 'done', 'wave', 'name', 'pick', 'chat', 'door']) api.on(k, d => { Q.ev.push([+Q.t.toFixed(2), k, d || {}]); if (k !== 'streak') Q.mark(k, d && (d.id || d.part || d.game || d.intent || '')); });
  api.on('say', d => { Q.say.push([+Q.t.toFixed(2), d.n, d.d || 0, d.t || '']); Q.mark('say', d.n); });
  api.on('saycut', d => { Q.cuts.push([+Q.t.toFixed(2), d.n]); Q.mark('saycut', d.n); });
  api.on('big', d => { Q.big.push([+Q.t.toFixed(2), d.t]); Q.mark('big', d.t); });
  api.on('snd', d => { if (d && !/^(song|song2|tick)$/.test(d.n)) Q.mark('snd', d.n); });
  const sm = api.setMouth; api.setMouth = (m, d) => { if (m && d) { Q.mouth.push([+Q.t.toFixed(2), d]); Q.mark('mouth', ''); } return sm(m, d); };
})();
