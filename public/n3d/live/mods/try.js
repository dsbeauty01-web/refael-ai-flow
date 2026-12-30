/* TRY: "is he trying?" and what she does about it (30 Dec 2026, lane n22). Page json: "mods": [..., "try", "live", "log", "brain"], "try": {...} (optional settings, DEF below).
   The owner, 30 Dec: "The main issue is that we want to know if the child mostly TRIES or not, and if so encourage, and have a live feeling."
   live/try-judge.js answers it many times a second for every game (gone, still, something else, TRYING, close, clean). This file asks it the right question (which part, whose turn) and answers the child:
     at once      a warm light on the part that moves, on HIS picture, and a small sound that climbs from try to try. Both go quiet when he does well by himself: the game's own green light is enough then.
     in a second  her eyes go to that part, a nod, a smile. Close = the "almost" face (react.js).
     sometimes    a few words about what he DID ("Your wrist is moving!"), only when the game itself did not just say something, never while he moves, never twice in a round, at most `perRound`.
     still        she comes closer, does it smaller and slower with him (hooks in the two lesson scripts), asks once if he wants another part.
     round, game  one true sentence about his trying.
   TRUTH: words about a move need a sure try first; "close" and "clean" come from the game's own judge or from the size. No try = no such word, no light, no sound. Not sure = nobody says anything.
   ONE MOUTH: every line goes through API.say / the brain's file(), only into a free mouth. LIVE VOICE: the same lines in her live voice (l_t_*), and short facts for the live brain.
   EASIER / HARDER: API.tryEase (1 = as built). After sure tries that did not count it goes down to .74, after three clean ones up to 1.1. The games multiply their bar with it; under 1 only while a try is really seen.
   Events: `trying {part, side, state, conf, n, delay}` at the start of a try, `tried {...}` at its end; log line `try`. Nothing is kept, nothing leaves the device. Debug: window.TRY. */
import { easy } from '../keep.js';
import { makeTryJudge } from '../try-judge.js';
const DEF = {
  clear: 1.35, clearBody: 1.8,      /* arm; knees, hips, chest, shoulders, head: a try gets words only when it was this many times his own noise line: a light may flicker, a word must be true */
  gap: 7,          /* s between two of her words of this file; with music `gapMusic` */
  gapMusic: 16, perRound: 2, perGame: 10,
  apart: 2.2,      /* s after any line of the game before a word of this file */
  wait: 1.5,       /* s a word may wait for a free moment, then it is dropped: an old word is no answer */
  first: .75,      /* s after the first try: when the game has counted it by then, its own words are enough */
  stillMusic: 5.5, still: 4.5,      /* s quiet in his turn = she comes closer and helps */
  ask: 13,         /* s quiet = "want another part?" (once a game) */
  other: 2.6,      /* s of something else in his turn = the kind way back */
  easeStep: .07, easeMin: .74, hardStep: .05, hardMax: 1.1,
  light: 1, sound: 1, voice: './voice-try/' };
/* what she can say, by the reason. {part} lines first. The words are in voice-try/lines.json (made by tools/n3d/cues/voice.py) */
const SAY = { wrist: ['t_wrist', 't_wrist2'], elbow: ['t_elbow', 't_elbow2'], shoulder: ['t_shoulder', 't_shoulder2'], arm: ['t_arm', 't_arm2'], arms: ['t_arm2', 't_arm'], knees: ['t_knees', 't_knees2'], hips: ['t_hips', 't_hips2'], ribs: ['t_chest', 't_chest2'], shoulders: ['t_shoulders', 't_shoulders2'], head: ['t_head', 't_head2'], all: ['t_body', 't_body2'], body: ['t_dance', 't_dance2', 't_body2'],
  try: ['t_try', 't_try2'], close: ['t_bigger', 't_higher'], back: ['t_back', 't_back2'], best: ['t_best', 't_best2'], got: ['t_got', 't_got2'], other: ['t_other', 't_other2'], walk: ['t_come', 't_other2'], come: ['t_come'], tiny: ['t_tiny', 't_tiny2'], show: ['t_show'] /* knees, hips, chest: a very small lift can not be told from the camera's shake. Then she asks for a big one instead of a small one: true for the still child and for the shy one */, ask: ['t_part'], stop: ['t_stop', 't_stop2'],
  endMany: ['t_endMany', 't_endMany2'], endGrew: ['t_endGrew'], endOnce: ['t_endOnce'], byeMany: ['t_byeMany'], byeGrew: ['t_byeGrew'], byeFew: ['t_byeFew'] };
const named = p => p.split('+').map(x => NAME[x] || x).join(' and ');
const LOW = /^(knees|hips|ribs|shoulders|head|all)/;   /* parts whose small lifts are near the shake of the camera */
const NAME = { ribs: 'chest', arm: 'arm wave', arms: 'big wave', all: 'whole body', body: 'dancing', hold: 'freeze' }, JT = ['wrist', 'elbow', 'shoulder'];

