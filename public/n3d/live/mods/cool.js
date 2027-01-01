/* COOL TOUCHES (1 Jan 2027, lane n54-cool): the little things that are felt everywhere. Plan: claude/PLAN-COOL.md, group B. Test page: play.html?c=cool-lab.
   Page json: "mods": [..., "cool"] (after the game's own add-on) and "cool": { trails, thump, room, echo, shake, card, fav, season } (1 = on; nothing is on without its key).
   Address bar: &cool=off (none) or &cool=trails,echo (only these): for tests and for looking at one touch alone.
   Every touch has its own switch and its own cost counter (window.COOL.cost, milliseconds of work a picture). Measured on a 4 times slowed processor: tools/n3d/cool/README.md.
     trails  his hands leave tapered ribbons of gold light in his own picture (needs the You box of mods/cues.js: Freeze, Energy and the small games)
     thump   a sharp stop of his hand = a soft drum and a ring on the hand, louder for a faster move. Silent while she talks, in a freeze, and in a game that makes its own hit sounds (API.coolQuiet)
     room    his strongest hits send a gold pulse through her room and the friends bounce
     echo    she answers what he does outside the task: he jumps = she hops and the friends hop; both hands high = hers go up too; he comes close = she leans in and whispers (once a visit)
     shake   the secret handshake with the camera: one move longer at each visit (at most one a day), kept on the device. A game offers it: yield* API.cool.shake()
     card    the pose card: his body points at his best moment as a figure of light, no photo. Saved only by his own tap
     fav     she knows his favourite small game (three plays and more than the others): words on the sign, no voice
     season  small details in her room by the date (snow, petals, fireflies, leaves; gold paper in the first week of the year)
   Laws: nothing is judged or praised here (echo and thump answer, they do not grade); nothing moves between "freeze" and "held"; reduced motion = no hops, no trails, still season; nothing is sent. */
