/* UP GROOVE, THE SCRIPT (29 Dec 2026). The owner's words line by line: tools/n3d/SCRIPT-wave-upgroove.md.
   Runs only when the page json says "uppulse": {"script": {...}}; every other page plays the older lesson in uppulse.js as before.
   Laws of this file:
   1. She first, then the player. One big sign says whose turn it is (her half or his half has the gold frame), never two.
   2. A line and a move never differ: every line that names a move carries marks ("k" in lines.json, seconds of the words) and the move is drawn from those marks.
      Counted words are one sound file with the words exactly one count apart, started so that each word sits on the click = the top of her lift.
   3. A dot fills only for a lift the camera judge of uppulse.js counted. Praise lines are said only after a full turn of such lifts.
   4. In her turn nothing is judged. In his turn she stands almost still and looks at him, except in "together".
   5. The same rescue everywhere: stops halfway = together; next = "Next one!"; a question = the answer, then this turn from its beginning; nothing seen = "Let's try the next one."
   Live voice: the teaching lines go to her as notes (the brain add-on does that by itself), the move starts when her voice really starts; the counted words stay a sound file of the
   page, because a note is answered about one second late and never on a click. They are played only when she is silent. */
import * as T from 'three';
import { decide } from './decide.js';
import { makeIsoUp } from './isoup.js';   /* [n27 iso] the short lesson; ?lesson=1 = this file's own */
import { makeCard, MEDAL } from './wincard.js';
const XA = new T.Vector3(1, 0, 0), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const WORD = { knees: /\bknees?\b/i, hips: /\bhips?\b/i, ribs: /\b(chest|ribs?)\b/i, shoulders: /\bshoulders?\b/i, head: /\bhead\b/i };
const NAME = { knees: 'KNEES', hips: 'HIPS', ribs: 'CHEST', shoulders: 'SHOULDERS', head: 'HEAD' }, CH = { knees: 'k', hips: 'h', ribs: 'c', shoulders: 's', head: 'd' };

/* a curve through points [[seconds, height 0..1], ...], soft between them */
export const curve = pts => t => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, u] = pts[i - 1], [b, v] = pts[i]; return u + (v - u) * ss((t - a) / (b - a)); } return pts[pts.length - 1][1]; };

