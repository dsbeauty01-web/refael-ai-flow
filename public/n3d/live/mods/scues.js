/* SMART CUES (lane n53, 1 Jan 2027). One shared cue file for Nova's camera games: the child knows without reading what she SEES on his body, what she WANTS, and HOW CLOSE he is.
   Owner, 1 Jan 2027: "We need smart detecting cues ... the little touch-ups that make Nova the coolest." Rules R1 to R14: tools/n3d/cues5/PLAN-CUES.md and the project skill cues-trying.
   (The older mods/cues.js is the cue-kit add-on of Freeze and Energy of 27 Dec. This file is new and has its own name.)
   Page json: "mods": [..., "scues"], or the ONE key "scues": 1 on a page of a known game (the engine loads it then; see engine.js). "?cues=old" = this file does nothing.
   Everything is drawn on one 2D canvas over the page (no 3D draw call), in CSS pixels, at the places the game itself gives for his body points and her bones.

   THE CALL LIST (window.CUES5, also API.cues5):
     seen()                 -> { state: 'ok'|'nobody'|'face'|'close'|'far'|'dark'|'side', hz, slow, sure } what she sees now. The badge and his quiet joint lights are drawn by themselves.
     want(part, side, move) -> part 'wrist'|'elbow'|'shoulder'|'knee'|'hip'|'ankle'|'body' · side 0 his left, 1 his right, 2 both · move 'raise'|'wave'|'hold'|'bounce'|'' (the ghost and the arrow).
                               The gold ring stands on HER joint and on HIS joint in the same picture. want(null) = nothing is wanted.
     near(v)                -> v 0..1 how close he is. The ring on the joint fills; from .6 "nearly" (tighter, brighter, a tick); a tone rises with it. Returns 'far'|'nearly'|'got', or false when she does not see the joint surely (then nothing is shown).
     hit(grade)             -> 'ok'|'good'|'perfect': flash, ring, 1 to 3 stars on the exact joint, a short sound. Returns false (and shows nothing) when she does not see the joint surely. There is no fail sign in this file.
     help(kinds)            -> one tip as a moving picture: 'bigger'|'other'|'slow'|'watch'|'higher'|'still'|'move'. Give a list, it takes the first that is not the tip shown last. Returns the kind.
     level 0 clean | 1 normal | 2 help · pace 1 or .75 (a game may count slower) · slow (tracker under 8 results a second) · state · log [[t, what, value]] · dbg (places of this picture, for the tests)
   Colours: white = she sees this joint · gold = she wants it · green = counted · ink edge under every line. Nothing red. Nothing on a face. */
const GOLD = '#ffd23f', HOT = '#ffe066', GREEN = '#5dff9a', INK = '#34205f', PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
/* his body points (MediaPipe numbers, [his left, his right]) and her bones. His LEFT is on the left of the screen (a mirror), so it is her RIGHT. */
const HIS = { wrist: [15, 16], elbow: [13, 14], shoulder: [11, 12], hip: [23, 24], knee: [25, 26], ankle: [27, 28] }, HER = { wrist: ['RightHand', 'LeftHand'], elbow: ['RightForeArm', 'LeftForeArm'], shoulder: ['RightArm', 'LeftArm'], hip: ['RightUpLeg', 'LeftUpLeg'], knee: ['RightLeg', 'LeftLeg'], ankle: ['RightFoot', 'LeftFoot'] };
const WORDS = { ok: 'I see you', nobody: 'Where are you?', face: 'Only your face', close: 'Step back', far: 'Come closer', dark: 'Too dark', side: 'Move over' };
const ICON = { ok: '<circle cx="12" cy="12" r="9" fill="#19a35b"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', other: '<circle cx="12" cy="12" r="9" fill="#ffb020"/><circle cx="12" cy="9" r="3" fill="#fff"/><path d="M6.5 19c.6-4 2.6-5.5 5.5-5.5s4.900 1.500 5.500 5.500" fill="#fff"/>' };
const CSS = `#c5c{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
#c5b{position:fixed;z-index:4;display:flex;align-items:center;gap:6px;height:32px;padding:0 12px 0 5px;border-radius:999px;background:#fffffff2;color:#34205f;font:800 16px/1 'Baloo 2','Nunito',system-ui,sans-serif;box-shadow:0 3px 0 #34205f40;white-space:nowrap;pointer-events:none;transition:opacity .25s,transform .25s;opacity:0}
#c5b[data-on="1"]{opacity:1}#c5b svg{width:24px;height:24px;flex:none}#c5b[data-s=ok] svg{animation:c5blink 2.4s ease-in-out infinite}#c5b:not([data-s=ok]) svg{animation:c5bob .9s ease-in-out infinite}
@keyframes c5blink{0%,86%,100%{transform:scale(1)}93%{transform:scale(1.18)}}@keyframes c5bob{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){#c5b svg{animation:none!important}}`;

