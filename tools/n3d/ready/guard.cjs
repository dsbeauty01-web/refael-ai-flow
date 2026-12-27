// Tests of the safety add-on (live/mods/guard.js) and of what leaves the phone. One browser per case.
//   node guard.cjs            all cases        node guard.cjs decline accept   only these
// Stills go to $OUT/shots (default /dev/shm/out/ready/shots), the result table to $OUT/guard.json.
// The camera is Chromium's fake camera (a test pattern, no person), the tracker is the real MediaPipe, served from the local npm copy.
const { open, shot, sleep, until, closeAll, OUT, fs } = require('./lib.cjs');
let CASE = ''; const R = [], T = (name, ok, info = '') => { R.push({ case: CASE, name, ok: !!ok, info: String(info).slice(0, 300) }); console.log((ok ? 'pass ' : 'FAIL ') + name + (info !== '' ? '  [' + String(info).slice(0, 200) + ']' : '')); };
const G = p => p.locator('#guard'), btn = (p, t) => G(p).getByRole('button', { name: t, exact: true });
const state = p => p.evaluate(() => ({ ...GUARD.state, gum: __gum.length, gumArgs: __gum, started: __n.api.started, src: __n.pl.src, go: !document.getElementById('go').hidden, banners: GUARD.banners.slice(), out: __out.slice(), declined: GUARD.declined, asked: GUARD.asked, blocked: GUARD.blocked, opened: GUARD.opened }));
// the grown-up check: read the sum on the card and tap the answer on its keypad
async function solve(p) { const q = await G(p).locator('.q b').innerText(), m = q.match(/(\d+)\s*\u00d7\s*(\d+)/), a = String(+m[1] * +m[2]); for (const d of a) await G(p).locator('.keys').getByRole('button', { name: d, exact: true }).click(); return a; }
// film mode: the browser draws no pictures by itself, so Playwright's own waiting is slow there; read and tap straight in the page
const cardText = p => p.evaluate(() => { const c = document.getElementById('guard').shadowRoot.querySelector('.card'); return c ? c.innerText : ''; });
const tap = (p, t) => p.evaluate(t => { const b = [...document.getElementById('guard').shadowRoot.querySelectorAll('button')].find(b => !b.hidden && (t instanceof RegExp ? t.test(b.textContent) : b.textContent === t)); if (!b) throw new Error('no button ' + t); if (b.disabled) throw new Error('button is locked: ' + t); b.click(); }, t);
const solveFilm = p => p.evaluate(() => { const r = document.getElementById('guard').shadowRoot, m = r.querySelector('.q b').innerText.match(/(\d+)\s*\u00d7\s*(\d+)/), a = String(+m[1] * +m[2]); for (const d of a) [...r.querySelectorAll('.keys button')].find(b => b.textContent === d).click(); return a; });
// play (robot, no drawing: software drawing of every step would take minutes) until the break starts; gives the seconds played
const toBreak = p => p.evaluate(() => { const R = __n.renderer.render; __n.renderer.render = () => { }; let n = 0; while (!GUARD.state.why.includes('break') && n < 900) { step(1 / 30); n++; } __n.renderer.render = R; return n / 30; });
const hide = (p, h) => p.evaluate(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
const net = log => { const hosts = {}, bad = []; for (const [m, u, body, type] of log.req) { const h = u.startsWith('blob:') || u.startsWith('data:') ? u.slice(0, 5) : new URL(u).host; hosts[h] = (hosts[h] || 0) + 1; if (m !== 'GET' || body) bad.push(m + ' ' + u.slice(0, 80) + ' body ' + body); } return { hosts, bad, n: log.req.length }; };

const CASES = {
  /* a grown-up says no: nothing starts, the camera is never asked for */
  async decline() {
    const { b, p, log } = await open('safe2', { film: false, bot: false, cam: true });
    T('safe page: guard loaded, no banner at load', await p.evaluate('!!window.GUARD && GUARD.banners.length === 0 && __n.MODS.length === 1'));
    await shot(p, 'start_screen');
    await p.locator('#cam').click(); await G(p).locator('.card').waitFor();
    T('tap on "Play with my camera" shows the grown-up gate', await G(p).locator('.card').isVisible());
    T('gate: the yes button is locked until the grown-up check is solved', await btn(p, 'Yes, turn on the camera').isDisabled());
    const text = await G(p).locator('.card').innerText();
    T('gate says: picture stays on this phone, nothing is recorded', /The camera picture stays on this phone\. Nothing is recorded\./.test(text));
    T('gate says: the microphone is off in this game', /The microphone is off in this game\./.test(text));
    await shot(p, 'gate_camera');
    let s = await state(p); T('while the gate is open: no camera call, game not started', s.gum === 0 && !s.started, JSON.stringify({ gum: s.gum, started: s.started }));
    /* a wrong answer does not open it */
    const q = await G(p).locator('.q b').innerText(), m = q.match(/(\d+)\s*\u00d7\s*(\d+)/), wrong = String(+m[1] * +m[2] + 1); for (const d of wrong) await G(p).locator('.keys').getByRole('button', { name: d, exact: true }).click();
    T('a wrong answer keeps the yes button locked and gives a new sum', await btn(p, 'Yes, turn on the camera').isDisabled() && (await G(p).locator('.q b').innerText()) !== q, await G(p).locator('.help').innerText());
    await shot(p, 'gate_camera_miss');
    await btn(p, 'No camera').click(); await sleep(1200);
    s = await state(p); await shot(p, 'gate_declined');
    T('DECLINED: getUserMedia was never called', s.gum === 0, 'real camera calls: ' + s.gum);
    T('DECLINED: the game did not start, the start screen is back', !s.started && s.go && s.declined === 1, JSON.stringify({ started: s.started, startScreen: s.go }));
    T('DECLINED: a kind line tells the child what to do', /camera stays off/i.test(await G(p).locator('.note').innerText()));
    /* even code that calls the engine directly cannot open the camera past the gate */
    p.evaluate('begin(true)').catch(() => { }); await G(p).locator('.card').waitFor(); await btn(p, 'No camera').click(); await sleep(1500);
    s = await state(p); T('direct begin(true) from code: gate again, declined, still zero camera calls', s.gum === 0 && s.blocked === 1, JSON.stringify({ gum: s.gum, blocked: s.blocked, src: s.src }));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  /* a grown-up says yes: one camera call, nothing leaves the phone, hidden tab lets the camera go, lost picture comes back */
  async accept() {
    /* cpu=1: the tracker runs on the processor. On this shared machine its graphics mode needs a second software 3D context and the browser gets killed for memory. */
    const { b, p, log } = await open('safe2', { film: false, bot: false, cam: true, extra: '&cpu=1' });
    await p.locator('#cam').click(); await until(p, 'GUARD.state.card === "camera"', 60000); const a = await solveFilm(p); await shot(p, 'gate_camera_solved');   /* taps made in the page: quick, so the heavy tracker start is not hit by a busy machine */
    T('right answer unlocks the yes button', await tap(p, 'Yes, turn on the camera').then(() => true, () => false), 'answer ' + a);
    await until(p, '__n.api.started && __n.pl.src === "cam"', 240000); await sleep(2500);
    let s = await state(p);
    T('ACCEPTED: exactly one camera call, video only, no sound', s.gum === 1 && /"audio":false/.test(s.gumArgs[0]) && /"video"/.test(s.gumArgs[0]), s.gumArgs[0]);
    T('ACCEPTED: game started with the camera', s.started && s.src === 'cam' && !s.paused);
    await sleep(6000); await shot(p, 'playing_camera');
    const n = net(log), outside = Object.keys(n.hosts).filter(h => !/^127\.0\.0\.1:\d+$|^blob:|^data:/.test(h));
    T('NOTHING LEAVES: every request is a plain download (GET, no body)', n.bad.length === 0, n.bad.join(' | ') || n.n + ' requests');
    T('NOTHING LEAVES: only this site and the code library host were contacted', outside.join() === 'cdn.jsdelivr.net', JSON.stringify(n.hosts));
    T('NOTHING LEAVES: no socket, no peer link, no recorder, no beacon', s.out.length === 0 && log.ws.length === 0, JSON.stringify(s.out));
    T('NOTHING KEPT: on the phone only the date of the yes and seconds played', await p.evaluate(() => Object.keys(localStorage).join() === 'nova.guard.v1' && Object.keys(JSON.parse(localStorage['nova.guard.v1'])).sort().join() === 'at,ok,rest,sec' && !document.cookie && !sessionStorage.length), await p.evaluate(() => localStorage['nova.guard.v1']));
    fs.writeFileSync(`${OUT}/network_safe2_camera.json`, JSON.stringify({ hosts: n.hosts, requests: log.req }, null, 0));

    /* hidden tab */
    const before = await p.evaluate(() => ({ clock: __n.now, ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join(), slow: __n.slow, level: __n.level }));
    await hide(p, true); await sleep(1200);
    const h1 = await p.evaluate(() => ({ clock: __n.now, ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join(), paused: GUARD.state.paused })); await sleep(1500);
    const h2 = await p.evaluate(() => ({ clock: __n.now }));
    T('HIDDEN TAB: the game stops', h1.paused && h2.clock === h1.clock, `clock ${h1.clock.toFixed(2)} -> ${h2.clock.toFixed(2)}`);
    T('HIDDEN TAB: the sound stops', h1.ac === 'suspended', before.ac + ' -> ' + h1.ac);
    T('HIDDEN TAB: the camera is let go', before.live === 'live' && h1.live === 'ended', before.live + ' -> ' + h1.live);
    await hide(p, false); await G(p).locator('.card').waitFor(); await shot(p, 'back_card');
    T('BACK: a kind card waits for a tap, the game is still stopped', (await state(p)).paused && /Nova waited for you/.test(await G(p).locator('.card').innerText()));
    await btn(p, 'Keep playing').click(); await until(p, '!GUARD.state.paused', 30000); await sleep(2500);
    const r = await p.evaluate(() => ({ clock: __n.now, ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join(), slow: __n.slow, level: __n.level, src: __n.pl.src }));
    T('BACK: game, sound and camera are on again', r.clock > h2.clock + .2 && r.ac === 'running' && r.live === 'live' && r.src === 'cam', JSON.stringify(r));
    T('BACK: no time jump (the quality level did not drop because of the pause)', r.level === before.level && r.slow < before.slow * 2 + .05, `level ${before.level}->${r.level}, frame time ${before.slow.toFixed(3)}->${r.slow.toFixed(3)}`);
    T('BACK: the camera was opened again by the guard, video only', (await state(p)).gum === 2);

    /* lost 3D picture */
    await p.evaluate(() => { window.__ext = __n.renderer.getContext().getExtension('WEBGL_lose_context'); window.__env0 = __n.scene.environment; __ext.loseContext(); }); await sleep(900);
    const l1 = await p.evaluate(() => ({ lost: GUARD.lost, paused: GUARD.state.paused, why: GUARD.state.why, b: GUARD.banners.slice(-1)[0], gl: __n.renderer.getContext().isContextLost() })); await shot(p, 'banner_picture_lost');
    T('LOST PICTURE: the game waits and a red banner says so', l1.gl && l1.lost === 1 && l1.paused && /picture stopped/.test(l1.b), JSON.stringify(l1));
    await p.evaluate(() => __ext.restoreContext()); await until(p, 'GUARD.restored === 1 && !GUARD.state.paused', 30000); await sleep(2500);
    const l2 = await p.evaluate(() => ({ gl: __n.renderer.getContext().isContextLost(), env: __n.scene.environment !== __env0 && !!__n.scene.environment, calls: stats.calls, shown: document.getElementById('guard').shadowRoot.querySelectorAll('.nb-banner').length, clock: __n.now, ac: __n.api.AC.state })); await shot(p, 'picture_back');
    T('LOST PICTURE: it comes back by itself, the light is rebuilt, the banner goes away', !l2.gl && l2.env && l2.calls > 5 && l2.shown === 0 && l2.ac === 'running', JSON.stringify(l2));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  /* the browser itself refuses the camera: a red banner, the game goes on with the finger */
  async denied() {
    const { b, p, log } = await open('safe2', { film: false, bot: false, cam: true, deny: true });
    await p.locator('#cam').click(); await G(p).locator('.card').waitFor(); await solve(p); await btn(p, 'Yes, turn on the camera').click();
    await until(p, '__n.api.started', 120000); await sleep(1500); const s = await state(p); await shot(p, 'banner_camera');
    T('CAMERA REFUSED BY THE BROWSER: red banner, not silence', s.banners.some(x => /camera did not open/.test(x)), s.banners.join(' | '));
    T('CAMERA REFUSED BY THE BROWSER: the game plays with the finger', s.started && s.src === 'finger');
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  /* the microphone has its own gate with its own honest line */
  async voice() {
    const { b, p, log } = await open('safe2', { film: false, bot: false, cam: true });
    await p.evaluate(() => { window.__mic = 'waiting'; navigator.mediaDevices.getUserMedia({ audio: true }).then(() => __mic = 'opened', e => __mic = 'refused: ' + e.name); });
    await G(p).locator('.card').waitFor(); const text = await G(p).locator('.card').innerText(); await shot(p, 'gate_voice');
    T('VOICE: any microphone request brings its own gate', /Live voice/.test(text) && await btn(p, 'Yes, turn on live voice').isDisabled());
    T('VOICE: the gate says the voice leaves the phone and names the service', /voice leaves this phone/.test(text) && /ElevenLabs/.test(text));
    await btn(p, 'No live voice').click(); await sleep(600); const s = await state(p);
    T('VOICE DECLINED: the microphone was never opened', s.gum === 0 && (await p.evaluate('__mic')) === 'refused: NotAllowedError', await p.evaluate('__mic'));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  /* play-time cap: a kind break, kept over a reload, a grown-up can add time */
  async cap() {
    const { b, p, log } = await open('safe2', { extra: '&gcap=0.1&grest=0.5' });
    T('the address bar can only shorten the cap', await p.evaluate('GUARD.cap === 6 && GUARD.rest === 30'), await p.evaluate('GUARD.cap + " s cap, " + GUARD.rest + " s break"'));
    await p.evaluate('begin(false)'); await sleep(300);
    const t = await toBreak(p);
    await until(p, 'GUARD.state.card === "break"', 20000); const text = await cardText(p); await shot(p, 'break_card');
    T('CAP: after the cap (plus at most a minute to finish) the break screen comes', t >= 6 && t <= 7.5 && /Break time!/.test(text), `break after ${t.toFixed(1)} s of play`);
    T('CAP: the break screen is kind and says when to come back', /Nova is getting a drink of water/.test(text) && /Come back in/.test(text) && !/\b(no|wrong|stop|bad)\b/i.test(text), text.replace(/\n+/g, ' / '));
    await p.reload(); await until(p, 'window.ready === true', 300000);   /* same phone, page loaded again during the break */
    T('CAP: loading the page again does not skip the break', await p.evaluate('GUARD.state.why.includes("break") && GUARD.state.card === "break" && GUARD.state.rest > Date.now()'), await cardText(p).then(t => t.replace(/\n+/g, ' / ')));
    await p.evaluate(() => document.getElementById('nocam').click()); await sleep(300);
    T('CAP: during the break a tap on a start button does not start the game', await p.evaluate('!__n.api.started && GUARD.state.card === "break"'));
    await until(p, 'Date.now() > GUARD.state.rest + 1200', 40000); await shot(p, 'break_over');
    T('CAP: when the break is over the card says so', /Nova is ready again!/.test(await cardText(p)));
    await tap(p, 'Play'); await sleep(400);
    T('CAP: after the break one tap continues the game', await p.evaluate('!GUARD.state.paused && GUARD.state.sec === 0'));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },
  async more() {
    const { b, p, log } = await open('safe2', { extra: '&gcap=0.1' });
    await p.evaluate('begin(false)'); await sleep(300); await toBreak(p);
    await until(p, 'GUARD.state.card === "break"', 20000); await tap(p, 'Grown-ups: more time'); await until(p, 'GUARD.state.card === "more"', 20000); await shot(p, 'more_time');
    T('MORE TIME: only behind the grown-up check', await tap(p, 'Yes, 5 more minutes').then(() => false, e => /locked/.test(String(e))));
    await solveFilm(p); await tap(p, 'Yes, 5 more minutes'); await sleep(400);
    T('MORE TIME: a grown-up can add time, the game goes on', await p.evaluate('!GUARD.state.paused && !GUARD.state.rest'));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  /* failures are shown in red */
  async errors() {
    let o = await open('safe2', { route: p => p.route('**/voice-up/u_hi.mp3', r => r.fulfill({ status: 404, body: 'gone' })) });
    await o.p.evaluate('begin(false)'); await sleep(1500); let s = await state(o.p); await shot(o.p, 'banner_file');
    T('MISSING FILE after load: red banner with the file name', s.banners.some(x => /A file is missing: u_hi\.mp3 \(404\)/.test(x)), s.banners.join(' | '));
    await o.p.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; a.id = 'x'; a.textContent = 'out'; a.style.cssText = 'position:fixed;left:0;top:300px;z-index:99;font-size:40px'; document.body.append(a); }); await o.p.locator('#x').click(); await sleep(500);
    T('LINKS: a tap on a link does not leave the game', /(live|play)\.html\?c=safe2/.test(o.p.url()) && await o.p.evaluate('GUARD.linkStops === 1 && window.open("https://example.com") === null && GUARD.links === 0'), o.p.url().split('/').pop());
    await o.b.close();
    o = await open('nope', { wait: false }); await sleep(4000); let seen = await o.p.evaluate('NovaBoot.seen.join(" | ")'); await shot(o.p, 'banner_boot_page');
    T('LOAD: a page that does not exist shows a red banner (before: "Loading Nova…" for ever)', /A file is missing: nope\.json \(404\)/.test(seen), seen); await o.b.close();
    o = await open('safe2', { wait: false, route: p => p.route('**/mods/guard.js', r => r.fulfill({ status: 404, body: 'gone' })) }); await sleep(9000); seen = await o.p.evaluate('NovaBoot.seen.join(" | ")'); await shot(o.p, 'banner_boot_guard');
    T('LOAD: if the guard file is missing the game does not start, and says so in red', /could not load/.test(seen) && await o.p.evaluate('!window.ready && document.getElementById("cam").disabled'), seen); await o.b.close();
    o = await open('groove2', { wait: false, route: p => p.route('**/npm/three@0.188.0/build/three.module.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/build/three.module.js', 'utf8') + '\n/* changed by someone */' })) }); await sleep(7000);
    seen = await o.p.evaluate('NovaBoot.seen.join(" | ")'); await shot(o.p, 'banner_boot_tamper');
    T('PINNED: a changed copy of the 3D library is refused by the browser (integrity hash)', await o.p.evaluate('!window.ready') && o.log.console.concat(o.log.errors).some(x => /integrity/i.test(x)), (seen + ' ## ' + o.log.console.join(' | ')).slice(0, 260)); await o.b.close();
  },

  /* pages that do not list the guard are untouched */
  async others() {
    const { b, p, log } = await open('groove2', { film: false, bot: false, cam: true });
    T('OTHER PAGES: no guard, camera call not wrapped, nothing stored', await p.evaluate(() => !window.GUARD && !window.NovaGuard && !document.getElementById('guard') && localStorage.length === 0 && NovaBoot.seen.length === 0));
    await p.locator('#cam').click(); await until(p, '__n.api.started && __n.pl.src === "cam"', 240000); await sleep(6000);
    const n = net(log), outside = Object.keys(n.hosts).filter(h => !/^127\.0\.0\.1:\d+$|^blob:|^data:/.test(h)), out = await p.evaluate('__out');
    T('OTHER PAGES (groove2, as today): camera opens at once, video only', await p.evaluate('__gum.length === 1 && /"audio":false/.test(__gum[0])'));
    T('TODAY, NOTHING LEAVES: plain downloads only, this site + code library host, no sockets', n.bad.length === 0 && outside.join() === 'cdn.jsdelivr.net' && out.length === 0 && log.ws.length === 0, JSON.stringify(n.hosts));
    fs.writeFileSync(`${OUT}/network_groove2_camera.json`, JSON.stringify({ hosts: n.hosts, requests: log.req }, null, 0));
    await hide(p, true); await sleep(1000); const c1 = await p.evaluate('__n.now'); await sleep(1200); const live = await p.evaluate(() => __n.api.vid.srcObject.getTracks().map(t => t.readyState).join());
    T('OTHER PAGES behave as before on a hidden tab (camera stays open: this is the gap the guard closes)', live === 'live', 'camera track: ' + live + ', clock ' + c1.toFixed(1));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  }
};

(async () => {
  const want = process.argv.slice(2), names = want.length ? want : Object.keys(CASES);
  for (const n of names) { console.log('--- ' + n); CASE = n; const t = Date.now();
    for (let go = 1; go <= 5; go++) { const at = R.length; try { await CASES[n](); break; } catch (e) { const m = String(e && e.stack || e), busy = /Target crashed|Target page, context or browser has been closed|Timeout \d+ms exceeded|timeout waiting/.test(m);
      await closeAll(); if (busy && go < 5) { R.length = at; console.log('    (the shared machine was too busy or the browser crashed: ' + m.split('\n')[0].slice(0, 90) + '; again)'); await sleep(12000 * go); continue; } T(n + ': ran to the end', false, m.slice(0, 400)); break; } }
    await closeAll(); console.log(`    (${Math.round((Date.now() - t) / 1000)} s)`); }
  /* the result file keeps the latest run of every case, so the cases can be run in parts on a busy machine */
  let old = []; try { old = JSON.parse(fs.readFileSync(`${OUT}/guard.json`, 'utf8')); } catch (e) { }
  const at = new Date().toISOString(), file = old.filter(r => r.case && !names.includes(r.case)).concat(R.map(r => ({ ...r, at }))); fs.writeFileSync(`${OUT}/guard.json`, JSON.stringify(file, null, 1));
  const bad = R.filter(r => !r.ok).length; console.log(`result file: ${file.length} checks, ${file.filter(r => !r.ok).length} failed, cases: ${[...new Set(file.map(r => r.case))].join(' ')}`);
  console.log(bad ? `FAILED ${bad} of ${R.length}` : `ALL ${R.length} CHECKS PASS`); process.exit(bad ? 1 : 0);
})();
