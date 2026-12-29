// Games bench: pretend players in front of the camera, pushed through the page's real camera path. Wave, Freeze, Energy.
//   NODE_PATH=/opt/npm-tools/node_modules PORT=8983 node bench.cjs <wave|freeze|energy> [part of a player's name ...] [--md out.md] [--json out.json]
//   --old <git commit>: judge with the engine, game files and page json of that commit (the "before" table)
//   --shots <folder>: one still of every player near the end      --size 1280x720 (default 390x844)      --at 12,30 [--stop]: stills at these game seconds
// Players are in PLAYERS below (kind: yes = must get through / get the reward, no = must not). Page side: bench_page.js. Points: lm/ (lm_bake.py).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, argv = process.argv.slice(2), flag = n => { const i = argv.indexOf('--' + n); return i < 0 ? null : argv.splice(i, 2)[1]; };
const OLD = flag('old'), MD = flag('md'), JS = flag('json'), SHOTS = flag('shots'), [VW, VH] = (flag('size') || '390x844').split('x').map(Number), CAP = +(flag('cap') || 600);
const AT = (flag('at') || '').split(',').filter(Boolean).map(Number), SEEN = argv.includes('--see') && argv.splice(argv.indexOf('--see'), 1) /* wave: print every counted lift and row with its size and the player's own shake */, STOP = argv.includes('--stop') && argv.splice(argv.indexOf('--stop'), 1);   // --at 12,30 = stills at these game seconds (to --shots); --stop = end the run after the last still
const GAME = argv.shift() || 'wave', PORT = process.env.PORT || 8983, CFG = process.env.CFG || { wave: 't-wave', freeze: 't-freeze', energy: 't-energy' }[GAME], PAGE = process.env.PAGE || 'play.html';
const old = f => require('child_process').execSync(`git -C ${HERE} show ${OLD}:public/n3d/${f}`, { maxBuffer: 1e8 });
const V4 = ['mid', 'far', 'desk2', 'desk'], VN = { mid: 'phone 2.3 m', far: 'phone 3 m', desk2: 'laptop, leaning back', desk: 'laptop, close' };
const SIT = { base: 'bear', baseWin: [1.5, 3.7] };
const each = (name, kind, spec, views = V4) => views.map(v => [`${name} · ${VN[v]}`, kind, { ...spec, view: v }]);
const PLAYERS = {
  wave: [
    ...each('child, clear wave', 'yes', { amp: .8 }, ['mid', 'far']),
    ...each('child, small wave (half size)', 'yes', { amp: .45 }, ['mid', 'far']),
    /* desk play (the wave lane, 27 Dec): sitting at a laptop she teaches the small BENT-arm wave. bent = the child does that one: arms from wave.js's own bent-arm picture with the real shake of bent arms held up in the same view.
       The body (head, shoulders) is real too: SIT = the real film of a person holding still (the bear shape, 1.5 to 3.7 s), the nearest thing here to a child on a chair; "rocks" = the standing film that sways and bobs all the time. */
    ...each('DESK child, small bent-arm wave (half size)', 'yes', { amp: .45, bent: true, ...SIT }, ['desk2', 'desk']),
    ...each('DESK child, clear bent-arm wave', 'yes', { amp: .8, bent: true, ...SIT }, ['desk2', 'desk']),
    ...each('DESK child, bent-arm wave, slow (thinks 5 s)', 'yes', { amp: .8, bent: true, wb: 'slow', ...SIT }, ['desk']),
    ...each('DESK child, bent-arm wave, shaky tracker (x2)', 'yes', { amp: .8, bent: true, noise: 2, ...SIT }, ['desk']),
    ...each('DESK child, bent-arm wave, 10 pictures/s, 10% lost', 'yes', { amp: .8, bent: true, fps: 10, drop: .1, ...SIT }, ['desk2']),
    ...each('DESK child, clear bent-arm wave, rocks and sways all the time', 'soft', { amp: .8, bent: true }, ['desk2', 'desk']),
    ...each('DESK child sits close, then gets up at 70 s and stands 2.3 m back (big wave from there)', 'yes', { amp: .8, bent: true, ...SIT, then: 'mid', at: 70 }, ['desk']),
    ...each('child stands at the edge of the phone picture, the stretched arm leaves it; bends the arm when she shows that', 'soft', { amp: .8, bent: 'auto', shift: .3 }, ['mid']),
    ...each('child stands at the other edge of the phone picture; bends the arm when she shows that', 'soft', { amp: .8, bent: 'auto', shift: -.3 }, ['mid']),
    ...each('DESK one bent arm held up, still', 'no', { bent: true, kind: 'armout', wb: 'still', ...SIT }, ['desk2', 'desk']),
    ...each('DESK one bent arm held up, still, rocks and sways', 'no', { bent: true, kind: 'armout', wb: 'still' }, ['desk2', 'desk']),
    ...each('DESK one bent arm held up, still, shaky tracker (x2.5)', 'no', { bent: true, kind: 'armout', wb: 'still', noise: 2.5, ...SIT }, ['desk']),
    ...each('DESK flailing bent arms (big hello, elbows pump)', 'no', { bent: true, kind: 'flail', ...SIT }, ['desk2', 'desk']),
    ...each('DESK flailing bent arms, rocks and sways', 'no', { bent: true, kind: 'flail' }, ['desk']),
    ...each('DESK both bent arms together (no wave)', 'no', { amp: .8, bent: true, wb: 'both', ...SIT }, ['desk']),
    ...each('DESK real film: both arms held up, still (bear shape)', 'no', { film: 'bear', win: [1.5, 3.7] }, ['desk2', 'desk']),
    ...each('child keeps the arm STRETCHED while she teaches the bent arm, clear wave', 'soft', { amp: .8 }, ['desk2']),
    ...each('child keeps the arm STRETCHED while she teaches the bent arm, small wave', 'soft', { amp: .45 }, ['desk2']),
    ...each('child, slow (thinks 5 s)', 'yes', { amp: .8, wb: 'slow' }, ['mid']),
    ...each('child, clear wave, shaky tracker (x2)', 'yes', { amp: .8, noise: 2 }, ['far']),
    ...each('child, clear wave, 10 pictures/s, 10% lost', 'yes', { amp: .8, fps: 10, drop: .1 }, ['mid']),
    ...each('real arm-wave film (both arms out, waves all the time)', 'soft', { film: 'wave' }, ['mid', 'far', 'desk2']),
    ...each('child, clear wave, arms leave the picture', 'cant', { amp: .8 }, ['desk']),
    ...each('real arm-wave film, arms leave the picture', 'cant', { film: 'wave' }, ['desk']),
    ...each('standing, arms down', 'no', { kind: 'stand' }),
    ...each('one arm held out, still', 'no', { kind: 'armout', wb: 'still' }, ['mid', 'far', 'desk2']),
    ...each('one arm held out, still, shaky tracker (x2.5)', 'no', { kind: 'armout', wb: 'still', noise: 2.5 }, ['mid', 'far']),
    ...each('dancing film (arms fly about)', 'no', { film: 'hype' }),
    ...each('shifting weight film', 'no', { film: 'walk' }, ['mid', 'desk2', 'desk']),
    ...each('both arms together (no wave)', 'no', { amp: .8, wb: 'both' }, ['mid']),
    ...each('never picks a side, never taps', 'no', { kind: 'stand', tapPick: false }, ['mid']),
    ...each('walks away after 12 s', 'no', { kind: 'gone' }, ['mid']),
  ],
  freeze: [
    ...['star', 'bear', 'frog'].flatMap(h => each(`dances, then holds the ${h} shape`, 'yes', { hold: h })),
    ...each('holds, but stops late (0.6 s)', 'yes', { hold: 'bear', react: .6 }, ['mid', 'desk']),
    ...each('holds, slow phone (10 pictures/s, 10% lost)', 'yes', { hold: 'star', fps: 10, drop: .1 }, ['mid', 'desk']),
    ...each('keeps dancing (big)', 'no', { kind: 'moving', dance: 'hype' }),
    ...each('keeps dancing (small bounce)', 'no', { kind: 'moving', dance: 'active' }),
    ...each('keeps shifting weight', 'no', { kind: 'moving', dance: 'walk' }),
    ...each('holds the body, one arm keeps waving', 'no', { kind: 'wiggle', hold: 'bear', amp: .3 }, ['mid', 'desk2']),
    ...each('walks out of the picture', 'no', { kind: 'gone' }, ['mid']),
  ],
  energy: [
    ...each('dances big', 'yes', { dance: 'hype' }),
    ...each('dances small (soft bounce, about as much as standing and swaying)', 'soft', { dance: 'active' }),
    ...each('arm waves only', 'yes', { dance: 'wave' }, ['mid', 'desk2']),
    ...each('stands 25 s, then dances big', 'yes', { kind: 'late', dance: 'hype' }, ['mid', 'desk']),
    ...each('dances big, slow phone (10 pictures/s, 10% lost)', 'yes', { dance: 'hype', fps: 10, drop: .1 }, ['far']),
    ...each('shifting weight only', 'soft', { dance: 'walk' }, ['mid', 'desk']),
    ...each('stands (real film, sways a little)', 'no', { kind: 'stand' }),
    ...each('nobody there', 'no', { kind: 'gone' }, ['mid']),
    ...each('dances 20 s, then leaves', 'soft', { kind: 'leaves', dance: 'hype' }, ['mid']),
  ]
}[GAME].filter(p => !argv.length || argv.some(a => p[0].includes(a)));

