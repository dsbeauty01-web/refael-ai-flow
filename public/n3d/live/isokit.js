/* THE SHORT LESSON, the part both games share (lane n27-iso, 30 Dec 2026). The script: tools/n3d/SCRIPT-isolation-v2.md. Page key "iso": {} in t-wave / t-up; ?lesson=1 = the older lesson.
   One bar machine on one beat that never stops:  she shows (her lifts on the clicks) -> the light flies to him -> he does it -> the light flies back, next part.
   - MUSIC: the base loop is the engine's song (so holds, ducking and the beat clock are the engine's); every other instrument is a loop that runs along silently and is opened (stem()).
   - A SOUND OF HIS comes only from 'trying' (try-judge: the asked part moves) or 'lift' (the game's own judge). hit() is the only place that plays it, lights it and fills the picture.
   - ONE JOINT: everything but the asked joint is dimmed, on her in her turn, on him in his. One arrow, the name of the part, "YOU!".
   - WISHES: skip = next part on the next count, twice = the game; play = the game; again; slow = every lift takes twice as long. No try = once together, smaller, then on.
   A game gives G: { key, ct, base: {id, len, bps, vol}, sounds, kind: 'notes' | 'floors', parts(): [part], her(part) -> [Vector3], his(part) -> [[x, y] of the camera picture 0..1],
     begin(part, turn), show(part, tops, size, b0), ask(part, on), here(), along(), lost() }.  part = { id, label, line, color, she: [counts of her tops], he, bar, all }.
   Events: iso {k: 'part' | 'hit' | 'no try' | 'end', ...}.  Debug and tests: window.ISO. */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const CSS = `#isoc{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
body.iso #rt,body.iso #rdim,body.iso #rmap,body.iso #uturn,body.iso #udots,body.iso #uher,body.iso #say,body.iso #bcap,body.iso #rok,body.iso #wcin,body.iso #ucin,body.iso #big,body.iso #uword,body.iso #wword,body.iso #cmic{display:none!important}
#isign{position:fixed;z-index:5;transform:translate(-50%,0);padding:4px 18px 5px;border-radius:999px;font:800 clamp(22px,min(7vw,4.4vh),40px)/1.1 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;pointer-events:none;letter-spacing:.02em}
#isign[hidden]{display:none}#isign[data-w=me]{left:calc(var(--nw,100vw)/2);bottom:calc(100% - var(--nh,50vh) + 14px);background:#34205fe6;color:#fff}#isign[data-w=you]{left:calc(var(--hx,0px) + var(--hw,100vw)/2);top:calc(var(--hy,50vh) + 6px);background:#ffd23f;color:#34205f;box-shadow:0 3px 0 #34205f66}
@media (min-aspect-ratio:1/1){#isign[data-w=me]{bottom:16px}#isign[data-w=you]{top:12px}}
@media (prefers-reduced-motion:no-preference){#isign.pop{animation:isp .32s cubic-bezier(.2,1.7,.4,1)}@keyframes isp{0%{scale:.5}100%{scale:1}}}`;

