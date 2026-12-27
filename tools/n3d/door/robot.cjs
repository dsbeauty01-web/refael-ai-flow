#!/usr/bin/env node
/* Robot run of the whole door flow (script layer, $0, no sound needed).
   Run:  NODE_PATH=/opt/npm-tools/node_modules PORT=8981 node tools/n3d/door/robot.cjs [390x844|1280x720] [page=home] [stills=1]
   It answers like a child (types a name, taps a game), stays silent to prove she invites again and never moves on,
   opens each of the four games, and comes back to the door. Pictures are drawn only for the stills. */
const { chromium } = require('playwright'), fs = require('fs');
const [size = '390x844', PAGE = 'home', STILLS = '1'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), PORT = process.env.PORT || 8981, OUT = process.env.OUT || '/dev/shm/out/door';
const R = { size, checks: [] }, check = (name, ok, detail = '') => { R.checks.push({ name, ok: !!ok, detail: String(detail) }); console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + detail + ']' : '')); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => { errs.push(e.message.slice(0, 200)); console.log('  PAGE ERROR', e.message.slice(0, 200)); }); p.on('console', m => m.type() === 'error' && !/GL Driver|404/.test(m.text()) && errs.push(m.text().slice(0, 160)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  const ready = async () => { await p.waitForFunction('window.ready', null, { timeout: 120000 }); await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
    await p.evaluate(() => { window.R0 = __n.renderer.render; window.run = s => { __n.renderer.render = () => { }; for (let i = 0; i < s * 30; i++) step(1 / 30); __n.renderer.render = R0; step(1 / 60); }; }); };
  const run = s => p.evaluate(x => run(x), s), D = () => p.evaluate(() => ({ step: DOOR.step, panel: DOOR.panel, last: DOOR.last, going: DOOR.going, name: DOOR.mem.name, log: DOOR.log.slice(), chip: !dchip.hidden && dchip.textContent, red: dred.hidden ? '' : dred.textContent, talking: __n.api.talking, say: document.getElementById('say').textContent }));
  const said = async () => (await D()).log.filter(e => e[1] === 'say').map(e => e[2]);
  const still = async n => { if (STILLS !== '1') return; await p.screenshot({ path: `${OUT}/${PAGE}-${size}-${n}.jpg`, type: 'jpeg', quality: 84 }); };
  const here = () => new URL(p.url()).searchParams.get('c');

  await p.goto(`http://127.0.0.1:${PORT}/site/play.html?film=1&bot=1&voice=off&c=${PAGE}`); await ready(); await still('00-start-screen');
  check('the door page loads and lists the door add-on', await p.evaluate(() => !!window.DOOR && DOOR.mode === 'home'));
  await p.evaluate('begin(false)'); await run(1.0); await still('01-hello-wave');
  await run(3.5); let d = await D();
  check('1. she says hi and asks the name, then the name box is there and she waits', d.last === 'd_hi' && d.step === 'askName' && d.panel === 'name', `step ${d.step}, last line ${d.last}, panel ${d.panel}`); await still('02-ask-name');
  /* silence: she invites again, in different words, spaced out; then waits quietly; she never moves on */
  await run(70); d = await D(); let inv = d.log.filter(e => e[1] === 'invite again'), lines = (await said()).slice(1);
  check('silence at the name: she invites again 2 times, with 2 different lines, spaced out', inv.length === 2 && new Set(lines).size === 2 && inv[1][0] - inv[0][0] > 12, `at ${inv.map(e => e[0] + ' s').join(', ')}: ${lines.join(', ')}`);
  check('silence at the name: she never moves on and never makes up a name', d.step === 'askName' && !d.name && !d.going && d.panel === 'name', `after 75 s still at ${d.step}`);
  await run(60); d = await D(); check('after her invites she waits quietly (no more lines), the name box stays', (await said()).length === 3 && d.step === 'askName', `lines so far ${(await said()).length}`);
  /* a bad answer is not a name */
  await p.fill('#din', '12345'); check('numbers are not a name (button stays off)', await p.evaluate(() => dok.disabled));
  await p.fill('#din', 'maya'); await still('03-typing-name'); await p.click('#dok'); await run(.4); d = await D(); await still('04-name-reaction');
  check('1b. the typed name: on the screen, kept, and she reacts to it', d.name === 'Maya' && d.chip && /Maya/.test(d.chip) && /^d_name/.test(d.last) && await p.evaluate(() => /Maya/.test(big.textContent)), `chip "${d.chip}", line ${d.last}, big text "${await p.evaluate(() => big.textContent)}"`);
  await run(9); d = await D(); const btn = await p.evaluate(() => [...dgames.children].map(b => b.textContent.trim().split(/(?=[a-z])/)[0] && b.dataset.g));
  check('2. she offers the games by voice AND with 4 real buttons, then waits', d.last === 'd_games' && d.step === 'askGame' && d.panel === 'games' && btn.join() === 'up,wave,freeze,energy', `line ${d.last}, buttons ${btn.join(' ')}`); await still('05-ask-game');
  const n0 = (await said()).length; await run(80); d = await D(); inv = d.log.filter(e => e[1] === 'invite again' && /game/.test(e[2])); lines = (await said()).slice(n0);
  check('silence at the games: 3 kind invites, all different, each later than the one before', inv.length === 3 && new Set(lines).size === 3 && inv[2][0] - inv[1][0] > inv[1][0] - inv[0][0], `at ${inv.map(e => e[0] + ' s').join(', ')}: ${lines.join(', ')}`);
  check('silence at the games: she never picks for the child and never opens a game', d.step === 'askGame' && !d.going && here() === PAGE, `after 80 s still at ${d.step}`);
  await run(120); d = await D(); check('2 more minutes of silence: still waiting, no new line, nothing opened', d.step === 'askGame' && !d.going && (await said()).length === n0 + 3);
  /* each of the four picks opens the right page with the name; the way back works */
  const WANT = { up: 't-up', wave: 't-wave', freeze: 't-freeze', energy: 't-energy' };
  for (const g of Object.keys(WANT)) {
    await p.click(`#dgames button[data-g=${g}]`); await run(.3); d = await D(); if (g === 'up') await still('06-picked');
    const okLine = d.last === 'd_' + g && d.step === 'picked';
    await Promise.all([p.waitForNavigation({ timeout: 60000 }), run(6).catch(() => { })]); await ready();
    const hi = await p.evaluate(() => (document.querySelector('#go .dhi') || {}).textContent || ''), bk = await p.evaluate(() => [...document.querySelectorAll('#go .dgo')].map(b => b.textContent).join());
    check(`3. pick ${g}: a short reaction, then ${WANT[g]} opens and knows the name`, okLine && here() === WANT[g] && /Maya/.test(hi) && /All games/.test(bk), `line ${d.last} · page ${here()} · start screen says "${hi}" · button "${bk}"`);
    if (g === 'up') await still('07-game-start-screen');
    if (g === 'energy') {   /* play this one to its real end: the end screen must offer the door */
      /* the engine shows no end screen in its filming mode, so this one game is opened the normal way (same tab, same kept name) */
      await p.goto(`http://127.0.0.1:${PORT}/site/play.html?bot=1&voice=off&c=t-energy`); await ready(); await p.evaluate('begin(false)'); await run(3); await still('08-game-running'); await p.evaluate(() => { __n.renderer.render = () => { }; }); await p.waitForFunction(() => !document.getElementById('go').hidden, null, { timeout: 240000 }).catch(() => { }); await p.evaluate(() => { __n.renderer.render = R0; step(1 / 60); });   /* real time: the game's beat follows the sound clock */
      const end = await p.evaluate(() => ({ go: !document.getElementById('go').hidden, t: [...document.querySelectorAll('#go button:not([hidden])')].map(b => b.textContent).join(' | '), hi: (document.querySelector('#go .dhi') || {}).textContent }));
      check('3b. when the game ends: "Play another game" is on the end screen', end.go && /Play another game/.test(end.t) && /Play again/.test(end.t), end.t + ' · ' + end.hi); await still('09-game-end-screen');
      await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.click('#go .dgo')]);
    } else if (g === 'wave') { await p.evaluate('begin(false)'); await run(2); const vis = await p.evaluate(() => !dhome.hidden); check('3c. while playing: a small home button is there', vis); await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.click('#dhome')]); }
    else await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.click('#go .dgo')]);
    await ready(); await p.evaluate('begin(false)'); await run(.5); if (g === 'up') await still('10-back-again'); await run(4.5); d = await D();
    check(`3d. back from ${g}: she greets "you're back", the name is on the screen, the games are offered again`, here() === PAGE && d.log.some(e => e[1] === 'say' && e[2] === 'd_back') && d.name === 'Maya' && /Maya/.test(d.chip || '') && d.step === 'askGame' && d.panel === 'games', `page ${here()}, lines ${(await said()).join(',')}, chip "${d.chip}", step ${d.step}`);
    if (g === 'up') await still('11-back-ask-game');
  }
  /* "No name today" is the child's own choice, and she still waits at the games */
  await p.evaluate(() => sessionStorage.clear()); await p.reload(); await ready(); await p.evaluate('begin(false)'); await run(5); await p.click('#dskip'); await run(16); d = await D();
  check('"No name today": she says so kindly, no name is made up, the games are offered', !d.name && !d.chip && d.log.some(e => e[2] === 'd_skip') && d.step === 'askGame', `lines ${(await said()).join(',')}`);
  check('no red banner (every voice line was found)', !d.red, d.red); check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  const bad = R.checks.filter(c => !c.ok).length; console.log(`\n${size} ${PAGE}: ${R.checks.length - bad} of ${R.checks.length} checks pass`); fs.writeFileSync(`${OUT}/robot-${PAGE}-${size}.json`, JSON.stringify(R, null, 1)); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ROBOT CRASH', e); process.exit(2); });