(async () => {
  const DATA = {}; for (const f of fs.readdirSync(path.join(HERE, 'lm'))) if (f.endsWith('.json')) DATA[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(HERE, 'lm', f)));
  const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let b = await launch(); const rows = [];
  for (const [name, kind, spec] of PLAYERS) for (let tryN = 0; tryN < 3; tryN++) { try {      // a browser that dies (a full machine) is started again and the player is run again
    const p = await b.newPage({ viewport: { width: VW, height: VH } }), errs = [];
    p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => m.type() === 'error' && !/GL Driver|favicon|404/.test(m.text()) && errs.push(m.text().slice(0, 200)));
    await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
    await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
    if (OLD) await p.route(/\/site\/live\/[^?]*\.(js|json)$/, r => { const f = r.request().url().split('/site/')[1]; try { r.fulfill({ contentType: f.endsWith('.js') ? 'text/javascript' : 'application/json', body: old(f) }); } catch (e) { r.fulfill({ status: 404, body: '' }); } });
    await p.goto(`http://127.0.0.1:${PORT}/site/${PAGE}?film=1&voice=off&c=${CFG}&wb=${spec.wb || 'good'}`);
    await p.waitForFunction('window.ready', null, { timeout: 120000 }); await p.addStyleTag({ content: '*{transition:none!important}' }); await p.addScriptTag({ path: path.join(HERE, 'bench_page.js') });
    await p.evaluate('begin(false)'); await p.waitForTimeout(300);
    const need = {}; for (const k in DATA) if (k.endsWith('-' + spec.view) || spec.then && k === 'sway-' + spec.then) need[k] = DATA[k];
    await p.evaluate(([spec, data, game]) => {
      performance.now = () => __n.now * 1000 + 1e5;                       // one clock for the camera and the game, as on a real phone
      const B = window.BP = makePlayer({ ...spec, game }, data); __n.fake(B.video, B.landmarker);
      window.WSEE = []; window.TT = 0; window.R0 = __n.renderer.render; window.EV = []; window.BIG = [];
      for (const n of ['lift', 'miss', 'streak', 'step', 'stepdone', 'win', 'freeze', 'held', 'level', 'help', 'moveon']) __n.api.on(n, d => EV.push([+TT.toFixed(1), n, d]));
      __n.api.on('big', d => BIG.push([+TT.toFixed(1), d.t])); __n.api.on('say', d => BIG.push([+TT.toFixed(1), '"' + d.n + '"']));
      window.runTo = (to, cap) => { __n.renderer.render = () => { }; while (TT < to && P.n !== 'done' && TT < cap) { step(1 / 30); TT += 1 / 30; } __n.renderer.render = R0; return P.n === 'done' || TT >= cap; };
    }, [spec, need, GAME]);
    if (AT.length) { fs.mkdirSync(SHOTS || '/dev/shm/o', { recursive: true }); for (const at of AT) { await p.evaluate(([x, c]) => runTo(x, c), [at, CAP]); await p.evaluate(() => { BP.paint(); step(1 / 60); }); await p.screenshot({ path: path.join(SHOTS || '/dev/shm/o', `${GAME}_${VW}_${spec.view}_${name.replace(/[^a-z0-9]+/gi, '_').slice(0, 28)}_${at}.jpg`), type: 'jpeg', quality: 80 }); } }
    let t = AT.length ? AT[AT.length - 1] : 0, end = false; while (!end && !(AT.length && STOP)) { t += 40; end = await p.evaluate(([x, c]) => runTo(x, c), [t, CAP]); }
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => { BP.paint(); step(1 / 60); }); await p.screenshot({ path: path.join(SHOTS, name.replace(/[^a-z0-9]+/gi, '_') + '.jpg'), type: 'jpeg', quality: 80 }); }
    const r = await p.evaluate(() => { const n = k => EV.filter(e => e[1] === k);
      return { end: +TT.toFixed(0), at: P.n, win: n('win').length, lifts: n('lift').length, miss: n('miss').length, stepsDone: n('stepdone').length, steps: (window.STEPS || []).map(x => `${x[0]}:${x[1]}`), WAVE: window.WAVE || null, notes: (window.NOTES || []).join(', '),
        held: n('held').map(e => [e[2].good, e[2].m == null ? null : +(+e[2].m).toFixed(2)]), levels: n('level').map(e => [e[0], e[2].n]), help: n('help').length, moveon: n('moveon').length, EN: window.ENERGY || null,
        big: BIG.filter(x => /HELD|YES|LEVEL|POWER|WAVE|FURRY|TA-DA|"(held|moved|end|u_end0|w_bye|w_end0|r_fast|c_wow|c_yes|a_end)"/.test(x[1])).map(x => x.join(' ')), friend: !!(window.EXTRA && EXTRA.log.some(l => /new friend|friend back/.test(l.join ? l.join(' ') : l))) }; });
    if (SEEN) console.log((await p.evaluate(() => (window.WSEE || []).filter(x => x[0] === 'row').map(x => JSON.stringify(x)))).join('\n'));
    r.name = name; r.kind = kind; r.errs = errs.slice(0, 3); rows.push(r); await p.close();
    const short = GAME === 'wave' ? `[${r.steps.map(s => s.replace(/^(.).*?( 2| catch| back)?:(.).*$/, (m, a, b, c) => (c === 'd' ? a.toUpperCase() : a) )).join('')}] steps done ${r.steps.filter(s => s.endsWith(':done')).length}/${r.steps.length} waves ${r.WAVE ? r.WAVE.waves : '-'} animal ${r.WAVE ? r.WAVE.animal : '-'} win ${r.win} end ${r.end}s at ${r.at} | ${r.notes || 'no desk play'}` : GAME === 'freeze' ? `held ${JSON.stringify(r.held)} win ${r.win} end ${r.end}s | ${r.big.join(', ')}` : `levels ${JSON.stringify(r.levels)} win ${r.win} help ${r.help} end ${r.end}s at ${r.at} ${r.EN ? JSON.stringify(r.EN) : ''} | ${r.big.join(', ')}`;
    console.log(`${kind.padEnd(4)} ${name.padEnd(64)} ${short}${errs.length ? '  ERR ' + errs[0] : ''}`); break;
  } catch (e) { console.log('again:', name, String(e.message).slice(0, 80)); try { await b.close(); } catch (e2) { } b = await launch(); } }
  await b.close(); if (JS) fs.writeFileSync(JS, JSON.stringify(rows));
  if (MD) { const L = [`| Player | must | result |`, `|---|---|---|`]; for (const r of rows) L.push(`| ${r.name} | ${r.kind} | ${GAME === 'wave' ? `${r.steps.filter(s => s.endsWith(':done')).length} of ${r.steps.length} steps done by the player, waves ${r.WAVE ? r.WAVE.waves : 0}, animal ${r.WAVE && r.WAVE.animal ? 'yes' : 'no'}, win ${r.win ? 'yes' : 'no'}, ${r.at === 'done' ? 'ended at ' + r.end + ' s' : 'STUCK (' + r.at + ')'}, ${r.notes ? 'DESK PLAY (' + r.notes + ')' : 'big wave'}` : GAME === 'freeze' ? `freezes: ${r.held.map(h => h[0] === true ? 'HELD' : h[0] === false ? 'moved' : 'not judged').join(', ')} (${r.held.map(h => h[1]).join(', ')}), ${r.at === 'done' ? 'ended ' + r.end + ' s' : 'STUCK'}` : `levels ${r.levels.length}, win ${r.win ? 'yes' : 'no'}, ${r.at === 'done' ? 'ended ' + r.end + ' s' : 'STUCK'}`} |`); fs.writeFileSync(MD, L.join('\n') + '\n'); }
})();