export async function make(API) {
  if (API.Q.get('cues') === 'old') return {};                                   /* R14: the page as it was */
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const cv = document.createElement('canvas'); cv.id = 'c5c'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const bd = document.createElement('div'); bd.id = 'c5b'; bd.setAttribute('role', 'status'); bd.innerHTML = '<svg viewBox="0 0 24 24"></svg><span></span>'; document.body.append(bd);
  const g = cv.getContext('2d'), v3 = new API.T.Vector3(), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { level: 1, pace: 1, slow: false, hz: 0, state: 'nobody', shown: '', log: [], dbg: {}, refused: 0, hits: 0, tips: [], on: true, opt: { badge: true, dots: true, ...(typeof API.CFG.scues === 'object' ? API.CFG.scues : {}) } };
  let newRes = false, tipBoost = 0, W = null, hard = false, srcWas = '', camT = 0, nearV = 0, nearS = 0, nearT = -9, nearlyT = -9, toneT = -9, toneV = 0, wantT = 0, everNear = false, gotHit = false, streak = 0, misses = 0, tip = null, lastTip = '', fx = [], lastK = null, resT = -9, luma = 255, lumaT = -9, stT = 0, stC = 'nobody', helpT = 0, t = 0;
  const RT = [], HS = {}, lc = document.createElement('canvas'); lc.width = 8; lc.height = 6; const lg = lc.getContext('2d', { willReadFrequently: true });
  const note = (k, v) => { C.log.push([+t.toFixed(3), k, v]); if (C.log.length > 600) C.log.shift(); API.fire('cue5', { k, v }); };

  /* ---------- where things are ---------- */
  const pane = () => { const G = API.game; if (G && G.SH && G.SH.half) { const h = G.SH.half(); if (h && h.w) return h; } const y = API.$('you'), r = y && y.getBoundingClientRect(); return r && r.width > 40 && getComputedStyle(y).visibility !== 'hidden' ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: 0, y: 0, w: innerWidth, h: innerHeight }; };
  const raw = i => { const k = API.pl.pts, vid = API.vid, G = API.game; if (G && G.SH && G.SH.his) return G.SH.his(i); if (!k || !k[i] || !vid) return null; const y2 = API.$('yc2'), c2 = y2 && y2.style.display !== 'none' ? y2 : API.$('yc'), q = c2 && c2.getContext('2d'), c = q && q.__cam, m = q && q.__m || { x: 0, y: 0, k: 1 }; if (!c) return null;
    const r = c2.getBoundingClientRect(); return [r.left + (c.w - (k[i].x * vid.videoWidth - c.sx) / c.Wp * c.w + m.x) * m.k / c2.width * r.width, r.top + ((k[i].y * vid.videoHeight - c.sy) / c.Hp * c.h + m.y) * m.k / c2.height * r.height]; };
  const fresh = () => t - resT < Math.max(.6, 2.5 / Math.max(1, C.hz));
  /* R11: sure = a body is seen, the result is new enough, the point is clear and inside the camera picture */
  const sure = i => { const k = API.pl.pts; return !!(API.pl.src === 'cam' || API.pl.src === 'bot') && API.pl.seen && !!k && !!k[i] && k[i].visibility >= .5 && k[i].x > .005 && k[i].x < .995 && k[i].y > .005 && k[i].y < .995 && fresh(); };
  const his = i => HS[i] && HS[i].ok ? HS[i].p : null;
  const her = bone => { const vp = window.__vp || { w: innerWidth, h: innerHeight }, b = API.B[bone]; if (!b) return null; b.getWorldPosition(v3).project(API.cam); return [(v3.x + 1) / 2 * vp.w, (1 - v3.y) / 2 * vp.h]; };
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const sw = () => { const a = his(11), b = his(12); return a && b ? Math.max(24, d2(a, b)) : 60; }, swHer = () => { const a = her('LeftArm'), b = her('RightArm'); return a && b ? Math.max(20, d2(a, b)) : 50; };
  /* the face boxes: nothing of this file is drawn inside them (R12) */
  const hisHead = () => { const n = his(0), s = sw(); if (n) return [n[0], n[1] - s * .1, s * .62]; const a = his(11), b = his(12); return a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - s * .8, s * .62] : null; };
  const herHead = () => { const h = her('Head'), n = her('Neck'); if (!h || !n) return null; const r = Math.max(14, d2(h, n) * 2.6); return [h[0], h[1] - r * .55, r]; };
  const out = (p, r, H) => { if (!p || !H) return p; const d = d2(p, H), need = H[2] + r; if (d >= need) return p; const ux = d > 1 ? (p[0] - H[0]) / d : 0, uy = d > 1 ? (p[1] - H[1]) / d : 1; return [H[0] + ux * need, H[1] + uy * need]; };
  const inHead = (p, H, r = 0) => !!(p && H && d2(p, H) < H[2] + r);

  /* ---------- what she sees (R2) ---------- */
  function look(dt) {
    const k = API.pl.pts; newRes = false; if (k && k !== lastK) { lastK = k; resT = t; RT.push(t); newRes = true; } while (RT.length && RT[0] < t - 3) RT.shift();
    C.hz = RT.length > 1 ? (RT.length - 1) / Math.max(.4, t - RT[0]) : 0; C.slow = RT.length > 2 && t - RT[0] > 1 && C.hz < 8;      /* R9 */
    if (t - lumaT > 1 && API.vid) { lumaT = t; try { lg.drawImage(API.vid, 0, 0, 8, 6); const d = lg.getImageData(0, 0, 8, 6).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; luma = s / 48; } catch (e) { luma = 255; } }
    let s = 'ok'; const cam = API.pl.src === 'cam', seenNow = API.pl.seen && fresh() && !!k;
    if (!cam && API.pl.src !== 'bot') s = 'nobody';
    else if (!seenNow) { const f = k && fresh() && [0, 2, 5].some(i => k[i] && k[i].visibility > .5); s = f ? 'face' : luma < 42 ? 'dark' : 'nobody'; }
    else { const w = Math.abs(k[11].x - k[12].x), mx = (k[11].x + k[12].x) / 2, G = API.game, near = G && G.S && G.S.near, cut = i => !(k[i].visibility >= .5 && k[i].x > .005 && k[i].x < .995 && k[i].y > .005 && k[i].y < .995);
      const need = W ? W.pts : [], lost = need.filter(cut);
      if (w > (near ? .6 : .34) || k[11].y > .9 || k[12].y > .9) s = k[0] && k[0].visibility > .5 && (k[11].y > .8 || w > .5) ? 'face' : 'close'; else if (w < .046) s = 'far';
      else if (mx < .14 || mx > .86 || lost.some(i => k[i].x <= .02 || k[i].x >= .98)) s = 'side'; else if (lost.some(i => k[i].y >= .98) || lost.length && w > .24) s = 'close'; }
    if (s !== stC) { stC = s; stT = t; } if (stC !== C.state && t - stT >= (stC === 'ok' ? .4 : .6)) { C.state = stC; note('state', stC); }
    if (C.state === 'ok') helpT = t;
    /* his points, eased: with a slow tracker they glide from result to result instead of jumping (R9) */
    const a = 1 - Math.exp(-dt * (C.slow ? Math.max(12, C.hz * 2.6) : 20));
    for (const i of LIST) { const ok = sure(i), h = HS[i] || (HS[i] = { p: null, ok: false, t: -9 }); let p = ok ? raw(i) : null; if (p && C.slow) { if (newRes) { h.v = h.r && resT - h.rt < .6 ? [(p[0] - h.r[0]) / (resT - h.rt), (p[1] - h.r[1]) / (resT - h.rt)] : [0, 0]; h.r = p; h.rt = resT; } if (h.v) { const ah = Math.min(t - resT, 1 / Math.max(2, C.hz)) * .6; p = [p[0] + h.v[0] * ah, p[1] + h.v[1] * ah]; } } if (p) { h.p = h.p && t - h.t < .7 ? [mix(h.p[0], p[0], a), mix(h.p[1], p[1], a)] : p; h.t = t; h.ok = true; } else if (t - h.t > (C.slow ? .5 : .25)) h.ok = false; }
  }
  const LIST = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

  /* ---------- the calls ---------- */
  const partPts = (part, side) => { const P = part === 'body' ? ['wrist', 'ankle'] : [part], S = side === 2 ? [0, 1] : [side ? 1 : 0], a = [], b = []; for (const p of P) for (const s of S) if (HIS[p]) { a.push(HIS[p][s]); b.push(HER[p][s]); } return [a, b]; };
  const seesW = () => !!W && W.pts.some(sure);
  /* R8: the help level stays until he gets one; the clean level needs three in a row */
  const level = () => { if (misses >= 2 || W && W.judged && !everNear && t - wantT > 6) hard = true; C.level = hard ? 2 : streak >= 3 ? 0 : 1; C.pace = C.level === 2 ? .75 : 1; };
  function want(part, side = 0, move = '', o = {}) {
    if (W && !gotHit && W.judged && W.saw) { misses++; streak = 0; } /* a task he was not seen in is no miss */ if (!part) { W = null; nearV = 0; tip = null; level(); return null; }
    const [pts, bones] = partPts(part, side); W = { part, side, move, pts, bones, t: t, judged: o.judged !== false, o }; nearV = nearS = toneV = 0; everNear = gotHit = false; wantT = t; nearT = nearlyT = -9; level(); note('want', part + ':' + side + ':' + move); return W;
  }
  function near(v) {
    if (!W) return false; if (!seesW()) { C.refused++; return false; }                                              /* R11 */
    v = cl(v); W.saw = true; const was = nearV; nearV = v; nearT = t; if (v >= .6 && was < .6) { nearlyT = t; everNear = true; note('nearly', +v.toFixed(2)); tone(784, .06, .05); }
    if (v > toneV + .05 && t - toneT > .09 && v < 1) { toneT = t; toneV = v; note('tone', Math.round(330 * 2 ** v)); tone(330 * 2 ** v, .07, .045); } if (v < toneV - .2) toneV = v;
    level(); return v >= 1 ? 'got' : v >= .6 ? 'nearly' : 'far';
  }
  function hit(grade = 'ok') {
    if (!W || !seesW()) { C.refused++; note('refused', grade); return false; }                                      /* R11: nothing is praised that she did not see */
    if (grade === 'try') { /* he tried and it did not count: one small white sparkle = "I saw that". No star, no praise, no miss sign */ fx.push({ t0: t, n: 0, col: '#fff', his: W.pts.filter(sure), her: [] }); note('try', 1); tone(523, .08, .04); return true; }
    const n = grade === 'perfect' ? 3 : grade === 'good' ? 2 : 1, H = hisHead(), HH = herHead();
    fx.push({ t0: t, n, col: GREEN, his: W.pts.filter(sure).map(i => i), her: W.bones.slice(), H, HH }); gotHit = true; streak = W.tips ? 0 : streak + 1; /* the clean level needs three in a row without a tip */ misses = 0; hard = false; C.hits++; nearV = 1; tip = null; level();
    note('hit', grade); [660, 880, 1320].slice(0, n).forEach((f, i) => tone(f, .1, .07, i * .08)); return true;
  }
  function help(kinds) { const L = (Array.isArray(kinds) ? kinds : [kinds]).filter(Boolean); if (!L.length) return null; const k = L.find(x => x !== lastTip) || null; if (!k) return null; /* R8: never the same tip twice in a row */ lastTip = k; tip = { k, t0: t }; if (W) W.tips = (W.tips || 0) + 1; C.tips.push(k); note('tip', k); return k; }
  function tone(f, d, gain, at = 0) { const AC = API.AC; if (!AC || API.FILM) return; try { const o = AC.createOscillator(), v = AC.createGain(), T0 = AC.currentTime + at; o.type = 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, T0); v.gain.linearRampToValueAtTime(gain, T0 + .012); v.gain.exponentialRampToValueAtTime(.0008, T0 + d + .08); o.connect(v).connect(AC.destination); o.start(T0); o.stop(T0 + d + .1); } catch (e) { } }

  /* ---------- drawing ---------- */
  const line = (col, w, a = 1) => { g.globalAlpha = a * .55; g.strokeStyle = INK; g.lineWidth = w + 3; g.stroke(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; };
  const circ = (p, r) => { g.beginPath(); g.arc(p[0], p[1], r, 0, 2 * PI); };
  function arrow(a, b, col, w, al) { const d = d2(a, b); if (d < 8) return; const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, h = Math.min(12, d * .45); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(b[0] - ux * h - uy * h * .7, b[1] - uy * h + ux * h * .7); g.lineTo(b[0], b[1]); g.lineTo(b[0] - ux * h + uy * h * .7, b[1] - uy * h - ux * h * .7); line(col, w, al); }
  function star(x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = INK; g.globalAlpha *= .6; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.globalAlpha /= .6; g.fillStyle = col; g.fill(); }
  /* the ring that is a meter: it fills like a clock, tightens when he is nearly there, turns green when it counted (R4, R6) */
  function ring(p, r0, v, stage, H, dim = 1) {
    if (!p) return null; const small = inHead(p, H, r0 * .5), puls = calm ? 0 : Math.sin(t * 5.2) * .04, k = small ? .45 : (stage === 'far' ? 1 : .8) * (C.level === 0 ? .75 : 1) * (1 + puls), r = r0 * k, col = stage === 'got' ? GREEN : stage === 'nearly' ? HOT : GOLD, lw = Math.max(2.5, r0 * .16);
    if (stage !== 'far' && !small) { const gl = g.createRadialGradient(p[0], p[1], r * .6, p[0], p[1], r * 1.9); gl.addColorStop(0, stage === 'got' ? '#5dff9a88' : '#ffd23f77'); gl.addColorStop(1, '#ffd23f00'); g.fillStyle = gl; circ(p, r * 1.9); g.fill(); }
    circ(p, r); line(col, lw * (small ? .7 : stage === 'far' ? 1 : 1.25), (stage === 'far' ? .7 : 1) * dim); if (v > .02 && !small) { /* it fills like a glass: a child sees the level rise */ g.save(); circ(p, r - lw * .2); g.clip(); g.globalAlpha = .62 * dim; g.fillStyle = col; g.fillRect(p[0] - r, p[1] + r - 2 * r * cl(v), 2 * r, 2 * r * cl(v)); g.globalAlpha = .9 * dim; g.fillStyle = '#fff'; g.fillRect(p[0] - r, p[1] + r - 2 * r * cl(v) - 1, 2 * r, 2); g.restore(); g.globalAlpha = 1; }
    if (W && W.move === 'hold' && !small && stage !== 'got') { g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0] - r * .28, p[1] - r * .38); g.lineTo(p[0] - r * .28, p[1] + r * .38); g.moveTo(p[0] + r * .28, p[1] - r * .38); g.lineTo(p[0] + r * .28, p[1] + r * .38); line('#fff', Math.max(2.5, r * .2), dim); /* the pause mark: hold it */ }
    return [p[0], p[1], r];
  }
  function ghost(S) {                                                                                               /* R4: where the move goes, drawn from his own shoulder with his own size */
    if (!W || !W.move || !tipBoost && (C.level === 0 || nearS >= .6)) return; const thick = S * .17 * (C.level === 2 || tipBoost ? 1.5 : 1) * (tipBoost && !calm ? 1 + .15 * Math.sin(t * 9) : 1), H = hisHead(), D = C.dbg; g.lineCap = g.lineJoin = 'round';
    for (const s of W.side === 2 ? [0, 1] : [W.side ? 1 : 0]) { const sg = s ? 1 : -1, sh = his(HIS.shoulder[s]), el = his(HIS.elbow[s]), wr = his(HIS.wrist[s]);
      if (W.move === 'raise' && sh) { const l1 = Math.max(S * .6, el ? d2(sh, el) : 0), l2 = Math.max(S * .55, el && wr ? d2(el, wr) : 0), a = 72 * PI / 180, E = [sh[0] + sg * Math.cos(a) * l1, sh[1] - Math.sin(a) * l1], T = [E[0] + sg * Math.cos(a + .12) * l2, E[1] - Math.sin(a + .12) * l2];
        g.setLineDash([]); g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(E[0], E[1]); g.lineTo(T[0], T[1]); g.globalAlpha = .26; g.strokeStyle = GOLD; g.lineWidth = thick; g.stroke(); g.setLineDash([5, 6]); g.globalAlpha = .8; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(E[0], E[1]); g.lineTo(T[0], T[1]); g.stroke(); g.setLineDash([]); g.globalAlpha = .34; g.fillStyle = GOLD; circ(T, thick * .75); g.fill(); g.globalAlpha = 1; D.ghost = T;
        if (wr && d2(wr, T) > S * .5) { const u = calm ? .5 : (t * .9) % 1, a0 = [mix(wr[0], T[0], .18 + u * .25), mix(wr[1], T[1], .18 + u * .25)], a1 = [mix(wr[0], T[0], .5 + u * .25), mix(wr[1], T[1], .5 + u * .25)]; if (!inHead(a1, H, 8) && !inHead(a0, H, 8)) arrow(a0, a1, GOLD, 4, .95 * Math.sin(PI * u) ** .5); } }
      if (W.move === 'wave' && wr && el) { const ax = Math.atan2(wr[1] - el[1], wr[0] - el[0]), l = Math.max(S * .34, d2(el, wr) * .5), sweep = calm ? 0 : Math.sin(t * 6); for (const o of [-.55, .55]) { const T = [wr[0] + Math.cos(ax + o) * l, wr[1] + Math.sin(ax + o) * l]; if (inHead(T, H, 6)) continue; g.globalAlpha = .3; g.fillStyle = GOLD; circ(T, thick * .6); g.fill(); g.globalAlpha = 1; }
        const A = o => [wr[0] + Math.cos(ax + o) * l * 1.45, wr[1] + Math.sin(ax + o) * l * 1.45]; g.beginPath(); g.arc(wr[0], wr[1], l * 1.45, ax - .5, ax + .5); line(GOLD, 3.5, .9); const e = sweep > 0 ? .5 : -.5, tp = A(e), tn = A(e - Math.sign(e) * .22); arrow(tn, tp, GOLD, 3.5, .9); D.ghost = A(0); }
      if (W.move === 'bounce') { const hp = his(HIS.hip[s]) || sh && [sh[0], sh[1] + S * 1.5]; if (hp) { const x = hp[0] + sg * S * .55, u = calm ? 0 : Math.sin(t * 2 * PI * 1.6 * C.pace), y = hp[1] + u * S * .16; arrow([x, y - S * .06], [x, y + S * .3], GOLD, 4, .5 + .45 * Math.max(0, u)); arrow([x, y + S * .06], [x, y - S * .3], GOLD, 4, .5 + .45 * Math.max(0, -u)); D.ghost = [x, y]; } } }
  }
  /* one tip at a time, shown as a MOTION on the bodies, not as a sign to decode (judge round 1: a child of 6 cannot read a target or a clock):
     this way (higher, bigger, move) = a big arrow that pushes from the joint · other = an arrow that hops from the hand he uses to the hand she asked · look (watch, slow, still) = arrows climb from him up to her and her ring beats */
  function tipDraw(S, P) { if (!tip) return; const age = t - tip.t0; if (age > 2.6 || !W) { tip = null; return; } const H = hisHead(), al = Math.min(1, age * 5, (2.6 - age) * 4), u = calm ? .5 : (age * 1.5) % 1, k = tip.k, s0 = W.side === 2 ? 0 : W.side ? 1 : 0, j = his(W.pts[0]); C.dbg.tip = [0, -99, 0, k];
    if (k === 'other' && W.side !== 2) { const a = his(HIS.wrist[1 - s0]), b = j || his(HIS.shoulder[s0]); if (a && b) { const n = 5, e = ss(u); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = (i + 1) / (n + 1), x = mix(a[0], b[0], q), y = mix(a[1], b[1], q) + Math.sin(PI * q) * S * .55; if (inHead([x, y], H, 6)) continue; g.globalAlpha = al * (q < e ? .95 : .25); g.fillStyle = INK; circ([x, y], 6.5); g.fill(); g.fillStyle = GOLD; circ([x, y], 4.5); g.fill(); } g.globalAlpha = 1; const x = mix(a[0], b[0], e), y = mix(a[1], b[1], e) + Math.sin(PI * e) * S * .55; if (!inHead([x, y], H, 12)) { arrow([x - (b[0] - a[0]) * .08, y], [x + (b[0] - a[0]) * .08, y - (e > .5 ? S * .1 : -S * .1)], GOLD, 6, al); C.dbg.tip = [x, y, 8, k]; } } return; }
    if ((k === 'higher' || k === 'bigger' || k === 'move') && j) { const sg = s0 ? 1 : -1, dir = k === 'higher' || W.move === 'raise' ? [sg * .25, -1] : W.move === 'bounce' ? [0, u < .5 ? 1 : -1] : [sg, 0], r = Math.max(11, S * .3), a0 = [j[0] + dir[0] * r * (1.5 + u), j[1] + dir[1] * r * (1.5 + u)], a1 = [a0[0] + dir[0] * S * .55, a0[1] + dir[1] * S * .55]; if (!inHead(a1, H, 10) && !inHead(a0, H, 10)) arrow(a0, a1, GOLD, 8, al); C.dbg.tip = [a1[0], a1[1], 8, k]; return; }
    /* look at her: her ring beats, and the ghost of the move comes back, thick and blinking (see ghost()) */ tipBoost = al;
    for (const b of W.bones) { const p = her(b); if (p) { const r = Math.max(10, swHer() * .27) * (1.5 + .8 * u); circ(p, r); line(GOLD, 3.5, al * (1 - u)); } } if (j && W.move === 'hold') { const r = Math.max(11, S * .3) * (1.4 + .5 * u); circ(j, r); line('#fff', 3, al * (1 - u)); } C.dbg.tip = [0, -99, 0, k]; }
  /* R3: what to do when she does not see him well: a small picture of a screen with a child that moves to the right place */
  function helpPic(P) { const s = C.state; if (s === 'ok' || t - helpT < 1.5 || !C.opt.badge || API.pl.src === 'finger') return; const H = hisHead(), w = 58, h = 72; let x = P.x + P.w / 2 - w / 2, y = P.y + P.h - h - 64; if (H && H[1] + H[2] > y - 6 && Math.abs(H[0] - (x + w / 2)) < H[2] + w / 2) x = H[0] < P.x + P.w / 2 ? P.x + P.w - w - 12 : P.x + 12; C.dbg.help = [x, y, w, h, s];
    const u = calm ? 1 : ((t * .55) % 1), e = ss(Math.min(1, u * 1.5)), al = calm ? 1 : Math.min(1, (1 - u) * 6); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.fillStyle = s === 'dark' ? mixCol(e) : '#efe9ff'; g.globalAlpha = .95; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.clip();
    let sc = 1, dx = 0; if (s === 'close' || s === 'face') sc = mix(2.6, 1, e); else if (s === 'far') sc = mix(.35, 1, e); else if (s === 'side') dx = mix(w * .55, 0, e); else if (s === 'nobody') dx = mix(w * .95, 0, e);
    const cx = x + w / 2 + dx, top = y + h * .5 - 24 * sc; g.globalAlpha = al; g.fillStyle = s === 'dark' ? '#6b5aa8' : '#7a4fc4'; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.beginPath(); g.arc(cx, top + 7 * sc, 6 * sc, 0, 7); g.fill(); g.lineWidth = 7 * sc; g.beginPath(); g.moveTo(cx, top + 17 * sc); g.lineTo(cx, top + 33 * sc); g.stroke(); g.lineWidth = 4.5 * sc; g.beginPath(); g.moveTo(cx - 11 * sc, top + 27 * sc); g.lineTo(cx - 5 * sc, top + 17 * sc); g.moveTo(cx + 11 * sc, top + 27 * sc); g.lineTo(cx + 5 * sc, top + 17 * sc); g.moveTo(cx - 4 * sc, top + 34 * sc); g.lineTo(cx - 6 * sc, top + 48 * sc); g.moveTo(cx + 4 * sc, top + 34 * sc); g.lineTo(cx + 6 * sc, top + 48 * sc); g.stroke();
    if (s === 'dark') { g.globalAlpha = e; g.fillStyle = GOLD; g.beginPath(); g.arc(x + w - 14, y + 14, 6, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2.5; for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(x + w - 14 + Math.cos(a) * 9, y + 14 + Math.sin(a) * 9); g.lineTo(x + w - 14 + Math.cos(a) * 12, y + 14 + Math.sin(a) * 12); g.stroke(); } }
    g.restore(); if (e > .85 && s !== 'dark') { g.globalAlpha = al; g.fillStyle = '#19a35b'; circ([x + w - 6, y + 6], 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + w - 10, y + 6.500); g.lineTo(x + w - 7, y + 9.500); g.lineTo(x + w - 2, y + 3); g.stroke(); g.globalAlpha = 1; } }
  const mixCol = e => `rgb(${Math.round(mix(40, 239, e))},${Math.round(mix(30, 233, e))},${Math.round(mix(70, 255, e))})`;
  function badge(P) { if (API.pl.src !== srcWas) { srcWas = API.pl.src; camT = t; } const s = C.opt.badge && API.pl.src !== 'finger' /* no camera at all (finger play): she cannot see him and does not pretend to look for him */ && (C.state === 'ok' || t - camT > .7) ? C.state : '', show = !!s && API.started !== false; /* the first second after the camera starts says nothing yet */ if (s !== C.shown) { C.shown = s; bd.dataset.s = s; if (s) { bd.firstChild.innerHTML = s === 'ok' ? ICON.ok : ICON.other; bd.lastChild.textContent = WORDS[s]; } } bd.dataset.on = show ? 1 : 0; const x = Math.round(P.x + 8), y = Math.round(P.y + 8); if (bd.__x !== x || bd.__y !== y) { bd.__x = x; bd.__y = y; bd.style.left = x + 'px'; bd.style.top = y + 'px'; } }

  function frame(dt) {
    t = API.clock; look(dt); const Wp = innerWidth, Hp = innerHeight, k = Math.min(1.5, devicePixelRatio || 1); if (cv.width !== Math.round(Wp * k) || cv.height !== Math.round(Hp * k)) { cv.width = Math.round(Wp * k); cv.height = Math.round(Hp * k); } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, Wp, Hp);
    const D = C.dbg = { dots: [], his: [], her: [], stars: [], state: C.state }, P = pane(); badge(P); if (!C.on) return;
    const S = sw(), H = hisHead(), HH = herHead(), seen = C.state !== 'nobody' && C.state !== 'dark' && C.state !== 'face';
    const okS = C.state === 'ok'; tipBoost = tip && ['watch', 'slow', 'still'].includes(tip.k) ? 1 : 0; /* while she does not see him well only the badge and the help picture talk (no ring on a body that is half a face) */
    /* the meter is eased: with a slow tracker it moves over one result time, and it falls back when nothing new was told (R6, R9) */
    if (t - nearT > (C.slow ? 1.2 : .5)) nearV = Math.max(0, nearV - dt * .8); nearS += (nearV - nearS) * (1 - Math.exp(-dt * (C.slow ? 7 : 16))); const stage = gotHit && t - (fx.length ? fx[fx.length - 1].t0 : -9) < .8 ? 'got' : nearS >= .6 || t - nearlyT < .15 ? 'nearly' : 'far'; D.v = nearS; D.stage = stage;
    /* R1: the quiet white lights: she sees these joints now */
    if (okS && C.opt.dots) { const L = W ? chain(W) : [11, 12, 15, 16, 23, 24]; for (const i of L) { const p = his(i); if (!p || W && W.pts.includes(i) || inHead(p, H)) continue; const r = Math.max(3, S * .09); g.globalAlpha = .3; g.fillStyle = INK; circ(p, r + 1.5); g.fill(); g.globalAlpha = .62; g.fillStyle = '#fff'; circ(p, r); g.fill(); g.globalAlpha = 1; D.dots.push([p[0], p[1], i]); } }
    const spent = gotHit && fx.length && t - fx[fx.length - 1].t0 > .8 || gotHit && !fx.length; /* after the hit the ring is done: it does not come back gold before the next ask */
    if (W && !spent) { if (okS) ghost(S); const r0 = Math.max(11, S * .3), r1 = Math.max(10, swHer() * .27), any = okS && W.pts.some(i => his(i));
      W.pts.forEach((i, n) => { const p = okS ? his(i) : null; if (p) { const q = ring(p, r0, nearS, stage, H); if (q) D.his.push([...q, i]); } });
      /* on HER: the same ring in the same colour and the same fill, in the same picture. Dim while she cannot see his joint */
      const hb = API.renderer.domElement.getBoundingClientRect().bottom, hin = cl((t - W.t - .3) / .3); /* after a new ask her picture may still be moving to its new frame */
      W.bones.forEach(b => { const p = hin > 0 ? her(b) : null; if (p && p[1] < hb - r1) { const q = ring(p, r1, any ? nearS : 0, any ? stage : 'far', HH, (any ? 1 : .6) * hin); if (q) D.her.push([...q, b]); } });
}
    /* R10: half out at the side: a big arrow at that edge of his picture points in */
    if (C.state === 'side' && API.pl.pts && API.pl.pts[11]) { const kk = API.pl.pts, mxr = 1 - (kk[11].x + kk[12].x) / 2, left = mxr < .5, cy = P.y + P.h * .45, u = calm ? .5 : (t * 1.2) % 1, x0 = left ? P.x + 16 : P.x + P.w - 16, x1 = x0 + (left ? 1 : -1) * (54 + 16 * u); arrow([x0, cy], [x1, cy], GOLD, 9, .95); D.edge = left ? 'left' : 'right'; }
    if (W && W.move === 'hold' && t - W.t < .4 && okS) { g.globalAlpha = .8 * (1 - (t - W.t) / .4); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(P.x + 5, P.y + 5, P.w - 10, P.h - 10); g.globalAlpha = 1; }
    if (okS) tipDraw(S, P);
    /* R7: the hit on the exact joint */
    fx = fx.filter(f => t - f.t0 < 1.1); for (const f of fx) { const a = t - f.t0, u = cl(a / .45), r0 = Math.max(11, S * .3);
      const at = [...f.his.map(i => [his(i), r0, H]), ...f.her.map(b => [her(b), Math.max(10, swHer() * .27), HH]).filter(q => q[0] && q[0][1] < API.renderer.domElement.getBoundingClientRect().bottom - 8)];
      for (const [p, r, hd] of at) { if (!p) continue; const small = inHead(p, hd, r * .5); const lim = hd ? Math.max(r * .8, d2(p, hd) - hd[2] - 2) : 1e9; if (a < .28 && !small) { g.globalAlpha = .55 * (1 - a / .28); g.fillStyle = f.col; circ(p, Math.min(lim, r * 1.25)); g.fill(); g.globalAlpha = 1; }
        if (u < 1 && !small) { circ(p, Math.min(lim, r * mix(1, f.n ? 2.2 : 1.9, 1 - (1 - u) ** 3))); line(f.col, Math.max(2, r * .28 * (1 - u)), 1 - u); if (f.n > 1) { g.beginPath(); for (let i = 0; i < 4 * f.n; i++) { const an = i * PI / (2 * f.n) + .3, q0 = r * mix(1.3, 2.1, u), q1 = q0 + r * .45; const A = [p[0] + Math.cos(an) * q0, p[1] + Math.sin(an) * q0], B = [p[0] + Math.cos(an) * q1, p[1] + Math.sin(an) * q1]; if (inHead(B, hd)) continue; g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); } g.lineCap = 'round'; line(HOT, 2.5, 1 - u); } }
        /* the grade: 1, 2 or 3 stars over the joint, beside the head when the joint is near it */
        const al = cl(a / .12) * cl((1.1 - a) / .3), pop = 1 + .35 * Math.max(0, 1 - a / .22), rs = Math.max(6, r * .42) * pop; let c = out([p[0], p[1] - r * 1.9 - a * 10], rs * 1.2 + f.n * rs, hd);
        g.globalAlpha = al; if (f.his.length > 2 && p !== at[0][0] && p !== (at[f.his.length] || [])[0]) { g.globalAlpha = 1; continue; } /* a whole-body hit: the stars stand once on him and once on her, not on every joint */ for (let i = 0; i < f.n; i++) { const x = c[0] + (i - (f.n - 1) / 2) * rs * 2.1, y = c[1] - (f.n === 3 && i === 1 ? rs * .5 : 0); star(x, y, rs, GOLD); D.stars.push([x, y, rs]); } g.globalAlpha = 1; } }
    helpPic(P);
  }
  const chain = w => { const L = []; for (const s of w.side === 2 ? [0, 1] : [w.side ? 1 : 0]) { if (['wrist', 'elbow', 'shoulder'].includes(w.part)) L.push(HIS.shoulder[s], HIS.elbow[s], HIS.wrist[s]); else L.push(HIS.hip[s], HIS.knee[s], HIS.ankle[s], HIS.shoulder[s], HIS.wrist[s]); } return L; };

  Object.assign(C, { seen: () => ({ state: C.state, hz: +C.hz.toFixed(1), slow: C.slow, sure: C.state === 'ok' }), want, near, hit, help, his, her, sure, reset() { streak = misses = 0; hard = false; W = null; fx = []; tip = null; lastTip = ''; C.hits = C.refused = 0; C.tips = []; level(); } });
  Object.defineProperties(C, { wanted: { get: () => W }, streak: { get: () => streak }, misses: { get: () => misses } });
  window.CUES5 = API.cues5 = C;
  const adapt = (await import('./scues-games.js').catch(() => null)), AD = adapt && adapt.makeAdapters ? adapt.makeAdapters(API, C) : null;
  return { before(dt) { if (AD) AD(dt); }, after(dt) { try { frame(dt); } catch (e) { if (!C.err) { C.err = String(e && e.stack || e); console.error('scues', e); } } } };
}
