// PLACES tools (lane n58): a small web server for public/n3d (or the live site with BASE=https://refael-ai-flow.lovable.app/n3d/), three.js from THREE_DIR, one page.
// open(c, { size, dpr, film, extra, args, init, camera }) -> { p, b, errors, close }
const fs = require('fs'), path = require('path'), http = require('http');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const SITE = process.env.SITE_DIR || path.resolve(__dirname, '../../../public/n3d'), THREE = process.env.THREE_DIR || '/dev/shm/t/package/', BASE = process.env.BASE || '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.wasm': 'application/wasm', '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml' };
function serve() { return new Promise(ok => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(SITE, path.normalize(u.replace(/^\/site\//, ''))); if (!u.startsWith('/site/') || !f.startsWith(SITE) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok({ port: s.address().port, close: () => s.close() })); }); }
async function open(c, o = {}) {
  const sv = BASE ? null : await serve(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(o.args || [])] }), [w, h] = (o.size || '384x693').split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: o.dpr || 1, permissions: o.camera ? ['camera'] : [], reducedMotion: o.calm ? 'reduce' : 'no-preference', hasTouch: !!o.touch }), p = await ctx.newPage(), errors = [], reqs = []; p.setDefaultTimeout(180000);
  p.on('pageerror', e => errors.push('PAGE ' + e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall|ReadPixels/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(-90)); }); p.on('request', r => reqs.push([r.method(), r.url()]));
  if (!BASE) await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(THREE + r.request().url().split('three@0.188.0/')[1]) }));
  if (o.init) await p.addInitScript(o.init);
  await p.goto(`${BASE || `http://127.0.0.1:${sv.port}/site/`}play.html?${o.film === false ? '' : 'film=1&'}c=${c}${o.extra || ''}`); await p.waitForFunction('window.ready', null, { timeout: 240000 });
  return { p, b, ctx, errors, reqs, close: async () => { await b.close(); sv && sv.close(); } };
}
module.exports = { open, serve, SITE };