export function makeUpScript(K) {
  const { X, W, st, CT, PARTS, TINY, beatNow, restartBeat, demo, say: say0, go, novaPose, jamMove, here, gone, along, log, note, calibrate, shotOf, pick, ui, paint, risen, seeing } = K, { P, snd, burst, $ } = X;
  const O = Object.assign({ stop: 3.4, idle: 8, try: 20, down: 2, room: .35 }, W.script);   // seconds: stopped halfway, nothing yet = together, nothing at all = next; clicks upside down before the kind target
  const S = { live: false, last: '', turn: '', chat: 0, up: 0 }; window.UPS = S;
  const LN = () => X.LINES, has = n => !!LN()[n];
  function red(n) { let b = $('xerr'); if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.append(b); } b.textContent = 'Voice line missing: ' + n; }

  /* ---------- whose turn: one sign ---------- */
  const css = document.createElement('style'); css.textContent = `
#uturn{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);transform:translateX(-50%);top:calc(var(--hy,50vh) + 5px);z-index:5;display:flex;align-items:center;gap:8px;padding:5px 16px 6px;border-radius:999px;font:800 clamp(16px,min(5vw,3.4vh),30px)/1.1 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;pointer-events:none;background:#ffd23f;color:#34205f;box-shadow:0 3px 0 #34205f66}
#uturn[hidden],#udots[hidden]{display:none}#uturn[data-w=me]{background:#34205fe6;color:#fff}#uturn svg{width:.95em;height:.95em}
#udots{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);transform:translateX(-50%);top:calc(var(--hy,50vh) + 46px);z-index:4;display:flex;gap:clamp(5px,1.8vw,12px);pointer-events:none;--d:clamp(34px,min(11.5vw,6.4vh),62px)}
#udots[data-n="8"]{--d:clamp(26px,min(8.6vw,5vh),46px);gap:clamp(3px,1vw,8px)}
#udots i{width:var(--d);height:var(--d);border-radius:50%;box-sizing:border-box;border:4px solid #ffffffe0;background:#1b1238a8;font:800 calc(var(--d)*.56)/calc(var(--d) - 8px) "Baloo 2",system-ui,sans-serif;font-style:normal;text-align:center;color:#ffffffc0}
#udots i.on{background:#5dff9a;border-color:#fff;color:#34205f;box-shadow:0 0 0 3px #34205f,0 0 16px 5px #5dff9a99}#udots i.pop{transform:scale(1.22)}
body.split.uyou #you#you::after{border:6px solid #ffd23f}body.split.ume #you#you::after{background:#1b123859}
body.split.ume #c{box-shadow:none}#uher{position:fixed;left:0;top:0;width:var(--nw,100vw);height:var(--nh,50vh);box-sizing:border-box;border:6px solid #ffd23f;pointer-events:none;z-index:2}#uher[hidden]{display:none}
body.uscript #ucin{display:none!important}#uword{position:fixed;left:calc(var(--nw,100vw)/2);top:48px;z-index:5;pointer-events:none;font:800 clamp(30px,min(11vw,6.6vh),64px)/1 "Baloo 2",system-ui,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #34205f;paint-order:stroke fill;text-shadow:0 4px 0 #34205f}#uword[hidden]{display:none}#uturn.pop{transform:translateX(-50%) scale(1.14)}body.split.uscript #lnote#lnote{top:calc(var(--hy) + 44px)}body.split.uscript.uyou #lnote#lnote{top:calc(var(--hy) + 104px)}
@media (min-aspect-ratio:1/1){#uturn{top:12px}#uturn[data-w=me]{left:calc(var(--nw,50vw)/2);top:auto;bottom:16px}#udots{top:62px}}`; document.head.append(css); document.body.classList.add('uscript');
  const el = id => { const e = document.createElement('div'); e.id = id; e.hidden = true; document.body.append(e); return e; };
  const uher = el('uher'), sign = el('uturn'), dots = el('udots'), cnt_ = el('uword'); dots.setAttribute('aria-hidden', 'true'); sign.setAttribute('role', 'status');
  const UPA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l9 11h-6v7H9v-7H3z"/></svg>';
  function turn(who, words) { S.turn = who; document.body.classList.toggle('uyou', who === 'you'); document.body.classList.toggle('ume', who === 'me'); uher.hidden = who !== 'me'; sign.hidden = !who; sign.dataset.w = who;
    const t = words || { me: 'WATCH NOVA', you: 'YOUR TURN', both: 'TOGETHER' }[who] || ''; sign.innerHTML = who === 'me' ? UPA : ''; sign.append(t); if (who) X.fire('turn', { who }); }
  function wordNow() { const w = S.wordsAt; if (!w) return; const x = beatNow() - w.b, i = Math.floor(x + .02); if (i >= w.n) { S.wordsAt = null; cnt_.hidden = true; return; } if (i >= 0 && i !== w.i) { w.i = i; cnt_.textContent = 'UP!'; cnt_.hidden = false; snd('win', .16); } if (i >= 0) cnt_.style.transform = `translateX(-50%) scale(${(1 + .35 * Math.exp(-(x - i) * 9)).toFixed(3)})`; }
  let dk = ''; function dotsNow() { wordNow(); wish(); if (S.pop && X.clock - S.pop > 1.5) { S.pop = 0; sign.classList.remove('pop'); if (sign.lastChild && sign.lastChild.textContent === 'JOIN IN!') sign.lastChild.textContent = S.was; } const t = st.task, n = t && t.mode !== 'jam' && !st.noDots ? st.need : 0, pop = n && X.clock - st.flash < .22, k = n + '/' + st.n + pop; if (k === dk) return; dk = k; dots.hidden = !n; if (!n) return; dots.dataset.n = n;
    if (dots.children.length !== n) { dots.innerHTML = ''; for (let i = 1; i <= n; i++) { const e = document.createElement('i'); e.textContent = i; dots.append(e); } } [...dots.children].forEach((e, i) => e.className = i < st.n ? pop && i === st.n - 1 ? 'on pop' : 'on' : ''); }

  /* ---------- what he says, types or taps ---------- */
  X.on('voice', d => { S.live = !!(d && d.on); S.noLive = !S.live; });
  const ask = () => { if (!(window.LIVE && window.LIVE.on)) S.chat = X.clock; };   /* [n19] with the live add-on the game stands still while they talk (mods/live.js) and goes on at the same word: the turn is not begun again */
  const words = (text, live) => { const t = String(text || ''); if (!t.trim()) return;
    if (st.asking === 'pick') { const w = PARTS.filter(p => WORD[p].test(t)); if (w.length) { st.picks = [...new Set([...st.picks, ...w])].slice(0, 2); S.chat = 0; return; } }
    if (part() === 'done' || part() === 'ask') { if (/\b(new|other|another|different|games)\b/i.test(t)) S.want = '.dgo'; else if (/\b(again|yes|yeah|one more|once more)\b/i.test(t)) S.want = '#cam'; return; }   /* "Again, or a new game?": his word is the button */
    if (!live) { if (st.asking !== 'pick' && S.turn && S.turn !== 'both' && (/\?/.test(t) || /^(what|who|whose|how|why|when|where|which|is|are|am|can|do|does|should)\b/i.test(t.trim()))) ask(); return; }   /* a spoken question: the free hearing layer answers it, then this turn begins again */
    const D = decide(t); X.fire('decided', { text: t, act: D.act, ask: D.ask });       // live voice: the two real buttons are heard here, and only when they are the whole meaning of what he said ([n20] decide.js)
    if (D.act === 'play') { S.toMusic = true; S.skipAt = X.clock; if (!(G && G.S.step === 'place')) st.skip = true; return; }   /* [n20c] he asks for the game or the song: the dance with the music comes now */
    if (D.act === 'skip') { if (X.clock - (S.began || -9) < 3 || X.clock - (S.skipAt || -9) < 3) return; S.skipAt = X.clock; st.skip = true; return; } if (D.act === 'again') { st.again = true; return; } if (D.ask) ask(); };
  X.on('told', () => { S.toldAt = X.clock; });
  X.on('live.sit', () => { S.stay = S.sit = true; st.desk = true; note('sits'); });   /* [n19] he cannot stand: chest, shoulders, head, no word about knees */
  const part = () => X.part.n;
  const wish = () => { if (!S.want || part() !== 'done' || $('go').hidden) return; const e = document.querySelector('#go ' + S.want); S.want = ''; if (e && !e.disabled) e.click(); };
  X.on('heard', d => { if (d && d.final) words(d.text, S.live); });
  X.on('chat', d => { if (!d) return; if (d.by === 'typed') words(d.text, false); if (/^(again|skip|back|tired)$/.test(d.intent)) return; if (st.asking === 'pick') S.chat = 0; else ask(); });
  /* "knees and chest" said to the free hearing layer while she asks: it is an answer, not a sentence she did not get */
  let wrapped = false; const wrap = () => { const C = window.CHAT; if (wrapped || !C || !C.read) return; wrapped = true; const r0 = C.read; C.read = (t, by) => { if (st.asking === 'pick') { const w = PARTS.filter(p => WORD[p].test(t)); if (w.length) return { pick: 'parts', label: w.map(p => NAME[p]).join(' + ') }; } if ((part() === 'done' || part() === 'ask') && /\b(new|other|another|different|games?|again)\b/i.test(t)) return { pick: 'end', label: 'OK' }; return r0(t, by); }; };
  const stop = () => st.skip || st.again || S.chat > 0;
  /* he asked something: she answers (the chat or her live voice), then the turn begins again */
  function* answer() { st.task = null; st.env = null; demo(null); note('asked'); const t0 = X.clock, lim = S.live ? 4.5 : 1.4; let talked = false; while (X.clock - t0 < (talked ? 9 : lim) && !st.skip) { if (X.talking) talked = true; else if (talked) break; yield .05; } S.chat = 0; if (talked) yield .3; }

  /* ---------- her lines, with the moves in them ---------- */
  /* [n18] a line of the page in HER live voice (l_*, made once with the same voice): said by the page itself, so its words can lie on a click. She is told what "she" has just said */
  function liveFile(l) { const L = LN()[l], b = window.__brain; if (b && b.file) return b.file(l); X.snd(l, 1); X.setMouth(L.m, L.d); return L.d; }
  const TW = { s_try: 'l_try2' }, twin = n => { const l = TW[n] || 'l_' + n.slice(2); return S.live && has(l) ? l : ''; };
  /* [n20] a short line in the middle of a live talk: in her live voice when her mouth is free and he does not speak; never as a note that comes late or not at all */
  function say(n, pr) { const tw = twin(n); if (!tw) return say0(n, pr); const b = window.__brain; if (X.talking || b && (b.kid || b.line)) return 0; return liveFile(tw); }
  function* line(n, o = {}) {
    const tw = twin(n); if (tw) { const t = X.clock; while (X.talking && X.clock - t < 5 && !stop()) yield .03; if (stop()) return; const t0 = X.clock, L = LN()[tw]; liveFile(tw); if (o.move) st.env = { t0, f: o.move(L.k || {}, L.d) }; while (X.clock < t0 + Math.max(L.d, o.hold || 0) && !stop() && !(o.until && o.until())) yield .03; if (!stop()) yield o.pad ?? .12; return; }
    const L = LN()[n]; if (!L) { red(n); return; } const c0 = X.clock, d = say(n); let t0 = c0 + Math.max(0, d - L.d), end = t0 + L.d;
    if (S.live) { yield .06; while (!X.talking && X.clock - c0 < 2.9 && !stop()) yield .03; t0 = X.clock; end = X.talking ? t0 + 7 : t0 + L.d * .8; }   // her live voice starts about a second after the note: the move waits for it. Not said at all: the words are on the screen, the move is shown all the same
    else while (X.clock < t0 && !stop()) yield .02;
    if (o.move) { st.env = { t0, f: o.move(L.k || {}, L.d) }; } let quiet = 0; const last = o.move ? t0 + (o.hold || 0) : 0;
    while ((X.clock < end || X.clock < last) && !stop() && !(o.until && o.until())) { if (S.live) { if (X.talking) quiet = 0; else if ((quiet += .03) > .25 && X.clock > last) break; } if (o.on) o.on(X.clock - t0, L.k || {}); yield .03; }
    if (!stop()) yield o.pad ?? .12;
  }
  /* the counted words. n words, one on each click; her lift is lift(b), its top is the click */
  let cnt = 0; const UPC = ['g_upA', 'g_upC', 'g_upB'];
  function* count(parts, rounds = 1, tempo) {
    const low = parts === 'all' || parts.some(p => p === 'knees' || p === 'hips');   // knees and hips rest tall (they sink first), the other parts rest low (they lift first): the move joins and leaves without an extra lift
    let k0 = 0; for (let r = 0; r < rounds && !stop(); r++) {
      const n = UPC[cnt++ % UPC.length], L = S.live && has('l_up') ? LN().l_up : LN()[n]; if (!L) { red(n); return; } const on = (L.k && L.k.w1) || .05;
      if (!r) { k0 = Math.ceil(beatNow() + on / CT + .55); while (beatNow() < k0 - .95 && !stop()) yield .02; if (stop()) break; st.leadParts = parts; st.lead = true; if (low) { st.env = null; demo(parts); } }
      if (!r && !low) { while (beatNow() < k0 - .5 && !stop()) yield .01; st.env = null; demo(parts); }
      while (beatNow() < k0 - on / CT - .012 && !stop()) yield .01; if (stop()) break;
      (S.said = S.said || []).push([+(X.clock + on).toFixed(3), n]);
      if (S.live) { if (has('l_up') && !X.talking) liveFile('l_up'); else S.wordsAt = { b: k0, n: 4 }; } else say(n);   /* live voice: the recorded voice is another voice, so it does not count for her (two people in one mouth). The word stands on the click in big letters, with a small chime. A file l_up in HER live voice in the voice folder is used as soon as it is there */
      k0 += 4; while (beatNow() < k0 - (r < rounds - 1 ? .5 : low ? .92 : .5) && !stop()) yield .02;
    }
    st.lead = false; st.leadParts = null; demoOff();
  }
  const target = () => { if ((S.clicks || 0) < 2 && say('g_click', 0)) S.clicks = (S.clicks || 0) + 1; };   // twice in the lessons, once in the dance: not a nag
  const join = n => { if (X.cheer) X.cheer('small'); if (!n && sign.lastChild) { S.pop = X.clock; S.was = sign.lastChild.textContent; sign.lastChild.textContent = 'JOIN IN!'; sign.classList.add('pop'); X.fire('turn', { who: S.turn, invite: true }); } };   // nobody moves: the friends wave, two words on the same sign; an invitation, never a praise
  const demoOff = () => { st.env = null; demo(null); };

  /* ---------- his turn ---------- */
  function* yours(o) {
    const parts = o.parts, tiny = !!TINY && parts !== 'all' && parts.some(p => TINY.parts.includes(p)), legs = parts !== 'all' && parts.every(p => p === 'knees' || p === 'hips');
    demoOff(); st.calm = true; turn('you', 'YOUR TURN: ' + (parts === 'all' ? 'ALL OF IT' : parts.map(p => NAME[p]).join(' + '))); P('watch', o.i);
    Object.assign(st, { task: { parts, mode: 'alone' }, taskT: X.clock, n: 0, need: o.need || 4, downRun: 0, tGood: X.clock, flags: {}, help: false, empty: 0, from: 1e9, seen: [], click: true, skip: false, again: false }); S.chat = 0;
    const T0 = X.clock; st.point = X.clock; st.from = Math.ceil(beatNow() + .55);   /* he may start on her word: the first click half a count after it is already his */ if (o.say) yield* line(o.say, { pad: 0 });
    st.tGood = X.clock; let t1 = X.clock, hail = 0, together = false, how = '', tar = -9, told = false, wav = X.clock; X.fire('cue', { part: parts === 'all' ? 'hips' : parts[0], parts, at: st.from, mode: 'alone' }); const n0 = () => beatNow() - LATE - st.from;
    while (!how) {
      if (st.desk && legs) { st.skip = false; how = 'desk'; break; }
      if (st.skip) { how = 'next'; break; } if (st.again) { how = 'again'; break; } if (S.chat) { how = 'ask'; break; }
      if (!here()) { if (G) { const r = yield* placed(true); if (r === 'skip') { how = 'next'; break; } } else yield* gone(); if (st.blind) { how = 'along'; break; } t1 = st.tGood = X.clock; }
      if (st.n && st.n < st.need && !hail && (o.need || 4) > 1) { hail = X.clock + .12; } if (hail > 0 && X.clock > hail) { hail = -1; if (S.live && has('l_f1')) { const b = window.__brain; if (!X.talking && !(b && (b.kid || b.line))) { const L = ['l_f1', 'l_f3', 'l_f2', 'l_f4', 'l_f5'].filter(has); liveFile(L[S.nf = ((S.nf ?? -1) + 1) % L.length]); }; } else if (!(window.LISTEN && LISTEN.hearing) && !(window.LIVE && LIVE.st) && !(X.held) && (S.hails = (S.hails || 0) + 1) < 6) { snd('win', .3); if (X.cheer) X.cheer('small'); } }   /* the first counted lift of a part gets a word: it is true, the judge saw it */
      if (st.n >= st.need) { how = 'done'; break; }
      if (o.enough && st.n >= o.enough && n0() > (o.need || 4) + (tiny ? .6 : 2.2)) { how = 'some'; break; }   // small parts, and the eight counts: what was clearly seen is enough
      const quiet = X.clock - st.tGood, t = X.clock - t1;
      if (tiny && !st.n && t > TINY.see + (st.near > t1 ? TINY.almost : 0)) { how = 'lead'; break; }
      if (!together && (st.n ? quiet > O.stop : t > O.idle || X.trying && X.trying.still && t > 3 /* [n22] he stands still: she helps now */) && !X.talking) { together = true; st.help = true; note('together'); turn('both'); st.calm = false; demo(parts); P('show', o.i); say('s_tog'); S.togAt = X.clock; st.tGood = X.clock; if (X.cheer) X.cheer('wave'); continue; }
      if (st.n ? together && quiet > 9 : t > O.try) { how = 'moved'; break; }
      if (st.downRun >= O.down && X.clock - tar > 7 && !X.talking) { tar = X.clock; st.downRun = 0; note('down'); target(); }   // his top is not on the click: only the next target
      if (together && !st.n && !told && X.clock - st.tGood > 5 && !X.talking) { told = true; target(); }
      if (X.clock - Math.max(wav, st.tGood) > 6.5 && !X.talking) { wav = X.clock; join(st.n); }
      yield .03;
    }
    const ok = how === 'done' || how === 'some'; log(o.id, together ? 'together' : 'alone', how, +(X.clock - T0).toFixed(1), st.n, ''); st.movedRow = how === 'moved' ? st.movedRow + 1 : ok ? 0 : st.movedRow;
    st.noDots = false; if (ok) { snd('win', .5); yield .45; } st.task = null; st.help = false; st.calm = false; demo(null); return how;
  }
  const LATE = .4;                                                         // a count is judged this much of a count after its click

  /* one part: she names it with a slow move, shows four, he does four */
  function* lesson(o) {
    ui.hidden = false; st.click = true; st.skip = st.again = false; S.chat = 0; S.began = st.taskT = X.clock; let first = !o.told, opened = 0;
    for (; ;) {
      turn('me', o.head); P('show', o.i); if (first && o.line && opened++ < 2) yield* o.line();   /* asked or again: from its beginning, but nobody hears the same sentence a third time */
      if (S.chat) { yield* answer(); if (!st.skip) continue; }
      if (st.again) { st.again = false; continue; }
      if (!st.skip) { yield* count(o.parts, o.show || 1); if (S.chat) { yield* answer(); if (!st.skip) continue; } if (st.again) { st.again = false; continue; } }
      if (st.skip) { yield* next(); return 'next'; }
      first = false; let how; if (along()) { how = 'along'; } else do { how = yield* yours(o); if (how === 'ask') yield* answer(); } while (how === 'ask' && !st.skip);
      if (how === 'again') { st.again = false; first = !!o.line; continue; }
      if (st.skip || how === 'next') { yield* next(); return 'next'; }
      if (how === 'moved') { demoOff(); if (X.trying) yield* X.trying.end(); yield* line('s_try'); yield .4; return how; }
      if (how === 'lead' || how === 'along') { yield* dancealong(o); return how; }
      if (how === 'desk') return how;
      (o.parts === 'all' ? PARTS : o.parts).forEach(p => st.done[p] = true); S.up++; X.gold = Math.max(X.gold, .5); X.smile = 1; X.fire('stepdone', { id: o.id }); turn('');
      if (o.praise && how === 'done') yield* line(o.praise, { pad: .1 }); yield .45; return how;   /* a breath before the next part begins */
    }
  }
  function* next() { demoOff(); st.task = null; st.skip = st.again = false; S.chat = 0; note('next'); turn(''); if (S.live && X.clock - (S.toldAt || -9) < 3) { const t = X.clock; while (X.talking && X.clock - t < 3) yield .04; } else yield* line('s_next'); yield .4; }
  /* a small part the camera does not see, or no camera: she leads it, nothing is judged, nothing is praised */
  function* dancealong(o) { note('lead ' + (o.parts === 'all' ? 'all' : o.parts.join('+'))); turn('both'); P('show', o.i); st.lead = true; st.leadParts = o.parts; demo(o.parts); const d = X.clock - (S.togAt || -99) < 12 ? 0 : say('s_tog'); if (X.cheer) X.cheer('wave'); const k = Math.ceil(beatNow() + d * .5 / CT) + (o.need || 4); while (beatNow() < k - .5 && !st.skip) yield .04; st.lead = false; st.leadParts = null; demo(null); if (st.skip) yield* next(); }

  /* the slow move inside each opening line. k = the seconds of the marked words */
  const SLOW = {
    knees: k => curve([[0, 1], [k.bend, 1], [k.bend + .55, 0], [k.up - .12, 0], [k.up + .32, 1]]),               // "Bend... and up!"
    hips: (k, d) => curve([[0, 1], [k.push - .55, 1], [k.push - .1, 0], [k.push + .45, 1]]),                      // "Like a PUSH from the floor"
    ribs: (k, d) => curve([[0, 0], [k.breath - .1, 0], [k.breath + .75, 1], [k.breath + 1.15, 1], [k.breath + 1.7, 0]]),   // "a big BREATH in": slowly up, soft down
    shoulders: k => curve([[0, 0], [k.to, 0], [k.ears + .15, 1], [k.ears + .5, 1], [k.ears + .95, 0]]),            // "to your EARS"
    head: k => curve([[0, 0], [k.chin - .05, 0], [k.up + .12, 1], [k.up + .5, 1], [k.up + .95, 0]])                // "a little chin UP"
  };
  const opening = (p, n) => function* () { st.env = { t0: X.clock, f: SLOW[p](LN()[n] && LN()[n].k || {}, 0), hold0: true }; demo([p]); yield* line(n, { move: (k, d) => SLOW[p](k, d), hold: { knees: 0, hips: 0, ribs: (LN()[n].k || {}).breath + 1.6, shoulders: (LN()[n].k || {}).ears + .9, head: (LN()[n].k || {}).up + .9 }[p], pad: 0 }); };

  function* intro() {
    let hello = false, back = false; try { hello = !!(JSON.parse(sessionStorage.getItem('nova.door.v1') || 'null') || {}).door; back = !!localStorage.getItem('nova.up.seen'); localStorage.setItem('nova.up.seen', '1'); } catch (e) { }
    if (X.FILM && O.back == null) back = false; if (O.back != null) back = O.back;
    wrap(); ui.hidden = true; st.click = false; X.shot = shotOf('teach'); [X.nX, X.nZ] = X.HALF ? W.novaHalf || [0, 0] : [0, -.9]; $('you').classList.add('ubig'); turn('me'); P('show');
    go(X.mover('wave'), .35); X.smile = 1;
    /* live voice comes over from the door: wait for it (a few seconds at most), then for its own first line. Otherwise the recorded voice would begin and the live one would come in on top */
    { const br = window.__brain; if (br && br.carry && br.S && !br.off) { let t = X.clock; while (!S.live && !S.noLive && X.clock - t < 7 && !st.skip) yield .05; if (S.live) { t = X.clock; while (!X.talking && X.clock - t < 3) yield .05; while (X.talking && X.clock - t < 9) yield .05; yield .2; } } }
    const hi = hello || S.live ? 'g_hi0' : 'g_hi'; yield* line(hi, { on: (t, k) => { if (t > (k.watch || 9) - .5 && !S.g) { S.g = 1; go(novaPose, .5); } } }); S.g = 0; S.chat = 0; st.skip = st.again = false; go(novaPose, .4);
    /* she grooves eight counts, music on, nobody talks. Meanwhile the camera learns how still this player's "still" is */
    X.play(); snd("win", .22); burst(16, 0, 1.0, .3, 1.1); restartBeat(); st.calib = true; const b0 = Math.ceil(beatNow() + .3); demo('all'); while (beatNow() < b0 + 7.55 && !st.skip) yield .03; st.calib = false; calibrate();
    if (!back && !st.skip) {
      X.songGain && X.songGain(O.room, .4); yield* line('g_beat', { pad: 0 });
      const L = LN().g_five; if (!L) red('g_five'); else {
        if (S.live) yield* line('g_five', { pad: .1, on: (t, k) => five(t / CT - (k.knees || 0) / CT + 100) });
        else { const k = L.k || {}, a = k.knees / CT, kb = Math.ceil(beatNow() + a + .05); while (beatNow() < kb - a - .012 && !stop()) yield .01; demo(null); say('g_five'); (S.said = S.said || []).push([+(X.clock + k.knees).toFixed(3), 'g_five']); st.fast = true; while (beatNow() < kb + 4.6 && !stop()) { const i = Math.floor(beatNow() - kb + .55); demo(i >= 0 && i < 5 ? [PARTS[i]] : null); yield .02; } st.fast = false; demo(null); }
      }
      X.halt(); restartBeat(); yield .15; yield* line('s_me', { pad: .1 });
    } else { X.halt(); restartBeat(); }
    demoOff(); st.skip = st.again = false; S.chat = 0;
  }
  const five = b => { const i = Math.floor(b - 100 + .55); demo(i >= 0 && i < 5 ? [PARTS[i]] : null); };

  /* he picks two parts, with a finger or with words; she names them back */
  function* two(o) {
    if (along()) return; st.picks = []; st.skip = false; st.asking = 'pick'; pick.hidden = false; ui.hidden = false; st.click = false; demoOff(); P('pick'); turn('you', 'PICK TWO'); st.taskT = X.clock; yield* line('g_two', { pad: 0 }); S.chat = 0;
    const T0 = X.clock; let again = false; while (st.picks.length < 2 && !st.skip) {
      if (S.chat) { while (X.talking) yield .05; S.chat = 0; }
      if (!again && X.clock - T0 > 9) { again = true; say(S.live && has('l_two2') ? 'g_two2' : 'g_two'); /* [n20d] never the same sentence twice */ } if (X.clock - T0 > O.try) { for (const p of st.desk ? ['ribs', 'shoulders'] : ['knees', 'ribs']) if (st.picks.length < 2 && !st.picks.includes(p)) st.picks.push(p); note('picked'); }
      st.again = false; paint(); yield .05;
    }
    paint(); if (!st.skip) yield .35; pick.hidden = true; st.asking = ''; if (st.skip) { yield* next(); return; }
    const parts = PARTS.filter(p => st.picks.includes(p)); window.PICK = parts; const name = 'g_' + parts.map(p => CH[p]).join('');
    yield* lesson({ ...o, id: 'two ' + parts.join('+'), parts, enough: parts.some(p => TINY && TINY.parts.includes(p)) ? 1 : 0, line: function* () { demoOff(); yield* line(name); }, say: 's_go' });
  }
  /* the whole body: the lift climbs from the knees to the head, hers while she says it, then his for eight counts */
  function* all(o) {
    yield* lesson({ ...o, parts: 'all', need: 8, enough: 4, say: 's_you3', line: function* () { st.fast = true; const seq = (t, k) => { const a = k.knees ?? 1.5, z = k.head ?? 2.6, i = Math.floor((t - a) / Math.max(.1, (z - a) / 4) + .5); demo(i >= 0 && i < 5 && t > a - .25 ? [PARTS[i]] : null); };
      yield* line('g_all', { on: seq, move: k => { const a = k.knees ?? 1.5, z = k.head ?? 2.6, w = Math.max(.1, (z - a) / 4); return t => t < a - w / 2 || t > z + w ? 0 : Math.pow(.5 + .5 * Math.cos(2 * Math.PI * (t - a) / w), 1.2); }, hold: (LN().g_all.k || {}).head + .45 }); st.fast = false; demo(null); } });
  }
  /* music: together, thirty-two counts. Short calls, only true ones */
  function* dance(o) {
    ui.hidden = false; st.skip = st.again = false; S.chat = 0; st.click = false; demoOff(); turn('both', 'DANCE!'); X.shot = shotOf('jam'); [X.nX, X.nZ] = [0, 0]; X.smile = 1; X.useSong(X.CFG.song2);
    go(X.mover('wave'), .3); X.play(); restartBeat(); P('dance'); X.songGain && X.songGain(.6, .1); say('g_jam'); const b0 = Math.ceil(beatNow() + .6); go(() => jamMove(beatNow() - b0), .5);
    st.task = { parts: 'all', mode: 'jam' }; Object.assign(st, { taskT: X.clock, n: 0, need: 0, from: -1e9, help: false, seen: [], downRun: 0, jam: { counts: 0, hits: 0, run: 0, best: 0, big: 0 } }); const calls = [[7, 'g_j1'], [15, 'g_click'], [23, 'g_j2']]; let i = 0, loud = false, wav = X.clock, hits = 0; const T0 = X.clock;
    while (beatNow() - b0 < (o.counts || 32) && !st.skip) { const b = beatNow() - b0, j = st.jam; if (!loud && b > 2) { loud = true; X.songGain && X.songGain(1, .4); } if (i < calls.length && b > calls[i][0]) { const c = calls[i++][1]; if (here() && (c === 'g_click' ? (S.clicks || 0) < 3 : j.run >= 3)) say(c, 0); } if (j.hits !== hits) { hits = j.hits; wav = X.clock; } if (X.clock - wav > 6.5 && !X.talking) { wav = X.clock; join(0); } if (S.chat) S.chat = 0; if (st.again) st.again = false; yield .03; }
    const j = st.jam; st.jam = null; st.task = null; const skip = st.skip; st.skip = false; ui.hidden = true; turn(''); X.halt(); X.useSong(null); restartBeat(); log(o.id, 'jam', skip ? 'next' : 'done', +(X.clock - T0).toFixed(1), j.hits + '/' + j.counts, 'best ' + j.best); window.JAM = j;
  }
  function* finish() {
    P('ask'); st.click = false; demoOff(); ui.hidden = true; pick.hidden = true; turn(''); const j = window.JAM, kept = !!j && j.counts > 8 && (j.hits / j.counts >= .5 || j.best >= 8), earned = PARTS.some(p => st.done[p]) || !!(j && j.best >= 4);
    if (earned) { X.fire('win', {}); X.gold = 1; burst(80, 0, 1.0, .2, 1.7); snd('win', .9); snd('fin', .8); go(X.mover('cheer'), .3); X.smile = 1; yield .9; } else { snd('fin', .6); X.smile = .9; yield .3; }
    const card = makeCard(), g = LN()[kept ? 'g_end' : 'g_end0']; if (kept && g) card(MEDAL(), j.best >= 4 ? j.best + ' BEATS IN A ROW' : 'THE UP GROOVE', g.t);   /* [n23] one true thing, the same card in all four games */ go(X.mover('talk'), .35); yield* line(kept ? 'g_end' : 'g_end0'); if (kept) yield .7; card(); $('you').classList.remove('ubig'); go(X.mover('wave'), .35); if (X.trying) yield* X.trying.bye(kept); yield* line('s_again'); go(X.mover('idle'), .5); P('done');
    window.UP = { lifts: st.total, downs: st.downs, parts: PARTS.filter(p => st.done[p]).length, away: +st.away.toFixed(1), jam: j };
  }
  /* ---------- [n18, 29 Dec 2026] THE START AS A CONVERSATION (page json "start", live/mods/start.js) ----------
     name -> "Today, the up groove. Watch!" + 8 counts, nobody talks -> "Most people drop down on the beat. We go UP!" one drop, one rise, each on its word and on a click -> can she see his knees? if not she waits ->
     "Bend your knees, and stand tall on the beat. Up!" once -> "Try one with me. Bend... and up!" he does one, seen by the camera -> "That's the up! Now, just the knees." -> the lesson. The five parts are not listed: each one is named when it comes. */
  let G = null;   /* the add-ons load after the game: looked up when the game begins */ const wide = () => innerWidth > innerHeight; let told0 = false;
  const T3 = () => ({ line: function* (n, until) { if (n) yield* line(n, { until }); }, clear() { S.chat = 0; st.skip = st.again = false; } });
  /* before anything that needs his body. Mid-lesson: the sign of his turn goes away while the card stands, and comes back */
  function* placed(mid) { const w = S.turn, t = sign.textContent; let off = false; const r = yield* G.place({ ...T3(), see: () => { if (S.sit) return 'desk'; const x = seeing(), y = mid && x === 'knees' && here() ? 'ok' : x; if (!off && G.S.step === 'place') { off = true; turn(''); } return y; }, stay() { S.stay = true; st.desk = true; note('stay'); }, blind() { st.blind = true; note('blind'); }, skip: () => mid && st.skip }); if (mid && off && w && r !== 'skip') turn(w, t); if (off) S.chat = 0; return r; }
  /* a line whose word `mark` lies on a click, with the move drawn from its words. A question of his does not break it (three seconds): the line ends, then she answers */
  function* beatLine(n, mark, o) {
    const tw = twin(n), L = LN()[tw || n], halt = () => st.skip || st.again; if (!L) { red(n); return; }
    if (S.live && !tw) { yield* line(n, { move: o.move, hold: o.hold }); demoOff(); }   // no file in her live voice: she says it herself, the move follows her voice, not the click
    else { const t = X.clock; while (X.talking && X.clock - t < 5 && !halt()) yield .02; const a = L.k[mark] / CT, k0 = Math.ceil(beatNow() + a + .1); while (beatNow() < k0 - a - .012 && !halt()) yield .01;
      if (!halt()) { const t0 = X.clock; tw ? liveFile(tw) : say(n); st.fast = true; st.env = { t0, f: o.move(L.k, L.d), hold0: true }; demo(o.parts); for (const [m, w] of o.marks || []) (S.marks = S.marks || []).push([+(t0 + L.k[m]).toFixed(3), w, n + ' ' + m]); let ai = 0; const A = o.arrows || [];
        while (X.clock < t0 + Math.max(L.d, o.hold || 0) && !halt()) { if (ai < A.length && X.clock - t0 > L.k[A[ai][0]] - .12) { G.arrow(A[ai][1], .75); ai++; } yield .02; } st.fast = false; } }
    if (S.chat) yield* answer(); st.again = false;
  }
  const LEGS = ['knees', 'hips'];
  const DROP = k => curve([[0, 1], [k.drop - .2, 1], [k.drop, 0], [k.drop + .34, .14], [k.up - .62, .9], [k.up - .5, .9], [k.up - .2, 0], [k.up, 1], [k.up + .4, .84]]);        // tall, DOWN on "drop", tall again, a breath, UP on "up"
  const BEND = k => curve([[0, 1], [k.bend - .05, 1], [k.bend + .4, 0], [k.stand, 0], [k.up - .3, .3], [k.up, 1], [k.up + .4, .84]]);   // down on "bend", rises through "stand tall", on top on "Up!"
  const ONE = k => curve([[0, 1], [k.bend - .05, 1], [k.bend + .3, 0], [k.up - .24, 0], [k.up, 1], [k.up + .4, .84]]);
  function* tryOne() {
    if (along()) { turn('both', 'BEND... AND UP!'); yield* line('g_try', { pad: 0 }); st.env = null; demo(LEGS); const k = Math.ceil(beatNow()) + 4; while (beatNow() < k - .5 && !st.skip) yield .03; demoOff(); turn('me'); S.chat = 0; yield* line('g_on', { pad: 0 }); told0 = true; return; }
    demoOff(); turn('both', 'BEND... AND UP!'); P('show'); Object.assign(st, { task: { parts: ['knees'], mode: 'with' }, taskT: X.clock, n: 0, need: 1, downRun: 0, tGood: X.clock, flags: {}, help: true, empty: 0, seen: [], click: true, from: Math.ceil(beatNow()) + 2 }); const T0 = X.clock; let seen = 0, since = 0, i = 0;
    const got = () => { if (!since) return 0; if (st.n) return X.clock; return risen(since); };
    const show1 = function* (gap) { const k0 = Math.ceil(beatNow() + gap / CT + .95), t0 = X.clock, up = (k0 - beatNow()) * CT; st.env = { t0, f: curve([[0, 1], [up - .8, 1], [up - .42, 0], [up - .24, 0], [up, 1]]), hold0: true }; (S.marks = S.marks || []).push([+(t0 + up).toFixed(3), 'up', 'try one']); demo(LEGS); while (beatNow() < k0 - .15 && !st.skip) yield .02; G.arrow('up'); while (beatNow() < k0 && !st.skip) yield .01; snd('win', .16); };
    yield* line('g_try', { pad: 0 }); since = X.clock;                                                                                       // "Try one with me." and she does it: no more words, the sign says it. Then once with "Bend... and up!", once without
    while (!seen && i < 3 && !st.skip) { const c0 = X.clock;
      if (i % 2) yield* beatLine('g_one', 'up', { parts: LEGS, move: ONE, hold: LN()[twin('g_one') || 'g_one'].k.up + .25, marks: [['up', 'up']], arrows: [['up', 'up']] }); else yield* show1(i ? .6 : 0);
      const t = X.clock; while (X.clock - t < (i % 2 ? .55 : 1.5) && !(seen = got())) yield .03;                                              // his own rise comes a little after hers
      if (!here() && !seen) { st.task = null; const r = yield* placed(false); if (r !== 'ok') { st.task = null; st.help = false; demoOff(); return r; } st.task = { parts: ['knees'], mode: 'with' }; since = X.clock; }
      i++; if (X.clock === c0) yield .05;
    }
    const ok = !!seen; if (ok) { st.n = 1; st.flash = X.clock; snd('win', .45); X.gold = Math.max(X.gold, .5); X.smile = 1; S.first = +(X.clock - 0).toFixed(1); X.fire('start.seen', {}); } log('try one', 'with', ok ? 'done' : 'moved', +(X.clock - T0).toFixed(1), ok ? 1 : 0, ''); yield ok ? .3 : .05;
    st.task = null; st.help = false; st.skip = st.again = false; demoOff(); turn('me'); S.chat = 0; yield* line(ok ? 'g_that' : 'g_on', { pad: 0 }); S.chat = 0; told0 = true;
  }
  function* begin_() {
    wrap(); told0 = false; S.stay = false; S.marks = []; S.first = 0; ui.hidden = true; st.click = false; X.shot = 'ask'; [X.nX, X.nZ] = X.HALF ? W.novaHalf || [0, 0] : [0, -.9]; $('you').classList.add('ubig'); turn(''); P('ask'); go(X.mover('wave'), .35); X.smile = 1;
    yield* G.hello({ ...T3(), line: (n, until) => line(n, { until, on: (t, k) => { if (n === X.CFG.start.today && !S.g && t > (k.watch || 9) - .55) { S.g = 1; X.shot = shotOf('teach'); go(novaPose, .5); } } }) }); S.g = 0; S.chat = 0; st.skip = st.again = false; X.shot = shotOf('teach'); go(novaPose, .4); P('show'); turn('me');
    X.play(); snd('win', .22); restartBeat(); st.calib = true; const b0 = Math.ceil(beatNow() + .3); demo('all'); while (beatNow() < b0 + 7.55 && !st.skip && !S.chat) yield .03; st.calib = false; calibrate(); X.halt(); restartBeat(); demoOff(); st.click = true; if (S.chat) yield* answer(); st.skip = st.again = false; S.chat = 0;
    const brief = () => S.toMusic || !!(window.LIVE && window.LIVE.brief); /* he said "less talking" or "I know it": straight to the try */ if (!brief()) yield* beatLine('g_most', 'up', { parts: LEGS, move: DROP, hold: 0, marks: [['drop', 'down'], ['up', 'up']], arrows: [['drop', 'down'], ['up', 'up']] }); st.skip = st.again = false;
    demoOff(); const r = yield* placed(false); S.placed = true; if (r === 'desk') { if (!S.stay) { yield* line('u_sTop'); st.env = null; demo(['ribs', 'shoulders']); const k = Math.ceil(beatNow()) + 4; while (beatNow() < k - .5 && !st.skip) yield .03; demoOff(); /* four counts to look at, no words */ } return; }
    if (r === 'along') { yield .4; while (X.talking) yield .05; }
    turn('me'); P('show'); if (r !== 'along' && !brief()) yield* beatLine('g_bend', 'up', { parts: LEGS, move: BEND, hold: 0, marks: [['bend', 'bend'], ['up', 'up']], arrows: [['up', 'up']] }); if (st.skip) { st.skip = false; demoOff(); return; }
    if (!S.toMusic) yield* tryOne(); demoOff(); S.chat = 0; st.skip = st.again = false;
  }

  const STEPS = [
    { id: 'knees', parts: ['knees'], open: 'g_k', say: 's_you', praise: 'g_kP' }, { id: 'hips', parts: ['hips'], open: 'g_h', say: 's_you2', praise: 'g_hP' }, { id: 'ribs', parts: ['ribs'], open: 'g_c', say: 's_you3', praise: 'g_cP' },
    { id: 'shoulders', parts: ['shoulders'], open: 'g_s', say: 's_go', enough: 1 }, { id: 'head', parts: ['head'], open: 'g_d', say: 's_you2', enough: 1 }, { id: 'two', do: two }, { id: 'all', do: all }, { id: 'dance', do: dance, counts: 32 }];
  /* [n27, 30 Dec 2026] the short lesson with music from the first part (page key "iso", tools/n3d/SCRIPT-isolation-v2.md) */
  const SHOT = { knees: 'isoKnees', hips: 'isoHips', ribs: 'isoChest', shoulders: 'isoTop', head: 'isoHead', all: 'teach' }, iso = X.CFG.iso && new URLSearchParams(location.search).get('lesson') !== '1' ? makeIsoUp(K, { S, line, say, turn, join, finish: () => finish(), placed: m => placed(m), T3, shotOf, starter: () => (G = X.CFG.start && X.starter || null), shot: p => { const n = SHOT[p.id], L = X.CFG[X.HALF && X.HALF.on ? innerWidth > innerHeight ? 'shotsWide' : 'shotsSplit' : 'shots'] || {}; return L[n] ? n : shotOf('teach'); } }) : null;
  function* run() {
    if (iso) { wrap(); S.up = S.clicks = S.hails = 0; S.said = []; cnt = 0; yield* iso.lesson(); return; }
    S.toMusic = false; S.up = S.clicks = S.hails = 0; S.said = []; cnt = 0; st.noDots = false; G = X.CFG.start && X.starter || null; if (X.CFG.start && !G) red('(the start add-on is not in "mods")'); S.placed = !G; if (G) yield* begin_(); else yield* intro();
    for (let i = 0; i < STEPS.length; i++) { const o = { ...STEPS[i], i, told: !i && told0 };
      if (S.toMusic && o.id !== 'dance') { log(o.id, 'skip', 'to the music', 0, 0, ''); continue; }
      if (st.movedRow >= 3 && o.id !== 'dance') { log(o.id, 'skip', 'moved', 0, 0, ''); continue; }
      if (st.desk && (o.id === 'all' || o.parts && o.parts.every(p => p === 'knees' || p === 'hips'))) { log(o.id, 'skip', 'desk', 0, 0, ''); continue; }
      X.fire('step', { id: o.id, i, of: STEPS.length }); if (o.do) yield* o.do(o); else yield* lesson({ ...o, line: opening(o.parts[0], o.open) }); }
    yield* finish();
  }
  return { run, tick: iso ? () => { dotsNow(); iso.tick(); } : dotsNow, iso, sits: () => !!S.sit, deskOk: () => !X.CFG.start || S.stay || wide(), own: w => !!X.CFG.start && (!S.placed || !st.jam && (w === 'close' || w === 'nobody' || w === 'desk')), reset() { if (iso) iso.reset(); S.sit = false; S.want = ''; S.stay = false; S.placed = !G; turn(''); S.wordsAt = null; cnt_.hidden = true; dk = ''; dots.hidden = true; Object.assign(st, { env: null, calm: false, fast: false, asking: '', noDots: false, point: -9 }); S.chat = 0; } };
}
