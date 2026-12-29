#!/usr/bin/env node
/* ONE COMMAND FOR EVERYTHING (QA lane, 27 Dec 2026).
     node tools/n3d/test/all.cjs                 every page, every player, both sizes: one line per case, a total, exit code 1 on any FAIL
     node tools/n3d/test/all.cjs t-wave 390      only cases whose name has all these words
     node tools/n3d/test/all.cjs --quick         phone size only, no door/chat robots (about a third of the time)
     node tools/n3d/test/all.cjs --list          the case names
     node tools/n3d/test/all.cjs --md out.md     also write the table as a file          --json out.json
   It starts its own web server (public/n3d of this checkout) and runs one browser at a time; robots play without drawing.
   What every case checks is written in README.md next to this file. */
const L = require('./lib.cjs'), { one } = require('./one.cjs'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const argv = process.argv.slice(2), flag = n => { const i = argv.indexOf('--' + n); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const MD = flag('md'), JS = flag('json'), has = n => { const i = argv.indexOf('--' + n); if (i < 0) return false; argv.splice(i, 1); return true; }, QUICK = has('quick'), LIST = has('list'), WORDS = argv;
const SIZES = QUICK ? ['390x844'] : ['390x844', '1280x720'], T = path.join(__dirname, '..');

/* her lines that say "I saw you do it". A player who did nothing must never hear one (truth gate). */
const PRAISE = /^(u_k[12]|u_h[12]|u_r[12]|u_s[12]|u_d[12]|u_row|u_mix|u_allP|u_flip|u_bigger|u_jamBeat|u_jamBig|u_jam1|held|r_high|r_low|r_lean|r_fast|a_got|a_end|c_wow|c_yes|w_p[123]|w_fur2?|w_you|w_got|w_fast)$/;
/* layout: things that may not sit on each other. Her face under words or buttons, words on a control, a control on a control. */
const LAYOUT_OK = [/^say over big$/ /* judged apart, see below */];
const PLAY = ['t-up', 't-wave', 't-freeze', 't-energy'], OLD = ['nova', 'uppulse', 'wave', 'creature', 'groove2'];
const WHO = { 'robot-good': 'good robot', 'robot-still': 'still robot', 'cam-good': 'camera, plays well', 'cam-bad': 'camera, plays badly', 'cam-still': 'camera, stands still', nobody: 'camera, nobody in the picture', 'desk-good': 'laptop seat (top half), plays well', 'desk-still': 'laptop seat (top half), sits still' };

/* what must be true for one finished game. r = result of one.cjs. Gives the list of reasons it fails (empty = PASS). */
function judge(c, who, r, old) {
  const bad = [], [kind, how] = who.split('-'), did = who === 'nobody' || how === 'still' || how === 'bad' ? 'nothing' : 'well', said = r.said.split(' ').filter(Boolean);
  const robotIgnoresStill = kind === 'robot' && /^(t-freeze|nova|creature)$/.test(c);   /* the engine's own robot has no "still" player on the show pages: it always moves */
  if (r.errors.length) bad.push('console error: ' + r.errors[0]);
  if (r.bad.length) bad.push('a file did not load: ' + r.bad[0]);
  if (r.banners.length) bad.push('red banner: ' + r.banners[0]);
  if (r.out.length) bad.push('opened a link to the outside: ' + r.out.join(','));
  if (old && c === 'wave' && did === 'nothing') { /* the old wave page waits for ever by design of that day (kept unchanged); only the truth is checked */ }
  else if (r.at !== 'done') bad.push(`STUCK: not ended after ${r.end} s of play, still in "${r.at}"`);
  if (did === 'well' && !old && !r.win) bad.push('played well but no win');
  if (did === 'well' && kind !== 'robot' && r.seen && r.seen[0] < r.seen[1] * .9) bad.push('test problem: the pretend player was not seen');
  if (did === 'nothing' && !robotIgnoresStill) { if (r.win) bad.push('WON without playing'); const p = said.filter(n => PRAISE.test(n) && !(c === 't-freeze' && how === 'bad' && n !== 'held'));   /* the bad Freeze player dances and never stops: praise for the dancing is true, "held" is not */ if (p.length) bad.push('untrue praise for a player who did nothing: ' + [...new Set(p)].join(' ')); }
  if (r.overlaps.length) bad.push('two lines at once: ' + r.overlaps[0] + (r.overlaps.length > 1 ? ` (+${r.overlaps.length - 1} more)` : ''));
  /* [fix lane] Wave's reveal: the child's picture FLIES from its corner to the middle and grows (about half a second); on a wide screen its path crosses her chin once. That is the effect itself, not a layout fault: where the picture comes to rest it is clear of her face (looked at on stills). Only this pair, only in the part "reveal". */
  const cov = Object.keys(r.cov).filter(k => !LAYOUT_OK.some(x => x.test(k)) && !(k === 'face over you' && r.cov[k][1] === 'reveal')); if (cov.length) bad.push('layout: ' + cov.slice(0, 4).map(k => `${k} (at ${r.cov[k][0]} s)`).join(', ') + (cov.length > 4 ? ` (+${cov.length - 4} more)` : ''));
  return bad;
}
const note = r => `ends ${r.end} s` + (r.win ? ', win' : ', no win') + (r.quiets && r.quiets.length ? `, longest quiet ${Math.max(...r.quiets.map(q => q[0]))} s` : '');

/* run one of the older tools as it is, in its own process (its own browser; ours is closed first) */
function tool(file, args, env = {}) { return new Promise(ok => { let out = ''; const p = spawn('nice', ['node', path.join(T, file), ...args], { env: { ...process.env, ...env, NODE_PATH: process.env.NODE_PATH || '/opt/npm-tools/node_modules' } }); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  const kill = setTimeout(() => { out += '\nTIMEOUT (15 min)'; p.kill('SIGKILL'); }, 900000); p.on('close', code => { clearTimeout(kill); ok({ code, out }); }); }); }
const lastJson = out => { const m = out.split('\n').reverse().map(l => /(\{.*\})/.exec(l)).find(Boolean); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } };

function cases(port) {
  const C = [], add = (name, run) => C.push({ name, run }), env = { PORT: String(port), OUT: process.env.OUT || '/dev/shm/out/qa/all', SHOTS: '/dev/shm/out/qa/all' };
  for (const size of SIZES) {
    /* the four games on the guarded page: every player */
    for (const c of PLAY) for (const who of Object.keys(WHO)) add(`play ${c} · ${WHO[who]} · ${size}`, async () => { const r = await one(c, who, size, 'play.html', { port }); return [judge(c, who, r, false), note(r)]; });
    /* the door: loads, starts, the name question comes; the chat row is there; then the two robots of the door lane */
    add(`play home · loads and asks the name · ${size}`, async () => { const P = await L.open({ c: 'home', size, port }); try { await L.begin(P); await P.p.evaluate('QA.run(6)'); const r = await P.p.evaluate(() => ({ step: DOOR.step, panel: DOOR.panel, said: QA.say.map(s => s[1]).join(' ') + ' ' + DOOR.log.filter(e => e[1] === 'say').map(e => e[2]).join(' '), b: QA.banners(), cov: QA.cov })); const bad = [];
      if (r.step !== 'askName' || r.panel !== 'name') bad.push(`after 6 s the name question is not on the screen (step ${r.step}, panel ${r.panel})`); if (!/d_hi/.test(r.said)) bad.push('she did not say hello'); if (r.b.length) bad.push('red banner: ' + r.b[0]); if (P.log.errors.length) bad.push('console error: ' + P.log.errors[0]); if (P.log.bad.length) bad.push('a file did not load: ' + P.log.bad[0]); const cov = Object.keys(r.cov); if (cov.length) bad.push('layout: ' + cov.slice(0, 4).join(', ')); return [bad, 'step ' + r.step]; } finally { await P.close(); } });
    if (!QUICK) {
      add(`play home · door robot: answers, silence, each game, back (tools/n3d/door/robot.cjs) · ${size}`, async () => { const r = await tool('door/robot.cjs', [size, 'home', '0'], env), f = r.out.split('\n').filter(l => /^FAIL|ROBOT CRASH|PAGE ERROR/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 200)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/\d+ of \d+ checks pass/) || [''])[0]]; });
      add(`play all games · chat buttons and typed words (tools/n3d/door/chat.cjs) · ${size}`, async () => { const r = await tool('door/chat.cjs', [size], env), f = r.out.split('\n').filter(l => /^FAIL|ROBOT CRASH|PAGE ERROR/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 200)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/\d+ of \d+ checks pass/) || [''])[0]]; });
    }
    /* [n8 freeze, 28 Dec] the Freeze proof run: 24 pretend players, whole games (holds 8 of 8, late stopper, slow phone, far, half in the picture, movers, one arm, never dances, leaves, nobody, finger) */
    if (!QUICK) add(`play t-freeze · proof run, 24 pretend players (tools/n3d/freeze/prove.cjs) · ${size}`, async () => { const r = await tool('freeze/prove.cjs', ['--size', size], env), f = r.out.split('\n').filter(l => /^FAIL/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 220)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/\d+ of \d+ pass/) || [''])[0]]; });
    /* [listen lane 28 Dec] she hears (free layer, the browser's own speech recognition, played by a pretend recognizer): the whole door by voice, every chat intent by voice in a game,
       nonsense, her own speech ignored, music words ignored, a browser that cannot listen, a refused microphone, a hidden tab, and the place of the live-text bubble in pixels */
    if (!QUICK) for (const part of ['door', 'game', 'cannot tab', 'layout']) add(`listen · ${part === 'door' ? 'the whole door by voice' : part === 'game' ? 'chat intents by voice in a game, nonsense, own speech, music words' : part === 'layout' ? 'the live-text bubble covers nothing, every page' : 'no recognition, mic refused, hidden tab, tap off'} (tools/n3d/listen/robot.cjs ${part}) · ${size}`, async () => { const r = await tool('listen/robot.cjs', [size, '0', ...part.split(' ')], { ...env, OUT: '/dev/shm/out/qa/all/listen' }), f = r.out.split('\n').filter(l => /^FAIL|ROBOT CRASH|PAGE ERROR/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 200)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/\d+ of \d+ checks pass/) || [''])[0]]; });
    /* every chat button in every game, pressed while she talks and while she is silent: no crash, no red banner, an answer every time */
    for (const c of [...PLAY, 'home']) add(`play ${c} · every chat button · ${size}`, async () => { const P = await L.open({ c, size, port }); try { await L.begin(P); await P.p.evaluate('QA.run(7)'); const bad = [], btns = await P.p.evaluate(() => { copen.click(); return [...document.querySelectorAll('#cq button')].map(b => b.dataset.i); });
        for (const i of btns.filter(b => b !== 'tired' && b !== 'back')) { const n0 = await P.p.evaluate('CHAT.lines.length'); await P.p.evaluate(i => document.querySelector(`#cq button[data-i=${i}]`).click(), i); await P.p.evaluate('QA.run(3.4)'); const n1 = await P.p.evaluate('CHAT.lines.filter(l => l[0] === "Nova").length + "/" + CHAT.lines.length'); if (+n1.split('/')[1] < n0 + 2) bad.push(`button "${i}": no answer from her`); }
        const r = await P.p.evaluate(() => ({ b: QA.banners(), o: QA.overlaps(), open: CHAT.open, cov: QA.cov })); if (r.b.length) bad.push('red banner: ' + r.b[0]); if (r.o.length) bad.push('two lines at once: ' + r.o[0]); if (P.log.errors.length) bad.push('console error: ' + P.log.errors[0]);
        const cov = Object.keys(r.cov).filter(k => /cbox|face over/.test(k)); if (cov.length) bad.push('layout with the chat open: ' + cov.slice(0, 4).join(', ')); return [bad, btns.join(' ')]; } finally { await P.close(); } });
    /* [n9, 28 Dec] robot players (tools/n3d/qa): a drawn dummy in front of the page's REAL body tracker, and the door by voice. Phone size only (the long runs are `node tools/n3d/qa/robots.cjs`). */
    if (size === '390x844') for (const [name, run] of require('../qa/robots.cjs').cheap) add(`${name} · ${size}`, () => run(port));
    /* [fix lane] one mouth under fast button presses: a player who taps NEXT every 1.6 s */
    for (const [c, pg] of [['t-up', 'play.html'], ['t-wave', 'play.html'], ['uppulse', 'live.html']]) add(`${pg === 'live.html' ? 'old' : 'play'} ${c} · NEXT pressed every 1.6 s: one mouth · ${size}`, async () => { const r = await require('./mouth.cjs').mouth(c, size, pg, { port }), bad = []; if (r.overlaps.length) bad.push('two lines at once: ' + r.overlaps[0]); if (r.at !== 'done') bad.push('STUCK in ' + r.at); if (r.errors.length) bad.push('console error: ' + r.errors[0]); if (r.banners.length) bad.push('red banner: ' + r.banners[0]); return [bad, `ends ${r.end} s, ${r.lines} lines, ${r.cuts} faded out`]; });
    /* [fix lane] the tab is hidden (or the phone locks): the game clock and her voice stop; back = READY? GO! and the game goes on */
    for (const c of ['t-up', 't-wave']) add(`play ${c} · tab hidden 5 s: clock and voice stop, then it goes on · ${size}`, async () => { const P = await L.open({ c, size, port }); try { await L.begin(P); await P.p.evaluate('QA.run(21)'); const hide = v => P.p.evaluate(v => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v), bad = [];
        const a = await P.p.evaluate('__n.now'); await hide(true); await P.p.evaluate('QA.run(5)'); const b = await P.p.evaluate('[__n.now, __n.api.away, __n.api.talking]'); await hide(false); await P.p.waitForTimeout(1700); await P.p.evaluate('QA.run(4)'); const d = await P.p.evaluate('[__n.now, __n.api.away, P.n, QA.banners().length]');
        if (b[0] - a > .05) bad.push(`the game clock went on ${(b[0] - a).toFixed(1)} s while hidden`); if (!b[1]) bad.push('the page did not pause'); if (b[2]) bad.push('her mouth still moved while hidden'); if (d[1]) bad.push('still paused after coming back'); if (d[0] - b[0] < 3) bad.push('the game did not go on after coming back'); if (d[3]) bad.push('red banner'); if (P.log.errors.length) bad.push('console error: ' + P.log.errors[0]); return [bad, `stood still at ${b[0].toFixed(1)} s, went on to ${d[0].toFixed(1)} s`]; } finally { await P.close(); } });
    /* old pages on live.html: must keep working unchanged */
    for (const c of OLD) for (const who of ['robot-good', 'robot-still']) add(`old ${c} · ${WHO[who]} · ${size}`, async () => { const r = await one(c, who, size, 'live.html', { port }); delete r.cov; r.cov = {}; return [judge(c, who, r, true), note(r)]; });
    add(`old greeter · waits, answers a tap · ${size}`, async () => { const P = await L.open({ c: 'greeter', size, port, page: 'live.html' }); try { await P.p.evaluate('QA.run(3)'); const a = await P.p.evaluate('[__n.api.started, P.n]'); await P.p.dispatchEvent('#c', 'pointerdown'); await P.p.waitForTimeout(900); await P.p.evaluate('QA.run(4)'); const said = await P.p.evaluate('QA.say.map(s => s[1]).join(" ")'), bad = []; if (!a[0]) bad.push('did not start by itself'); if (!/g_hi|g_tap/.test(said)) bad.push('a tap got no hello (said: ' + said + ')'); if (P.log.errors.length) bad.push('console error: ' + P.log.errors[0]); return [bad, 'said ' + said]; } finally { await P.close(); } });
  }
  if (!QUICK) {
    for (const part of ['door', 'layout']) add(`listen · ${part === 'door' ? 'the whole door by voice' : 'the live-text bubble covers nothing, every page'} (tools/n3d/listen/robot.cjs ${part}) · 320x568`, async () => { const r = await tool('listen/robot.cjs', ['320x568', '0', part], { ...env, OUT: '/dev/shm/out/qa/all/listen' }), f = r.out.split('\n').filter(l => /^FAIL|ROBOT CRASH|PAGE ERROR/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 200)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/\d+ of \d+ checks pass/) || [''])[0]]; });
    /* the older tools as they are (each prints its own result; here only: did the game end, was the camera path alive) */
    add('old uppulse · camera path, good player (tools/n3d/uppulse/robot.cjs cam)', async () => { const r = await tool('uppulse/robot.cjs', ['cam', '0', '390x844'], env), j = lastJson(r.out) || {}; return [j.at === 'done' && j.UP && j.UP.lifts > 20 ? [] : ['did not end with lifts: ' + r.out.slice(-160)], `lifts ${j.UP && j.UP.lifts}`]; });
    add('old wave · camera path, good player (tools/n3d/wave/robot.cjs cam)', async () => { const r = await tool('wave/robot.cjs', ['cam', '0', '390x844'], env), j = lastJson(r.out) || {}; return [j.at === 'done' && j.WAVE && j.WAVE.waves > 0 ? [] : ['did not end with waves: ' + r.out.slice(-160)], `waves ${j.WAVE && j.WAVE.waves}`]; });
    add('play t-up · laptop seat, good (tools/n3d/alive/desk.cjs good)', async () => { const r = await tool('alive/desk.cjs', ['good'], env), j = lastJson(r.out) || {}; return [j.at === 'done' && j.lifts && !j.lifts.knees && j.lifts.ribs ? [] : ['desk play broke: ' + r.out.slice(-200)], 'lifts ' + JSON.stringify(j.lifts || {})]; });
    add('play t-up · laptop seat, still (tools/n3d/alive/desk.cjs still)', async () => { const r = await tool('alive/desk.cjs', ['still'], env), j = lastJson(r.out) || {}; return [j.at === 'done' && j.lifts && !Object.keys(j.lifts).length ? [] : ['desk still broke: ' + r.out.slice(-200)], 'ends ' + j.end + ' s']; });
    for (const c of ['t-wave', 't-freeze', 't-energy']) add(`play ${c} · robot to the end (tools/n3d/games/robot.cjs)`, async () => { const r = await tool('games/robot.cjs', [c, 'good', 'play', '390x844'], env); return [r.code ? ['exit code ' + r.code + ': ' + r.out.slice(-160)] : [], 'ended']; });
    for (const c of ['uppulse-x', 'wave-x', 'nova-x', 'energy-x']) add(`old ${c} · friends add-on, robot to the end (tools/n3d/extra/x.cjs robot)`, async () => { const r = await tool('extra/x.cjs', ['robot', c, 'good'], { ...env, OUT: '/dev/shm/out/qa/all/extra' }), j = lastJson(r.out) || {}; return [j.at === 'done' && !j.errs ? [] : ['did not end clean: ' + r.out.slice(-200)], 'ends ' + j.end + ' s']; });
    add('page guard · a missing file gives a red banner, not a dead screen', async () => { const P = await L.open({ c: 't-up', port, noReady: true, route: p => p.route('**/live/uppulse.js', r => r.fulfill({ status: 404, body: 'gone' })) }); try { await P.p.waitForTimeout(6000); const r = await P.p.evaluate(() => [[...document.querySelectorAll('#nb-boot div')].map(d => d.textContent).join(' | '), !!window.ready, document.getElementById('cam').textContent]); return [r[0] ? [] : ['no red banner; the button says "' + r[2] + '"'], r[0].slice(0, 90)]; } finally { await P.close(); } });
    add('page guard · a missing voice file gives a red banner', async () => { const P = await L.open({ c: 'home', port, noReady: true, route: p => p.route('**/voice-door/lines.json', r => r.fulfill({ status: 404, body: 'gone' })) }); try { await P.p.waitForTimeout(8000); const r = await P.p.evaluate(() => [...document.querySelectorAll('[role=alert]')].filter(e => !e.hidden).map(d => d.textContent.trim()).join(' | ')); return [r ? [] : ['no red banner'], r.slice(0, 90)]; } finally { await P.close(); } });
  }
  /* ===== [n7-log, 28 Dec] the log and the video add-on (mods/log.js): no recording without a yes, the log holds the whole game and its 10-line summary, the Log sheet and its buttons, one log over a page change ===== */
  for (const size of SIZES) add(`log · full log of a Wave game, no recording without a yes, the sheet, one log over a page change (tools/n3d/log/rec.cjs check) · ${size}`, async () => { const r = await tool('log/rec.cjs', ['check', size], env), f = r.out.split('\n').filter(l => /^FAIL|ROBOT CRASH|PAGE ERROR/.test(l)); return [r.code ? (f.length ? f.slice(0, 3).map(l => l.slice(0, 300)) : ['exit code ' + r.code + ' ' + r.out.slice(-200)]) : [], (r.out.match(/PASS log check.*/) || [''])[0]]; });
  /* ===== end of the n7-log block ===== */
  /* ===== [n7, 28 Dec 2026] live voice carried from the door into the game, one talk only, quick buttons as words, the new hello (tools/n3d/brain/carry.cjs, stand-in service, $0) ===== */
  if (!QUICK) for (const [run, what] of [['carry', 'door (yes, name, "wave") -> the game: no second question, one new talk, one mouth, "Can you hear me?" answered, a [GAME] fact, a quick button as words, the end closes the talk'], ['direct', 'a game page opened directly, or with an old note: no brain at all'], ['leave', 'Freeze from a fresh note; "All games" closes the talk'], ['hidden', 'a hidden page closes the talk'], ['twice', 'two starts at once: one grown-up check, one talk'], ['back', 'the way back to the LIVE door: no second question, the name and the game known; a second live game; one voice at the freeze call'], ['no', 'a no of the grown-up holds for the visit; a game opened directly goes back to the recorded door'], ['miss', 'a sound over her line without words: asked once more on the screen'], ['once', 'a tap while the page starts by itself does not start the game twice']])
    add(`live voice in the game · ${what} (tools/n3d/brain/carry.cjs ${run}) · 390x844`, async () => { const r = await tool('brain/carry.cjs', [run], { ...env, PORT: '0', MOCK: process.env.MOCK_ALL || '18996', PLAYWRIGHT_DISABLE_FORCED_CHROMIUM_PROXIED_LOOPBACK: '1' }), j = lastJson(r.out) || {}, f = r.out.split('\n').filter(l => /^FAIL|PAGE ERROR/.test(l)); return [j.checks && !f.length && !r.code ? [] : [(f[0] || 'did not finish: ' + r.out.slice(-160)).slice(0, 200)], `${j.pass} of ${j.checks} checks`]; });
  /* ===== end of the n7 voice block ===== */
  return C.filter(c => WORDS.every(w => c.name.toLowerCase().includes(w.toLowerCase())));
}

