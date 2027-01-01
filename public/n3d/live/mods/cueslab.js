/* CUES LAB (lane n53, 1 Jan 2027): the test page c=cues-lab. New Nova and four short tasks that try every smart cue (mods/scues.js): raise a hand, wrist wave, freeze, bounce. Twice: first his left side, then his right.
   A row of buttons plays each pretend child (live/cues5/kids5.js) in place of the camera. No voice lines (nothing was recorded for it), the cues must do the telling.
   The judging here is small and only for this page. It keeps the laws: his shoulder width is the ruler, nothing counts that the tracker did not see, no fail sign, a child who is not seen well gets help and the task waits.
   Debug: window.CLAB = { task, side, t0, v, tips, tip, tipT, res: [{ task, side, grade | null, sec, level, slow }], done }. */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, PI = Math.PI;
const TASKS = [['raise', 'HAND UP'], ['wave', 'WAVE'], ['freeze', 'DANCE'], ['bounce', 'BOUNCE']];
const CSS = `#c5k{position:fixed;z-index:6;display:flex;gap:8px;overflow-x:auto;padding:0 8px;height:48px;align-items:center;scrollbar-width:none}#c5k::-webkit-scrollbar{display:none}
#c5k button{flex:none;height:48px;min-width:48px;padding:0 14px;border:0;border-radius:999px;background:#fffffff2;color:#34205f;font:800 16px/1 'Baloo 2','Nunito',system-ui,sans-serif;box-shadow:0 3px 0 #34205f40;cursor:pointer}#c5k button[aria-pressed=true]{background:#ffd23f}`;
export async function make(API) {
  const C = API.cues5 || window.CUES5; if (!C) { console.error('cueslab: the add-on scues must be listed before cueslab'); return { name: 'cueslab', *step() { yield 1; } }; }
  const { makeKids } = await import('../cues5/kids5.js'), KIDS = window.KIDS5 = makeKids(API), L = window.CLAB = { task: null, side: 0, t0: 0, v: 0, tips: 0, tip: '', tipT: -9, res: [], done: false, restart: false, on: false };
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const row = document.createElement('div'); row.id = 'c5k'; row.hidden = true; document.body.append(row);
  for (const n of ['camera', ...KIDS.names]) { const b = document.createElement('button'); b.textContent = n === 'halfout' ? 'half out' : n === 'close' ? 'too close' : n; b.dataset.k = n; b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(n, +(API.Q.get('fps') || 20)); row.append(b); }
  function pick(n, fps = 20, worker = false) { for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.k === n); if (n === 'camera') { location.search = '?c=cues-lab'; return; } KIDS.play(n, { fps, worker }); L.restart = true; }
  L.pick = pick;
  const place = () => { const y = API.$('you'), r = y && y.getBoundingClientRect(); if (r && r.width > 40) { row.style.left = r.left + 'px'; row.style.width = r.width + 'px'; row.style.top = (r.bottom - 56) + 'px'; } else { row.style.left = '0'; row.style.width = '100vw'; row.style.top = (innerHeight - 56) + 'px'; } };

  /* ---------- the small judge: numbers in shoulder widths, y up, from the newest sure tracker result ---------- */
  const H = []; let lastK = null, u = .13;
  function read() { const k = API.pl.pts, t = API.clock; if (!k || k === lastK) return; lastK = k; if (!API.pl.seen) return; const A = API.vid && API.vid.videoHeight ? API.vid.videoWidth / API.vid.videoHeight : 4 / 3, p = i => [(1 - k[i].x) * A, -k[i].y], ok = i => k[i].visibility >= .5 && k[i].x > .005 && k[i].x < .995 && k[i].y > .005 && k[i].y < .995;
    const a = p(11), b = p(12), w = Math.hypot(a[0] - b[0], a[1] - b[1]); u = H.length < 3 ? w : mix(u, w, .15); const r = { t, ok: [0, 1].map(s => ok(15 + s) && ok(13 + s) && ok(11 + s)), mx: (a[0] + b[0]) / 2 / u, my: (a[1] + b[1]) / 2 / u };
    for (const s of [0, 1]) { const S = p(11 + s), E = p(13 + s), Wr = p(15 + s); r['yW' + s] = (Wr[1] - S[1]) / u; r['xW' + s] = (Wr[0] - E[0]) / u; r['yWE' + s] = (Wr[1] - E[1]) / u; r['yE' + s] = (E[1] - S[1]) / u; r['ax' + s] = Wr[0] / u; r['ay' + s] = Wr[1] / u; } H.push(r); while (H[0].t < t - 8) H.shift(); }
  const rng = (key, sec, from = 0) => { const t1 = API.clock - from, t0 = t1 - sec; let lo = 1e9, hi = -1e9, n = 0; for (let i = H.length - 1; i >= 0 && H[i].t >= t0; i--) if (H[i].t <= t1) { const v = H[i][key]; if (v < lo) lo = v; if (v > hi) hi = v; n++; } return n > 1 ? hi - lo : 0; };
  const path = (keys, t0) => { let d = 0; for (let i = 1; i < H.length; i++) if (H[i - 1].t >= t0) for (let j = 0; j < keys.length; j += 2) d += Math.hypot(H[i][keys[j]] - H[i - 1][keys[j]], H[i][keys[j + 1]] - H[i - 1][keys[j + 1]]); return d; };
  const cur = () => H.length && API.clock - H[H.length - 1].t < Math.max(.6, 2.5 / Math.max(1, C.hz)) ? H[H.length - 1] : null;

  /* ---------- her body: she shows the move with the arm on the same side of the screen as his ---------- */
  const hang = [[.26, -1, .05], [.12, -1, .22]], lerp3 = (a, b, k) => a.map((x, i) => mix(x, b[i], k));
  const show = (task, s) => { const t0 = API.clock; return () => { const t = API.clock, e = ss((t - t0) / .55), p = API.MV.idle(t), Lh = s ? 1 : 0;
      if (task === 'raise') API.arm(p, Lh, lerp3(hang[0], [.42, .9, .14], e), lerp3(hang[1], [.28, 1, .12], e), -.3 * e);
      else if (task === 'wave') { const w = Math.sin((t - t0) * 9.5); API.arm(p, Lh, lerp3(hang[0], [.80, -.18, .34], e), lerp3(hang[1], [.34 + .30 * w, 1, .20], e), -.4 * e); }
      else if (task === 'dance') return API.MV.groove((t - t0) * 2.2);
      else if (task === 'hold') { const q = API.pose(); for (const l of [1, 0]) API.arm(q, l, [1, .42, .08], [1, .5, .08], 0); return q; }
      else if (task === 'bounce') { const q = API.MV.idle(t); API.hip(q, 0, -.03 - .075 * (1 - Math.cos((t - t0) * 2 * PI * 1.6 * C.pace)) / 2, 0); return q; }
      return p; }; };
  const sign = (tx, col = '#ffd23f', d = 1.6) => API.big(tx, col, d);
  const cheer = n => { API.smile = 1; API.go(API.mover('cheer'), .2); API.snd && API.snd('win', .25 + .1 * n); };

  function* one(task, word, side, idx) {
    const T0 = API.clock; L.side = side; L.v = 0; L.tips = 0; L.tip = ''; let grade = null, hold = 0, tipN = 0, waited = 0, vmax = 0, moved = 0, amp = 0, danced = 0, stillSum = 0, stillN = 0, lastTipT = 0;
    const ease = () => C.level === 2 ? .74 : 1, fin = g => { grade = g; }, sl = C.slow ? .7 : 1; /* a slow tracker sees a move smaller than it is: the grade must not pay for that */ let peak = 0, wildT = 0, nearly = 0;
    /* the task and its word start when she sees him well (an empty room waits; a badly placed child gets the help picture first) */ { let w = 0; while (!C.seen().sure && (w < 12 || ['nobody', 'dark'].includes(C.seen().state)) && !L.restart) { yield .05; w += .05; read(); } if (L.restart) return; }
    const phase = function* (tk, mv, part, sd, limit, fn) { L.task = tk; L.t0 = API.clock; API.fire('step', { id: tk, i: idx, of: 8 }); API.go(show(tk, side), .3); API.shot = tk === 'raise' || tk === 'wave' ? 'arm' : 'dance'; C.want(part, sd, mv, { judged: tk !== 'dance' }); let tt = 0;
      while (tt < (limit + (L.more || 0)) / C.pace && grade == null && !L.restart) { yield .02; read(); const s = C.seen(); if (!s.sure && (waited < 12 || s.state === 'nobody' || s.state === 'dark')) { waited += .02; continue; } /* she does not see him well: the task waits and the help shows (R10) */ tt += .02; const r = cur(); if (!r) continue; if (fn(r, tt) === 'end') break; if (tk !== 'dance') peak = Math.max(peak, L.v);
        if (grade == null && tipN < 2 && tt > 3.5 + tipN * 3 && tt - lastTipT > 3 && L.v < .6 && tk !== 'dance') { const k = C.help(tips(tk, r)); if (k) { tipN++; L.tips++; L.tip = k; L.tipT = API.clock; lastTipT = tt; } } } };
    const tips = (tk, r) => { const o = 1 - side, otherUp = r.ok[o] && (r['yW' + o] > -.25 || rng('xW' + o, .8) > .3) && !(r['yW' + side] > -.25); return tk === 'raise' ? [otherUp && 'other', 'higher', 'watch'] : tk === 'wave' ? [otherUp && 'other', rng('yE' + side, .7) > .45 && 'slow', 'bigger', 'watch'] : tk === 'hold' ? [L.v >= .5 ? null : 'still'] : ['bigger', 'watch']; };
    sign(word);
    if (task === 'raise') yield* phase('raise', 'raise', 'wrist', side, 8, (r, tt) => { if (!r.ok[side]) return; const v = cl((r['yW' + side] + .6) / (1.5 * ease())); vmax = Math.max(vmax, (r['yW' + side] + .6) / 1.5); L.v = v; C.near(v); hold = v >= 1 ? hold + .02 : 0; nearly = v >= .85 ? nearly + .02 : 0; if (nearly > 1.2 && hold <= 0) return fin('ok'); /* held nearly there for more than a second: that is a hand up, one star */ if (hold > (C.slow ? .1 : .22)) fin(ease() < 1 ? 'ok' : tt < 4 && !L.tips ? 'perfect' : 'good'); /* up quickly without help = three stars · up = two · up with the easier bar = one */ });
    else if (task === 'wave') yield* phase('wave', 'wave', 'wrist', side, 9, (r, tt) => { if (!r.ok[side]) return; const a = Math.hypot(rng('xW' + side, .7), rng('yWE' + side, .7)), wild = rng('yE' + side, .7) > .45 || rng('my', .7) > .3, mv = a > .16 * ease() && !wild && r['yE' + side] > -.75; moved = mv ? moved + .02 : wild && a > .3 ? moved + .008 : Math.max(0, moved - .01); if (wild && a > .3) wildT += .02; amp = Math.max(amp, mv ? a : 0); /* she always answers what she sees: a hand that moves but is not a wave yet (too small, or the whole arm flies) fills the ring part of the way */ const v = Math.max(cl(moved / 1.5), Math.min(.5, a * 1.2)); L.v = v; C.near(v); if (moved >= 1.5) fin(wildT > 1 ? 'ok' : amp >= .5 * sl ? 'perfect' : amp >= .3 * sl ? 'good' : 'ok'); });
    else if (task === 'freeze') { const need = 1.4 * ease(), big = () => Math.max(rng('ax0', .5), rng('ay0', .5), rng('ax1', .5), rng('ay1', .5), rng('my', .5) * 2) > .3 + .012 / u; /* dancing = seconds in which a hand or the body really travels (more than .3 shoulder widths in half a second, plus what the tracker itself shakes on a small, far child). Seconds, not distance: the shake of a still child never adds up, and a slow tracker sees the same seconds */
      L.more = 0; yield* phase('dance', '', 'body', 2, 4.2, (r, tt) => { const mv = big(); if (mv) danced += .02; const v = cl(danced / need); L.v = v; C.near(v); /* a child who started late and is dancing now gets more music (his laptop play of 31 Dec: a good freeze after 0.8 s of dance got nothing) */ if (v < 1 && tt > 3.6 && mv) L.more = Math.min(3.5, tt - 3.4); if (v >= 1 && tt > 4.2) return 'end'; }); L.more = 0;
      if (!L.restart) { sign('FREEZE!', '#bfe8ff', 1.4); API.snd && API.snd('freeze', .5); hold = 0; const fl = .06 + .012 / u; /* what the tracker shakes on a statue of his size */ yield* phase('hold', 'hold', 'body', 2, 4.4, (r, tt) => { if (tt < (C.slow ? .75 : .45)) return; const m = Math.max(rng('ax0', .6), rng('ay0', .6), rng('ax1', .6), rng('ay1', .6), rng('mx', .6), rng('my', .6)), v = cl(1 - (m - fl) / .4); if (v >= .6) { stillSum += m; stillN++; } L.v = danced >= need ? (v >= .6 ? Math.min(.99, .6 + .4 * hold / 1.6) : v) : Math.min(v, .5); if (danced >= need) C.near(L.v); hold = v >= .6 ? hold + .02 : Math.max(0, hold - .04); const q = stillN ? stillSum / stillN : 9; if (danced >= need && (hold > 1.6 || hold > .9 && tt > 4.2 / C.pace /* held at the end: a freeze that is held always gets something */)) fin(hold > 1.6 && q < fl ? 'perfect' : hold > 1.6 && q < fl + .08 ? 'good' : 'ok'); }); if (danced < need * .3) peak = 0; /* he never danced: nothing to answer */ } }
    else yield* phase('bounce', 'bounce', 'hip', 2, 9, (r, tt) => { const a = rng('my', .7), arms = Math.max(rng('yW0', .7), rng('yW1', .7)), mv = a > .09 * ease(); moved = mv ? moved + .02 : Math.max(0, moved - .01); amp = Math.max(amp, mv ? a : 0); const v = Math.max(cl(moved / 1.5), Math.min(.5, a * 3)); L.v = v; C.near(v); if (moved >= 1.5) fin(amp >= .26 * sl ? 'perfect' : amp >= .16 * sl ? 'good' : 'ok'); });
    if (L.restart) return;
    const shown = grade ? C.hit(grade) : false; L.res.push({ task, side, grade: shown ? grade : null, sec: +(API.clock - T0).toFixed(1), level: C.level, slow: C.slow, tips: L.tips }); L.task = null;
    if (shown) { cheer(grade === 'perfect' ? 3 : grade === 'good' ? 2 : 1); yield 1.25; } else { if (peak >= .3) C.hit('try'); API.go(API.mover('talk'), .3); API.smile = .8; yield 1; C.want(null); }   /* no hit: no fail sign, she smiles and goes on */
    C.want(null);
  }
  function* step() {
    L.on = true; try { API.$('big').style.transformOrigin = '50% 100%'; } catch (e) { } row.hidden = API.Q.get('kids') === 'off'; place(); addEventListener('resize', place); API.P('dance', 1); API.shot = 'dance'; if (window.UI && window.UI.say) try { window.UI.say('copy'); } catch (e) { } API.smile = .8;
    for (;;) { L.restart = false; L.res = []; L.done = false; C.reset(); H.length = 0; API.go(() => API.MV.idle(API.clock), .3); yield 1.2; place();
      let i = 0; out: for (const side of [0, 1]) for (const [task, word] of TASKS) { yield* one(task, word, side, i++); if (L.restart) break out; }
      if (L.restart) continue; const n = L.res.filter(r => r.grade).length; L.done = true; L.task = null; C.want(null); if (n) { sign(n >= 6 ? 'WOW!' : 'YOU DID IT', '#5dff9a', 2.2); cheer(2); } else API.go(API.mover('wave'), .3); API.fire('win', {});
      let w = 0; while (w < 6 && !L.restart) { yield .05; w += .05; } if (!L.restart && API.Q.get('loop') !== '1') break; }
    L.on = false;
  }
  return { name: 'cueslab', step };
}
