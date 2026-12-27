// Shared helpers for the READY lane tests (Playwright, software GL). PORT = test server port (default 8985).
process.env.TMPDIR = process.env.TMPDIR || '/dev/shm/tmp';   /* the main disk is full: browser profiles go to memory */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path'); fs.mkdirSync(process.env.TMPDIR, { recursive: true });
const PORT = process.env.PORT || 8993, PAGE = process.env.PAGE || 'play.html', OUT = process.env.OUT || '/dev/shm/out/ready', PINS = require('./pins.cjs');
const THREE = process.env.THREE_DIR || '/dev/shm/t/package/', MP = process.env.MP_DIR || '/dev/shm/ready-node/package/';
const TYPE = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json' };
const local = (dir, mark) => r => { const f = dir + r.request().url().split(mark)[1].split('?')[0]; fs.existsSync(f) ? r.fulfill({ contentType: TYPE[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: 'missing' }); };

// open one page in its own browser. o: cdn, page, film, bot, cam (fake camera device + permission), deny (camera permission refused), extra (address bar), w, h, init (script run before the page)
// The safety headers (pins.cjs --headers) are sent with the page (play.html; o.page or PAGE=live.html for the old page) unless o.headers === false. Never use waitForFunction here: the policy blocks it.
async function open(c, o = {}) {
  const { film = true, bot = true, cam = false, deny = false, extra = '', w = 390, h = 844 } = o;
  const b = await chromium.launch({ ...(o.cdn && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(cam ? ['--use-fake-device-for-media-stream', deny ? '--deny-permission-prompts' : '--use-fake-ui-for-media-stream'] : [])] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: cam && !deny ? ['camera', 'microphone'] : [] });
  BROWSERS.push(b); ctx.setDefaultTimeout(300000); ctx.setDefaultNavigationTimeout(300000);
  const p = await ctx.newPage(), log = { errors: [], console: [], req: [], ws: [] };
  p.on('pageerror', e => log.errors.push(e.message.slice(0, 300)));
  p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall/.test(m.text())) log.console.push(m.text().slice(0, 300)); });
  p.on('request', r => log.req.push([r.method(), r.url().replace(/\?.*$/, m => m.length > 60 ? '?…' : m), (r.postData() || '').length, r.resourceType()]));
  p.on('websocket', s => log.ws.push(s.url()));
  // before any page script: count REAL camera/microphone calls, CSP blocks, and things that could carry data out
  await p.addInitScript(() => {
    window.__gum = []; window.__csp = []; window.__out = [];
    document.addEventListener('securitypolicyviolation', e => __csp.push(e.violatedDirective + ' ' + e.blockedURI + ' ' + (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber));
    const md = navigator.mediaDevices; if (md && md.getUserMedia) { const r = md.getUserMedia.bind(md); md.getUserMedia = c => { __gum.push(JSON.stringify(c)); return r(c); }; }
    for (const k of ['WebSocket', 'RTCPeerConnection', 'EventSource', 'MediaRecorder']) { const K = window[k]; if (K) window[k] = new Proxy(K, { construct(t, a) { __out.push(k); return new t(...a); } }); }
    const sb = navigator.sendBeacon && navigator.sendBeacon.bind(navigator); if (sb) navigator.sendBeacon = (...a) => { __out.push('sendBeacon'); return sb(...a); };
  });
  if (o.init) await p.addInitScript(o.init);
  /* o.cdn: the outside files really come from the library host over the internet (no local copy) */
  if (!o.cdn) { await p.route('**/npm/three@0.188.0/**', local(THREE, 'three@0.188.0/'));
  await p.route('**/npm/@mediapipe/tasks-vision@0.10.14/**', local(MP, 'tasks-vision@0.10.14/')); }
  if (o.headers !== false) await p.route('**/site/' + (o.page || PAGE) + '*', async r => { const resp = await r.fetch(); await r.fulfill({ response: resp, headers: { ...resp.headers(), ...Object.fromEntries(Object.entries(PINS.headers()).map(([k, v]) => [k.toLowerCase(), v])) } }); });
  if (o.route) await o.route(p);
  await p.goto(`http://127.0.0.1:${PORT}/site/${o.page || PAGE}?c=${c}${film ? '&film=1' : ''}${bot ? '&bot=1' : ''}${extra}`);
  if (o.wait !== false) await until(p, 'window.ready === true', 300000);
  return { b, p, log, ctx };
}
const BROWSERS = [], closeAll = async () => { for (const b of BROWSERS.splice(0)) await b.close().catch(() => { }); };
const shot = (p, name) => p.screenshot({ path: `${OUT}/shots/${name}.png` }).then(() => `${OUT}/shots/${name}.png`);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// wait for a condition without eval inside the page (works under the safety policy)
async function until(p, expr, ms = 60000, every = 150) { const t = Date.now(); for (;;) { if (await p.evaluate(expr)) return true; if (Date.now() - t > ms) throw new Error('timeout waiting for ' + expr); await sleep(every); } }
module.exports = { open, shot, sleep, until, closeAll, OUT, PORT, fs, PINS };