export function makeIso(X, G) {
  const { $, pl, cam } = X, base = new URL('./', import.meta.url).href, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.ISO = { on: false, key: G.key, part: '', turn: '', bar: 0, b0: 0, tops: [], he: 4, size: 1, hits: {}, fill: {}, log: [], skip: false, again: false, play: false, slow: 1, skips: 0, quick: false, redo: 0, lastHit: -9, stems: {}, lines: 0 };
  const note = (k, d = {}) => { S.log.push([+X.clock.toFixed(3), k, d]); if (S.log.length > 500) S.log.shift(); X.fire('iso', { k, ...d }); X.fire('log', { k: 'iso.' + k, ...d }); };
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const cv = document.createElement('canvas'); cv.id = 'isoc'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); const g = cv.getContext('2d'); let blank = true;
  const sign = document.createElement('div'); sign.id = 'isign'; sign.hidden = true; sign.setAttribute('role', 'status'); document.body.append(sign);
  const red = t => { let e = $('isoerr'); if (!e) { e = document.createElement('div'); e.id = 'isoerr'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; document.body.append(e); } if (!e.textContent.includes(t)) e.textContent += (e.textContent ? ' ' : '') + t; };

  /* ---------- files: her short lines (both voices) and the sounds. Fetched and unpacked while the start screen stands ---------- */
  const VO = base + 'voice-iso/', SO = base + 'iso/', names = [G.base.id, ...G.sounds]; let ready = 0, want = names.length;
  const D = window.OfflineAudioContext && !X.FILM ? new OfflineAudioContext(1, 1, 48000) : null;
  const get = (n, u) => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => D ? D.decodeAudioData(b) : null).then(b => { if (b) X.putBuf(n, b); return 1; }).catch(() => { red('Sound file missing: ' + n + '.mp3'); return 0; });
  for (const n of names) get(n, SO + n + '.mp3').then(() => ready++);
  const LN = fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => { for (const n of G.lines) for (const q of [n, 'l_' + n]) { if (!j[q]) { red('Voice line missing: ' + q); continue; } X.LINES[q] = j[q]; get(q, VO + q + '.mp3'); } }).catch(() => red('Her short lines (voice-iso/lines.json) are missing.'));
  /* one short line, only into a free mouth: never waited for, never over him, never late */
  const live = () => !!(X.voice && X.voice.live), brain = () => window.__brain || {};
  S.say = n => { const q = live() ? 'l_' + n : n, l = X.LINES[q], b = brain(); if (!l || X.talking || live() && (b.kid || b.line)) { note('quiet', { n }); return 0; } S.lines++; return live() && b.file ? b.file(q) : X.say(q, 1); };

  /* ---------- music ---------- */
  let nodes = {}, bus = null, run = false, duckK = 1, sg = 1, baseK = 1;
  const pos = () => X.beat() / G.base.bps, vol = () => .85 * (G.base.vol ?? 1) * (X.musicVol ?? 1);
  const setBus = (t = .06) => { if (bus) bus.gain.setTargetAtTime(duckK * sg, X.AC.currentTime, t); };
  X.on('under', d => { duckK = d.k; setBus(d.k < 1 ? .05 : .22); });
  { const f = X.songGain; X.songGain = (k, sec) => { sg = k; f(k * baseK, sec); setBus((sec || .05) / 3); }; }
  function start1(n) { const AC = X.AC, b = X.bufOf(n); if (!AC || X.FILM || !b || nodes[n]) return; if (!bus) { bus = AC.createGain(); bus.connect(AC.destination); setBus(.001); } const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime + .03, L = S.stems[n].len || G.base.len; s.buffer = b; s.loop = true; s.loopStart = 0; s.loopEnd = L; v.gain.value = 0; s.connect(v).connect(bus); s.start(t, (pos() + .03) % L); v.gain.setTargetAtTime(S.stems[n].g * vol(), t, .02); nodes[n] = { s, v }; }
  S.stem = (n, k, sec = .05, len) => { const o = S.stems[n] = S.stems[n] || { g: 0, len }; if (o.g === k) return; o.g = k; (window.LOG || []).push([+X.clock.toFixed(3), 'stem', n, k]); if (!run) return; if (!nodes[n]) start1(n); else nodes[n].v.gain.setTargetAtTime(k * vol(), X.AC.currentTime, Math.max(.005, sec / 3)); };
  S.baseGain = (k, sec = .1) => { baseK = k; X.songGain(sg, sec); (window.LOG || []).push([+X.clock.toFixed(3), 'base', k]); };
  const stopAll = () => { for (const n in nodes) { const { s, v } = nodes[n]; try { v.gain.setTargetAtTime(0, X.AC.currentTime, .02); s.stop(X.AC.currentTime + .15); } catch (e) { } } nodes = {}; };
  /* the loops follow the engine's song: it stops (a hold, the end) = they stop; it goes on = they start again at the same place */
  function music() { const on = S.mine && X.song(); if (on && !run) { run = true; for (const n in S.stems) if (S.stems[n].g > 0) start1(n); } else if (!on && run) { run = false; stopAll(); } }
  S.music = function* () { const t = X.clock; while (!X.FILM && X.AC && !X.bufOf(G.base.id) && X.clock - t < 4) yield .05; X.useSong({ id: G.base.id, off: 0, len: G.base.len, bps: G.base.bps, vol: G.base.vol }); S.mine = true; baseK = sg = 1; X.play(); };
  S.musicEnd = () => { S.mine = false; music(); S.stems = {}; baseK = 1; };

  /* her own notes, laid exactly on the click ahead of time; a wish in the middle takes the ones back that have not sounded */
  let ahead = []; S.note = (n, v, b) => { const dt = Math.max(0, (b - X.beat()) / G.base.bps), rec = [+(X.clock + dt).toFixed(3), n, v], L = window.LOG || []; L.push(rec); const a = { t: X.clock + dt, rec }; ahead = ahead.filter(q => q.t > X.clock); ahead.push(a); const AC = X.AC, bf = X.bufOf(n); if (!AC || X.FILM || !bf) return; const s = AC.createBufferSource(), g_ = AC.createGain(); s.buffer = bf; g_.gain.value = v; s.connect(g_).connect(AC.destination); s.start(AC.currentTime + dt); a.s = s; };
  const takeBack = () => { for (const a of ahead) if (a.t > X.clock + .01) { const L = window.LOG || [], i = L.indexOf(a.rec); if (i >= 0) L.splice(i, 1); try { a.s && a.s.stop(); } catch (e) { } } ahead = []; };

  /* ---------- he moved: the only place where a sound, a light and the picture answer him ---------- */
  function hit(by, p) { const c = X.clock; if (!S.on || !p || S.turn === 'me' || !S.turn) return; if (c - S.lastHit < (by === 'lift' ? .7 * G.ct * S.slow : .3)) return; S.lastHit = c; const n = S.hits[p.id] = (S.hits[p.id] || 0) + 1; S.now++; S.fill[p.id] = cl(n / 2); note('hit', { part: p.id, by, n });
    G.sound(p, n); const at = hisPt(p); fx.push({ k: 'ring', t: c, p: at, col: p.color }); if (!calm) fx.push({ k: 'fly', t: c, p: at, col: p.color, to: p.id }); else S.popT = { id: p.id, t: c }; X.smile = 1; X.gold = Math.max(X.gold, .25); }
  X.on('trying', () => { if (S.cur && !S.cur.all) hit('try', S.cur); }); X.on('lift', d => { if (S.cur && !(S.cur.all && G.kind === 'notes')) hit('lift', S.cur); });
  S.hit = hit; S.rounds = 0;

  /* ---------- the picture over the screen ---------- */
  const fx = [], VP = () => window.__vp || { w: innerWidth, h: innerHeight };
  const herPt = p => { const vp = VP(), L = G.her(p).map(v => { v.project(cam); return [(v.x + 1) / 2 * vp.w, (1 - v.y) / 2 * vp.h]; }); return L; };
  const src = () => { const b = $('yc2'); return b && b.style.display !== 'none' ? b : $('yc'); };
  const toScr = q => { const s = src(), c = s && s.getContext('2d'), C = c && c.__cam, m = c && c.__m || { x: 0, y: 0, k: 1 }, v = X.vid; if (!C || !v || !v.videoWidth) return null; const r = s.getBoundingClientRect(); return [r.left + (C.w - (q[0] * v.videoWidth - C.sx) / C.Wp * C.w + m.x) * m.k / s.width * r.width, r.top + ((q[1] * v.videoHeight - C.sy) / C.Hp * C.h + m.y) * m.k / s.height * r.height]; };
  const half = () => { const W = innerWidth, H = innerHeight, wide = W > H, vp = VP(); return wide ? [vp.w, 0, W - vp.w, H] : [0, vp.h, W, H - vp.h]; };
  const hisL = p => { if (pl.src === 'cam' && pl.pts && pl.seen) { const L = G.his(p).map(toScr).filter(Boolean); if (L.length) return L; } const h = half(); return [[h[0] + h[2] / 2, h[1] + h[3] * .45]]; }, mid = L => [L.reduce((a, q) => a + q[0], 0) / L.length, L.reduce((a, q) => a + q[1], 0) / L.length], hisPt = p => mid(hisL(p));
  const swPx = () => { const k = pl.pts; if (!k || !pl.seen) return half()[2] * .22; const a = toScr([k[11].x, k[11].y]), b = toScr([k[12].x, k[12].y]); return a && b ? Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])) : 80; };
  /* where the little picture stands: the free side of his half */
  const slot = id => { const h = half(), L = G.slots(), i = L.findIndex(q => q.id === id), n = L.length, hh = Math.min(h[3] * .56, 270), y0 = h[1] + h[3] * .12; if (G.kind === 'notes') { const s = Math.min(46, h[2] * .115), q = n - 1 - i; return [h[0] + 14 + s / 2 + i * s * .34, y0 + s / 2 + q * hh / n * .82, s]; } const s = hh / n; return [h[0] + 12 + 27, y0 + (n - 1 - i) * s + s / 2, s - 5]; };
  const shade = (x, y, w, h, holes, a) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); if (!holes.length) { g.fillStyle = `rgba(14,7,36,${a})`; g.fillRect(x, y, w, h); g.restore(); return; }
    /* one soft hole a joint: the shade is laid once, and where two holes meet the lighter one wins */ const b = shade.c || (shade.c = document.createElement('canvas')), q = .25; b.width = Math.max(1, Math.round(w * q)); b.height = Math.max(1, Math.round(h * q)); const c = b.getContext('2d'); c.fillStyle = `rgba(14,7,36,${a})`; c.fillRect(0, 0, b.width, b.height); c.globalCompositeOperation = 'destination-out'; for (const [hx, hy, r] of holes) { const e = c.createRadialGradient((hx - x) * q, (hy - y) * q, r * q * .45, (hx - x) * q, (hy - y) * q, r * q); e.addColorStop(0, '#000'); e.addColorStop(1, '#0000'); c.fillStyle = e; c.fillRect(0, 0, b.width, b.height); } g.imageSmoothingEnabled = true; g.drawImage(b, x, y, w, h); g.restore(); };
  const glow = (p, r, col, a) => { const e = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); e.addColorStop(0, '#fffbe6'); e.addColorStop(.25, col); e.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = e; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.globalAlpha = 1; };
  const arrow = (x, y, s, col) => { g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[s * .42, '#34205f'], [s * .24, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, s * .8); g.lineTo(0, -s * .6); g.moveTo(-s * .5, -s * .12); g.lineTo(0, -s * .68); g.lineTo(s * .5, -s * .12); g.stroke(); } g.restore(); };
  const noteShape = (x, y, s, fill, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.fillStyle = '#1b1238cc'; g.fill(); if (fill > 0) { g.save(); g.clip(); g.fillStyle = noteShape.col; g.fillRect(-s / 2, s / 2 - s * fill, s, s); g.restore(); } g.lineWidth = 3; g.strokeStyle = fill > 0 ? '#fff' : '#ffffff99'; g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.stroke(); g.fillStyle = fill > .6 ? '#34205f' : '#fff'; g.strokeStyle = g.fillStyle; g.lineWidth = s * .075; g.lineCap = 'round'; g.beginPath(); g.ellipse(-s * .07, s * .17, s * .13, s * .095, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(s * .05, s * .14); g.lineTo(s * .05, -s * .24); g.quadraticCurveTo(s * .2, -s * .2, s * .2, -s * .03); g.stroke(); g.restore(); };
  function floors(L, b) { for (const q of L) { const [x, y, s] = slot(q.id), f = S.fill[q.id] || 0, now = S.cur && (S.cur.id === q.id), pop = S.popT && S.popT.id === q.id ? cl(1 - (X.clock - S.popT.t) / .3) : 0, beat = f > 0 && !calm ? .05 * Math.exp(-(b % 1) * 5) : 0, w = 54 * (1 + .25 * pop + beat), h = s * (1 + .2 * pop); g.fillStyle = '#1b1238cc'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 8); g.fill(); if (f > 0) { g.save(); g.clip(); g.fillStyle = q.color; g.fillRect(x - w / 2, y + h / 2 - h * f, w, h); g.restore(); g.fillStyle = '#fff'; g.globalAlpha = .9 * f; for (const dx of [-15, 0, 15]) g.fillRect(x + dx - 4, y - 4, 8, 8); g.globalAlpha = 1; } g.lineWidth = now ? 4 : 2.5; g.strokeStyle = now ? '#ffd23f' : f > 0 ? '#fff' : '#ffffff80'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 8); g.stroke(); }
    const T = slot(L[L.length - 1].id), full = L.every(q => S.fill[q.id] > 0); /* a roof when it is whole */ g.fillStyle = full ? '#ffd23f' : '#ffffff40'; g.beginPath(); g.moveTo(T[0] - 31, T[1] - T[2] / 2 - 4); g.lineTo(T[0], T[1] - T[2] / 2 - 21); g.lineTo(T[0] + 31, T[1] - T[2] / 2 - 4); g.fill(); }
  function picture(b) { const L = G.slots(); if (G.kind === 'floors') return floors(L, b); g.strokeStyle = '#ffffff55'; g.lineWidth = 3; g.beginPath(); L.forEach((q, i) => { const [x, y] = slot(q.id); g[i ? 'lineTo' : 'moveTo'](x, y); }); g.stroke(); for (const q of L) { const [x, y, s] = slot(q.id), pop = S.popT && S.popT.id === q.id ? cl(1 - (X.clock - S.popT.t) / .3) : 0; noteShape.col = q.color; noteShape(x, y, s, S.fill[q.id] || 0, 1 + .35 * pop + (S.cur && S.cur.id === q.id && !calm ? .06 * Math.exp(-(b % 1) * 5) : 0)); } }
  let kMe = 0, kYou = 0, last = 0;
  function draw() { const c = X.clock, dt = cl(c - last, 0, .1); last = c; const on = S.on || S.keep; kMe += ((S.on && (S.turn === 'me' || S.turn === 'both') ? 1 : 0) - kMe) * (1 - Math.exp(-dt * 9)); kYou += ((S.on && (S.turn === 'you' || S.turn === 'both') ? 1 : 0) - kYou) * (1 - Math.exp(-dt * 9));
    if (!on && kMe < .01 && kYou < .01 && !fx.length) { if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); blank = true; } return; } blank = false;
    const W = innerWidth, H = innerHeight, k = Math.min(1.5, devicePixelRatio || 1); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); const b = X.song() ? X.beat() : c / G.ct, vp = VP(), h = half(), p = S.cur, pulse = calm ? .5 : Math.exp(-(((b % 1) + 1) % 1) * 4), bob = calm ? 0 : Math.sin(b * Math.PI * 2) * 5;
    if (p) { const hl = herPt(p), yl = hisL(p), sw = swPx(), rh = G.rad(p) * vp.h; S.herAt = mid(hl); S.hisAt = mid(yl);
      if (S.on) { shade(0, 0, vp.w, vp.h, p.all ? [[vp.w / 2, vp.h * .5, vp.h * .75]] : hl.map(q => [q[0], q[1], rh]), .12 + .4 * kMe + (S.turn === 'you' ? .28 : 0)); shade(h[0], h[1], h[2], h[3], kYou > .05 ? p.all ? [[S.hisAt[0], S.hisAt[1], h[3] * .8]] : yl.map(q => [q[0], q[1], sw * 1.15]) : [], .56 - .16 * kYou);
        if (!p.all) { if (kMe > .1) { for (const q of hl) glow(q, rh * (.34 + .12 * pulse), p.color, .5 * kMe); arrow(hl[hl.length - 1][0] + rh * .95 * (G.arrowX ? G.arrowX(p) : 1), hl[0][1] - bob, vp.h * .06, '#ffd23f'); } if (kYou > .1) { for (const q of yl) glow(q, sw * (.42 + .14 * pulse), p.color, .5 * kYou); arrow(cl(yl[yl.length - 1][0] + sw * .95 * (G.arrowX ? G.arrowX(p) : 1), h[0] + 80, h[0] + h[2] - 24), yl[0][1] - bob, vp.h * .06, '#ffd23f'); } } } }
    if (on) picture(b);
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], age = c - f.t; if (f.k === 'comet') { const u = age / f.d; if (u >= 1 || u < 0 || !p) { fx.splice(i, 1); continue; } const A = f.back ? S.hisAt : S.herAt, B = f.back ? S.herAt : S.hisAt, C = [(A[0] + B[0]) / 2 + (A[0] > W / 2 ? -1 : 1) * W * .12, (A[1] + B[1]) / 2]; for (let j = 0; j < 9; j++) { const v = ss(u - j * .035), x = (1 - v) ** 2 * A[0] + 2 * v * (1 - v) * C[0] + v * v * B[0], y = (1 - v) ** 2 * A[1] + 2 * v * (1 - v) * C[1] + v * v * B[1]; glow([x, y], (30 - j * 2.4) * (W > H ? 1.4 : 1), j ? f.col : '#ffffff', .9 - j * .09); } }
      else if (f.k === 'ring') { const u = age / .5; if (u >= 1) { fx.splice(i, 1); continue; } const e = 1 - (1 - u) ** 3; g.globalAlpha = 1 - u; g.strokeStyle = '#fff'; g.lineWidth = 9 * (1 - u) + 1; g.beginPath(); g.arc(f.p[0], f.p[1], 20 + 62 * e, 0, 7); g.stroke(); if (!calm) for (let j = 0; j < 8; j++) { const a = j * .785 + .3, r = 26 + 80 * e; g.fillStyle = j % 2 ? f.col : '#ffd23f'; g.beginPath(); g.arc(f.p[0] + Math.cos(a) * r, f.p[1] + Math.sin(a) * r, 7 * (1 - u), 0, 7); g.fill(); } g.globalAlpha = 1; }
      else if (f.k === 'fly') { const u = age / .42; if (u >= 1) { fx.splice(i, 1); S.popT = { id: f.to, t: c }; continue; } const q = slot(f.to); if (!G.slots().some(s => s.id === f.to)) { fx.splice(i, 1); continue; } const v = ss(u), x = f.p[0] + (q[0] - f.p[0]) * v, y = f.p[1] + (q[1] - f.p[1]) * v - Math.sin(v * Math.PI) * 60; glow([x, y], 24, f.col, .95); } } }

  /* ---------- the sign ---------- */
  function setTurn(w, p) { if (S.turn === w && S.shown === (p && p.id)) return; S.turn = w; S.shown = p && p.id; sign.hidden = !w; if (w) { sign.dataset.w = w === 'me' ? 'me' : 'you'; sign.textContent = w === 'me' ? p.label : w === 'you' ? 'YOU!' : 'TOGETHER!'; sign.classList.remove('pop'); void sign.offsetWidth; sign.classList.add('pop'); } if (G.turned) G.turned(w, p); }
  const comet = (back, p) => { if (!calm) fx.push({ k: 'comet', t: X.clock, d: .42, back, col: p.color }); note('light', { to: back ? 'her' : 'him' }); };

  /* ---------- one part ---------- */
  const B = () => X.beat(), stop = () => S.skip || S.again || S.play || G.quit();
  function* until(b) { while (B() < b - .004) { if (stop()) return false; yield Math.min(.02, Math.max(.001, (b - B()) / G.base.bps)); } return true; }
  /* her first line of a part lies on its first count; she lifts on `she`; he has `he` counts. f = slower */
  function* one(p, i, n) { let tries = 0, asked = 0; const f0 = () => S.slow;
    for (; ;) { const f = f0(), q = S.quick && p.quick, she = (q ? q.she : p.she).map(x => x * f), len = (q ? q.len : p.len || 4) * f, he = (q ? q.he : p.he || 4) * f; S.again = false; S.cur = p; S.part = p.id; S.now = 0; const b0 = S.next; S.b0 = b0; S.tops = she.map(x => b0 + x); S.he = 0; note('part', { part: p.id, i, of: n, b0, quick: !!q }); X.fire('step', { id: p.id, i, of: n }); G.begin(p, 'me'); setTurn('me', p);
      if (p.line && !tries && !(i === 0 && S.entry) && !q) { yield* until(b0 - .12); if (!stop()) S.say(p.line); } S.entry = false;
      if (!stop()) { G.show(p, S.tops, 1, b0, f); if (yield* until(b0 + len - .5)) { comet(false, p); yield* until(b0 + len - .12); } }
      const along = G.along(); if (!stop()) { S.he = he; S.bar = b0 + len; S.tops = p.tops ? p.tops.map(x => b0 + len + x * f) : she.map(x => b0 + len + x); S.size = 1; G.begin(p, along ? 'both' : 'you'); setTurn(along ? 'both' : 'you', p); if (along) G.show(p, S.tops, 1, b0 + len, f); else G.ask(p, true); let away = 0; while (B() < b0 + len + he - .3) { if (stop()) break; if (!G.here()) away += .02; if (along) alongHit(p); yield .02; } if (!stop() && G.here() && !S.now && !along) while (B() < b0 + len + he - .02 && !S.now && !stop()) yield .02;
        /* nobody there: the beat goes on, she looks for him, and the part begins again when he is back */
        if (!stop() && !S.now && !G.here() && asked < 2) { asked++; G.ask(p, false); setTurn('', null); note('gone', { part: p.id }); const t = X.clock; let said = -9; while (!G.here() && X.clock - t < 25 && !stop()) { if (X.clock - said > 9 && !X.talking) { said = X.clock; G.lost(); } yield .05; } if (!stop()) { if (!G.here()) S.blind = true; else { S.next = Math.ceil(B() + 1); tries++; continue; } } }
        /* he talked: his turn comes once more */ if (!stop() && !S.now && S.redo && tries < 2 && !S.blind) { S.redo = 0; tries++; S.next = Math.ceil(B() - .05); G.ask(p, false); note('once more', { part: p.id }); continue; }
        /* no try: together, once, smaller, then on */
        if (!stop() && !S.now && !along && !S.blind) { note('no try', { part: p.id }); const b1 = b0 + len + he; S.turn = ''; setTurn('both', p); G.begin(p, 'both'); S.bar = b1; S.he = 4 * f; S.size = .65; S.tops = (S.toldTog ? (p.togT || [1, 2, 3]) : (p.togL || [2, 3])).map(x => b1 + x * f); if (!S.toldTog) { S.toldTog = true; S.say('i_tog'); } if (X.cheer) X.cheer('wave'); G.show(p, S.tops, .65, b1, f); yield* until(b1 + 4 * f - .25); S.next = b1 + 4 * f; } else S.next = b0 + len + he; }
      G.ask(p, false); S.redo = 0; if (stop()) takeBack(); if (S.play || G.quit()) return; if (S.again) { note('again', { part: p.id }); S.next = Math.ceil(B() + .15); tries = 1; continue; } if (S.skip) { S.skip = false; S.skips++; S.next = Math.ceil(B() + .15); note('next', { part: p.id }); if (S.skips >= 2) S.play = true; return; } if (S.now) S.skips = 0; if (i < n - 1) comet(true, p); return; } }
  const alongHit = p => { for (const t of S.tops) if (!S.did.has(t) && B() >= t - .03) { S.did.add(t); S.fill[p.id] = 1; if (G.open) G.open(p); } };

  /* ---------- the lesson. Gives when the game should begin (on the count S.next) ---------- */
  const seenK = 'nova.iso.' + G.key;
  S.run = function* () { const L = G.parts(); Object.assign(S, { on: true, keep: false, hits: {}, fill: {}, skip: false, again: false, slow: 1, skips: 0, redo: 0, lastHit: -9, lastN: 0, blind: false, toldTog: false, entry: true, did: new Set(), lines: 0, popT: null, now: 0 }); S.log.length = 0; try { S.quick = !X.FILM && !!localStorage.getItem(seenK) || !!S.forceQuick; } catch (e) { S.quick = false; } document.body.classList.add('iso');
    const b = Math.ceil(B() + .05), first = L[0]; S.next = b + (S.quick ? 2 : 4); S.cur = first; S.part = first.id; G.begin(first, 'me'); setTurn('me', first); note('entry', { b, quick: S.quick });
    if (!S.play) { yield* until(S.next - 1.75); if (!stop()) S.say(first.line); yield* until(S.next - .15); }
    for (let i = 0; i < L.length && !S.play && !G.quit(); i++) { if (S.quick && L[i].all) continue; yield* one(L[i], i, L.length); }
    if (S.play) S.next = Math.ceil(B() + .1); try { if (!X.FILM) localStorage.setItem(seenK, '1'); } catch (e) { }
    while (B() < S.next - .03 && !G.quit()) yield .01; note('end', { hits: { ...S.hits } }); S.on = false; S.cur = null; setTurn('', null); document.body.classList.remove('iso'); };
  /* a wish by voice, by typing or by a button */
  S.wish = k => { if (!S.on) return false; if (k === 'skip') S.skip = true; else if (k === 'again') S.again = true; else if (k === 'slow') { S.slow = 2; S.again = true; } else if (k === 'play') S.play = true; else return false; note('wish', { w: k }); return true; };
  /* he asks or tells something: she answers (the page's own way, over the quieter music); a turn he talked through comes once more */
  X.on('heard', d => { if (S.on && d && d.final && d.text) S.redo = 1; }); X.on('chat', d => { if (S.on && d && !/^(again|skip|slow)$/.test(d.intent || '')) S.redo = 1; });
  S.reset = () => { S.musicEnd(); Object.assign(S, { on: false, keep: false, cur: null, play: false }); setTurn('', null); fx.length = 0; document.body.classList.remove('iso'); };
  S.tick = () => { music(); if (S.on && G.tick) G.tick(); draw(); };
  return S;
}
