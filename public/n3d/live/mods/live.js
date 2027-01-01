import { easy } from '../keep.js';
import { mean, yesNo, leaving, norm } from '../meaning.js';
import { nameIn } from './start.js';
/* LIVE (29 Dec 2026, lane n19). The owner, after his test: "she is monologuing... if the user interacts with her she may finish her sentence, but then she must stop and respond like a human."
   This file guards the feeling that somebody is there. The method: .claude/skills/live/SKILL.md (repo) ; numbers and sources there.
   Page json: "mods": [..., "chat", "listen", "start", "live", "log", "brain"]  and  "live": { about: 'v_up', turn: 's_you', finish, open, ... }  (all optional).

   ONE ROAD for both voices:
     1 HEAR    his words arrive while she talks (or while she is quiet). "Yeah", "ok", "wow" = he follows: she goes on.
     2 YIELD   a line with less than `finish` s left is finished; else she stops at the next breath (at most `breath` s), else within a word. "Wait", "stop", "Nova" = now.
     3 HOLD    the whole game stands still: script, clicks, judge (API.hold). She turns to him and listens as long as he talks. She never starts a line while he talks.
     4 ANSWER  live voice: her brain answers by itself. Recorded voice: the line that fits what he MEANS (live/meaning.js), else "I didn't get that". Two questions in one breath get two answers.
               Hurt, sad, called away, "stop": she asks or waits, and the lesson stays away until he says go. A visit ends only by a clear yes to that.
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
  more: 4.5,      /* [CLI-FILL] the same after "Tell me!" and "Say it another way?" */
  lost: 2.6,      /* [CLI-FILL] s without a new word and without a finished phrase: it was nothing, or it got lost */
  cap: 25,        /* [CLI-FILL] s of words that never end (a TV, other people): the game goes on, and for `deaf` s only "Nova", "stop", "wait" stop it */
  deaf: 8,
  wait: 7,        /* s for the live brain to begin its answer, then the game goes on */
  onset: .55,     /* [CLI-FILL] s of his voice over a page file before she stops, live voice (his words come later) */
  long: 5.2,      /* [CLI-FILL] s of her talk with nothing from him, then she asks "Ready?" at the end of the line and gives him the turn */
  give: 1.7,      /* [CLI-FILL] s she waits for his word after "Ready?"; quiet = go on */
  apart: 15,      /* [CLI-FILL] s between two "Ready?" */
  mono: 8,        /* s she may talk with nothing from him (owner's order of 29 Dec) */
  duck: .4, count: [], /* lines that count a move she shows: that is dancing, not talk; no "Ready?" after them, his turn comes next */ about: 'v_groove', turn: '', game: '', up: false, bridge: ['v_so', 'v_so2'], ask: ['v_q1', 'v_q2', 'v_q3'] };
/* [CLI-FILL] s she waits for a yes or a no before the next thing: [what she asked, seconds, then] */
const WAITS = { shall: [20, 'v_on'], sure: [15, 'v_on'], care: [12, 'v_still', 'care2'], care2: [30, 'leave'], sad: [12, 'v_on'], rush: [25, 'v_still', 'rush2'], rush2: [45, 'v_on'], help: [30, 'v_still', 'care2'], give: [1.7, ''], talk: [40, 'v_talk', 'talk2'], talk2: [1e9, ''] };   /* talk: he spoke about hurting himself. She says it once more and then stays quiet with him; the lesson never comes back by itself, no cheerful line follows */
const FOLLOW = /^(?:(?:yeah|yea|yep|yes|yup|ok|okay|uh|um|er|huh|uh-huh|mm|mmm|mhm|hm|hmm|right|wow|whoa|cool|nice|great|sure|aha|ah|oh|ooh|haha|ha|lol|good|alright|all|got|it|i|see|so|really|awesome|amazing)[\s,.!-]*){1,4}$/i;
const NOW = /^(?:(?:hey|hi|yo|oh|no|please)\W+)?(?:wait|stop|hold on|nova|excuse me|hey|hello|sorry|one (?:second|sec|moment)|listen|ouch)\b/i;

