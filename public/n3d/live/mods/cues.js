/* CUES add-on (27 Dec 2026, cues-2 lane): the Up Groove cue language for the games that have no game file: FREEZE and ENERGY.
   Page json: "mods": [..., "cues", ...] and "cues": { "game": "freeze" | "energy" }. Rules of the language: tools/n3d/CUES.md. Lights: live/cuekit.js (nothing new is invented here).
   What it adds, for both games:
     - the You box of Up Groove: big, follows the player in any camera shape, the same gold bands on the player's own body as on Nova's body
     - honest signs in the box (no camera, nobody, too dark, too close, far, top half only), each SPOKEN once in her recorded voice (voice-up, u_s*)
     - the events cue / lost / found, so react.js, alive.js, fx.js answer
   FREEZE (the judge stays in engine.js, nothing is judged here):
     dance      = gold bands on knees, hips, shoulders, hands, beating: "move all of this"
     count-down = three dots fill on the last three counts and one ring closes on the belt; it lands exactly when she says FREEZE
     hold       = thin soft bands: "still, good". A part that moves gets its gold band back with a dashed ripple, and goes calm again when it stops.
                  The light uses the judge's own measure and the judge's own bar (how far a point has travelled since the judging began, in shoulder widths, the wildest
                  pictures left out), and it also asks that the point moved in the last half second. So it shows only what the judge has seen: a player the judge calls still gets no light.
     held       = green burst and tick on every band + YOU HELD IT in the box, in the picture of the judge's answer. Moved = a soft ripple on the part that moved most + SO CLOSE.
   ENERGY (the meter stays in mods/energy.js):
     the meter stands beside the You box and is named YOUR ENERGY; bands on the player's shoulders and hands grow with their own movement in the same camera picture;
     a gold glow around the whole body grows with the meter; the last quarter of a level shows the closing ring on every beat and the level-up lands on the beat
     (green burst, tick, LEVEL n in the box); a soft mover gets a dashed ripple + MORE! + one spoken "I see you moving! Give me a little more!".
   Numbers marked [look] were tuned on stills (tools/n3d/cues2), the rest is from CUES.md. Debug: window.CUES2. Test handle: window.CUE (as in the cue kit). */
