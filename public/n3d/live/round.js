/* THE CLEAR ROUND (29 Dec 2026, lane n16). First used by the Wave (wave.js, page key "wave": {"round": {...}}); written so that another game can use it too.
   Why: the first real player (29 Dec) did not know who starts, how many times, and what comes last. "You start or me start? Who starts?"
   One round is always the same:  1. one line: what, how many, who first   2. MY TURN: she does it n times, 1 2 3, his half is dark   3. YOUR TURN: his half lights up, hers goes dark,
   n empty rings fill with every real move   4. one true reaction, said together with the next line.
   What is in here: the turn sign (one sign, it jumps to the side whose turn it is), the count rings, the dark half, the small map of the parts, `tell` (a teaching line that can not get lost:
   her live voice, else the recorded line), the words he says (`read`) and what they do (`act`: the same as the buttons), and the round itself (`play`).
   A game gives: play({ id, n, line, again, prep(), mine(k, top), yours(), count(), counted(c), busy(), watch(), enough, waits }).
   Truth: a ring fills only when the game's own judge counted a move. Moves he makes in her turn are never counted, and nothing is said about them.
   Events: turnsign {who, n, k, id} · intent {intent, by, text} · lead {n, how, wait}.   Handle for tests: window.ROUND. */
import { leaving } from './meaning.js';
const CSS = `
#rdim{position:fixed;pointer-events:none;z-index:1;background:#150d2e;opacity:0;transition:opacity .3s}
#rdim[data-w=me]{left:var(--hx,0);top:var(--hy,50vh);width:var(--hw,100vw);height:var(--hh,50vh);opacity:.6}
#rdim[data-w=you]{left:0;top:0;width:var(--nw,100vw);height:var(--nh,50vh);opacity:.27}#rdim[data-b="1"]{opacity:0!important}
body.rnd #say,body.rnd #bcap{z-index:3}
#rt{position:fixed;z-index:4;display:flex;align-items:center;justify-content:center;gap:clamp(8px,2.6vw,16px);height:46px;border-radius:999px;pointer-events:none;font-weight:800;white-space:nowrap;box-shadow:0 4px 0 #150d2e66}
#rt[hidden]{display:none}
#rt[data-w=me]{left:8px;width:calc(var(--nw,100vw) - 72px);top:calc(var(--nh,50vh) - 54px);background:#34205f;color:#fff;border:3px solid #fff;font-size:clamp(19px,5.6vw,25px)}
#rt[data-w=you]{left:calc(var(--hx,0px) + 8px);width:calc(var(--hw,100vw) - 16px);top:calc(var(--hy,50vh) + 8px);height:52px;background:#ffd23f;color:#34205f;border:3px solid #34205f;font-size:clamp(22px,6.8vw,30px)}
#rt span{display:flex;gap:7px}#rt i{font-style:normal;box-sizing:border-box;width:32px;height:32px;line-height:27px;border-radius:50%;border:3px solid #ffffffb0;text-align:center;font-size:19px;color:transparent}
#rt[data-w=me] i.on{background:#ffd23f;border-color:#ffd23f;color:#34205f}#rt[data-w=you] i{width:36px;height:36px;line-height:31px;border-color:#34205f;background:#fff6d8}#rt[data-w=you] i.on{background:#19a35b;border-color:#fff;color:#fff}
#rt.long{font-size:clamp(17px,4.9vw,24px)}
#rmap{position:fixed;left:calc(var(--hx,0px) + 8px);bottom:9px;max-width:calc(var(--hw,100vw) - 160px);display:flex;align-items:center;gap:4px;pointer-events:none;z-index:3;background:#150d2eb0;border-radius:999px;padding:5px 9px;height:28px;color:#fff;font:800 13px/1 inherit;font-family:inherit}
#rmap[hidden]{display:none}#rmap i{font-style:normal;flex:none;width:9px;height:9px;border-radius:50%;background:#ffffff59}#rmap i.was{background:#5dff9a}#rmap i.now{width:auto;height:18px;border-radius:9px;background:#ffd23f;color:#34205f;padding:0 8px;line-height:18px;font-size:13px}#rmap i.end{background:none;width:auto;height:auto;font-size:12px;opacity:.9}#rmap i.end.now{background:#ffd23f;opacity:1}
#rok{position:fixed;left:calc(var(--hx,0px) + var(--hw,100vw)/2);transform:translateX(-50%);bottom:calc(var(--lb,48px) + 6px);z-index:6;max-width:calc(var(--hw,100vw) - 2*clamp(48px,min(14vw,9vh),76px) - 30px);background:#19804a;color:#fff;font-weight:800;font-size:clamp(15px,4.3vw,20px);line-height:1.15;padding:8px 14px;border-radius:16px;text-align:center;pointer-events:none;opacity:0;transition:opacity .15s}
body.ryou #lnote{visibility:hidden}/* the note about the microphone stands where the YOUR TURN sign is: it waits */
body.rnd #wcin,body.rnd #wct,body.rnd #cseam,body.rnd #cr{display:none!important}
body.rnd #ui button.lit,body.rnd #wb button.lit{background:#5dff9a!important;transform:scale(1.14);box-shadow:0 0 0 5px #fff}
@media (min-aspect-ratio:1/1){#rt[data-w=me]{width:min(calc(var(--nw) - 90px),460px);left:calc(var(--nw)/2);transform:translateX(-50%)}#rt[data-w=you]{width:min(calc(var(--hw) - 16px),520px);left:calc(var(--hx) + var(--hw)/2);transform:translateX(-50%)}}
@media (max-aspect-ratio:1/1) and (max-height:680px){#rt[data-w=you]{height:44px;font-size:21px}#rt[data-w=you] i{width:30px;height:30px;line-height:25px;font-size:17px}#rt[data-w=me]{height:40px;top:calc(var(--nh,50vh) - 46px);font-size:18px}#rt[data-w=me] i{width:27px;height:27px;line-height:22px;font-size:16px}}
@media (prefers-reduced-motion:no-preference){#rt.pop{animation:rtpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes rtpop{0%{scale:.6}60%{scale:1.08}100%{scale:1}}#rt i.new{animation:rtdot .4s cubic-bezier(.2,1.8,.4,1)}@keyframes rtdot{0%{scale:.4}60%{scale:1.45}100%{scale:1}}}`;

