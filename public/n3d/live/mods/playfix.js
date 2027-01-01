/* PLAYFIX (lane n67, 1 Jan 2027): the small repairs that make original Nova's three other games play better. Pages: o-freeze, o-energy, o-up (copies of t-freeze, t-energy, t-up; those do not load this file).
   Page json: "mods": [..., "playfix"] and "pf": { ... }. Address "&pf=off" = the page without it. No new game, no new effect.
   1. HIS PLACE. Half of him beside the picture, or so close that only his head and chest are in it (a phone in the hand is the same picture): ONE sign with a small moving drawing and two words, one spoken line, and the
      game stands still (the engine's own hold, as mods/wait.js does for an empty room). He moves to the right place = it goes on where it stood. Any tap = it goes on at once. Close and steady for `self` s = he sits there:
      it goes on with the top half. A phone that shakes in a hand, or half a body, never starts a game: after `most` s a quiet end with "Play again".
      Never in a freeze or its count-in: the music is the clock there.
   2. NO LINE TWICE. The same words are said once in a game. `alt` names another recording for the second time, else she is silent (the big word on the screen still answers).
   3. NEVER "come dance with me" to a child whose moves were counted in the last seconds.
   4. TOUCH. Every button answers the finger on the way down, no double tap zoom.
   Numbers without a source are marked [CLI-FILL]. Debug: window.PF. */
const DEF = { bad: 1.1 /* [CLI-FILL] s before the sign at the start */, mid: 1.6 /* [CLI-FILL] s in the middle of a game: a jump to the side is no wrong place */, ok: .45 /* [CLI-FILL] s in the right place before it goes on */, button: 8 /* [CLI-FILL] s before "Play here" is offered */, self: 16 /* [CLI-FILL] s; Freeze and Energy waited 24 and 40 */, most: 60 /* as long as the wait for nobody (mods/wait.js) */, second: 11 /* s: the other line, once */,
  alt: {}, mute: [], free: ['s_again', 'n_hi', 'n_hi2', 'n_back', 'n_ok', 'n_meet', 'freeze', 'wait_there', 'wait_back'], jamS: 4 };
const CSS = `#pfs{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);bottom:calc(var(--lb,54px) + 4px);transform:translateX(-50%);z-index:8;display:grid;grid-template-columns:auto auto;align-items:center;justify-items:center;gap:6px 12px;padding:8px 14px 8px 8px;border-radius:22px;background:#34205ff2;color:#ffd23f;border:4px solid #ffd23f;font:800 clamp(22px,min(6.4vw,5vh),40px)/1 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 0 #34205f66;touch-action:manipulation}
#pfs[hidden]{display:none}#pfs svg{width:clamp(92px,13vh,140px);height:auto;display:block;grid-row:1/3}#pfs span{grid-column:2}#pfs:has(button[hidden]) span{grid-row:1/3}#pfs button{grid-column:2;border:0;border-radius:999px;min-height:50px;min-width:140px;padding:0 20px;font:inherit;font-size:20px;background:#ffd23f;color:#34205f;cursor:pointer}#pfs button[hidden]{display:none}#pfs button:focus-visible{outline:4px solid #fff}
#pfs .kid{transform-box:view-box;transform-origin:50% 100%}#pfs[data-k=close] .kid{animation:pfc 2.2s ease-in-out infinite}#pfs[data-k=left] .kid{animation:pfl 2s ease-in-out infinite}#pfs[data-k=right] .kid{animation:pfr 2s ease-in-out infinite}
@keyframes pfc{0%,15%{transform:scale(2.1) translateY(26px)}65%,100%{transform:scale(1)}}@keyframes pfl{0%,15%{transform:translateX(-50px)}65%,100%{transform:none}}@keyframes pfr{0%,15%{transform:translateX(50px)}65%,100%{transform:none}}
@media (prefers-reduced-motion:reduce){#pfs .kid{animation:none!important}}
body.pfon #uui,body.pfon #ui,body.pfon #usign,body.pfon #c2sign,body.pfon #scard,body.pfon #sarr,body.pfon #wsign,body.pfon #isign,body.pfon #uturn,body.pfon #uher,body.pfon #fzcard,body.pfon #isoc,body.pfon #big{visibility:hidden!important}
@media (min-aspect-ratio:1/1){body.pf.ui.split:not(.door) #big#big#big#big{left:0!important;width:var(--nw)!important;top:auto!important;bottom:calc(var(--H) - var(--nh) + 92px)!important}}   /* a laptop: the big word stood on his head; now it stands in her half, over her words */
body.pf.ui.split[data-lay=dance]:not(.waiton) #cst,body.pf.fzr.ui.split #cst{visibility:hidden}   /* in a dance she jumps: her face went under the little state badge */
button,a,input{touch-action:manipulation}button.pfp{filter:brightness(1.18);transform:scale(.94)}#uui button,#ui button{-webkit-tap-highlight-color:transparent}`;
const PIC = '<svg viewBox="0 0 120 84" aria-hidden="true"><defs><clipPath id="pfk"><rect x="6" y="5" width="108" height="74" rx="9"/></clipPath></defs><rect x="6" y="5" width="108" height="74" rx="9" fill="#8df5c8"/><g clip-path="url(#pfk)"><g class="kid" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="24" r="8" fill="#ffb27a"/><path d="M60 37v17M60 40l-12 8M60 40l12 8" stroke="#7a52e8" stroke-width="8"/><path d="M60 56l-6 18M60 56l6 18" stroke="#34205f" stroke-width="7"/></g></g><rect x="6" y="5" width="108" height="74" rx="9" fill="none" stroke="#fff" stroke-width="5"/></svg>';

