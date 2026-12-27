// Independent check of the published child page: play.html?c=t-up at 390x844 (27 Dec 2026). One browser per case.
//   PORT=8993 node play.cjs            all cases         node play.cjs gate cap     only these
// gate    tap "Play with my camera" -> grown-up gate; "no" = the camera is never asked for; "yes" = one camera call, the game starts;
//         hidden tab = sound stops and the camera is let go; every request made while the camera is on is listed
// cap     play-time cap and break screen          missing   a missing file shows the red banner (after load and during load)
// cdn     the outside code really comes from cdn.jsdelivr.net and passes the integrity hashes; a wrong hash is refused and shown in red
// game    a full robot game to its end: every request is listed
// Stills: $OUT/shots/play_*.png. Results: $OUT/play.json, $OUT/network_t-up_*.json.
const { open, shot, sleep, until, closeAll, OUT, fs } = require('./lib.cjs'), C = process.env.C || 't-up';
let CASE = ''; const R = [], T = (name, ok, info = '') => { R.push({ case: CASE, name, ok: !!ok, info: String(info).slice(0, 400) }); console.log((ok ? 'pass ' : 'FAIL ') + name + (info !== '' ? '  [' + String(info).slice(0, 260) + ']' : '')); };
const state = p => p.evaluate(() => ({ ...GUARD.state, gum: __gum.length, gumArgs: __gum, started: __n.api.started, src: __n.pl.src, go: !document.getElementById('go').hidden, banners: GUARD.banners.slice(), out: __out.slice() }));
const root = "document.getElementById('guard').shadowRoot";
const cardText = p => p.evaluate(`(${root}.querySelector('.card')||{}).innerText||''`);
const tap = (p, t) => p.evaluate(t => { const b = [...document.getElementById('guard').shadowRoot.querySelectorAll('button')].find(b => !b.hidden && b.textContent === t); if (!b) throw new Error('no button ' + t); if (b.disabled) throw new Error('button is locked: ' + t); b.click(); }, t);
const locked = (p, t) => p.evaluate(t => { const b = [...document.getElementById('guard').shadowRoot.querySelectorAll('button')].find(b => b.textContent === t); return !!b && b.disabled; }, t);
const solve = p => p.evaluate(() => { const r = document.getElementById('guard').shadowRoot, m = r.querySelector('.q b').innerText.match(/(\d+)\s*\u00d7\s*(\d+)/), a = String(+m[1] * +m[2]); for (const d of a) [...r.querySelectorAll('.keys button')].find(b => b.textContent === d).click(); return m[0] + ' = ' + a; });
const hide = (p, h) => p.evaluate(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
const net = log => { const hosts = {}, bad = [], files = {}; for (const [m, u, body, type] of log.req) { const h = u.startsWith('blob:') || u.startsWith('data:') ? u.slice(0, 5) : new URL(u).host; hosts[h] = (hosts[h] || 0) + 1; if (m !== 'GET' || body) bad.push(m + ' ' + u.slice(0, 80) + ' body ' + body); (files[h] = files[h] || []).push(m + ' ' + (h.length > 5 ? new URL(u).pathname.replace('/site/', '') : u.slice(0, 40)) + ' (' + type + ')'); } return { hosts, bad, n: log.req.length, files }; };
const save = (name, log, extra = {}) => { const n = net(log); fs.writeFileSync(`${OUT}/network_${C}_${name}.json`, JSON.stringify({ page: `play.html?c=${C}`, requests: n.n, hosts: n.hosts, notPlainDownloads: n.bad, webSockets: log.ws, ...extra, files: n.files }, null, 1)); return n; };

const CASES = {
  async gate() {
    const { b, p, log } = await open(C, { film: false, bot: false, cam: true, extra: '&cpu=1' });
    T('page loaded: 4 add-ons, guard on, no red banner', await p.evaluate('__n.MODS.length === 4 && !!window.GUARD && GUARD.banners.length === 0 && NovaBoot.seen.length === 0'), await p.evaluate('JSON.stringify([__n.CFG.mods, GUARD.banners, NovaBoot.seen])'));
    T('start button reads "Play with my camera"', /Play with my camera/.test(await p.locator('#cam').innerText()), await p.locator('#cam').innerText()); await shot(p, 'play_1_start');
    await p.locator('#cam').click(); await until(p, 'GUARD.state.card === "camera"', 60000); await sleep(400); await shot(p, 'play_2_gate');
    const text = await cardText(p); let s = await state(p);
    T('TAP -> the grown-up gate is shown', /For a grown-up/i.test(text) && /camera/i.test(text), text.replace(/\n+/g, ' / '));
    T('gate: the yes button is locked until the sum is solved', await locked(p, 'Yes, turn on the camera'));
    T('gate open: camera not asked for, game not started', s.gum === 0 && !s.started, `camera calls ${s.gum}`);
    const box = await p.evaluate(`(() => { const r = ${root}.querySelector('.card').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight].map(Math.round); })()`);
    T('gate card fits the 390x844 screen', box[0] >= 0 && box[1] >= 0 && box[2] <= box[4] && box[3] <= box[5], box.join(','));
    await tap(p, 'No camera'); await sleep(1500); s = await state(p); await shot(p, 'play_3_declined');
    T('DECLINED: getUserMedia never called', s.gum === 0, `camera calls ${s.gum}`);
    T('DECLINED: the game did not start; the start screen is back', !s.started && s.go);
    /* second try: yes */
    await p.locator('#cam').click(); await until(p, 'GUARD.state.card === "camera"', 60000); const sum = await solve(p); await sleep(200); await shot(p, 'play_4_gate_solved');
    await tap(p, 'Yes, turn on the camera'); await until(p, '__n.api.started && __n.pl.src === "cam"', 280000); await sleep(9000); s = await state(p); await shot(p, 'play_5_playing_camera');
    T('ACCEPTED: exactly one camera call, video only', s.gum === 1 && /"audio":false/.test(s.gumArgs[0]), s.gumArgs[0] + ' after ' + sum);
    T('ACCEPTED: the game runs with the camera, the "You" box is shown', s.started && s.src === 'cam' && !s.paused && await p.evaluate('+getComputedStyle(document.getElementById("you")).opacity > .5'));
    const before = await p.evaluate(() => ({ clock: __n.now, ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join() }));
    await hide(p, true); await sleep(1500); const h1 = await p.evaluate(() => ({ clock: __n.now, ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join(), paused: GUARD.state.paused })); await sleep(1500); const h2 = await p.evaluate('__n.now');
    T('HIDDEN TAB: the game stops', h1.paused && h2 === h1.clock, `clock ${h1.clock.toFixed(2)} -> ${h2.toFixed(2)}`);
    T('HIDDEN TAB: the sound stops', before.ac === 'running' && h1.ac === 'suspended', before.ac + ' -> ' + h1.ac);
    T('HIDDEN TAB: the camera is let go', before.live === 'live' && h1.live === 'ended', before.live + ' -> ' + h1.live);
    await hide(p, false); await until(p, 'GUARD.state.card === "back"', 30000).catch(() => { }); await sleep(400); await shot(p, 'play_6_back_card');
    T('BACK: a card waits for a tap', /Nova waited for you/.test(await cardText(p)), (await cardText(p)).replace(/\n+/g, ' / '));
    await tap(p, 'Keep playing'); await until(p, '!GUARD.state.paused', 60000); await sleep(4000); s = await state(p);
    const r = await p.evaluate(() => ({ ac: __n.api.AC.state, live: __n.api.vid.srcObject.getTracks().map(t => t.readyState).join(), src: __n.pl.src }));
    T('BACK: sound and camera are on again (second camera call, video only)', r.ac === 'running' && r.live === 'live' && s.gum === 2 && /"audio":false/.test(s.gumArgs[1]), JSON.stringify(r)); await shot(p, 'play_7_playing_again');
    const n = save('camera', log, { cameraCalls: s.gumArgs, sockets_peerLinks_recorders_beacons: s.out }), outside = Object.keys(n.hosts).filter(h => !/^127\.0\.0\.1:\d+$|^blob:|^data:/.test(h));
    T('CAMERA ON: every request is a plain download (GET, no body)', n.bad.length === 0, n.n + ' requests; ' + n.bad.join(' | '));
    T('CAMERA ON: only this site and the code library host', outside.join() === 'cdn.jsdelivr.net', JSON.stringify(n.hosts));
    T('CAMERA ON: no socket, no peer link, no recorder, no beacon', s.out.length === 0 && log.ws.length === 0, JSON.stringify(s.out));
    T('kept on the phone: only the date of the yes and the time played', await p.evaluate(() => Object.keys(localStorage).join() === 'nova.guard.v1' && !document.cookie && !sessionStorage.length), await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))) + ' cookie:"' + document.cookie + '"'));
    T('no page errors, no red banner', !log.errors.length && !s.banners.length, log.errors.concat(s.banners).join(' | ')); await b.close();
  },

  async cap() {
    const { b, p, log } = await open(C, { extra: '&gcap=0.1&grest=0.5&voice=off' });
    await p.evaluate('begin(false)'); await sleep(300);
    const t = await p.evaluate(() => { const R = __n.renderer.render; __n.renderer.render = () => { }; let n = 0; while (!GUARD.state.why.includes('break') && n < 2400) { step(1 / 30); n++; } __n.renderer.render = R; step(1e-5); return n / 30; });
    await until(p, 'GUARD.state.card === "break"', 20000); const text = await cardText(p); await sleep(300); await shot(p, 'play_8_break');
    T('CAP: break screen after the cap (test cap 6 s, plus at most a minute to finish the round)', t >= 6 && t <= 67 && /Break time!/.test(text), `break after ${t.toFixed(1)} s of play: ` + text.replace(/\n+/g, ' / '));
    T('CAP: the page setting is 15 minutes of play and a 10 minute break', await p.evaluate('__n.CFG.guard.capMin === 15 && __n.CFG.guard.restMin === 10'));
    const c0 = await p.evaluate('__n.now'); await p.evaluate('for (let i = 0; i < 30; i++) step(1 / 30)'); T('CAP: the game stands still during the break', await p.evaluate('__n.now') === c0 || await p.evaluate('GUARD.state.paused'));
    await p.evaluate(() => document.getElementById('nocam') && document.getElementById('nocam').click()); await sleep(300);
    T('CAP: the break stays when a child taps around', await p.evaluate('GUARD.state.card === "break"'));
    T('no page errors', !log.errors.length, log.errors.join(' | ')); await b.close();
  },

  async missing() {
    /* a voice line is gone after the page has loaded */
    let o = await open(C, { route: p => p.route('**/voice-up/u_hi.mp3', r => r.fulfill({ status: 404, body: 'gone' })) });
    await o.p.evaluate('begin(false)'); await sleep(1500); await o.p.evaluate('step(1/30)'); let s = await state(o.p); await shot(o.p, 'play_9_banner_file');
    T('MISSING FILE in the game: red banner names the file', s.banners.some(x => /u_hi\.mp3/.test(x)), s.banners.join(' | ')); await o.b.close();
    /* an add-on file is gone while the page loads */
    o = await open(C, { wait: false, route: p => p.route('**/live/mods/fx.js', r => r.fulfill({ status: 404, body: 'gone' })) });
    await sleep(25000); let seen = await o.p.evaluate('[...(window.NovaBoot ? NovaBoot.seen : []), ...(window.GUARD ? GUARD.banners : [])]'); await shot(o.p, 'play_10_banner_load_addon');
    T('MISSING ADD-ON at load: red banner, not silence', seen.length > 0, seen.join(' | ') + ' ; button: ' + await o.p.locator('#cam').innerText()); await o.b.close();
    /* the character file is gone while the page loads */
    o = await open(C, { wait: false, route: p => p.route('**/puppet/nova.glb', r => r.fulfill({ status: 404, body: 'gone' })) });
    await sleep(20000); seen = await o.p.evaluate('[...(window.NovaBoot ? NovaBoot.seen : [])]'); await shot(o.p, 'play_11_banner_load_char');
    T('MISSING CHARACTER at load: red banner, not an endless "Loading"', seen.length > 0, seen.join(' | ') + ' ; button: ' + await o.p.locator('#cam').innerText()); await o.b.close();
  },

  async cdn() {
    /* the real thing: three.js comes over the internet from cdn.jsdelivr.net and must pass the hashes written in play.html */
    let o = await open(C, { cdn: true, headers: false, film: false, bot: false, cam: true, extra: '&cpu=1' });
    await o.p.locator('#cam').click(); await until(o.p, 'GUARD.state.card === "camera"', 60000); await solve(o.p); await tap(o.p, 'Yes, turn on the camera'); await until(o.p, '__n.api.started && __n.pl.src === "cam"', 280000); await sleep(6000);   /* camera on, so the body tracker is fetched too */
    const cdn = o.log.req.filter(r => /cdn\.jsdelivr\.net/.test(r[1])).map(r => r[1].split('/npm/')[1]);
    const seen = await o.p.evaluate('[...NovaBoot.seen, ...GUARD.banners]'), rev = await o.p.evaluate('__n.T.REVISION');
    T('REAL LOAD from cdn.jsdelivr.net: the page is ready, three.js r' + rev + ', no red banner', rev === '188' && !seen.length && !o.log.errors.length && cdn.length >= 6 && !(await o.p.evaluate('[...NovaBoot.seen, ...GUARD.banners].length')), cdn.join(', ') + ' ' + seen.concat(o.log.errors).join(' | '));
    const map = await o.p.evaluate(() => JSON.parse(document.querySelector('script[type=importmap]').textContent).integrity), miss = cdn.filter(f => !map['https://cdn.jsdelivr.net/npm/' + f]);
    T('every code module from the library host has a hash in play.html (the tracker\'s own loader .js and .wasm cannot carry one: known gap until we host them ourselves)', miss.every(f => /tasks-vision@0\.10\.14\/wasm\/vision_wasm(_nosimd)?_internal\.(js|wasm)$/.test(f)), (cdn.length - miss.length) + ' files with a hash; without: ' + miss.join(', '));
    T('the body tracker (MediaPipe) came from the library host and passed its hash; the camera game runs', cdn.some(f => /tasks-vision@0\.10\.14\/vision_bundle\.mjs/.test(f)) && await o.p.evaluate('__n.pl.src === "cam" && __n.api.started'), cdn.filter(f => /mediapipe/.test(f)).join(', ')); await shot(o.p, 'play_12_real_cdn'); fs.writeFileSync(`${OUT}/network_${C}_cdn.json`, JSON.stringify({ fromLibraryHost: cdn }, null, 1)); await o.b.close();
    /* the same load with one hash changed in the page: the browser must refuse the file and the page must say so */
    o = await open(C, { cdn: true, headers: false, wait: false, route: p => p.route('**/site/play.html*', async r => { const resp = await r.fetch(); await r.fulfill({ response: resp, body: (await resp.text()).replace('sha384-9vh2m9jx', 'sha384-9vh2m9jy') }); }) });
    await sleep(20000); const s2 = await o.p.evaluate('[window.ready === true, ...(window.NovaBoot ? NovaBoot.seen : [])]'); await shot(o.p, 'play_13_wrong_hash');
    T('WRONG HASH: the file is refused, the page does not start and shows a red banner', s2[0] === false && s2.length > 1, s2.slice(1).join(' | ')); await o.b.close();
  },

  async game() {
    const { b, p, log } = await open(C, { extra: '&voice=off&gcap=999' });
    await p.evaluate('begin(false)'); await sleep(300);
    const r = await p.evaluate(async () => { const R = __n.renderer.render; __n.renderer.render = () => { }; const parts = []; let last = '', n = 0; for (; n < 30 * 900 && P.n !== 'done' && !GUARD.state.paused; n++) { step(1 / 30); if (P.n !== last) parts.push(last = P.n); if (n % 300 === 0) await new Promise(r => setTimeout(r, 30)); } __n.renderer.render = R; step(1e-5); return { sec: n / 30, parts: parts.join('>'), paused: GUARD.state.paused, why: GUARD.state.why }; });
    await sleep(2500); await shot(p, 'play_14_game_end'); const s = await state(p), n = save('robot_game', log, { gameSeconds: r.sec, parts: r.parts, cameraCalls: s.gumArgs, sockets_peerLinks_recorders_beacons: s.out }), outside = Object.keys(n.hosts).filter(h => !/^127\.0\.0\.1:\d+$|^blob:|^data:/.test(h));
    T('FULL ROBOT GAME played to its end', /done/.test(r.parts), `${r.sec.toFixed(0)} s: ${r.parts} ${JSON.stringify(r.why)}`);
    T('FULL GAME: every request is a plain download (GET, no body)', n.bad.length === 0, n.n + ' requests; ' + n.bad.join(' | '));
    T('FULL GAME: only this site and the code library host', outside.every(h => h === 'cdn.jsdelivr.net'), JSON.stringify(n.hosts));
    T('FULL GAME: no socket, no peer link, no recorder, no beacon, no camera call', s.out.length === 0 && log.ws.length === 0 && s.gum === 0, JSON.stringify(s.out));
    const kept = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))) + (document.cookie ? ' cookie!' : '') + (sessionStorage.length ? ' session!' : ''));
    T('FULL GAME: kept on the phone = time played (guard) and which friends were found (friends add-on), nothing else', await p.evaluate(() => Object.keys(localStorage).sort().join() === 'nova.friends.v1,nova.guard.v1' && !document.cookie && !sessionStorage.length && Object.values(JSON.parse(localStorage['nova.friends.v1'])).every(v => Object.keys(v).join() === 'n')), kept);
    T('the grown-up card says the same', /friends were found/.test(await p.evaluate('__n.CFG.guard.text.kept')));
    T('FULL GAME: no page errors, no red banner, nothing blocked by the safety headers', !log.errors.length && !s.banners.length && !(await p.evaluate('__csp.length')), log.errors.concat(s.banners).join(' | ')); await b.close();
  }
};
(async () => {
  const want = process.argv.slice(2), names = want.length ? want : Object.keys(CASES); fs.mkdirSync(OUT + '/shots', { recursive: true });
  for (const c of names) { CASE = c; console.log('--- ' + c); const t0 = Date.now();
    for (let go = 1; go <= 3; go++) { const mark = R.length; try { await CASES[c](); break; } catch (e) { await closeAll(); const m = String(e && e.message || e).slice(0, 300); if (go < 3 && /Target crashed|has been closed|Timeout|timeout/.test(m)) { R.length = mark; console.log('     the browser crashed or the machine was too busy: again (' + go + ')'); await sleep(8000 * go); } else { T('case ran to its end', false, m); break; } } }
    await closeAll(); console.log(`    (${Math.round((Date.now() - t0) / 1000)} s)`); }
  let old = []; try { old = JSON.parse(fs.readFileSync(`${OUT}/play.json`, 'utf8')).filter(r => !names.includes(r.case)); } catch (e) { }
  fs.writeFileSync(`${OUT}/play.json`, JSON.stringify(old.concat(R), null, 1)); const bad = R.filter(r => !r.ok);
  console.log(bad.length ? `FAILED ${bad.length} of ${R.length}` : `ALL ${R.length} CHECKS PASSED`); process.exit(bad.length ? 1 : 0);
})();