/* ---------- what he says. One list for spoken and typed words. Order matters: a question about turns before "start", "slower again" = slower ---------- */
const few = (t, n) => t.trim().split(/\s+/).length <= n;
export function readWords(text, picking) {
  const t = String(text || '').toLowerCase().replace(/[’`]/g, "'").trim(); if (!/\p{L}/u.test(t)) return '';
  const q = /\?/.test(t) || /^(what|who|whose|where|when|why|how|which|is|are|do|does|can|could|should)\b/.test(t);
  if (picking) { const nt = /\bnot (?:the |my )?(left|right)\b/.exec(t), s0 = t.replace(/\bnot (?:the |my )?(?:left|right)\b/g, ' '); if (nt && !/\b(left|right)\b/.test(s0)) return nt[1] === 'left' ? 'right' : 'left'; const s = s0.replace(/\b(all ?right|that'?s right|right now|right\?)/g, ' '), L = Math.max(s.lastIndexOf('left'), s.lastIndexOf('this side'), s.lastIndexOf('this one'), s.lastIndexOf('שמאל')), R = Math.max(s.lastIndexOf('right'), s.lastIndexOf('that side'), s.lastIndexOf('that one'), s.lastIndexOf('ימין')); if (L !== R) return L > R ? 'left' : 'right'; }
  if (/\bwho('s|s| is|se)?\b.*\b(turn|start|starts|first|goes|go|last)\b|\b(you|me|i) start\b.*\b(or|you|me|i)\b|\bis it (my|your) turn|\b(my|your) turn\s*\?|תור מי|מי מתחיל/.test(t)) return 'whose';
  if (/\b(can'?t|cannot|can not|don'?t|do not|not) see (you|your|nova|anything|it)\b|\bwhere are you\b|לא רואה/.test(t)) return 'see';
  if (/\bdon'?t stop\b/.test(t)) return ''; if (leaving(t)) return 'tired';   /* [n19] */
  if (/\b(slow|slower|slowly|slow down|too fast)\b|לאט|מהר מדי/.test(t)) return 'slow';
  if (/\b(again|repeat|one more time|once more)\b|שוב|עוד פעם/.test(t)) return 'again';
  if (!q && few(t, 5) && /\b(skip|next|pass)\b|הבא|דלג/.test(t)) return 'skip';
  if (/\bwhat (do|should|am|are|now|did)\b|\bwhat'?s (wrong|next|this|that)|\bhow (do|does|to|can|should)\b|\bdon'?t (get|understand|know)\b|\bconfus|\bhelp\b|\bshow me\b|מה עושים|מה לעשות|לא הבנתי|איך/.test(t)) return 'help';
  if (few(t, 7) && /\b(i'?m|i am|am) ready\b|^ready\b|\blet me (try|do|go)\b|\bmy turn\b|\bi go\b|מוכן|מוכנה/.test(t)) return 'ready';
  return q ? 'ask' : ''; }
export const LABEL = { left: 'LEFT', right: 'RIGHT', again: 'AGAIN', slow: 'SLOWER', skip: 'NEXT', ready: "I'M READY", help: 'WHAT DO I DO?', whose: 'WHOSE TURN?', see: 'WHERE IS NOVA?', tired: 'STOP', ask: '' };
const ASKING = { help: 1, whose: 1, see: 1, ask: 1 };

export function makeRound(X, C = {}) {
  const O = Object.assign({ twice: 2.5 /* [CLI-FILL] s: the same wish by voice and by finger inside this time is one wish */, answer: 8 /* s: how long a round waits for her live answer */, slowBy: 1.35, slowMax: 1.85, waits: [9, 7], patience: 5 }, C);
  const R = window.ROUND = { who: '', n: 0, k: 0, part: '', slow: 1, skip: false, restart: '', ready: false, asking: null, pend: [], leads: [], log: [], on: false, pick: null, bright: false /* true = nothing is made dark (the pick; the catch, where he himself stands in her room as the animal) */, say: X.say, labels: [], at: -1 };
  const note = (...a) => { R.log.push([+X.clock.toFixed(2), ...a]); if (R.log.length > 400) R.log.shift(); };
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const el = (id, html = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = html; document.body.append(e); return e; };
  const dim = el('rdim'), tab = el('rt', '<b></b><span></span>'), map = el('rmap'), ok = el('rok'); tab.hidden = map.hidden = true; tab.setAttribute('role', 'status'); map.setAttribute('aria-hidden', 'true');
  const V = () => X.voice && X.voice.live ? X.voice : null;   /* her live voice, when it is really there (brain.js) */

  /* ---------- the sign. who = 'me' | 'you' | '' ; n rings, k of them full; text = other words on the sign (catch the wave) ---------- */
  let key = ''; R.sign = (who, n = 0, k = 0, text = '') => { const nk = who + n + text, k0 = R.k, w0 = R.who; Object.assign(R, { who, n, k }); if (who !== w0 || nk !== key) { key = nk; tab.hidden = !who; if (who) { tab.dataset.w = who; tab.classList.toggle('long', !!text && text.length > 12); tab.firstChild.textContent = text || (who === 'me' ? 'MY TURN' : 'YOUR TURN'); tab.lastChild.innerHTML = Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join(''); if (who !== w0) { tab.classList.remove('pop'); void tab.offsetWidth; tab.classList.add('pop'); } } dim.dataset.w = who; document.body.classList.toggle('ryou', who === 'you'); dim.dataset.b = R.bright ? '1' : '0'; tab.dataset.t = tab.firstChild.textContent; if (who !== w0) { note('sign', who || 'none', R.part); X.fire('turnsign', { who, n, k, id: R.part }); } }
    [...tab.lastChild.children].forEach((e, i) => { e.className = i < k ? (i === k - 1 && k > k0 ? 'on new' : 'on') : ''; }); };
  /* another word on the same sign for a moment (ALMOST!): never a second sign */
  let flashT = 0; R.flash = t => { if (!R.who) return; tab.firstChild.textContent = t; flashT = X.clock + .9; };
  R.map = (labels, at) => { if (labels) R.labels = labels; if (at === R.at && !labels) return; R.at = at; map.hidden = at < 0 || !R.labels.length; map.innerHTML = R.labels.map((t, i) => { const last = i === R.labels.length - 1; return `<i class="${i < at ? 'was' : i === at ? 'now' : ''}${last ? ' end' : ''}">${i === at ? t : last ? '🏁' : ''}</i>`; }).join(''); };
  let okT = 0; const showOk = t => { ok.textContent = t; ok.style.opacity = t ? 1 : 0; okT = X.clock + 1.8; };

  /* ---------- a teaching line that can not get lost. Live: her own voice says it (the brain waits for the right moment and tells us how it went). Not said in time, or no live voice: the recorded line. ---------- */
  const stop = () => R.skip || !!R.restart || R.ready; R.stop = stop;
  const T_ = n => X.LINES[n] ? X.LINES[n].t : '';
  function* rest(d, cut = stop) { const t = X.clock; while (X.clock - t < d) { if (cut()) return false; yield .03; } return true; } R.rest = rest;
  R.tell = function* (names, o = {}) { const L = [].concat(names).filter(n => X.LINES[n]), cut = o.cut || stop; if (!L.length || cut()) return; const rec = { n: L.join('+'), at: +X.clock.toFixed(1), how: '' }, t0 = X.clock; R.leads.push(rec);
    const v = V(); let again = 0; while (v && X.voice.live) { const h = v.lead(L.map(T_).join(' '), o); while (!h.how && X.voice.live) { if (cut()) { X.voice.drop(h); rec.how = h.started ? 'live, cut' : 'cut'; return; } if (h.started && rec.wait == null) { rec.wait = +(X.clock - t0).toFixed(1); } yield .04; } if (h.how === 'dropped' && cut()) { rec.how = 'cut'; return; } if (h.how === 'said') { rec.how = 'live'; X.fire('lead', { n: rec.n, how: rec.how, wait: rec.wait }); return; }
      /* he spoke over it: his words first, her answer, and then the line once more when he had not heard most of it */
      if (h.how === 'cut off') { rec.how = 'live, he spoke'; const t1 = X.clock; while (X.voice.live && X.clock - t1 < 3.5 && !R.asking && !cut()) yield .04; if (cut()) return; if (R.asking) yield* R.answer(); if (cut() || h.part > .7 || again++) return; continue; }
      X.voice.drop(h); rec.why = h.why || 'no connection'; break; }
    rec.how = v ? 'recorded in live' : 'recorded'; X.fire('lead', { n: rec.n, how: rec.how }); for (const n of L) { const d = X.voice && X.voice.rec ? X.voice.rec(() => R.say(n), T_(n)) : R.say(n); if (!(yield* rest(d + .08, cut))) { X.shh(); if (X.voice && X.voice.recEnd) X.voice.recEnd(); return; } } };
  /* a small word in between (a nudge): never waited for */
  R.hint = n => { if (!n) return; const v = V(); v ? v.lead(T_(n), { soft: 1 }) : R.say(n, 0); };

  /* ---------- a wish, by voice, by typing or by a button: it does the same thing at once, only one time ---------- */
  let last = ['', -9]; const TOLD = { again: 'this part starts again from its beginning', slow: 'this part starts again from its beginning, slower', skip: 'the game goes on to the next part', ready: 'it is the child\'s turn now', left: 'the left arm is chosen', right: 'the right arm is chosen', tired: 'the game stops now' };
  R.act = (intent, by = 'button', text = '') => { if (!R.on || !LABEL.hasOwnProperty(intent)) return false; const c = X.clock; if (intent === last[0] && c - last[1] < O.twice) { note('twice', intent, by); return 'twice'; }
    if ((intent === 'left' || intent === 'right') && !R.pick) return false; if (intent === 'ready' && (R.who !== 'me' || R.pick)) { if (by === 'button') return 'late'; return false; }
    if (intent === 'tired' && !V()) return false;   /* recorded voice: the page's own way (her stop line, then back to the games) */
    last = [intent, c]; note('act', intent, by, text); X.fire('intent', { intent, by, text }); const v = V(), spoken = by !== 'button';
    if (v && TOLD[intent]) v.note(spoken ? `The child said it, and the page did it: ${TOLD[intent]}.` : `The child tapped the button "${LABEL[intent]}". The page did it: ${TOLD[intent]}.`);
    if (spoken && v && LABEL[intent]) showOk('✓ ' + LABEL[intent]); if (R.lit) R.lit(intent);
    if (v && !spoken && !ASKING[intent]) v.cut('button'); else if (!v) X.shh();
    if (v && (spoken || ASKING[intent])) R.asking = { t: c, lines: v.lines, kind: intent };        /* she answers him first; the round waits for that */
    if (intent === 'left' || intent === 'right') { R.pick(intent === 'right' ? 1 : 0); return true; }
    if (intent === 'slow') R.slow = Math.min(O.slowMax, R.slow * O.slowBy);
    if (intent === 'skip') R.skip = true; else if (intent === 'ready') R.ready = true; else if (intent === 'tired') { if (R.leave) R.leave(!!v); } else if (!R.pick) R.restart = intent;
    if (R.onAct) R.onAct(intent); return true; };
  R.read = text => { const i = R.on ? readWords(text, !!R.pick) : ''; return i && i !== 'ask' ? { intent: i, label: LABEL[i] || '' } : null; };
  /* live voice: his words come from the service; the page reads them itself */
  /* [n20] "Right." said while she still explains: it was thrown away and he had to say it three times. It is kept until she asks */
  X.on('heard', d => { if (d && d.final && d.text && R.on && !R.pick) { const i = readWords(d.text, true); if (i === 'left' || i === 'right') R.early = { i, t: X.clock }; } });
  X.on('heard', d => { if (!d || !d.final || !d.text || !V() || !R.on) return; const i = readWords(d.text, !!R.pick); if (i) R.act(i, 'voice', d.text); else R.asking = R.asking || (R.who === 'me' ? { t: X.clock, lines: X.voice.lines, kind: 'talk' } : null); });
  R.told = {}; X.on('say', d => { if (d && d.n) R.told[d.n] = (R.told[d.n] || 0) + 1; });
  X.on('resume', () => { if (R.on) R.restart = 'again'; });
  /* she answers him: wait until that line is over (live), or say the recorded answer */
  R.answer = function* () { const a = R.asking, why = R.restart; R.asking = null; if (a && V()) { const v = V(); while (X.voice.live && X.clock - a.t < O.answer && !(v.lines > a.lines && !v.talking)) yield .05; return v.lines > a.lines; }
    if (!V() && ASKING[why]) { R.restart = ''; yield* R.tell(why === 'see' ? 'r_see' : why === 'whose' ? (R.was === 'you' ? 'r_whoYou' : 'r_whoMe') : 'r_help'); return true; } return false; };

  /* ---------- the round ---------- */
  R.play = function* (o) { R.part = o.id; R.bright = false; R.skip = R.ready = false; R.restart = ''; R.was = ''; const T0 = X.clock, W_ = o.waits || O.waits; let pass = 0, done = false, moved = false, c = 0, first = true, best = 0;
    for (; ;) { if (o.ready) yield* o.ready(); if (R.skip) break;
      /* 1. one line: what, how many, who first (after a question of his: her answer, then the round from its beginning) */
      const why = R.restart; R.sign('me', o.n, 0); o.prep(pass, why); const answered = R.asking || why ? yield* R.answer() : false; if (R.skip) break; if (R.restart && R.restart !== why) continue; R.restart = ''; R.ready = false;
      if (first) { const p = R.pend.splice(0); yield* R.tell(p.concat(o.line)); first = !!R.restart; } else if (!answered) yield* R.tell(why === 'slow' ? 'r_slow' : !why && o.again && (R.told.r_again || 0) > 1 ? [o.again[pass % o.again.length]] : 'r_again');
      if (R.skip) break; if (R.restart) continue;
      /* 2. MY TURN */
      if (V()) V().note(`Now it is YOUR turn, Nova: you show the ${o.what || o.id}${o.n > 1 ? ', ' + o.n + ' times' : ', one time'}. The child watches. After that it is the child's turn.`);
      for (let k = 1; k <= o.n && !stop(); k++) { for (const y of o.mine(k, () => { R.sign('me', o.n, k); if (o.voice !== false && !V() && !X.talking) R.say('r_' + k, 0); })) { yield y; if (stop()) break; } }
      if (o.rest) o.rest(); if (R.skip) break; if (R.restart) { R.was = 'me'; continue; }
      /* 3. YOUR TURN */
      R.ready = false; yield* rest(.25); R.sign('you', o.n, 0); X.snd('win', .3); o.yours(pass); if (V()) V().note(`Now it is the CHILD's turn: the ${o.what || o.id}${o.n > 1 ? ', ' + o.n + ' times' : ', one time'}. You watch.`); else { const L = pass ? ['r_youC', 'u_alone3', 'r_youB'] : o.n === 3 ? ['r_you'] : ['r_youC', 'r_youB'], n = L.filter(n => X.LINES[n]).sort((a, b) => (R.told[a] || 0) - (R.told[b] || 0) || (a === R.lastY) - (b === R.lastY))[0]; if (n && (R.told[n] || 0) < 3) { R.lastY = n; R.say(n, 1); } }
      let end = X.clock, t0 = X.clock /* his last counted move, or the start of his turn */, tryT = X.clock, said = false, over = false; c = 0; const lim = W_[Math.min(pass, W_.length - 1)];
      while (!R.skip && !R.restart && !over) { const w = o.watch ? yield* o.watch() : ''; if (w === 'restart') { R.restart = 'again'; break; } if (w) end = X.clock;
        const n = Math.min(o.n, o.count()); if (n > c) { c = n; end = t0 = X.clock; R.sign('you', o.n, c); if (o.counted) o.counted(c); } if (c >= o.n) { done = true; break; }
        if (o.busy && o.busy() && X.clock - t0 < lim + O.patience) end = Math.max(end, X.clock - lim + 3.2);       /* never over a try */
        if (R.asking) { const a = R.asking, v = V(); if (!v || v.lines > a.lines && !v.talking || X.clock - a.t > O.answer) R.asking = null; end = X.clock; }   /* he only told her something: his turn goes on */
        if (o.busy && o.busy()) tryT = X.clock; if (!said && X.clock - end > lim * .55 && (X.clock - tryT > 3 || X.clock - t0 > lim) && !X.talking && !(V() && V().talking)) { said = true; R.hint(o.hint ? o.hint(c) : c ? 'w_rush' : 'r_youB'); }
        if (X.clock - end > lim) over = true; yield .02; }
      best = Math.max(best, c); if (done || R.skip) break; if (R.restart) { R.was = 'you'; continue; }
      if (c >= (typeof o.enough === 'function' ? o.enough() : o.enough || 1)) { done = true; break; } if (++pass >= (o.shows || 2)) { moved = true; break; } }
    const s = R.skip; R.skip = R.ready = false; R.restart = ''; R.sign('', 0, 0); note('end', o.id, done ? 'done' : moved ? 'moveon' : 'next', c); if (o.close) o.close();
    if (!done) R.pend = ['r_next']; return { ok: done, c, best, how: done ? 'done' : moved ? 'moveon' : 'next', skip: s, secs: +(X.clock - T0).toFixed(1), shows: pass + 1 }; };

  /* the phone's screen must not go to sleep in the middle of a dance (nobody touches it): a sleeping screen hides the page and cuts her live voice */
  let lock = null; const wake = async () => { try { if (R.on && !document.hidden && navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); note('screen stays on'); } } catch (e) { lock = null; } };
  document.addEventListener('visibilitychange', wake); X.on('start', () => { if (R.on) wake(); }); X.on('done', () => { R.on = false; R.sign('', 0, 0); R.map(null, -1); showOk(''); if (lock) lock.release().catch(() => { }); });
  R.reset = () => { Object.assign(R, { slow: 1, skip: false, restart: '', ready: false, asking: null, pend: [], leads: [], log: [], told: {}, on: true, pick: null, early: null, bright: false, was: '', part: '' }); last = ['', -9]; R.at = -2; R.sign('', 0, 0); document.body.classList.add('rnd'); };
  R.tick = () => { if (flashT && X.clock > flashT) { flashT = 0; if (tab.dataset.t) tab.firstChild.textContent = tab.dataset.t; } if (okT && X.clock > okT) { okT = 0; ok.style.opacity = 0; } };
  return R; }
