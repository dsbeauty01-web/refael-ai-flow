/* THE TALK OF JAM 2 (lane n78, 2 Jan 2027). The owner: "The number 1 thing is liveness: she should listen and answer and always start with feedback."
   What was there and is used: mods/brain.js (the live voice, the ONE boss of who speaks), mods/live.js (the guard: he talks = the whole game stands still, she answers, it goes on at the cut word), mods/listen.js with live/meaning.js and
   live/voice-live (recorded voice that still hears). This file is the PRODUCER between them and the evening: it hands over facts and goals, asks, WAITS, and shows who has the floor. It never answers for her and never talks over anybody.
     yield* T.stage(id, { cue, rec })   live: a stage note "[STAGE] ..." with what the camera really saw and the goal; she finds the words. Not answered in 5 s, or no live voice: the page's own lines (rec), same content
     yield* T.ask(kind, { cap, nudge })  'name' | 'ready' | 'again': waits for his word, his tap, his typing or (ready) his hand above his head. Talk of his stops the count. Quiet: one friendly word, later the evening goes on by itself
     T.hush(true|false)                 a freeze and its countdown: she waits. What he said meanwhile is answered after it
   Times here are the game's own clock: it stands still while the guard holds the game. Debug: window.TALK. Notes: tools/n3d/jam/README.md (JAM 2) */
