/* COOL KIT (1 Jan 2027, lane n54-cool): what the small games share. Plan: claude/PLAN-COOL.md, notes: tools/n3d/cool/README.md.
   Nothing is re-implemented: the body points come from the engine's tracker (pl.pts), the lights are the cue kit's (cuekit.js, drawn through the door of mods/cues.js: API.youDraw),
   every line goes through the engine's one mouth (talkkit.js -> API.say), saved play goes through memory.js.
   SEEING (one ruler for every game): sw = his own shoulder width in the picture. Each hand is read against its OWN shoulder (walking and swaying cancel), y up, x away from the body.
     S.hand[0] = his right hand (tracker point 16; on the right of the mirrored picture; her LEFT arm mirrors it), S.hand[1] = his left hand (point 15). null = not surely seen (sureness .6, inside the picture).
     S.head = nose against the middle of the shoulders, S.mid = the middle of the shoulders, S.v[i] = hand speed in sw a second, S.noise = his own shake in quiet moments.
     Finger (no camera): the finger is hand 0, the whole screen is 5 sw wide. Robot: the hands are made from the engine's simple arm numbers.
   HIT = a hand goes faster than BAR.soft and then stops dead (under the stop bar, which is 2 x his own shake + .3, between .6 and 1.1) within .35 s.
     ok = its top speed reached BAR.hit (2.2 sw a second [CLI-FILL]; a game may ease it to 1.45 for a child whose hits are small). Waving on and on (over 1.1 s above the bar) is not a hit.
   Numbers marked [CLI-FILL] are our own choice, tried on pretend children only (tools/n3d/cool/robot.cjs). */
import { makeTalk, banner } from './talkkit.js';
import { drawYouCues, bodyBands } from './cuekit.js';
import { MEM } from './memory.js';
export { banner, MEM };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const PLACES = { up: [[.22, 1, .1], [.08, 1, .16]], out: [[1, .02, .1], [1, .06, .16]], down: [[.24, -1, .1], [.14, -1, .16]], corner: [[1, 0, .1], [.04, 1, .2]] };   /* her arm for each place: upper arm, forearm (x away from the body, y up, z to the camera) */

