/* WAVE 3 (lane n30, 31 Dec 2026): the arm wave after the owner's own script. Page key "wave3": {} (t-wave3.json). Notes, numbers and tests: tools/n3d/wave3/README.md. Words: tools/n3d/wave3/lines.py. Eyes and judge: wave3see.js. Pictures: wave3show.js.
   HELLO she waves while she talks, each joint on its word -> PLACE waits until his arm and shoulders are in the picture -> WRIST, ELBOW, SHOULDER: she shows, then SHE COPIES HIM, live and mirrored -> ALL THREE -> PLAY: he stands beside her in her room, she passes the wave to his hand, he passes it back -> END.
   ONE VOICE: every line goes through tell(): a file, once, never also a [SAY] note to the live voice (oneVoice, mods/brain.js). The live voice only answers when he speaks; the game waits for that with the music low.
   TRUTH: a word of praise only right after a move the camera counted (S.good). NOBODY STUCK: every wait has an end, except a face without an arm: there she waits, with a button. */
import { decide } from './decide.js';
import { makeEyes } from './wave3see.js';
import { makeShow } from './wave3show.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ez = (a, b, r, d) => a + (b - a) * (1 - Math.exp(-r * d)), PI = Math.PI;
const COL = ['#4fd0ff', '#ffb02e', '#ff6fb0'], GOLD = '#ffd23f', JN = ['wrist', 'elbow', 'shoulder'];
const bump = u => Array.from({ length: 8 }, (_, k) => { const d = Math.abs(k - u) / 1.7; return d < 1 ? Math.cos(d * PI / 2) ** 2 : 0; });
export function makeWave3(X) {
  const { $, B, pl, part, P, MV, pose, getq, putq, body, hip, go, T, cam } = X, O = Object.assign({ offer: 20, faceEnd: 120, nobody: 75, most: 8, fast: 3, good: 2.4, passes: 6, playSec: 46, wait: 6.5, help: 8 }, X.CFG.wave3), base = new URL('./wave3/', import.meta.url).href, BPS = 92 / 60, BEAT = 1 / BPS;
  const S = window.W3 = { on: false, step: '', c: 0, next: false, redo: '', slow: 1, first: 1, copy: 0, pass: 0, made: 0, good: {}, sec: {}, log: [], mine: '', lines: [], paused: 0, fast: false, near: false, along: false, duo: false, lead: 0, praiseAt: -99, tries: 0, sayN: {} };
  const note = (k, d = {}) => { S.log.push([+X.clock.toFixed(2), k, d]); if (S.log.length > 800) S.log.shift(); X.fire('log', { k: 'w3.' + k, ...d }); X.fire('w3', { k, ...d }); };
  const red = t => { let e = $('w3err'); if (!e) { e = document.createElement('div'); e.id = 'w3err'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:99'; document.body.append(e); } if (!e.textContent.includes(t)) e.textContent += (e.textContent ? ' ' : '') + t; };
  /* what other parts of the page read (move add-on, tests) */
  const st = { out: [0, 0], outT: [0, 0], bounce: 0, bounceT: .5, slope: [0, 0], slopeT: [0, 0], lv: new Array(8).fill(0), first: 1, task: null }, shrug = [0, 0], ang = [[0, 0, 0], [0, 0, 0]], sh = [0, 0];
  const EY = makeEyes(X, S, st), SH = makeShow(X, S, EY, { COL, GOLD, st, red });

  /* ---------- files ---------- */
  const D = window.OfflineAudioContext && !X.FILM ? new OfflineAudioContext(1, 1, 48000) : null, SND = ['m-soft', 'm-1', 'm-2', 'm-3', 'm-4', 'm-5', 's-1', 's-2', 's-3', 's-jump', 's-catch', 's-big'];
  const get = (n, u, what) => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => D ? D.decodeAudioData(b) : null).then(b => { if (b) X.putBuf(n, b); }).catch(() => red(what + ' missing: ' + u.split('/').pop()));
  for (const n of SND) get(n, base + n + '.mp3', 'Sound file');
  fetch(base + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(J => { for (const n in J) { X.LINES['w3_' + n] = J[n]; if (J[n].file) get('w3_' + n, new URL(J[n].file, base).href, 'Voice file'); } S.ready = true; }).catch(() => red('Her lines (wave3/lines.json) are missing.'));

  /* ---------- her one voice ---------- */
  const brain = () => window.__brain && window.__brain.S ? window.__brain : null, live = () => { const b = brain(); return !!(b && b.S.mode === 'live'); };
  /* somebody else has her mouth: the live voice, or an answer of the chat */
  let mineTill = -9, askT = 0, askN = 0, heardT = -9; const other = () => { const b = brain(); if (live()) return !!(b.line || b.voice || askT && b.S.lines === askN && X.clock - askT < 5 || askT && X.clock - askT < .4); return X.talking && X.clock > mineTill + .15; };
  function speak(n) { const k = 'w3_' + n, L = X.LINES[k]; if (!L) { red('Voice line missing: ' + n); return 0; } S.lines.push([+X.clock.toFixed(2), n]); S.sayN[n] = (S.sayN[n] || 0) + 1; const b = brain(), d = live() && b.file ? b.file(k) || L.d : X.say(k, 1) || L.d; mineTill = X.clock + d; S.mine = n; if (!L.silent && !X.MUTE) { $('say').style.opacity = 0; } /* a line with a voice needs no text: at most three words on the screen */ return d; }
  const stop = () => S.next || S.redo || S.quit;
  /* the game's own waits: they stand still while he talks and she answers */
  function* wait(s, until) { const t = S.c; while (S.c - t < s && !stop() && !(until && until())) yield .02; }
  /* say a line when her mouth is free. at = { word: fn } things that happen on a word; until = it may end early */
  function* tell(n, o = {}) { let w = 0; while ((X.talking || S.paused) && w < 8 && !stop()) { w += .03; yield .03; } if (stop()) return; const d = speak(n), t = X.clock, L = X.LINES['w3_' + n] || { k: {} }, M = Object.entries(o.at || {}).map(([k, f]) => [(L.k || {})[k] ?? d * .5, f]).sort((a, b) => a[0] - b[0]); let i = 0; if (o.go) { if (M.length) S.marks = { t, M }; return d; } while (X.clock - t < d - (o.early || 0)) { while (i < M.length && X.clock - t >= M[i][0]) M[i++][1](); if (stop()) { X.shh(); mineTill = X.clock; return; } if (o.until && o.until()) break; yield .02; } if (o.pad ?? .12) yield o.pad ?? .12; }
  /* a small word: only into a free mouth */
  const hint = n => { if (X.talking || S.paused || stop()) return 0; return speak(n); };
  const praise = n => { S.praiseAt = X.clock; return hint(n); };
  let helpT = -99; const help = n => { if (X.clock - helpT < O.help || !X.LINES['w3_' + n] || (S.sayN[n] || 0) >= 2) return false; if (!hint(n)) return false; helpT = X.clock; note('help', { n }); return true; };

  /* ---------- music: the soft loop is the engine's song, the layers run along silently and are opened ---------- */
  let nodes = {}, bus = null, run = false, duckK = 1, talkK = 1; const layers = {}, setBus = (t = .08) => { if (bus) bus.gain.setTargetAtTime(duckK * talkK, X.AC.currentTime, t); };
  X.on('under', d => { duckK = d.k; setBus(d.k < 1 ? .05 : .25); });
  const vol = () => .8 * (X.musicVol ?? 1), start1 = n => { const AC = X.AC, b = X.bufOf('m-' + n); if (!AC || X.FILM || !b || nodes[n]) return; if (!bus) { bus = AC.createGain(); bus.connect(X.out()); setBus(.001); } const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime + .03, L = 32 * BEAT; s.buffer = b; s.loop = true; s.loopEnd = L; v.gain.value = 0; s.connect(v).connect(bus); s.start(t, (X.beat() * BEAT + .03) % L); v.gain.setTargetAtTime(layers[n] * vol(), t, .3); nodes[n] = { s, v }; };
  const layer = (n, k = 1) => { if (layers[n] === k) return; layers[n] = k; (window.LOG || []).push([+X.clock.toFixed(3), 'stem', 'm-' + n, k]); if (run) nodes[n] ? nodes[n].v.gain.setTargetAtTime(k * vol(), X.AC.currentTime, .3) : start1(n); };
  const stopAll = () => { for (const n in nodes) try { nodes[n].v.gain.setTargetAtTime(0, X.AC.currentTime, .05); nodes[n].s.stop(X.AC.currentTime + .3); } catch (e) { } nodes = {}; };
  function musicTick() { const on = S.on && X.song(); if (on && !run) { run = true; for (const n in layers) start1(n); } else if (!on && run) { run = false; stopAll(); } const k = S.paused ? .3 : 1; if (k !== talkK) { talkK = k; X.songGain(k, .3); setBus(.1); } }
  function* music() { let w = 0; while (!X.FILM && X.AC && !X.bufOf('m-soft') && w < 3) { w += .05; yield .05; } X.useSong({ id: 'm-soft', off: 0, len: 32 * BEAT, bps: BPS, vol: .95 }); X.play(); }

  /* ---------- buttons and wishes ---------- */
  const css = document.createElement('style'); css.textContent = `#ui#ui#ui{position:fixed;left:var(--hx,0px);right:auto;width:var(--hw,100vw);bottom:max(56px,calc(env(safe-area-inset-bottom) + 52px));display:flex;justify-content:flex-end;padding:0 12px;box-sizing:border-box;pointer-events:none;z-index:6}#ui#ui#ui[hidden],#w3near[hidden]{display:none}
body #ui#ui#ui button,#w3near{pointer-events:auto;border:0;border-radius:999px;background:${GOLD};color:#34205f;font:800 clamp(17px,min(4.8vw,3vh),22px)/1 "Baloo 2","Nunito",system-ui,sans-serif;padding:14px 22px;min-height:50px;white-space:nowrap;box-shadow:0 4px 0 #34205f66;cursor:pointer;width:auto!important;height:auto;aspect-ratio:auto;display:block;transition:transform .12s,background .12s}
body #ui#ui#ui button.hit,#w3near.hit{background:#5dffb0;transform:translateY(3px) scale(1.12);box-shadow:0 1px 0 #34205f66}#ui button:focus-visible,#w3near:focus-visible{outline:4px solid #fff}
#w3near{position:fixed;z-index:6;left:calc(var(--hx,0px) + 12px);bottom:max(56px,calc(env(safe-area-inset-bottom) + 52px));background:#fff}body.w3duo #ui#ui#ui{left:0;width:100vw}`; document.head.append(css);
  const ui = document.createElement('div'); ui.id = 'ui'; ui.hidden = true; const nb = document.createElement('button'); nb.className = 'n'; nb.type = 'button'; nb.textContent = 'Next'; ui.append(nb); const cb = document.createElement('button'); cb.id = 'w3near'; cb.type = 'button'; cb.textContent = 'Play close'; cb.hidden = true; document.body.append(ui, cb);
  const hit = b => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); clearTimeout(b.t_); b.t_ = setTimeout(() => b.classList.remove('hit'), 320); X.snd('tick', .6); SH.tapped(b); };
  const skip = by => { hit(nb); S.next = true; S.nexts = (S.nexts || 0) + 1; X.shh(); mineTill = X.clock; X.fire('tap', { k: 'skip' }); note('next', { step: S.step, by }); };
  nb.onclick = () => skip('button'); cb.onclick = () => { hit(cb); S.near = true; X.fire('tap', { k: 'near' }); note('close play', {}); };
  const act = (i, by = 'voice') => { if (!S.on || !i) return false; if (/^(skip|ready|play)$/.test(i)) { if (S.step === 'place' && i === 'ready') return true; skip(by); return true; } if (/^(again|help|whose|see|slow)$/.test(i)) { if (i === 'slow') S.slow = 1.5; S.redo = i; note('again', { i, by, step: S.step }); X.shh(); return true; } if (/^(left|right)$/.test(i)) { if (/wrist|elbow|shoulder|all|place/.test(S.step)) { const s = i === 'right' ? 1 : 0; if (s !== S.first) { S.first = st.first = s; S.redo = 'side'; } } return true; } return false; };
  X.on('heard', d => { if (!d || !d.text || !S.on || !live()) return; const b = brain(); heardT = X.clock; if (!d.final) return; const D_ = decide(d.text); X.fire('decided', { text: d.text, act: D_.act, ask: D_.ask }); if (D_.act && D_.act !== 'tired') act(D_.act, 'voice'); if (D_.ask || !D_.act) { askT = X.clock; askN = b.S.lines; } });

  /* ---------- her body ---------- */
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), a1 = new T.Vector3(), a2 = new T.Vector3(), dirq = (L, x, y, z) => { a1.set(L ? 1 : -1, 0, 0); a2.set(L ? x : -x, y, z).normalize(); return q1.setFromUnitVectors(a1, a2); };
  let anim = null, AMP = 1.25; const lvAng = (s, l) => { const [h, e, w, f] = (s ? [l[4], l[5], l[6], l[7]] : [l[3], l[2], l[1], l[0]]).map(x => x * AMP), ye = .092 * e - .020 * w - .012 + .02 * h, yw = .098 * w - .022, yt = -.030 + .075 * f - .02 * w, a = (dy, len) => Math.asin(cl(dy / len, -.93, .93)); return [a(ye, .19), a(yw - ye, .18), a(yt - yw, .095), h]; };
  function novaPose() { const p = MV.idle(X.clock * .9), b = X.song() ? X.beat() : X.clock * 1.4, bn = st.bounce; { const d = (1 - Math.cos(b * PI)) / 2; hip(p, .016 * bn * Math.sin(b * PI / 2), -(.02 + .022 * d) * bn); p[59] = mix(p[59], .12, bn); p[62] = mix(p[62], -.12, bn); }
    for (const L of [1, 0]) { const s = L ? 1 : 0, o = ss(st.out[s]); if (o < .001) continue; const j = L ? 6 : 9, z = [.12, .22, .16]; for (let i = 0; i < 3; i++) { const a = ang[s][i]; dirq(L, Math.cos(a), Math.sin(a), z[i] + (Math.abs(a) > 1 ? .12 : 0)); getq(p, j + i, q2); q2.slerp(q1, o); putq(p, j + i, q2); } p[L ? 65 : 66] = mix(p[L ? 65 : 66], .06, o); }
    const u = S.u ?? -9, c = u > -2 && u < 9 ? ss(cl(Math.min(u + 2, 9 - u) / 2)) : 0, k = cl((u - 3.5) / 5, -1, 1) * c; body(p, k * .09 + (sh[1] - sh[0]) * .05, 0, k * .07, -.5); return p; }
  let copyK = 0, leadK = 0; const leadLv = () => { const j = S.j, s = S.first, t = S.c * (1.9 / S.slow), v = (1 - Math.cos(t * PI)) / 2; return SHOWU[j](v, s); };
  /* one joint of the wave: the top of the wave travels over that joint and back, so the neighbours go along a little and nothing is stiff */
  const side8 = (s, u) => { const l = bump(u); return l.map((v, i) => (s ? i > 3 : i < 4) ? v : 0); }, SHOWU = [(v, s) => side8(s, s ? 8.6 - 2.9 * v : -1.6 + 2.9 * v), (v, s) => side8(s, s ? 6.7 - 1.8 * v : .3 + 1.8 * v).map(x => x * ss(v * 1.6)), (v, s) => side8(s, s ? 5.3 - 1.3 * v : 1.7 + 1.3 * v).map(x => x * ss(v * 1.4)), v => bump(9)];
  function moves(dt) { const t = anim && anim(); for (let i = 0; i < 8; i++) st.lv[i] = ez(st.lv[i], t ? t[i] : 0, 26, dt); copyK = ez(copyK, S.copy && !S.paused ? 1 : 0, 6, dt); leadK = ez(leadK, S.copy ? S.lead : 0, 3, dt); const LL = leadK > .01 && S.j != null ? leadLv() : null;
    for (const s of [0, 1]) { st.out[s] = ez(st.out[s], st.outT[s], 5, dt); st.slope[s] = ez(st.slope[s], st.slopeT[s], 3, dt); const b = lvAng(s, st.lv), h = b[3]; let A = b.slice(0, 3), shr = h * (S.j === 2 ? .95 : .5);
      if (copyK > .01 && s === S.first) { const C = EY.copy(s, S.j, dt); if (LL) { const q = lvAng(s, LL).map(x => x * .7); for (let i = 0; i < 3; i++) C.a[i] = mix(C.a[i], q[i], leadK); C.sh = mix(C.sh, q[3] * (S.j === 2 ? .9 : .4), leadK); } for (let i = 0; i < 3; i++) A[i] = mix(A[i], C.a[i], copyK); shr = mix(shr, C.sh, copyK); }
      for (let i = 0; i < 3; i++) ang[s][i] = ez(ang[s][i], A[i] + st.slope[s] * (i < 2 ? 1 : .6), 24, dt); sh[s] = ez(sh[s], shr, 18, dt); shrug[s ? 0 : 1] = sh[s] * Math.max(st.out[s], S.j === 2 ? 1 : 0); }
    st.bounce = ez(st.bounce, st.bounceT, 4, dt); }
  /* her wave: the top runs over the levels from a to b in d seconds */
  const runU = (a, b, d, only, soft) => { const t0 = S.c; S.run = { t0, d }; anim = () => { const k = cl((S.c - t0) / d), u = mix(a, b, soft ? k : mix(k, ss(k), .4)); S.u = k < 1 ? u : -9; if (k >= 1) return null; const l = bump(u); return only == null ? l : l.map((v, i) => (only ? i > 3 : i < 4) ? v : 0); }; };
  const calm = () => { anim = null; S.u = -9; }, outs = (l, r) => { st.outT = [l, r]; }, one = s => outs(s ? 0 : 1, s ? 1 : 0);
  const redo1 = () => { const r = S.redo; S.redo = ''; return r; };

  /* ---------- 1 HELLO ---------- */
  function* hello() { step('hello', 0); P('show'); SH.shot('both'); X.smile = 1; go(novaPose, .5); outs(1, 1); st.bounceT = .7; EY.reset(); yield .15;
    const b = brain(), nm = name(); { let t = X.clock; while (b && b.pending) { if ($('bok')) t = X.clock; else if (X.clock - t > 25) { b.skip && b.skip('the microphone question was not answered'); break; } yield .05; } }
    const wv = () => { const t0 = S.c, D_ = 2.1; anim = () => { const q = (S.c - t0) / D_, n = Math.floor(q), k = q - n, u = n % 2 ? mix(-1.4, 8.4, k) : mix(8.4, -1.4, k); S.u = u; return bump(u); }; }; wv(); if (nm) SH.sign('HI ' + nm.toUpperCase() + '!', 'me');
    if (live()) { const t = X.clock; while (!X.talking && X.clock - t < 4 && !stop()) yield .04; while (X.talking && X.clock - t < 9 && !stop()) yield .04; } else yield* tell('hi', { pad: .05 });
    yield* tell('today', { at: { wave: () => SH.sign('THE WAVE', 'me') } }); if (stop()) return; calm(); one(S.first); SH.sign('', 'me'); SH.shot('arm');
    const pop = j => () => { S.j = j; SH.joint(j, 'her'); SH.sign(JN[j].toUpperCase(), 'me', COL[j]); X.snd('s-' + (j + 1), .4); const t0 = S.c, s = S.first; anim = () => { const q = (S.c - t0) / .95; return q < 1 ? SHOWU[j](Math.sin(PI * cl(q)) ** .8, s) : null; }; };
    yield* tell('parts', { at: { wrist: pop(0), elbow: pop(1), shoulder: pop(2) }, pad: .65 }); calm(); SH.joint(null); SH.sign(''); S.j = null; }
  const name = () => { try { const q = (window.START && START.name) || (JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}).name || (JSON.parse(localStorage.getItem('nova.brain.v1')) || {}).name || ''; return String(q).replace(/[^\p{L}'-]/gu, '').slice(0, 9); } catch (e) { return ''; } };

  /* ---------- 2 PLACE. She waits until she sees arms and shoulders. Only a face = she never goes on by herself ---------- */
  function* place() { step('place', 1); P('ask'); if (pl.src !== 'cam') { S.along = pl.src === 'finger'; return; } X.smile = .9; let good = 0, said = 0; const t0 = S.c; let seenT = S.c, off = false;
    const ok = () => EY.place(S.near).ok; for (let i = 0; i < 20 && ok(); i++) { good += .02; yield .02; }
    if (good < .39) { outs(1, 1); SH.shot('both'); go(novaPose, .5); SH.outline(true); good = 0;
      while (!S.quit) { const E = EY.place(S.near); S.see = E.why; if (pl.seen) seenT = S.c; SH.sign(E.ok ? '' : E.why === 'nobody' ? 'STEP IN' : E.why === 'side' ? 'TO THE MIDDLE' : E.why === 'arm' ? 'SHOW YOUR ARM' : S.near ? 'SHOW YOUR ARM' : 'STEP BACK', 'you'); SH.placeOk(E.ok, E); good = E.ok ? good + .02 : Math.max(0, good - .06); if (good > .7) break; const t = S.c - t0;
        if (!said) { said = 1; yield* tell('place', { until: () => good > .5 && ok(), pad: 0, go: true }); } if (S.redo) { redo1(); said = 0; continue; }
        if (S.next) { S.next = false; if (!S.near) { S.near = true; } else { S.along = true; break; } }
        if (!S.near && t > O.offer && cb.hidden) { cb.hidden = false; note('offer close', {}); } if (S.near && !off) { off = true; cb.hidden = true; hint('here'); }
        if (E.why === 'nobody' && t > 9 && !S.sayN.nobody) hint('nobody'); if (E.why === 'arm' && t > 7) help('h_arm'); if (said === 1 && t > 32 && E.why !== 'nobody' && !X.talking) { said = 2; speak('place'); }
        if (S.c - seenT > O.nobody || t > O.faceEnd) { note('nobody came', { t: +t.toFixed(0) }); S.quit = 'nobody'; break; } yield .02; } }
    cb.hidden = true; SH.outline(false); SH.sign(''); if (S.quit || S.along) return; S.first = st.first = EY.firstArm(); X.fire('side', { side: S.first ? 'right' : 'left', by: 'arm' }); EY.start(S.first); SH.armGlow(S.first, 2.2); X.snd('s-catch', .5); X.smile = 1; note('placed', { near: S.near, first: S.first, s: +(S.c - t0).toFixed(1) }); X.shh(); if (S.c - t0 > 1) yield* tell('there'); else yield .35; }

  /* ---------- 3, 4, 5 one joint: she shows, then she copies him ---------- */
  function* joint(j) { step(JN[j], 2 + j); let round = 0; for (; ;) { S.j = j; const s = S.first; S.copy = 0; S.lead = 0; P('show', j); one(s); go(novaPose, .4); SH.shot(j === 2 ? 'sh' : 'arm'); SH.joint(j, 'her'); SH.sign('WATCH', 'me', COL[j]); X.smile = .85; EY.watch(j, s); st.bounceT = .35;
      /* she shows it big and slow while the last words are said */ const demo = n => { const t0 = S.c, D_ = (S.fast ? 1.25 : 1.6) * S.slow; S.demoEnd = t0 + D_ * n; let k0 = -1; anim = () => { const q = (S.c - t0) / D_; if (q >= n) return null; const k = Math.floor(q); if (k !== k0 && q - k > .3) { k0 = k; X.snd('s-' + (j + 1), .35); SH.ping(j, 'her'); } return SHOWU[j](Math.sin(PI * (q - k)) ** 1.1, s); }; };
      if (!round) yield* tell(JN[j], { at: { [['let', 'watch', 'up'][j]]: () => demo(2) } }); else demo(2); if (!stop()) yield* wait(6, () => S.c >= S.demoEnd - .05); calm(); if (S.redo) { redo1(); round++; continue; } if (S.next) break;
      /* TOGETHER */ P('watch', j); EY.meter(j, s); S.copy = 1; SH.joint(j, 'both'); SH.sign('TOGETHER', 'you', COL[j]); X.smile = 1; if (!round) hint('tog'); const t0 = S.c; let quiet = 0, wrong = 0, gone = 0, m = EY.m; if (S.along) S.lead = 1;
      while (!stop()) { const t = S.c - t0; m = EY.m; if (!S.along && !EY.seen(s)) { gone += .02; } else gone = Math.max(0, gone - .04); if (gone > 1.5) { S.copy = 0; const r = yield* lost(); gone = 0; S.copy = 1; if (r === 'quit') return; continue; }
        if (m.active) { quiet = 0; S.lead = Math.max(0, S.lead - .02); } else { quiet += .02; if (quiet > 1.6) S.lead = Math.min(1, S.lead + .02); } if (m.other && !m.active) wrong += .02; if (EY.otherArm(s) && !m.good) { S.first = st.first = 1 - s; S.redo = 'side'; note('other arm', {}); break; }
        if (t > 3.6 && m.good < .6 && (wrong > 1 || quiet > 2)) help(['h_hand', 'h_elbow', 'h_shoulder'][j]);
        if (t >= O.fast && m.good > t * .62 && m.good >= 2) { S.quickN = (S.quickN || 0) + 1; break; } if (t >= 5 && m.good >= O.good) break; if (t >= O.most || S.along && t >= 5) break; yield .02; }
      S.lead = 0; if (S.redo) { const r = redo1(); S.copy = 0; if (r !== 'side') round++; else round = Math.max(1, round); if (round > 3) break; continue; }
      const sec = +(S.c - t0).toFixed(1); S.sec[JN[j]] = sec; S.fast = S.quickN > j * .6 && S.quickN > 0; const good = !S.along && m.good >= 1.4; note('joint', { j: JN[j], s: sec, good: +m.good.toFixed(1), counted: good, fast: S.fast });
      if (good && !S.next) { S.good[JN[j]] = 1; X.fire('lift', { part: JN[j], grade: 'good', n: 1 }); X.fire('stepdone', { id: JN[j] }); X.snd('s-catch', .5); SH.won(j); X.smile = 1; if (j !== 1) { let w = 0; while (X.talking && w < 1.5) { w += .03; yield .03; } const d = praise(j ? 'f3' : 'f1'); yield* wait(Math.max(.35, d)); } else yield* wait(.3); } break; }
    S.next = false; S.copy = 0; S.lead = 0; SH.joint(null); SH.sign(''); calm(); }
  /* he walked away: the part waits, she looks for him */
  function* lost() { SH.sign('STEP IN', 'you'); note('gone', { step: S.step }); const t = S.c; let said = false; while (!stop()) { if (EY.seen(S.first) || S.duo && pl.seen) { SH.sign(''); note('back', {}); return 'back'; } if (!said && S.c - t > 1) { said = true; hint(pl.seen ? 'h_arm' : 'nobody'); } if (S.c - t > 40) { S.quit = 'left'; return 'quit'; } yield .05; } return 'next'; }

  /* ---------- 6 ALL THREE ---------- */
  function* all() { step('all', 5); let round = 0; for (; ;) { S.j = 3; const s = S.first; S.copy = 0; P('show'); one(s); go(novaPose, .4); SH.shot('all'); SH.sign('WATCH', 'me'); st.bounceT = .4; const U = s ? [8.4, 2.9] : [-1.4, 4.1], D_ = (S.fast ? 2.3 : 2.9) * S.slow, show = () => { S.demoEnd = S.c + D_; runU(U[0], U[1], D_, s, true); SH.runHer(s, D_, k => { X.snd('s-' + (k + 1), .4); SH.sign(JN[k].toUpperCase(), 'me', COL[k]); }); };
      if (!round) yield* tell('all', { at: { one: show } }); else show(); yield* wait(5, () => S.c >= S.demoEnd); if (!S.fast && !stop()) { show(); yield* wait(5, () => S.c >= S.demoEnd); } calm(); if (S.redo) { redo1(); round++; continue; } if (S.next) break;
      P('watch'); S.copy = 1; EY.meter(3, s); EY.flow(s, true); SH.runHer(null); SH.joint(3, 'both'); SH.sign('TOGETHER', 'you'); X.smile = 1; hint('tog'); if (S.along) S.lead = 1; const t0 = S.c; let quiet = 0, gone = 0, n = 0;
      while (!stop()) { const t = S.c - t0, m = EY.m, F = EY.F[s]; if (!S.along && !EY.seen(s)) gone += .02; else gone = Math.max(0, gone - .04); if (gone > 1.5) { S.copy = 0; const r = yield* lost(); gone = 0; S.copy = 1; if (r === 'quit') return; continue; } if (F.n > n) { n = F.n; counted('row'); if (n === 1) praise('f2'); }
        if (m.active) { quiet = 0; S.lead = Math.max(0, S.lead - .02); } else { quiet += .02; if (quiet > 1.8) { S.lead = Math.min(1, S.lead + .02); } } if (t > 4.5 && !n) help(F.need === 'elbow' ? 'h_elbow' : F.need === 'hand' ? 'h_hand' : 'h_elbow'); if (n >= 2 && t >= 4 || n >= 1 && t >= 8 || t >= (S.fast ? 9 : 11.5) || S.along && t > 6) break; yield .02; }
      S.lead = 0; if (S.redo) { redo1(); round++; if (round > 3) break; continue; } S.sec.all = +(S.c - t0).toFixed(1); note('all', { s: S.sec.all, waves: n, m: +EY.m.good.toFixed(1) }); if (EY.m.good > 1.5) S.good.all = 1; break; }
    S.next = false; S.copy = 0; S.lead = 0; EY.flow(null); SH.joint(null); SH.sign(''); calm(); }
  const counted = k => { S.made++; S.praiseAt = X.clock; X.fire('lift', { part: k, grade: 'perfect', n: S.made }); X.fire('streak', { n: S.made }); note('wave', { n: S.made, k }); };

  /* ---------- 7 PASS THE WAVE. He stands beside her in her room ---------- */
  function* play() { step('play', 6); S.j = null; const s = S.first; P('turn'); layer('1', 1); outs(1, 1); go(novaPose, .5); st.bounceT = .8; X.smile = 1; SH.duo(true); S.duo = true; S.dir = s ? -1 : 1; /* the arm he learned with is the one next to her */ SH.sign('PLAY!', 'mid'); yield* tell('play', { pad: .15 }); if (!pl.seen && !S.along) { if ((yield* lost()) === 'quit') return; }
    S.next = false; EY.flow(s, true); const near = 1 - s /* her arm next to him, screen side */, U = near ? [-1.2, 7.7] : [8.2, -.7], T0 = S.c; let i = 0, miss = 0; S.pass = 0; S.level = 0; SH.sign('PASS IT', 'mid'); let first = true;
    const send = function* (D_, last) { S.ball = 'her'; EY.flowReset(s); X.smile = 1; runU(U[0], U[1], D_, null, true); SH.runBall('her', D_); yield* wait(D_); if (stop()) return; SH.jump('him'); X.snd('s-jump', .6); yield* wait(.38); S.ball = 'him'; S.wait0 = S.c; if (!last) calm(); };
    while (!S.quit && i < O.passes - 1 && S.c - T0 < O.playSec - 7 && miss < 3) { i++; S.redo = ''; if (first) { first = false; yield* tell('how', { go: true }); yield* wait(.5); SH.sign('WATCH', 'mid'); } const D_ = (S.pass > 2 ? 1.5 : 1.9) * S.slow; yield* send(D_); if (S.next) break; SH.sign('PASS IT', 'mid'); let shows = 0, gone = 0, got = false; const F = EY.F[s]; EY.flowReset(s); const n0 = F.n; S.wait0 = S.c;
      while (!stop()) { const t = S.c - S.wait0; if (!S.along && !pl.seen) gone += .02; else gone = 0; if (gone > 1.5) { const r = yield* lost(); gone = 0; if (r === 'quit') return; S.wait0 = S.c; SH.sign('PASS IT', 'mid'); continue; }
        if (F.n > n0 || S.along && t > 1.6) { got = !S.along; break; } if (t > 3.2 && F.tries > 0 && !F.st) { help(F.need === 'hand' ? 'h_hand' : F.need === 'shoulder' ? 'h_shoulder' : F.need === 'arm' ? 'h_arm' : 'h_elbow'); }
        if (t > O.wait * (shows + 1) && !F.st) { shows++; if (shows > 1) break; /* it waits, dancing on his hand; she shows it once more with her own arm */ SH.sign('WATCH', 'mid'); runU(near ? 8.4 : -1.4, near ? 2.9 : 4.1, 1.7, near); yield* wait(1.8); calm(); SH.sign('PASS IT', 'mid'); } yield .02; }
      if (S.next || S.redo) { S.ball = ''; if (S.next) break; i--; continue; }
      if (got) { miss = 0; S.pass++; counted('pass'); S.level = Math.min(5, S.pass); layer(String(Math.min(5, S.pass + 1)), 1); X.gold = .5; X.snd('s-catch', .55); SH.caught(); if (X.cheer) X.cheer('wave'); if (S.pass === 1) praise('f1'); else if (S.pass === 3) praise('f4'); } else { miss++; note('she takes it back', {}); }
      /* the light runs through him at the speed of his own move, then home to her hand */ const v = got ? cl(F.dur || 1, .5, 1.6) : .9; SH.runBall('him', v * .8, EY.far(1 - s)); yield* wait(v * .8 + .1); if (stop()) { S.ball = ''; break; } SH.jump('her'); X.snd('s-jump', .5); S.ball = 'fly'; yield* wait(.36); if (S.pass === 1 && got || S.pass === 4 && got) hint('got'); S.ball = 'her'; yield* wait(.12); }
    /* the big last one, together */ if (S.quit) return; const skipped = S.next; S.next = false; if (!skipped || S.pass) { SH.sign('TOGETHER', 'mid'); yield* tell('last', { early: .3 }); EY.flowReset(s); const n0 = EY.F[s].n, t0 = S.c; let k = 0; S.big = true; while (S.c - t0 < 5.2 && !stop()) { if (S.c - t0 >= k * 1.7) { k++; const A = s ? [8.4, -1.4] : [-1.4, 8.4]; runU(A[0], A[1], 1.65, null, true); SH.both(1.65, k); X.snd('s-1', .3); } if (EY.F[s].n > n0 && !S.lastOk) { S.lastOk = true; counted('last'); } yield .02; } calm(); S.big = false; if (S.lastOk || S.pass) { SH.shower(); X.snd('s-big', .8); X.gold = 1; if (X.cheer) X.cheer('big'); if (X.party) X.party(5); } }
    S.next = false; S.ball = ''; EY.flow(null); note('played', { pass: S.pass, last: !!S.lastOk, s: +(S.c - T0).toFixed(1) }); }

  /* ---------- 8 END: one true thing ---------- */
  function* end() { step('end', 7); S.next = false; S.redo = ''; P('ask'); ui.hidden = true; calm(); S.copy = 0; outs(0, 0); st.bounceT = .4; const waves = S.pass + (S.lastOk ? 1 : 0), any = Object.keys(S.good).length || S.made; X.smile = 1; go(X.mover('talk'), .4);
    if (waves || S.made) { X.fire('win', {}); S.praiseAt = X.clock; SH.sign(waves > 1 ? waves + ' WAVES!' : 'YOUR WAVE!', 'mid'); yield* tellEnd('end_w'); } else if (any) { S.praiseAt = X.clock; yield* tellEnd('end_t'); } go(X.mover('wave'), .35); yield* tellEnd('again'); SH.sign(''); yield .5; SH.duo(false); S.duo = false; S.on = false; X.halt(); stopAll(); run = false; go(X.mover('idle'), .5); P('done'); }
  function* tellEnd(n) { let w = 0; while (X.talking && w < 5) { w += .03; yield .03; } yield speak(n) + .25; }

  const STEPS = ['hello', 'place', 'wrist', 'elbow', 'shoulder', 'all', 'play', 'end'], step = (id, i) => { S.step = id; S.at = i; S.next = false; S.redo = ''; X.fire('step', { id, i, of: STEPS.length }); note('step', { id }); };
  function* show() { S.on = true; ui.hidden = false; yield* music(); yield* hello(); yield* place(); for (const j of [0, 1, 2]) if (!S.quit) yield* joint(j); if (!S.quit) yield* all(); if (!S.quit) yield* play(); yield* end(); window.WAVE3 = { pass: S.pass, made: S.made, good: { ...S.good }, sec: { ...S.sec }, quit: S.quit || '' }; }
  const reset = () => { stopAll(); run = false; for (const k in layers) delete layers[k]; Object.assign(S, { on: false, step: '', next: false, nexts: 0, redo: '', slow: 1, first: 1, copy: 0, lead: 0, pass: 0, made: 0, good: {}, sec: {}, quit: '', fast: false, quickN: 0, near: false, along: false, duo: false, j: null, u: -9, ball: '', level: 0, big: false, lastOk: false, praiseAt: -99, sayN: {}, paused: 0 }); S.log.length = S.lines.length = 0; anim = null; askT = 0; helpT = mineTill = -99; talkK = 1; st.outT = [0, 0]; ui.hidden = cb.hidden = true; EY.reset(true); SH.reset(); };
  X.on('resume', () => { if (S.on) S.redo = S.step === 'play' ? '' : 'again'; });
  return { S, st, shrug, act, leads: false, oneVoice: true, canSlow: true, mayPraise: () => X.clock - S.praiseAt < 6, read: t => { const D_ = decide(t); return D_.act && D_.act !== 'tired' ? { intent: D_.act } : null; }, get clock() { return X.clock; }, step: show, reset, cam: EY.cam, EY, SH, skip,
    input(dt) { EY.input(dt); },
    before(dt) { const o = S.on && other(); if (o && !S.paused) note('talk', {}); S.paused = o ? 1 : 0; if (!S.paused && askT && X.clock - askT > .5 && !(live() && brain().S.lines === askN && X.clock - askT < 5)) askT = 0; if (!S.paused) S.c += dt; EY.tick(dt); moves(dt); musicTick(); SH.before(dt); },
    after(dt) { SH.after(dt); }, drawYou: (g, v) => SH.drawYou(g, v), body: f => f, env: () => ({}) };
}
