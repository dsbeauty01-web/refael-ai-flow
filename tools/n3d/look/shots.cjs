// pictures for judging her look: node shots.cjs outPrefix cfg [beat=3.4] [move=hype] [what=full,face,hello,side]
//   <out>_full.jpg   the phone picture while she dances (900 x 1600)      <out>_hello.jpg  the close hello shot of the page
//   <out>_face.jpg   face close-up, straight on (900 x 900)               <out>_side.jpg   face three-quarter view
// PORT=8981 node tools/n3d/look/shots.cjs /dev/shm/out/look/raw/A nova2
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const [out, cfg, beat = '3.4', mv = 'hype', what = 'full,face,hello,side'] = process.argv.slice(2), W = what.split(',');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 450, height: 800 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('PAGE', e.message, (e.stack || '').slice(0, 400))); p.on('console', m => /error|warn/i.test(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.type(), m.text().slice(0, 300)));
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8981) + '/site/live.html?film=1&bot=1&voice=off&c=' + cfg + (process.env.QS || '')); await p.waitForFunction('window.ready', null, { timeout: 300000 });
  await p.addStyleTag({ content: '*{transition:none!important} #you,#ui,#hud,#go,#cr,#say,#big{visibility:hidden!important}' });
  const shot = async n => { fs.writeFileSync(`${out}_${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 93 })); console.log('wrote', `${out}_${n}.jpg`); };
  await p.evaluate(([m, bt]) => { const n = __n; n.renderer.setPixelRatio(2); dispatchEvent(new Event('resize')); n.pl.seen = false; window.ID0 = n.MV.idle; window.BB = bt - 2; n.MV.idle = () => n.dance(m, window.BB);
    window.faceCam = (dx, dy, dz, fov, lift) => { const q = n.B.Head.getWorldPosition(new n.T.Vector3()), c = new n.T.PerspectiveCamera(fov, innerWidth / innerHeight, .05, 20); c.position.set(q.x + dx, q.y + dy, q.z + dz); c.lookAt(q.x, q.y + lift, q.z); n.renderer.setClearColor(0x8d7bb8, 1); n.renderer.clear(); n.renderer.render(n.scene, c); }; }, [mv, +beat]);
  if (W.includes('full')) { for (let i = 0; i < 50; i++) await p.evaluate(`BB=${+beat}-2+${(i + 1) / 50}*2;step(1/25)`); await shot('full'); }
  if (W.some(w => w !== 'full')) { /* hello: she stands, smiles and looks at the child */
    await p.evaluate(() => { __n.MV.idle = window.ID0; __n.api.smile = .7; window.__shot = [10, 600, 560, 310]; }); for (let i = 0; i < 70; i++) await p.evaluate('step(1/25)');
    if (W.includes('hello')) await shot('hello');
    await p.setViewportSize({ width: 450, height: 450 }); await p.evaluate(() => dispatchEvent(new Event('resize')));
    if (W.includes('face')) { await p.evaluate(() => { step(1 / 25); faceCam(0, .03, .95, 22, .085); }); await shot('face'); }
    if (W.includes('side')) { await p.evaluate(() => { step(1 / 25); faceCam(.5, .05, .8, 22, .085); }); await shot('side'); }
    if (W.includes('talk')) { await p.evaluate(() => { __n.api.setMouth([[0, 'D']], 5); for (let i = 0; i < 6; i++) step(1 / 25); faceCam(0, .03, .95, 22, .085); }); await shot('talk'); }
    if (W.includes('blink')) { await p.evaluate(() => { __n.api.smile = 1; for (let i = 0; i < 20; i++) step(1 / 25); faceCam(0, .03, .95, 22, .085); }); await shot('joy'); }
  }
  console.log('stats', JSON.stringify(await p.evaluate('window.stats'))); await b.close();
})();