export async function make(API) {
  if (API.Q.get('pf') === 'off') return {};
  const C = Object.assign({}, DEF, API.CFG.pf), { on, fire, $, pl } = API, c = () => API.clock, wide = () => innerWidth > innerHeight;
  const S = window.PF = { st: '', k: '', t0: 0, waited: 0, log: [], twice: [], shaky: false, seen: '', closeOk: false }, lg = (k, d = {}) => { S.log.push([+c().toFixed(2), k, d]); if (S.log.length > 200) S.log.shift(); fire('log', { k: 'playfix.' + k, ...d }); fire('place', { k, ...d }); };
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); document.body.classList.add('pf');
  const sign = document.createElement('div'); sign.id = 'pfs'; sign.hidden = true; sign.setAttribute('role', 'status'); sign.innerHTML = PIC + '<span></span><button type="button" hidden>Play here</button>'; document.body.append(sign); const word = sign.querySelector('span'), here = sign.querySelector('button');

  /* ---------- 2 and 3: her lines ---------- */
  const said = new Set(), text = n => ((API.LINES[n] || {}).t || '').trim(), say0 = API.say; let liftT = -99, beganAt = 0;
  for (const k of ['lift', 'streak']) on(k, d => { if (k === 'lift' || d && d.n > 0) liftT = c(); });
  on('say', d => { if (d && d.t) said.add(String(d.t).trim()); });
  API.say = (n, pr, x) => { const t = (x && x.t || text(n)).trim(); if (/^t_(come|tiny|show)/.test(n) && c() - liftT < C.jamS) { S.twice.push([+c().toFixed(1), n, 'he dances']); return 0; }
    if (API.Q.get('lesson') === '1') return say0(n, pr, x);   /* the older, longer lesson counts with her words: they must come again */
    if (C.mute.includes(n)) { S.twice.push([+c().toFixed(1), n, 'not in his turn']); return 0; }
    if (t && said.has(t) && !C.free.includes(n) && !/^wait_/.test(n)) { const a = (C.alt[n] || []).find(q => API.LINES[q] && !said.has(text(q))); S.twice.push([+c().toFixed(1), n, a || 'silent']); return a ? say0(a, pr) : 0; }
    return say0(n, pr, x); };

  /* ---------- two lines that are not in every game's own set: her own voice, recorded for other pages ---------- */
  const X2 = { mid: ['../voice-together/', 'mid'], spot: ['../wait/', 'spot'] }, LX = {}, BX = {}; let mids = 0, beck = 0; for (const k in X2) try { LX[k] = await fetch(new URL(X2[k][0] + 'lines.json', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => j[X2[k][1]]); } catch (e) { console.warn('playfix: the line "' + k + '" is missing, the sign stands without it'); }
  on('start', () => { const AC = API.AC; if (AC && !API.FILM) for (const k in LX) if (LX[k] && !BX[k]) fetch(new URL(X2[k][0] + (LX[k].file || X2[k][1] + '.mp3'), import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { BX[k] = b; }).catch(() => console.warn('playfix: voice file missing: ' + k)); });
  const extra = k => LX[k] ? say0('pf_' + k, 1, { t: LX[k].t, m: LX[k].m, d: LX[k].d, buf: BX[k], by: 'playfix', show: true }) : 0;
  const speak = (k, n) => { if (API.talking) return 0; if (k !== 'close') return n ? extra('spot') : mids++ < 2 ? extra('mid') : 0; const L = (n ? ['u_sClose'] : wide() ? ['u_sClose'] : ['n_down', 'u_sClose']).find(q => API.LINES[q] && !said.has(text(q))); return L ? say0(L, 1) : 0; };

  /* ---------- 1. where is he? '' = nobody, ok | close | left | right (the side of the MIRRORED picture on which he stands too far out) ---------- */
  let last = null, H = [], ex = 0, ey = 0, er = 0, lastT = 0, res = '';
  const inX = p => p.x > .015 && p.x < .985, inP = p => inX(p) && p.y > .01 && p.y < .99, sure = p => (p.visibility ?? 1) > .5 && inP(p);
  function look() { const k = pl.pts; if (k === last) return res; last = k; if (!k || !k[11] || !k[12]) { H = []; return res = ''; } const t = c(), v = API.vid, A = v && v.videoHeight ? v.videoWidth / v.videoHeight : 4 / 3, L = k[11], R = k[12], w = Math.hypot((L.x - R.x) * A, L.y - R.y), mid = (L.x + R.x) / 2;
    /* does the whole picture shake (a phone in a hand)? All points go the same way, sideways AND up and down, and he does not move inside it. Only asked when he is close */
    const P = [0, 7, 8, 11, 12, 13, 14, 23, 24, 15, 16].map(i => [k[i].x * A, k[i].y]); H.push([t, P]); while (H[0][0] < t - .6) H.shift(); const o = H.find(h => h[0] > t - .34); if (o && t - o[0] > .1) { const g = t - o[0], d = P.map((p, i) => [(p[0] - o[1][i][0]) / g, (p[1] - o[1][i][1]) / g]), m = d.reduce((a, q) => [a[0] + q[0] / d.length, a[1] + q[1] / d.length], [0, 0]), r = d.reduce((a, q) => a + Math.hypot(q[0] - m[0], q[1] - m[1]) / d.length, 0), a = 1 - Math.exp(-Math.min(.3, t - lastT) / 1.2); ex += (Math.abs(m[0]) - ex) * a; ey += (Math.abs(m[1]) - ey) * a; er += (r - er) * a; } lastT = t; S.m = [+(ex / w).toFixed(3), +(ey / w).toFixed(3), +(er / w).toFixed(3)]; const near = !wide() && !(sure(k[25]) && sure(k[26])); S.shaky = near && ex > (S.byHand ? .1 : .2) * w && ey > (S.byHand ? .08 : .15) * w && er < (S.byHand ? .55 : .4) * Math.hypot(ex, ey) && er < .3 * w;   /* shoulder widths a second, measured on the pretend children (tools/n3d/playfix): phone in a hand .29 to .6 sideways, .22 to .37 up and down, .08 to .24 inside him; a dancer .66, .74, .52 and more; somebody who stands .38, .09, .19 */
    const e = S.st && S.k !== 'close' ? .06 : .015 /* once asked to move over he must be clearly inside: nobody is sent to and fro at the edge */, out = [11, 12, 23, 24].map(i => k[i].x < e ? -1 : k[i].x > 1 - e ? 1 : 0), lo = out.filter(q => q < 0).length, hi = out.filter(q => q > 0).length, hips = sure(k[23]) && sure(k[24]), full = sure(L) && sure(R);
    if (w < .75 * A && (lo > 0) !== (hi > 0) && (out[0] || out[1])) return res = (lo ? 'right' : 'left');   /* the picture is a mirror: x 0 of the camera is the right side of the screen */
    S.hand = Math.min(2.5, Math.max(0, (S.hand || 0) + (S.shaky ? 1 : -1) * Math.min(.3, t - (S.handT || t)))); S.handT = t; if (S.hand > (S.byHand ? .01 : 1.5)) { S.byHand = true; return res = 'close'; } if (!wide() && !hips && w > .24 || w > (wide() ? .62 : .5)) return res = 'close'; return res = full ? 'ok' : hips ? 'ok' : 'part'; }

  const busy = () => { const W = window.START, b = window.__brain, L = window.LIVE, F = window.FZ; return !!(W && W.step === 'name' || b && b.pending || L && L.st || $('go') && !$('go').hidden || F && F.on && F.round > 0 && (F.phase !== 'dance' || F.cutB - API.beat() < 9) || API.frozen); };
  const ready = () => said.size > 0 && (said.has(text((API.CFG.start || {}).today || '')) || c() - beganAt > 20);
  let bad = 0, good = 0, sides = 0, n = 0, tries = 0, over = false, pose = null, leave = -99;
  function show(k) { if (S.k === k && !sign.hidden) return; S.k = k; sign.dataset.k = k; word.textContent = k === 'close' ? 'STEP BACK' : k === 'left' ? 'MOVE OVER \u2192' : '\u2190 MOVE OVER'; sign.hidden = false; document.body.classList.add('pfon'); fire('sign', { t: word.textContent, by: 'playfix' }); }
  const hide = () => { sign.hidden = true; here.hidden = true; S.k = ''; document.body.classList.remove('pfon'); };
  function begin(k) { const h = API.hold(); pose = h && h.f; S.st = 'wait'; S.t0 = c(); good = 0; n = 0; beck = 0; tries++; show(k); try { API.go(API.mover('wave'), .35); } catch (e) { } API.smile = .9; lg('wait', { k }); }
  function goOn(why) { S.st = ''; S.byHand = false; S.hand = 0; S.waited += c() - S.t0; hide(); bad = 0; leave = c(); if (why === 'ok') { API.snd('win', .3); API.smile = 1; } else S.closeOk = true; if (why === 'here') fire('live.sit', {}); if (pose) try { API.go(pose, .3); } catch (e) { } pose = null; if (API.held) API.release(true); lg('go on', { why, after: +(c() - S.t0).toFixed(1) }); }
  /* the same quiet end as for an empty room (mods/wait.js): nothing was played, so no ending show */
  function end() { over = true; S.st = 'over'; hide(); document.body.classList.add('waitend'); if (API.quit) API.quit(); try { const g = API.game; if (g && g.reset) g.reset(); } catch (e) { } try { API.go(API.mover('idle'), .5); } catch (e) { } API.P('done'); const E = [window.ENDS, window.BYE].filter(Boolean).map(o => [o, o.on]); for (const e of E) e[0].on = true; try { fire('done', { why: 'nobody' }); } finally { for (const e of E) e[0].on = e[1]; } if (!API.FILM) { const g = $('go'), b = $('cam'), q = $('nocam'); if (g) g.hidden = false; if (b) b.textContent = 'Play again'; if (q) q.hidden = true; } lg('end', {}); }
  here.onclick = e => { e.stopPropagation(); if (S.st === 'wait') goOn('here'); };
  addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (b) { b.classList.add('pfp'); setTimeout(() => b.classList.remove('pfp'), 170); } if (S.st === 'wait' && !(b && b === here)) goOn(S.k === 'close' ? 'here' : 'tap'); }, true);
  on('start', () => { said.clear(); S.twice.length = 0; S.log.length = 0; Object.assign(S, { st: '', waited: 0, closeOk: false, shaky: false, hand: 0, handT: 0, byHand: false }); over = false; bad = good = tries = sides = mids = 0; beganAt = c(); liftT = -99; ex = ey = er = 0; hide(); document.body.classList.remove('waitend'); });
  on('done', () => { if (S.st === 'wait') { S.st = ''; hide(); if (API.held) API.release(false); } });
  API.pf = { get shaky() { return S.shaky && !S.closeOk; } /* he said "here": then everything he does counts */, get waiting() { return S.st === 'wait'; } };

  return { before(dt = .03) {
    if (!API.started || API.away) return; if (over) { if (!API.held) API.hold(); return; } if (pl.src !== 'cam' || API.part.n === 'done') { if (S.st) { S.st = ''; hide(); if (API.held) API.release(true); } return; }
    const k = S.seen = look(), wrong = k === 'left' || k === 'right' || k === 'close' && !S.closeOk && !(window.FZ && FZ.round > 0);   /* in the middle of Freeze the game has its own step-back card and the music goes on */
    if (!S.st) { if (k === 'ok' && c() - leave > 3) S.closeOk = false; if (!wrong || busy() || !ready() || API.held) { bad = wrong ? bad : 0; return; } bad += dt; const L = API.lineNow && API.lineNow(); if (bad > (S.waited || API.part.n !== 'ask' && tries ? C.mid : C.bad) && c() - leave > 1.5 && (!L || L.left <= .045 + dt * 1.4)) begin(k); return; }
    const w = c() - S.t0; if (!API.held) { if (busy()) return; API.hold(); } if (wrong) { good = 0; show(k); } else if (k) { good += dt; if (good > (S.k !== 'close' || S.byHand ? 1 : C.ok)) return goOn('ok'); } else good = 0;
    if (n === 0 && w > .25) { if (speak(k || S.k, 0)) n = 1; else if (w > 2) n = 1; } else if (n === 1 && w > C.second) { n = 2; speak(S.k, 1); }
    if (w - beck > 5.5) { beck = w; if (!API.talking && n) { API.snd('win', .12); if (API.cheer) API.cheer('wave'); } }   /* a soft sound and a wave of the friends: she waits, nothing is broken */
    if (S.k === 'close') { if (w > C.button && here.hidden) here.hidden = false; if (w > C.self && !S.shaky && !S.byHand && !API.talking) return goOn('here'); } else here.hidden = true;
    if (S.k !== 'close') sides += dt; if (w > C.most || sides > C.most) end();
  } };
}
