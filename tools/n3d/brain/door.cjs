#!/usr/bin/env node
/* The $0 proof of the LIVE door conversation: page home-talk with the brain pointed at the local stand-in (mock-el.cjs). No ElevenLabs call.
   Run:  NODE_PATH=/opt/npm-tools/node_modules PORT=8981 MOCK=18981 node tools/n3d/brain/door.cjs [off voice silence finger]
   off = the page as shipped stays out · voice = name, interruption and pick by voice · silence = she invites, never picks, bad tool calls are refused,
   then the recorded layer carries on · finger = typed name, tapped game and chat text while live voice is on. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), mockEl = require('./mock-el.cjs');
const PORT = process.env.PORT || 8981, MOCK = +(process.env.MOCK || 18981), OUT = process.env.OUT || '/dev/shm/out/door', TMP = process.env.TMPDIR || '/dev/shm/tmp', ONLY = process.argv.slice(2), SLOW = +(process.env.SLOW || 3);
const sleep = ms => new Promise(r => setTimeout(r, ms)), R = { checks: [] }, check = (name, ok, detail = '') => { R.checks.push({ name, ok: !!ok, detail: String(detail) }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + detail + ']' : '')); return !!ok; };
const WS = `ws://127.0.0.1:${MOCK}/v1/convai/conversation?agent_id=mock`;
function inject() {   /* a microphone the test can drive ("the kid"), and a count of microphone asks and sockets */
  const AC0 = window.AudioContext; window.__gum = 0; window.__sock = 0; const W0 = window.WebSocket; window.WebSocket = class extends W0 { constructor(...a) { super(...a); window.__sock++; } };
  navigator.mediaDevices.getUserMedia = async () => { window.__gum++; const ac = new AC0(), o = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); o.type = 'sawtooth'; o.frequency.value = 220; g.gain.value = 0; o.connect(g); g.connect(d); o.start();
    window.__kid = { speak(ms) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.5, t); g.gain.setValueAtTime(0, t + ms / 1000); } }; return d.stream; };
}
async function open(live, mutate, size = [390, 844]) {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(TMP, 'door-prof-')), { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], viewport: { width: size[0], height: size[1] } });
  const p = ctx.pages()[0] || await ctx.newPage(), errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('  PAGE ERROR', e.message.slice(0, 200)); }); await ctx.addInitScript(inject);
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  if (live) await p.route('**/live/home-talk.json', r => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../public/n3d/live/home-talk.json'), 'utf8')); j.mods = j.mods.filter(m => m !== 'guard'); j.brain = { ...j.brain, ws: WS, consent: false, ...(mutate || {}) }; r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) }); });
  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?c=home-talk&brainlog=1`); const ready = async () => { await p.waitForFunction('window.ready', null, { timeout: 180000 }); await p.evaluate(() => { const r = __n.renderer; window.__rr = r.render; r.render = function () { }; }); }; await ready();
  const until = async (fn, ms = 15000, label = '') => { try { await p.waitForFunction(fn, null, { timeout: ms * SLOW, polling: 50 }); return true; } catch (e) { console.log('  (never true: ' + (label || fn) + ')'); return false; } };
  const still = async name => { await p.evaluate(() => new Promise(r => { __n.renderer.render = window.__rr; requestAnimationFrame(() => requestAnimationFrame(r)); })); await p.screenshot({ path: `${OUT}/talk-${name}.jpg`, type: 'jpeg', quality: 84 }); await p.evaluate(() => { __n.renderer.render = function () { }; }); };
  const kid = async (mock, text, ms = 700) => { mock.conn.kidQ.push(text); await p.evaluate(m => __kid.speak(m), ms); };
  return { ctx, p, errs, until, still, kid, ready, ev: (f, a) => p.evaluate(f, a), close: () => ctx.close() };
}
const tools = mock => mock.find('client_tool_call').map(e => e.tool_name + ':' + JSON.stringify(e.parameters)), results = mock => mock.find('client_tool_result').map(e => e.result);

async function off() {   /* the page exactly as it ships: no address, so no microphone, no socket, and the recorded door runs */
  const b = await open(false), { p, until, ev } = b; await p.click('#nocam'); await until('DOOR.step === "askName"', 20000, 'door asked the name');
  const s = await ev(() => ({ off: __brain.off === true, gum: __gum, sock: __sock, line: (document.getElementById('boff') || {}).textContent, last: DOOR.last, voice: DOOR.voice, mic: !cmic.hidden && cmic.textContent, badge: cst.textContent }));
  check('home-talk as shipped: live voice stays out (no microphone ask, no socket), one line for grown-ups', s.off && s.gum === 0 && s.sock === 0 && /live voice is off/i.test(s.line || ''), `microphone asks ${s.gum}, sockets ${s.sock}, "${s.line}"`);
  check('home-talk as shipped: the recorded door runs (she asked the name) and the page says she cannot hear', s.last === 'd_hi' && s.voice === 'script' && /can't hear you yet/.test(s.mic || ''), `line ${s.last} · badge "${s.badge}" · "${s.mic}"`);
  check('no page errors (off)', b.errs.length === 0, b.errs.join(' | ')); await b.close();
}
async function voice() {
  const mock = mockEl.start({ port: MOCK, kid: [], think: 250 }); await mock.ready; const b = await open(true, { caps: { silence: 100 } }), { p, until, still, ev, kid } = b;
  await p.click('#nocam'); check('live voice connects on the door page', await until('__brain.S.mode === "live" && DOOR.voice === "live"', 20000, 'live'));
  const v = (mock.find('conversation_initiation_client_data')[0] || {}).dynamic_variables || {};
  check('the agent is told it is on the door, and which games exist', v.page === 'door' && v.games === 'Up Groove, Wave, Freeze, Energy' && /What should I call you/.test(v.hello_line), JSON.stringify({ page: v.page, games: v.games, hello: v.hello_line }));
  await until('__brain.S.lines > 0 && !__brain.line', 15000, 'hello said'); let d = await ev(() => ({ step: DOOR.step, panel: DOOR.panel, says: DOOR.log.filter(e => e[1] === 'say').length, mic: cmic.hidden, badge: cst.textContent }));
  check('ONE voice: her live voice asked the name; the door said no recorded line and shows the name box', d.step === 'askName' && d.panel === 'name' && d.says === 0, `step ${d.step}, recorded lines ${d.says}`);
  check('the badge shows the live state and the "can\'t hear you" line is gone', d.mic === true && /Listening|Thinking|Talking|Watching/.test(d.badge), `badge "${d.badge}"`);
  /* the name by voice */
  await kid(mock, "I'm Maya"); await until('__brain.S.heard.length > 0', 8000, 'transcript'); const dots = await ev(() => DOOR.log.length >= 0 && document.getElementById('dheard').textContent);
  check('name by voice: tool set_name -> event name -> the name is on the screen', await until('DOOR.mem.name === "Maya" && !dchip.hidden', 10000, 'name') && tools(mock).some(t => /^set_name:.*Maya/.test(t)), tools(mock).join(' ') + ' -> ' + results(mock).join(' | '));
  check('what the child said shows as live text', /I'm Maya/.test(await ev(() => dheard.textContent)) && await ev(() => CHAT.lines.some(l => l[0] === 'You' && /Maya/.test(l[1]) && l[2] === 'voice')), `heard bubble "${await ev(() => dheard.textContent)}" (first "${dots}")`); await still('01-heard-name');
  await until('__brain.S.said.some(t => /Maya/.test(t)) && !__brain.line', 12000, 'reaction'); d = await ev(() => ({ step: DOOR.step, panel: DOOR.panel, said: __brain.S.said.slice(-1)[0], chat: CHAT.lines.filter(l => l[0] === 'Nova').map(l => l[1]) }));
  check('she reacts to the name and offers the games; the buttons are there; her words are text in the chat', /Maya/.test(d.said) && /Wave/.test(d.said) && d.step === 'askGame' && d.panel === 'games' && d.chat.some(t => /Maya/.test(t)), `"${d.said}"`); await still('02-games-offered');
  /* interruption: the child talks over her, she stops at once */
  const LONG = 'This is a very long line that she will not finish, because the child starts to talk right in the middle of it, okay?'; mock.conn.say(LONG); await until('!!__brain.line', 6000, 'long line'); await sleep(700);
  mock.conn.kidQ.push('wait wait'); const t0 = await ev(() => { __kid.speak(900); return performance.now(); }); await until('__brain.S.int && __brain.S.int.at > ' + t0, 6000, 'barge-in'); const it = await ev(t => ({ ms: +(__brain.S.int.at - t).toFixed(0), line: !!__brain.line, mouth: __n.api.talking, shown: __brain.S.said.slice(-1)[0] }), t0);
  check('interruption: her sound and mouth stop when the child talks over her', !it.line && it.ms < 1500 && !new RegExp('okay\\?$').test(it.shown || ''), `stopped ${it.ms} ms after the child started (the stand-in service needs about 110 ms of that)`);
  await until('__brain.S.heard.some(h => /wait wait/.test(h[1])) && !__brain.line', 10000, 'after barge'); d = await ev(() => ({ step: DOOR.step, going: DOOR.going })); check('after the interruption the door still waits for the child (nothing opened)', d.step === 'askGame' && !d.going);
  /* the pick by voice */
  await sleep(600); await kid(mock, 'the wave one!'); const nav = p.waitForNavigation({ timeout: 60000 * SLOW }).catch(() => null);
  check('pick by voice: tool pick_game -> event pick -> the button lights up', await until('DOOR.step === "picked" && DOOR.pick === "wave"', 10000, 'picked') && tools(mock).some(t => /^pick_game:.*wave/.test(t)), tools(mock).slice(-1)[0] + ' -> ' + results(mock).slice(-1)[0]);
  await nav; await b.ready(); const u = new URL(p.url()).searchParams.get('c'), said = mock.find('say').map(e => e.text).slice(-1)[0], hi = await ev(() => (document.querySelector('#go .dhi') || {}).textContent);
  check('after her short line the right game page opens, with the name', u === 't-wave' && /Wave/.test(said) && /Maya/.test(hi || ''), `page ${u} · she said "${said}" · start screen "${hi}"`);
  check('no page errors (voice)', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}
async function silence() {
  const mock = mockEl.start({ port: MOCK, kid: [], think: 200 }); await mock.ready; const b = await open(true, { caps: { silence: 3, nudges: 3 } }), { p, until, ev, kid } = b;
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 20000, 'live'); await until('__brain.S.lines > 0 && !__brain.line', 15000, 'hello');
  await kid(mock, "I'm Maya"); await until('DOOR.step === "askGame"', 12000, 'name');
  /* the service itself misbehaves: the page refuses (code owns the step change) */
  await until('!__brain.line', 8000); const r1 = await mock.conn.tool('pick_game', { game: 'up' }), r2 = await mock.conn.tool('set_name', { name: 'Zoe' }), r3 = await mock.conn.tool('pick_game', { game: 'chess' }); let d = await ev(() => ({ step: DOOR.step, going: DOOR.going, name: DOOR.mem.name }));
  check('a pick the child never said is refused (she cannot choose for the child)', /^Not opened/.test(r1.result) && d.step === 'askGame' && !d.going, r1.result);
  check('a name the child never said is refused', /^Not saved/.test(r2.result) && d.name === 'Maya', r2.result); check('a game that does not exist is refused', /^No such game/.test(r3.result), r3.result);
  /* silence: nudges from the one boss, no pick, no page change; then live voice ends and the recorded door carries on waiting */
  check('silence: she invites again by live voice (nudges 1, 2, 3)', await until(() => __brain.S.nudges >= 3, 30000, 'nudges') && mock.find('user_message').filter(e => /^\[NUDGE\]/.test(e.text)).length >= 3, mock.find('user_message').map(e => e.text).join(' · '));
  check('silence: live voice then ends by itself and the door stays', await until('DOOR.voice === "script" && __brain.S.mode === "off"', 40000, 'voice off'), await ev(() => DOOR.log.filter(e => e[1] === 'voice').map(e => e[2]).join(' | ')));
  check('silence: the recorded layer carries on from the same step and invites again', await until(() => DOOR.log.some(e => e[1] === 'invite again'), 30000, 'recorded invite'), await ev(() => DOOR.log.filter(e => e[1] === 'say' || e[1] === 'invite again').map(e => e[2]).join(', ')));
  d = await ev(() => ({ step: DOOR.step, going: DOOR.going, c: new URL(location.href).searchParams.get('c'), mic: !cmic.hidden })); check('silence: never a pick, never another page; the page says again that she cannot hear', d.step === 'askGame' && !d.going && d.c === 'home-talk' && !tools(mock).some(t => /^pick_game:.*(wave|freeze|energy)/.test(t)) && d.mic, `step ${d.step}, page ${d.c}`);
  check('no page errors (silence)', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}
async function finger() {
  const mock = mockEl.start({ port: MOCK, kid: [], think: 200 }); await mock.ready; const b = await open(true, { caps: { silence: 100 } }), { p, until, still, ev } = b;
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 20000, 'live'); await until('__brain.S.lines > 0 && !__brain.line', 15000, 'hello');
  await p.fill('#din', 'maya'); await p.click('#dok');
  check('typed name while live: the fact goes to her as a [DOOR] note and she reacts with the name', await until(() => __brain.S.said.some(t => /Maya/.test(t)), 15000, 'typed name reaction') && mock.find('user_message').some(e => /^\[DOOR\] The child typed their name: Maya/.test(e.text)) && !tools(mock).length, mock.find('user_message').map(e => e.text).join(' · '));
  await until('!__brain.line', 10000); await p.click('#copen'); await p.fill('#cin', 'do you like dancing?'); await p.click('#csend');
  check('typed chat while live: the words go to her live brain as the child\'s turn, and her answer is text in the box', await until(() => { const i = CHAT.lines.findIndex(l => l[0] === 'You' && /dancing/.test(l[1])); return i >= 0 && CHAT.lines.slice(i + 1).some(l => l[0] === 'Nova'); }, 12000, 'answer') && mock.find('user_message').some(e => e.text === 'do you like dancing?'), await ev(() => CHAT.lines.slice(-2).map(l => l[0] + ': ' + l[1]).join(' / '))); await still('03-chat-live');
  await p.click('#cx'); await until('!__brain.line', 10000); const nav = p.waitForNavigation({ timeout: 60000 * SLOW }).catch(() => null); await p.click('#dgames button[data-g=freeze]');
  await nav; await b.ready(); const u = new URL(p.url()).searchParams.get('c'), note = mock.find('user_message').map(e => e.text).filter(t => /game button/.test(t))[0], last = mock.find('say').map(e => e.text).slice(-1)[0];
  check('tapped game while live: she is told, says her line, then the game opens', u === 't-freeze' && /Freeze/.test(note || '') && /Freeze/.test(last || ''), `page ${u} · note "${note}" · she said "${last}"`);
  check('no page errors (finger)', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}
(async () => { fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true }); const RUNS = { off, voice, silence, finger };
  for (const n of Object.keys(RUNS)) if (!ONLY.length || ONLY.includes(n)) { console.log('-- run ' + n); try { await RUNS[n](); } catch (e) { check('run ' + n + ' finished', false, String(e && e.message || e).slice(0, 300)); } }
  const bad = R.checks.filter(c => !c.ok).length; console.log(`\nbrain door: ${R.checks.length - bad} of ${R.checks.length} checks pass`); fs.writeFileSync(`${OUT}/brain-door${ONLY.length ? '-' + ONLY.join('-') : ''}.json`, JSON.stringify(R, null, 1)); process.exit(bad ? 1 : 0); })();