/* SEEING, one for the page: the games and the touches (mods/cool.js) share it */
export function makeSee(X) {
  if (X.__coolSee) return X.__coolSee; const { pl } = X;
  const S = { src: '', seen: false, hand: [null, null], v: [0, 0], vr: [0, 0], head: null, mid: null, wide: 0, noise: .3, idle: 0, hist: [], pts: null, stars: 0, count: 0, log: [] }, BAR = { hit: 2.2, soft: 1.3, min: 1.45 };
  const hitFns = [], softFns = [], waveFns = []; let lastK = null, lastT = 0, movedAt = 0, swS = 0, swT = -9;
  const HS = [0, 1].map(() => ({ arm: false, low: 0, peak: 0, tUp: 0, tLast: 0, cool: -9 })); const P2 = [null, null];
  function detect(t) {
    const stop = cl(S.noise * 2.4 + .35, .7, 1.4), soft = Math.max(BAR.soft, S.noise * 3.2), hit = Math.max(BAR.hit, S.noise * 4.8); S.bars = [stop, soft, hit];
    for (const i of [0, 1]) { const s = HS[i], v = S.vr[i]; if (!S.hand[i]) { s.arm = false; continue; }
      if (v > soft) { if (!s.arm && t > s.cool) { s.arm = true; s.peak = 0; s.tUp = t; } if (s.arm) { s.low = 0; s.peak = Math.max(s.peak, v); s.tLast = t; if (t - s.tUp > 1.1) { s.arm = false; s.cool = t + .4; for (const f of waveFns) f({ t, hand: i, peak: s.peak }); } } }
      else if (s.arm && v < stop && ++s.low < 2) { /* one slow picture can be a turn of the hand; two in a row is a stop */ for (const f of softFns) f({ t: t - .07, hand: i, peak: s.peak }); }
      else if (s.arm && v < stop) { s.arm = false; s.low = 0; s.cool = t + .28; const h = S.hand[i], rest = pl.src !== 'finger' && h[1] < -.9 && h[0] < .7;   /* the hand ends hanging by the body: the arm only fell back, that is no hit */
        const e = { t: t - .13 /* the camera sees the stop about .13 s late (two pictures) [CLI-FILL] */, seen: t, hand: i, peak: +s.peak.toFixed(2), ok: s.peak >= hit && !rest, rest, k: cl((s.peak - hit) / hit), at: h.slice() }; S.lastHit = e; if (rest) s.cool = t; /* an arm that fell back does not block the next hit */ else for (const f of hitFns) f(e); }
      else if (s.arm && t - s.tLast > .35) s.arm = false; }
  }
  function sample(t, hand, head, mid) {
    const dt = cl(t - lastT, .02, .4); lastT = t;
    /* speed over two camera pictures (one picture apart doubles the tracker's shake), then eased */
    for (const i of [0, 1]) { const h = hand[i], p = S.hand[i], q = P2[i]; if (h && p) { const o = q && t - q[2] < .3 ? q : [p[0], p[1], t - dt]; S.vr[i] = Math.hypot(h[0] - o[0], h[1] - o[1]) / Math.max(.03, t - o[2]); S.v[i] = S.v[i] * .4 + S.vr[i] * .6; } else S.v[i] = S.vr[i] = 0; P2[i] = p ? [p[0], p[1], t - dt] : null; S.hand[i] = h; }
    S.head = head; S.mid = mid; S.hist.push({ t, h: [hand[0], hand[1]], head, mid }); while (S.hist.length && S.hist[0].t < t - 4) S.hist.shift();
    const q = Math.max(S.v[0], S.v[1]), qr = Math.max(S.vr[0], S.vr[1]); if (qr < 1.2) S.noise += (qr - S.noise) * .05; if (q > Math.max(1, S.noise * 3)) movedAt = t; else if (S.hist.length > 8 && (S.hist.length & 3) === 0) { const m = Math.max(travel(h => h.h[0], 1) || 0, travel(h => h.h[1], 1) || 0); if (m > .3 + S.noise * .5) movedAt = t; }   /* slow moves count as moving too (a shy child) */ detect(t);
  }
  function see() {
    const t = X.clock; S.src = pl.src; S.idle = t - movedAt;
    if (pl.src === 'cam') {
      const k = pl.pts; if (k === lastK) return; lastK = k; S.pts = k && pl.seen ? k : null;
      const ok = (i, m = .5) => k[i].visibility > m && k[i].x > .01 && k[i].x < .99 && k[i].y > .01 && k[i].y < .99;
      if (!k || !pl.seen || !(ok(11) && ok(12))) { S.seen = false; S.face = !!(k && k[0].visibility > .5); S.hand = [null, null]; S.v = [0, 0]; S.vr = [0, 0]; S.head = null; return; }
      const A = X.vid && X.vid.videoHeight ? X.vid.videoWidth / X.vid.videoHeight : 4 / 3, swN = Math.max(.02, Math.hypot((k[11].x - k[12].x) * A, k[11].y - k[12].y)), d = Math.sign(k[12].x - k[11].x) || -1; swS = swS && t - swT < 2 ? swS + (swN - swS) * .1 : swN; swT = t; const sw = swS;   /* the ruler is the SLOW shoulder width: one shaky picture must not look like movement (a small child far away: the width itself shakes by 6 %) */
      const rel = (w, s, dir) => ok(w, .6) ? [(k[w].x - k[s].x) * A / sw * dir, -(k[w].y - k[s].y) / sw] : null, mx = (k[11].x + k[12].x) / 2, my = (k[11].y + k[12].y) / 2;
      S.seen = true; S.sw = sw; S.wide = Math.abs(k[11].x - k[12].x); S.hips = ok(23) && ok(24);
      sample(t, [rel(16, 12, d), rel(15, 11, -d)], ok(0) ? [(k[0].x - mx) * A / sw, -(k[0].y - my) / sw] : null, [mx * A / sw, -my / sw]);
    } else { if (t - lastT < .033) return; S.pts = null; S.wide = 0;
      if (pl.src === 'finger') { const f = X.finger; S.seen = !!f; sample(t, [f ? [f[0] * 2.5, f[1] * 2.5] : null, null], null, [0, 0]); }
      else { const n = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }; S.seen = pl.seen; sample(t, [0, 1].map(i => { const u = n(pl.arms[i][0]), f = n(pl.arms[i][1]); return [(u[0] + f[0]) * .8, (u[1] + f[1]) * .8]; }), [0, .9], [0, 0]); } }
  }
  /* how far something travelled in the last `sec` seconds (the widest of left-right and up-down, the wildest picture left out). get(h) -> [x, y] or null */
  function travel(get, sec) { const t0 = X.clock - sec, q = S.hist.filter(h => h.t >= t0).map(get).filter(Boolean); if (q.length < 4) return null; let m = 0; for (const c of [0, 1]) { const v = q.map(p => p[c]).sort((a, b) => a - b), n = v.length, cut = n >= 10 ? 1 : 0; m = Math.max(m, v[n - 1 - cut] - v[cut]); } return m; }
  const trav = { hand: (i, sec) => travel(h => h.h[i], sec), head: sec => travel(h => h.head, sec), mid: sec => travel(h => h.mid, sec) };
  /* where an arm is: up | corner | out | down | '' (between). The finger stands for both arms: high = up, low = down, far to a side = out */
  function place(i) {
    if (pl.src === 'finger') { const f = X.finger; if (!f) return ''; return f[1] > .4 ? 'up' : f[1] < -.4 ? 'down' : Math.abs(f[0]) > .45 ? 'out' : ''; }
    const h = S.hand[i]; if (!h) return ''; const [x, y] = h; return y > .9 && x < .6 ? 'up' : y >= .35 && x >= .5 ? 'corner' : x > .8 && y > -.5 && y < .35 ? 'out' : y < -.6 ? 'down' : '';
  }
  const gone = () => pl.src === 'cam' && !S.seen, finger = () => pl.src === 'finger';

  return X.__coolSee = { S, BAR, see, trav, place, gone, finger, onHit: f => hitFns.push(f), onWave: f => waveFns.push(f) /* a hand that flies for over a second without a stop */, onSoft: f => softFns.push(f) /* the first slow picture after a fast move: a stop that is not sure yet (for a sound that must not come late) */ };
}
/* SOUND: small synth sounds of the games and the touches (never her voice) */
export function makeSnd(X) {
  const dest = () => { try { return X.out ? X.out() : X.AC.destination; } catch (e) { return X.AC.destination; } };
  let noiseB = null; const noise = ac => noiseB || (noiseB = (() => { const b = ac.createBuffer(1, 4410, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); return b; })());
  function snd(kind, vol = 1, a = 1) {
    X.fire('snd', { n: 'ck_' + kind, g: vol }); const ac = X.AC; if (!ac || X.MUTE || ac.state !== 'running') return; const t = ac.currentTime, g = ac.createGain(); g.connect(dest());
    const osc = (type, f0, f1, d, v) => { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); e.gain.setValueAtTime(v * vol, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e).connect(g); o.start(t); o.stop(t + d + .02); };
    const hiss = (d, v, hp = 2000) => { const n = ac.createBufferSource(), e = ac.createGain(), f = ac.createBiquadFilter(); n.buffer = noise(ac); f.type = 'highpass'; f.frequency.value = hp; e.gain.setValueAtTime(v * vol, t); e.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(f).connect(e).connect(g); n.start(t); n.stop(t + d + .02); };
    if (kind === 'boom') { osc('sine', 150 * a, 40, .2, .95); osc('triangle', 90, 45, .34, .5); hiss(.06, .5, 1200); }
    else if (kind === 'snare') { osc('triangle', 220, 140, .12, .4); hiss(.16, .6, 1800); }
    else if (kind === 'tick') { osc('square', 1400 * a, 1400 * a, .04, .16); }
    else if (kind === 'tss') { hiss(.09, .2, 6000); }
    else if (kind === 'servo') { osc('sawtooth', 240 * a, 330 * a, .09, .1); }
    else if (kind === 'beep') { osc('square', 880 * a, 880 * a, .09, .14); osc('square', 1320 * a, 1320 * a, .12, .1); }
    else if (kind === 'down') { osc('sawtooth', 420, 70, .9, .16); }
    else if (kind === 'ding') { osc('sine', 1046 * a, 1046 * a, .3, .3); osc('sine', 1568 * a, 1568 * a, .4, .2); }
    else if (kind === 'whoosh') { hiss(.22, .3, 900); }
  }
  return snd;
}

