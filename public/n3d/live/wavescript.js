/* THE ARM WAVE, THE SCRIPT (29 Dec 2026, lane n17). The owner's words line by line: tools/n3d/SCRIPT-wave-upgroove.md. Page key: "wave": {"round": {}, "script": {}}.
   It keeps the clear round of lane n16 (round.js: one sign, count rings, map, one list of words for voice and buttons, teaching lines that can not get lost) and changes the words, the order,
   the moves and the counting:
   - every line with a move in it carries marks (`k` in lines.json: the second of a word) and the move is drawn from them; counted words are one sound with even gaps, the top of a lift on each word;
   - wrist = the HAND bends up, forearm still (st.hu); elbow = lifting a bucket: elbow point up, forearm and hand hang (st.bk); shoulder = a shrug;
   - his turn: stops halfway = "Let's do it together!" and she moves with him; nothing for 20 s = "Let's try the next one."; a question = the answer, then his turn from its beginning.
   K = the pieces of wave.js this file plays with. */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const bell = (t, top, up, stay, down) => t < top - up ? 0 : t < top ? ss((t - top + up) / up) : t < top + stay ? 1 : 1 - ss((t - top - stay) / down);
const ASKING = { help: 1, whose: 1, see: 1, ask: 1, talk: 1 };

import { makeCard, MEDAL } from './wincard.js';
export function makeWaveScript(K) {
  const { X, W, st, sg, ck, R, ui, uiR, btn, novaPose, bump, only, WAY, idx, LV, JOINT, LOGW, judge, start, flow, follow, relax, still, metro, countedNow, looks, tick, go, big, gone, here, SHOT1, pickR, deskTurn, DESK, FAIR, dk, pl, P, send, receive, fly, at6, tipN, wa, wb, beatWait, steady, armOut } = K, { snd, burst, $ } = X;
  const O = Object.assign({ stop: 4, idle: 8, try: 20, waveStop: 6, waveIdle: 11, waveTry: 26 }, W.script), S = window.WVS = { said: [], seen: new Set(), t0: 0, waves: 0, tops: [] };
  const LN = n => X.LINES[n] || {}, tw = n => live() && X.LINES['l_' + n] ? 'l_' + n : n, mk = n => LN(tw(n)).k || {}, live = () => !!(X.voice && X.voice.live), stop = R.stop;
  let begun = -1; X.on('say', d => { if (d && d.by !== 'chat') begun = X.clock; });

  /* "Again, or a new game?": his word is the button (spoken or typed) */
  const wishes = (d, t) => { if (P_() !== 'done' && P_() !== 'ask') return; if (/\b(new|other|another|different|games)\b/i.test(t)) S.want = '.dgo'; else if (/\b(again|yes|yeah|one more|once more)\b/i.test(t)) S.want = '#cam'; }, P_ = () => X.part.n;
  X.on('heard', d => { if (d && d.final) wishes(d, d.text || ''); }); X.on('chat', d => { if (d && d.by === 'typed') wishes(d, d.text || ''); });
  /* live talk: her counted words as big words on the beat (see onWords) */
  const cs = document.createElement('style'); cs.textContent = '#wword{position:fixed;left:calc(var(--nw,100vw)/2);top:48px;transform:translateX(-50%);z-index:5;pointer-events:none;font:800 clamp(30px,min(11vw,6.6vh),64px)/1 "Baloo 2",system-ui,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #34205f;paint-order:stroke fill;text-shadow:0 4px 0 #34205f}#wword[hidden]{display:none}body.split:not(.door):has(#wb:not([hidden])) #lsay#lsay{bottom:calc(var(--lb) + 62px)}body.st1.split.copen:not(.door):has(#wb:not([hidden])) #lsay#lsay{bottom:calc(var(--lb) + 62px)!important}'; document.head.append(cs); const ww = document.createElement('div'); ww.id = 'wword'; ww.hidden = true; document.body.append(ww); let wT = -9; const showWord = t => { ww.textContent = t; ww.hidden = false; wT = X.clock; };
  const tickW = () => { const a = X.clock - wT; if (!ww.hidden) { ww.style.transform = `translateX(-50%) scale(${(1 + .35 * Math.exp(-a * 9)).toFixed(3)})`; if (a > .75) ww.hidden = true; } if (S.want && P_() === 'done' && !$('go').hidden) { const e = document.querySelector('#go ' + S.want); S.want = ''; if (e && !e.disabled) e.click(); } };

  /* two things at once: her line and her move */
  function* both(a, b) { let ta = 0, tb = 0, da = !a, db = !b; while (!da || !db) { const c = X.clock; if (!da && c >= ta) { const r = a.next(); da = !!r.done; ta = c + (r.value || 0); } if (!db && c >= tb) { const r = b.next(); db = !!r.done; tb = c + (r.value || 0); } if (stop()) { if (a && a.return && !da) { /* let `tell` end its own line */ a.next(); } return; } yield .015; } }
  /* the move of a line starts when her voice really starts (live: about a second after the note) */
  function* withLine(n, move) { const c0 = X.clock; begun = -1; let t0 = -1; const go_ = function* () { const file = !live() || tw(n) !== n; while (t0 < 0) { if (file ? begun >= c0 : X.voice.talking) t0 = file ? begun : X.clock; else if (X.clock - c0 > (file ? 12 : 4.5)) t0 = X.clock; else yield .02; } yield* move(t0, mk(n)); }; yield* both(R.tell(n), go_()); }
  /* the recorded voice has one such line: three times in a game at most, never twice in a row */
  const saw = () => { if ((R.told.r_saw || 0) >= 3 || S.lastSay === 'r_saw') return false; return true; }; X.on('say', d => { if (d && d.n && d.by !== 'chat') S.lastSay = d.n; });
  /* one short true word after a counted move: five of them in her live voice, in turn */
  const nice = () => { const L = ['f_1', 'f_3', 'f_2', 'f_4', 'f_5'].filter(n => !live() || R.own(n)); return L.length ? L[S.nf = ((S.nf ?? -1) + 1) % L.length] : 'f_1'; }, word = n => { if (R.own(n)) R.hint(n); };
  const quiet = () => { K.anim(null); st.u = -9; };
  /* counted words with the lifts on them. In live talk a note comes about a second late, so there the word stands on the lift in big letters and she is silent: never a second voice */
  function* onWords(n, count, lift, top) { const k = mk(n), at = Array.from({ length: count }, (_, i) => k['w' + (i + 1)] ?? .1 + i * 1.15), pre = Math.max(0, .85 - at[0]); K.anim(null); const c0 = X.clock; let t0 = c0 + pre; const base = t0;
    K.anim(t => { let v = 0; for (const a of at) v = Math.max(v, bell(t - base, a, .42, .10, .42)); return lift(v); }); ck.dj = { t: base + at[0] - .4 * (at[1] - at[0]), D: at[1] - at[0], n: count, i: S.i };
    while (X.clock < t0 - .008) { if (stop()) return; yield .01; } const mine = tw(n) !== n && !X.voice.talking; if (!live() || mine) { mine ? X.voice.rec(() => R.say(tw(n)), LN(tw(n)).t) : R.say(n); S.said.push([+(X.clock).toFixed(3), n, at]); }
    for (let i = 0; i < count; i++) { while (X.clock < base + at[i]) { if (stop()) return; yield .01; } top(i + 1); if (live() && !mine) { showWord(n === 'v_lift' ? 'LIFT!' : 'UP!'); snd('win', .16); } } const e = base + at[count - 1] + .62; while (X.clock < e) { if (stop()) return; yield .02; } K.anim(null); ck.dj = null; }

  /* ---------- one part: she names it with its move, shows it, then he does it ---------- */
  function* play(o) {
    R.part = o.id; R.began = X.clock; R.bright = false; R.skip = R.ready = false; R.restart = ''; R.pend = []; if (live()) X.voice.note(`Stage: ${o.id}. The page's lines in your voice name it, count it and give the turn. If the child says next, again or slower, the page does it at once: say only a tiny "Okay!". Answer questions in one short line.`); const T0 = X.clock, lk = looks({ side_: o.side }); let opened = 0, phase = '', how = '', c = 0, shows = 0, mineToo = true; S.first1 = ''; S.hail = 0; ck.pk = ck.nearS = 0;
    const answer = function* () { const why = R.restart; if (phase) R.was = phase; const  a = R.asking || why; if (a) yield* R.answer(); if (R.restart === why) R.restart = ''; return why; };
    while (!how) {
      yield* lk.ready(); if (R.skip) { how = 'next'; break; } yield* answer(); if (R.skip) { how = 'next'; break; } if (R.restart) continue;
      if (mineToo) { phase = 'me'; shows++; R.ready = false; R.sign('me', 0, 0, 'WATCH NOVA'); P('show', o.pi || 0); st.task = null; ui.hidden = false; uiR('me'); X.shot = o.shot; st.outT = o.out; st.coolT = 1; still(); st.cur = null; ck.n = ck.need = 0; go(novaPose, .5); if (o.act != null) st.act = o.act; if (o.prep) o.prep();
        if (o.open && opened < 2) { opened++; yield* o.open(); } if (R.skip) { how = 'next'; break; } if (R.restart) continue; if (o.mine && !R.ready) yield* o.mine(k => { S.tops.push([+X.clock.toFixed(3), o.id, k]); }); still(); if (o.rest) o.rest(); if (R.skip) { how = 'next'; break; } if (R.restart) continue; }
      /* his turn */
      phase = 'you'; R.ready = false; mineToo = true; c = 0; P('watch', o.pi || 0); R.sign('you', o.n, 0, 'YOUR TURN'); uiR('you'); snd('win', .22); st.turnT = X.clock; o.yours(); const lineS = R.tell(o.you), told0 = R.told['l_' + o.you] || 0; let lineOn = true, lt = 0; const t1 = X.clock; let end = t1, together = false, wavT = t1;
      while (!how && !R.restart) {
        if (lineOn && X.clock >= lt) { const r = lineS.next(); lineOn = !r.done; lt = X.clock + (r.value || 0); }
        if (R.skip) { how = 'next'; break; } const w = yield* lk.watch(); if (w === 'restart') { R.restart = 'again'; break; } if (w) end = X.clock;
        const n = Math.min(o.n, o.count()); if (n > c) { c = n; end = X.clock; if (lineOn && live() && (R.told['l_' + o.you] || 0) === told0) lineOn = false; /* he has begun already (she was still answering him): "Now you!" would come too late */ R.sign('you', o.n, c, together ? 'TOGETHER!' : 'YOUR TURN'); if (o.counted) o.counted(c); if (n && !S.first1 && o.n > 1 && n < o.n) { S.first1 = o.id; S.hail = X.clock + .25; } } if (S.hail && X.clock > S.hail) { S.hail = 0; if (c < o.n && !lineOn && R.free()) { const f = nice(); if (R.own(f)) R.hint(f); else if (!live() && saw()) R.say('r_saw', 0); } } if (c >= o.n) { how = 'done'; break; }
        if (R.asking && !R.restart) { R.restart = 'talk'; break; }                                    // live voice: he said something: her answer first, then this turn again
        const idle = X.clock - end, busy = o.busy && o.busy(), t = X.clock - t1;
        if (o.enough && c >= o.enough && t > o.enoughT && !busy) { how = 'some'; break; }
        if (!together && !busy && !lineOn && !X.talking && (c ? idle > o.stop : t > o.idle || X.trying && X.trying.still && t > 3 /* [n22] he stands still: she helps now */)) { together = true; end = X.clock; R.sign('you', o.n, c, 'TOGETHER!'); if ((S.tog = (S.tog || 0) + 1) < 4) R.hint('s_tog'); /* the words three times at most, then only the sign */ st.act = o.act ?? -1; if (X.cheer) X.cheer('wave'); if (o.tog) o.tog(X.clock + .9); }
        if (together && c && idle > 9 && !busy) { how = 'some'; break; } if (!c && t > o.try && !(busy && t < o.try + 4)) { how = 'moved'; break; }
        if (X.clock - Math.max(wavT, end) > 6.5 && !X.talking) { wavT = X.clock; if (X.cheer) X.cheer('small'); }
        yield .02; }
      if (R.restart) { const why = R.restart; mineToo = !ASKING[why] || why === 'help'; quiet(); still(); st.task = null; o.redo && o.redo(); if (why === 'talk') { R.restart = ''; yield* R.answer(); } } }
    st.task = null; ck.dj = ck.run = null; ck.need = 0; st.cur = null; quiet(); still(); if (o.close) o.close(); const ok = how === 'done' || how === 'some'; S.skips = (how === 'next' || R.skipAt >= T0) /* also when he said it just as the part was done */ && !R.toMusic ? (S.skips || 0) + 1 : 0; R.skip = R.ready = false; R.restart = ''; R.sign('', 0, 0);
    (window.STEPS = window.STEPS || []).push([o.id, how, +(X.clock - T0).toFixed(1), shows, c]); st.fails = ok ? 0 : st.fails + (how === 'moved' && !ck.nearS ? 1 : 0); if (how === 'moved') { st.failAll = (st.failAll || 0) + 1; X.fire('miss', { part: o.id, why: 'moveon' }); X.fire('streak', { n: 0 }); }
    if (ok) { X.fire('stepdone', { id: o.id }); if (o.key && (how === 'done' || c >= (o.key === 'wrist' || o.key === 'elbow' ? 2 : 1))) S.seen.add(o.key); if (how === 'done') S.full = (S.full || 0) + 1; X.smile = 1; X.gold = Math.max(X.gold, .5); yield .3; { const t = X.clock; while (X.talking && X.clock - t < 1.5) yield .03; } let l = o.after ? o.after(how, c) : how === 'done' ? o.praise : ''; if (l && o.key && o.n === 3 && X.clock - T0 > 24) l = '';   /* three lifts in a very long time: arms that only fly about get there too. What she saw, not "that's it" */ if (!l && c) l = live() ? nice() : saw() ? 'r_saw' : '';   /* one short true word to what he did, always */ if (l) yield* R.tell(l, { cut: () => R.skip }); yield .45; }
    else if (R.toMusic) { if (R.asking) yield* R.answer(); yield .3; }
    else if (!st.quit && how === 'next' && ask2()) { if (R.asking) yield* R.answer(); yield .3; }   /* the question comes now, not "Next one!" before it */
    else if (!st.quit && how === 'next' && live() && (R.asking && (yield* R.answer()) || X.clock - (R.answered || -9) < 3)) yield .4;   /* he said it and she has answered him: not a second "next one" */ else if (!st.quit) { if (how === 'moved' && X.trying) yield* X.trying.end(); const l = how === 'next' ? 's_next' : 's_try'; S[l] = (S[l] || 0) + 1; if (S[l] < 4) yield* R.tell(l, { cut: () => false }); yield .4; } R.skip = false; if (!R.toMusic && !st.quit && ask2()) yield* offerMusic(); return ok; }

  /* [n20c] two parts passed over in a row: he may want the music. She asks once and waits for a word; nothing said = the lesson goes on */
  const ask2 = () => (S.skips || 0) >= 2 && !S.askedM && !!R.own('w_music');
  function* offerMusic() { S.askedM = true; yield* R.tell('w_music', { cut: () => R.skip }); R.offer = X.clock; let t = X.clock; const t0 = t; while (X.clock - t < 2.6 && X.clock - t0 < 7 && !R.toMusic && !R.skip) { if (window.__brain && window.__brain.kid) t = X.clock; yield .04; } R.offer = 0; if (R.asking) yield* R.answer(); R.skip = false; }

  /* ---------- the three joints ---------- */
  const shp = { wrist: v => { st.hu = v; return new Array(8).fill(0); }, elbow: v => { st.bk = v; return new Array(8).fill(0); }, shoulder: null };
  function* joint(o) { const s = o.side === 'other' ? 1 - st.first : st.first, j = o.joint, name = JOINT[j], i = idx(s, j), L = LV[i]; st.side = s; S.i = i; X.smile = .75;
    const lift = shp[name] && !st.desk /* at a desk the arm is bent: there the older small moves stay */ ? shp[name] : (v => { const a = new Array(8).fill(0); a[L] = v; return a; }), tops = [];
    const open = { *wrist() { yield* R.tell(G && !S.meFirst ? ['s_me', o.say] : o.say); S.meFirst = true; },   /* [n20] "Me first, then you." stands where it is needed: before the first part she shows */
      *elbow() { yield* withLine(o.say, function* (t0, k) { const a = (k.bucket ?? 2.1); K.anim(t => lift(bell(t - t0, a, .75, .25, .55))); while (X.clock < t0 + a + .85) yield .02; K.anim(null); }); },
      *shoulder() { yield* withLine(o.say, function* (t0, k) { const a = (k.ear ?? 1.6) + .05; K.anim(t => lift(bell(t - t0, a, .6, .3, .5))); while (X.clock < t0 + a + .85) yield .02; K.anim(null); }); } }[name];
    return yield* play({ id: o.id, key: name, side: s, pi: j, act: i, shot: SHOT1(s), out: s ? [0, 1] : [1, 0], n: 3, you: o.you, praise: o.praise, stop: O.stop, idle: O.idle, try: O.try, ...(j === 2 ? { enough: 1, enoughT: 7.6 } : {}),
      prep() { st.mode = j === 0 ? 'wrist' : j === 1 ? 'bucket' : ''; st.hu = st.bk = 0; }, open, mine: top => onWords(o.count, 3, lift, top), tog(t0) { const sm = X.trying && X.trying.still; /* [n22] for a still child: smaller and slower */ K.anim(t => { const q = ((t - t0) * (sm ? .72 : 1)) % 1.9; return lift(t < t0 ? 0 : (sm ? .6 : 1) * bell(q, .7, .5, .15, .5)); }); },
      yours() { st.task = { kind: 'joint', i, side: s }; sg.n.fill(0); metro(); ck.n = 0; }, redo() { sg.n.fill(0); }, count: () => sg.n[i], busy: () => sg.s[i] > .7,
      counted(c) { countedNow({ i, tries: 3 }, c); snd('win', .4); K.pop([i, X.clock]); X.fire('lift', { part: name, grade: 'good', n: c }); X.fire('streak', { n: c }); }, close() { st.mode = ''; st.hu = st.bk = 0; st.done[i] = st.done[i] || S.seen.has(name); },
      after: (how, c) => { st.done[i] = S.seen.has(name); if (j === 2) return ['wrist', 'elbow'].every(n => S.seen.has(n)) ? 'v_3P' : 'v_3P0'; return how === 'done' ? o.praise : ''; } }); }

  /* a wave she shows: the light is at level U(q) at the word of that place */
  function run(w, t0, pts) { const T_ = pts.map(p => p[0]), U = pts.map(p => p[1]), d = Math.sign(U[U.length - 1] - U[0]) || 1; st.dir = d; K.anim(t => { const x = t - t0, n = T_.length; let u; if (x <= T_[0]) u = U[0] - d * Math.min(3, (T_[0] - x) * 2.2); else if (x >= T_[n - 1]) u = U[n - 1] + d * (x - T_[n - 1]) * 2.6; else { let i = 0; while (x > T_[i + 1]) i++; u = mix(U[i], U[i + 1], (x - T_[i]) / (T_[i + 1] - T_[i])); } st.u = u; { const i = Math.round(u) - 1; st.act = WAY[w][2].includes(i) && t > t0 + T_[0] - .5 ? i : -1; } /* the light sits on the joint that is named */ return only(bump(u), w); }); }
  const waveN = (w, long, arm) => { let c = 0, t0 = 0, chk = 0, out = []; return { start() { c = 0; out = []; t0 = X.clock; follow.n = 0; start(w); }, count() { flow(false); if (X.clock > chk) { chk = X.clock + .1; out.push(st.desk || pl.src !== 'cam' || armOut(arm) ? 1 : 0); if (out.length > 20) out.shift(); const j = judge(w, t0, long); if (j.ok && out.reduce((a, b) => a + b, 0) > out.length * .6 /* a wave runs through an arm that is held out: a body that only stands and sways has none */) { LOGW(j); c++; t0 = X.clock + .3; } } return c; } }; };
  function* row(o) { const s = o.side === 'other' ? 1 - st.first : st.first, w = 'r' + s, U = s ? [6, 4.75, 4.12] : [1, 2.25, 2.88] /* a joint is highest a moment after the light has passed it */, wc = waveN(w, 4 * K.CT * 1.3, s); st.side = s;
    const show = function* (t0, k) { const a = k.wrist ?? 1.5, b = k.elbow ?? 2.5, c = k.shoulder ?? 3.5; S.said.push([+t0.toFixed(3), o.say, [a, b, c]]); run(w, t0, [[a, U[0]], [b, U[1]], [c, U[2]]]); while (X.clock < t0 + c + 1.1) yield .02; quiet(); };
    return yield* play({ id: o.id, key: 'row', side: s, shot: SHOT1(s), out: s ? [0, 1] : [1, 0], n: o.n, you: o.you, stop: O.waveStop, idle: O.waveIdle, try: O.waveTry, enough: 1, enoughT: 14,
      *open() { yield* withLine(o.say, o.words ? show : function* () { }); }, *mine(top) { if (!o.words) { const t0 = X.clock + .55; run(w, t0, [[0, U[0]], [.85, U[1]], [1.7, U[2]]]); while (X.clock < t0 + 2.6) { if (stop()) return; yield .02; } quiet(); } top(1); },
      tog(t0) { const D = 3.4; let k = -1; K.anim(t => { const q = Math.floor((t - t0) / D); if (q !== k) k = q; const x = (t - t0) - k * D, u = mix(s ? 8.4 : -1.4, s ? 2.6 : 4.4, cl(x / 2.8)); st.u = u; return t < t0 ? new Array(8).fill(0) : only(bump(u), w); }); },
      yours() { st.task = { kind: 'row', key: w, side: s }; metro(); ck.n = 0; wc.start(); }, count: wc.count, busy: () => sg.s.some(x => x > .7),
      counted(c) { countedNow({ w, tries: o.n }, c); snd('win', .4); X.fire('lift', { part: 'row', grade: 'good', n: c }); X.fire('streak', { n: c }); }, close() { tick(0, 4); }, after: () => '' }); }
  function* full(o) { const d = st.first ? -1 : 1, w = d > 0 ? 'f+' : 'f-', wc = waveN(w, 8 * K.CT * 1.1);
    return yield* play({ id: o.id, key: 'wave', side: null, shot: 'both', out: [1, 1], n: 1, you: o.you, stop: O.waveStop, idle: O.waveIdle + 2, try: O.waveTry + 4, *open() { yield* withLine(o.say, function* () { }); }, *mine(top) { yield* bigWave(w, 4.4); top(1); },
      tog(t0) { const D = 6.2; K.anim(t => { const x = Math.max(0, t - t0) % D, u = mix(d > 0 ? -1.4 : 8.4, d > 0 ? 8.4 : -1.4, cl(x / 5)); st.u = u; return t < t0 ? new Array(8).fill(0) : bump(u); }); },
      yours() { st.task = { kind: 'pass', key: w }; metro(); ck.n = 0; wc.start(); }, count: wc.count, busy: () => sg.s.some(x => x > .7),
      counted(c) { countedNow({ w, tries: 1 }, c); snd('win', .5); X.fire('lift', { part: 'wave', grade: 'perfect', n: 1 }); S.waves++; st.earned = true; st.caught++; st.done.fill(true); }, close() { tick(0, 8); }, after: () => '' }); }
  /* one full, slow, beautiful wave from hand to hand, sec seconds long. Nobody talks over it */
  function* bigWave(w, sec) { const d = w === 'f-' ? -1 : 1, t0 = X.clock + .15; st.dir = d; ck.run = { C: () => mix(-.7, 8.3, (X.clock - t0) / sec) , n: 8, U: k => d > 0 ? k : 7 - k }; K.anim(t => { const u = mix(d > 0 ? -1.7 : 8.7, d > 0 ? 8.7 : -1.7, cl((t - t0) / sec)); st.u = u; return bump(u); }); while (X.clock < t0 + sec + .1) { if (stop()) break; yield .02; } ck.run = null; quiet(); }

  function* intro() { let hello = false, back = false; try { hello = !!(JSON.parse(sessionStorage.getItem('nova.door.v1') || 'null') || {}).door; back = !!localStorage.getItem('nova.wave.seen') && !X.FILM; localStorage.setItem('nova.wave.seen', '1'); } catch (e) { }
    P('show'); R.bright = false; R.sign('me', 0, 0, 'WATCH NOVA'); X.shot = 'both'; ui.hidden = true; st.first = st.side = 1; go(X.mover('wave'), .3); X.smile = 1; const br = window.__brain, l0 = () => !!(br && (br.carry || br.direct) && br.S && !br.off);
    if (l0() && !live()) { while (br.pending && document.getElementById('bok')) yield .05; const t = X.clock; while (!live() && X.clock - t < 7 && br.S.mode !== 'off') yield .05; }
    yield* R.tell(hello || live() ? 'v_hi0' : 'v_hi'); R.restart = ''; go(novaPose, .5); st.outT = [1, 1]; st.coolT = 1; yield .45; if (!R.skip) yield* bigWave('f+', 4.6); if (back || R.skip) { R.skip = false; return; }
    /* the three words: the joint of one arm lights up and moves once on its own word */
    X.shot = SHOT1(1); st.outT = [0, 1]; st.coolT = 1; const J = ['wrist', 'elbow', 'shoulder']; yield* withLine('v_joints', function* (t0, k) { S.said.push([+t0.toFixed(3), 'v_joints', J.map(n => k[n])]); let m = -1; const at = J.map((n, i) => k[n] ?? 1.2 + i);
      K.anim(t => { const x = t - t0, a = new Array(8).fill(0); st.hu = bell(x, at[0], .38, .08, .36); st.bk = bell(x, at[1], .42, .08, .38); a[LV[3]] = bell(x, at[2], .38, .1, .4); return a; });
      while (X.clock < t0 + at[2] + .6) { const x = X.clock - t0, q = x < (at[0] + at[1]) / 2 ? 0 : x < (at[1] + at[2]) / 2 ? 1 : 2; if (q !== m) { m = q; st.mode = q === 0 ? 'wrist' : q === 1 ? 'bucket' : ''; st.act = x > at[0] - .6 || q ? idx(1, q) : -1; } yield .02; } K.anim(null); st.act = -1; st.mode = ''; st.hu = st.bk = 0; }); relax(); R.skip = false; }

  /* ---------- [n20, 30 Dec 2026] THE START AS A CONVERSATION, the same as Up Groove (page key "start", live/mods/start.js): her name question (or "Hi Rafi!") -> one full slow wave, nobody talks -> two short sentences with the move on
     the words ("It travels through your arm like water. One part at a time.") -> can she see his arms? if not she says so and WAITS (at a laptop the close play begins by itself) -> which arm -> one try together -> the lesson. */
  let G = null; const brief = () => !!(window.LIVE && LIVE.brief);
  function* begin_() { G = X.starter; S.stay = false; P('ask'); R.bright = true; R.sign('', 0, 0); ui.hidden = true; X.shot = 'alive'; st.first = st.side = 1; go(X.mover('wave'), .3); X.smile = 1; const no = () => R.skip, line = function* (n, u) { yield* R.tell(n, { cut: () => no() || !!(u && u()) }); }, T3 = { line, clear() { R.restart = ''; R.skip = R.ready = false; R.asking = null; } };
    yield* G.hello(T3); T3.clear(); go(novaPose, .5); X.shot = 'both'; P('show'); R.bright = false; R.sign('me', 0, 0, 'WATCH NOVA'); st.outT = [1, 1]; st.coolT = 1; yield .5; yield* bigWave('f+', 4.8); if (R.asking) yield* R.answer(); T3.clear();
    if (!brief() && !R.toMusic) { yield .25; yield* withLine('v_water', function* (t0, k) { const a = k.travels ?? .3, b = (k.water ?? 2) + .5, c = k.one ?? 3.3; let m = -1;
        K.anim(t => { const x = t - t0; if (x < c - .1) { const u = mix(8.6, -1.6, cl((x - a) / (b - a + .6))); st.u = u; return bump(u); } st.u = -9; const v = new Array(8).fill(0), y = x - c - .1; st.hu = bell(y, .15, .3, .06, .3); st.bk = bell(y, .7, .3, .06, .3); v[LV[3]] = bell(y, 1.25, .3, .1, .35); return v; }); st.dir = -1;
        while (X.clock < t0 + c + 1.8) { const y = X.clock - t0 - c, q = y < 0 ? -1 : y < .5 ? 0 : y < 1.05 ? 1 : 2; if (q !== m) { m = q; st.mode = q === 0 ? 'wrist' : q === 1 ? 'bucket' : ''; st.act = q < 0 ? -1 : idx(1, q); } yield .02; } K.anim(null); st.act = -1; st.mode = ''; st.hu = st.bk = 0; st.u = -9; }); if (R.asking) yield* R.answer(); T3.clear(); }
    if (K.UP()) yield* K.placeMe(); /* a phone: she asks him to put it down and waits */ yield* deskTurn(null); /* a laptop: he sits close, the small wave begins by itself */ relax(); T3.clear(); yield .3; }
  /* one try together: she sends a slow wave down the arm he chose, he does it with her. "Yes, that's it!" only when the camera saw one */
  function* tryOne() { if (R.toMusic || brief() || pl.src === 'finger') return; const s = st.first, w = 'r' + s, wc = waveN(w, 4 * K.CT * 1.3, s); R.part = 'try one'; R.began = X.clock; R.skip = R.ready = false; R.restart = ''; R.sign('you', 0, 0, 'TOGETHER!'); P('show'); uiR('you'); X.shot = SHOT1(s); st.outT = s ? [0, 1] : [1, 0]; st.coolT = 1; go(novaPose, .4); const T0 = X.clock;
    yield* R.tell(live() ? 'v_try' : 'g_try', { cut: () => R.skip }); st.task = { kind: 'row', key: w, side: s }; wc.start(); let n = 0; const t0 = X.clock + .3, D = 3.2; K.anim(t => { const x = Math.max(0, t - t0) % D, u = mix(s ? 8.4 : -1.4, s ? 2.6 : 4.4, cl(x / 2.6)); st.u = u; return t < t0 ? new Array(8).fill(0) : only(bump(u), w); });
    while (!R.skip && !R.restart && X.clock - t0 < 2 * D + .4 && !n) { n = wc.count(); if (R.asking) { yield* R.answer(); } yield .02; } while (n && (X.clock - t0) % D < 2.7 && !R.skip) yield .02; st.task = null; K.anim(null); st.u = -9; still(); (window.STEPS = window.STEPS || []).push(['try one', n ? 'done' : 'moved', +(X.clock - T0).toFixed(1), 1, n]); R.sign('', 0, 0);
    if (n) { X.fire('start.seen', {}); snd('win', .45); X.gold = Math.max(X.gold, .5); X.smile = 1; yield .3; if (!R.skip && X.clock - begun > 2.4 /* the cues (mods/try.js) have just said what they saw: one reaction to one move */) yield* R.tell(live() ? 'f_2' : 'r_saw', { cut: () => R.skip }); /* what she saw, not "that's it": one loose wave is no proof */ } yield .4; R.skip = R.ready = false; R.restart = ''; }

  /* catch my wave, with music: she sends, he catches it with a wave and sends it back */
  function* catchIt(o) { const n = 8; R.bright = true; P('show'); X.shot = 'both'; R.sign('me', 0, 0, 'CATCH MY WAVE'); st.outT = [1, 1]; st.coolT = 1; go(novaPose, .45); uiR('you'); yield* R.tell(o.say, { cut: () => R.skip }); R.skip = st.skip = false; st.outT = [0, 1]; st.slopeT = [0, W.slope ?? -.45]; st.bounceT = 1; X.smile = .9; X.play();
    let miss = 0; for (let i = 0; i < 3 && !R.skip && miss < 2; i++) { if (i) word('c_mine'); const a = yield* K.turn(o, 1, n); if (a) { S.waves++; word(i === 1 ? nice() : 'c_send'); } if (st.skip || R.skip || !a && !S.waves && !S.seen.has('row') && !R.toMusic /* he never made a wave today: one friendly try, then the end */) break; const b = yield* K.turn(o, -1, n); if (b) { S.waves++; word(i === 1 ? nice() : 'c_got'); } miss = a || b ? 0 : miss + 1; const c = cl(Math.round(st.cur ?? 0), 0, 5); yield* fly(() => at6(c, wa), () => tipN(wb), K.CT); st.cur = null; R.sign('me', 0, 0, b ? 'NOVA GOT IT!' : 'WATCH NOVA'); yield* receive(n); X.gold = Math.max(X.gold, .4); yield .2; }
    if (S.waves) st.earned = true; }
  function* finale() { P('ask'); R.sign('', 0, 0); R.map(null, -1); st.cur = null; ui.hidden = true; if (X.song()) yield* beatWait(); X.halt(); tick(0, 8); st.bounceT = 0; st.slopeT = [0, 0]; st.outT = [0, 0]; const won = S.waves > 0 || S.seen.has('row');
    if (won || S.full > 1) { /* a stray count of arms that only fly about is not a win */ X.fire('win', {}); X.gold = 1; burst(80, 0, 1.0, .2, 1.7); snd('win', .9); snd('fin', .8); go(X.mover('cheer'), .3); X.smile = 1; yield 1.2; } else { snd('fin', .7); X.smile = .95; yield .4; } go(X.mover('talk'), .35);
    if (won) makeCard()(MEDAL(), S.waves > 1 ? S.waves + ' WAVES WITH NOVA' : 'THE ARM WAVE', 'You made a wave!');   /* [n23] one true thing, the same card in all four games */
    yield* R.tell(won ? 'v_end' : 'v_end0', { cut: () => false }); go(X.mover('wave'), .35); if (X.trying) yield* X.trying.bye(); yield* R.tell('s_again', { cut: () => false }); makeCard()(); go(X.mover('idle'), .5); P('done'); }

  const STEPS = [
    { id: 'pick a side', run: () => pickR({ ask: G ? ['v_which'] : null, say: 's_me', then: 'v_which', again: ['r_pick2', 'v_which'] }), after: () => G ? tryOne() : null },
    { id: 'wrist', map: 'Wrist', run: o => joint({ ...o, joint: 0, say: 'v_1', count: 'v_up', you: 's_you', praise: 'v_1P' }) },
    { id: 'elbow', map: 'Elbow', run: o => joint({ ...o, joint: 1, say: 'v_2', count: 'v_lift', you: 'v_you2', praise: 'v_2P' }) },
    { id: 'shoulder', map: 'Shoulder', run: o => joint({ ...o, joint: 2, say: 'v_3', count: 'v_up', you: 's_you3' }) },
    { id: 'all in one', map: 'All in one', run: o => row({ ...o, n: 2, say: 'v_4', words: true, you: 's_go' }) },
    { id: 'other arm', map: 'Other arm', run: o => row({ ...o, n: 1, side: 'other', say: 'v_other', you: 's_you3' }) },
    { id: 'hand to hand', map: 'Big wave', run: o => full({ ...o, say: 'v_5', you: 's_you2' }) },
    { id: 'catch', map: 'Catch it', run: o => catchIt({ ...o, told: true, say: 'v_6', again: ['r_youB'], againBack: ['w_send2'] }) }];
  function* run_() { Object.assign(S, { skips: 0, askedM: false, meFirst: false, said: [], tops: [], waves: 0, full: 0, tog: 0, s_next: 0, s_try: 0 }); S.seen.clear(); const M = STEPS.filter(x => x.map); G = null; if (X.CFG.start && X.starter) yield* begin_(); else { yield* deskTurn(null); yield* intro(); }
    for (let i = 0; i < STEPS.length; i++) { const o = STEPS[i]; if (st.quit || st.fails >= FAIR.quit) continue; if (R.toMusic && o.id !== 'catch') { (window.STEPS = window.STEPS || []).push([o.id, 'to the music', 0, 0, 0]); continue; } /* [n20c] he asked for the game or the song: the lesson is over, the music part comes now */ if (i) yield* deskTurn(o.id === 'other arm' ? 1 - st.first : st.first); X.fire('step', { id: o.id, i, of: STEPS.length }); if (o.map) R.map(M.map(x => x.map), M.indexOf(o)); st.skip = st.again = false; yield* o.run(o); if (o.after && !st.quit) { const a = o.after(); if (a) yield* a; } }
    yield* finale(); }
  return { run: run_, S, tick: tickW };
}
