// WORLD lane (n55): one still of any page. node shot.cjs URL WxH out.jpg [waitMs] [js to run before the still]
// Software drawing (no graphics card needed). Waits for window.ready when the page sets it.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
// a URL that starts with local: is served from this checkout's public/n3d (local:play.html?c=room-lab)
const SITE = path.resolve(__dirname, '../../../public/n3d'), TY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml' };
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(SITE, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(SITE) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });
(async () => {
  let [url, size = '384x693', out = 'shot.jpg', wait = '2500', js = ''] = process.argv.slice(2), [w, h] = size.split('x').map(Number), srv = url.startsWith('local:') ? await serve() : null; if (srv) url = `http://127.0.0.1:${srv.address().port}/` + url.slice(6);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DSF || 1 })).newPage(), err = [];
  p.on('pageerror', e => err.push('PAGE ' + e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels/.test(m.text())) err.push(m.text().slice(0, 300)); });
  p.on('response', r => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url().slice(-80)); });
  await p.goto(url, { timeout: 120000 });
  await p.waitForFunction('window.ready === true || window.LABREADY === true', null, { timeout: 180000 }).catch(() => err.push('never ready'));
  if (js) await p.evaluate(js).catch(e => err.push('JS ' + e.message.slice(0, 200)));
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out, type: 'jpeg', quality: 85, timeout: 180000 });
  const stats = await p.evaluate('JSON.stringify({stats:window.stats||null,perf:window.PERF?{fps:PERF.fps,level:PERF.level}:null,world:window.WORLD?WORLD.info:null})').catch(() => '');
  console.log(out, stats, err.length ? 'ERRORS ' + JSON.stringify(err) : 'no errors'); await b.close(); if (srv) srv.close();
})();