export function makeCool(X, G) {
  const { pl, $ } = X, K = makeTalk(X), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEE = makeSee(X), { S, BAR, see, trav, place, gone, finger } = SEE, snd = makeSnd(X), layers = [];

  /* ---------- screen: stars in his half, the pop word on the turn sign, the ending card ---------- */
  const css = document.createElement('style'); css.textContent = `
#ckst{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw) - 10px);transform:translateX(-100%);top:calc(var(--hy,50vh) + 8px);z-index:5;display:flex;gap:4px;pointer-events:none;font:800 28px/1 system-ui,sans-serif;color:#ffffff66;text-shadow:0 2px 0 #34205f,0 0 6px #34205f}
#ckst[hidden],#ckend[hidden]{display:none}#ckst i{font-style:normal}#ckst i.on{color:#ffd23f}#ckst i.pop{animation:ckpop .7s cubic-bezier(.2,1.6,.4,1)}@keyframes ckpop{0%{transform:scale(.3)}55%{transform:scale(1.9)}100%{transform:scale(1)}}
#ckend{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);top:calc(var(--hy,50vh) + var(--hh,50vh)/2);transform:translate(-50%,-50%);z-index:6;width:min(calc(var(--hw,100vw) - 32px),420px);box-sizing:border-box;background:#fff;color:#34205f;border-radius:24px;padding:14px 16px 16px;text-align:center;box-shadow:0 6px 0 #34205f55;font-family:"Baloo 2","Nunito",system-ui,sans-serif;pointer-events:none}
#ckend .n{font-weight:800;font-size:clamp(44px,13vw,72px);line-height:1;color:#ff8a1f}#ckend .n small{font-size:.42em;color:#34205f;margin-left:.25em}
#ckend .l{font-weight:700;font-size:clamp(16px,4.6vw,20px);line-height:1.2;margin-top:4px;min-height:1.2em}
#ckend .c{display:flex;justify-content:center;gap:8px;margin-top:10px}#ckend .c i{width:34px;height:34px;border-radius:50%;background:#ece6fb;border:3px solid #d5caf3;box-sizing:border-box;font-style:normal;font-size:18px;line-height:28px;color:transparent}
#ckend .c i.on{background:#ffd23f;border-color:#34205f;color:#34205f}#ckend .c i.new{animation:ckpop .7s cubic-bezier(.2,1.6,.4,1)}#ckend .c i.open{border-style:dashed;border-color:#ff8a1f;animation:ckglow 1.2s ease-in-out infinite}@keyframes ckglow{50%{box-shadow:0 0 0 6px #ffd23f66}}
#ckend .p{margin-top:10px;font-weight:800;font-size:clamp(16px,4.4vw,19px);background:#34205f;color:#fff;border-radius:14px;padding:7px 10px}#ckend .p[hidden]{display:none}
body.ckdemo #say#say#say#say{visibility:hidden!important}
#ckend .s{display:flex;flex-direction:column;gap:2px;margin-top:8px;font-weight:800;font-size:clamp(14px,4vw,17px);text-align:left;width:max-content;margin-left:auto;margin-right:auto}#ckend .s span{color:#b9addb}#ckend .s span.on{color:#34205f}#ckend .s span.on::first-letter{color:#ffb300}#ckend .d{font-weight:700;font-size:12px;color:#7a6aa8;margin-top:3px}
@media (prefers-reduced-motion: reduce){#ckst i.pop,#ckend .c i.new,#ckend .c i.open{animation:none}}`; document.head.append(css);
  K.ui.style.display = 'none';   /* no AGAIN / NEXT on his picture: every step of a small game ends by itself, and Chat has Skip */
  const el = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.hidden = true; e.innerHTML = html; document.body.append(e); return e; };
  const stE = el('ckst'), endE = el('ckend'); stE.setAttribute('role', 'img'); endE.setAttribute('role', 'status');
  const N = G.stars || 3; stE.innerHTML = '<i>\u2605</i>'.repeat(N);
  const SN = G.starNames || [], got = [];
  function star(i) { if (S.stars >= N || got.includes(i) || finger() && S.stars >= 2 /* a finger is not a body: two stars at most */) return; got.push(i); S.stars++; if (SN[i]) setTimeout(() => word('\u2605 ' + SN[i], 1.4), 0);   /* every star is one thing he did; a star that was not earned is not skipped over */ [...stE.children].forEach((s, i) => { s.classList.toggle('on', i < S.stars); if (i === S.stars - 1) s.classList.add('pop'); }); stE.setAttribute('aria-label', S.stars + ' of ' + N + ' stars'); snd('ding', .8, 1 + .12 * S.stars); X.gold = .8; X.burst(26 + 10 * S.stars, 0, 1.05, .35, 1.2); X.smile = 1; if (X.cheer) X.cheer(S.stars >= N ? 'party' : 'big'); X.fire('stepdone', { id: G.id + ' star ' + S.stars }); }
  let popT = 0, popWas = null;
  /* one big word for a moment, on the one sign (never a second sign) */
  function word(t, sec = .9) { const s = K.sign; if (s.hidden || !s.lastChild) { X.big(t, '#ffd23f', sec); return; } if (popWas === null) popWas = s.lastChild.textContent; s.lastChild.textContent = t; s.classList.add('pop'); popT = X.clock + sec; }
  let fingerN = 0; /* a finger is not a body: by finger every second move counts, so it cannot outscore a child who dances */
  const counted = (part, grade = 'good') => { if (finger() && fingerN++ % 2) return; S.count++; X.fire('lift', { part, grade, n: S.count }); MEM.note({ facts: { [G.id]: S.count } }); };

  /* ---------- lights on his picture (the cue kit's own bands; a game hands over a cue state and, when it wants, its own bands) ---------- */
  X.youLive = true; { const prev = X.youDraw; X.youDraw = (g, Kp, o) => { if (prev) prev(g, Kp, o); for (const f of layers) f(g, Kp, o); }; }
  /* bands of one hand or the head, in the shape bodyBands gives back. side 0 = his right hand (K.wrR), 1 = his left (K.wrL) */
  function bands(Kp, maxY) { const b = bodyBands(Kp, 9, maxY), o = {}; if (b.head) o.head = b.head; if (b.shoulders) o.shoulders = b.shoulders; const sw = Kp.shL && Kp.shR ? Math.hypot(Kp.shL[0] - Kp.shR[0], Kp.shL[1] - Kp.shR[1]) : 40, r = cl(.19 * sw, 9, 20);
    [['handA', Kp.wrR], ['handB', Kp.wrL]].forEach(([n, p]) => { if (p) o[n] = { at: [[p[0], p[1], r, r * .62]], c: p, land: r * 1.32, ang: 0, reach: .9 }; }); if (Kp.wrL || Kp.wrR) { const h = [Kp.wrR, Kp.wrL].filter(Boolean); o.hands = { at: h.map(p => [p[0], p[1], r, r * .62]), c: h[0], land: r * 1.32, ang: 0, reach: .9 /* a small closing ring: two hands over the head must not hide his face */ }; } return o; }
  let bigW = null; const big = (t, sec = .55, col = '#ffd23f') => { bigW = { t, at: X.clock, sec, col }; };
  layers.push((g, Kp, o) => { if (!bigW) return; const a = (X.clock - bigW.at) / bigW.sec; if (a >= 1) { bigW = null; return; } const k = 1 + .45 * Math.max(0, 1 - a / .18); g.save(); g.translate(120, Kp && Kp.nose ? Math.max(30, Math.min(74, Kp.nose[1] - 58)) : 40); /* above his head, never on his face */ g.scale(k * .8, k * .8); g.globalAlpha = Math.min(1, (1 - a) * 3); g.font = `800 ${bigW.t.length > 3 ? 40 : 64}px "Baloo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#34205f'; g.strokeText(bigW.t, 0, 0); g.fillStyle = bigW.col; g.fillText(bigW.t, 0, 0); g.restore(); });
  const CS = { t: 0, b: .5, parts: [], rings: [], done: {}, cue: false, hit: null, near: null, dim: 0, rise: {}, calm: null, aura: 0 };
  layers.push((g, Kp, o) => { if (!Kp || !Kp.shL || !Kp.shR) return; CS.t = X.clock; drawYouCues(g, Kp, CS, { parts: ['head', 'shoulders', 'hands', 'handA', 'handB'], bands: bands(Kp, o.maxY), maxY: o.maxY, calm }); });

  /* ---------- her lines ---------- */
  const has = n => !!X.LINES[n];
  function* line(n, o = {}) { if (!has(n)) { banner('Voice line missing: ' + n); yield .3; return; } yield* K.line(n, o); }
  const remark = n => has(n) ? K.say(n, 0) : 0;
  /* wait up to `sec` seconds, or until f() is true. Gives true when f came true. NEXT (button, chat) ends any wait */
  function* until(f, sec) { const t0 = X.clock; while (X.clock - t0 < sec) { if (K.S.skip) return false; if (f && f()) return true; yield .03; } return false; }

  /* ---------- hello: one short line, then HE does something inside 5 seconds (the explaining comes after his first move) ---------- */
  let visit = null, rec = null, goneT = 0; const FZ = { at: 0, calm: 0, cb: null, said: false };
  function* hello(o = {}) {
    rec = MEM.game(G.id) || { n: 0, last: 0, best: 0, hist: [], have: 0, day: '' }; visit = MEM.begin({ game: G.id, who: 'newnova' }); MEM.stat('cool.' + G.id + '.start');
    Object.assign(S, { stars: 0, count: 0 }); got.length = 0; fingerN = 0; kit.tiny = 0; FZ.at = 0; FZ.said = false; [...stE.children].forEach(s => s.className = ''); stE.hidden = true; endE.hidden = true; K.turn(''); K.ui.hidden = true; K.S.skip = K.S.again = false; goneT = 0;
    X.P('hello'); X.shot = 'alive'; X.smile = 1; if (o.first) o.first(); else X.go(X.mover('wave'), .35); yield .25;
    if (!rec.n && !finger()) kit.turn('you', 'MAKE SPACE');   /* the first time: two words on the sign while she says hello (no extra sentence before his first move) */
    yield* line(rec.n ? 'c_back' : 'c_hi', { pad: .05 }); if (o.after) o.after(); else X.go(X.mover('talk'), .4);
    if (finger()) yield* line('c_finger'); else if (gone() && !(yield* until(() => S.seen, 1.2))) { yield* line('c_where'); yield* until(() => S.seen, 7); }
    if (X.cool && X.cool.fav(G.id)) word('YOUR FAVOURITE!', 1.6); if (o.after) o.after(); K.S.skip = false; stE.hidden = false;
    if (window.UI && UI.say) UI.say('copy');   /* one layout for the whole play: she and he side by side, nothing jumps */
  }
  /* nobody in the picture for 25 s in a row: the game goes to its short, kind goodbye (no praise) */
  const absent = () => goneT > 25;

  /* ---------- the ending: short (skill game-endings): reward at once, one true line, one thing lands and one promise is shown, one last move, bye ---------- */
  let tap = 0; addEventListener('pointerdown', () => { tap++; });
  function* beat(sec) { const t0 = X.clock, n = tap; while (X.clock - t0 < sec && tap === n && !K.S.skip) yield .03; K.S.skip = false; }
  function* ending(o) {                                   // o: { unit: 'HITS', line: 'b_end', icon }
    const n = S.count, first = !rec.n, last = rec.last, day = new Date().toISOString().slice(0, 10), grew = n > 0 && rec.day !== day;
    const have = Math.min(5, rec.have + (grew ? 1 : 0)), R = { n: rec.n + 1, last: n, best: Math.max(rec.best, n), hist: [...rec.hist, n].slice(-5), have, day: grew ? day : rec.day };
    MEM.game(G.id, R); MEM.end({ done: true, won: S.stars >= N, stars: S.stars, facts: { [G.id]: n } }); if (n > 0 && MEM.stick('cool-' + G.id)) MEM.stat('cool.sticker'); MEM.stat('cool.' + G.id + '.end');   /* saved at the start of the ending: leaving now loses nothing */
    kit.turn(''); K.ui.hidden = true; stE.hidden = true; if (window.UI && UI.say) UI.say(null); X.P('end'); X.shot = 'alive'; popT = 0; tap = 0;
    /* 1 REWARD, at once; the thing that lands and the promise stand on the same card (nothing to read is needed: number, picture, sound) */
    endE.innerHTML = `<div class="n">${n > 0 ? n + `<small>${o.unit}</small>` : '\u2728'}</div><div class="l">${n > 0 ? (first ? 'Your first ' + o.unit.toLowerCase() + '!' : rec.n >= 4 ? 'Your best: ' + R.best : 'Last time ' + last + '. Today ' + n + '!') : 'Thanks for playing!'}</div><div class="s">${SN.map((t, i) => `<span class="${got.includes(i) ? 'on' : ''}">\u2605 ${t}</span>`).join('')}</div><div class="c">${Array.from({ length: 5 }, (_, i) => `<i class="${i < have ? 'on' : i === have ? 'open' : ''}${grew && i === have - 1 ? ' new' : ''}">${o.icon || '\u2605'}</i>`).join('')}</div><div class="d">days you played this game</div><div class="p">${n > 0 ? 'Your number to beat: ' + R.best : 'Next time: your first ' + o.unit.toLowerCase().replace(/s$/, '')}</div>`; endE.hidden = false;
    if (n > 0) { snd('ding', 1); X.snd('win', .8); X.gold = 1; X.burst(50, 0, 1.03, .38, 1.3); X.go(X.mover('cheer'), .25); X.smile = 1; if (X.party && S.stars >= N) X.party(3); } else { snd('ding', .4, .7); X.go(X.mover('wave'), .35); X.smile = .8; }
    X.fire('cool', { k: 'end', game: G.id, n, stars: S.stars, first, last }); yield* beat(1.0);
    /* 2 ONE TRUE LINE */
    X.go(X.mover('talk'), .3); if (n >= 3) { yield* line(!first && n > last && last > 0 ? 'c_beat' : o.line, { sure: true, pad: .1 }); } else yield* line('c_thanks', { sure: true, pad: .1 });   /* her sentence about what he did needs at least three counted moves */ yield* beat(1.2);
    /* 3 ONE LAST MOVE TOGETHER: the secret handshake (it grows by one move a visit), or both hands high. The card steps aside so he sees himself. The camera answers; if it sees nothing she does it alone, gladly */
    endE.hidden = true; X.halt(); let did = false;
    if (X.cool && X.cool.on.shake && !gone()) did = (yield* X.cool.shake()) > 0;
    else if (!gone()) { X.go(() => { const p = X.MV.idle(X.clock); X.arm(p, true, ...PLACES.up); X.arm(p, false, ...PLACES.up); return p; }, .25); yield* line('c_last', { sure: true, pad: 0 }); did = yield* until(() => tap > 0 || (!finger() && place(0) === 'up' && place(1) === 'up'), 3.5); snd('boom', did ? .9 : .5); X.gold = did ? 1 : .5; X.burst(did ? 44 : 18, 0, 1.2, .35, 1.3); yield .5; }
    X.fire('cool', { k: 'lastmove', up: did });
    /* 4 she says bye first, gladly; then the buttons of the page (Play again, All games) */
    X.go(X.mover('wave'), .35); yield* line('c_bye', { sure: true, pad: .2 }); X.go(X.mover('idle'), .5); if (X.cool && n > 0) X.cool.card((G.title || G.id).toUpperCase());
  }

  X.on('start', () => { endE.hidden = true; stE.hidden = true; CS.parts = []; CS.hit = CS.near = null; CS.cue = false; popT = 0; });
  const kit = { S, K, BAR, CS, MEM, see, trav, place, gone, finger, snd, star, word, counted, line, remark, until, hello, ending, layers, calm, get rec() { return rec; }, onHit: SEE.onHit, onSoft: SEE.onSoft, onWave: SEE.onWave,
    /* she stands in a shape: a = her left arm, b = her right arm (places); fade seconds */
    shape(a, b, fade = .12) { X.go(() => { const p = X.MV.idle(X.clock); X.arm(p, true, ...PLACES[a]); X.arm(p, false, ...PLACES[b]); return p; }, fade); },
    turn(who, words) { popT = 0; popWas = null; K.sign.classList.remove('pop'); document.body.classList.toggle('ckdemo', who === 'me'); K.turn(who, words); },
    /* a still child is invited in words ONCE a game (then the friends wave and she shows it again: something new, not the same sentence); an empty picture hears "step into the picture" at most twice */
    invite() { K.join(); X.fire('miss', { part: G.id, why: gone() ? 'gone' : 'still' }); if (kit.tiny++ < (gone() ? 2 : 1)) remark(gone() ? 'c_where' : 'c_tiny'); },
    /* the way in for a child who never stops (Robot, Mirror): she calls FREEZE; hands still for half a second inside 3 s = cb() */
    freezeCall(cb) { if (FZ.at) return; word('FREEZE!', 1.3); big('FREEZE!', .9, '#bfeaff'); snd('snare', .6); if (!FZ.said) { FZ.said = true; remark('b_freeze'); } FZ.at = X.clock; FZ.calm = 0; FZ.cb = cb; }, big,
    absent, music(on, k = 1) { if (on) { X.play(); X.songGain(k, .2); } else X.halt(); },
    /* the clock time of a beat of the song (whole numbers = the clicks) */
    beatAt: b => X.clock + (b - X.beat()) / ((X.CFG.song && X.CFG.song.bps) || 2),
    tick() { see(); if (FZ.at) { const d = Math.min(.1, X.clock - (kit.tT || X.clock)); FZ.calm = S.seen && Math.max(S.vr[0], S.vr[1]) < (S.bars ? S.bars[0] : .8) * 1.2 ? FZ.calm + d : 0; if (FZ.calm >= .5) { FZ.at = 0; if (FZ.cb) FZ.cb(); } else if (X.clock - FZ.at > 3) FZ.at = 0; } { const t = X.clock; goneT = gone() ? goneT + Math.min(.2, t - (kit.tT || t)) : 0; kit.tT = t; } K.tick(); if (popT && X.clock > popT) { popT = 0; const s = K.sign; s.classList.remove('pop'); if (popWas !== null && s.lastChild) s.lastChild.textContent = popWas; popWas = null; } if (K.sign.hidden) popWas = null; } };
  return kit;
}
