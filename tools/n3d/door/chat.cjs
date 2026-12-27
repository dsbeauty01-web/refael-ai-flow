#!/usr/bin/env node
/* Robot proof of the chat add-on (script layer, $0):  NODE_PATH=/opt/npm-tools/node_modules PORT=8981 node tools/n3d/door/chat.cjs [390x844|1280x720]
   The quick buttons are real controls (they press the games' own AGAIN and NEXT), typed words reach the same buttons, an unknown sentence gets an honest
   "I didn't get that", the open box covers neither her face nor the You box nor AGAIN/NEXT nor the count dots, and "I'm tired" really stops. */
const { chromium } = require('playwright'), fs = require('fs');
const [size = '390x844'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), PORT = process.env.PORT || 8981, OUT = process.env.OUT || '/dev/shm/out/door';
const R = { size, checks: [] }, check = (name, ok, detail = '') => { R.checks.push({ name, ok: !!ok, detail: String(detail) }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + detail + ']' : '')); };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => { errs.push(e.message.slice(0, 200)); console.log('  PAGE ERROR', e.message.slice(0, 200)); });
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  const load = async cfg => { await p.goto(`http://127.0.0.1:${PORT}/site/play.html?film=1&bot=1&voice=off&c=${cfg}`); await ready(); };
  const ready = async () => { await p.waitForFunction('window.ready', null, { timeout: 120000 }); await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
    await p.evaluate(() => { window.R0 = __n.renderer.render; window.run = s => { __n.renderer.render = () => { }; for (let i = 0; i < s * 30; i++) step(1 / 30); __n.renderer.render = R0; step(1 / 60); };
      window.spy = () => { window.CL = { again: 0, next: 0 }; for (const id of ['uui', 'ui']) { const u = document.getElementById(id); if (u && !u.__spy) { u.__spy = 1; u.querySelector('button:not(.n)').addEventListener('click', () => CL.again++); u.querySelector('button.n').addEventListener('click', () => CL.next++); } } };
      /* rectangles of the things the open chat box must not cover; her face = her head bone drawn on the screen, with a head-sized box round it */
      window.boxes = () => { const r = e => { if (!e || e.hidden) return null; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return null; const q = e.getBoundingClientRect(); return q.width && q.height ? [q.left, q.top, q.right, q.bottom].map(Math.round) : null; };
        const T = __n.T, hb = __n.B.Head.getWorldPosition(new T.Vector3()), top = hb.clone(); top.y += .2; const pr = v => { v.project(__n.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = pr(hb.clone()), t = pr(top), rad = Math.abs(a[1] - t[1]) * .9;
        const o = { chat: r(cbox), bar: r(cbar), face: [a[0] - rad, a[1] - rad * 1.3, a[0] + rad, a[1] + rad * .6].map(Math.round), you: r(you), dots: r(document.getElementById('uct') || document.getElementById('wct')), say: r(document.getElementById('say')), home: r(document.getElementById('dhome')), door: r(document.getElementById('dpan')) };
        [...document.querySelectorAll('#uui button,#ui button')].forEach((e, i) => { o['game' + i] = r(e.parentNode.hidden ? null : e); }); return o; }; }); };
  const run = s => p.evaluate(x => run(x), s), hit = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const C = () => p.evaluate(() => ({ lines: CHAT.lines.slice(), did: CHAT.did.slice(), last: CHAT.last, open: CHAT.open, state: CHAT.state, going: CHAT.going || '', cl: window.CL, mic: !cmic.hidden && cmic.dataset.short, micText: cmic.textContent, talking: __n.api.talking }));
  const still = n => p.screenshot({ path: `${OUT}/chat-${size}-${n}.jpg`, type: 'jpeg', quality: 84 });
  const overlap = async (label, keys) => { const B = await p.evaluate(() => boxes()), bad = keys.filter(k => hit(B.chat, B[k])), badBar = ['face', 'you', 'dots', 'game0', 'game1'].filter(k => hit(B.bar, B[k])); check(`${label}: the open chat box covers neither her face, the You box, AGAIN/NEXT nor the count dots; the badge row covers none of them either`, B.chat && !bad.length && !badBar.length, `box ${B.chat} · face ${B.face} · you ${B.you} · dots ${B.dots} · AGAIN ${B.game0} · NEXT ${B.game1}` + (bad.length ? ' · COVERS ' + bad : '') + (badBar.length ? ' · BAR COVERS ' + badBar : '')); return B; };

  /* ---- the wave game: AGAIN and NEXT are on the screen ---- */
  await load('t-wave'); let c0 = await p.evaluate(() => cbar.hidden); await p.evaluate('begin(false)'); await run(6); let c = await C();
  check('the badge row comes with the game: a state, the honest "I can\'t hear you yet" line, a Chat button; the box is closed', c0 && !c.open && /Talking|Watching|Looking|Camera/.test(c.state) && /I can't hear you yet\. Use the buttons or type\./.test(c.micText) && c.mic === '0', `state "${c.state}" · "${c.micText}"`); await still('01-game-badge');
  await run(9); c = await C(); check('after the first seconds the sentence folds to a crossed microphone', c.mic === '1'); await p.evaluate('spy()');
  await p.click('#copen'); await run(.1); check('the open box says it again in full: "I can\'t hear you yet. Use the buttons or type."', await p.evaluate(() => !chint.hidden && /I can't hear you yet\. Use the buttons or type\./.test(chint.textContent))); await overlap('wave game', ['face', 'you', 'dots', 'game0', 'game1']); await still('02-game-chat-open');
  const st0 = await p.evaluate(() => WAVE_STEP = 0);
  await p.click('#cq button[data-i=again]'); await run(.2); c = await C(); check('button Again presses the game\'s own AGAIN, and she says so in the box', c.cl.again === 1 && c.cl.next === 0 && c.lines.slice(-3).some(l => /One more time/.test(l[1])), `AGAIN clicks ${c.cl.again}, answer "${(c.lines.slice(-3).find(l => /One more/.test(l[1])) || [])[1]}"`);
  const stepsBefore = await p.evaluate(() => { window.STEPS = []; __n.api.on('step', d => STEPS.push(d.id)); return 0; });
  await p.click('#cq button[data-i=skip]'); await run(6); c = await C(); const steps = await p.evaluate(() => STEPS); check('button Skip presses NEXT and the game really moves to its next step', c.cl.next === 1 && steps.length >= 1, `NEXT clicks ${c.cl.next}, new step "${steps[0]}"`);
  await p.fill('#cin', 'again please'); await p.click('#csend'); await run(.2); c = await C(); check('typed "again please" = the same control', c.cl.again === 2, `AGAIN clicks ${c.cl.again}`);
  await p.fill('#cin', 'עוד פעם'); await p.click('#csend'); await run(.2); c = await C(); check('typed Hebrew "עוד פעם" = again', c.cl.again === 3, `AGAIN clicks ${c.cl.again}`);
  await p.fill('#cin', 'do you like pizza'); await p.click('#csend'); await run(.2); c = await C(); check('a sentence she cannot match: she says so kindly, points at the buttons, presses nothing', c.did.slice(-1)[0] === 'unknown' && /didn't get that/.test(c.lines.slice(-1)[0][1]) && c.cl.again === 3 && c.cl.next === 1 && await p.evaluate(() => cq.classList.contains('nudge')), `"${c.lines.slice(-1)[0][1]}"`); await still('03-game-chat-unknown');
  await run(4); await p.click('#cq button[data-i=slow]'); await run(.3); c = await C(); check('Slower: honest (no speed control yet), and she shows it again', c.lines.slice(-3).some(l => /can't go slower yet/.test(l[1])) && c.cl.again === 4, `"${(c.lines.slice(-3).find(l => /slower/.test(l[1])) || [])[1]}", AGAIN clicks ${c.cl.again}`);
  await p.click('#cx'); c = await C(); check('the box closes with its X', !c.open && await p.evaluate(() => cbox.hidden));
  await p.click('#copen'); const nav = p.waitForNavigation({ timeout: 60000 }); await p.click('#cq button[data-i=tired]'); await run(.2); c = await C(); const tiredLine = (c.lines.slice(-3).find(l => /Rest time/.test(l[1])) || c.lines.slice(-1)[0])[1]; await Promise.all([nav, run(6).catch(() => { })]);
  check('"I\'m tired": a kind goodbye, then the game really stops (back at the door)', /Rest time/.test(tiredLine) && new URL(p.url()).searchParams.get('c') === 'home', `"${tiredLine}" -> page ${new URL(p.url()).searchParams.get('c')}`);

  /* ---- the up groove: the count dots and the big You box ---- */
  await load('t-up'); await p.evaluate('begin(false)'); await run(30); await p.click('#copen'); await run(.1); await overlap('up groove', ['face', 'you', 'dots', 'game0', 'game1']); await still('04-up-chat-open');
  await p.click('#cq button[data-i=hi]'); await run(.2); c = await C(); /* [fix lane] her own game lines also land in the open box (by design), so one of them can come right after her answer: the answer is looked for in the last three lines, not only the last */ check('Hi Nova: she answers', c.lines.slice(-3).some(l => /right here/.test(l[1])), `"${c.lines.slice(-3).map(l => l[1]).join(' | ')}"`);
  /* ---- freeze has no AGAIN / NEXT: she says so, she does not pretend ---- */
  await load('t-freeze'); await p.evaluate('begin(false)'); await run(8); await p.click('#copen'); await run(.4); await p.click('#cq button[data-i=again]'); await run(.2); c = await C();
  check('freeze game, Again: nothing to repeat, and she says so (no pretending)', /not right now/.test(c.lines.slice(-1)[0][1]), `"${c.lines.slice(-1)[0][1]}"`); await overlap('freeze game', ['face', 'you']); await still('05-freeze-chat-open');
  const nav2 = p.waitForNavigation({ timeout: 60000 }); await p.click('#cq button[data-i=back]'); await Promise.all([nav2, run(5).catch(() => { })]); check('"All games" goes back to the door', new URL(p.url()).searchParams.get('c') === 'home');
  /* ---- the door: chat is there too; a typed game name or name is an answer to her question ---- */
  await ready(); await p.evaluate(() => sessionStorage.clear()); await load('home'); await p.evaluate('begin(false)'); await run(5); await p.click('#copen'); await run(.1); const B = await overlap('door, name question', ['face', 'you', 'door']); await still('06-door-chat-open');
  await p.fill('#cin', 'my name is dana'); await p.click('#csend'); await run(1); let d = await p.evaluate(() => ({ name: DOOR.mem.name, step: DOOR.step })); check('door: "my name is dana" typed in the chat = the name', d.name === 'Dana', `name ${d.name}, step ${d.step}`);
  await run(10); await overlap('door, games', ['face', 'you', 'door']); await still('07-door-chat-games');
  await p.click('#cq button[data-i=help]'); await run(.2); c = await C(); check('door, "What do I do?": she says to pick a game', /Pick a game/.test(c.lines.slice(-1)[0][1]), c.lines.slice(-1)[0][1]);
  const redc = await p.evaluate(() => cred.hidden ? '' : cred.textContent);
  const nav3 = p.waitForNavigation({ timeout: 60000 }); await p.fill('#cin', 'freeze'); await p.click('#csend'); await Promise.all([nav3, run(7).catch(() => { })]); check('door: typing "freeze" picks that game', new URL(p.url()).searchParams.get('c') === 't-freeze');
  await ready(); check('no red banner from the chat (its voice files were found)', !redc, redc); check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  const bad = R.checks.filter(c => !c.ok).length; console.log(`\nchat ${size}: ${R.checks.length - bad} of ${R.checks.length} checks pass`); fs.writeFileSync(`${OUT}/chat-${size}.json`, JSON.stringify(R, null, 1)); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ROBOT CRASH', e); process.exit(2); });
