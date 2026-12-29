/* LIVE (29 Dec 2026, lane n19). The owner, after his test: "she is monologuing... if the user interacts with her she may finish her sentence, but then she must stop and respond like a human."
   This file guards the feeling that somebody is there. The method: .claude/skills/live/SKILL.md (repo) ; numbers and sources there.
   Page json: "mods": [..., "chat", "listen", "start", "live", "log", "brain"]  and  "live": { about: 'v_up', turn: 's_you', finish, open, ... }  (all optional).

   ONE ROAD for both voices:
     1 HEAR    his words arrive while she talks (or while she is quiet). "Yeah", "ok", "wow" = he follows: she goes on.
     2 YIELD   a line with less than `finish` s left is finished; else she stops at the next breath (at most `breath` s), else within a word. "Wait", "stop", "Nova" = now.
     3 HOLD    the whole game stands still: script, clicks, judge (API.hold). She turns to him and listens as long as he talks. She never starts a line while he talks.
     4 ANSWER  live voice: her brain answers by itself. Recorded voice: the line that fits what he said (BANK), else an honest small one. Never "try a button".
     5 OPEN    `open` s of quiet: he may go on; then back to 3.
     6 RESUME  "Okay, so..." and the line again from the sentence he cut, not from the start. The game goes on from exactly that word, so her moves and the clicks still fit.
               The same line cut twice: only its last sentence. Three times: it is left out.
     7 INVITE  she has talked `long` s and nothing came from him: "Ready?" at the end of the line, and `give` s that belong to him. A lesson is never a speech.
   Never held: music on, a freeze, the end screen. There she answers over the quieter music and the game runs on.
   FALLBACK: no live voice (limit, no net) = recorded voice, and she still listens. Nothing heard = the script. False alarm = she goes on as if nothing happened.
   GUARD: LIVE.report() = how often he spoke over her, how fast she stopped, how fast she answered, what got no answer, the longest time she talked with nothing from him. Events: live {k, ...}. Debug: window.LIVE. */
const DEF = {
  finish: 1.2,    /* s left in the whole line: she finishes it. Interruption study with a robot (Cao et al., RSS 2025): under 2 s left = finish, 13 of 13 good; 1.2 here because her lines are 1 to 4 s long [CLI-FILL] */
  breath: .9,     /* [CLI-FILL] s to the next pause in her line that she may still go to */
  word: .32,      /* [CLI-FILL] s to the next closed mouth: she does not stop inside a word */
  think: .22,     /* people answer after about .2 s (Levinson) */
  open: .75,      /* [CLI-FILL] s of quiet after her answer in which he may go on */
  lost: 2.6,      /* [CLI-FILL] s without a new word and without a finished phrase: it was nothing, or it got lost */
  wait: 7,        /* s for the live brain to begin its answer, then the game goes on */
  onset: .55,     /* [CLI-FILL] s of his voice over a page file before she stops, live voice (his words come later) */
  shall: 8,       /* s she waits after "Shall we go on?" */
  long: 5.2,      /* [CLI-FILL] s of her talk with nothing from him, then she asks "Ready?" at the end of the line and gives him the turn */
  give: 1.7,      /* [CLI-FILL] s she waits for his word after "Ready?"; quiet = go on */
  mono: 8,        /* s she may talk with nothing from him (owner's order of 29 Dec) */
  duck: .4, count: [], /* lines that count a move she shows: that is dancing, not talk; no "Ready?" after them, his turn comes next */ about: 'v_groove', turn: '', bridge: ['v_so', 'v_so2'], ask: ['v_q1', 'v_q2', 'v_q3'] };