import { nameIn, cleanName } from '../mods/start.js';
import { yesNo, leaving, norm } from '../meaning.js';
import { decide } from '../decide.js';
const NO_NAME = /^(?:no|nope|no name|no thanks|no thank you|skip|secret|not telling)\b/i;
/* the order of the evening for her live brain. It comes after the page's general notes and outranks them */
const NOTE = name => `MOST IMPORTANT FOR THIS VISIT, it outranks the notes before it. You are the host of one short evening in your treehouse, The Treehouse Jam: first a groove, then a freeze song, then a wave of light that you two pass to each other, then a small party. Messages that start with [STAGE] are your director's notes, never the player's words. They tell you what the camera really saw and what to say now. Do exactly that in your own fresh words: at most two short sentences, about sixteen words together, then stop and wait. Never read the note aloud, never mention it. Start with the thing that was seen, when the note gives one; never claim anything else was seen, never name a number or a star that no note gave. Between the games YOU explain and ask; only inside the music does the page play tiny words in your voice. When the player says anything, answer exactly that first, warmly, in one short sentence. When he says yes, ready or go: two or three happy words, then stop: the page starts it. Never announce the next part by yourself and never ask "ready?" unless a note says so. When he says stop or that he is tired: ask "Shall we go on, or stop here?" and wait. While music plays: six words at most. The player may be a grown-up: no baby talk.${name ? '' : ''}`;
export function makeTalk(API, BD, ST, SE, J, note) {
  const { on, fire, $ } = API, B = () => window.__brain && window.__brain.S && !window.__brain.off ? window.__brain : null, LI = () => window.LISTEN || null, CH = () => window.CHAT || null, now = () => performance.now() / 1000;
  const T = window.TALK = { live: false, was: false, settled: false, why: '', want: '', got: null, leave: false, stopAsk: 0, finals: 0, dead: 0, cues: 0, cut: 0, turns: [], hushed: false, later: '', log: [], on: true };
  const START = window.START = Object.assign(window.START || {}, { step: '', name: '', keep: n => T.keepName && T.keepName(n) });
  let gone = 0, hisT = -99, kidT = 0, handT = 0, noted = false, liveAt = 0, owe = 0, sawHim = false, vLast = -9; const gc = () => API.clock - gone; T.gc = gc;
  /* ---------- who has the floor ---------- */
  const she = () => { const b = B(); return T.live && b ? !!b.line || API.talking : API.talking; };
  const him = () => { const b = B(), l = LI(); if (T.live && b) return b.voice || b.kid && kidT < 2.5 || owe > 0; /* a sound that never becomes a word is a street */ return !!(l && l.on && l.hearing); };
  const thinks = () => { const b = B(); return !!(T.live && b && b.think); }; Object.assign(T, { she, him, thinks });
  BD.may = pr => { const b = B(); return !(T.live && b && (b.line || him() || thinks() && pr < 1)) && !(T.hushed && pr < 2) && !(!T.live && him()) && !(window.LIVE && LIVE.st && pr < 1); };
  BD.around = (f, l) => { const b = B(); if (!T.live || !b) return f(); b.S.recOk = true; let w = 0; try { w = f(); } finally { b.S.recOk = false; } if (w) b.hold(w, T.tell ? l.t : ''); return w; };   /* a page line in the middle of a live talk: one mouth, and she is told what was said in a talk part */
  function* free(max = 7, quiet = .22) { const t = gc(); let q = 0; while (q < quiet && gc() - t < max) { q = she() || him() || thinks() ? 0 : q + .04; yield .04; } }
  T.free = free;
  /* ---------- the page's own lines, one after the other ---------- */
  function* page(L, tell = true) { const tw = { thanksagain: ['thanks', 'againq'], name: [], hi2: ['there'] }; /* in a live evening only words in her live voice */ for (const n of [].concat(L || []).flatMap(n => T.was && BD.live && tw[n] || n)) { yield* free(6); T.tell = tell; const d = BD.say(n, 1); T.tell = false; if (d) { yield d + .1; const t = gc(); while (API.talking && gc() - t < 4) yield .03; } } }
  T.page = page;
  /* ---------- a stage note for the live voice, or the page's own words ---------- */
  const send = text => { const b = B(); if (!b || !b.ws || b.ws.readyState !== 1) return false; try { b.ws.send(JSON.stringify({ type: 'user_message', text })); } catch (e) { return false; } b.S.think = now(); b.S.lastActive = now(); b.S.sent.cues++; T.cues++; T.log.push([+API.clock.toFixed(1), 'cue', text]); return true; };
  T.note = t => { const b = B(); if (T.live && b) b.note(t); };
  T.stage = function* (id, o = {}) { note('stage', { id, live: T.live });
    if (T.live && !o.page) { for (let k = 0; k < 2; k++) { yield* free(9, .3); const b = B(); if (!T.live || !b) break; const L0 = b.S.lines, F0 = T.finals, text = k ? `The player cut in and you answered him. Now, only what is still missing, shorter and in fresh words: ${o.cue}` : o.cue; if (!send('[STAGE] ' + text)) break; const t0 = gc();
        while (T.live && b.S.lines === L0 && gc() - t0 < (T.finals > F0 ? 9 : 5)) yield .03; if (!T.live) break;
        if (b.S.lines === L0) { T.dead++; note('no live answer', { id }); b.S.deaf = true; T.deafTill = API.clock + 3.5; break; }   /* the recorded line is said now; what comes too late is not played over it */
        while (T.live && b.line) yield .03; yield .1; const cutIn = b.S.endWhy === 'barge-in' && (b.S.endShown || 0) < (b.S.endFull || 1) * .8; if (T.finals > F0 || cutIn) { T.cut++; yield* free(8, .5); if (T.got || k) return true; continue; } return true; } }
    yield* page(o.rec); return false; };
  /* ---------- his answer ---------- */
  const isYes = t => { const n = norm(t), y = yesNo(t); if (y) return y; const d = decide(t); if (/^(ready|play|skip)$/.test(d.act)) return 'yes'; if (/\b(go|start|let's|let us|i'm in|yalla|bring it|do it|come on)\b/.test(n) && n.split(/\s+/).length < 7 && !/\b(not|don't|no|stop|when|how|why|what)\b/.test(n)) return 'yes'; if (/\b(not (yet|ready)|wait|hold on|one (second|sec|minute|moment))\b/.test(n)) return 'no'; return ''; }; T.isYes = isYes;
  const answer = (v, by) => { if (!T.want || T.got) return; { const b = B(); T.got = { v, by, at: gc(), L0: b ? b.S.lines : 0 }; } note('answer', { want: T.want, by, v: T.want === 'name' ? !!v : v }); };
  function onHis(text, by) { T.finals++; hisT = API.clock; const w = text.trim().split(/\s+/).length, q = /\?/.test(text) || /^(what|who|why|how|when|where|can|is|are|do|does)\b/i.test(text), y = isYes(text); T.turns.push({ at: by === 'voice' && API.clock - vLast < 4 && vLast > 0 ? vLast : API.clock, act: J.act, w, k: leaving(text) ? 'stop' : y || (q ? 'question' : 'talk'), ans: null }); if (T.hushed) T.later = text;
    if (T.want === 'name') { if (NO_NAME.test(text.trim())) return T.live ? setTimeout(() => answer('', by), 0) : 0; const n = nameIn(text); if (n) T.maybe = n; return; }
    if (T.stopAsk) { if (y === 'yes') { T.stopAsk = 0; return; } if (y === 'no' || leaving(text) || /\b(stop|here|enough)\b/i.test(text)) { T.stopAsk = 0; T.leave = true; return; } }
    else if (T.live && leaving(text)) { T.stopAsk = API.clock; return; }
    if (T.want === 'ready' || T.want === 'again') { if (y === 'yes' || T.want === 'again' && /\bagain\b|\bonce more\b/i.test(text)) answer('yes', by); else if (y === 'no') { if (T.want === 'again') answer('no', by); else T.q = -9; } } }
  on('heard', d => { if (!d || !API.started) return; const t = String(d.text || '').trim(); if (!t) return; ST.his(t, !!d.final); if (d.final) { owe = 0; sawHim = false; onHis(t, 'voice'); } });
  on('name', d => { if (!d) return; const n = cleanName(d.name); if (T.want === 'name' && (n || d.by === 'skip')) answer(n, d.by); });
  ST.onType = v => { if (T.want === 'name') { const n = nameIn(v) || cleanName(v); if (n || NO_NAME.test(v)) { ST.his(v, true); fire('name', { name: n, by: n ? 'typed' : 'skip' }); return; } } ST.his(v, true); onHis(v, 'typed'); if (CH()) CH().input('', v, 'typed'); };
  /* recorded voice: while she asks the name, a name is an answer and not a command (the same road as mods/start.js) */
  let wrapped = false; const wrap = () => { const H = CH(); if (wrapped || !H || !H.read) return; wrapped = true; const r0 = H.read; H.read = (t, by) => { if (START.step === 'name') { if (NO_NAME.test(t.trim())) return { skip: true, label: 'No name' }; const n = nameIn(t); if (n) return { name: n, label: n }; const r = r0(t, by); if (r.intent === 'tired' || r.intent === 'back') return r; } const r = r0(t, by); return /^(again|slow|skip|help|hi)$/.test(r.intent || '') ? {} : r; }; };
  window.__doorGo = () => { T.leave = true; };   /* "I want to stop" on this page = goodbye and the card, not another page */
  const handUp = () => { const k = SE.pts; if (API.pl.src !== 'cam' || !SE.seen || !k || !SE.vis.head) return false; for (const i of [15, 16]) if (k[i].visibility > .6 && k[i].y > .0 && k[i].y < k[0].y - SE.u * .25) return true; return false; };
  T.ask = function* (kind, o = {}) { wrap(); T.want = kind; T.got = null; T.maybe = ''; T.q = 0; START.step = kind === 'name' ? 'name' : ''; const cap = o.cap ?? 14, nd = o.nudge ?? 7; let n = 0; handT = 0; API.P('ask'); let shown = false; const t0 = gc();
    while (!T.got && !T.leave) { const busy = she() || him() || thinks() || !!$('jt1') || T.stopAsk; if (!shown && (!she() || gc() - t0 > 1.5)) { shown = true; if (o.show) o.show(true); } T.q = busy ? Math.min(T.q, 0) : T.q + .05; handT = kind === 'ready' && !she() && handUp() ? handT + .05 : 0; if (handT > .45) { answer('yes', 'hand'); break; }
      if (T.maybe && kind === 'name' && !busy && gc() - hisT > (T.live ? 1.4 : .2)) { answer(T.maybe, 'words'); break; }   /* he said it, and nobody saved it */
      if (T.q > nd && n < (o.nudges ?? 1)) { n++; T.q = -1; yield* T.stage('nudge ' + kind, o.again || {}); if (T.got) break; } if (T.q > cap) break; yield .05; }
    const r = T.got || { v: '', by: 'quiet' }; T.want = ''; START.step = ''; if (o.show) o.show(false);
    /* her own word to his answer comes first, then the evening goes on */
    if (T.live && /^(voice|typed|words)$/.test(r.by)) { const b = B(), L0 = r.L0 || 0, t = gc(); if (!she()) while (T.live && b && b.S.lines === L0 && !she() && gc() - t < 3.4) yield .03; while (she()) yield .03; } else if (!T.live && r.by === 'voice') { const t = gc(); while ((she() || window.LIVE && LIVE.st) && gc() - t < 4) yield .03; }
    yield .12; T.got = null; return r; };
  /* ---------- a freeze and its countdown ---------- */
  T.hush = v => { if (v === T.hushed) return; T.hushed = v; const b = B(); if (v) { T.later = ''; fire('fz', { k: 'cue' }); if (T.live && b) b.S.deaf = true; } else { if (T.live && b) { b.S.deaf = false; if (T.later) { const x = T.later; T.later = ''; send(`[STAGE] While you both stood frozen the player said: "${x.slice(0, 120)}". Answer exactly that now, six words at most, over the music.`); } } } };
  /* ---------- live voice comes and goes ---------- */
  on('voice', d => { const was = T.live; T.live = !!(d && d.on); T.settled = true; if (T.live) { T.was = true; liveAt = API.clock; noted = false; BD.load.voicel().then(() => { BD.live = true; }).catch(() => { }); note('live', { on: true }); return; } const why = String(d && d.why || ''); T.why = why; note('live', { on: false, why: why.slice(0, 60) }); if (T.over) return;
    const ears = !!(LI() && LI().can); if (was || /limit|quota|daily|4300|turns for today/i.test(why) || why && !/grown-up|voice=off/i.test(why)) ST.plain((was ? 'The live talk has ended' : /limit|quota|daily|4300/i.test(why) ? 'Live talks for today are used up' : /microphone|blocked/i.test(why) ? 'No microphone' : 'No live voice right now') + ': this is Nova\'s recorded voice.' + (ears && !/microphone|blocked/i.test(why) ? ' She still hears you.' : ''), 7);
    if (was && ears && !LI().on) setTimeout(() => { if (!T.live && !LI().on) { try { const k = 'nova.listen.v1', o = JSON.parse(sessionStorage.getItem(k) || '{}') || {}; sessionStorage.setItem(k, JSON.stringify({ ...o, told: 1 })); } catch (e) { } const m = $('lmic'); if (m) m.click(); } }, 300); });   /* never deaf */
  on('voice.on', () => answered()); on('say', d => { if (d && /^(live|chat)$/.test(d.by || '')) answered(); if (d && d.t && !T.live && (d.t.length > 13)) ST.hers(d.t, (d.d || 1) + .3); });
  const answered = () => { const t = T.turns[T.turns.length - 1]; if (t && t.ans === null && API.clock - t.at < 12) t.ans = +(API.clock - t.at).toFixed(1); };
  ST.onMic = () => { const b = B(); if (T.live && b) { b.micRetry && b.micRetry(); return; } const m = $('lmic'); if (m) m.click(); };
  /* words that are answered with silence in a round of music: the guard of the recorded voice uses the engine's song volume; here the band is the music */
  const sg0 = API.songGain; API.songGain = (k, s) => { BD.talk(k); if (sg0) try { sg0(k, s); } catch (e) { } };
  T.before = dt => { if (API.held) gone += dt; const b = B(); if (!API.started) return; kidT = T.live && b && b.kid && !b.voice ? kidT + dt : 0; { /* he ended, his words are not here yet: she keeps quiet for them, 3 s at most */ const v = T.live && b && (b.voice || b.kid), v1 = T.live ? v : LI() && LI().hearing; if (v1) vLast = API.clock; if (sawHim && !v) owe = 3; else owe = v || !T.live ? 0 : Math.max(0, owe - dt); sawHim = !!v; }
    if (!T.settled && (!window.__brain || window.__brain.off || API.FILM && !window.__brainFilm)) { T.settled = true; T.why = 'none'; }
    if (T.live && b) { if (!noted) { noted = true; b.note(NOTE(J.name)); } b.S.lastActive = now(); b.S.nudges = 0; if (b.line && b.line.shown) ST.hers(b.line.shown.trim(), .7); if (T.deafTill && API.clock > T.deafTill) { T.deafTill = 0; if (!T.hushed) b.S.deaf = false; } API.starter = API.starter || { S: {} }; API.starter.S.step = 'place'; API.starter.S.see = !SE.seen ? 'nobody' : SE.why && SE.why !== 'legs' ? 'wide' : 'ok'; }
    if (T.stopAsk && API.clock - T.stopAsk > 20) T.stopAsk = 0;
    BD.talk((she() && !API.part.n.startsWith('hold') || him()) ? BD.soft ? .62 : .42 : 1);
    /* the badge: one truth about the microphone */
    const l = LI(); let s = '', lv = 0; if (T.over) s = ''; else if (!T.settled) s = b && b.S.mode === 'connecting' ? 'wait' : ''; else if (T.hushed) s = T.live || l && l.on ? 'stop' : 'off'; else if (T.live && b) { s = b.S.micSilent ? 'off' : b.line || API.talking ? 'talk' : him() ? 'hear' : thinks() ? 'think' : 'listen'; lv = (b.S.level || 0) * 9; } else s = API.talking ? 'talk' : l && l.on ? l.hearing ? 'hear' : 'listen' : 'off'; ST.badge(s, lv); };
  T.end = () => { T.over = true; const b = B(); if (T.live && b) { b.end('done'); } const l = LI(), m = $('lmic'); if (l && l.on && m) m.click(); T.live = false; };
  return T;
}