export async function make(API) {
  const O = Object.assign({}, DEF, API.CFG.live), { on, fire } = API, c = () => API.clock, CH = () => window.CHAT, B_ = () => window.__brain && window.__brain.S ? window.__brain : null;
  const S = { on: true, st: '', at: 0, live: false, brief: false, log: [], mono: 0, monoAt: '', cuts: {}, falses: 0, lifts: 0, talks: 0 }; window.LIVE = S;
  let LN = {}, buf = {}, last = {}, lastHeard = -9, plan = null, cur = null, said = null, run = { a: 0, z: -9, him: -9 }, nBridge = 0, nAsk = 0, nAbout = 0, nLost = 0, bridgeAt = -99, invAt = -99, deaf = -9;
  /* everything that belongs to one talk. One place forgets it all: an old question of hers never meets a new word of his */
  const wipe = () => { Object.assign(S, { st: '', at: 0, over: null, ans: null, more: [], kind: '', act: '', pose: null, rest: '', words: 0, short: 0, lost: 0, onset: 0, sp: 0, end: 0 }); plan = null; cur = null; }; wipe();
  const lg = (k, d = {}) => { S.log.push([+c().toFixed(2), k, d]); if (S.log.length > 300) S.log.shift(); fire('live', { k, ...d }); };
  const red = t => { let e = document.getElementById('liverr'); if (!e) { e = document.createElement('div'); e.id = 'liverr'; e.setAttribute('role', 'alert'); e.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#c8102e;color:#fff;font:700 13px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:12px;text-align:center;z-index:9'; document.body.append(e); } e.textContent = t; };
  const VO = new URL(O.voice ? '../' + O.voice : '../voice-live/', import.meta.url).href; /* [n74 RIOTALK] "live": {"voice": "riotalk/voice/"} = another character's own recordings */ try { LN = await fetch(VO + 'lines.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch (e) { red('Her answers (voice-live/lines.json) are missing. She can not answer in her recorded voice.'); }
  S.keys = Object.keys(LN); if (CH()) for (const k in LN) CH().TEXT[k] = LN[k].t;
  let loading = null; const load = () => loading || (loading = (async () => { const AC = API.AC; if (!AC || API.FILM) return; await easy(Object.keys(LN), k => fetch(VO + k + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => red('Voice file missing: ' + k))); })());
  const clip = k => LN[k] ? { ...LN[k], buf: buf[k] } : CH() && CH().clip(k), text = k => (clip(k) || {}).t || '';
  const utter = (k, pr = 2) => { const l = clip(k); if (!l) { red('Voice line missing: ' + k); return 0; } const d = API.say(k, pr, { t: l.t, m: l.m, d: l.d, buf: l.buf, by: 'live' }); if (d && CH()) CH().said = l.t; return d; };
  Object.assign(S, { clip, utter, load }); const vary = (k, t) => S.vary ? S.vary(k, t) || k : k; /* [n74] the character's file may choose between several takes, so the same words never come twice in a row; no S.vary = as before */
  const START = () => window.START || {}, to = s => { S.st = s; S.at = c(); };
  const shut = () => API.frozen || !!(CH() && CH().shut && CH().shut());   /* a freeze or its countdown: no word of hers over it */
  /* may the game stand still now? With music on only for what matters more than the dance (`must`): stop, hurt, sad, called away, not understanding */
  const can = must => !!(API.started && !API.away && !shut() && (must || !API.song()) && !/^(done|wait|hold)$/.test(API.part.n) && !(API.game && API.game.leads && API.voice && API.voice.live));
  const ears = () => S.live || !!(window.LISTEN && LISTEN.on);   /* nobody can answer a question when the microphone is off */
  /* rests in a line, from its mouth shapes: [start, end] of every closed stretch of .12 s or more */
  const rests = l => { const m = l.m || [], o = []; for (let i = 0; i < m.length; i++) if (m[i][1] === 'X') { const e = i + 1 < m.length ? m[i + 1][0] : l.d; if (e - m[i][0] >= .12) o.push([m[i][0], e]); } return o; };
  const isOwn = L => L && L.x && /^(live|chat|sign|try)$/.test(L.x.by || '');

  /* ---------- 2 yield, 3 hold ---------- */
  function hear(over, urgent, words, must) { lastHeard = run.him = c(); if (!urgent && c() < deaf) return false;
    if (S.st && S.st !== 'yield') { if (/^(open|ask|answer|bridge|again|turn)$/.test(S.st)) { if (API.talking && !S.live) { if (S.st === 'again' && S.over) { const L = API.lineNow(); if (L) S.over = { ...S.over, pos: Math.max(S.over.pos, L.pos), left: Math.min(S.over.left, L.left) }; } API.shh(); } to('floor'); } return true; }
    if (S.st === 'yield') { if (urgent) plan.at = Math.min(plan.at, c()); return true; } if (!can(must)) return false;
    const L = API.lineNow(); cur = { t: c(), text: words, line: L ? L.n : '', over: !!L }; let at = c();
    if (L && !isOwn(L)) { const r = rests(L.l), nx = r.find(q => q[0] >= L.pos - .02), w = (L.l.m || []).find(q => q[0] > L.pos && /[AX]/.test(q[1])); at += urgent ? .02 : L.left <= O.finish ? L.left - .03 : nx && nx[0] - L.pos <= O.breath ? nx[0] - L.pos : w && w[0] - L.pos <= O.word ? w[0] - L.pos : .12; }
    plan = { at, L, must }; to('yield'); if (at <= c() + .03) take(); return true; }
  function take() { const h = API.hold(); S.over = h.line && !isOwn(h.line) && h.line.left > .18 ? h.line : null; S.pose = h.f; if (cur) cur.stop = +(c() - cur.t).toFixed(2); S.talks++; lg('hold', { over: cur && cur.line, stop: cur && cur.stop, left: S.over ? +S.over.left.toFixed(1) : 0 }); if (S.live && B_()) B_().cutFile(); API.go(API.mover('idle'), .3); API.smile = .85; to('floor'); }

  /* ---------- 4 answer (recorded voice) ---------- */
  S.expects = t => !!(!(c() - lineEnd < 1.2 && norm(t).split(/\W+/).filter(Boolean).every(w => lineW.includes(w))) && S.kind && S.st && (yesNo(t) || /\b(yes|yeah|no|nope|ok|okay|ready|not)\b/i.test(t)));   /* listen.js asks this before it throws a phrase away as her echo: while she waits for a yes or a no, a yes or a no is his */
  S.partial = (x, over) => { if (S.live || !API.started) return false; const t = x.trim(), w = t.split(/\s+/).length, st = START().step; if (!t || FOLLOW.test(t)) return over; const urgent = NOW.test(t); if (over && !urgent && w < 2) return false; if (st === 'name' && (!over || CH() && CH().read(t, 'voice').name)) return false; return hear(over, urgent, t); };
  const say = (k, kind = '', act = '') => { k = vary(k); S.ans = k; S.kind = kind; S.act = act; if (S.st === 'yield') plan.then = true; else to('think'); return { key: k, text: text(k) }; };
  const leave = () => { out(); const W = CH(); W.input('tired', '', 'voice', { intent: 'tired' }); return { key: 'leave', text: W.said || '' }; };
  /* his word to her question */
  function reply(t) { const y = yesNo(t), k = S.kind; if (k === 'give') { if (y === 'yes' || FOLLOW.test(t)) { lg('follows', { text: t }); API.smile = 1; done(); return { key: 'follows', text: '' }; } if (y === 'no' && !leaving(t) || /^not? (yet|ready)/.test(norm(t))) return say('v_rush', 'rush'); return null; }
    if (/^care/.test(k)) { if (y === 'yes' && !/\bnot\b/.test(norm(t))) return say('v_soft'); const m = mean(t, ctx()); if (m.list[0] && m.list[0].k === 'v_rush') return say('v_rush', 'rush'); return say('v_help', 'help'); }
    if (/^talk/.test(k)) return /\b(dance|play|go on)\b/i.test(t) && y !== 'no' && !mean(t, ctx()).list.some(q => q.act === 'talk') ? say('v_on') : say('v_talk', 'talk2');
    if (k === 'sad') { if (y === 'yes' || /\bdance|play\b/i.test(t) && y !== 'no') return say('v_on'); if (y === 'no') return leave(); return say('v_ohh', 'sad'); }
    if (/^(rush|help)/.test(k)) { if (y === 'yes' || /\b(back|here|ready|go)\b/i.test(t) && !/\bnot\b/i.test(t)) return say('v_on'); if (leaving(t)) return leave(); if (FOLLOW.test(t)) return { key: 'follows', text: '' }; return null; }
    if (y === 'yes') return say('v_on'); if (y === 'no') return leave(); if (/\b(stop|no|done|tired|enough)\b/i.test(t) && k !== 'sure') return say('v_sure', 'sure'); return null; }
  const myName = () => (START().name || (() => { try { return (JSON.parse(sessionStorage.getItem('nova.door.v1')) || {}).name || (JSON.parse(localStorage.getItem('nova.brain.v1')) || {}).name || ''; } catch (e) { return ''; } })());
  const ctx = () => ({ up: O.up, game: O.game, lifts: S.lifts || S.turn === 'you', name: myName(), pick: API.part.n === 'pick' });
  const ABOUT = [].concat(O.about), KEEP = { again: 'v_once', slow: 'v_slower' };
  /* gives { key, text } when the talk is hers, null = a command, a name or a pick: the page's own road */
  S.final = (x, o = {}) => { const W = CH(), t = String(x || '').trim(); if (S.live || !API.started || /^(done|wait)$/.test(API.part.n) || !t || !W) return null; lastHeard = run.him = c(); const st = START().step;
    if (S.kind && S.st && S.st !== 'yield') { const a = reply(t); if (a) return a; }
    if (FOLLOW.test(t)) { if (st === 'name') return null; if (S.st === 'yield') wipe(); else if (S.st === 'floor') { if (S.kind) to('ask'); else back(false); } else if (!S.st) { lg('follows', { text: t }); API.smile = 1; } return { key: 'follows', text: '' }; }
    const r = W.read(t, 'voice'), m = mean(t, ctx()), n = t.split(/\s+/).length, no = /\b(not|don'?t|do not|never|can'?t)\b/i.test(t);
    if (st === 'name') { if (!m.strong && (r.name || r.skip || !m.list.length || m.list[0].k === 'v_ready')) { drop(); return null; } }
    if (m.cmd === 'back') { drop(); W.input('back', t, 'voice', { intent: 'back' }); return { key: 'back', text: W.said || '' }; }
    /* a real command: next, again, slower, left, right, whose turn. A sentence that turns it around ("I don't want the next one") is none */
    const g = r.intent || '', game = !!(API.game && API.game.leads !== undefined || window.ROUND && ROUND.on), cmd = g === 'play' && !!(window.ISO && ISO.on) /* [n27 iso] the song now */ || !m.strong && (r.pick || r.name || r.skip || (/^(whose|see)$/.test(g) || g === 'back' && (n < 3 || /\b(games?|menu|home)\b|משחק|תפריט|חזרה/i.test(t) && n < 7)) && !no || /^(again|skip|slow|ready)$/.test(g) && n <= 7 && !no && !/^(what|who|why|how)\b/i.test(t) || /^(left|right)$/.test(g) && !m.list.some(q => /v_(right|soon)/.test(q.k)));
    if (cmd) { const held = !!API.held, had = !!API.lineNow(); if (g === 'slow' && !(window.ROUND && ROUND.on || window.ISO && ISO.on || API.game && API.game.canSlow /* [n30] */)) return ask1([{ k: 'k_slow', act: '' }], t, o); drop(); if (KEEP[g] && (held || had) && can()) utter(KEEP[g]); lg('command', { text: t, k: g || r.pick || 'name' }); return null; }
    if (no && /^(again|skip)$/.test(g) && !m.strong) return ask1([{ k: 'v_stay', act: '' }], t, o);
    let L = m.list.slice(0, 2); if (!L.length) { const u = o.weak ? 'v_again' : n < 3 ? 'v_more' : ['v_lost', 'v_more'][nLost++ % 2]; L = [{ k: u, act: u === 'v_lost' ? '' : 'more' }]; }
    return ask1(L, t, o); };
  S.ask = (L, t, o = {}) => ask1(L, t, o); S.drop = () => drop(); /* [n74] */
  function ask1(L, t, o) { if (S.vary) L = L.map(z => ({ ...z, k: vary(z.k, t) })); const q = L[0], strong = /^(care|help|talk|sad|sit|shall|rush|check|quiet|music)$/.test(q.act); L = L.map(z => ({ ...z, k: z.k === '@about' ? ABOUT[nAbout++ % ABOUT.length] : z.k })); const k = L[0].k;
    if (q.act === 'brief') S.brief = true; if (q.act === 'quiet') API.voiceVol = .55; if (q.act === 'music') API.musicVol = .4; if (q.act === 'sit') fire('live.sit', {});
    if (q.act === 'name') { const nm = nameIn(t.replace(/\bnot \w+.*$/i, '')); if (nm) { START().keep && START().keep(nm); START().name = nm; API.big(nm + '!', '#ffd23f', 2); } } if (q.act === 'showname') API.big(myName() + '!', '#ffd23f', 2.4);
    if (!S.st || S.st === 'yield' && !can(plan && plan.must)) { if (S.st === 'yield') wipe(); if (!hear(false, true, t, strong)) {   /* music, or a freeze: over the music as soon as her mouth is free and the freeze is over */
      S.late = { k, t: c(), q: 1 }; const d = lateNow(); lg('answer', { key: k, text: t, over: 'music', now: !!d }); return { key: k, text: text(k) }; } }
    S.more = L.slice(1).map(z => z.k); if (cur) cur.text = t; const kind = { shall: 'shall', care: 'care', help: 'help', talk: 'talk', sad: 'sad', rush: 'rush' }[q.act] || (/^(rush|help|sad)/.test(S.kind) ? S.kind : ''); return say(k, kind, q.act); }
  function lateNow() { if (!S.late || API.talking || shut()) return 0; const d = utter(S.late.k, 0); if (d) { S.late = null; if (API.song()) { API.songGain(O.duck, .1); S.unduck = c() + d + .1; } } return d; }
  function drop() { const jump = S.over ? S.over.left : 0; if (API.held) out(jump); else wipe(); const L = API.lineNow(); if (L && !isOwn(L)) API.shh(); }     // a command, a button or a name: the line it cuts off is not said again
  function out(jump = 0) { const was = S.st, p = S.pose; API.release(true, jump); wipe(); if (p && was !== 'again') API.go(p, .3); }
  function done(jump) { if (cur) { cur.total = +(c() - cur.t).toFixed(1); lg('goes on', cur); } out(jump); }

  /* ---------- 6 resume ---------- */
  function back(bridge = true) { const L = S.over; S.ans = null; S.kind = ''; S.more = []; if (S.act === 'brief' && L) { lg('left out', { n: L.n }); return done(L.left); } S.act = '';
    if (!L) { if (bridge && S.turn === 'you' && O.turn && API.LINES[O.turn] && !S.live) { API.say(O.turn, 2); S.end = c() + API.LINES[O.turn].d; return to('turn'); } return done(); }
    const k = S.cuts[L.n] = (S.cuts[L.n] || 0) + 1; if (k > 2) { lg('left out', { n: L.n }); return done(L.left); }
    if (S.live && !/^l_/.test(L.n)) { S.rest = L.l.t; B_().resay(S.rest); S.end = c() + 9; return to('resay'); }   /* a line that only exists in the recorded voice: her live voice says it, never the other one */
    const R = rests(L.l), before = R.filter(q => q[1] <= L.pos + .25), lastOne = R.length > 1 ? R[R.length - (R[R.length - 1][1] >= L.l.d - .05 ? 2 : 1)][1] - .02 : 0; S.from = before.length ? before[before.length - 1][1] - .02 : 0; if (k > 1 || /i'm nova/i.test(L.l.t)) S.from = Math.max(S.from, lastOne);   /* she does not say hello twice */
    S.from = Math.max(0, S.from); if (S.from > L.pos) { L.left -= S.from - L.pos; L.skip = S.from - L.pos; L.pos = S.from; }
    if (bridge && L.pos > .5 && !S.live && c() - bridgeAt > 25) { bridgeAt = c(); S.end = c() + utter(O.bridge[nBridge++ % O.bridge.length]); return to('bridge'); } S.end = c() + (S.live ? .1 : .05); to('bridge'); }
  function again() { const L = S.over, l = L.l, a = S.from, x = { t: l.t, m: l.m.map(q => [q[0] - a, q[1]]).filter((q, i, A) => q[0] >= 0 || (A[i + 1] && A[i + 1][0] > 0)).map(q => [Math.max(0, q[0]), q[1]]), d: l.d - a, buf: API.bufOf(L.n), off: a, file: L.n, by: 'again', show: true }; if (S.pose) API.go(S.pose, .25); lg('again', { n: L.n, from: +a.toFixed(2), at: +L.pos.toFixed(2) }); if (S.live && B_()) B_().file(L.n, x); else API.say(L.n, 2, x); S.end = c() + Math.max(0, L.pos - a); to('again'); if (S.end <= c() + .01) done(L.skip || 0); }

  /* her last words and when they end: "Ready?" coming back from the speaker is not his yes */
  let lineW = [], lineEnd = -9; on('say', d => { if (d && d.t) { lineW = norm(d.t).split(/\W+/).filter(Boolean); lineEnd = c() + (d.d || 1); } });
  on('turn', d => { S.turn = d && d.who || ''; }); on('turnsign', d => { S.turn = d && d.who || ''; });
  on('start', () => { wipe(); Object.assign(S, { brief: false, cuts: {}, falses: 0, mono: 0, lifts: 0, talks: 0, late: null, unduck: 0 }); S.log.length = 0; run = { a: 0, z: -9, him: -9 }; bridgeAt = invAt = -99; deaf = -9; API.voiceVol = API.musicVol = 1; load(); });
  for (const k of ['pause', 'done', 'camlost']) on(k, () => { if (API.held) API.release(false); wipe(); S.late = null; });
  for (const k of ['lift', 'start.seen', 'pick', 'name', 'side']) on(k, () => { run.him = c(); });   /* a move of his is an answer too */
  for (const k of ['lift', 'start.seen']) on(k, () => { S.lifts++; });
  /* a button in the middle of a talk: the button wins. A finger on NEXT counts as well as a word */
  on('chat', d => { if (d && d.by === 'button' && S.st) drop(); }); on('intent', d => { if (d && d.by === 'button' && (S.st || API.held)) drop(); }); on('tap', () => { run.him = c(); if (S.st || API.held) drop(); });

  /* ---------- live voice: her brain answers; this file only stops and starts the game around it ---------- */
  on('voice', d => { S.live = !!(d && d.on); if (API.held) { if (!S.live && S.over) back(false); else out(); } else wipe();
    if (S.live || !d || !window.LISTEN || !LISTEN.can) return;
    /* no live voice. The microphone of the speech service opens by itself only when the grown-up has read what it does and said yes to it ('told'). "No microphone" also ends a listening that was kept on from before */
    const b = document.getElementById('lmic'); if (d.ears === 'told' && !LISTEN.on && b) { try { const k = 'nova.listen.v1', o = JSON.parse(sessionStorage.getItem(k) || '{}') || {}; sessionStorage.setItem(k, JSON.stringify({ ...o, told: 1 })); } catch (e) { } lg('ears', { why: d.ears }); b.click(); } else if (d.ears === 'none' && LISTEN.on && b) b.click(); });
  on('heard', d => { if (!S.live || !d) return; run.him = c(); if (!d.final) { if (!S.st) S.onset = c(); else if (S.st === 'open') to('floor'); return; }
    const t = String(d.text || '').trim(); if (!t) return; if (FOLLOW.test(t)) { if (S.st === 'floor' || S.kind === 'give') { S.short = 2.4; S.words = c(); S.kind = ''; if (S.st === 'ask') to('floor'); } return; }   /* "yeah": her brain may say a word to it; the game goes on after that, or after 2.4 s */
    S.falses = 0; if (START().step === 'name' && !API.lineNow()) return;
    /* [n20] "right", "next", "I'm ready": the page does it at once, the game never stands still for it. Before, his "Right." waited until the hold was over */
    { const W = CH(), g = W && t.split(/\s+/).length <= 4 && !/\b(not|don'?t|never|what|who|why|how)\b/i.test(t) ? W.read(t, 'voice').intent || '' : ''; if (/^(left|right|again|skip|slow|ready)$/.test(g)) { lg('command', { text: t, k: g }); if (S.st || API.held) drop(); S.onset = 0; return; } }
    if (!S.st) hear(!!API.lineNow(), NOW.test(t), t); if (!S.st) return; if (cur) cur.text = t; const m = mean(t, ctx()), q = m.list[0]; if (q && q.act === 'brief') { S.act = 'brief'; S.brief = true; } S.kind = ''; S.words = c(); });
  on('bargein', d => { if (!S.live) return; const s = said && c() - said.t < 14 ? said : null; if (!S.st) hear(true, true, ''); if (s && S.st) { const x = d.shown || '', cut = Math.max(x.lastIndexOf('. '), x.lastIndexOf('! '), x.lastIndexOf('? ')); S.rest = s.text.length - x.length > 6 ? s.text.slice(cut > 0 && cut < s.text.length - 4 ? cut + 2 : 0) : ''; said = null; } });
  on('say', d => { if (S.live && d && !d.by && !/^l_/.test(d.n)) said = { t: c(), text: d.t || '' }; });
  const cur0 = () => cur ? cur.t : c();
  function liveStep() { const b = B_(), t = c(); if (!b) return; const file = API.lineNow(), kid = b.voice;   /* [n20] his VOICE as the service hears it. The loudness alone also hears wind and a street: on the owner's phone, outside, that held the whole game for up to 40 s */
    if (!S.st) { if (S.onset && t - S.onset < 3) { if (kid && S.falses < 2) { if (file && /^l_/.test(file.n)) { API.duck(.35); if (t - S.onset > O.onset && S.falses < 2) hear(true, false, ''); } else if (can() && t - S.onset > .15 && START().step !== 'name') hear(false, false, ''); } else if (t - S.onset > .5) { S.onset = 0; API.duck(1); } } if (API.song()) { const k = b.kid || b.line ? O.duck : 1; if (k !== S.sg) { S.sg = k; API.songGain(k, .15); } } return; }
    if (cur && t - cur.t > O.cap - 5 && !b.line) { lg('too long'); deaf = t + O.deaf; S.falses = 2; return back(false); }
    if (S.st === 'floor') { if (kid && t - cur0() < 12) S.at = t; if (S.words && t - S.words < 6) { S.words = 0; to('wait'); } else if (b.line && b.audible()) to('answer'); else if (t - S.at > 1.9) { S.falses++; S.rest = ''; lg('false alarm'); cur = null; back(false); } }
    else if (S.st === 'wait') { if (b.line && b.audible()) { if (cur && cur.ans === undefined) cur.ans = +(t - S.at).toFixed(2); S.short = 0; API.go(API.mover('talk'), .3); to('answer'); } else if (kid && t - cur0() < 14) S.at = Math.max(S.at, t - 1); else if (t - S.at > (S.short || O.wait)) { if (!S.short) lg('no answer', cur || {}); S.short = 0; back(false); } }
    else if (S.st === 'answer') { if (!b.line) { lg('answer', { text: cur && cur.text, ans: cur && cur.ans }); to('open'); } }
    else if (S.st === 'open') { if (kid) to('floor'); else if (b.line) to('answer'); else if (t - S.at > O.open && !b.think) { if (S.rest && S.act !== 'brief') { b.resay(S.rest); S.rest = ''; S.over = null; S.end = t + 9; return to('resay'); } back(); } }
    else if (S.st === 'ask') { if (kid) to('floor'); else if (t - S.at > O.give * .6) { run.a = t; done(); } }
    else if (S.st === 'resay') { if (b.line) S.sp = 1; else if (S.sp || t > S.end - 5 && !b.q) { S.sp = 0; done(S.over ? S.over.left : 0); } } }

  /* the guard's numbers of this visit */
  S.report = () => { const L = S.log, of = k => L.filter(x => x[1] === k), v = (k, f) => of(k).map(x => x[2][f]).filter(x => typeof x === 'number'), top = a => a.length ? Math.max(...a) : 0;
    return { talked: of('hold').length + of('answer').filter(x => x[2].over === 'music').length, overHer: of('hold').filter(x => x[2].over).length, stopS: top(v('goes on', 'stop')), answerS: top(v('goes on', 'ans')), follows: of('follows').length, notUnderstood: of('answer').filter(x => /^v_(more|lost|again|dunno)$/.test(x[2].key || '')).length, lost: of('lost').length + of('no answer').length, falseAlarms: of('false alarm').length, invites: of('invite').length, again: of('again').length, longestTalk: S.mono, at: S.monoAt, voice: S.live ? 'live' : 'recorded' }; };
  return { before(dt = .03) {
    if (!API.started) return; const t = c(), L = API.lineNow(), b = B_(), show = !!L && !isOwn(L) && O.count.includes(L.n), talk = !show && (API.talking || !!L); if (show && run.z > run.a) { run.a += dt; run.z = t; }
    /* the guard: how long does she talk with nothing from him? Pauses under 2.5 s do not end a stretch */
    if (talk) { if (t - run.z > 2.5) run.a = t; else if (run.him > run.a) run.a = Math.min(t, run.him); run.z = t; if (t - run.a > S.mono) { S.mono = +(t - run.a).toFixed(1); S.monoAt = L ? L.n : S.monoAt; } }
    if (S.unduck && t > S.unduck) { S.unduck = 0; API.songGain(1, .3); }
    if (S.late) { if (t - S.late.t > 9) S.late = null; else lateNow(); }
    if (S.st === 'yield') { if (t >= plan.at || !API.lineNow() && plan.L) { if (!can(plan.must)) { const k = S.ans; wipe(); if (k) S.late = { k, t }; } else { const then = S.ans; take(); if (then) to('think'); } } return; }
    if (!S.st && L && !isOwn(L) && L.left <= .045 + dt * 1.4 && t - run.a > O.long && t - invAt > O.apart && S.turn !== 'you' && !O.count.includes(L.n) && !/\?\s*$/.test(L.l.t) && API.part.n !== 'ask' && API.part.n !== 'end' && !START().step && ears() && can()) { invAt = t; lg('invite', { n: L.n, after: +(t - run.a).toFixed(1) }); const h = API.hold(); S.pose = h.f; S.kind = 'give'; if (S.live) return to('ask'); S.end = t + utter(O.ask[nAsk++ % O.ask.length]); return to('answer'); }
    if (S.live && !/^(bridge|again|turn)$/.test(S.st)) return liveStep(); if (!S.st) return;
    if (S.st === 'floor') { if (window.LISTEN && LISTEN.hearing) S.at = Math.max(S.at, lastHeard); if (cur && t - cur.t > O.cap && !S.kind) { lg('too long'); deaf = t + O.deaf; return back(false); }
      if (t - Math.max(S.at, lastHeard) > O.lost) { lg('lost', cur || {}); if (S.kind) to('ask'); else if (!S.lost) { S.lost = 1; say('v_again', '', 'more'); } else back(false); } }
    else if (S.st === 'think') { if (t - S.at > O.think) { const k = S.ans, d = utter(k); if (cur && cur.ans === undefined) cur.ans = +(t - Math.max(lastHeard, cur.t)).toFixed(2); lg('answer', { key: k, text: cur && cur.text }); API.go(API.mover('talk'), .3); S.end = t + d; to('answer'); } }
    else if (S.st === 'answer') { if (t >= S.end && !(API.lineNow() && isOwn(API.lineNow()))) { if (S.more.length) { S.ans = S.more.shift(); S.end = t + .05 + utter(S.ans); lg('answer', { key: S.ans, text: 'and' }); return; } if (S.act === 'check') { S.act = ''; S.kind = 'give'; invAt = t; S.end = t + utter(O.ask[1 + nAsk++ % 2]); return; } API.go(API.mover('idle'), .4); to(S.kind ? 'ask' : 'open'); } }
    else if (S.st === 'ask') { const W = WAITS[S.kind] || WAITS.shall; if (t - S.at > W[0]) { if (S.kind === 'give') { run.a = t; return S.over ? back(false) : done(); } if (W[1] === 'leave') return leave(); say(W[1], W[2] || ''); } }
    else if (S.st === 'open') { if (t - S.at > (S.act === 'more' ? O.more : O.open)) back(S.ans !== 'v_on'); }
    else if (S.st === 'bridge') { if (t >= S.end + .06) { if (S.over) again(); else done(); } }
    else if (S.st === 'turn') { if (t >= S.end - .1) done(); }
    else if (S.st === 'again') { if (t >= S.end) done(S.over && S.over.skip || 0); }
  } };
}
