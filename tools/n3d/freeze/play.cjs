// One Freeze game (or any page) with one pretend player, own web server. node play.cjs <who> [WxH] [stills every n s | t1,t2,] [page json] [extra address bar]
//   who: cam-good | cam-bad | cam-still | nobody | desk-good | desk-still | robot-good | finger    OUT=/dev/shm/out/frz  VIEW=mid|far|desk|desk2
const L = require('../test/lib.cjs'), { one } = require('../test/one.cjs');
(async () => { const [who = 'cam-good', size = '390x844', every = '', c = 't-freeze', extra = ''] = process.argv.slice(2), S = await L.serve(0), out = process.env.OUT || '/dev/shm/out/frz'; L.fs.mkdirSync(out, { recursive: true });
  const o = { port: S.port, out, extra, view: process.env.VIEW, fps: +process.env.PFPS || undefined }; if (/,/.test(every)) o.at = every.split(',').filter(Boolean).map(Number); else o.every = +every || 0;
  const r = await one(c, who, size, 'play.html', o); delete r.UP; delete r.WAVE; console.log(JSON.stringify({ who, size, ...r }, null, 0)); await L.closeBrowser(); await S.close(); })().catch(e => { console.error(e); process.exit(2); });