import { easy } from '../keep.js';
import { makeNovaCues, drawYouCues, youFrame, band_, PARTS6, GOLD, GREEN, INK, SOFT } from '../cuekit.js';
export async function make(API) {
  const { CFG, pl, part, $, clamp } = API;
  const C = Object.assign({ game: CFG.energy ? 'energy' : 'freeze', voice: './voice-up/', signVoice: true, darkBelow: 42, farBelow: .046, deskSign: 7,
    win: .5, move0: .32, move1: .48, ring: .72 }, CFG.cues), GAME = C.game, OWN = C.lights === 0, CONV = !!CFG.start;   /* [n23] a page that starts as a conversation: words, stars and signs stand in one place (talkkit.js), not on the camera picture */   /* [n8 freeze] "cues": {"lights": 0} = the game draws its own lights and words (mods/freeze.js); this add-on keeps the camera picture, the honest signs and their voice */   // move0 = the judge's bar (page json "freeze".max): the hold light starts where the judge says "moved"; full at 1.5 bars [look]
  if (CFG.freeze && CFG.freeze.max && !(CFG.cues && CFG.cues.move0)) { C.move0 = CFG.freeze.max; C.move1 = C.move0 * 1.5; }
  const GRACE = (CFG.freeze && CFG.freeze.grace) || .9, EDGE = (CFG.freeze && CFG.freeze.edge) || .02;
  const kit = makeNovaCues(API, { hands: true, light: 0 });
  if (!kit) { banner('Cues: this character has another skeleton, the cue lights are off'); return {}; }
  CFG.fx = Object.assign({ pop: .3 }, CFG.fx);
  const S = { t: 0, b: .5, parts: [], rings: [], done: {}, cue: false, hit: null, near: null, dim: 0, hide: false, calm: null, rise: {}, aura: 0 }, YS = Object.assign({}, S);
  const D = window.CUES2 = { game: GAME, S, why: '', phase: '', word: '', wordT: -9, wordC: '#fff', holds: [], said: [], lit: {}, bar: -1, dots: 0 };
  const ALL = ['knees', 'hips', 'shoulders', 'hands'], JT = { head: [0], shoulders: [11, 12], hands: [15, 16, 13, 14], hips: [23, 24], knees: [25, 26, 27, 28] };
  const ok = i => { const k = pl.pts; return !!k && pl.seen && k[i].visibility > .5 && k[i].x > .01 && k[i].x < .99 && k[i].y > .01 && k[i].y < .99; };
  let desk = false, hipT = -9, bps = (CFG.song && CFG.song.bps) || 2, dirty = false, live = false;
  API.on('beat', d => { if (d && d.bps) bps = d.bps; }); API.on('voice', d => { live = !!(d && d.on); });
  const word = (t, c = '#fff', sec = .9, small = false) => { D.word = t; D.wordC = c; D.wordT = API.clock; D.wordD = sec; D.wordS = small; dirty = true; };
  const full = () => pl.src === 'cam' && desk ? ['shoulders', 'hands'] : ALL;

  /* ---------- the screen: the You box of Up Groove (same places, same sizes), the count-in dots, the sign ---------- */
  document.body.classList.add('c2g'); const css = document.createElement('style'); css.textContent = `
body.c2g{--yw:min(56vw,240px,25.6vh);--yb:max(30px,calc(env(safe-area-inset-bottom) + 24px))}
body.c2g #you{left:50%!important;right:auto!important;top:auto!important;transform:translateX(-50%);width:var(--yw)!important;bottom:var(--yb)!important;transition:opacity .4s,box-shadow .4s}
body.c2g #you b{display:none}#yc2{position:absolute;inset:0;width:100%;height:100%;display:block}body.c2g #big{top:4%}
#c2cin{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--yb) + var(--yw)*1.3333 - 9px);display:flex;gap:12px;align-items:center;opacity:0;pointer-events:none;z-index:3}
#c2cin i{font-style:normal;width:26px;height:26px;border-radius:50%;background:#34205fb0;border:3px solid #ffffffd0;font-size:0;line-height:26px;text-align:center;font-weight:800}
#c2cin i.on{background:${GOLD};border-color:#fff;transform:scale(1.18)}#c2cin i.go{background:#fff;color:${INK};font-size:13px;line-height:20px;transform:scale(1.45)}
#c2sign{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--yb) + 7px);width:calc(var(--yw) - 14px);z-index:4;font:800 clamp(12px,3.4vw,15px)/1.2 "Baloo 2","Nunito",system-ui,sans-serif;color:#2a1b52;background:#fffffff2;border-radius:11px;padding:6px 8px;text-align:center;box-shadow:0 2px 0 #34205f44;pointer-events:none}
#c2sign.calm{font-weight:700;font-size:clamp(11px,3vw,13px);background:#ffffffd8}#c2sign[hidden]{display:none}
body.c2g #en{left:calc(50% - var(--yw)/2 - 40px);top:auto;bottom:calc(var(--yb) + 22px);height:calc(var(--yw)*1.3333 - 34px);width:24px}
body.c2g #en .st{left:auto;right:28px;font-size:20px}body.c2g #en b{display:none}body.c2g #ent{top:auto;bottom:calc(var(--yb) + var(--yw)*1.3333 + 10px);max-width:94vw;font-size:clamp(13px,3.7vw,17px)}
@media (min-aspect-ratio:1/1){body.c2g{--yw:min(30vw,calc(72vh*.75));--yb:max(22px,11vh);--yr:max(4vw,30px)}
body.c2g #you{right:var(--yr)!important;left:auto!important;transform:none}body.c2g #big{right:24%!important;left:14%!important;font-size:clamp(34px,9.5vh,72px)!important}
#c2cin{left:auto;right:calc(var(--yr) + var(--yw)/2);transform:translateX(50%);bottom:calc(var(--yb) + var(--yw)*1.3333 + 16px)}#c2cin i{width:30px;height:30px;line-height:30px}#c2cin i.go{line-height:24px;font-size:15px}
#c2sign{left:auto;right:calc(var(--yr) + 9px);transform:none;width:calc(var(--yw) - 18px);bottom:calc(var(--yb) + 9px);font-size:clamp(13px,1.25vw,17px)}#c2sign.calm{font-size:clamp(12px,1.05vw,14px)}
body.c2g #en{left:auto;right:calc(var(--yr) + var(--yw) + 16px);bottom:calc(var(--yb) + 6px);height:calc(var(--yw)*1.3333 - 12px);width:34px}body.c2g #en .st{right:42px;font-size:28px}body.c2g #en .st{text-shadow:0 2px 0 #34205f,0 0 6px #34205f}
body.c2g #enr{left:27%}body.c2g #ent{bottom:auto;top:max(64px,9vh);font-size:18px}}`;
  document.head.append(css);
  const yc = document.createElement('canvas'); yc.id = 'yc2'; yc.width = 240; yc.height = 320; $('you').append(yc); const g = yc.getContext('2d');
  const mk = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
  const cinE = mk('c2cin', '<i></i><i></i><i>\u25A0</i>'); cinE.setAttribute('aria-hidden', 'true'); const sgE = mk(CFG.start ? 'usign' : 'c2sign'); sgE.hidden = true; sgE.setAttribute('aria-live', 'polite');
  let dotK = -1; const dots = n => { D.dots = n; if (n === dotK) return; dotK = n; cinE.style.opacity = n ? 1 : 0; [...cinE.children].forEach((x, i) => x.className = i < n ? (i === 2 ? 'on go' : 'on') : ''); };
  if (GAME === 'energy') { const fixLabel = () => { const b = document.querySelector('#en b'); if (b) b.textContent = 'YOUR ENERGY'; }; fixLabel(); API.on('start', fixLabel); }

  /* ---------- the honest signs, spoken ---------- */
  const SIGN = { finger: 'No camera, so I can\u2019t see you. Dance along with me!', nobody: 'I can\u2019t see you. Step into the picture!', dark: 'It\u2019s too dark for me to see you. Can you turn on a light?',
    close: 'You\u2019re too close. Take a small step back!', far: 'You\u2019re far away. Come a little closer!', desk: 'I can see your top half. Let\u2019s play with your chest, shoulders, and head!' };
  /* [fix lane] no camera: Freeze and Energy are real finger games now, so the sign says how the finger plays (shown and spoken; lines u_sFingerF, u_sFingerE) */
  SIGN.finger = GAME === 'freeze' ? 'No camera, so slide your finger to dance. Hold it still to freeze!' : GAME === 'energy' ? 'No camera, so slide your finger, big and fast, to fill the light!' : SIGN.finger;
  const SVO = { finger: GAME === 'freeze' ? 'u_sFingerF' : GAME === 'energy' ? 'u_sFingerE' : 'u_sFinger', nobody: 'u_sNobody', dark: 'u_sDark', close: 'u_sClose', far: 'u_sFar', desk: 'u_sTop', more: 'u_sMore' };
  const VO = new URL(C.voice, new URL('../', import.meta.url)).href, vbuf = {}, SV = { until: -9, quiet: -9, last: -9, n: {}, at: {}, cur: '', src: null }; let LN = null, loading = null;
  const loadVoice = () => loading || (loading = (async () => {
    try { LN = await fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { LN = {}; }
    const miss = Object.values(SVO).filter(n => !LN[n]); if (miss.length && C.signVoice) banner('Sign voice lines are missing (' + miss.join(', ') + '): the signs are text only.');
    const AC = API.AC; if (!AC || API.FILM) return; await easy(Object.values(SVO).filter(n => LN[n]), n => fetch(VO + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => { vbuf[n] = b; }).catch(() => banner('Sign voice file missing: ' + n + '.mp3'))); })());
  loadVoice(); API.dark = () => luma < C.darkBelow;   /* [n23] for the start card */
  /* one mouth: a sign line starts only when she is silent; when one of her game lines starts, the sign line stops at once */
  API.on('say', d => { if (d && d.by === 'sign') return; SV.quiet = API.clock + ((d && d.d) || 0) + .35; });   /* [fix lane] the sound is the engine's one mouth now: a game line waits for a sign line, nothing is cut short */
  function speak(k) {
    const n = SVO[k], l = LN && LN[n], t = API.clock; if (!C.signVoice || !l || live) return false;
    const c = SV.n[k] || 0, again = k === 'nobody' || k === 'dark' || k === 'close' ? c < 3 && t - SV.at[k] > 10 + 4 * c : k === 'more' ? c < 2 && t - SV.at[k] > 25 : false;
    if (c && !again || API.talking || t < SV.quiet || t < SV.until || t - SV.last < 6 || room() < l.d + .3) return false;
    if (!API.say(n, 1, { t: l.t, m: l.m, d: l.d, buf: vbuf[n], by: 'sign', free: true })) return false;
    SV.n[k] = c + 1; SV.at[k] = SV.last = t; SV.cur = k; SV.until = t + l.d + .25; D.said.push([+t.toFixed(2), k, n]);
    return true;
  }
  /* is there room for a sign line? Her game lines come from the page's script and cannot wait, so a sign line starts only where the script is known to be quiet for long
     enough: inside a step that has a part name and a length (follow, dance, ...), or inside the Energy round (its lines wait for her mouth). Else it waits; the sign stays. */
  const LEN = {}; (function walk(steps) { for (const s of steps || []) { if (s.steps) walk(s.steps); if (s.part && s.dur && !s.say) LEN[s.part + ':' + (s.i || 0)] = s.dur; } })(CFG.show);
  const room = () => { const E = API.energy; if (E && E.on) { const G = CFG.energy || {}; return Math.min((G.moveon || 34) - E.idle, (G.max || 75) - E.t); } const d = LEN[part.n + ':' + part.i]; return d ? d - part.t : 0; };
  let luma = 128, lumaT = -9, lumaC = null, whyC = '', whyT = 0, shown = '', deskT = 0, sw = 0;
  function whyNow() {
    if (pl.src === 'finger') return 'finger'; if (pl.src !== 'cam') return '';
    const v = API.vid; if (v && API.clock - lumaT > 1.5) { lumaT = API.clock; try { lumaC = lumaC || Object.assign(document.createElement('canvas'), { width: 8, height: 6 }).getContext('2d', { willReadFrequently: true }); lumaC.drawImage(v, 0, 0, 8, 6); const d = lumaC.getImageData(0, 0, 8, 6).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; luma = a / 48; } catch (e) { luma = 128; } }
    const k = pl.pts; if (!pl.seen || !k) return luma < C.darkBelow ? 'dark' : k && k[0].visibility > .5 && k[0].x > .01 && k[0].x < .99 && k[0].y > .01 && k[0].y < .99 ? 'close' : 'nobody';   // a face but no shoulders = too close
    if (!(ok(11) && ok(12))) return luma < C.darkBelow ? 'dark' : 'close';
    if (sw && sw < C.farBelow) return 'far';
    if (desk) { const dT = API.clock - (deskT || (deskT = API.clock)); return dT < C.deskSign || LN && LN[SVO.desk] && C.signVoice && dT < 20 && (!SV.n.desk || SV.cur === 'desk' && API.clock < SV.until) ? 'desk' : ''; }
    return '';
  }
  function sign() {
    const playing = API.started && part.n !== 'wait' && part.n !== 'alive' && part.n !== 'done' && part.n !== 'end', w0 = playing ? whyNow() : '', w = CFG.start && (/^(desk|finger)$/.test(w0) || window.START && START.step) ? '' : w0;   /* [n23] a page with the start as a conversation: the desk and the finger are told by her lines, and while her card stands no sign says it again */
    if (w !== whyC) { whyC = w; whyT = API.clock; }
    const hold = w === 'desk' || w === 'finger' ? .2 : 1.2, now = API.clock - whyT >= (w ? hold : .4) ? w : shown;
    if (shown) speak(shown);
    if (now === shown) return; const was = shown; shown = D.why = now || '';
    sgE.hidden = !shown; sgE.textContent = SIGN[shown] || ''; sgE.className = shown === 'desk' ? 'calm' : '';
    const hard = k => !!k && k !== 'desk' && k !== 'far'; if (hard(was) && !hard(shown)) API.fire('found', { part: 'body' }); if (hard(shown) && !hard(was)) API.fire('lost', { part: 'body', why: shown });
  }

  /* ---------- seeing: what is in the picture, and (Freeze) how far every point has travelled lately ---------- */
  const H = {}, HOLD = {}; let lastK = null, swS = 0;
  function see() {
    const k = pl.pts; if (pl.src !== 'cam' || !k || !pl.seen) { if (pl.src !== 'cam') desk = false; lastK = k; return; } if (k === lastK) return; lastK = k;
    const A = API.vid && API.vid.videoHeight ? API.vid.videoWidth / API.vid.videoHeight : 4 / 3; const swA = Math.max(.02, Math.hypot((k[11].x - k[12].x) * A, k[11].y - k[12].y)); sw = swA; swS = swS ? swS + (swA - swS) * .08 : swA;   // shoulder width as a part of the picture's height (the engine's ruler); the slow one is the ruler of the hold (one shaky picture must not look like movement)
    if (ok(23) && ok(24)) hipT = API.clock; desk = ok(11) && ok(12) && API.clock - hipT > 2;
    if (GAME !== 'freeze') return;
    if (!fz.on) return; const t = API.clock, sure = j => k[j].visibility > (j === 15 || j === 16 ? .6 : .5) && k[j].x > EDGE && k[j].x < 1 - EDGE && k[j].y > EDGE && k[j].y < 1 - EDGE; fz.N++; if (t - fz.t0 > GRACE) fz.NG++; fz.calc = null;
    for (const p in JT) for (const j of JT[p]) if (sure(j)) (H[j] || (H[j] = [])).push([t, k[j].x * A, k[j].y]);   // the judge's own rule: only points surely inside the picture
  }
  /* how far a point travelled between t0 and t1, the wildest pictures left out (as the judge: 7% at each end; at least one picture at each end from 8 pictures on) */
  const span = (a, t0, t1, need) => { const q = a.filter(s => s[0] >= t0 && s[0] <= t1); if (q.length < need) return 0; let m = 0; for (const c of [1, 2]) { const v = q.map(s => s[c]).sort((x, y) => x - y), n = v.length, cut = n >= 8 ? Math.max(1, Math.floor(n * .07)) : 0; m = Math.max(m, v[n - 1 - cut] - v[cut]); } return m / (swS || 1); };
  function movingNow() {                                                 // { part: [now (the last half second), judged (since the judging began)] }, worked out once a camera picture
    if (fz.calc) return fz.calc; const t = API.clock, tg = fz.t0 + GRACE, o = {};
    for (const p in JT) { let a = 0, b = 0; for (const j of JT[p]) { const h = H[j]; if (!h) continue; a = Math.max(a, span(h, Math.max(fz.t0 + .12, t - C.win), t, 4)); if (t > tg && h.filter(s => s[0] >= tg).length >= Math.max(3, fz.NG * .8)) b = Math.max(b, span(h, tg, t, 3)); } o[p] = [a, b]; }
    return fz.calc = o;
  }

  /* ---------- FREEZE ---------- */
  const FR = {}, FD = {}; (function walk(steps) { for (let i = 0; i < (steps || []).length; i++) { const s = steps[i]; if (s.steps) walk(s.steps); if (s.freeze && i > 0 && steps[i - 1].part === 'dance' && steps[i - 1].dur) { FR[s.i || 1] = steps[i - 1].dur; FD[s.i || 1] = s.freeze; } } })(CFG.show);
  const fz = { on: false, t0: 0, i: 0, top: '', cueOn: false, lastN: 9, after: -9, afterP: [], res: null, lit: 0, ripT: -9, N: 0, NG: 0, calc: null };
  API.on('freeze', d => { Object.assign(fz, { on: true, t0: API.clock, i: (d && d.i) || 1, lit: 0, litG: 0, litP: {}, ripT: -9, N: 0, NG: 0, calc: null }); for (const p in JT) HOLD[p] = 0; for (const j in H) delete H[j]; if (!OWN) word('FREEZE!', '#dff3ff', 1.0); dirty = true; });
  API.on('held', d => {
    if (!fz.on || OWN) return; fz.on = false; fz.after = API.clock; const good = d && d.good, seen = full().concat('head');
    let top = '', tm = 0; for (const p in HOLD) if (HOLD[p] > tm) { tm = HOLD[p]; top = p; }
    D.holds.push({ i: fz.i, good, lit: +fz.litG.toFixed(2) /* strongest light while the judge was looking (after the grace) */, litEarly: +fz.lit.toFixed(2), litParts: Object.keys(fz.litP), top, m: d && d.m });
    if (good === true) { S.hit = { t: API.clock, part: 'all', grade: d.m < C.move1 * .5 ? 'perfect' : 'good', amp: 1 }; fz.afterP = seen; fz.res = 'held'; word('YOU HELD IT!', GREEN, 1.3); }
    else if (good === false) { fz.res = 'moved'; fz.afterP = top ? [top] : []; if (top) S.near = { t: API.clock, part: top }; word('SO CLOSE!', SOFT, 1.2, true); }
    else { fz.res = null; fz.afterP = []; }
    dirty = true;
  });
  function freezeState() {
    if (OWN) { S.calm = null; S.rise = {}; S.cue = false; S.dim = 0; S.parts = []; S.rings = []; S.b = .5; D.bar = -1; D.phase = ''; fz.on = false; dots(0); return; }
    const t = API.clock, dur = part.n === 'dance' ? FR[part.i] : 0; S.calm = null; S.rise = {}; S.cue = false; S.dim = 0; D.bar = -1;
    if (fz.on) {                                                         // the hold
      const dt = t - fz.t0, pop = dt * bps < .14, parts = full().concat('head'); D.phase = 'hold'; D.bar = clamp(dt / (FD[fz.i] || 2.9));
      S.b = pop ? dt * bps : .5; S.cue = pop; S.rings = RING(); S.calm = Object.fromEntries(parts.map(p => [p, true])); S.parts = pop ? full() : [];
      if (!pop && dt > .35 && pl.src === 'cam') { let best = '', bm = 0;
        const M = movingNow(); for (const p of parts) { const [now, judged] = M[p] || [0, 0], m = dt > GRACE + .15 ? Math.min(now, judged) : now, a = m > C.move0 ? clamp(.35 + .65 * (m - C.move0) / (C.move1 - C.move0)) : 0; HOLD[p] = Math.max(HOLD[p] || 0, judged); if (a > 0) { S.parts.push(p); S.rise[p] = a; fz.lit = Math.max(fz.lit, a); if (dt > GRACE + .15) { fz.litG = Math.max(fz.litG, a); fz.litP[p] = 1; } if (m > bm) { bm = m; best = p; } } }
        if (best && t - fz.ripT > .45) { fz.ripT = t; S.near = { t, part: best }; } }
      dots(3); return;
    }
    if (t - fz.after < (fz.res === 'held' ? .62 : .5) && fz.res) { D.phase = fz.res; S.parts = fz.afterP; const h = fz.res === 'held'; S.b = h ? .137 : .5; S.cue = h; S.rings = h ? RING() : []; dots(0); return; }   // held: every band jumps green, ONE burst and one tick mark (nine at once hid the player)
    if (dur) {                                                           // dancing: the count-down to the freeze
      const left = dur - part.t, b = -left * bps; D.phase = 'dance'; S.b = b; S.parts = full(); S.rings = RING(); S.cue = b > -2.86;
      const n = b >= -1 ? 2 : b >= -2 ? 1 : 0; dots(n); if (n !== fz.lastN) { if (n > fz.lastN) API.snd('tick', .5); fz.lastN = n; }
      if (S.cue && !fz.cueOn) API.fire('cue', { part: 'hips', parts: S.parts, at: t + left, mode: 'freeze' }); fz.cueOn = S.cue; return;
    }
    D.phase = ''; S.parts = []; S.rings = []; S.b = .5; fz.cueOn = false; fz.lastN = 9; dots(0);
  }
  const RING = () => pl.src === 'cam' && desk ? ['shoulders'] : ['hips'];   // one ring for the whole body (CUES.md): the belt; at a desk the shoulders

  /* ---------- ENERGY ---------- */
  const en = { cueOn: false, lvT: -9 };
  API.on('level', d => { if (GAME !== 'energy') return; const top = d && d.n >= d.of; S.hit = { t: API.clock, part: 'all', grade: top ? 'perfect' : 'good', amp: 1 }; en.lvT = API.clock; word(top ? 'FULL POWER!' : 'LEVEL ' + d.n + '!', GREEN, 1.3); dirty = true; });
  API.on('near', d => { if (GAME !== 'energy' || !d || d.part !== 'energy') return; S.near = { t: API.clock, part: 'shoulders' }; word('MORE!', SOFT, 1.1, true); en.more = API.clock; dirty = true; });
  function energyState() {
    const E = API.energy || window.ENERGY, t = API.clock; S.calm = null; S.cue = false; S.rings = []; S.b = API.beat(); D.bar = -1;
    if (!E || !(E.on || part.n === 'dance' && E.level >= (E.of || 3))) { D.phase = ''; S.parts = []; S.aura = 0; S.rise = {}; en.cueOn = false; return; }
    const N = E.of || 3, lv = clamp(E.live || 0); D.phase = E.on ? 'fill' : 'lap'; S.parts = E.parts || ['shoulders', 'hands']; S.rise = Object.fromEntries(S.parts.map(p => [p, lv])); S.aura = clamp((E.level + (E.on ? E.charge : 0)) / N);
    if (E.on && (E.charge > C.ring || E.due)) { S.cue = true; S.rings = E.ring || ['shoulders'] /* [n67] o-energy: round the hips, a ring round the shoulders lay over two faces */; if (!en.cueOn) API.fire('cue', { part: 'shoulders', parts: S.parts, at: t, mode: 'energy' }); } en.cueOn = S.cue;
    if (!CONV && en.more && t - en.more < 8 && t > en.more + .5) { if (speak('more')) en.more = 0; }
  }

  /* ---------- the You box ---------- */
  const fr = { x: .5, y: .5, h: 1, t: 0, on: false, fill: !!(API.CFG.cues && API.CFG.cues.fill) }, KS = {}; let tick = 0;
  function drawBox() {
    const w = 240, h = 320, vid = API.vid, cam = pl.src === 'cam'; yc.style.display = cam ? 'block' : 'none'; if (!cam) { if (window.CUE) window.CUE.you = {}; return; }
    if (API.HALF && API.HALF.on) API.HALF.fit(yc, g, w, h); g.fillStyle = '#231546'; band_(g, w, h + (g.__m ? g.__m.y : 0)); let K = null, maxY = h;
    if (vid && vid.videoWidth) { const r = youFrame(g, vid, pl.seen ? pl.pts : null, ok, fr, KS, API.clock); K = r.K; maxY = r.maxY; if (desk && K) K.hipL = K.hipR = K.knL = K.knR = null; }
    if (K && K.shL && K.shR) { Object.assign(YS, S); YS.rings = S.rings.includes('hips') && !(K.hipL && K.hipR) ? ['shoulders'] : S.rings; drawYouCues(g, K, YS, { min: 9, maxY, parts: PARTS6 }); } else if (window.CUE) window.CUE.you = {};
    { const gr = g.createLinearGradient(0, 0, 0, 74); gr.addColorStop(0, fr.fill ? '#1b123899' : '#1b1238e6'); gr.addColorStop(.7, fr.fill ? '#1b12382e' : '#1b123855'); gr.addColorStop(1, '#1b123800'); g.fillStyle = gr; band_(g, w, 74); }
    const t = API.clock, age = t - D.wordT, E = GAME === 'energy' ? API.energy || window.ENERGY : null;
    if (D.bar >= 0) {                                                    // the hold: one bar that fills to the end of the freeze, so the player knows how long
      g.fillStyle = '#ffffff55'; g.beginPath(); g.roundRect(10, 13, 220, 11, 5.5); g.fill(); g.fillStyle = '#dff3ff'; g.beginPath(); g.roundRect(10, 13, Math.max(11, 220 * D.bar), 11, 5.5); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    } else if (E && (E.on || D.phase === 'lap') && !CONV) {                       // the stars the player has really filled
      const N = E.of || 3; g.font = '800 24px system-ui,sans-serif'; g.textAlign = 'center';
      for (let i = 0; i < N; i++) { const on = i < E.level, pop = on && i === E.level - 1 ? 1 + .5 * clamp(1 - (t - en.lvT) / .3) : 1, x = w / 2 + (i - (N - 1) / 2) * 34; g.save(); g.translate(x, 27); g.scale(pop, pop); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText('\u2605', 0, 0); g.fillStyle = on ? GOLD : '#ffffff66'; g.fillText('\u2605', 0, 0); g.restore(); }
    }
    if (API.youDraw) API.youDraw(g, K, { w, h, maxY, desk, vid });   /* [n8 freeze] a game add-on draws on the player's picture, in the same units, with the same named points */
    if (!OWN && !CONV) { const tx = (GAME === 'energy' && D.phase ? 'YOUR ENERGY' : D.phase === 'dance' ? 'DANCE!' : D.phase === 'hold' ? 'HOLD STILL' : 'YOU') ; g.font = '800 13px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'left'; const tw = g.measureText(tx).width, ly = desk ? 33 : g.__m ? h + g.__m.y - g.__m.tag : h - 26, lx = g.__m ? 7 - g.__m.x : 7;
      if (!(desk && age < D.wordD)) { g.fillStyle = '#1b1238d8'; g.beginPath(); g.roundRect(lx, ly, tw + 14, 19, 9.5); g.fill(); g.fillStyle = D.phase ? GOLD : '#fff'; g.fillText(tx, lx + 7, ly + 14); } }
    if (age >= 0 && age < D.wordD && D.word && !CONV) {
      const k = 1 + .28 * clamp(1 - age / .14), big = !D.wordS; g.save(); g.translate(w / 2, (big ? 58 : 56) - 5 * clamp(age / .3)); g.scale(k, k); g.globalAlpha = clamp((D.wordD - age) / .2) * (big ? 1 : .95);
      g.font = `800 ${big ? (D.word.length > 10 ? 25 : 29) : 19}px "Baloo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.lineWidth = big ? 6 : 5; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(D.word, 0, 0); g.fillStyle = D.wordC; g.fillText(D.word, 0, 0); g.restore();
    }
  }

  API.on('start', () => { Object.assign(fz, { on: false, cueOn: false, lastN: 9, after: -9, res: null }); Object.assign(SV, { until: -9, quiet: -9, last: -9, n: {}, at: {}, cur: '' }); Object.assign(D, { holds: [], said: [], word: '', wordT: -9, phase: '' }); S.hit = S.near = null; S.aura = 0; shown = ''; whyC = ''; deskT = 0; hipT = API.clock; fr.on = false; for (const k in KS) delete KS[k]; for (const k in H) delete H[k]; sgE.hidden = true; dots(0); loading = null; loadVoice(); });
  return {
    after() {
      S.t = API.clock; see(); if (GAME === 'freeze') freezeState(); else energyState(); S.done = {}; S.hide = false;
      if (S.hit && S.t - S.hit.t < .55 && !S.parts.length) S.parts = full();   // the green answer needs its bands
      kit.update(S); sign();
      if (dirty || API.FILM || API.youLive || !(tick++ % 2)) { if (API.youDue()) { dirty = false; drawBox(); } else dirty = true; }
    }
  };
}
function banner(msg) {
  let b = document.getElementById('xerr');
  if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); }
  b.textContent = msg;
}
