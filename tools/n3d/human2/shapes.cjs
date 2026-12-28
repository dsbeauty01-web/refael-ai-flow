// Close-up stills of every mouth shape, a blink, a smile and the brows on a page with the "human2" add-on.
// node tools/n3d/human2/shapes.cjs <out dir> [page = nova-h2] [size = 480x480] [shot = "0,493,150,70"]
// It holds one shape at a time through window.HUMAN.hold and looks through the page's own camera (window.__shot), so the picture is the game's picture.
const L = require('../test/lib.cjs'), fs = require('fs');
const [out = '/dev/shm/tmp-qa/human', c = 'nova-h2', size = '480x480', shot = '0,493,150,70'] = process.argv.slice(2);
const V = ['sil', 'PP', 'FF', 'TH', 'DD', 'kk', 'CH', 'SS', 'nn', 'RR', 'aa', 'E', 'I', 'O', 'U'];
(async () => { fs.mkdirSync(out, { recursive: true }); const s = await L.serve(0), P = await L.open({ c, size, port: s.port, bot: false, wb: '' });
  await P.p.evaluate(sh => { window.__shot = sh; document.getElementById('say').style.display = 'none'; document.getElementById('cr').style.display = 'none'; document.getElementById('go').style.display = 'none'; }, shot.split(',').map(Number));
  await P.p.evaluate(() => { for (let i = 0; i < 45; i++) step(1 / 30); });                      /* she stands, the camera has arrived; the show has not begun, so she is silent */
  const amp = await P.p.evaluate('HUMAN.AMP'), list = [...V.map(v => [v, { [v]: amp[v] }]), ['blink', { eyeBlinkLeft: 1, eyeBlinkRight: 1 }], ['smile', { smileSoft: .9, cheekSquintLeft: .4, cheekSquintRight: .4 }], ['grin', { mouthOpen: .8 }], ['brows', { browInnerUp: .8, browOuterUpLeft: .6, browOuterUpRight: .6 }], ['jaw', { jawOpen: .7 }], ['look', { eyeLookOutLeft: .8, eyeLookInRight: .8 }]];
  for (const [n, h] of list) { await P.p.evaluate(h => { HUMAN.hold = {}; for (let i = 0; i < 3; i++) step(1 / 30); HUMAN.hold = h; step(1 / 30); }, h); await P.p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 90 }); }
  console.log(JSON.stringify({ shapes: list.map(x => x[0]), errors: P.log.errors.slice(0, 4), bad: P.log.bad.slice(0, 4) })); await P.close(); await L.closeBrowser(); await s.close(); })().catch(e => { console.error('ERR', e); process.exit(1); });
