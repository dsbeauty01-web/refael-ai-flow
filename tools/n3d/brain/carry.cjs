#!/usr/bin/env node
/* [n7, 28 Dec 2026] The $0 proof that she stays LIVE inside the game the live door opens, against the stand-in (mock-el.cjs). No ElevenLabs call.
   Run:  NODE_PATH=/opt/npm-tools/node_modules MOCK=8232 node tools/n3d/brain/carry.cjs [carry direct leave hidden twice back no miss once]
   carry  = home-talk (grown-up yes, name and "wave" by voice) -> t-wave: no second question, ONE new talk, page "game", the name, no greeting, one mouth,
            "Can you hear me?" answered, a [GAME] fact answered, a quick button sent as the player's own words, the game's end closes the talk, log events
   direct = t-wave opened directly, with an old note, with a note for another page: the brain is not there at all
   leave  = t-freeze (a game without a game file) from a fresh note: page "game", start_game refused, "All games" closes the talk before the page changes
   hidden = t-energy: the page is hidden: the talk closes
   twice  = the door is started twice while the microphone question is still open: one grown-up check, one talk (before: two; job 3b) */
const fs = require('fs'), path = require('path'), L = require('../test/lib.cjs'), mockEl = require('./mock-el.cjs');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
let PORT = +(process.env.PORT || 0);   /* 0 = any free port */
const MOCK = +(process.env.MOCK || 8232), ONLY = process.argv.slice(2), SLOW = +(process.env.SLOW || 3), THREE = process.env.THREE_DIR || '/dev/shm/t/package/', LIVE = path.join(__dirname, '../../../public/n3d/live');
const sleep = ms => new Promise(r => setTimeout(r, ms)), R = [], check = (name, ok, detail = '') => { R.push({ name, ok: !!ok }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + String(detail).slice(0, 300) + ']' : '')); return !!ok; };
const OPEN = [], startMock = o => { const m = mockEl.start(o); OPEN.push(m); return m; };
const WS = `ws://127.0.0.1:${MOCK}/v1/convai/conversation?agent_id=mock`, NOTE = 'nova.live.v1';
function inject(o) {   /* a microphone the test can drive, counts of microphone asks, sockets and grown-up checks, and (run "twice") a microphone question that stays open for a while */
  const AC0 = window.AudioContext; window.__gum = 0; window.__sock = 0; window.__boks = 0; const W0 = window.WebSocket; window.WebSocket = class extends W0 { constructor(...a) { super(...a); window.__sock++; } };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.id === 'bok') window.__boks++; }).observe(document, { childList: true, subtree: true });
  navigator.mediaDevices.getUserMedia = async c => { if (c && c.video) throw Object.assign(new Error('no camera in this test'), { name: 'NotFoundError' }); window.__gum++; if (o.micWait) await new Promise(r => setTimeout(r, o.micWait));
    const ac = new AC0(), osc = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); osc.type = 'sawtooth'; osc.frequency.value = 220; g.gain.value = 0; osc.connect(g); g.connect(d); osc.start();
    window.__kid = { speak(ms) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.5, t); g.gain.setValueAtTime(0, t + ms / 1000); } }; return d.stream; };
  if (o.note) { try { if (!sessionStorage.getItem('__t')) { sessionStorage.setItem('__t', '1'); sessionStorage.setItem('nova.live.v1', JSON.stringify({ live: true, t: Date.now() - (o.note.ageMin || 0) * 60000, name: o.note.name || '', game: o.note.game || '', page: o.note.page || '' })); } } catch (e) { } }
}
async function open(c, o = {}) {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = []; OPEN.push(b);
  p.on('pageerror', e => { errs.push(e.message); console.log('  PAGE ERROR', e.message.slice(0, 200)); }); if (process.env.SHOW) p.on('console', m => { if (/VOICE|SCRIPT/.test(m.text())) console.log('   ', m.text().slice(0, 200)); });
  await ctx.addInitScript(inject, { micWait: o.micWait || 0, note: o.note || null });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(THREE + r.request().url().split('three@0.188.0/')[1]) }));
  /* the pages as they ship, with two test-only changes: no silence nudges in the way, and (run "hidden") a short hidden time */
  await p.route('**/live/*.json', r => { const f = path.join(LIVE, path.basename(new URL(r.request().url()).pathname)); if (!fs.existsSync(f)) return r.continue(); const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.brain && o.caps) j.brain = { ...j.brain, caps: o.caps }; r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) }); });
  const ready = async () => { await p.waitForFunction('window.ready && window.__n', null, { timeout: 240000 }); await p.evaluate(() => { __n.renderer.render = function () { }; window.__lg = []; window.__says = []; __n.api.on('log', d => __lg.push(d)); __n.api.on('mic', d => __lg.push({ k: 'mic', on: !!(d && d.stream) })); __n.api.on('say', d => __says.push([window.__brain && __brain.S && __brain.S.mode, d.n])); __n.api.on('told', d => (window.__told = window.__told || []).push(d.text)); __n.api.on('heard', d => { if (d.final) (window.__heard = window.__heard || []).push(d.text); }); }); };
  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?c=${c}&brainlog=1&sock=main&stage=0&brainws=${encodeURIComponent(WS)}`); await ready();
  const until = async (fn, ms = 15000, label = '') => { try { await p.waitForFunction(fn, null, { timeout: ms * SLOW, polling: 50 }); return true; } catch (e) { console.log('  (never true: ' + (label || fn) + ')'); return false; } };
  const kid = async (mock, text, ms = 700) => { mock.conn.kidQ.push(text); await p.evaluate(m => __kid.speak(m), ms); };
  const start = async () => { await sleep(1500); if (!(await p.evaluate(() => __n.api.started))) await p.click('#nocam'); };   /* the door's "one tap at most" may have started the game already */
  return { b, p, errs, until, kid, ready, start, ev: (f, a) => p.evaluate(f, a), close: () => b.close() };
}
const msgs = (mock, re) => mock.find('user_message').filter(e => re.test(e.text)).map(e => e.text), notes = mock => mock.find('contextual_update').map(e => e.text).join(' | ');

async function carry() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('home-talk', { caps: { silence: 100 } }), { p, until, kid, ev } = B;
  await p.click('#nocam'); const asked = await until('document.querySelector("#bokY")', 10000, 'grown-up check on the door'); if (asked) await p.click('#bokY'); await until('__brain.S.mode === "live"', 15000, 'live on the door');
  await until('__brain.S.said.length > 0 && !__brain.line', 15000, 'hello said'); const hello = await ev(() => __brain.S.said[0]);
  check('3d · the door hello is the milestone line, spoken by the live voice', hello === "Hi! I'm Nova, your dance teacher! What's your name?" && mock.conn.vars.hello_line === hello, hello);
  await kid(mock, "I'm Maya"); await until('__brain.mem.name === "Maya" && !__brain.line && __brain.S.said.length > 1', 15000, 'name taken');
  const d0 = await ev(() => ({ sock: __sock, gum: __gum, boks: __boks })); check('3b · the door: one grown-up check, one microphone, ONE talk', d0.sock === 1 && d0.gum === 1 && d0.boks === 1 && mock.conns === 1, JSON.stringify({ ...d0, talks: mock.conns }));
  await kid(mock, 'wave'); await p.waitForURL(/c=t-wave/, { timeout: 60000 }); await B.ready();
  const s0 = await ev(k => ({ note: JSON.parse(sessionStorage.getItem(k) || 'null'), off: !!__brain.off, carry: __brain.carry, boks: __boks, sock: __sock, gum: __gum, mode: __brain.S.mode }), NOTE);
  check('the door left a note for the game in this tab only: live, the first name, the game, no key and no address', s0.note && s0.note.live === true && s0.note.name === 'Maya' && s0.note.game === 'Wave' && s0.note.page === 't-wave' && Object.keys(s0.note).sort().join() === 'game,live,n,name,page,t' && !/wss?:|agent_|sign/i.test(JSON.stringify(s0.note)), JSON.stringify(s0.note));
  check('nothing opens before the game starts (no microphone, no talk, no question)', !s0.off && s0.carry && s0.sock === 0 && s0.gum === 0 && s0.boks === 0 && s0.mode === 'off' && mock.conns === 1, JSON.stringify({ sock: s0.sock, gum: s0.gum, mode: s0.mode }));
  await B.start(); const live = await until('__brain.S.mode === "live"', 20000, 'live in the game'); const v = mock.conn.vars, s1 = await ev(() => ({ boks: __boks, sock: __sock, gum: __gum, bye: !document.getElementById('bbye') || document.getElementById('bbye').hidden, cap: __brain.cfg.caps.session, lmic: (document.getElementById('lmic') || {}).hidden }));
  check('JOB 2 · the game opened from the live door: live voice goes on with NO second grown-up question, one microphone, ONE new talk', live && s1.boks === 0 && s1.sock === 1 && s1.gum === 1 && mock.conns === 2, JSON.stringify({ ...s1, talks: mock.conns }));
  check('she is told: page "game", the name, the game, and a first line that is no greeting and no name question', v.page === 'game' && v.child_name === 'Maya' && v.last_game === 'Wave' && v.hello_line === 'Maya! Today, the arm wave. Watch me!' /* [n20] the Wave starts like Up Groove */ && Object.keys(v).length === 10, JSON.stringify(v));
  check('the limits stay: 300 s a talk on the page (the agent has 305 s and 20 talks a day); the free-layer mic button steps back', s1.cap === 300 && s1.lmic !== false, JSON.stringify({ cap: s1.cap, lmic: s1.lmic }));
  await until('__brain.S.said.length > 0', 15000, 'first line in the game'); await sleep(900); const inNote = /You are in the game Wave/.test(notes(mock));
  check('a background note says where she is: "You are in the game Wave ... do not greet, do not ask the name"', inNote && /Do not greet, do not ask the name/.test(notes(mock)), notes(mock).slice(0, 200));
  /* one mouth: every recorded game line that starts while live voice is on is stopped at once and handed to her as [SAY] */
  await until('window.ROUND && ROUND.on && ROUND.leads.some(l => l.how === "live") || __says.filter(s => s[0] === "live").length >= 2', 40000, 'two game lines while live'); await sleep(600);
  const m1 = await ev(() => ({ liveSays: __says.filter(s => s[0] === 'live').map(s => s[1]), muted: __brain.S.mutedRec })), says = msgs(mock, /^\[SAY\]/);
  check('one mouth: the game\'s recorded lines are kept silent while she is live and go to her as [SAY] notes', (m1.liveSays.length >= 2 && m1.muted === m1.liveSays.length || await ev(() => !!(__n.wv && __n.wv.leads)) && m1.liveSays.every(n => /^l_/.test(n)) /* [n20] teaching lines are files in HER live voice; never a line of the recorded voice. n16: a game with clear rounds hands its lines to her first, no recorded sound is started at all */) && (says.length >= 1 || m1.liveSays.length >= 1), JSON.stringify({ lines: m1.liveSays, muted: m1.muted, say: says.length }));
  /* he talks to her in the middle of the game */
  await until('!__brain.line', 20000); const t0 = mock.log.length; await kid(mock, 'Can you hear me?'); const heardIt = await until('(window.__heard || []).includes("Can you hear me?")', 15000, 'his words arrived');
  const ans = await until(n => (window.__told || []).length > n, 15000, 'she answered'); const told = await ev(() => (window.__told || []).slice(-1)[0]);
  check('JOB 2 · in the game he says "Can you hear me?": the words arrive and she answers', heardIt && mock.log.slice(t0).some(e => e.type === 'user_transcript') && mock.log.slice(t0).some(e => e.type === 'say'), 'she: ' + told);
  /* a true game fact: always a background note; a spoken [GAME] cue when the floor is free (6 s after her last line). The game's own [SAY] lines come first, so the fact is fired until one gets through */
  let cue = false; const LD = await ev(() => !!(__n.wv && __n.wv.leads)); for (let i = 0; i < (LD ? 1 : 8) && !cue; i++) { await until('!__brain.line', 20000); await ev(i => __n.fire('streak', { n: [3, 5, 10][i % 3] }), i); await sleep(4000); cue = msgs(mock, /^\[GAME\] Streak/).length > 0; }
  check('a game fact reaches her: always as a background note, and as a spoken [GAME] cue when nobody is speaking', /Streak: \d+ in a row\./.test(notes(mock)) && (cue || await ev(() => !!(__n.wv && __n.wv.leads)) /* n16: in clear rounds the reaction is said together with the next teaching line */), JSON.stringify(msgs(mock, /^\[GAME\]/).slice(0, 2)));
  check('she is told only what the game reported: every [GAME] cue is one of the page\'s own fact lines', msgs(mock, /^\[GAME\]/).every(t => /^\[GAME\] (Streak: \d+ in a row\.|\d+ clean \w+ lifts in a row\.|First clean \w+ lift|Finished the .+ step|The child finished the whole game)/.test(t)), msgs(mock, /^\[GAME\]/).length + ' cues');
  /* 3c: a quick button */
  await ev(() => document.getElementById('copen').click()); await sleep(300); const tapped = await ev(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Hi Nova'); if (b) b.click(); return !!b; }); await sleep(900);
  check('3c · the quick button "Hi Nova" goes to her as the player\'s own words (so she answers), not as a silent note', tapped && msgs(mock, /^Hi Nova$/).length === 1 && !/tapped the button "Hi Nova"/.test(notes(mock)), JSON.stringify(msgs(mock, /^Hi Nova$/)));
  /* the game ends: one goodbye, then the page closes the talk itself */
  await until('!__brain.line', 20000); await ev(() => __n.fire('done', {})); const off = await until('__brain.S.mode === "off"', 40000, 'closed after the game'); await sleep(500);
  const e1 = await ev(() => ({ ended: __brain.S.ended, lg: __lg, sock: __sock })), kinds = [...new Set(e1.lg.map(d => d.k + (d.ev ? ':' + d.ev : d.mode ? ':' + d.mode : d.k === 'mic' ? ':' + d.on : '')))];
  check('the game is over: one goodbye, then the talk is closed by the page (code 1000); no talk stays open', off && e1.ended === 'done' && msgs(mock, /^\[BYE\] The game is finished/).length === 1 && mock.find('socket_closed').filter(e => e.code === 1000).length >= 2 && e1.sock === 1, JSON.stringify({ ended: e1.ended, closed: mock.find('socket_closed').map(e => e.code) }));
  check('for the log add-on: socket new / open / talk / close, mode changes, cues, microphone on and off; no key, no address, no sound in them', ['voice.socket:new', 'voice.socket:open', 'voice.socket:talk', 'voice.socket:close', 'voice.mode:connecting', 'voice.mode:live', 'voice.mode:off', 'voice.cue', 'mic:true', 'mic:false'].every(k => kinds.includes(k)) && !/wss?:\/\/|signature|agent_id/i.test(JSON.stringify(e1.lg)) && JSON.stringify(e1.lg).length < 20000, kinds.join(' '));
  check('no page error on the door or in the game', !B.errs.length, B.errs[0] || ''); await B.close(); await mock.close();
}
async function direct() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready;
  for (const [what, note] of [['opened directly', null], ['with a note older than 10 minutes', { ageMin: 11, name: 'Maya', game: 'Wave', page: 't-wave' }], ['with a note for another game', { name: 'Maya', game: 'Freeze', page: 't-freeze' }]]) {
    const B = await open('t-wave', { note }); await B.p.click('#nocam'); await sleep(2500);
    const s = await B.ev(() => ({ off: __brain.off === true, parts: ['bb', 'bx', 'bmic', 'bwake', 'bcap', 'bkid', 'bbye', 'bfg', 'boff', 'bok'].filter(i => document.getElementById(i)), sock: __sock, gum: __gum, lmic: !!document.getElementById('lmic') && !document.getElementById('lmic').hidden, started: __n.api.started, blive: document.body.classList.contains('blive') }));
    check(`t-wave ${what}: nothing is open before the grown-up has said yes to the note on the page (no microphone, no talk) ([n20] the Wave asks like Up Groove)`, s.parts.includes('bok') && s.sock === 0 && s.gum === 0 && s.started && s.lmic && !s.blive && mock.conns === 0 && !B.errs.length, JSON.stringify(s)); await B.close(); }
  await mock.close();
}
async function leave() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('t-freeze', { note: { name: 'Maya', game: 'Freeze', page: 't-freeze' }, caps: { silence: 100 } }), { p, until, ev } = B;
  await B.start(); const live = await until('__brain.S.mode === "live"', 20000, 'live in Freeze'), v = mock.conn.vars;
  check('a game without a game file (Freeze) from a fresh note: live, page "game", the name, no second question', live && v.page === 'game' && v.child_name === 'Maya' && v.last_game === 'Freeze' && (await ev(() => __boks)) === 0, JSON.stringify({ page: v.page, name: v.child_name, game: v.last_game }));
  const r = await mock.conn.tool('start_game', { game: 'hands_high' }); check('in a game she cannot start a game of her own', /runs by itself/.test(r.result), r.result);
  await ev(() => document.getElementById('dhome').click()); await sleep(400); const closed = mock.find('socket_closed').some(e => e.code === 1000);
  check('"All games" in the middle of the game: the talk is closed by the page at once (code 1000)', closed, JSON.stringify(mock.find('socket_closed'))); await B.close(); await mock.close();
}
async function hidden() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('t-energy', { note: { name: '', game: 'Energy', page: 't-energy' }, caps: { silence: 100, hidden: 2 } }), { until, ev } = B;
  await B.start(); const live = await until('__brain.S.mode === "live"', 20000, 'live in Energy'); const v = mock.conn.vars;
  await ev(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  const off = await until('__brain.S.mode === "off"', 12000, 'closed when hidden'); await sleep(300); const s = await ev(() => ({ ended: __brain.S.ended, mic: !!__brain.micStream }));
  check('no name at the door = no name in the game; the page is hidden: the talk closes (test: 2 s, shipped 20 s; the microphone stops sending at once)', live && v.child_name === 'unknown' && /I'm with you! Let's go!|What's your name\?/.test(v.hello_line) /* [n23] Energy starts as a conversation now: she asks */ && off && s.ended === 'hidden' && !s.mic && mock.find('socket_closed').some(e => e.code === 1000), JSON.stringify({ ...s, name: v.child_name })); await B.close(); await mock.close();
}
async function twice() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('home-talk', { micWait: 1500, caps: { silence: 100 } }), { p, until, ev } = B;
  await ev(() => { begin(false); begin(false); }); await until('document.querySelector("#bokY")', 10000, 'grown-up check'); await sleep(1200); const boks = await ev(() => document.querySelectorAll('#bok').length);
  await ev(async () => { for (const e of [...document.querySelectorAll('#bokY')].reverse()) { e.click(); await new Promise(r => setTimeout(r, 30)); } }); await until('__brain.S.mode === "live"', 20000, 'live'); await sleep(2500);
  const s = await ev(() => ({ sock: __sock, gum: __gum, boks: __boks, mic: !!__brain.micStream, mode: __brain.S.mode }));
  check('3b · two starts while the grown-up check and the microphone question are open: ONE check, ONE microphone, ONE talk (before: two talks, one of them silent and paid)', boks === 1 && s.sock === 1 && s.gum === 1 && s.boks === 1 && s.mic && mock.conns === 1 && mock.find('conversation_initiation_client_data').length === 1, JSON.stringify({ ...s, talks: mock.conns })); await B.close(); await mock.close();
}
/* [n13, 29 Dec] the way back: live door -> game -> "All games" -> the SAME live door: live again, the name, the game just played, no hello from zero, no grown-up question; then a second game (Freeze) and its call */
async function back() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('home-talk', { caps: { silence: 100 } }), { p, until, kid, ev } = B, here = () => new URL(p.url()).searchParams.get('c');
  await p.click('#nocam'); await until('document.querySelector("#bokY")', 10000); await p.click('#bokY'); await until('__brain.S.mode === "live" && __brain.S.said.length > 0 && !__brain.line', 20000, 'hello');
  await kid(mock, "I'm Maya"); await until('__brain.mem.name === "Maya" && !__brain.line && __brain.S.said.length > 1', 15000, 'name'); await kid(mock, 'wave'); await p.waitForURL(/c=t-wave/, { timeout: 60000 }); await B.ready(); await B.start(); await until('__brain.S.mode === "live" && __brain.S.said.length > 0', 20000, 'live in Wave');
  await until('__says.some(s => s[1] === "w_hi")', 20000); await sleep(3500); const says = msgs(mock, /^\[SAY\]/); check('n13 · in the same visit the game does not introduce her again: no "I\'m Nova" in a [SAY] note', !says.some(t => /I'm Nova/.test(t)), JSON.stringify(says));
  await ev(() => document.getElementById('dhome').click()); await p.waitForURL(/c=home/, { timeout: 60000 }); await B.ready(); const door = here(); await B.start(); const live = await until('__brain.S.mode === "live"', 20000, 'live on the door again'); await until('__brain.S.said.length > 0 && !__brain.line', 15000); const v = mock.conn.vars, s = await ev(() => ({ boks: __boks, sock: __sock, gum: __gum, step: DOOR.step, panel: DOOR.panel, rec: __says.filter(x => /^d_/.test(x[1])).map(x => x[1]), note: sessionStorage.getItem('nova.live.v1') })), n = notes(mock);
  check('n13 · "All games" / "Play another game" goes back to the LIVE door (home-talk), live again: ONE new talk, no grown-up question, no recorded line', door === 'home-talk' && live && s.boks === 0 && s.sock === 1 && s.gum === 1 && !s.rec.length && mock.conns === 3, JSON.stringify({ door, ...s, talks: mock.conns }));
  check('n13 · she knows the name and the game just played, no hello from zero, no name question, the games are on the screen, still visit 1', v.child_name === 'Maya' && v.last_game === 'Wave' && /Maya/.test(v.hello_line) && /Wave/.test(v.hello_line) && !/what'?s your name|I'm Nova/i.test(v.hello_line) && +v.visits === 1 && s.panel === 'games' && /just came back from the game Wave/.test(n) && !s.note, v.hello_line);
  await kid(mock, 'freeze'); await p.waitForURL(/c=t-freeze/, { timeout: 60000 }); await B.ready(); await B.start(); const l2 = await until('__brain.S.mode === "live" && __brain.S.said.length > 0 && !__brain.line', 25000, 'live in the second game'); check('n13 · the second game of the visit is live too, no question', l2 && (await ev(() => __boks)) === 0 && mock.conn.vars.child_name === 'Maya' && mock.conn.vars.last_game === 'Freeze', mock.conn.vars.hello_line);
  await until('!__brain.line', 20000); mock.conn.say('This is a long line that she is still saying when the freeze call comes, so it has to stop.'); await until('!!__brain.line', 10000); await sleep(900); const fz = await ev(() => { __n.fire('freeze', { i: 1 }); return { line: !!__brain.line, cap: document.getElementById('bcap').textContent, vis: document.getElementById('bcap').style.opacity }; }); await sleep(700); const later = await ev(() => !!__brain.line); await ev(() => __n.fire('held', { i: 1 }));
  check('n13 · Freeze: her live line ends at the freeze call (one voice), its words stay on the screen, the rest of its sound is dropped', !fz.line && !later && /long line/.test(fz.cap) && fz.vis === '1', JSON.stringify(fz)); check('n13 · no page error', !B.errs.length, B.errs[0] || ''); await B.close(); await mock.close();
}
/* a grown-up's "no" holds for the visit: not asked again on the way back, one button turns it on. A game opened directly goes back to the recorded door */
async function no() {
  const mock = startMock({ port: MOCK, kid: [] }); await mock.ready; const B = await open('home-talk'), { p, until, ev } = B, here = () => new URL(p.url()).searchParams.get('c');
  await p.click('#nocam'); await until('document.querySelector("#bokN")', 10000); await p.click('#bokN'); const rec = await until('__says.some(s => s[1] === "d_hi")', 15000, 'her recorded hello'); await until('DOOR.step === "askName"', 20000); await ev(() => document.getElementById('dskip').click()); await until('DOOR.panel === "games"', 20000); await ev(() => document.querySelector('#dgames button[data-g=wave]').click()); await p.waitForURL(/c=t-wave/, { timeout: 60000 }); await B.ready(); await B.start(); await sleep(800); const off = await ev(() => __brain.off === true || __brain.S.mode === 'off' && __boks === 0) /* [n20] the Wave can ask by itself now; after a no in this visit it does not */;
  await ev(() => document.getElementById('dhome').click()); await p.waitForURL(/c=home/, { timeout: 60000 }); await B.ready(); await B.start(); await until('__says.some(s => s[1] === "d_back" || s[1] === "d_games")', 20000, 'recorded welcome back'); const s = await ev(() => ({ boks: __boks, b: document.getElementById('bx').textContent, live: __brain.S.mode })); check('n13 · "No, recorded lines" at the live door: not asked again in this visit, recorded voice on, one button to turn live voice on', rec && off && here() === 'home-talk' && s.boks === 0 && /Turn on live voice/.test(s.b) && s.live === 'off' && mock.conns === 0, JSON.stringify(s));
  await ev(() => document.querySelector('#bx button').click()); const asked = await until('document.querySelector("#bokY")', 8000); await B.close();
  const D = await open('t-wave'); await D.p.click('#nocam'); await sleep(800); await D.ev(() => document.getElementById('dhome').click()); await D.p.waitForURL(/c=home/, { timeout: 60000 }); await D.ready(); check('n13 · the button asks the grown-up; a game opened directly goes back to the recorded door (home), no brain there', asked && new URL(D.p.url()).searchParams.get('c') === 'home' && !(await D.ev(() => !!window.__brain)) && mock.conns === 0, D.p.url().split('?')[1].slice(0, 20)); await D.close(); await mock.close();
}
/* sound over her line that never became words: she asks once more on the screen; never when words came */
async function miss() {
  const mock = startMock({ port: MOCK, kid: [] , bargeIn: false }); await mock.ready; const B = await open('t-wave', { note: { name: 'Maya', game: 'Wave', page: 't-wave' }, caps: { silence: 100 } }), { until, ev } = B; await B.start(); await until('__brain.S.mode === "live" && __brain.S.said.length > 0 && !__brain.line', 25000);
  mock.conn.say('This is a line that she says to the end, whatever happens in the room.'); await until('!!__brain.line', 8000); await sleep(400); await ev(() => __kid.speak(700)); const seen = await until('__brain.S.missed > 0', 12000, 'noticed'); const gone = await ev(() => !/a bit louder/.test(document.getElementById("bmic").textContent) || document.getElementById("bmic").hidden);
  check('n13 · a sound over her line that the service did not turn into words is noticed; since 30 Dec no box about it in a game (nothing over his face)', seen && gone, ''); await B.close(); await mock.close();
}
/* the page starts by itself after the door; a tap while its sounds are still loading must not start the game a second time */
async function once() {
  for (const first of ['the page itself', 'the tap']) {
    const B = await open('t-freeze', { note: { name: 'Maya', game: 'Freeze', page: 'x' } }), { p, ev } = B; await p.route('**/live/fin.mp3', async r => { await sleep(3500); r.continue(); });
    await p.addInitScript(tap => { sessionStorage.setItem('nova.door.v1', JSON.stringify({ name: 'Maya', src: 'finger', at: Date.now(), door: 'home' })); if (tap) { const iv = setInterval(() => { if (window.ready) { clearInterval(iv); document.getElementById('nocam').click(); } }, 5); } }, first === 'the tap'); await p.reload(); await B.ready(); await ev(() => { window.__st = 0; __n.api.on('start', () => { window.__st++; }); });
    await sleep(1200); await ev(() => document.getElementById('nocam').click()); await B.until('__n.api.started', 15000); await sleep(4500); const s = await ev(() => ({ starts: __st, auto: DOOR.auto || '', hello: __says.filter(x => x[1] === 'hello2').length, dis: document.getElementById('nocam').disabled }));
    check('n13 · one start: ' + first + ' first, then a tap while the sounds still load', s.starts === 1 && s.hello <= 1 && !s.dis && (first === 'the tap' ? !s.auto : s.auto === 'finger'), JSON.stringify(s)); await B.close(); }
}
(async () => {
  const srv = await L.serve(PORT); PORT = srv.port; const runs = { carry, direct, leave, hidden, twice, back, no, miss, once }; let crash = '';
  for (const n of Object.keys(runs)) if (!ONLY.length || ONLY.includes(n)) { console.log('--- ' + n); OPEN.length = 0; try { await runs[n](); } catch (e) { crash = n + ': ' + e.message; check('run "' + n + '" finished', false, e.message); } for (const x of OPEN) await x.close().catch(() => { }); }
  await srv.close(); const bad = R.filter(r => !r.ok); console.log(JSON.stringify({ checks: R.length, pass: R.length - bad.length, fail: bad.map(b => b.name.slice(0, 80)), crash }));
  process.exit(bad.length ? 1 : 0);
})();
