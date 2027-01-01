// Shared helpers of the one-command test (tools/n3d/test/all.cjs) and of the play-through tools next to it. 27 Dec 2026, QA lane.
// One browser for the whole run (a new tab per case, the browser is started again when it dies). Software drawing; robots run WITHOUT drawing.
process.env.TMPDIR = process.env.TMPDIR || '/dev/shm/tmp-qa';
const fs = require('fs'), path = require('path'), http = require('http'); fs.mkdirSync(process.env.TMPDIR, { recursive: true });
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const ROOT = path.resolve(__dirname, '../../..'), SITE = process.env.SITE_DIR || path.join(ROOT, 'public/n3d'), THREE = process.env.THREE_DIR || '/dev/shm/t/package/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css' };

/* the test's own small web server: /site/ = public/n3d of THIS checkout. PORT=0 picks a free port. */
function serve(port = 0) {
  return new Promise((ok, no) => { const s = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/site/')) { r.writeHead(404); return r.end('not found'); }
    const f = path.join(SITE, path.normalize(u.slice(6))); if (!f.startsWith(SITE)) { r.writeHead(403); return r.end(); }
    fs.stat(f, (e, st) => { if (e || !st.isFile()) { r.writeHead(404); return r.end('not found'); }
      const range = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), h = { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
      if (range) { const a = +range[1], b = range[2] ? +range[2] : st.size - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${st.size}`, 'content-length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
      r.writeHead(200, { ...h, 'content-length': st.size }); fs.createReadStream(f).pipe(r); }); });
    s.on('error', no); s.listen(port, '127.0.0.1', () => ok({ port: s.address().port, close: () => new Promise(r => s.close(r)) })); });
}

const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
let B = null, BARGS = '';
async function browser(extra = []) { const k = extra.join(' '); if (B && (!B.isConnected() || k !== BARGS)) { await B.close().catch(() => { }); B = null; } if (!B) { B = await chromium.launch({ args: [...ARGS, ...extra] }); BARGS = k; } return B; }
async function closeBrowser() { if (B) await B.close().catch(() => { }); B = null; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* open one page in a new tab. o: page (play.html), c, size '390x844', bot, wb, film, voice, extra (address bar), port, args (browser flags), init (fn run before the page), cam (grant the camera), noReady */
async function open(o) {
  const { page = 'play.html', c, size = '390x844', bot = true, wb = 'good', film = true, voice = 'off', extra = '', port = process.env.PORT || 8985 } = o, [w, h] = size.split('x').map(Number);
  const b = await browser(o.args || []), ctx = await b.newContext({ viewport: { width: w, height: h }, ...(process.env.DPR ? { deviceScaleFactor: +process.env.DPR } : {}), permissions: o.cam ? ['camera'] : [], reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await ctx.newPage();
  const log = { errors: [], warns: [], req: [], bad: [], ws: [] }; p.setDefaultTimeout(o.timeout || 120000);
  p.on('pageerror', e => log.errors.push('PAGE ' + e.message.slice(0, 200)));
  p.on('console', m => { const t = m.text(); if (/GL Driver|GPU stall|ReadPixels|KHR_parallel/.test(t)) return; if (m.type() === 'error') log.errors.push(t.slice(0, 200)); else if (m.type() === 'warning') log.warns.push(t.slice(0, 200)); });
  p.on('request', r => log.req.push({ m: r.method(), u: r.url(), body: (r.postData() || '').length, type: r.resourceType() }));
  p.on('requestfailed', r => log.bad.push('FAILED ' + r.url().slice(-90) + ' ' + ((r.failure() || {}).errorText || '')));
  p.on('response', r => { if (r.status() >= 400) log.bad.push(r.status() + ' ' + r.url().slice(-90)); });
  p.on('websocket', s => log.ws.push(s.url()));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    window.__out = []; for (const k of ['WebSocket', 'RTCPeerConnection', 'EventSource', 'MediaRecorder']) { const K = window[k]; if (K) window[k] = new Proxy(K, { construct(t, a) { __out.push(k); return new t(...a); } }); }
    const sb = navigator.sendBeacon && navigator.sendBeacon.bind(navigator); if (sb) navigator.sendBeacon = (...a) => { __out.push('sendBeacon'); return sb(...a); }; });
  if (o.init) await p.addInitScript(o.init);
  if (!o.cdn) await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(THREE + r.request().url().split('three@0.188.0/')[1]) }));
  if (o.route) await o.route(p);
  const url = o.url || `http://127.0.0.1:${port}/site/${page}?${film ? 'film=1&' : ''}${bot ? 'bot=1&' : ''}${voice ? 'voice=' + voice + '&' : ''}c=${c}${wb ? '&wb=' + wb : ''}${process.env.LESSON === '1' && /^t-(up|wave)$/.test(c) ? '&lesson=1' : ''}${process.env.NOVA_OWNER === '1' && !/[?&]test=/.test(extra) ? '&test=1' : ''}${extra}`;   /* [n41 SCREEN] NOVA_OWNER=1 = the owner's view ("&test=1": Log, microphone, live voice) on a page with the key "ui"; without it the test sees what a family sees */   /* [n27 iso] LESSON=1 = the older lesson, for the tools that check it */
  await p.goto(url); const P = { p, ctx, log, url, size, w, h, close: () => ctx.close().catch(() => { }) };
  if (!o.noReady) { await p.waitForFunction('window.ready === true', null, { timeout: o.timeout || 120000 }); await hooks(p); }
  return P;
}
/* page side: a clock, a no-drawing runner, and a record of everything she says and every event */
async function hooks(p) {
  await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  await p.addScriptTag({ path: path.join(__dirname, 'page.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'person.js') });
}
const still = async (P, file) => { await P.p.evaluate('QA.draw()'); await P.p.screenshot({ path: file, type: 'jpeg', quality: 82 }); return file; };
const boxes = P => P.p.evaluate('QA.boxes()'), covers = P => P.p.evaluate('QA.covers(QA.boxes())');
const DATA = {}; function films(view) { const dir = path.join(__dirname, '../games/lm'), o = {}; for (const f of fs.readdirSync(dir)) if (f.endsWith('-' + view + '.json')) o[f.slice(0, -5)] = DATA[f] || (DATA[f] = JSON.parse(fs.readFileSync(path.join(dir, f)))); return o; }
/* put a pretend person in front of the camera (through the page's REAL camera path). spec: see person.js */
async function person(P, spec) { await P.p.addScriptTag({ path: path.join(__dirname, '../games/bench_page.js') }); await P.p.evaluate(([s, d]) => QA.setPerson(s, d), [spec, spec.view ? films(spec.view) : {}]); }
const begin = async (P, cam = false) => { await P.p.evaluate(c => begin(c), cam); await P.p.waitForTimeout(250); };
module.exports = { serve, open, hooks, browser, closeBrowser, still, boxes, covers, person, begin, sleep, fs, path, ROOT, SITE, chromium, ARGS };