export async function make(API) {
  const O = Object.assign({}, DEF, API.CFG.try), { pl, on, fire, T: T3, B, mo } = API, c = () => API.clock, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const J = makeTryJudge(O.judge), S = window.TRY = { J, on: true, ask: null, log: [], words: [], first: [], still: false, stillT: 0, early: false, G: null, R: null, states: {} }; API.tryEase = 1; API.closer = 0;
  const red = t => { let e = document.getElementById('tryerr'); if (!e) { e = document.createElement('div'); e.id = 'tryerr'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; document.body.append(e); } e.textContent = t; };
  /* ---- her lines ---- */
  const VO = new URL('.' + O.voice, import.meta.url).href; let LN = {}, buf = {}, loading = null; try { LN = await fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { red('Her words for a try (voice-try/lines.json) are missing.'); }
  for (const k of new Set(Object.values(SAY).flat())) if (Object.keys(LN).length && !LN[k]) red('Voice line missing: ' + k);
  const load = () => loading || (loading = (async () => { const AC = API.AC; if (!AC || API.FILM) return; await easy(Object.keys(LN), k => fetch(VO + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => red('Voice file missing: ' + k))); })());
  const brain = () => { const b = window.__brain; return b && b.S && API.voice && API.voice.live ? b : null; }, note = t => { const b = brain(); if (b && b.note) b.note(t); };
  let togT = -9, lastSay = -9, sayEnd = -9, lastMine = -9; on('say', d => { lastSay = c(); sayEnd = c() + ((d && d.d) || 0) + (d && /^(l_)?(f_\d|r_saw|e_half|z_like)$/.test(d.n || '') ? 3 : 0); /* [n23] the game has just praised this very move: one praise is enough */ if (d && /s_tog$|l_tog$/.test(d.n || '')) togT = c(); });
  function utter(k, pr = 0) { if (/^t_dance/.test(k) && window.FZ && FZ.on && FZ.dancedS < .8) return 0; /* [n23] Freeze has its own ear for dancing: "You're dancing!" only when that one says so too, or she says "Dance first" a moment later */ const b = brain(), n = b ? 'l_' + k : k, l = LN[n]; if (!l) return 0; if (b && (b.kid || b.line || b.think)) return 0; if (pr < 1 && API.talking) return 0; const x = { t: l.t, m: l.m, d: l.d, buf: buf[n], by: 'try', show: true }; const d = b ? b.file(n, x) : API.say(k, pr, x); if (!d) return 0; if (b && b.note) b.note(`The page has just said in your voice: "${l.t}"`); lastMine = c(); S.words.push([+c().toFixed(2), k, l.t]); return d; }

  /* ---- counting: this round, this game ---- */
  const round = id => ({ id, tries: 0, clean: 0, sizes: [], said: new Set(), words: 0, stillN: 0, otherN: 0, row: 0, miss: 0, part: '', t: c() }), newGame = () => { S.G = { tries: 0, clean: 0, words: 0, told: {}, best: {}, first: {}, askedPart: false, grew: false, parts: new Set(), t: c() }; S.R = round(''); }; newGame();
  let want = null, otherS = 0, stillFrom = 0, otherFrom = 0, away = 0, cameBack = 0, pend = null, tickN = 0, tickT = -9, noteT = -9, FX = [], gaze = 0, gy = 0, nod = 0, smile = 0, lean = 0, lastPts = null, lastFeed = -9, wasTurn = false;
  const G_ = () => API.game && API.game.st ? API.game.st : null;

  /* ---- what is asked right now? { id, part, side, mine: his turn, quiet: judged for the light only } ---- */
  let tk = null, tkN = 0; const idOf = t => { if (t !== tk) { tk = t; tkN++; } return tkN; };
  function asked() { if (!API.started || API.held || API.away || pl.src !== 'cam') return null; const st = G_(), F = window.FZ, E = window.ENERGY;
    if (F && F.on) { if (F.phase === 'dance' || F.phase === 'cue') return { id: 'dance' + F.round, part: 'body', mine: true, music: true, cue: F.phase === 'cue' }; if (F.phase === 'hold') return { id: 'hold' + F.round, part: 'hold', mine: true, music: true, cue: true }; return null; }
    if (E && E.on) return { id: 'energy' + (E.lv ?? ''), part: E.lv === 0 ? 'arms' : 'body', mine: true, music: true };
    if (!st) return null; const t = st.task;
    if (st.picks !== undefined || st.amtT) { /* Up Groove */ if (t) { if (st.jam || t.mode === 'jam') return { id: 'jam' + idOf(t), part: 'body', mine: true, music: true }; const p = t.parts === 'all' ? 'all' : t.parts.join('+'), U = API.CFG.uppulse || {}, tempo = (U[U.mode || 'kid'] || {}).tempo; return { id: idOf(t), part: p, mine: true, period: tempo ? 60 / tempo : 0 }; } const lp = st.leadParts; return st.lead && lp ? { id: 'lead', part: lp === 'all' ? 'all' : lp.join('+'), mine: false } : null; }
    if (t) { const k = t.kind; if (k === 'joint') return { id: idOf(t), part: JT[t.i < 3 ? t.i : 5 - t.i], side: t.side, mine: true }; if (k === 'row') return { id: idOf(t), part: 'arm', side: t.side, mine: true }; return { id: idOf(t), part: 'arms', mine: true, music: !!API.song() }; }
    if (st.act >= 0 && st.lv) return { id: 'show', part: JT[st.act < 3 ? st.act : 5 - st.act], side: st.act < 3 ? 0 : 1, mine: false }; return null; }

  /* ---- the light and the small sound: at once ---- */
  const cv = document.createElement('canvas'); cv.id = 'tryc'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'; cv.setAttribute('aria-hidden', 'true'); const yb = document.getElementById('you'); if (yb) yb.append(cv); const g = cv.getContext('2d'); let clean = true;
  const src = () => { const b = document.getElementById('yc2'); return b && b.style.display !== 'none' ? b : document.getElementById('yc'); };
  const place = i => { const s = src(), q = s && s.getContext('2d'), C = q && q.__cam, m = q && q.__m || { x: 0, y: 0, k: 1 }, k = pl.pts, v = API.vid; if (!C || !k || !v || !k[i]) return null; return [(C.w - (k[i].x * v.videoWidth - C.sx) / C.Wp * C.w + m.x) * m.k, ((k[i].y * v.videoHeight - C.sy) / C.Hp * C.h + m.y) * m.k, s.width, s.height]; };
  let warm = {};   /* joint -> how lit (0..1) */
  function sound(n) { if (!O.sound || iso() || c() - tickT < .26) return; tickT = c(); fire('snd', { n: 'try_tick', g: .12 }); const AC = API.AC; if (!AC || API.FILM || AC.state !== 'running') return; try { const o = AC.createOscillator(), o2 = AC.createOscillator(), v = AC.createGain(), f = 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n)] / 12), t = AC.currentTime; o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.085 * (API.voiceVol ?? 1), t + .012); v.gain.exponentialRampToValueAtTime(.0005, t + .24); o.connect(v); o2.connect(v); v.connect(AC.destination); o.start(t); o2.start(t); o.stop(t + .26); o2.stop(t + .26); } catch (e) { } }
  const good = () => S.R.row >= 2;   /* he does it by himself: the help goes quiet */
  J.on = (k, d) => { const a = S.ask; if (!a) return;
    if (k === 'spark') { if (S.first.length < 400) S.first.push([+c().toFixed(3), a.part, 'spark']); if (O.light) for (const j of d.joints || []) { warm[j] = Math.max(warm[j] || 0, .7); FX.push({ j, t: c(), k: 'ring' }); } S.sparkT = c(); if (a.mine && a.part !== 'hold' && !good()) sound(tickN); }
    if (k === 'try') { d.game = a; if (S.first.length < 400) S.first.push([+c().toFixed(3), a.part, 'try']); if (O.light) for (const j of d.joints || []) { warm[j] = 1; if (!FX.some(f => f.j === j && c() - f.t < .25)) FX.push({ j, t: c(), k: 'ring' }); } if (!a.mine) return; const w = S.R; if (a.part !== 'hold' && !good() && c() - (S.sparkT || -9) > .25) sound(tickN); tickN = Math.min(7, tickN + 1); d.did = ['light', good() ? '' : 'sound', 'eyes and nod'].filter(Boolean);
      gaze = 1; gy = { knees: -.5, hips: -.3, ribs: -.12, wrist: .06, elbow: 0, shoulder: .05, shoulders: .05, head: .26 }[a.part.split('+')[0]] ?? 0; nod = 1; smile = Math.max(smile, .8); fire('trying', { part: a.part, side: a.side ?? null, state: 'trying', conf: +d.conf.toFixed(2), n: w.tries + 1, delay: d.delay });
      const g0 = S.G, was = stillFrom && c() - stillFrom > 4; w.part = w.part || a.part;
      if (cameBack && c() - cameBack < 9) { cameBack = 0; pend = { k: 'back', t: c() }; } else if (was && w.tries + g0.tries > 0) pend = { k: 'back', t: c() }; else if (!w.said.has(a.part) && !w.toldPart) pend = { k: 'part', part: a.part, t: c(), n: w.clean }; stillFrom = otherFrom = 0; S.still = false; }
    if (k === 'end') { if (!a.mine) return; ends.push({ d, a, t: c() }); } };
  /* a try is weighed .9 s after it ended: the games count on the click, a little later than he moves */
  let ends = []; const weigh = all => { while (ends.length && (all || ends[0].d.state === 6 || c() - ends[0].t > .9)) { const e = ends.shift(); e.d.name = ['', 'gone', 'still', 'other', 'trying', 'close', 'clean'][e.d.state]; ended(e.d, e.a); } };
  const bar = p => /^(wrist|elbow|arm|arms|body)$/.test(p) ? O.clear : O.clearBody;
  /* one big change of place (an arm put down, a step) is a move, but it is no dance: "You're dancing!" needs two seconds of it in the last six */
  const real = d => { if (d.part !== 'body') return true; const t = c(); let s = J.cur && J.cur.part === 'body' ? t - J.cur.t : 0; for (let i = J.tries.length - 1; i >= 0 && J.tries[i].t > t - 7; i--) if (J.tries[i].part === 'body') s += J.tries[i].dur; return s >= 2; };
  const strong = d => (d.pulse || d.k > bar(d.part)) && real(d);
  function ended(d, a) { const w = S.R, g0 = S.G; if (d.cut && d.dur < .3) return; w.tries++; g0.tries++; if (strong(d) || d.state === 6) { w.clear = (w.clear || 0) + 1; g0.clear = (g0.clear || 0) + 1; } g0.parts.add(a.part); w.sizes.push(d.size); const key = a.part, b = g0.best[key] || 0, L = g0.first[key] = g0.first[key] || []; L.push(d.size);
    /* grew = the middle of his last three is half as big again as the middle of his first three in the same part */
    if (L.length > 5 && !/^(body|arm|arms|all)$|\+/.test(a.part) /* a whole arm is many moves: the biggest of them says nothing about him */) { const m3 = q => q.slice().sort((x, y) => x - y)[1], f = m3(L.slice(0, 3)), z = m3(L.slice(-3)); if (z > f * 1.5 && z - f > .15 && z > Math.max(...L.slice(0, 3))) { w.grew = true; g0.grew = true; } } const best = b > 0 && d.size > b * 1.3 && d.size - b > .12 && w.tries > 3; g0.best[key] = Math.max(b, d.size);
    if (d.state === 6) { w.clean++; g0.clean++; w.row++; w.miss = 0; if (w.row >= 3) { API.tryEase = Math.min(O.hardMax, Math.max(1, API.tryEase) + O.hardStep); w.row = 2; } }
    else if (a.part !== 'hold' && a.part !== 'body') { w.miss++; if (w.miss > 1) w.row = 0; if (w.miss > 1) API.tryEase = Math.max(O.easeMin, Math.min(1, API.tryEase) - O.easeStep); if (w.miss >= 3 && d.state === 5 && !w.helped) { w.helped = true; pend = { k: 'close', t: c() }; } else if (best) pend = { k: 'best', t: c() }; }
    const l = { t: +c().toFixed(2), part: a.part, side: a.side ?? '', state: d.name, conf: d.conf, size: d.size, dur: d.dur, delay: d.delay, n: w.tries, ease: +API.tryEase.toFixed(2) }; S.log.push(l); if (S.log.length > 600) S.log.shift(); fire('tried', l); S.open = { l, t: c() }; }
  /* one line a try in the log, with what she did about it (written a moment later, when the words are known) */
  function logTry() { const o = S.open; if (!o || c() - o.t < 1.1 && !(S.words.length && S.words[S.words.length - 1][0] > o.t)) return; S.open = null; const w = S.words[S.words.length - 1], did = ['light', S.R.row >= 2 ? '' : 'sound', 'nod', w && w[0] > o.t - 1.6 ? 'says "' + w[2] + '"' : ''].filter(Boolean).join(', '); o.l.did = did; fire('log', { k: 'try', ...o.l }); }

  on('lift', d => { if (!S.ask) return; J.counted(d && d.grade); const w = S.R; if (S.ask.part !== 'body' && S.ask.part !== 'hold') { if (w.miss >= 3 && !w.said.has('got') && J.tries.length) pend = { k: 'got', t: c() }; else if (pend && pend.k !== 'back') pend = null; if (ends.length) { ends[ends.length - 1].d.state = 6; ends[ends.length - 1].d.conf = Math.max(.9, ends[ends.length - 1].d.conf); } else seenByGame('clean'); stillFrom = 0; S.still = false; } });
  on('near', () => { if (!S.ask || API.trying.idle) return; J.near(); seenByGame('close'); });
  /* the game's own judge listens to the whole beat, so it hears a very small pulse that this file can not tell from shake: what it saw is a try too (no words about it, he is not standing still) */
  function seenByGame(state) { stillFrom = 0; S.still = false; if (J.cur || ends.length || S.open && c() - S.open.t < .9 || c() - (S.gameT || -9) < .5) return; S.gameT = c(); const w = S.R; w.tries++; S.G.tries++; if (state === 'clean') { w.clean++; S.G.clean++; } fire('log', { k: 'try', part: S.ask.part, state, conf: .5, by: 'the game' }); }
  on('step', d => { weigh(true); S.R = round((d && d.id) || ''); tickN = 0; API.tryEase = 1 + (API.tryEase - 1) * .4; S.still = false; stillFrom = 0; pend = null; });
  on('found', () => { cameBack = c(); });
  on('start', () => { J.reset(); ends = []; newGame(); API.tryEase = 1; API.closer = 0; S.log.length = S.words.length = S.first.length = 0; S.states = {}; want = pend = null; FX = []; warm = {}; stillFrom = otherFrom = away = cameBack = 0; load(); });
  let fz0 = null, fzK = 1; on('start', () => { fz0 = null; fzK = 1; });
  on('held', d => { const F = window.FZ, th = F && F.judge && F.judge.st.thr; if (!d || d.good === null) return; if (d.good === false && !d.almost && S.holdTried) pend = { k: 'stop', t: c() + .8 };
    /* the freeze: after a miss of a child who really stopped the bar gets a little wider (at most 1.2), after stars it comes back and a bit under */
    if (th) { if (!fz0 || Math.abs(fz0.set - th.move) > 1e-6) { fz0 = { move: th.move, tight: th.tight, set: th.move }; fzK = 1; } fzK = d.good ? Math.max(.94, fzK - .03) : S.holdTried ? Math.min(1.2, fzK + .08) : fzK; th.move = fz0.set = fz0.move * fzK; th.tight = fz0.tight * fzK; } });
  on('done', () => { S.ask = null; J.stop(); API.closer = 0; });

  /* ---- words: one reason at a time, the best one, when there is room ---- */
  const pick = (k, part) => { const L = SAY[k === 'part' ? part.split('+')[0] : k === 'tiny' && (S.G.told.t_tiny || pend && pend.late) && LOW.test(part) ? 'show' : k] || [], g0 = S.G, w = S.R; return L.filter(n => LN[n] && !w.said.has(n) && (g0.told[n] || 0) < (part === 'body' || k === 'tiny' ? 1 : 2)).sort((a, b) => (g0.told[a] || 0) - (g0.told[b] || 0))[0] || ''; };
  const room = a => { const F = window.FZ; if (a && a.cue || API.frozen) return false; if (F && F.on && (F.cutB - API.beat()) / 2 < 5.6 /* the name of the shape ("Star!") comes 4 s before the stop */) return false; return true; };
  const iso = () => !!(window.ISO && ISO.on);   /* [n27 iso] the short lesson: his move plays its own note (isokit.js), and she does not talk in his turn */
  function words() { if (iso() || window.ISO && ISO.game && pend && /^(got|best|close|part)$/.test(pend.k) /* the catch game has its own words */) { pend = null; return; } const a = S.ask, t = c(); if (!pend || t < pend.t) return; const w = S.R, g0 = S.G, k = pend.k; if (t - pend.t > O.wait + (k === 'part' ? O.first : 0) + (k === 'stop' ? 2 : 0)) { pend = null; return; }
    if (k === 'part' && !w.id) { pend = null; return; }   /* the hello has its own word for his first lift ("That's the up!") */ if (k === 'part' && t - pend.t < O.first) return; if (k === 'part' && w.clean > (pend.n || 0)) { pend = null; return; } if (/^(part|back|close|best)$/.test(k) && !w.clear && !(J.cur && strong(J.cur)) && !ends.some(e => strong(e.d))) return;   /* counted meanwhile: the game has its own word for it */
    if (k === 'tiny' && !pend.late && togT > pend.t - 2.4) { if (LOW.test(a && a.part || '')) pend = { k, t: togT + 6.5, late: 1 }; else pend = null; return; } if (k === 'tiny' && pend.late && !S.still) { pend = null; return; }   /* the lesson has just said "Let's do it together!": that is the same help */
    const help = k === 'come' || k === 'tiny' || k === 'other' || k === 'walk' || k === 'ask'; if (w.words >= O.perRound && !help || g0.words >= O.perGame || t - lastMine < (a && a.music ? O.gapMusic : O.gap) && k !== 'stop' || t - sayEnd < (help ? .5 : O.apart) && k !== 'stop' || API.talking || k !== 'stop' && !room(a)) return;
    if (J.cur && !(a && a.part === 'body')) return;                                                                      /* not on top of his move */
    const n = pick(k, pend.part || (a && a.part) || '') || (k === 'part' && a && a.part !== 'body' ? pick('try') : ''); if (!n || !LN[n]) { pend = null; return; }
    if (!utter(n)) return; w.said.add(n); w.said.add(k); g0.told[n] = (g0.told[n] || 0) + 1; if (k === 'part') w.toldPart = true; if (k === 'ask') g0.askedPart = true; w.words++; g0.words++; pend = null; }

  /* ---- still, something else, not there ---- */
  function watch(dt) { const a = S.ask, r = J.now, t = c(), w = S.R; if (a && a.part === 'hold') { stillFrom = otherFrom = 0; S.still = false; }   /* standing still IS the freeze */ if (!a || !a.mine || a.part === 'hold') { if (!a && !API.held) { stillFrom = otherFrom = 0; S.still = false; } return; }
    S.states[r.name + (r.sure ? '' : '?')] = (S.states[r.name + (r.sure ? '' : '?')] || 0) + dt;
    if (r.state === 1 && r.sure) { away += dt; stillFrom = otherFrom = 0; S.still = false; return; } if (away > 1.5 && r.state > 1) { cameBack = t; } if (r.state > 1) away = 0;
    if (r.state === 2) { if (!stillFrom) stillFrom = t; if (t - stillFrom > .8) otherFrom = 0; } else if (r.state >= 4 && r.sure) { stillFrom = otherFrom = 0; S.still = false; } else if (r.state === 3) { const does = r.sure && (r.why !== 'other part' || J.moving() > .95) /* swaying on the spot (.7 to .9) is not "another move" */; if (does) { if (!otherFrom) { otherFrom = t; otherS = 0; } otherS += dt; } if (stillFrom) stillFrom += dt; if (r.sure) stillFrom = 0; } 
    const q = stillFrom ? t - stillFrom : 0; if (API.talking) { if (stillFrom) stillFrom += dt * .6; return; }        /* while she talks he listens: that is no standing about */
    if (a.music && !S.still && q > O.stillMusic) { S.still = true; if (c() - lastMine > 8) pend = { k: 'come', t }; fire('log', { k: 'try.still', part: a.part, s: +q.toFixed(1) }); fact('Camera: the child stands still while the music plays. A kind invitation to dance is fine, no praise for a move now.'); }   /* music: she comes closer and invites him once or twice, the song goes on */
    if (!S.still && q > O.still && !a.music) { S.still = true; if (w.id && !w.stillN++ && c() - lastMine > 4) { /* w.id: not in the hello ("Try one with me"): the lesson goes on by itself after a few seconds there, and her help would sit on it */ pend = { k: 'tiny', t: t + 1.4 }; } fire('log', { k: 'try.still', part: a.part, s: +q.toFixed(1) }); fact(`Camera: the child stands still. The page shows the ${named(a.part)} smaller and slower, together. No praise for a move now; a kind invitation is fine.`); }
    if (S.still && q > O.ask && !S.G.askedPart && !a.music && !pend) { pend = { k: 'ask', t }; }
    if (otherFrom && w.id && t - otherFrom > O.other && otherS > 1 && w.otherN < 1 && (S.G.told.t_other || 0) + (S.G.told.t_other2 || 0) + (S.G.told.t_come || 0) < 3) { w.otherN++; pend = { k: r.why === 'walks' ? 'walk' : 'other', t }; otherFrom = 0; } }
  /* facts for her live brain: at most one in 5 s, in plain words, only what the camera is sure of */
  function fact(t) { if (!brain() || c() - noteT < 5) return; noteT = c(); note(t); }
  on('tried', l => { const w = S.R; if (w.tries === 1 || w.tries % 3 === 0) fact(`Camera: the child is trying the ${named(l.part)}, ${w.tries} tr${w.tries > 1 ? 'ies' : 'y'} in this part${w.clean ? `, ${w.clean} counted` : ''}${l.size < .35 ? ', small moves' : ''}. You may say what moved. Do not say it was perfect.`); });

  /* ---- the sentence at the end. The scripts call these: yield* API.trying.end() ---- */
  function* tell(k) { const n = (SAY[k] || []).filter(x => LN[x]).sort((a, b) => (S.G.told[a] || 0) - (S.G.told[b] || 0))[0]; if (!n || (S.G.told[n] || 0) > 1) return; const t = c(), b = brain(); while ((API.talking || b && (b.kid || b.line)) && c() - t < 4) yield .04; const d = utter(n, 1); if (!d) return; S.G.told[n] = (S.G.told[n] || 0) + 1; yield d + .18; }
  API.trying = { get still() { return S.still; }, get now() { return J.now; }, S,
    /* nothing of the asked part was over .9 of his own noise line in the last 1.3 s: a game must not say "almost" to him (a child who stood still got the "almost" light 52 times in one Up Groove) */ get idle() { return pl.src === 'cam' && !!S.ask && !J.cur && (J.now.why === 'walks' || c() - (S.liveT ?? -9) > 1.3); },
    /* he tried a moment ago (a small dance has holes in it) */ get recent() { const l = J.tries[J.tries.length - 1]; return !!S.ask && (!!J.cur || !!l && c() - l.t - l.dur < 2.2); },
    /* a part that ends without the full count: his trying gets its own sentence */
    *end() { weigh(true); const w = S.R; pend = null; if (pl.src !== 'cam' || !w.clear) return; yield* tell(w.grew ? 'endGrew' : w.clear + w.clean > 2 ? 'endMany' : 'endOnce'); },
    /* the end of the game */
    *bye(won) { weigh(true); const g0 = S.G; pend = null; if (pl.src !== 'cam' || (g0.clear || 0) + g0.clean < 2 || won && !(g0.grew && g0.clear > 4) /* [n23] he won: "you tried so many times" would sound like a consolation */) return; note(`Camera, the whole game: the child tried ${g0.tries} times${g0.grew ? ' and the moves got bigger' : ''}.`); yield* tell(g0.grew && g0.clear > 4 ? 'byeGrew' : g0.clear + g0.clean > 7 ? 'byeMany' : 'byeFew'); } };

  /* ---- pictures ---- */
  function draw(dt) { const s = src(); let any = FX.length > 0; for (const j in warm) { if (!(J.cur && J.now.joints.includes(+j))) warm[j] -= dt * 2.4; if (warm[j] <= 0) delete warm[j]; else any = true; } if (!any || !s || S.ask && S.ask.part === 'hold') { if (!clean) { g.clearRect(0, 0, cv.width, cv.height); clean = true; } FX.length = 0; return; }
    if (cv.width !== s.width || cv.height !== s.height) { cv.width = s.width; cv.height = s.height; } g.clearRect(0, 0, cv.width, cv.height); clean = false; const a = place(11), b = place(12); if (!a || !b) return; const sw = Math.max(cv.width * .05, Math.hypot(a[0] - b[0], a[1] - b[1])), soft = S.ask && !S.ask.mine ? .45 : good() ? .55 : 1; g.save(); g.globalCompositeOperation = 'lighter';
    for (const j in warm) { const p = place(+j); if (!p) continue; const k = Math.min(1, warm[j]) * soft * O.light, z = cl(J.now.size || 0), r = sw * (.30 + .22 * z) * (+j === 0 ? .8 : 1), y = +j === 0 ? p[1] - sw * .55 : p[1] /* never on his face */, q = g.createRadialGradient(p[0], y, 0, p[0], y, r); q.addColorStop(0, `rgba(255,246,205,${(.80 * k).toFixed(3)})`); q.addColorStop(.35, `rgba(255,214,92,${(.42 * k).toFixed(3)})`); q.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = q; g.beginPath(); g.arc(p[0], y, r, 0, 7); g.fill(); }
    for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i], u = (c() - f.t) / .42; if (u >= 1 || u < 0) { FX.splice(i, 1); continue; } const p = place(f.j); if (!p) continue; const e = 1 - Math.pow(1 - u, 3), y = f.j === 0 ? p[1] - sw * .55 : p[1]; g.strokeStyle = `rgba(255,232,150,${((1 - u) * .85 * soft * O.light).toFixed(3)})`; g.lineWidth = sw * .07 * (1 - u * .6); g.beginPath(); g.arc(p[0], y, sw * (.18 + .42 * e), 0, 7); g.stroke(); if (!calm) { g.fillStyle = g.strokeStyle; for (let q = 0; q < 5; q++) { const an = q * 1.257 + f.j, d = sw * (.22 + .5 * e); g.beginPath(); g.arc(p[0] + Math.cos(an) * d, y + Math.sin(an) * d, sw * .035 * (1 - u), 0, 7); g.fill(); } } } g.restore(); }
  /* ---- her face and head ---- */
  const F = () => API.faces[0], get = n => { const f = F(), i = f && f.morphTargetDictionary[n]; return i === undefined ? 0 : f.morphTargetInfluences[i]; }, add = (n, v) => mo(n, cl(get(n) + v, 0, 1.2)), q1 = new T3.Quaternion(), wq = new T3.Quaternion(), pq = new T3.Quaternion(), eu = new T3.Euler();
  const rot = (n, x, y, z) => { const b = B[n]; if (!b) return; b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q1.setFromEuler(eu.set(x, y, z, 'YXZ')); b.quaternion.copy(pq.invert().multiply(wq.premultiply(q1))); b.updateMatrixWorld(true); };
  /* [n27 iso] in the short lesson she answers every lift of his with her head and her face, and keeps the beat while she watches him: a friend, not a statue */
  let bop = 0, turnN = 0; on('iso', d => { if (d && d.k === 'hit') { bop = 1; smile = 1; turnN++; } });
  function isoFace(dt) { bop = Math.max(0, bop - dt * 2.4); if (!F() || API.frozen || !window.ISO || !(ISO.on || ISO.game)) return; const his = ISO.turn === 'you' || ISO.turn === 'both', b = API.song() ? ((API.beat() % 1) + 1) % 1 : 0, u = Math.sin(cl(bop) * Math.PI), k = his ? 1 : .4;
    /* a calm, open, happy face: set, not added (the other add-ons pile up here: brows at their end looked worried). Every lift gets another small answer: brows, a wink, a nod */
    if (his || bop > 0) { const w = turnN % 3, e = u * (w === 0 ? 1 : .35); mo('browInnerUp', .05 * u); mo('browOuterUpLeft', .12 + .6 * e); mo('browOuterUpRight', .12 + .6 * e); mo('smileSoft', .62 + .38 * u); mo('cheekSquintLeft', .3 + .3 * u); mo('cheekSquintRight', .3 + .3 * u); mo('eyeWideLeft', .12); mo('eyeWideRight', .12); if (w === 1 && u > .2) mo('eyeBlinkLeft', cl(u * 1.3)); } else mo('browInnerUp', Math.min(get('browInnerUp'), .15)); if (calm) return; const up = ISO.part === 'head' || ISO.cur && ISO.cur.id === 'head';
    const beat_ = his && !up ? .04 * Math.cos(b * 2 * Math.PI) : 0, n = beat_ + (up ? -.05 /* he learns the head UP: she never nods down there */ : turnN % 3 === 2 ? .17 : .06) * u; if (Math.abs(n) > .001) { rot('Neck', n * .4, 0, 0); rot('Head', n * .6, 0, u * .06 * (turnN % 2 ? 1 : -1)); } if (his) { rot('Spine1', .02 * Math.cos(b * 2 * Math.PI) + .05 * u, 0, 0); } }
  function face(dt) { gaze = Math.max(0, gaze - dt / .9); nod = Math.max(0, nod - dt * 2.6); smile = Math.max(0, smile - dt / 1.6); const near = S.still ? 1 : 0; lean += (near - lean) * (1 - Math.exp(-dt * 2)); API.closer = .20 * lean; if (!F() || API.frozen || S.ask && S.ask.part === 'hold') return;
    const sm = Math.sin(cl(smile) * Math.PI / 2); if (sm > .02) { add('smileSoft', sm * .4); add('cheekSquintLeft', sm * .25); add('cheekSquintRight', sm * .25); add('browInnerUp', sm * .15); } if (lean > .02) { add('smileSoft', lean * .25); add('browInnerUp', lean * .2); }
    const y = Math.sin(cl(gaze * 1.5) * Math.PI / 2) * gy; if (Math.abs(y) > .01) { const v = get('eyeLookUpLeft') - get('eyeLookDownLeft') + y * .8; for (const s of ['Left', 'Right']) { mo('eyeLookUp' + s, cl(v)); mo('eyeLookDown' + s, cl(-v)); } }
    if (calm) return; const n = Math.sin(cl(1 - nod) * Math.PI) * (nod > 0 ? .06 : 0) - y * .12; if (Math.abs(n) > .001) { rot('Neck', n * .4, 0, 0); rot('Head', n * .6, 0, 0); } if (lean > .02) { rot('Spine', lean * .05, 0, 0); rot('Head', 0, 0, lean * .05); } }

  return { name: 'try',
    before(dt) { const a = asked(), t = c(); if (a) { const same = S.ask && S.ask.id === a.id && S.ask.part === a.part; if (!same) { if (S.ask && S.ask.part === 'hold') S.holdTried = false; J.ask({ id: a.id, part: a.part, side: a.side, period: a.period || 0 }); stillFrom = otherFrom = 0; S.still = false; tickN = a.mine ? 0 : tickN; if (a.mine) S.R.toldPart = false; } S.ask = same ? Object.assign(S.ask, a) : a; } else if (S.ask) { J.stop(); S.ask = null; S.still = false; }
      if (pl.src === 'cam' && API.started && (pl.pts !== lastPts || !pl.pts && t - lastFeed > .07)) { lastPts = pl.pts; lastFeed = t; const v = API.vid, t0 = performance.now(); J.feed(pl.pts, v && v.videoHeight ? v.videoWidth / v.videoHeight : 4 / 3, t); if (J.now.k > .9 || J.now.state >= 4) S.liveT = t; S.ms = (S.ms || 0) * .95 + (performance.now() - t0) * .05; if (S.ask && S.ask.part === 'hold' && J.now.state >= 4 && J.now.sure) S.holdTried = true; }
      if (API.started) { weigh(); watch(dt); words(); logTry(); } },
    after(dt) { if (!API.started) return; draw(dt); face(dt); isoFace(dt); } };
}