import { makeSee, makeSnd, PLACES, MEM } from '../coolkit.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), NAMES = ['trails', 'thump', 'room', 'echo', 'shake', 'card', 'fav', 'season'];
export async function make(X) {
  const q = X.Q.get('cool'), cfg = X.CFG.cool || {}, ON = {}; for (const n of NAMES) ON[n] = q === 'off' ? false : q ? q.split(',').includes(n) : !!cfg[n];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SEE = makeSee(X), { S } = SEE, snd = makeSnd(X), T = X.T;
  const D = window.COOL = { on: ON, cost: {}, n: {}, log: [], best: null, frames: 0 }, cost = (k, t0) => { D.cost[k] = (D.cost[k] || 0) + performance.now() - t0; }, note = (k, x) => { D.n[k] = (D.n[k] || 0) + 1; D.log.push([+X.clock.toFixed(1), k, x || '']); if (D.log.length > 80) D.log.shift(); X.fire('cool', { k: 'touch', touch: k, x }); };
  let frozen = false; X.on('freeze', () => { frozen = true; }); X.on('held', () => { frozen = false; }); X.on('start', () => { frozen = false; whisper = false; D.best = null; });
  const busy = () => frozen || X.frozen || X.away, free = () => /^(hello|alive|wait|ask|watch|end|done|dance|free|you|lab)/.test(X.part.n);   /* echo only between tasks, never in a judged moment */

  /* ---------- her lines of the touches (own folder, the engine's one mouth, only into a free mouth) ---------- */
  const VO = new URL('../voice-cool/', import.meta.url).href, vbuf = {}; let LN = null;
  const voice = (async () => { try { LN = await fetch(VO + 'lines.json').then(r => r.json()); } catch (e) { LN = {}; } })();
  async function load(n) { const ac = X.AC; if (!ac || vbuf[n] || !LN || !LN[n]) return; try { vbuf[n] = await fetch(VO + n + '.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)); } catch (e) { } }
  function say(n) { const l = LN && LN[n]; if (!l || X.talking) return 0; if (X.LINES[n]) return X.say(n, 0) || 0; if (!vbuf[n] && !X.FILM) { load(n); return 0; } return X.say(n, 0, { t: l.t, m: l.m, d: l.d, buf: vbuf[n], by: 'cool', free: true }) || 0; }
  X.on('start', () => { voice.then(() => ['c_jump', 'c_psst', 'c_shake', 'c_shake2'].forEach(load)); });

  /* ---------- his picture: trails and the ring of a hit ---------- */
  const TR = [[], []], RINGS = []; let lastDraw = 0;
  if ((ON.trails || ON.thump) && !calm) { const prev = X.youDraw; X.youDraw = (g, K, o) => { if (prev) prev(g, K, o); const t0 = performance.now(), t = X.clock;
    if (ON.trails && K) { [K.wrR, K.wrL].forEach((p, i) => { const a = TR[i]; if (!p) { a.length = 0; return; } if (t !== lastDraw) { a.push([p[0], p[1], t, cl((S.v[i] - 1.1) / 2.5)]); while (a.length > 14 || a.length && t - a[0][2] > .45) a.shift(); }
        if (a.length < 3) return; g.save(); g.globalCompositeOperation = 'lighter'; const n = a.length, L = [], R = [];
        for (let j = 0; j < n; j++) { const c = a[j], pv = a[Math.max(0, j - 1)], nx = a[Math.min(n - 1, j + 1)]; let dx = nx[0] - pv[0], dy = nx[1] - pv[1]; const l = Math.hypot(dx, dy) || 1, w = (1.2 + 6.5 * j / (n - 1)) * (.35 + .65 * c[3]); dx /= l; dy /= l; L.push([c[0] - dy * w, c[1] + dx * w]); R.push([c[0] + dy * w, c[1] - dx * w]); }
        const k = Math.max(...a.map(c => c[3])); if (k > .03) { for (const [col, al, sc] of [['#ffb02e', .22, 1.9], ['#ffd23f', .5, 1], ['#fff6cf', .55, .4]]) { g.globalAlpha = al * k; g.fillStyle = col; g.beginPath(); const c0 = a[0]; g.moveTo(c0[0], c0[1]); for (let j = 1; j < n; j++) g.lineTo(a[j][0] + (L[j][0] - a[j][0]) * sc, a[j][1] + (L[j][1] - a[j][1]) * sc); for (let j = n - 1; j >= 1; j--) g.lineTo(a[j][0] + (R[j][0] - a[j][0]) * sc, a[j][1] + (R[j][1] - a[j][1]) * sc); g.closePath(); g.fill(); } }
        g.restore(); }); }
    if (ON.thump && K) { for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i], age = (t - r.t) / .32, p = r.hand ? K.wrL : K.wrR; if (age >= 1 || !p) { if (age >= 1) RINGS.splice(i, 1); continue; } const e = 1 - Math.pow(1 - age, 3), rad = 7 + (14 + 12 * r.k) * e; g.save(); g.globalAlpha = (1 - age) * .9; g.strokeStyle = '#34205f'; g.lineWidth = 5 * (1 - age) + 2; g.beginPath(); g.arc(p[0], p[1], rad, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 3.5 * (1 - age) + 1; g.beginPath(); g.arc(p[0], p[1], rad, 0, 7); g.stroke(); g.restore(); } }
    lastDraw = t; cost('draw', t0); }; X.youLive = true; }

  /* ---------- thump and room: his own hits feel strong ---------- */
  let roomAt = -9, cheerAt = -9;
  SEE.onHit(e => { const t0 = performance.now(); if (busy() || !X.started) return;
    if (e.ok && e.at) D.bestHit = { t: X.clock, peak: e.peak }; if (e.ok && S.pts && (!D.best || e.peak >= D.best.peak)) D.best = { peak: e.peak, pts: S.pts.map(p => [p.x, p.y, p.visibility]), a: X.vid && X.vid.videoHeight ? X.vid.videoWidth / X.vid.videoHeight : 4 / 3 };
    if (!e.ok || X.coolQuiet) { cost('hit', t0); return; }
    if (ON.thump && !X.talking) { snd('boom', .28 + .3 * e.k, 1.1 + .3 * e.k); RINGS.push({ t: X.clock, hand: e.hand, k: e.k }); note('thump', e.peak); }
    if (ON.room && e.k > .33 && X.clock - roomAt > .5) { roomAt = X.clock; X.gold = Math.max(X.gold || 0, .4 + .4 * e.k); if (X.cheer && X.clock - cheerAt > 3) { cheerAt = X.clock; X.cheer('small'); } note('room', e.peak); }
    cost('hit', t0); });

  /* ---------- echo: she answers him ---------- */
  let base = null, upAt = 0, jumpAt = -9, hop = 0, upHold = 0, upsAt = -9, armK = 0, armT = 0, closeT = 0, whisper = false, lean = 0, leanT = 0, lastHist = null, hooked = false;
  function echo(dt) {
    if (!ON.echo || !X.started || busy() || S.src !== 'cam' || !S.seen || !S.mid) { upHold = closeT = 0; return; } const t = X.clock, h = S.hist[S.hist.length - 1];
    if (h && h !== lastHist) { lastHist = h; const y = S.mid[1]; base = base == null ? y : base + (y - base) * (y > base ? .03 : .2);   /* his own standing height: follows down fast, up slowly, so a jump stands out */
      if (!upAt && y - base > .28 && t - jumpAt > 4) upAt = t; else if (upAt) { if (t - upAt > .7) { upAt = 0; base = y; } else if (y - base < .1) { upAt = 0; jumpAt = t; if (free()) { if (!calm) hop = .45; if (X.cheer) X.cheer('small'); X.smile = 1; snd('whoosh', .5); if ((D.n.jump || 0) < 2) say('c_jump'); note('jump'); } } } }
    const both = SEE.place(0) === 'up' && SEE.place(1) === 'up'; upHold = both ? upHold + dt : 0; if (upHold > .4 && t - upsAt > 6 && free() && !X.talking) { upsAt = t; armT = 1.3; X.smile = 1; note('handsup'); }
    closeT = S.wide > .42 ? closeT + dt : 0; if (closeT > 1.2 && !whisper && free() && !X.talking) { whisper = true; leanT = 2.4; say('c_psst'); note('close'); }
  }
  /* her answer is put on the finished pose (only on a page with the move add-on: the engine calls the hook there) */
  const hook = () => { if (hooked || !X.CFG.move || !ON.echo) return; hooked = true; const h0 = X.poseHook, up = () => { const a = X.pose(); X.arm(a, true, ...PLACES.up); X.arm(a, false, ...PLACES.up); return a; }; let upP = null;
    X.poseHook = (p, dt) => { if (h0) h0(p, dt); if (busy()) { hop = armT = leanT = 0; return; } const t0 = performance.now();
      if (hop > 0) { hop -= dt; const k = Math.sin(cl(1 - hop / .45) * Math.PI); X.hip(p, 0, .07 * k, 0); }
      armT = Math.max(0, armT - dt); armK += ((armT > .2 ? 1 : 0) - armK) * Math.min(1, dt * 9); if (armK > .02) { upP = upP || up(); X.blendArms(p, upP, armK); }
      leanT = Math.max(0, leanT - dt); lean += ((leanT > .3 ? 1 : 0) - lean) * Math.min(1, dt * 4); if (lean > .02) X.body(p, 0, .16 * lean, 0);
      cost('pose', t0); }; };

  /* ---------- the secret handshake (a game offers it; nobody is held: 3 s a move, a tap skips, then she does it alone, gladly) ---------- */
  const MOVES = [['HAND UP', ['up', 'down'], () => SEE.place(0) === 'up' || SEE.place(1) === 'up'], ['BOTH UP', ['up', 'up'], () => SEE.place(0) === 'up' && SEE.place(1) === 'up'], ['WIDE', ['out', 'out'], () => SEE.place(0) === 'out' && SEE.place(1) === 'out'], ['ROOF', ['corner', 'corner'], () => SEE.place(0) === 'corner' && SEE.place(1) === 'corner'], ['HAND UP', ['down', 'up'], () => SEE.place(0) === 'up' || SEE.place(1) === 'up']];
  const css = document.createElement('style'); css.textContent = `
#cksh{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);transform:translateX(-50%);top:calc(var(--hy,50vh) - 46px);z-index:5;display:flex;gap:6px;pointer-events:none}#cksh[hidden],#ckcard[hidden]{display:none}
#cksh i{font:800 14px/1 "Baloo 2","Nunito",system-ui,sans-serif;font-style:normal;padding:7px 9px;border-radius:12px;background:#34205fd9;color:#fff;border:2px solid #ffffff88}#cksh i.now{background:#ffd23f;color:#34205f;border-color:#34205f}#cksh i.ok{background:#5dff9a;color:#34205f;border-color:#34205f}
#ckcard{position:fixed;left:calc(var(--hx,0px) + 12px);bottom:calc(var(--lb,48px) + 70px);z-index:7;display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:8px 12px 8px 8px;box-shadow:0 4px 0 #34205f55;font:800 16px/1.15 "Baloo 2","Nunito",system-ui,sans-serif;color:#34205f}
#ckcard canvas{width:66px;height:88px;border-radius:10px;display:block}#ckcard button{border:0;border-radius:999px;min-height:48px;padding:0 18px;background:#ffd23f;color:#34205f;font:inherit;cursor:pointer}#ckcard button:focus-visible{outline:4px solid #34205f}
.cksn{position:fixed;top:-12px;z-index:1;pointer-events:none;border-radius:50%;opacity:.8;animation:cksn linear infinite}@keyframes cksn{to{transform:translate(var(--dx,10px),calc(var(--nh,50vh) + 20px)) rotate(var(--rot,0deg))}}
@media (prefers-reduced-motion: reduce){.cksn{animation:none;top:calc(var(--nh,50vh)*var(--py,.2))}}`; document.head.append(css);
  const mk = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.hidden = true; e.innerHTML = html; document.body.append(e); return e; }, shE = mk('cksh'), cardE = mk('ckcard'); shE.setAttribute('aria-hidden', 'true');
  let taps = 0; addEventListener('pointerdown', () => { taps++; });
  function* shake() {
    if (!ON.shake) return 0; const m = MEM.get('cool.shake', { n: 0, day: '' }), day = new Date().toISOString().slice(0, 10), grew = m.day !== day && m.n < MOVES.length, n = Math.min(MOVES.length, Math.max(1, m.n + (grew ? 1 : 0))), fg = S.src === 'finger';
    MEM.set('cool.shake', { n, day }); shE.innerHTML = MOVES.slice(0, n).map(v => `<i>${v[0]}</i>`).join(''); shE.hidden = false; const els = [...shE.children]; let got = 0; note('shake', n);
    const w0 = X.clock; while (X.talking && X.clock - w0 < 5) yield .05; say('c_shake'); yield .2; while (X.talking && X.clock - w0 < 9) yield .05;
    for (let i = 0; i < n; i++) { const [, pose, ok] = MOVES[i]; els[i].className = 'now'; X.go(() => { const p = X.MV.idle(X.clock); X.arm(p, true, ...PLACES[pose[0]]); X.arm(p, false, ...PLACES[pose[1]]); return p; }, .12); snd('tick', .8, 1 + .08 * i);
      const t0 = X.clock, tp = taps; let hold = 0, done = false; while (X.clock - t0 < 2.4) { yield .03; if (fg ? taps > tp : S.seen && ok()) { hold += .03; if (fg || hold > .25) { done = true; break; } } else { hold = 0; if (!fg && taps > tp) break; } }
      if (done) { got++; els[i].className = 'ok'; snd('beep', .7, 1 + .1 * i); } else els[i].className = ''; yield .15; }
    if (got) { snd('ding', .9, 1.2); X.gold = .8; X.burst(30, 0, 1.1, .35, 1.1); if (X.cheer) X.cheer('small'); } /* no child, no fanfare: she finishes it alone with a smile */ X.smile = 1; X.go(X.mover('idle'), .4); if (grew && n > 1) { yield .3; say('c_shake2'); } yield .9; shE.hidden = true; X.fire('cool', { k: 'shake', n, got }); return got;
  }

  /* ---------- the pose card: his body points as a figure of light. No photo is taken; the card is made only from the tracker's points, and saved only by his tap ---------- */
  const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  function drawCard(c, title) { const b = D.best; if (!b) return false; const g = c.getContext('2d'), w = c.width, h = c.height, P = b.pts, ok = i => P[i][2] > .5;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2473'); gr.addColorStop(1, '#1b1238'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const use = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].filter(ok); if (use.length < 5) return false; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of use) { const x = (1 - P[i][0]) * b.a, y = P[i][1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const sw = Math.hypot((P[11][0] - P[12][0]) * b.a, P[11][1] - P[12][1]); y0 -= sw * .7; const sc = Math.min(w * .8 / (x1 - x0 || 1), h * .66 / (y1 - y0 || 1)), ox = w / 2 - (x0 + x1) / 2 * sc, oy = h * .17 - y0 * sc, X_ = i => (1 - P[i][0]) * b.a * sc + ox, Y_ = i => P[i][1] * sc + oy, lw = Math.max(3, sw * sc * .16);
    g.lineCap = 'round'; for (const [col, k, al] of [['#ffb02e', 3.2, .25], ['#ffd23f', 1.5, .8], ['#fffbe8', .5, 1]]) { g.strokeStyle = col; g.globalAlpha = al; g.lineWidth = lw * k; g.beginPath(); for (const [a, c2] of BONES) if (ok(a) && ok(c2)) { g.moveTo(X_(a), Y_(a)); g.lineTo(X_(c2), Y_(c2)); } g.stroke(); if (ok(0)) { g.beginPath(); g.arc(X_(0), Y_(0), sw * sc * .36, 0, 7); g.stroke(); } }
    g.globalAlpha = 1; g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.font = `800 ${Math.round(w * .105)}px "Baloo 2",system-ui,sans-serif`; g.fillText(title, w / 2, h * .93); g.fillStyle = '#ffffffaa'; g.font = `700 ${Math.round(w * .05)}px "Nunito",system-ui,sans-serif`; g.fillText('A drawing of my pose. Not a photo.', w / 2, h * .985); return true; }
  function card(title) { if (!ON.card) return false; const small = document.createElement('canvas'); small.width = 132; small.height = 176; if (!drawCard(small, title)) return false; cardE.innerHTML = ''; const b = document.createElement('button'); b.textContent = 'Keep my pose drawing'; cardE.append(small, b); cardE.hidden = false; note('card', title);
    b.onclick = () => { const big = document.createElement('canvas'); big.width = 720; big.height = 960; drawCard(big, title); big.toBlob(bl => { if (!bl) return; const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'nova-pose-card.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); MEM.stat('cool.card.kept'); b.textContent = 'Saved'; b.disabled = true; }; return true; }
  X.on('start', () => { cardE.hidden = true; shE.hidden = true; });
  /* his body at a moment a game counted as clean is a better card than a hit seen by chance */
  X.on('lift', d => { if (d && S.pts && (d.grade === 'perfect' || !D.best)) D.best = { peak: 99, pts: S.pts.map(p => [p.x, p.y, p.visibility]), a: X.vid && X.vid.videoHeight ? X.vid.videoWidth / X.vid.videoHeight : 4 / 3 }; });

  /* ---------- favourite game ---------- */
  function fav(id) { if (!ON.fav) return false; const all = ['boom', 'robot', 'mirror'].map(g => [g, (MEM.game(g) || {}).n || 0]), me = all.find(a => a[0] === id); const yes = !!me && me[1] >= 3 && all.every(a => a[0] === id || a[1] < me[1]); if (yes) note('fav', id); return yes; }

  /* ---------- season: a few small pieces in her room, at the sides, never on her face ---------- */
  if (ON.season) { const d = new Date(), m = d.getMonth(), day = d.getDate(), kind = m === 11 || m < 2 ? 'snow' : m < 5 ? 'petal' : m < 8 ? 'fly' : 'leaf', ny = m === 0 && day <= 7 || m === 11 && day === 31, COL = { snow: ['#ffffff', '#e8f4ff'], petal: ['#ffc7e3', '#ffe1ef'], fly: ['#fff6a8', '#ffe46b'], leaf: ['#ffb45c', '#e8823a'] }[kind]; let s = 5;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < (X.LITE ? 6 : 10); i++) { const e = document.createElement('span'), side = i % 2, gold = ny && i % 3 === 0, z = 4 + rnd() * 5; e.className = 'cksn'; e.setAttribute('aria-hidden', 'true');
      e.style.cssText = `left:calc(var(--nw,100vw)*${(side ? .8 + rnd() * .18 : .02 + rnd() * .18).toFixed(3)});width:${z}px;height:${gold ? z * 1.6 : z}px;background:${gold ? '#ffd23f' : COL[i % 2]};border-radius:${gold ? '2px' : kind === 'leaf' || kind === 'petal' ? '60% 10%' : '50%'};animation-duration:${(9 + rnd() * 9).toFixed(1)}s;animation-delay:-${(rnd() * 14).toFixed(1)}s;--dx:${Math.round(rnd() * 30 - 15)}px;--rot:${Math.round(rnd() * 360)}deg;--py:${rnd().toFixed(2)}`; document.body.append(e); } D.season = kind + (ny ? '+newyear' : ''); }

  X.cool = { on: ON, shake, card, fav, say, snd, see: SEE };
  return { before(dt) { const t0 = performance.now(); hook(); SEE.see(); echo(dt); D.frames++; cost('tick', t0); } };
}