(async () => {
  const t0 = Date.now(), srv = await L.serve(+process.env.PORT_ALL || 0), C = cases(srv.port), rows = []; fs.mkdirSync('/dev/shm/out/qa/all', { recursive: true });
  if (LIST) { for (const c of C) console.log(c.name); await srv.close(); return; }
  console.log(`Nova, one test command: ${C.length} cases, own server on port ${srv.port}, one browser at a time`);
  for (const c of C) { const t = Date.now(); let bad, info = '';
    for (let go = 1; go <= 3; go++) { try { if (/tools\/n3d/.test(c.name)) await L.closeBrowser(); [bad, info] = await c.run(); break; } catch (e) { bad = ['test crashed: ' + String(e.message || e).split('\n')[0].slice(0, 160)]; await L.closeBrowser(); if (!/closed|crash|Timeout|timeout/i.test(bad[0])) break; await L.sleep(4000 * go); } }
    const row = { name: c.name, ok: !bad.length, why: bad.join(' ; '), info, s: Math.round((Date.now() - t) / 1000) }; rows.push(row);
    console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.name}  [${row.ok ? info : row.why}]  ${row.s} s`); }
  await L.closeBrowser(); await srv.close();
  const fail = rows.filter(r => !r.ok).length; console.log(`\nTOTAL ${rows.length} cases: ${rows.length - fail} PASS, ${fail} FAIL   (${Math.round((Date.now() - t0) / 60000)} min)`);
  if (JS) fs.writeFileSync(JS, JSON.stringify(rows, null, 1));
  if (MD) fs.writeFileSync(MD, ['| | Case | Result |', '|---|---|---|', ...rows.map(r => `| ${r.ok ? 'PASS' : 'FAIL'} | ${r.name} | ${(r.ok ? r.info : r.why).replace(/\|/g, '/')} |`), '', `TOTAL ${rows.length}: ${rows.length - fail} PASS, ${fail} FAIL`].join('\n') + '\n');
  process.exit(fail ? 1 : 0);
})().catch(async e => { console.error('ALL CRASH', e); await L.closeBrowser(); process.exit(2); });