const FOLLOW = /^(?:(?:yeah|yea|yep|yes|yup|ok|okay|uh|huh|uh-huh|mm|mmm|mhm|hm|hmm|right|wow|whoa|cool|nice|great|sure|aha|ah|oh|ooh|haha|ha|lol|good|alright|all|got|it|i|see|so|really|awesome|amazing)[\s,.!-]*){1,3}$/i;
const NOW = /^(?:(?:hey|hi|yo|oh|no|please)\W+)?(?:wait|stop|hold on|nova|excuse me|hey|hello|sorry|one (?:second|sec|moment)|listen)\b/i;
/* what he said -> her recorded line. Order matters. act: 'brief' = the talking part is cut short, 'shall' = she asks whether to go on */
const BANK = [
  ['v_hurt', /\b(hurts?|hurting|pain|ouch|injur\w*|dizzy|my (knee|back|neck|leg|hip)s? (is|are|hurt)\w*)\b/i],
  ['v_less', /\b(too much talk\w*|(you )?talk(ing)? too (much|long)|stop talking|less talk\w*|enough talk\w*|bla+h?|boring|bored|just (start|dance|go|play)|let'?s (just )?(start|dance|play|begin|move|do it)|start (the )?(game|music|dance|dancing|already)|can we (start|dance|play|begin))\b/i, 'brief'],
  ['v_sorry', /\b(let me (talk|speak|finish)|i('?m| am) (talking|speaking)|you('?re| are) not listening|you don'?t (listen|hear|answer)|listen to me|why (don'?t|didn'?t|won'?t) you (answer|listen|stop)|don'?t interrupt)\b/i],
  ['v_stop', /^(?:please |nova |no |just )*(?:stop|pause|quiet|shh+|shut up|be quiet|hold on|stop it)(?: (?:please|nova|now|it|a (?:second|moment|minute)))*$/i, 'shall'],
  ['v_dancer', /\b(i('?m| am) (already )?(a |an )?(professional |real |popping |hip ?hop )?(dancer|popper|dance teacher)|i dance|i teach)\b/i, 'brief'],
  ['v_know', /\b(i (already )?(know|knew) (it|this|that|how|already)|i can (already )?do (it|this|that)|easy|too easy)\b/i, 'brief'],
  ['v_right', /\b((is|was) (this|that|it) (right|ok|okay|good|correct)|like (this|that)\s*\??$|am i (doing|right|good)|did i (do|get)|(this|that) way)\b/i],
  ['v_real', /\bare you (a )?(real|human|person|robot|ai|computer|fake|alive)|\b(you'?re|you are) (a )?(robot|ai|computer|fake)\b/i],
  ['v_age', /\bhow old\b/i], ['v_how', /\bhow('?s| is| are) (you|it going|things|your day)\b|\bhow (are|r) (you|u)\b|\bwhat'?s up\b/i],
  ['v_who', /\bwho are you\b|\bwhat('?s| is) your name\b|\btell me about you/i],
  ['v_see', /\b(can|do|did) you (see|watch) me\b|\bwhere('?s| is) (me|my picture)\b/i], ['k_hi', /\b(can|do|did) you hear me\b|\bare you (there|listening)\b/i],
  ['v_long', /\bhow (long|much (time|longer))\b|\bhow many (minutes|moves|parts)\b/i],
  ['v_whyup', /\bwhy\b.*\bups?\b|\bwhy (not )?(down|drop)\b|^why\b/i], ['v_beat', /\b(what|where)('?s| is| are)?\b.*\b(beat|count|click|boom)s?\b/i],
  ['@about', /\bwhat('?s| is| are| does)?\b.*\b(groove|wave|freeze|energy|game|this|we doing|we do)\b|\bhow (does|do) (it|this|that) work\b|\bwhat do (i|we) do\b|\bwhat now\b|\bexplain\b|\bwhat does\b.*\bmean\b|\bi don'?t (get|understand)\b/i],
  ['v_up', /\b(what|how)\b.*\bup\b|\bgo up\b.*\?/i],
  ['v_hard', /\b(hard|difficult|tricky|i can'?t|cannot|not good at|too fast|scared|shy|nervous|embarrass\w*)\b/i],
  ['v_thanks', /\b(you('?re| are| look) (so |very |really )?(cute|great|cool|funny|nice|beautiful|good|pretty|awesome|amazing|sweet)|i (like|love) you|thank(s| you))\b/i],
  ['v_ready', /\b(i('?m| am) ready|ready|let'?s go|go go|come on)\b/i], ['k_fun', /\b(fun|yay|love (it|this)|like (it|this)|i('?m| am) (happy|good|great|fine|excited))\b/i],
  ['v_yes', /^(?:(?:hey|hi|yo|hello|excuse me|um|uh|wait|sorry|listen|please)\W*)*(?:nova|wait|hey|excuse me|listen|one (?:second|sec|moment)|sorry|hello|hi)\W*$/i],
  ['v_dunno', /\?\s*$|^(what|who|why|how|when|where|which|can|could|do|does|did|is|are|will|would)\b/i] ];
const ASK_YES = /\b(yes|yeah|yep|sure|ok|okay|go|continue|on|again|ready|please|let'?s)\b/i, ASK_NO = /\b(no|nope|leave|quit|bye|done|enough|tired|stop|exit)\b/i;

export async function make(API) {
  const O = Object.assign({}, DEF, API.CFG.live), { on, fire } = API, c = () => API.clock, CH = () => window.CHAT, B_ = () => window.__brain && window.__brain.S ? window.__brain : null;
  const S = { on: true, st: '', at: 0, over: null, ans: null, live: false, brief: false, log: [], mono: 0, monoAt: '', cuts: {}, falses: 0 }; window.LIVE = S;
  let LN = {}, buf = {}, n = 0, last = {}, lastHeard = -9, plan = null, lines0 = 0, cur = null, said = null, run = { a: 0, z: -9, him: -9 };
  const lg = (k, d = {}) => { S.log.push([+c().toFixed(2), k, d]); if (S.log.length > 300) S.log.shift(); fire('live', { k, ...d }); };
  const red = t => { let e = document.getElementById('liverr'); if (!e) { e = document.createElement('div'); e.id = 'liverr'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; document.body.append(e); } e.textContent = t; };
  const VO = new URL('../voice-live/', import.meta.url).href; try { LN = await fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { red('Her answers (voice-live/lines.json) are missing. She can not answer in her recorded voice.'); }
  S.keys = Object.keys(LN); if (CH()) for (const k in LN) CH().TEXT[k] = LN[k].t;
  let loading = null; const load = () => loading || (loading = (async () => { const AC = API.AC; if (!AC || API.FILM) return; await Promise.all(Object.keys(LN).map(k => fetch(VO + k + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => red('Voice file missing: ' + k)))); })());
  const clip = k => LN[k] ? { ...LN[k], buf: buf[k] } : CH() && CH().clip(k);
  const utter = (k, pr = 2) => { const l = clip(k); if (!l) { red('Voice line missing: ' + k); return 0; } const d = API.say(k, pr, { t: l.t, m: l.m, d: l.d, buf: l.buf, by: 'live' }); if (d && CH()) CH().reply ? (CH().said = l.t) : 0; return d; };
  /* may the game stand still now? */
  const START = () => window.START || {}, can = () => !!(API.started && !API.away && !API.frozen && !API.song() && API.part.n !== 'done' && API.part.n !== 'wait' && API.part.n !== 'hold' && !(API.game && API.game.leads && API.voice && API.voice.live));
  const shut = () => API.frozen || !!(CH() && CH().shut && CH().shut());   /* a freeze or its countdown: no word of hers over it */
  /* rests in a line, from its mouth shapes: [start, end] of every closed stretch of .12 s or more */
  const rests = l => { const m = l.m || [], o = []; for (let i = 0; i < m.length; i++) if (m[i][1] === 'X') { const e = i + 1 < m.length ? m[i + 1][0] : l.d; if (e - m[i][0] >= .12) o.push([m[i][0], e]); } return o; };
  const ears = () => S.live || !!(window.LISTEN && LISTEN.on);   /* nobody can answer a question when the microphone is off */
  const isOwn = L => L && L.x && /^(live|chat|sign)$/.test(L.x.by || '');

  /* ---------- 2 yield, 3 hold ---------- */
  function hear(over, urgent, text) { lastHeard = c(); run.him = c(); if (S.st && S.st !== 'yield') { if (S.st === 'open' || S.st === 'give' || S.st === 'ask' || S.st === 'answer' && over && !S.live || S.st === 'bridge') { if (API.talking && !S.live) API.shh(); to('floor'); } return true; }
    if (S.st === 'yield') { if (urgent) plan.at = Math.min(plan.at, c()); return true; } if (!can()) return false;
    const L = API.lineNow(); cur = { t: c(), text, line: L ? L.n : '', over: !!L }; let at = c();
    if (L && !isOwn(L)) { const r = rests(L.l), nx = r.find(q => q[0] >= L.pos - .02), w = (L.l.m || []).find(q => q[0] > L.pos && /[AX]/.test(q[1])); at += urgent ? .02 : L.left <= O.finish ? L.left - .03 : nx && nx[0] - L.pos <= O.breath ? nx[0] - L.pos : w && w[0] - L.pos <= O.word ? w[0] - L.pos : .12; }
    plan = { at, L }; S.st = 'yield'; S.at = c(); if (at <= c() + .03) take(); return true; }
  function take() { const h = API.hold(); S.over = h.line && !isOwn(h.line) && h.line.left > .18 ? h.line : null; if (cur) cur.stop = +(c() - cur.t).toFixed(2); lg('hold', { over: cur && cur.line, stop: cur && cur.stop, left: S.over ? +S.over.left.toFixed(1) : 0 }); if (S.live && B_()) B_().cutFile(); API.go(API.mover('idle'), .3); API.smile = .85; to('floor'); }
  const to = s => { S.st = s; S.at = c(); };

  /* ---------- 4 answer (recorded voice) ---------- */
  const find = t => { const r = BANK.find(x => x[1].test(t) && (O.up || !/^v_(up|whyup|beat)$/.test(x[0])));   /* those three are true in the Up Groove only ("up": true) */ return r ? [r[0] === '@about' ? O.about : r[0], r[2]] : null; };
  const small = () => ['v_ohh', 'v_ohh2'][n++ % 2];
  S.partial = (text, over) => { if (S.live) return false; const t = text.trim(), w = t.split(/\s+/).length, st = START().step; if (!t || FOLLOW.test(t)) return over; const urgent = NOW.test(t); if (over && !urgent && w < 2) return false; if (st === 'name' && !over) return false; if (st === 'name' && CH() && CH().read(t, 'voice').name) return false; return hear(over, urgent, t); };
  /* she has just asked "Shall we go on?" or "Ready?": a yes or a no is his, also when the rest of it are words she used a moment ago (listen.js asks this before it throws a phrase away as her echo) */
  S.expects = t => (S.act === 'shall' || S.asked) && S.st && /\b(yes|yeah|yep|yup|no|nope|okay|ok|sure|ready|not)\b/i.test(t);
  /* gives { key, text } when the talk is hers, null = a command, a name or a pick: the page's own road */
  S.final = (text, o = {}) => { if (S.live || !API.started || API.part.n === 'done' || API.part.n === 'wait') return null; const t = text.trim().replace(/\bdo not\b/gi, "don't").replace(/\bcan ?not\b/gi, "can't"), W = CH(); run.him = c(); if (!t || !W) return null;
    if (S.act === 'shall' && S.st) { if (ASK_NO.test(t) && !/\bgo on\b/i.test(t)) { if (S.rush) { S.act = ''; S.ans = 'v_rush'; } else { S.act = ''; out(); W.input('tired', t, 'voice', { intent: 'tired' }); return { key: 'leave', text: W.said }; } } S.act = ''; S.rush = 0; S.ans = 'v_on'; to('think'); return { key: 'v_on', text: LN.v_on.t }; }
    if (S.asked && S.st) { if (/^(no|nope|not yet|not ready|no wait)\b/i.test(t)) { S.ans = 'v_rush'; S.act = 'shall'; S.rush = 1; S.asked = false; to('think'); return { key: 'v_rush', text: LN.v_rush.t }; } if (FOLLOW.test(t) || /^(i'?m |i am )?ready\b|^let'?s go|^go\b/i.test(t)) { lg('follows', { text: t }); API.smile = 1; done(); return { key: 'follows', text: '' }; } }
    if (FOLLOW.test(t)) { if (S.st === 'floor' || S.st === 'yield') { if (S.st === 'yield') { S.st = ''; plan = null; } else back(false); } else if (!START().step) { lg('follows', { text: t }); API.smile = 1; return { key: 'follows', text: '' }; } return START().step ? null : { key: 'follows', text: '' }; }
    const st = START().step, picking = window.UPS && API.part.n === 'pick'; let f = find(t); if (st === 'name') { const r = W.read(t, 'voice'); if (r.name || r.skip) { drop(); return null; } if (!f || f[0] === 'v_ready') return null; } if (st === 'place' && START().S && 0) return null;
    const r = W.read(t, 'voice'), cmd = r.pick || r.name || r.skip || /^(again|skip|back|slow|left|ready|whose|see)$/.test(r.intent || '') || /^(left|right)$/.test(r.intent || '') && !(f && f[0] === 'v_right') || r.intent === 'tired' && !(f && /^(v_stop|v_less|v_hurt)$/.test(f[0]));
    if (cmd && !(f && /^(v_less|v_sorry|v_hurt|v_stop|v_know|v_dancer|@)/.test(f[0])) || picking && r.pick) { drop(); return null; }
    let k = f ? f[0] : o.weak ? 'v_again' : small(), act = f && f[1]; if (!f && r.intent === 'help') k = O.about; if (last[k] && c() - last[k] < 25 && /^v_(less|know|dancer|how|who|real|age|long|thanks)$/.test(k)) k = small(); last[k] = c();
    if (act === 'brief') { S.brief = true; } if (act === 'shall' && !can()) return null; const words_ = (clip(k) || {}).t || ''; W.lines && W.reply && 0;
    if (!S.st || S.st === 'yield') { if (!S.st && !hear(false, true, t) || S.st === 'yield' && !can()) { const d = API.talking || shut() ? 0 : utter(k, 0); if (d) API.songGain && API.song() && (API.songGain(O.duck, .1), S.unduck = c() + d + .1); else S.late = { k, t: c() }; lg('answer', { key: k, text: t, over: 'music' }); return { key: k, text: words_ }; } }
    S.ans = k; S.act = act || ''; if (S.st === 'yield') plan.then = true; else to('think'); if (cur) cur.text = t; return { key: k, text: words_ }; };
  function drop() { if (S.st && S.st !== 'yield') out(S.over ? S.over.left : 0); S.st = ''; plan = null; if (API.lineNow() && !isOwn(API.lineNow())) API.shh(); }     // a command or a name: the line it cuts off is not said again
  function out(jump = 0) { const was = S.st; API.release(true, jump); S.st = ''; S.over = null; S.ans = null; S.asked = false; cur = null; if (S.pose && was !== 'again') API.go(S.pose, .3); S.pose = null; }

  /* ---------- 6 resume ---------- */
  function back(bridge = true) { const L = S.over; S.ans = null; if (S.act === 'brief' && L) { lg('left out', { n: L.n }); return done(L.left); } S.act = '';
    if (!L) { if (bridge && S.turn === 'you' && O.turn && API.LINES[O.turn] && !S.live) { API.say(O.turn, 2); S.end = c() + API.LINES[O.turn].d; return to('turn'); } return done(); }
    const k = S.cuts[L.n] = (S.cuts[L.n] || 0) + 1; if (k > 2) { lg('left out', { n: L.n }); return done(L.left); }
    const R = rests(L.l), before = R.filter(q => q[1] <= L.pos + .25); S.from = before.length ? before[before.length - 1][1] - .02 : 0; if (k > 1 && R.length > 1) S.from = Math.max(S.from, R[R.length - (R[R.length - 1][1] >= L.l.d - .05 ? 2 : 1)][1] - .02); S.from = Math.max(0, Math.min(S.from, L.pos));
    if (bridge && L.pos > .5) { if (S.live) { S.end = c() + .1; return to('bridge'); } const d = utter(O.bridge[n++ % O.bridge.length]); S.end = c() + d; return to('bridge'); } again(); }
  function again() { const L = S.over, l = L.l, a = S.from, x = { t: l.t, m: l.m.map(q => [q[0] - a, q[1]]).filter((q, i, A) => q[0] >= 0 || (A[i + 1] && A[i + 1][0] > 0)).map(q => [Math.max(0, q[0]), q[1]]), d: l.d - a, buf: API.bufOf(L.n), off: a, file: L.n, by: 'again', show: true }; if (S.pose) API.go(S.pose, .25); lg('again', { n: L.n, from: +a.toFixed(2), at: +L.pos.toFixed(2) }); if (S.live && B_()) B_().file(L.n, x); else API.say(L.n, 2, x); S.end = c() + Math.max(0, L.pos - a); to('again'); if (S.end <= c() + .01) done(); }
  function done(jump) { if (cur) { cur.total = +(c() - cur.t).toFixed(1); lg('goes on', cur); cur = null; } out(jump); }
  on('hold', d => { if (d.on) S.pose = API.held && API.held.f; });
  on('turn', d => { S.turn = d && d.who || ''; }); on('turnsign', d => { S.turn = d && d.who || ''; });
  on('start', () => { S.st = ''; S.brief = false; S.cuts = {}; S.falses = 0; S.mono = 0; S.log.length = 0; run = { a: 0, z: -9, him: -9 }; load(); });
  for (const k of ['pause', 'done']) on(k, () => { if (API.held) API.release(false); S.st = ''; });
  for (const k of ['lift', 'start.seen', 'pick', 'name', 'side']) on(k, () => { run.him = c(); });   /* a move of his is an answer too */
  /* a button in the middle of a talk: the button wins */
  on('chat', d => { if (d && d.by === 'button' && S.st) drop(); });

  /* ---------- live voice: her brain answers; this file only stops and starts the game around it ---------- */
  on('voice', d => { S.live = !!(d && d.on); if (S.st) { if (API.held) out(); S.st = ''; }
    /* no live voice, but the grown-up allowed the microphone: she still listens (the note about the speech service stands first) */
    if (!S.live && d && d.ears && window.LISTEN && LISTEN.can && !LISTEN.on) { if (d.ears === 'told') try { const k = 'nova.listen.v1', o = JSON.parse(sessionStorage.getItem(k) || '{}') || {}; sessionStorage.setItem(k, JSON.stringify({ ...o, told: 1 })); } catch (e) { } const b = document.getElementById('lmic'); if (b) { lg('ears', { why: d.ears }); b.click(); } } });
  on('heard', d => { if (!S.live || !d) return; run.him = c(); if (!d.final) { if (!S.st) S.onset = c(); else if (S.st === 'open') to('floor'); return; }
    const t = String(d.text || '').trim(); if (!t) return; if (FOLLOW.test(t)) { if (S.st === 'floor' || S.st === 'give') { S.short = 2.4; S.words = c(); if (S.st === 'give') to('floor'); } return; }   /* "yeah": her brain may say a word to it; the game goes on after that, or after 2.4 s */ if (START().step === 'name' && !API.lineNow()) return;
    if (!S.st) hear(!!API.lineNow(), NOW.test(t), t); if (cur) cur.text = t; const f = find(t); S.act = f && f[1] === 'brief' ? 'brief' : ''; if (S.act) S.brief = true; S.words = c(); lines0 = B_() ? B_().S.lines : 0; });
  on('bargein', d => { if (!S.live) return; const s = said && c() - said.t < 14 ? said : null; if (s) { const x = d.shown || '', cut = Math.max(x.lastIndexOf('. '), x.lastIndexOf('! '), x.lastIndexOf('? ')); S.rest = s.text.length - x.length > 6 ? s.text.slice(cut > 0 && cut < s.text.length - 4 ? cut + 2 : 0) : ''; said = null; } if (!S.st) hear(true, true, ''); });
  on('say', d => { if (S.live && d && !d.by && !/^l_/.test(d.n)) said = { t: c(), text: d.t || '' }; });
  function liveStep() { const b = B_(), t = c(); if (!b) return; const file = API.lineNow();
    if (!S.st) { if (S.onset && t - S.onset < 3) { if (b.kid) { if (file) { API.duck(.35); if (t - S.onset > O.onset && S.falses < 2) hear(true, false, ''); } else if (can() && t - S.onset > .15 && START().step !== 'name') hear(false, false, ''); } else if (t - S.onset > .5) { S.onset = 0; API.duck(1); } } if (API.song()) { const k = b.kid || b.line ? O.duck : 1; if (k !== S.sg) { S.sg = k; API.songGain(k, .15); } } return; }
    if (S.st === 'give' && b.kid) to('floor'); if (S.st === 'floor') { if (b.kid) S.at = t; if (S.words && t - S.words < 6) { S.words = 0; to('wait'); } else if (b.line && b.audible()) to('answer'); else if (t - S.at > 1.9) { S.falses++; lg('false alarm'); cur = null; back(false); } }
    else if (S.st === 'wait') { if (b.line && b.audible()) { if (cur && cur.ans === undefined) cur.ans = +(t - S.at).toFixed(2); S.short = 0; API.go(API.mover('talk'), .3); to('answer'); } else if (b.kid) S.at = Math.max(S.at, t - 1); else if (t - S.at > (S.short || O.wait)) { if (!S.short) lg('no answer', cur || {}); S.short = 0; back(false); } }
    else if (S.st === 'answer') { if (!b.line) { lg('answer', { text: cur && cur.text, ans: cur && cur.ans }); to('open'); } }
    else if (S.st === 'open') { if (b.kid) to('floor'); else if (b.line) to('answer'); else if (t - S.at > O.open && !b.think) { if (S.rest) { const r = S.rest; S.rest = ''; if (S.act !== 'brief') { b.resay(r); S.end = t + 9; return to('resay'); } } back(); } }
    else if (S.st === 'resay') { if (b.line) S.sp = 1; else if (S.sp || t > S.end - 5 && !b.q) { S.sp = 0; done(); } } }

  /* the guard's numbers of this visit */
  S.report = () => { const L = S.log, of = k => L.filter(x => x[1] === k), v = (k, f) => of(k).map(x => x[2][f]).filter(x => typeof x === 'number'), top = a => a.length ? Math.max(...a) : 0;
    return { talked: of('hold').length + of('answer').filter(x => x[2].over === 'music').length, overHer: of('hold').filter(x => x[2].over).length, stopS: top(v('goes on', 'stop')), answerS: top(v('goes on', 'ans')), follows: of('follows').length, lost: of('lost').length + of('no answer').length, falseAlarms: of('false alarm').length, invites: of('invite').length, again: of('again').length, longestTalk: S.mono, at: S.monoAt, voice: S.live ? 'live' : 'recorded' }; };
  return { before(dt = .03) {
    if (!API.started) return; const t = c(), L = API.lineNow(), b = B_(), show = !!L && !isOwn(L) && O.count.includes(L.n), talk = !show && (API.talking || !!L); if (show && run.z > run.a) { run.a += dt; run.z = t; }
    /* the guard: how long does she talk with nothing from him? Pauses under 2.5 s do not end a stretch */
    if (talk) { if (t - run.z > 2.5) run.a = t; else if (run.him > run.a) run.a = Math.min(t, run.him); run.z = t; if (t - run.a > S.mono) { S.mono = +(t - run.a).toFixed(1); S.monoAt = L ? L.n : S.monoAt; } }
    if (S.unduck && t > S.unduck) { S.unduck = 0; API.songGain(1, .3); }
    if (S.late) { if (t - S.late.t > 3.5) S.late = null; else if (!API.talking && !shut()) { const d = utter(S.late.k, 0); if (d) { S.late = null; if (API.song()) { API.songGain(O.duck, .1); S.unduck = t + d + .1; } } } }
    if (S.st === 'yield') { if (t >= plan.at || !API.lineNow() && plan.L) { if (!can()) { S.st = ''; const k = S.ans; S.ans = null; if (k) S.late = { k, t }; } else { take(); if (S.ans) to('think'); } } return; }
    if (!S.st && L && !isOwn(L) && L.left <= .045 + dt * 1.4 && t - run.a > O.long && t - (S.inv || -99) > 6 && S.turn !== 'you' && !O.count.includes(L.n) && !START().step && ears() && can()) { S.inv = t; lg('invite', { n: L.n, after: +(t - run.a).toFixed(1) }); API.hold(); S.over = null; S.act = ''; S.asked = true; if (S.live) { S.end = t; return to('give'); } S.end = t + utter(O.ask[(S.q = (S.q ?? -1) + 1) % O.ask.length]); return to('give'); }
    if (S.st === 'give' && t >= S.end) { if (S.live ? !(b && b.kid) && t - S.end > O.give * .6 : t - S.end > O.give) { run.a = t; done(); } if (!S.live) return; }
    if (S.live && !/^(bridge|again|turn)$/.test(S.st)) return liveStep(); if (!S.st) return;
    if (S.st === 'floor') { if (window.LISTEN && LISTEN.hearing) S.at = Math.max(S.at, lastHeard); if (t - Math.max(S.at, lastHeard) > O.lost) { lg('lost', cur || {}); if (!S.lost) { S.lost = 1; S.ans = 'v_again'; to('think'); } else back(false); } }
    else if (S.st === 'think') { if (t - S.at > O.think) { const k = S.ans, d = utter(k); if (cur) cur.ans = +(t - Math.max(lastHeard, cur.t)).toFixed(2); lg('answer', { key: k, text: cur && cur.text }); API.go(API.mover('talk'), .3); S.end = t + d; if (k !== 'v_again') S.lost = 0; to('answer'); } }
    else if (S.st === 'answer') { if (t >= S.end && !API.lineNow()) { API.go(API.mover('idle'), .4); to(S.act === 'shall' ? 'ask' : 'open'); } }
    else if (S.st === 'ask') { if (t - S.at > O.shall) { S.act = ''; S.ans = 'v_on'; to('think'); } }
    else if (S.st === 'open') { if (t - S.at > (S.ans === 'v_yes' || S.ans === 'v_sorry' || S.ans === 'k_wait' || S.ans === 'v_again' ? 4 : O.open)) back(S.ans !== 'v_on'); }
    else if (S.st === 'bridge') { if (t >= S.end + .06) { if (S.over) again(); else done(); } }
    else if (S.st === 'turn') { if (t >= S.end - .1) done(); }
    else if (S.st === 'again') { if (t >= S.end) done(); }
  } };
  }
